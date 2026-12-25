# Follow-ups

<!-- followup: fu-8394c1cd47d9 | source: tokyo-race-4of7 | task: 4 | date: 2026-12-24 | status: dismissed | taken: - -->
Draw Things로 만든 매장·광고 사진 13장을 Gemini Neon 이미지로 교체한다. 근거: public/textures/ATTRIBUTION.md의 표시 목록, 사용자 지시 2026-12-24.

<!-- followup: fu-fb4114a3b8be | source: tokyo-race-4of7 | task: 4 | date: 2026-12-24 | status: dismissed | taken: - -->
고가 밑 벽 앞에 떠 있는 사람 2명과 하단 흰 사선 반사 등 재점검에서 남은 경미한 결함을 고친다. 근거: .cache/preview/slice/qa2/probe/float_near.png.

<!-- followup: fu-d022330d56fa | source: tokyo-race-4of7 | task: 4 | date: 2026-12-25 | status: open | taken: - -->
로딩 실패의 자세한 정보에 파일 경로를 붙인다(src/world/download.ts, src/vehicles/vehicleModel.ts). 근거: 연결 차단 시 Failed to fetch만 표시됨.

<!-- followup: fu-49f89a36c895 | source: tokyo-race-vehicles | task: 8 | date: 2026-12-25 | status: dismissed | taken: - -->
크레타의 ix25 번호판·北京现代 표기(사용자 답변 대기), 코나의 빈 번호판, 코나 지붕 보조 제동등이 켜지지 않는 것을 고친다. 근거: .cache/preview/vehicles/brake_before_after.png.

<!-- followup: fu-ca662137a27f | source: tokyo-race-5of7 | task: 5 | date: 2026-12-25 | status: dismissed | taken: - -->
서 있는 보행자 일부의 발이 약 10cm 묻힌 것을 고친다. 근거: world 2차 보고(근접 화면 1곳).

<!-- followup: fu-1668930838b3 | source: tokyo-race-vehicles | task: 8 | date: 2026-12-25 | status: open | taken: - -->
코나 지붕 보조 제동등이 켜지지 않는 것을 고친다. 번호판과 크레타 표기는 끝났다(fu-49f89a36c895에서 남은 항목).

<!-- followup: fu-f4e184181274 | source: tokyo-race-7of7 | task: 7 | date: 2026-12-25 | status: open | taken: - -->
844x390 메뉴에서 NEON 탑 꼭대기가 화면 위로 잘린다(src/gameplay/menuCamera.ts). 근거: tests/visual/baseline/menu_844x390_creta.jpg.

<!-- followup: fu-3b6a1497ed96 | source: ioniq6 | task: 8 | date: 2026-12-25 | status: open | taken: - -->
상대 차가 코스 643m 부근의 움푹 넓어진 곳에 갇혀 완주하지 못할 수 있다(480판 중 2판). 재현: createHarness(course, { seed: 34, model: "ioniq5n", playerInput: EXPERT 운전자 }), 시드 35도 같음. 3번 차 elantran.
