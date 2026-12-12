"""Сравнение двух видов экрана «Словарь»: А — карточки, Б — список.

Запуск: npm run build && npm run preview, затем python tests/measure.py
Вид переключается кнопками «Список / Карточки»; словарь — 14 начальных слов и растущий словарь из 42 записей.
"""
import json
import math
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173"
VIEWPORTS = {"desktop": (1440, 900), "mobile": (390, 844)}
PAGE_STEP = 0.875             # доля экрана, на которую прокручивает PageDown или свайп
M, P, K = 1.35, 1.10, 0.20    # операторы KLM (Card, Moran, Newell), с
SELECT = M + P + K            # решить, навести, нажать
SCROLL = M + P                # понять, что слова нет, и прокрутить


def measure(page, variant, vp, topic=None, big=False):
    w, h = VIEWPORTS[vp]
    page.set_viewport_size({"width": w, "height": h})
    page.goto(BASE + "/")
    page.evaluate("localStorage.clear()")
    if big:  # растущий словарь: начальные 14 слов, повторённые трижды (42 записи)
        page.reload()  # приложение записывает начальные слова в localStorage
        page.evaluate("""() => { const w = JSON.parse(localStorage.getItem('words'));
          const all = [0, 1, 2].flatMap(k => w.map(x => ({ ...x, id: x.id + 100 * k })));
          localStorage.setItem('words', JSON.stringify(all)); }""")
    page.goto(BASE + "/#/words")
    page.reload()
    page.evaluate("document.fonts.ready")
    if variant == "a":
        page.get_by_role("button", name="Карточки").click()
    if topic:
        page.locator(".toolbar select").select_option(topic)
    page.wait_for_timeout(300)
    sel = ".card" if variant == "a" else ".row"
    d = page.evaluate("""(sel) => {
      const nav = document.querySelector('.nav');
      const fixed = getComputedStyle(nav).position === 'fixed';
      const tabH = fixed ? nav.getBoundingClientRect().height : 0;
      const header = document.querySelector('.header').getBoundingClientRect().height;
      const items = [...document.querySelectorAll(sel)].map(el => {
        const r = el.getBoundingClientRect();
        const t = el.querySelector('a').getBoundingClientRect();
        const st = el.querySelector('.badge').getBoundingClientRect();
        return { top: r.top + scrollY, bottom: r.bottom + scrollY, height: r.height,
                 tx: t.left, ty: t.top + scrollY, sx: st.left, sy: st.top + scrollY };
      });
      return { innerH: innerHeight, tabH, header, items };
    }""", sel)
    items = d["items"]
    view_bottom = d["innerH"] - d["tabH"]
    step = (d["innerH"] - d["tabH"]) * PAGE_STEP
    first = sum(1 for it in items if it["bottom"] <= view_bottom + 0.5)
    scrolls = [max(0, math.ceil((it["bottom"] - view_bottom) / step)) for it in items]
    times = [SELECT + n * SCROLL for n in scrolls]
    vis = [it for it in items if it["bottom"] <= view_bottom + 0.5]
    path = sum(math.dist((a["tx"], a["ty"]), (b["tx"], b["ty"])) for a, b in zip(vis, vis[1:]))
    to_status = sum(math.dist((it["tx"], it["ty"]), (it["sx"], it["sy"])) for it in items) / len(items)
    return {
        "variant": variant, "viewport": vp, "size": f"{w}x{h}", "topic": topic, "big": big,
        "items_total": len(items), "item_height": round(sum(i["height"] for i in items) / len(items), 1),
        "content_top": round(items[0]["top"]), "first_screen_items": first,
        "first_screen_share": round(first / len(items) * 100),
        "columns": len({round(i["tx"]) for i in items}),
        "list_height": round(items[-1]["bottom"] - items[0]["top"]),
        "screens_to_view_all": 1 + max(scrolls), "scrolls_avg": round(sum(scrolls) / len(scrolls), 2),
        "klm_avg_s": round(sum(times) / len(times), 2), "klm_max_s": round(max(times), 2),
        "eye_path_px_per_word": round(path / max(1, len(vis) - 1)),
        "term_to_status_px": round(to_status),
    }


if __name__ == "__main__":
    out = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(locale="ru-RU")
        page.route("**/api.dictionaryapi.dev/**", lambda r: r.fulfill(status=404, body="{}"))
        for topic, big in ((None, False), ("Путешествия", False), (None, True)):
            for vp in VIEWPORTS:
                for variant in ("a", "b"):
                    r = measure(page, variant, vp, topic, big)
                    out.append(r)
                    print({k: r[k] for k in ("big", "variant", "viewport", "topic", "items_total", "item_height", "content_top", "first_screen_items", "columns", "list_height", "screens_to_view_all", "klm_avg_s", "klm_max_s", "eye_path_px_per_word", "term_to_status_px")})
        b.close()
    Path(__file__).with_name("measurements.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
