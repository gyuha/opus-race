/**
 * 페이지 안에서 도는 자동 운전. 상태는 window.__qa.read()의 복사본만 읽고,
 * 조작은 가짜 표준 게임패드로만 보낸다. 게임은 이를 createPlayerInput → gamepadInput으로 읽는다.
 */
import type { CourseData } from '../src/core/course.ts';

export interface Telemetry {
  maxKmh: number;
  respawns: number;
}

export function installPad(course: CourseData): void {
  const button = () => ({ value: 0, pressed: false, touched: false });
  const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, button) };
  let driving = false;
  navigator.getGamepads = () => (driving ? [pad as unknown as Gamepad] : [null]);

  const points = course.centerline;
  const n = points.length;
  const telemetry = { maxKmh: 0, respawns: 0 };
  const at = (s: number) => {
    const w = ((s % course.length) + course.length) % course.length;
    let low = 0;
    let high = n - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (points[mid].s <= w) low = mid;
      else high = mid - 1;
    }
    const a = points[low];
    const b = points[(low + 1) % n];
    const t = (w - a.s) / ((low + 1 < n ? b.s : course.length) - a.s);
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
  };
  const heading = (s: number) => {
    const a = at(s - 4);
    const b = at(s + 4);
    return Math.atan2(-(b.x - a.x), -(b.z - a.z));
  };
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

  let last: number | null = null;
  const control = () => {
    requestAnimationFrame(control);
    if (!driving) return;
    const state = window.__qa!.read();
    const car = state.vehicles[state.playerIndex];
    const speed = Math.max(0, car.speed);
    telemetry.maxKmh = Math.max(telemetry.maxKmh, speed * 3.6);
    if (last !== null && car.progress < last - 3) telemetry.respawns++;
    last = car.progress;

    const q = car.orientation;
    const yaw = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y));
    const target = at(car.progress + 7 + speed * 0.4);
    const dx = target.x - car.position.x;
    const dz = target.z - car.position.z;
    const alpha = wrap(Math.atan2(-dx, -dz) - yaw);
    const curvature = (2 * Math.sin(alpha)) / Math.hypot(dx, dz);
    // 게임의 조향 한계(physics/vehiclePhysics의 steerLimit)를 대략 따라 입력으로 바꾼다.
    const limit = Math.min(0.55, Math.atan((3 * 8.3) / Math.max(speed * speed, 1)) + 0.1);
    const steer = Math.max(-1, Math.min(1, Math.atan(3 * curvature * 1.6) / limit));
    // gamepadInput의 데드존(0.12)과 곡선(1.6제곱)을 거꾸로 적용한다.
    pad.axes[0] = steer === 0 ? 0 : -Math.sign(steer) * (Math.abs(steer) ** (1 / 1.6) * 0.88 + 0.12);

    // 앞의 굽은 정도에 맞춰, 지금부터 4m/s²로 줄여 낼 수 있는 속력.
    let allowed = 45;
    for (let d = 0; d < 120; d += 8) {
      const bend = Math.abs(wrap(heading(car.progress + d + 12) - heading(car.progress + d))) / 12;
      const corner = Math.sqrt(4.5 / Math.max(bend, 1e-4));
      allowed = Math.min(allowed, Math.sqrt(corner * corner + 2 * 4 * d));
    }
    pad.buttons[7].value = speed < allowed ? 1 : 0;
    // 멈춘 채 제동하면 후진하므로 달릴 때만 밟는다.
    pad.buttons[6].value = speed > allowed + 1.5 && speed > 4 ? 0.8 : 0;
  };
  requestAnimationFrame(control);

  Object.assign(window, {
    __pad: { start: () => (driving = true), telemetry },
  });
}
