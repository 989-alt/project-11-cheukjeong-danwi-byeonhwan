"""End-to-end Playwright smoke tests for 측정 단위 변환 트레이너.

Run via:
    python3 webapp-testing/scripts/with_server.py \
      --server "python3 -m http.server 5180 --bind 127.0.0.1 --directory ." --port 5180 \
      -- python3 tests/e2e.py
"""

from __future__ import annotations

import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright, expect, Page, ConsoleMessage


URL = "http://127.0.0.1:5180/"
SHOT_DIR = Path(__file__).resolve().parent.parent / "screenshots"
SHOT_DIR.mkdir(exist_ok=True)

# we treat these as environment-noise, not bugs
NOISE_SUBSTRINGS = [
    "favicon.ico",  # not provided, harmless 404
]


def is_noise(msg: str) -> bool:
    return any(sub in msg for sub in NOISE_SUBSTRINGS)


def shot(page: Page, name: str) -> None:
    page.screenshot(path=str(SHOT_DIR / name), full_page=True)


def hookup_logs(page: Page, console_errors: list[str], page_errors: list[str]) -> None:
    def on_console(msg: ConsoleMessage) -> None:
        if msg.type in ("error",) and not is_noise(msg.text):
            console_errors.append(msg.text)

    def on_page_error(err) -> None:
        text = str(err)
        if not is_noise(text):
            page_errors.append(text)

    page.on("console", on_console)
    page.on("pageerror", on_page_error)


def expect_no_errors(label: str, console_errors: list[str], page_errors: list[str]) -> None:
    if console_errors or page_errors:
        print(f"❌ [{label}] console_errors={console_errors!r} page_errors={page_errors!r}")
        sys.exit(1)


def get_correct_answer_from_eq(page: Page) -> str:
    """Read the question from the DOM via the JS state, return the correct answer string."""
    return page.evaluate(
        """
        () => {
          const s = window.__app.state;
          const q = s.questions[s.idx];
          return q.answerStr;
        }
        """
    )


