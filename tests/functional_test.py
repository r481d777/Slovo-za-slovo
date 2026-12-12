"""Функциональное тестирование «Слово за слово» (Playwright).

Запуск: npm run build && npm run preview, затем python tests/functional_test.py
Ответы Free Dictionary API подменяются сохранённым ответом (journey.json),
поэтому тесты не зависят от сети; ошибка и долгая загрузка имитируются так же.
"""
import json
import re
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173"
JOURNEY = json.loads((Path(__file__).parent / "journey.json").read_text(encoding="utf-8"))
CORS = {"Access-Control-Allow-Origin": "*"}
RESULTS, PENDING = [], []
MODE = {"api": "ok"}


def api(route):
    if MODE["api"] == "hang":
        PENDING.append(route)
        return
    if MODE["api"] == "error":
        return route.abort("internetdisconnected")
    if route.request.url.rstrip("/").endswith("/journey"):
        return route.fulfill(status=200, content_type="application/json", body=json.dumps([JOURNEY]), headers=CORS)
    return route.fulfill(status=404, content_type="application/json", body='{"title":"No Definitions Found"}', headers=CORS)


def go(page, path="/"):
    page.goto(f"{BASE}/#{path}")


def fresh(page, path="/"):
    page.goto(BASE + "/")
    page.evaluate("localStorage.clear()")
    page.reload()
    go(page, path)


def rows(page):
    return page.locator(".row")


# ---------- маршрутизация
def t_routes(page):
    fresh(page)
    for path, title in [("/", "Учите слова без лишнего"), ("/words", "Мой словарь"), ("/words/new", "Новое слово"),
                        ("/words/3", "journey"), ("/words/3/edit", "Изменить слово")]:
        go(page, path)
        expect(page.locator("h1")).to_have_text(title)


def t_nav(page):
    go(page, "/")
    page.locator(".nav").get_by_role("link", name="Словарь").click()
    expect(page.locator("h1")).to_have_text("Мой словарь")
    expect(page.locator(".nav").get_by_role("link", name="Словарь")).to_have_class(re.compile("active"))
    page.locator(".nav").get_by_role("link", name="Добавить").click()
    expect(page.locator("h1")).to_have_text("Новое слово")


def t_404(page):
    go(page, "/no/such/page")
    expect(page.locator("h1")).to_have_text("Страница не найдена")
    page.get_by_role("link", name="На главную").click()
    expect(page.locator("h1")).to_have_text("Учите слова без лишнего")


def t_word_missing(page):
    go(page, "/words/999")
    expect(page.locator("h1")).to_have_text("Слово не найдено")


# ---------- формы
def t_form_empty(page):
    fresh(page, "/words/new")
    page.get_by_role("button", name="Сохранить").click()
    expect(page.locator(".form-error")).to_have_text("Заполните слово и перевод")


def t_form_latin(page):
    page.fill("input[name=term]", "привет")
    page.fill("input[name=translation]", "hello")
    page.get_by_role("button", name="Сохранить").click()
    expect(page.locator(".form-error")).to_have_text("Слово пишется латинскими буквами")


def t_form_duplicate(page):
    page.fill("input[name=term]", "Journey")
    page.fill("input[name=translation]", "путешествие")
    page.get_by_role("button", name="Сохранить").click()
    expect(page.locator(".form-error")).to_have_text("Такое слово уже есть в словаре")
    page.fill("input[name=term]", "journeys")
    expect(page.locator(".form-error")).to_have_count(0)


# ---------- CRUD
def t_create(page):
    fresh(page, "/words/new")
    page.fill("input[name=term]", "breakthrough")
    page.fill("input[name=translation]", "прорыв")
    page.get_by_role("button", name="Сохранить").click()
    expect(page.locator("h1")).to_have_text("Мой словарь")
    expect(rows(page)).to_have_count(15)
    # новое слово ещё не повторяли, поэтому оно первое в сортировке «Давно не повторял»
    expect(rows(page).first).to_contain_text("breakthrough")
    expect(rows(page).first).to_contain_text("ещё не повторяли")


