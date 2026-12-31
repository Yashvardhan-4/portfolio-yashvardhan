"""Desktop Chromium smoke test. Run against a production build.

Install Python Playwright and its Chromium browser, then run
python scripts/check-motion.py http://127.0.0.1:3191
Timing is diagnostic. Compare runs on the same machine and renderer.
"""

import sys
from playwright.sync_api import expect, sync_playwright


def sample(page, action):
    result = page.evaluate("""async action => {
      const start = performance.now();
      const frames = [];
      let last = start;
      if (action === "theme") document.querySelector(".day-button").click();
      else document.querySelector('nav a[href="/#' + action + '"]').click();
      while (last - start < 1500) {
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        frames.push(now - last);
        last = now;
      }
      return {
        framesPerSecond: Math.round(1000 * frames.length / (last - start)),
        longestFrameMs: Math.round(Math.max(...frames)),
        over34ms: frames.filter(gap => gap > 34).length
      };
    }""", action)
    print(action, result)


def check(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url, wait_until="domcontentloaded")
    intro = page.locator("dialog[open]")
    expect(intro).to_be_visible()
    page.keyboard.press("Escape")
    expect(intro).to_be_visible()
    expect(page.locator(".hero-title.is-ready")).to_be_visible(timeout=15000)
    page.wait_for_selector(".field canvas")
    page.wait_for_timeout(2500)
    sample(page, "theme")
    expect(page.locator("html")).to_have_attribute("data-theme", "light")
    page.evaluate("() => { for (let i=0;i<3;i++) document.querySelector('.day-button').click() }")
    expect(page.locator("html")).to_have_attribute("data-theme", "dark")
    assert page.evaluate("localStorage.getItem('yashvardhan-theme')") == "dark"
    page.mouse.move(640, 460)
    page.mouse.wheel(0, 400)
    page.wait_for_function("Math.abs(scrollY - 380) < 3")
    page.mouse.wheel(0, -400)
    page.wait_for_function("scrollY < 3")
    sample(page, "work")
    canvas = page.wait_for_selector(".flux-lines-canvas")
    for index in (2, 3, 1, 0):
        choice = page.locator("#work button[aria-pressed]").nth(index)
        choice.click()
        expect(choice).to_have_attribute("aria-pressed", "true")
        page.wait_for_function("!document.documentElement.classList.contains('lenis-scrolling')")
    sample(page, "about")
    sample(page, "contact")
    globe = page.locator("canvas[aria-label*='Planet Earth']")
    expect(globe).to_be_in_viewport(timeout=12000)
    sample(page, "theme")
    sample(page, "work")
    assert canvas.evaluate("el => el === document.querySelector('.flux-lines-canvas')")
    expect(page.locator("#contact")).to_have_attribute("data-offscreen", "")
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator(".field canvas")).to_have_count(0)
    page.locator(".wordmark").click()
    page.wait_for_function("scrollY === 0")
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            check(browser.new_page(viewport={"width": 1440, "height": 810}),
                  sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000")
        finally:
            browser.close()
