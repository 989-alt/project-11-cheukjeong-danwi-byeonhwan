# Dev Cycle 2 · 수정 사항

P2-1 / P2-2 두 가지 시각 폴리시 적용. 로직 변경 없음.

## styles.css 변경

```css
.chip {
  ...
  justify-self: start;  /* added: grid stretch 차단 */
}

.segmented {
  ...
  justify-self: start;  /* added: grid stretch 차단 */
}
```

## 재검증
cycle 1과 동일한 Playwright e2e 재실행 후 P2 시각 비교.