def t_persist(page):
    page.reload()
    expect(page.get_by_role("link", name="breakthrough")).to_be_visible()


def t_update(page):
    page.get_by_role("link", name="breakthrough").click()
    page.get_by_role("link", name="Изменить").click()
    expect(page.locator("input[name=translation]")).to_have_value("прорыв")
    page.fill("input[name=translation]", "прорыв, открытие")
    page.get_by_role("button", name="Сохранить").click()
    expect(page.locator(".row").filter(has_text="breakthrough")).to_contain_text("прорыв, открытие")


def t_toggle(page):
    page.get_by_role("link", name="breakthrough").click()
    expect(page.locator(".badge")).to_have_text("Учу")
    page.get_by_role("button", name="Отметить выученным").click()
    expect(page.locator(".badge")).to_have_text("Выучено")
    page.get_by_role("button", name="Вернуть в изучение").click()
    expect(page.locator(".badge")).to_have_text("Учу")


def t_delete(page):
    page.get_by_role("button", name="Удалить").click()
    expect(page.locator("h1")).to_have_text("Мой словарь")
    expect(page.get_by_role("link", name="breakthrough")).to_have_count(0)
    page.get_by_role("button", name="Удалить borrow").click()
    expect(rows(page)).to_have_count(13)


# ---------- API
def t_api_loading(page):
    fresh(page)
    MODE["api"] = "hang"
    go(page, "/words/3")
    expect(page.get_by_text("Загрузка…")).to_be_visible()
    MODE["api"] = "ok"
    while PENDING:
        PENDING.pop().abort()


def t_api_success(page):
    fresh(page, "/words/3")
    expect(page.locator(".phonetic")).to_be_visible()
    expect(page.locator(".dictionary")).to_contain_text("travelling")


def t_api_error(page):
    MODE["api"] = "error"
    fresh(page, "/words/3")
    expect(page.get_by_text("Не удалось найти слово в онлайн-словаре.")).to_be_visible()
    MODE["api"] = "ok"


def t_api_notfound(page):
    go(page, "/words/7")  # salary: в подменённом API статьи нет — ответ 404
    expect(page.get_by_text("Не удалось найти слово в онлайн-словаре.")).to_be_visible()


# ---------- списки и пустые состояния
def t_search(page):
    fresh(page, "/words")
    expect(rows(page)).to_have_count(14)
    page.fill("input[type=search]", "dead")
    expect(rows(page)).to_have_count(1)
    page.fill("input[type=search]", "сосед")
    expect(page.get_by_role("link", name="neighbour")).to_be_visible()


def t_sort(page):
    page.fill("input[type=search]", "")
    sort = page.locator(".toolbar select")
    expect(rows(page).nth(1)).to_contain_text("flour")       # 15 дней назад
    expect(rows(page).nth(1)).to_contain_text("15 дней назад")
    sort.select_option("new")
    expect(rows(page).first).to_contain_text("neighbour")    # добавлено последним
    sort.select_option("abc")
    expect(rows(page).nth(1)).to_contain_text("colleague")   # borrow, colleague, ...


def t_view(page):
    page.get_by_role("button", name="Карточки").click()
    expect(page.locator(".card")).to_have_count(14)
    expect(page.locator(".card").first).to_contain_text("Повтор:")
    page.get_by_role("button", name="Список").click()
    expect(rows(page)).to_have_count(14)


def t_empty_search(page):
    page.fill("input[type=search]", "zzzz")
    expect(page.get_by_text("Ничего не найдено")).to_be_visible()


def t_empty_dictionary(page):
    fresh(page)
    page.evaluate("localStorage.setItem('words', '[]')")
    page.reload()
    expect(page.get_by_text("0%")).to_be_visible()
    go(page, "/words")
    expect(page.get_by_text("Ничего не найдено")).to_be_visible()
    page.evaluate("localStorage.clear()")


# ---------- задание дня
def answer(page, text):
    page.get_by_label("Ответ").fill(text)
    page.get_by_role("button", name="Проверить").click()


