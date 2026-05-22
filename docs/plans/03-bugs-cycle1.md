# Test Cycle 1 · 버그 보고

> Tester role · `webapp-testing` skill · Playwright headless chromium.

## 환경
- 정적 서버: `python3 -m http.server 5180 --bind 127.0.0.1`
- with_server.py: 단일 서버 wrap.
- chromium-headless-shell v1223.

## 실행 결과: ✅ **All e2e checks passed**

10개 시나리오 모두 통과 — console error 0개, page error 0개.

## 검증한 시나리오

1. Setup 뷰 로드 + 제목 표시.
2. 카테고리/난이도/문항수 선택 토글 동기화.
3. Drill 진입 → input 자동 포커스.
4. 정답 입력 (3회) → "맞았어요" 피드백.
5. 오답 입력 (1회) → "틀렸어요" + 정답 표시.
6. 건너뛰기 (1회) → "skip" 상태.
7. 자동 advance — `idx` 증가가 4초 안에 발생.
8. Result 뷰 점수 = "3 / 5" (정확).
9. 오답 재시험 진입 후 모두 정답 → 재라운드 점수 "3 / 3".
10. Esc → setup 복귀.
11. 학습지 인쇄 모달 → 카테고리 변경 → 정답표 체크 → Esc로 닫힘.
12. 도전 난이도에서 오답 → SVG 슬라이더 마커 ≥1개 렌더.

## P0/P1 버그: **0건**

## P2 (시각 폴리시 · 비차단)

| 항목 | 현상 | 조치 |
|---|---|---|
| P2-1 | drill 카드 안 `.chip` ("무게" 등) 배경이 그리드 셀 전폭으로 늘어남. inline 보이기 의도. | CSS `.chip { justify-self: start }` 추가. |
| P2-2 | setup 카드 안 `.segmented` ("5/10/20")이 field 폭 전체로 늘어남. inline 의도. | CSS `.segmented { justify-self: start }` 추가. |

→ cycle 2에서 Dev에 전달, 둘 다 즉시 수정 가능.

## 종료 조건
P0·P1 0건 + e2e 0 fail → 배포 가능 상태. cycle 2는 폴리시 적용 후 재검증 1회만 수행 후 종료.
