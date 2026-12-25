/** S4 점검 공통: 실제 키보드 이벤트로만 운전하고, 상태는 window.__qa의 복사본만 읽는다. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { launch, openPage, readCourse, requireGpu, ROOT, serve, waitForHook } from '../lib.ts';

export const OUT = process.env.QA_OUT ?? join(ROOT, '.cache/preview/slice/qa2');
export const course = readCourse();
export const FROM = 375;
export const TO = 985;

export function dir(name: string): string {
  const path = join(OUT, name);
  mkdirSync(path, { recursive: true });
  return path;
}

export const save = (file: string, data: object) => { mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, file), JSON.stringify(data, null, 2)); };

export interface Drive {
  s: number; progress: number; speed: number; phase: string; x: number; y: number; z: number;
  /** 원하는 조작. steer는 -1..1, 양수가 왼쪽. */
  steer: number; throttle: boolean; brake: boolean;
  /** 앞쪽 60m 안의 AI 수와 가장 가까운 거리. */
  ahead: number; gap: number | null;
}

/** 상태를 읽어 원하는 조작을 계산한다. lateral은 중심선에서 왼쪽으로 벗어나 달릴 거리(m). */
export function plan(page: Page, lateral = 0, limit = 45): Promise<Drive> {
  return page.evaluate(
    ([points, length, lateral, limit]) => {
      const state = window.__qa!.read();
      const car = state.vehicles[state.playerIndex];
      const at = (s: number) => {
        const w = ((s % length) + length) % length;
        let i = points.findIndex((p) => p.s > w) - 1;
        if (i < 0) i = points.length - 1;
        const a = points[i];
        const b = points[(i + 1) % points.length];
        const t = (w - a.s) / ((i + 1 < points.length ? b.s : length) - a.s);
        return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
      };
      const heading = (s: number) => {
        const a = at(s - 4);
        const b = at(s + 4);
        return Math.atan2(-(b.x - a.x), -(b.z - a.z));
      };
      const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
      const speed = Math.max(0, car.speed);
      const q = car.orientation;
      const yaw = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y));
      const look = car.progress + 7 + speed * 0.4;
      const h = heading(look);
      const p = at(look);
      const dx = p.x - Math.cos(h) * lateral - car.position.x;
      const dz = p.z + Math.sin(h) * lateral - car.position.z;
      const curvature = (2 * Math.sin(wrap(Math.atan2(-dx, -dz) - yaw))) / Math.hypot(dx, dz);
      const max = Math.min(0.55, Math.atan((3 * 8.3) / Math.max(speed * speed, 1)) + 0.1);
      const steer = Math.max(-1, Math.min(1, Math.atan(3 * curvature * 1.6) / max));
      let allowed = limit;
      for (let d = 0; d < 120; d += 8) {
        const bend = Math.abs(wrap(heading(car.progress + d + 12) - heading(car.progress + d))) / 12;
        allowed = Math.min(allowed, Math.sqrt(4.5 / Math.max(bend, 1e-4) + 8 * d));
      }
      const gaps = state.vehicles.filter((v) => v !== car).map((v) => v.progress - car.progress).filter((d) => d > 0 && d < 60);
      return {
        s: ((car.progress % length) + length) % length, progress: car.progress, speed: car.speed, phase: state.phase,
        x: car.position.x, y: car.position.y, z: car.position.z,
        steer, throttle: speed < allowed, brake: speed > allowed + 1.5 && speed > 4,
        ahead: gaps.length, gap: gaps.length ? Math.min(...gaps) : null,
      };
    },
    [course.centerline, course.length, lateral, limit] as const,
  );
}

/** 누르고 있을 키 집합을 실제 키보드 이벤트로 맞춘다. */
export function keyboard(page: Page) {
  const held = new Set<string>();
  return async (keys: string[]) => {
    for (const key of held) if (!keys.includes(key)) { held.delete(key); await page.keyboard.up(key); }
    for (const key of keys) if (!held.has(key)) { held.add(key); await page.keyboard.down(key); }
  };
}

/** 키는 눌림/뗌뿐이므로 조향은 100ms 주기의 비율로 흉내 낸다. */
export function keysFor(drive: Drive): string[] {
  const keys: string[] = [];
  if (drive.throttle) keys.push('ArrowUp');
  if (drive.brake) keys.push('ArrowDown');
  if (Math.abs(drive.steer) > 0.08 && (Date.now() % 100) / 100 < Math.abs(drive.steer)) keys.push(drive.steer > 0 ? 'ArrowLeft' : 'ArrowRight');
  return keys;
}

export async function session(part: string, port: number) {
  const server = await serve(`slice-${part}`, port);
  const open = async (query: string, width: number, height: number, headless = true) => {
    const browser = await launch({ headless });
    const { page, errors } = await openPage(browser, width, height);
    await page.goto(`${server.url}?qa=1&seed=1&${query}`);
    const renderer = await requireGpu(page);
    await waitForHook(page);
    return { browser, page, errors, renderer };
  };
  return { server, open };
}