def t_task_home(page):
    fresh(page)
    chips = page.locator(".task-words li")
    expect(chips).to_have_count(5)
    expect(chips.first).to_have_text("брать взаймы")         # borrow ещё не повторяли
    expect(page.get_by_text("Серия: 0 дней")).to_be_visible()


def t_practice_wrong(page):
    page.get_by_role("link", name="Начать задание").click()
    expect(page.locator(".practice-word")).to_have_text("брать взаймы")
    answer(page, "borow")
    expect(page.locator(".feedback")).to_contain_text("Неверно")
    expect(page.locator(".feedback")).to_contain_text("borrow")


def t_practice_right(page):
    page.get_by_role("button", name="Дальше").click()
    expect(page.locator(".practice-word")).to_have_text("мука")
    answer(page, " Flour ")                                   # регистр и пробелы не важны
    expect(page.locator(".feedback")).to_contain_text("Верно!")


def t_practice_finish(page):
    page.get_by_role("button", name="Дальше").click()
    for word in ("deadline", "luggage", "recipe"):
        answer(page, word)
        page.get_by_role("button", name="Завершить" if word == "recipe" else "Дальше").click()
    expect(page.get_by_text("Верно: 4 из 5")).to_be_visible()
    page.get_by_role("link", name="На главную").click()
    expect(page.get_by_text("Серия: 1 день")).to_be_visible()
    expect(page.get_by_text("Задание на сегодня выполнено")).to_be_visible()
    # flour вспомнили — дата обновилась; borrow ошиблись — дата не изменилась
    go(page, "/words")
    expect(page.locator(".row").filter(has_text="flour")).to_contain_text("сегодня")
    expect(rows(page).first).to_contain_text("borrow")
    expect(rows(page).first).to_contain_text("ещё не повторяли")


def t_streak(page):
    for last, count, expected in (("1", 3, "Серия: 4 дня"), ("3", 3, "Серия: 1 день")):
        fresh(page)
        page.evaluate(f"""() => {{ const d = new Date(); d.setDate(d.getDate() - {last});
          const s = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
          localStorage.setItem('streak', JSON.stringify({{ count: {count}, lastDay: s }})); }}""")
        go(page, "/practice")
        page.reload()
        for _ in range(5):
            answer(page, "x")
            page.locator(".feedback button").click()
        go(page, "/")
        expect(page.get_by_text(expected)).to_be_visible()


def t_practice_empty(page):
    fresh(page)
    page.evaluate("""() => { const w = JSON.parse(localStorage.getItem('words')).map(x => ({ ...x, learned: true }));
      localStorage.setItem('words', JSON.stringify(w)); }""")
    page.reload()
    expect(page.get_by_text("Все слова выучены")).to_be_visible()
    go(page, "/practice")
    expect(page.locator("h1")).to_have_text("Повторять нечего")
    page.evaluate("localStorage.clear()")


# ---------- адаптивность
def t_mobile(page):
    page.set_viewport_size({"width": 390, "height": 844})
    fresh(page)
    nav = page.locator(".nav")
    assert nav.evaluate("e => getComputedStyle(e).position") == "fixed"
    nav.get_by_role("link", name="Словарь").click()
    expect(page.locator("h1")).to_have_text("Мой словарь")
    page.set_viewport_size({"width": 1440, "height": 900})


def t_overflow(page):
    bad = []
    for w in (360, 390, 768, 1024, 1280, 1440):
        page.set_viewport_size({"width": w, "height": 900})
        for path in ("/", "/words", "/words/3", "/words/new", "/words/3/edit", "/practice", "/nope"):
            go(page, path)
            page.wait_for_timeout(120)
            sw = page.evaluate("document.documentElement.scrollWidth")
            if sw > w:
                bad.append(f"{path}@{w}: {sw}")
    page.set_viewport_size({"width": 1440, "height": 900})
    assert not bad, bad


