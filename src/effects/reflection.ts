import * as THREE from 'three';
import type { CourseData } from '../core/course';
import { mood } from '../world/dusk';
import { night, REFLECTED } from '../world/night';
import { reflection } from '../world/wetGround';

/** 화면보다 이만큼 넓게 그린다. 노면의 물결과 경사가 화면 바로 바깥의 것을 비출 수 있기 때문이다. */
const MARGIN = 1.2;
/** 반사 그림의 크기. 1920×1080의 절반이고, 시부야는 군중과 가게가 많아 조금 더 작게 그린다. */
const size = (): [number, number] => (mood.dusk ? [960, 540] : [800, 450]);

/** 앞쪽 노면의 접평면에 비친 거리를 축소 해상도로 그린다. 노면 셰이더가 이 그림을 거칠기만큼 흐려 쓴다. */
export class GroundReflection {
  readonly target = new THREE.WebGLRenderTarget(...size(), { type: THREE.HalfFloatType, samples: 2, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 });
  private readonly camera = new THREE.PerspectiveCamera();
  private readonly normal = new THREE.Vector3();
  private readonly point = new THREE.Vector3();
  private readonly plane = new THREE.Plane();
  private readonly clip = new THREE.Vector4();
  private readonly q = new THREE.Vector4();

  private readonly course: CourseData;

  constructor(course: CourseData) {
    this.course = course;
    this.camera.layers.set(REFLECTED);
    this.camera.zoom = 0.35; // 투영은 직접 정하므로 LOD를 고르는 거리에만 쓰인다. 흐리게 비치는 차는 한 단계 가벼운 모델이면 된다
    reflection.uReflection.value = this.target.texture;
  }

  /** 카메라 앞 노면의 높이와 기울기. */
  private fitPlane(camera: THREE.PerspectiveCamera): void {
    const list = this.course.centerline;
    const look = camera.getWorldDirection(new THREE.Vector3());
    const x = camera.position.x + look.x * 14, z = camera.position.z + look.z * 14;
    let near = 0, best = Infinity;
    list.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2 + (p.y - camera.position.y) ** 2 * 0.01;
      if (d < best) [best, near] = [d, i];
    });
    const n = list.length;
    // 넓게 재어 경사가 갑자기 바뀌지 않게 한다.
    const a = list[(near - 6 + n) % n], b = list[(near + 6) % n];
    const run = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z);
    const side = new THREE.Vector3(-run.z, 0, run.x);
    this.normal.crossVectors(side, run).normalize();
    if (this.normal.y < 0) this.normal.negate();
    this.point.set(list[near].x, list[near].y, list[near].z);
  }

  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    camera.updateMatrixWorld();
    this.fitPlane(camera);
    const { normal, point } = this;
    const eye = camera.position.clone();
    const mirror = (v: THREE.Vector3, isPoint: boolean) => v.addScaledVector(normal, -2 * (isPoint ? v.clone().sub(point).dot(normal) : v.dot(normal)));
    const look = camera.getWorldDirection(new THREE.Vector3()).add(eye);
    const virtual = this.camera;
    virtual.position.copy(mirror(eye.clone(), true));
    virtual.up.copy(mirror(new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), false));
    virtual.lookAt(mirror(look, true));
    virtual.near = camera.near;
    virtual.far = camera.far;
    virtual.updateMatrixWorld();
    virtual.projectionMatrix.copy(camera.projectionMatrix);
    virtual.projectionMatrix.elements[0] /= MARGIN;
    virtual.projectionMatrix.elements[5] /= MARGIN;
    reflection.uReflectionMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(virtual.projectionMatrix).multiply(virtual.matrixWorldInverse);

    // 노면 아래의 것이 비치지 않도록 가까운 절단면을 노면에 맞춘다(Lengyel의 비스듬한 절단면).
    this.plane.setFromNormalAndCoplanarPoint(normal, point).applyMatrix4(virtual.matrixWorldInverse);
    this.clip.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant - 0.02);
    const m = virtual.projectionMatrix.elements;
    this.q.set((Math.sign(this.clip.x) + m[8]) / m[0], (Math.sign(this.clip.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
    this.clip.multiplyScalar(2 / this.clip.dot(this.q));
    m[2] = this.clip.x;
    m[6] = this.clip.y;
    m[10] = this.clip.z + 1;
    m[14] = this.clip.w;
    virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert();

    renderer.setRenderTarget(this.target);
    renderer.clear();
    const shoulder = night.uShoulder.value;
    night.uShoulder.value = 0; // 젖은 노면에 번지는 등은 세기가 그대로여야 길게 늘어진다
    renderer.render(scene, virtual);
    night.uShoulder.value = shoulder;
    renderer.setRenderTarget(null);
  }

  dispose(): void {
    this.target.dispose();
  }
}
