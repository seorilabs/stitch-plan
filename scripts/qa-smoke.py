"""Execute the Stitch Plan journey against the running Expo Web development build."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

WORKSPACE_KEY = "stitch-plan:workspace.v1"


def goto_home(page):
    page.get_by_role("button", name="Back", exact=True).click()


def fill_swatch(page, name, needle, stitches, rows, raw):
    page.get_by_role("button", name="Add swatch", exact=True).click()
    fields = {
        "name": name, "yarn": "Wool", "stitchPattern": "Stockinette", "needle": needle,
        "stitches": stitches, "rows": rows, "blockedWidth": "10", "blockedHeight": "10",
        "rawHeight": raw,
    }
    for key, value in fields.items():
        page.get_by_test_id(f"swatch-{key}").fill(value)
    page.get_by_test_id("save-swatch").click()
    expect(page.get_by_test_id("page-edit")).to_be_visible()


def import_backup(page, payload):
    with page.expect_file_chooser() as event:
        page.get_by_role("button", name="Import backup", exact=True).click()
    event.value.set_files({"name": "backup.json", "mimeType": "application/json", "buffer": payload})


def run(context, url, output):
    page = context.new_page()
    page.set_default_timeout(6500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    response = page.goto(url)
    assert response and response.status == 200
    expect(page.get_by_role("heading", name="Stitch Plan", exact=True)).to_be_visible(timeout=30000)
    if output:
        page.screenshot(path=output / "01-home.png", animations="disabled")
    page.get_by_test_id("open-example").click()
    expect(page.get_by_test_id("cell-1-0")).to_contain_text("100.0 cm")
    expect(page.get_by_test_id("cell-2-1")).to_contain_text("100.0 cm")
    page.get_by_test_id("cell-2-1").press("Enter")
    if output:
        page.screenshot(path=output / "02-comparison.png", animations="disabled")
    page.get_by_test_id("use-size").click()
    expect(page.get_by_text("55.5 cm", exact=True)).to_be_visible()
    expect(page.get_by_text("168", exact=True)).to_be_visible()
    if output:
        page.screenshot(path=output / "03-plan.png", animations="disabled")
    print("Example compares both swatches and updates the working length.")

    page.get_by_role("button", name="New comparison", exact=True).click()
    page.get_by_test_id("compare-sizes").click()
    expect(page.get_by_text("Enter a length between 1 mm and 10 m.")).to_have_count(2)
    page.get_by_test_id("draft-name").fill("Sweater")
    page.get_by_test_id("draft-width").fill("100")
    page.get_by_test_id("draft-length").fill("60")
    page.get_by_test_id("size-name-0").fill("M")
    page.get_by_test_id("size-count-0").fill("220")
    page.get_by_role("button", name="Add a size", exact=True).click()
    page.get_by_test_id("size-name-1").fill("L")
    page.get_by_test_id("size-count-1").fill("240")
    fill_swatch(page, "A", "4", "22", "30", "9.375")
    fill_swatch(page, "B", "3.5", "24", "28", "9.25")
    page.reload()
    page.get_by_role("button", name="Continue comparison", exact=True).click()
    expect(page.get_by_test_id("draft-name")).to_have_value("Sweater")
    expect(page.get_by_test_id("size-count-1")).to_have_value("240")
    context.set_offline(True)
    page.get_by_test_id("compare-sizes").click()
    page.get_by_test_id("cell-0-0").click()
    page.get_by_test_id("use-size").click()
    expect(page.get_by_text("56.3 cm", exact=True)).to_be_visible()

    page.evaluate("sessionStorage.setItem('stitch-plan:fail-next-save', 'workspace.v1')")
    page.get_by_test_id("plan-action").click()
    expect(page.get_by_text("Couldn’t save your changes. Try again.")).to_be_visible()
    assert page.evaluate(f"JSON.parse(localStorage.getItem('{WORKSPACE_KEY}')).library.plans.length") == 0
    page.get_by_test_id("plan-action").click()
    expect(page.get_by_text("Plan saved", exact=True)).to_be_visible()
    context.set_offline(False)
    print("Draft survives reload. An offline save failure preserves the plan for retry.")

    goto_home(page)
    page.get_by_role("button", name="Swatches", exact=True).click()
    page.get_by_role("button", name="A · Stockinette", exact=True).click()
    page.get_by_test_id("swatch-blockedWidth").fill("9")
    page.get_by_test_id("save-swatch").click()
    goto_home(page)
    page.get_by_role("button", name="Saved plans", exact=True).click()
    page.get_by_role("button", name="Sweater", exact=True).click()
    expect(page.get_by_text("100.0 cm", exact=True)).to_be_visible()
    goto_home(page)
    goto_home(page)
    page.get_by_role("button", name="Settings", exact=True).click()
    with page.expect_download() as event:
        page.get_by_role("button", name="Export backup", exact=True).click()
    raw = event.value.path().read_bytes()
    backup = json.loads(raw)
    assert backup["plans"][0]["comparison"]["swatches"][0]["blockedWidth"] == 100000
    assert backup["swatches"][0]["blockedWidth"] == 90000
    import_backup(page, raw)
    expect(page.get_by_text("Backup imported", exact=True)).to_be_visible()
    backup["swatches"][0]["yarn"] = "Linen"
    import_backup(page, json.dumps(backup).encode())
    expect(page.get_by_text("The backup contains a different version of a saved item. Your data was kept.")).to_be_visible()
    import_backup(page, b"not json")
    expect(page.get_by_text("Couldn’t use this backup file. Check the file and try again.")).to_be_visible()
    assert page.evaluate(f"JSON.parse(localStorage.getItem('{WORKSPACE_KEY}')).library.swatches[0].yarn") == "Wool"
    page.get_by_role("button", name="in", exact=True).click()
    goto_home(page)
    page.get_by_role("button", name="Saved plans", exact=True).click()
    page.get_by_role("button", name="Sweater", exact=True).click()
    expect(page.get_by_text("39.4 in", exact=True)).to_be_visible()
    goto_home(page)
    goto_home(page)
    page.get_by_role("button", name="Settings", exact=True).click()
    page.get_by_role("button", name="Delete app data", exact=True).click()
    expect(page.get_by_text("Delete 1 saved plans, 2 swatches and any draft? Exported files stay where you saved them.")).to_be_visible()
    page.get_by_role("button", name="Cancel", exact=True).click()
    page.get_by_role("button", name="Delete app data", exact=True).click()
    page.get_by_role("button", name="Delete from this device", exact=True).click()
    expect(page.get_by_text("App data deleted", exact=True)).to_be_visible()
    import_backup(page, raw)
    expect(page.get_by_text("Backup imported", exact=True)).to_be_visible()
    assert page.evaluate(f"JSON.parse(localStorage.getItem('{WORKSPACE_KEY}')).library.plans.length") == 1
    print("Saved snapshot is immutable. Backup deduplication, conflict, malformed input and restore passed.")

    page.get_by_role("button", name="Deutsch", exact=True).click()
    expect(page.get_by_role("heading", name="Einstellungen")).to_be_visible()
    page.get_by_role("button", name="한국어", exact=True).click()
    expect(page.get_by_role("heading", name="설정")).to_be_visible()
    page.get_by_role("button", name="繁體中文", exact=True).click()
    expect(page.get_by_role("heading", name="設定")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert not errors, errors
    print("Language switching and mobile width passed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8126")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(viewport={"width": 360, "height": 640}, device_scale_factor=3, locale="en-US")
        run(context, args.url, args.screenshots)
        context.close()
        browser.close()


if __name__ == "__main__":
    main()
