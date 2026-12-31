/**
 * 화면 효과의 설정 플래그. 여기의 기본값을 바꾸거나 주소에 `off=bloom,motionBlur`처럼 적어 끈다(core/urlParams.ts).
 * 셰이더를 만들 때 정해지므로 화면을 그리기 시작한 뒤에는 바꾸지 않는다. 주행과 판정에는 영향을 주지 않는다.
 */
export const graphics = {
  /** 가까운 차를 가장 촘촘한 모델(LOD0)로 그린다. */
  highPoly: true,
  /** 산의 FBM 기복. */
  terrainNoise: true,
  /** 노면과 벽의 색 텍스처. */
  textures: true,
  /** 도장, 유리, 타이어의 전용 재질. */
  pbr: true,
  /** 노면과 벽의 노멀맵, 바퀴 자국의 굴곡. */
  normalMaps: true,
  /** 물웅덩이와 마른 자리의 거칠기 차이. */
  roughnessMaps: true,
  /** 간판, 등, 신호의 번짐. */
  bloom: true,
  /** 코스를 따라 구운 환경맵의 빛. */
  ibl: true,
  /** 차 밑과 타이어, 물체 밑동의 접촉 음영. */
  contactShade: true,
  /** 가로등이 만드는 차의 부드러운 그림자. */
  softShadows: true,
  /** 젖은 노면의 평면 반사. 끄면 환경맵이 대신한다. */
  planarReflection: true,
  /** 비, 물보라, 배기, 불꽃. */
  particles: true,
  /** 전조등과 가로등의 빛줄기, 젖은 공기. */
  volumetricLight: true,
  /** 속도에 비례하는 잔상과 바퀴의 회전 잔상. */
  motionBlur: true,
  /** ACES Filmic 톤매핑과 코스별 LUT. */
  colorGrade: true,
  /** 화면 깊이로 구한 틈새와 접지 음영. */
  ambientOcclusion: true,
  /** 메뉴와 결과 화면의 원경 흐림. 주행 중에는 쓰지 않는다. */
  depthOfField: true,
  /** 미끄러진 타이어가 노면에 남기는 자국. */
  skidMarks: true,
  /** 세게 부딪힌 순간 화면의 시간을 아주 짧게 늦춘다. */
  hitStop: true,
  /** 충돌 순간의 카메라 진동과 고속에서의 약한 노면 떨림. */
  cameraShake: true,
};
export type Effect = keyof typeof graphics;
