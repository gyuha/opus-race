import { expect, test } from 'vitest';
import { Track } from '../physics/track';
import { CAMERA_CLEARANCE, ChaseCamera } from './chaseCamera';
import { createHarness, randomDriver } from './raceTestKit';
import { createSyntheticCourse } from './syntheticCourse';

const course = createSyntheticCourse();
const track = new Track(course);
const TICKS = 3600;

test('추격 카메라는 마구 부딪히며 달려도 벽과 간격을 두고, 차와 카메라 사이에 벽이 없다', () => {
  let ticks = 0;
  let blocked = 0;
  let badView = 0;
  let nearest = Infinity;
  let farthest = 0;
  for (let seed = 0; seed < 8; seed++) {
    const { race, commands } = createHarness(course, { seed, model: seed % 2 ? 'creta' : 'ioniq5n', playerInput: randomDriver(seed) });
    commands.emit('start');
    const car = race.state.vehicles[0];
    const camera = new ChaseCamera(car, track);
    for (let i = 0; i < TICKS; i++, ticks++) {
      race.step();
      const { position, target, fov } = camera.update(car, track);
      for (const wall of track.wallsNear(position.x, position.z, 10)) {
        const wx = wall.bx - wall.ax;
        const wz = wall.bz - wall.az;
        const t = Math.min(1, Math.max(0, ((position.x - wall.ax) * wx + (position.z - wall.az) * wz) / (wx * wx + wz * wz)));
        nearest = Math.min(nearest, Math.hypot(position.x - wall.ax - wx * t, position.z - wall.az - wz * t));
        if (crosses(car.position, position, wall)) blocked++;
      }
      farthest = Math.max(farthest, Math.hypot(position.x - car.position.x, position.z - car.position.z));
      if (position.y < car.position.y + 1.5 || target.y > position.y || fov < 58 || fov > 70) badView++;
    }
  }
  console.log(`카메라 ${ticks}틱: 벽과의 최소 간격 ${nearest.toFixed(2)}m, 차와의 최대 거리 ${farthest.toFixed(2)}m`);
  expect({ blocked, badView }).toEqual({ blocked: 0, badView: 0 });
  expect(nearest).toBeGreaterThan(CAMERA_CLEARANCE - 0.01);
  expect(farthest).toBeLessThanOrEqual(8.8);
}, 30_000);

type Point = { x: number; z: number };

function crosses(p: Point, q: Point, wall: { ax: number; az: number; bx: number; bz: number }): boolean {
  const side = (a: Point, b: Point, c: Point) => Math.sign((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x));
  const a = { x: wall.ax, z: wall.az };
  const b = { x: wall.bx, z: wall.bz };
  return side(p, q, a) !== side(p, q, b) && side(a, b, p) !== side(a, b, q);
}
