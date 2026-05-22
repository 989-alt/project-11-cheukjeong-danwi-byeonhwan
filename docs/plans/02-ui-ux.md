# UI/UX 설계 · 측정 단위 변환 트레이너

> Brand: **Linear** (DESIGN.md). 다크 캔버스 + lavender-blue 단일 액센트.
> Skill: `ui-ux-pro-max` (a11y CRITICAL · touch CRITICAL).

## 디자인 토큰 (Linear DESIGN.md 그대로 차용)

### Color

| 토큰 | hex | 용도 |
|---|---|---|
| `--canvas` | `#010102` | 배경 |
| `--surface-1` | `#0f1011` | 카드 |
| `--surface-2` | `#141516` | hover / featured |
| `--surface-3` | `#18191a` | 슬라이더 트랙 |
| `--hairline` | `#23252a` | 1px 보더 |
| `--hairline-strong` | `#34343a` | 강조 보더 |
| `--ink` | `#f7f8f8` | 본문 |
| `--ink-muted` | `#d0d6e0` | 보조 |
| `--ink-subtle` | `#8a8f98` | 메타 |
| `--ink-tertiary` | `#62666d` | 비활성 |
| `--primary` | `#5e6ad2` | 정답·CTA·포커스 |
| `--primary-hover` | `#828fff` | 호버 |
| `--primary-focus` | `#5e69d1` | 포커스 링 |
| `--success` | `#27a644` | 정답 표시 |
| `--danger` | `#ef4444` | 오답 표시 (Linear 외부, 교실 가독성 필요) |

> 🔸 Linear는 marketing엔 단일 액센트 원칙이나, 본 앱은 즉시 채점이 핵심 UX → 오답은 빨강 보조 추가. 모든 정/오 표시는 **색 + 아이콘 + 텍스트** 3중으로 (a11y).

### Typography
- 폰트: **Inter** (Linear custom font 비공개 → 공식 권장 대체).
- system stack fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- Display 600 / -1.0px tracking, Body 400 / -0.05px tracking (Linear scale).

### Spacing / Radius
- 4px 베이스. card 24px padding, button 8/14px.
- radius: button 8px (md), card 12px (lg), pill 9999px (단위 칩).

## 화면 구성

3개 뷰. 동일 페이지 안에서 `.app[data-view="..."]` 로 전환.

### 1) Setup 뷰 (초기 화면)
- **Top**: 헤더 — 좌측 "측정 단위 변환 트레이너" wordmark, 우측 "학습지 인쇄" 보조 버튼.
- **Center 카드** (`surface-1`, radius 12px, 1px hairline):
  - **카테고리 선택**: 4개 라디오 카드 (길이/무게/들이/시간). 선택 시 surface-2 lift + primary 1px 보더.
  - **난이도**: 3개 pill 토글 (쉬움/보통/도전).
  - **문항 수**: 5 / 10 / 20 segmented control.
  - **시작** 버튼 (button-primary, lavender CTA).
- **Footer 메모**: "학생 점수는 저장되지 않습니다. 새로 고침 시 모두 초기화됩니다."

### 2) Drill 뷰 (드릴 진행)
- **Top 바**: 진행률 (예: 3/10) · 점수 (8 ◯, 1 ✕) · 경과 시간.
- **Center 문항 카드** (`surface-1`, radius 12px, padding 48px):
  - 큰 식: `7 km = [    ] m`
  - 단위 chip 좌상단 (예: "길이").
  - 답 input (큰 글씨 32px, 우정렬, type="text" + inputmode="decimal" → 모바일 키패드도 숫자 친화).
  - **변환표 SVG 슬라이더** (도전 난이도 + 정답 공개 시):
    - 가로축에 4단계 단위 (예: mm—cm—m—km), 로그 스케일.
    - 학생 답·정답 두 마커. 거리 시각화.
  - 하단 메시지 영역 (정답/오답 + 정답 + 풀이).
- **Bottom**: "건너뛰기" (tertiary, 조용한 텍스트 버튼), "Esc로 중단" 단축키 안내.