def run() -> None:
    console_errors: list[str] = []
    page_errors: list[str] = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()
        hookup_logs(page, console_errors, page_errors)

        # ---------- Setup view ----------
        page.goto(URL)
        page.wait_for_load_state("networkidle")
        expect(page).to_have_title(__import__("re").compile(r"측정 단위 변환 트레이너"))
        expect(page.locator("#setup-title")).to_be_visible()
        shot(page, "01-setup.png")
        expect_no_errors("after-load", console_errors, page_errors)

        # change difficulty to easy (more predictable integer answers)
        page.locator('.pill[data-difficulty="easy"]').click()
        expect(page.locator('.pill[data-difficulty="easy"]')).to_have_attribute("aria-checked", "true")

        # choose 5 questions
        page.locator('.seg[data-count="5"]').click()
        expect(page.locator('.seg[data-count="5"]')).to_have_attribute("aria-checked", "true")

        # category: length is default, click mass to test
        page.locator('.radio-card[data-category="mass"]').click()
        expect(page.locator('.radio-card[data-category="mass"]')).to_have_attribute("aria-checked", "true")
        shot(page, "02-setup-configured.png")

        # ---------- Start drill ----------
        page.locator("#btn-start").click()
        expect(page.locator('[data-view-id="drill"]')).to_be_visible()
        expect(page.locator("#answer")).to_be_focused()
        shot(page, "03-drill-q1.png")

        total = 5
        correct_count = 0
        wrong_count = 0
        for i in range(total):
            # confirm progress
            progress = page.locator("#progress-text").text_content() or ""
            assert progress == f"{i + 1}/{total}", f"progress mismatch: {progress!r}"

            if i < 3:
                # correct answer
                ans = get_correct_answer_from_eq(page)
                page.locator("#answer").fill(ans)
                page.locator("#answer").press("Enter")
                expect(page.locator("#feedback")).to_have_attribute("data-state", "ok", timeout=3000)
                correct_count += 1
            elif i == 3:
                # wrong answer
                page.locator("#answer").fill("99999999")
                page.locator("#answer").press("Enter")
                expect(page.locator("#feedback")).to_have_attribute("data-state", "ng", timeout=3000)
                wrong_count += 1
            else:
                # skip
                page.locator("#btn-skip").click()
                expect(page.locator("#feedback")).to_have_attribute("data-state", "skip", timeout=3000)
                wrong_count += 1

            # wait for advance
            if i < total - 1:
                page.wait_for_function(
                    "(idx) => window.__app.state.idx === idx",
                    arg=i + 1,
                    timeout=4000,
                )

        shot(page, "04-drill-mid.png")

        # ---------- Result view ----------
        page.wait_for_selector('[data-view-id="result"]:not([hidden])', timeout=4000)
        expect(page.locator("#result-score")).to_have_text(f"{correct_count} / {total}")
        replay_btn = page.locator("#btn-replay-wrong")
        expect(replay_btn).to_be_visible()
        shot(page, "05-result.png")
        expect_no_errors("after-result", console_errors, page_errors)

        # ---------- Replay wrong ----------
        replay_btn.click()
        expect(page.locator('[data-view-id="drill"]')).to_be_visible()
        new_total = wrong_count
        new_progress = page.locator("#progress-text").text_content() or ""
        assert new_progress == f"1/{new_total}", f"replay progress mismatch: {new_progress!r}"
        shot(page, "06-replay-start.png")

        # answer all wrong-quizzes correctly
        for i in range(new_total):
            ans = get_correct_answer_from_eq(page)
            page.locator("#answer").fill(ans)
            page.locator("#answer").press("Enter")
            expect(page.locator("#feedback")).to_have_attribute("data-state", "ok", timeout=3000)
            if i < new_total - 1:
                page.wait_for_function(
                    "(idx) => window.__app.state.idx === idx",
                    arg=i + 1,
                    timeout=4000,
                )

        page.wait_for_selector('[data-view-id="result"]:not([hidden])', timeout=4000)
        expect(page.locator("#result-score")).to_have_text(f"{new_total} / {new_total}")
        expect(page.locator("#btn-replay-wrong")).to_be_hidden()
        shot(page, "07-result-allcorrect.png")
        expect_no_errors("after-replay", console_errors, page_errors)

        # ---------- Esc returns to setup ----------
        page.locator("#btn-same-again").click()
        expect(page.locator('[data-view-id="drill"]')).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.locator('[data-view-id="setup"]')).to_be_visible()
        shot(page, "08-esc-back-to-setup.png")
        expect_no_errors("after-esc", console_errors, page_errors)

        # ---------- Print modal ----------
        page.locator("#btn-print").click()
        expect(page.locator("#print-modal")).to_be_visible()
        expect(page.locator('.pill[data-print-category="volume"]')).to_be_visible()
        page.locator('.pill[data-print-category="volume"]').click()
        page.locator("#chk-answers").check()
        shot(page, "09-print-modal.png")
        # close modal via escape
        page.keyboard.press("Escape")
        expect(page.locator("#print-modal")).to_be_hidden()
        expect_no_errors("after-print-modal", console_errors, page_errors)

        # ---------- Slider rendering check (force hard difficulty wrong) ----------
        page.locator('.pill[data-difficulty="hard"]').click()
        page.locator('.radio-card[data-category="length"]').click()
        page.locator('.seg[data-count="5"]').click()
        page.locator("#btn-start").click()
        expect(page.locator('[data-view-id="drill"]')).to_be_visible()
        page.locator("#answer").fill("0.0001")
        page.locator("#answer").press("Enter")
        expect(page.locator("#feedback")).to_have_attribute("data-state", "ng", timeout=3000)
        expect(page.locator("#slider-wrap")).to_be_visible()
        # SVG content should have markers
        marker_count = page.locator("#conv-slider circle").count()
        assert marker_count >= 1, f"expected at least 1 marker in slider, got {marker_count}"
        shot(page, "10-slider-rendered.png")
        expect_no_errors("after-slider", console_errors, page_errors)

        # ---------- Final ----------
        browser.close()

    print("✅ All e2e checks passed")


if __name__ == "__main__":
    run()
