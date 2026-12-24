import { Quaternion, Vector3 } from 'three';
import { expect, test } from 'vitest';
import { forwardFromYaw, quatFromYaw, yawFromQuat } from './conventions';

test('yaw 0은 북쪽(−Z), 양수는 왼쪽(서쪽, −X)이다', () => {
  expect(forwardFromYaw(0).z).toBeCloseTo(-1);
  expect(forwardFromYaw(Math.PI / 2).x).toBeCloseTo(-1);
});

test('yaw 변환이 three의 회전과 일치하고, 경사로에서도 yaw를 읽는다', () => {
  for (const yaw of [-3, -1.2, 0, 0.7, 2.9]) {
    const q = new Quaternion().copy(quatFromYaw(yaw));
    const forward = new Vector3(0, 0, -1).applyQuaternion(q);
    expect(forward.distanceTo(new Vector3().copy(forwardFromYaw(yaw)))).toBeCloseTo(0);

    const pitched = q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.2));
    expect(yawFromQuat(pitched)).toBeCloseTo(yaw);
  }
});