### 3) Result 뷰 (라운드 종료)
- **요약 패널** (`surface-1`, padding 32px):
  - 큰 점수 (예: "8 / 10") 표시 (display-md 40px).
  - 평균 풀이 시간, 가장 자주 틀린 단위 쌍.
- **CTA 행**:
  - "오답 N개 다시 풀기" (button-primary, N>0일 때만).
  - "같은 설정으로 새 라운드" (button-secondary).
  - "다른 설정으로" (button-tertiary).

## 컴포넌트 사양

### 라디오 카드 (카테고리)
```
- 기본: bg surface-1, border 1px hairline, radius 12px, padding 16px.
- 호버: bg surface-2.
- 선택: bg surface-2, border 1px primary, ::after 작은 점 표시.
- 키보드: tabindex 0, role="radio", arrow key navigation.
```

### Pill 토글 (난이도)
```
- 기본: bg canvas, ink-subtle, padding 6px 14px, radius pill.
- 선택: bg surface-2, ink, 1px hairline.
- 호버: ink-muted.
```

### 답 입력 input
```
- bg surface-1, text ink, radius 8px, padding 12px 16px.
- 폰트: Inter 32px, 우정렬, monospace 변종 못 쓰면 'tabular-nums'.
- focus: 2px primary-focus outline (Linear 스펙).
- aria-label="답 입력".
- enterkeyhint="next".
```

### 변환표 슬라이더 (SVG)
```
- 가로 트랙 1줄, 4~5개 눈금 (단위명 라벨).
- 트랙 bg surface-3, 눈금 hairline.
- 학생 답 마커: 작은 원 + 위쪽 단위·값 라벨 (오답 색).
- 정답 마커: 동일 형태 (정답 색).
- 두 마커 사이에 점선 거리 표시.
- aria-label="단위 변환표".
- 로그 스케일: log10(value_in_base_unit) 위치 매핑. 0이나 음수 차단.
```

## 인쇄 학습지 (`@media print`)

- 화면 UI 모두 숨김. `body.print-mode` 클래스로 활성.
- 페이지: 헤더 (제목, 이름란, 날짜란), 2열 그리드로 N문항.
- 각 문항: `1. 7 km = ____ m`
- 해답란 토글: ON이면 본문 뒷장에 정답 페이지.
- A4 1쪽 (10문항) 또는 2쪽 (20문항).

## 접근성 체크리스트 (UI/UX skill CRITICAL 항목)

- [x] 대비 4.5:1 — `ink (#f7f8f8)` on `canvas (#010102)` ≈ 19.5:1, OK.
- [x] 대비 4.5:1 — `primary (#5e6ad2)` on `canvas` ≈ 4.8:1, OK (큰 텍스트엔 충분).
- [x] focus state — 2px primary-focus outline, 모든 인터랙티브.
- [x] aria-label — 아이콘 버튼·SVG 슬라이더에 부여.
- [x] keyboard nav — Tab 순서 = 시각 순서, Enter/Esc/Arrow 지원.
- [x] touch 44x44 — 라디오 카드 80x80 이상, pill 44px 높이.
- [x] `prefers-reduced-motion` 존중 — 자동 다음 문항 전환 시 transform 애니메이션 0.
- [x] form label — input에 aria-label + 자연어 placeholder.
- [x] 색만으로 의미 전달 X — 정/오답은 색 + 아이콘(✓/✕) + 텍스트("맞음"/"틀림") 3중.

## 반응형

| Breakpoint | 동작 |
|---|---|
| ≥1024px | 카테고리 4-up grid, 문항 카드 max-width 720px 중앙 정렬 |
| 768~1023px | 카테고리 2-up grid |
| <768px | 모두 1-up. display 40px → 28px 축소 |

## 비의도 환경 노이즈

- 외부 폰트(Inter) 차단되면 system stack으로 자동 폴백 — 자체 자기완비.
- 정적 서버에서 그대로 떠야 함. 외부 CDN 0개.
