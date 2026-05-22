# Day 11 · 측정 단위 변환 트레이너

> 1일 1바이브코딩 — 100개 교실용 미니 웹앱 중 **#011**.
> 초등 3~6학년 · 단원 직후 5분 드릴.

길이·무게·들이·시간 단위 변환을 한 카드씩 풀고, 즉시 채점하고, 단위 사이의 간격을 시각화한 변환표로 감각을 익힙니다. 학생 정보는 저장·전송되지 않습니다.

![설정 화면](docs/screenshot-setup.png)

## 실행 방법

`index.html` 만 있으면 끝납니다. 외부 CDN 의존이 0개라 정적 호스팅 어디서나 그대로 동작합니다.

### 1) 공개 데모 (GitHub Pages)
👉 **<https://989-alt.github.io/project-11-cheukjeong-danwi-byeonhwan/>**

### 2) 로컬에서 띄우기
```bash
git clone https://github.com/989-alt/project-11-cheukjeong-danwi-byeonhwan.git
cd project-11-cheukjeong-danwi-byeonhwan
python3 -m http.server 5180 --bind 127.0.0.1
# 브라우저에서 http://127.0.0.1:5180/ 열기
```

### 3) 인쇄 학습지
우측 상단 "학습지 인쇄" 버튼 → 카테고리·난이도·문항 수 선택 → 정답표 토글 → 인쇄.

## 핵심 기능

| 기능 | 설명 |
|---|---|
| **4 카테고리 × 3 난이도** | 길이(mm·cm·m·km) · 무게(g·kg·t) · 들이(mL·L) · 시간(초·분·시) × 쉬움/보통/도전 |
| **즉시 채점 드릴** | 답 입력 → Enter → 정/오답 즉시 표시. 자동으로 다음 문항. |
| **단위 변환표 시각화** | 도전 난이도·2단계 이상 변환에서 SVG 로그 슬라이더로 정답·내 답 위치 비교 |
| **오답 재시험** | 라운드 종료 시 틀린 문항만 모아 재라운드 |
| **학습지 인쇄** | 10·20문항 A4 학습지를 `@media print` 로 즉시 출력 |
| **개인정보 0** | 이름·번호·점수 저장 없음. 새로고침 = 초기화. |

![슬라이더 시각화](docs/screenshot-slider.png)

## 사용 시나리오

- **TV 시연**: 카테고리·난이도 큰 글씨로 띄우고, 한 명씩 답 입력.
- **1:1 드릴**: 단원 직후 5분, 학생 본인 기기에서 자기 진도로.
- **학습지 출력**: 인쇄 → 종이 시험으로 그대로 사용.

## 절대 안 하는 일

- 서버 전송·외부 API 호출 없음 (Gemini 미사용).
- 학생 점수·이름·사진 저장 없음.
- CDN 의존 0 — 자기완비 vanilla CSS · vanilla JS.

## 기술 스택

- 단일 `index.html` + `styles.css` + `app.js` (ES module)
- 외부 라이브러리 0개
- SVG 변환표 시각화 (로그 스케일)
- 시스템 폰트(Inter fallback → SF Pro / system stack)

## 디자인

**Linear** ([awesome-design-md](https://github.com/google/design.md) 컬렉션).
다크 캔버스(#010102) + lavender-blue 단일 액센트(#5e6ad2).
정/오답만 의미상 success/danger 컬러 보조.

## 접근성

- 대비 ≥ 4.5:1 (본문 #f7f8f8 on #010102 ≈ 19.5:1)
- 모든 인터랙티브 요소에 visible focus ring
- 정/오답을 색 + 아이콘 + 텍스트 3중 표시
- 키보드 단축키: Enter(제출/다음), Esc(중단), Tab/Arrow
- `prefers-reduced-motion` 존중

## 적용한 skill

| skill | 역할 |
|---|---|
| `brainstorming` | MUST/SHOULD/MUST NOT 정리 — scope creep 차단 |
| `ui-ux-pro-max` | 접근성·인터랙션 가드레일 적용 |
| `senior-devops` (재정의) | 단일 HTML 자기완비 구조 |
| `webapp-testing` | Playwright headless e2e 12개 시나리오 |

## 라이선스

이 토픽은 100개 시리즈의 일부입니다. 마스터 시트: [`989-alt/1-day-1-code-project`](https://github.com/989-alt/1-day-1-code-project).