# ---------- сценарий
def t_scenario(page):
    fresh(page)
    page.get_by_role("link", name="Добавить слово").click()
    page.fill("input[name=term]", "journal")
    page.fill("input[name=translation]", "дневник")
    page.get_by_role("button", name="Сохранить").click()
    go(page, "/")
    expect(page.locator(".task-words li").first).to_have_text("дневник")  # новое слово — первым
    page.get_by_role("link", name="Начать задание").click()
    answer(page, "journal")
    expect(page.locator(".feedback")).to_contain_text("Верно!")
    go(page, "/words")
    page.fill("input[type=search]", "journal")
    page.get_by_role("link", name="journal").click()
    expect(page.get_by_text("Последний повтор: сегодня")).to_be_visible()
    page.get_by_role("button", name="Отметить выученным").click()
    go(page, "/")
    expect(page.get_by_text("Выучено 6 из 15 слов")).to_be_visible()


GROUPS = [
    ("Маршрутизация", [("Все экраны открываются по своим адресам", t_routes), ("Переходы по меню и активный пункт", t_nav),
                       ("Неизвестный адрес — страница 404", t_404), ("Несуществующее слово — сообщение", t_word_missing)]),
    ("Формы", [("Пустая форма — сообщение об ошибке", t_form_empty), ("Слово не латиницей — ошибка", t_form_latin),
               ("Дубликат — ошибка, исчезает при вводе", t_form_duplicate)]),
    ("CRUD", [("Создание слова", t_create), ("Сохранение после перезагрузки", t_persist), ("Редактирование слова", t_update),
              ("Отметка «Выучено» и возврат", t_toggle), ("Удаление со страницы слова и из списка", t_delete)]),
    ("API", [("Загрузка", t_api_loading), ("Успешный ответ: транскрипция и значение", t_api_success),
             ("Ошибка сети", t_api_error), ("Слова нет в словаре (404)", t_api_notfound)]),
    ("Списки и пустые состояния", [("Поиск по слову и переводу", t_search), ("Сортировка: давно не повторял, новые, по алфавиту", t_sort),
                                   ("Переключение «Список / Карточки»", t_view), ("Ничего не найдено", t_empty_search),
                                   ("Пустой словарь", t_empty_dictionary)]),
    ("Задание дня", [("Задание на главной: 5 слов, которые дольше не повторяли", t_task_home),
                     ("Неверный ответ — показан правильный", t_practice_wrong),
                     ("Верный ответ без учёта регистра и пробелов", t_practice_right),
                     ("Итог, серия дней, дата повтора обновлена только у верных", t_practice_finish),
                     ("Серия продолжается после вчерашнего дня и сбрасывается после перерыва", t_streak),
                     ("Все слова выучены — повторять нечего", t_practice_empty)]),
    ("Адаптивность", [("Телефон: меню внизу экрана", t_mobile), ("Нет горизонтальной прокрутки: 7 экранов × 6 ширин", t_overflow)]),
    ("Сценарий", [("Добавить слово, повторить в задании, отметить выученным", t_scenario)]),
]


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/api.dictionaryapi.dev/**", api)
        for group, tests in GROUPS:
            print(group)
            for name, fn in tests:
                try:
                    fn(page)
                    RESULTS.append({"group": group, "name": name, "ok": True})
                    print("  PASS", name)
                except Exception as e:  # noqa: BLE001
                    RESULTS.append({"group": group, "name": name, "ok": False, "error": str(e).splitlines()[0][:200]})
                    print("  FAIL", name, "—", str(e).splitlines()[0][:200])
        page.unroute_all(behavior="ignoreErrors")
        browser.close()
    ok = sum(r["ok"] for r in RESULTS)
    print(f"\nИтого: {ok} из {len(RESULTS)}; ошибок JavaScript: {len(errors)}")
    Path(__file__).with_name("results.json").write_text(json.dumps({"results": RESULTS, "js_errors": errors}, ensure_ascii=False, indent=1), encoding="utf-8")
    sys.exit(0 if ok == len(RESULTS) and not errors else 1)


if __name__ == "__main__":
    main()
