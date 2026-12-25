import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { afterEach, expect, it, vi } from 'vitest';
import { VEHICLE_NODES } from '../core/vehicle';
import { VehicleModel } from './vehicleModel';

afterEach(() => vi.restoreAllMocks());

it('읽기에 실패한 차종을 다시 읽으면 성공하고, 성공한 뒤에는 다시 받지 않는다', async () => {
  const scene = new THREE.Group();
  for (const name of VEHICLE_NODES) {
    const node = new THREE.Object3D();
    node.name = name;
    scene.add(node);
  }
  const load = vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockResolvedValue({ scene } as unknown as GLTF);
  load.mockRejectedValueOnce(new Error('연결 끊김'));

  await expect(VehicleModel.load('kona', '#ffffff')).rejects.toThrow('연결 끊김');
  await expect(VehicleModel.load('kona', '#ffffff')).resolves.toBeInstanceOf(VehicleModel);
  const calls = load.mock.calls.length;
  await VehicleModel.load('kona', '#ffffff');
  expect(load).toHaveBeenCalledTimes(calls);
});
