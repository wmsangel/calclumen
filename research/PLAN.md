# CalcLumen — план

> Метки `<!-- crm:… -->` в конце строк связывают пункты с задачами izn.crm (сверка раз в 15 минут, коммиты «план: отмечено из CRM»). Не удалять; переписываешь пункт — метка остаётся в конце первой строки; переносишь в «Сделано» или в идеи — вместе с ней. Новому пункту метку не ставь — её поставит сверка.

Единый источник задач. Актуально: **2026-10-25** · калькуляторов ~132 · sitemap 166 ·
гайдов ~28. Порядок в очереди = приоритет (не дата). Теги темы: `индексация` · `трафик` ·
`контент` · `скорость` · `деньги` · `баг` · `инфра`. Теги исполнителя: `→cursor`/`→сам`/`→гибрид` (легенда ниже).

**Спринт 20.10–02.11** (разметка сроков 19.10, обновлено по ответам владельца): у каждого пункта срок
меткой `<!-- due:YYYY-MM-DD -->` в конце первой строки. В окно 20.10–02.11 — 5 пунктов (#1,3,4,6,9),
остальные 5 — на 03.11–16.11 (#2,5,7,8,10: ждут восстановления Google или вторичны). IDEAS.md пуст.
Решения владельца 19.10: AdSense — ждём трафик (не подаём); AUTO/health — завести MaxBounty/FlexOffers;
OneLink — настраиваем (шаги в #9); finance — построить 3 вечнозелёных (#6).

## Очередь

- [x] ✅ 14.11 **Отдать `/favicon.ico`** — сейчас 404 (93 запроса/нед по Cloudflare), в разметке объявлен только `/icon.svg`; положить `public/favicon.ico` (32×32) или 301 `/favicon.ico` → `/icon.svg` `баг` `→cursor` (SEO, 2026-11-05) <!-- crm:0mw2xnwgvd7d52fabb0e7f322 -->

**Режим исполнения** (кто делает дешевле по токенам владельца):
`→cursor` — механика / большой объём однотипного письма по стабильному паттерну;
ты пишешь промт, Cursor делает, ты — спот-чек (выборка + сборка/линт).
`→сам` — трудное не напечатать, а *решить*: судейство (SEO по дельте, что откатывать),
контент (текст = продукт), завязка на нестандартный стек/конвенции; выноса нет смысла.
`→гибрид` — подход и первый образец за тобой, тираж по образцу — Cursor.
Глубина проверки: `→cursor` — спот-чек; `→сам` и рискованное — полное ревью.

1. **ЛЕЧЕНИЕ ОБВАЛА ПОКАЗОВ (решение владельца 16.11; диагностика сети: два перелома 29.08 и 27.10, ядро срезано своими <!-- crm:0mwiss8avc18be760ad939049 -->
   руками, Google не пересканировал кластеры после 25.08, Bing ранжирует именно их; Googlebot 450 мс).** Проверки 15.12 и 05.01.
   Ядро зафиксировано 16.11: 135 калькуляторов + 27 гайдов + 57 кластерных URL (research/index-core-2026-11-16.md,
   rhythm/calclumen.com.md). Шаги и дни (ритм не ломаем: вт — налоговый хаб, чт — контент):
   - **Шаг 1 (16.11, сделано):** Removals стоп, сокращений нет, ядро записано. Предусловие шага 3 — отменить 3 prefix-Removals
     (units/data/combinations) в GSC (кто — см. вопрос диспетчеру).
   - ✅ **Шаг 4 (чт 19.11 ✅ интерцепция включена; контроль crawl stats 03.12):** TTFB Googlebot 450 → <200 мс: OpenNext Cache API / edge-кэш HTML (рецепт сети: foundaday 14.11, (закрыто 15.12 по замерам) <!-- crm:0mwis99albfa94ccf616416c0 -->
     pawdget 18.11), проверка `cf-cache-status`/TTFB под UA Googlebot; контроль по crawl stats 03.12.
2. **Мониторить возврат индексации и показов** — money-страницы висят «unknown»/«crawled, <!-- due:2026-12-26 --> <!-- crm:0mvarrq879483bda28298ad8b -->
   not indexed», показы ~0, кликов из поиска 0 (понижение). Все внутренние рычаги под обнаружение
   уже в проде (контекстные ссылки + embed-движок + Spotlight + «Try also»). `трафик`
   📊 **Срез 03.11 (seo-stats):** показы/клики 7д = **0 / 0**, 28д = **42 показа / 1 клик**, пред-28д = **78 / 0**
   → показы ПАДАЮТ (после GSC-removals тонкие unit-страницы ушли из поиска — почти весь прежний показ был с них).
   Индекс: посл. GSC Pages (27.10) ~1360, сейчас сжимается removals'ами; url_inspection-сэмпл (ноя): 127 indexed /
   270 crawled-not-indexed / 696 unknown → money-страницы в индекс НЕ заходят. **ВЫВОД: НЕ возвращаемся** —
   поисковый трафик ~0, money-страницы не индексируются; идёт запланированная чистка тонкого + ждём бэклинки/время.
   Baseline для след. среза (16.11): 28д = 42 показа / 1 клик, индекс ~1360↓. `трафик`
   ⚠️ **К 16.11 нужен РАЗБОР ПРИЧИНЫ, а не срез (диспетчер 05.11):** почему money-страницы не заходят в индекс —
   что именно в 270 «просканировано, не проиндексировано» и 696 «неизвестны Google» (какие URL/кластеры, в sitemap
   ли они, дата последнего обхода, canonical Google vs наш, есть ли на них внутренние ссылки), и вывод, что чинить.
   · **→сам** (чтение данных GSC/CF + судейство; не код)
3. **Сверять ЖИВЫЕ офферы еженедельно + заводить новые одобренные** — ⚠️ аппрувы Admitad <!-- due:2026-12-27 --> <!-- crm:0mvarrq8a86f59ada20afff1a -->
   ОТКАТЫВАЮТСЯ (12.10 так умерли Square + Doctronic). Раз в неделю: `GET /advcampaigns/
   website/2988056/` → у каждого нашего оффера `connection_status=active`, иначе убрать из кода.
   ✅ Сверка 12.11 (чт по ритму): Admitad API 11/11 active (43 кампании сайта), 20/20 диплинков 302 на верные площадки.
   Другие active — только single-geo RU/BR/CZ/MX/RO + Hide Expert VPN WW (4-й VPN — не ставлю, дубль NordVPN/PureVPN/AdGuard);
   «PureVPN Many Geos» из аудита в списке сайта нет (у нас PureVPN 34688 уже стоит). Заводить/убирать нечего. След. сверка 19.11.
   **03.11:** сверку НЕ дублирую — идёт сетевой Admitad-аудит диспетчера (итоги от него). По быстрой проверке
   02.11 (44 кампании) новых одобренных гео-релевантных офферов под calclumen нет → заводить нечего. Срок → 10.11.
   **Итоги аудита диспетчера (05.11):** мёртвых ссылок в коде нет. Одобрены, но не размещены: Bang Bang Education,
   Eset BR, Fiesta Credito, Gran Cursos BR, Hide Expert VPN WW, HoraCredit RO, Pujckaplus CZ, PureVPN Many Geos,
   SOS credit CZ, UOL Host BR, X-Fit OLD. Решение владельца: ставить только там, где оффер подходит странице.
   На сверке 10.11 решить: PureVPN Many Geos (сверить с уже стоящим PureVPN — не дубль ли) / Hide Expert VPN;
   гео-кредиты (RO/CZ/MX) на finance-страницах — только если по GA4/CF есть трафик из этих стран.
   ✅ Сверка 2026-10-27: все 20 офферов живые. Admitad API — 11/11 active+connected (откатов нет).
   Indoleads — 9/9 диплинков 302 на верные площадки. Новых гео-релевантных активных нет (остальное
   single-geo RU/BR/CZ/MX или дубль-VPN). CJ проверен в кабинете (владелец залогинился): approved=0 →
   заводить нечего; 2 pending (AAA 5128949, Aflac 5424279), 2 declined (Aeroflow 4959947, Ally 5300495
   — у Ally EPC $1069, кандидат на переподачу). FlexOffers (~30.10) + MaxBounty (ждёт звонок) — owner-side.
   Следующая сверка — 03.11. `деньги`
   · **→сам** (внешний API + аппрувы откатываются → решать что убрать/завести; полное ревью)



**↓ Отложено до восстановления Google** (строить контент/менять инфру сейчас = впустую или рискованно):

4. **⚠️ Гео take-home pay по штатам US + UK** — крупный programmatic, топ-CPM. <!-- due:2027-02-16 --> <!-- crm:0mvarrq8o1279508307ae45e6 -->
   ⚠️ Сверка 16.10: базовые `income-tax-calculator` / `paycheck-calculator` / `salary-to-hourly`
   УЖЕ есть — открыт только **погеоштатный programmatic-слой** (сотни страниц типа
   /take-home-pay/california). Нужен источник налоговых данных по штатам + UK. ПОСЛЕ восстановления. `контент`
   · **→гибрид** (каркас: источник данных + шаблон + первый штат = сам; тираж на 50 штатов + UK = cursor)
5. **Amazon OneLink мультигео UK/CA/AU** (владелец 19.10 — настраиваем; сейчас только .com/US): <!-- due:2026-12-27 --> <!-- crm:0mvarrq8ua90ba19fda461de0 -->
   ⏸ **ПЕРЕНЕСЕНО на ~30.11 (владелец 31.10):** разбор партнёрок показал, что живых кликов на Amazon
   у calclumen почти нет → гео-ссылки сейчас ничего не дадут. Вернёмся, когда появятся реальные
   Amazon-клики / гео-трафик.
   Шаги ВЛАДЕЛЬЦУ (когда вернёмся):
   1) зарегистрироваться в Amazon Associates каждой гео: UK — affiliate-program.amazon.co.uk,
      Canada — associates.amazon.ca, Australia — affiliate-program.amazon.com.au; получить
      tracking-тег в каждой (вид `calclumen-21` / `calclumen0c-20` и т.п.);
   2) в US Associates Central (associates.amazon.com) → Tools → OneLink: включить OneLink и
      связать UK/CA/AU-аккаунты;
   3) прислать мне 3 гео-тега + подтвердить домены (.co.uk / .ca / .com.au).
   МОЙ этап после этого: расширить `/go/<slug>` на гео-редирект по стране визитёра (на CF —
   заголовок `cf-ipcountry`) → нужный Amazon-домен + тег. PA-API (реальные фото/ASIN) — отдельно, после 3 продаж. `деньги`
   · **→сам** (гео-редирект в /go/ после получения тегов + интеграция)

## Сделано

- **План контента и фич до 06.12** (08.12) <!-- crm:0mw8uw0xh94283c5af22baf07 -->
- **AdSense — ОТКАЗ «Бесполезный контент» (10.11) → разбор и исправления, переподача не раньше 25.11** (01.12) <!-- crm:0mvarrq8hbf2369c33b1a6ddf -->
- **Шаг 3+5 (сб 28.11)** (28.11) <!-- crm:0mwis9bwwdf77263fc5a862aa -->
- **Шаг 2б (сб 21.11, = AdSense «тонкие»)** (22.11) <!-- crm:0mwis9b7000109856f8ae561f -->
- **Шаг 2а (чт 19.11 ✅ сделано, CRM закрыта)** (22.11) <!-- crm:0mwis9ad1ba2aaddac87167fc -->
- **Завести US auto/finance партнёрские сети → закрыть пустые кластеры AUTO + health** (18.11) <!-- crm:0mvarrq8d0cfe6e8839d7e0a2 -->
- ✅ (CRM закрыта) **Собрать входящие бэклинки с сети на money-страницы** (07.11) <!-- crm:0mvarrq7y5739733a45a30cdb -->
- **✅ Вторая тройка вечнозелёных finance-калькуляторов — ЗАКРЫТА 07.11** <!-- crm:0mvarrq8k80b1b4861a82b227 -->
  rent-vs-buy (03.11, e3fbdd2) + bonus-tax + balance-transfer (07.11, a461b18). Все на проде: 200, canonical, в sitemap
  (176 URL), на хабе /finance. Формулы: rent-vs-buy — модель opportunity-cost (NYT); bonus-tax — IRS Pub 15 (2026);
  balance-transfer — арифметика. 16 юнит-тестов (всего 155). Первая тройка была 23.10 (property-tax/traditional-ira/cagr).

- **✅ Privacy-аудит сети — исправлено 31.10** (коммит 9e7d626, живо на проде). privacy + cookies теперь
  называют поимённо **GA4 (G-JY9FBM2921, cookies _ga/_ga_<id>)**, **Cloudflare Web Analytics** (cookieless)
  и **AdSense**, описан Consent Mode по регионам (EEA/UK/CH denied до согласия); убрана обтекаемая
  формулировка «privacy-conscious analytics». GA теперь стартует ТОЛЬКО на calclumen.com/www
  (проверка location.hostname в src/components/google-analytics.tsx, gtag.js инжектится внутри гейта) —
  не на превью/алиасах. Зеркало `calclumen.ocrsnip.workers.dev` закрыто (`workers_dev:false` в wrangler.jsonc
  → 404). Баннер согласия не трогал (работает верно). Одна локаль (en).

- **✅ Пилларный хаб /finance — ПИЛОТ 27.10** (коммит fc2fe47, живой на проде). Решение владельца:
  делать не «лендинги под рекламу» (это тот же thin/MFA-риск), а качественные тематические хабы,
  полезные сами по себе. /finance из тонкой сетки-карточек → настоящий пиллар: вступление + гид
  «какой калькулятор для какой задачи» (27 контекстных do-follow ссылок на money-калькуляторы) +
  разбор понятий (амортизация/капитализация/порядок погашения/правило 28-36) + FAQ с FAQPage-разметкой.
  CategoryPage получил опциональный слот `intro` (остальные 7 категорий не тронуты); контент в
  src/components/hubs/finance-hub.tsx. Даёт топикальный авторитет + внутреннюю перелинковку (восстановление
  + де-риск AdSense). **СЛЕДУЮЩЕЕ:** через ~2 недели посмотреть индексацию/показы /finance в GSC; если
  зайдёт — тем же качеством сделать Conversions + Health (НЕ массой по шаблону). `контент` · **→сам** (контент = продукт)

- **✅ GSC Removals тонких префиксов — 27.10** (ускорение выхода из-под демотации + де-риск AdSense).
  Код уже noindex+вне sitemap с 28.09 (проверено на проде: factors/is-prime/simplify/percent/gcf-lcm отдают
  `noindex, follow`), но ~1300 стр. ещё висели в индексе (GSC: проиндексировано ~1360 против 166 в sitemap;
  Google медленно перекрауливал). В GSC (Удаления → Временное удаление) поданы **12 префиксов «все URL с префиксом»**:
  /en/factors /is-prime /simplify /percent /gcf-lcm /multiples /units /roman-numerals /decimal-to-fraction
  /fraction-to-decimal /combinations /data — все «Запрос обрабатывается». Вылетят из поиска за часы (на ~6 мес),
  noindex закрепит навсегда. Не трогалось: внутренние ссылки (нужны, чтобы Googlebot увидел noindex), AdSense-скрипт.

- **✅ ПОЛНЫЙ ПЕРЕЕЗД Vercel → Cloudflare Workers — ЗАВЕРШЁН 25.10** <!-- crm:0mvarrq8x0d9dee726c29c4e2 -->
  `calclumen.com` отдаётся с CF Worker `calclumen` (прод `calclumen.ocrsnip.workers.dev`),
  привязан Custom Domain'ом. DNS-cutover в CF-дашборде (bind отказывался, пока висели старые
  Vercel-CNAME — code 100117): удалил apex+www Vercel-CNAME (MX/SPF/DKIM сохранены), привязал
  apex к Worker, восстановил www проксированным `CNAME www→calclumen.com` + Redirect Rule
  www→apex 301 (preserve query). Проверено на проде: server=cloudflare+cf-ray (нет x-vercel),
  locale 307→/en→200, /go/<slug> 302→amazon tag, /api/og 200 png, robots/sitemap, fo-verify,
  nofollow×20, loan-calculator 200, TLS ок, www→apex 301 с путём. `main` авто-деплоит Worker.
  ✅ Vercel отключён 25.10 (izn1/calc-tools → Settings → Git → Disconnect) — push в main больше
  не собирается на Vercel, только GitHub Actions → CF Worker. Проект Vercel сохранён (откат
  возможен). Детали — `research/CLOUDFLARE-MIGRATION.md`. `инфра`

_(последние ~2 недели)_

- **Cooking/baking конверсии — закрыто** (26.10, коммит 04333f2) <!-- crm:0mvarrq8r1e2f7b044aa04d1e -->
  cups↔grams и temperature-converter уже были; остаток — отдельная **oven-temperature-converter**
  (°C/°F/UK gas marks + fan −20 °C, таблица gas marks) — построена Cursor'ом по моему промту
  (docs/cursor-prompts/08-oven-temperature-converter.md), приёмка пройдена (формулы, lint, 139 тестов,
  build), влита в main, задеплоена на CF. ~133 калькулятора.

- **+6 finance-калькуляторов по спросу** (23.10, коммиты 244ccf0 + 8301cd8) — все с юнит-тестами
  (22 новых), verified в браузере, задеплоены, в IndexNow. Тройка плана #6: property-tax (FINANCIAL),
  traditional-ira, cagr (INVESTING). Плюс внеплановая тройка по пробелам: **apy**, **dividend** (+DRIP),
  **fire** (FIRE number + годы до независимости). math вынесена в src/lib/math; traditional-ira/cagr/
  apy/dividend/fire → INVESTING_SLUGS (TradingView); Amazon-карточки книг на investing-страницах.

- **События GA4 → сетевой стандарт** (15.10) — все кастомные события переименованы под общее
  соглашение сети, у каждого обязательный параметр `item` (ключ разбивки) + доп.:
  `tool_used {item=slug, action}`, `affiliate_click {item=offer, placement}`,
  `copy_click {item=slug, placement}`, `cta_click {item}`, `feedback_open/submit {item}`;
  Amazon-клики теперь тоже трекаются (`affiliate_click {platform=amazon}`, новый AmazonLink).
  Параметры `item/placement/platform/action` зарегистрированы в GA4 как event-scoped custom
  dimensions (свойство calclumen p549878079). Данные копятся с момента регистрации.
- **Чистка «Идеи» → план** (12.10) — все идеи рассмотрены и перенесены в очередь (п. 7–9);
  IDEAS.md — пустой инбокс.
- **Идеи из бэклога** (12.10) — Spotlight в тело calc-страниц («Try also», краулимая ссылка с
  каждого калькулятора); embeddable-набор 8→16 флагманов; 2 health-калькулятора: BAC (Widmark) +
  pregnancy-weight-gain (IOM). TDEE пропущен — дубль calorie-calculator.
- **Чистка мёртвых офферов** (12.10) — убраны Square (аппрув откатили) + Doctronic (suspended).
- **Унификация под сеть** (09–12.10) — доки к стандарту (PLAN/IDEAS/MONETIZATION), витрина в
  графитовом стиле (акцент #2f6f87), корневой HUB.md для пульта, SELF-DESCRIPTION.md.
- **Spotlight** (08.10) — недельный внутр. слот на главной (серверная ротация по ISO-неделе).
- **Контекстные do-follow ссылки** (08.10) — in-body на 4 money-страницах → сеть.
- **GA4-аналитика** (08.10) — `track()` + offer_click/calculator_use/embed_copy/feedback (Run 10/10).
- **Backlink-движок** (06.10) — встраиваемый виджет: iframe + do-follow «Powered by CalcLumen».
- **VEVOR оффер** (05.10) — HOME-кластер + ротация на главной.
- **Калькуляторы** (29.09–05.10): solar-panel, self-employment-tax, annuity, drywall, rmd, stair,
  rental-property, insulation, depreciation (очередь 10 запусков закрыта).
- **Schema-гигиена** (05.10) — точный applicationCategory + сшивка сущностей через @id.

## Заметки

**Срез индексации 12.11 (чт по ритму; baseline для 19.11/16.11-разбора):**
- GSC Pages: **проиндексировано 81** (27.10 было ~1360 → Removals/noindex ВЫЧИСТИЛИ тонкое; гейт AdSense по индексу
  практически закрыт), не проиндексировано 3 350: crawled-not-indexed 2 481, discovered-not-indexed 814, noindex 57, redirect 1.
- Показы/клики: 7д **0/0**, 28д **18 показов / 0 кликов** (прошлый срез 03.11: 42/1), пред-28д 61/1. Страниц с показами за 14д — ноль.
- Sitemap: Google читал 05.11, 174 URL, «проиндексировано через sitemap: 0». Все 172 lastmod были одинаковыми (= дата сборки)
  → сигнал мёртв; 12.11 lastmod оставлен только у главной и хабов (деплой в этот же ход).
- url_inspection (выборка калькуляторов, последний статус): «URL неизвестен Google» **40** (в т.ч. старые income-tax,
  paycheck, margin-markup, roth-ira), crawled-not-indexed **19** (10 из них обходились после 27.10), проиндексировано **14**.
- **Разбор причины (предварительно, доделать 16.11):** не техника (noindex/canonical/200 в норме, sitemap читается) —
  у домена после понижения обрушился crawl demand: Google читает sitemap, но не ставит URL в очередь (половина калькуляторов
  ни разу не обойдена), а обойдённые держит в «crawled, not indexed» = оценка качества/авторитета ниже порога.
  Рычаги в порядке силы: входящие ссылки (батч-3 роздан 07.11), запрос индексации вручную по money-страницам (квота ~10/день,
  начато 12.11), честный lastmod + внутренние ссылки с хабов (/finance есть, остальные хабы — 20.11), контент ≥450 слов +
  методика (15–22.11). Ожидание: сдвиг заметен не раньше 2–4 недель после ссылок.
- 12.11 действия: sitemap переотправлен в GSC (обработан 12.11, 177 URL, «Успешно»); запрос индексации вручную —
  mortgage-calculator ОТПРАВЛЕН (последний обход был 18.09, «ссылающаяся страница: не найдено»), loan-calculator —
  «Квота превышена»: дневную квоту URL Inspection уже расходует сетевой пайплайн подачи в GSC → ручные запросы
  не дублировать, а передать диспетчеру приоритетный список (mortgage, loan, compound-interest, apr, rent-vs-buy,
  home-affordability, salary-to-hourly, hourly-to-salary, inflation, finance-хаб) для очереди пайплайна.
  → 12.11 диспетчер завёл 9 задач «Подать в GSC» (+compound-interest уже стоял); квота ~11/день на аккаунт, разберёт за 1–2 дня.
- **Статистика сканирования GSC (выгрузка владельца 12.11, reports/crawl-stats-2026-11-12):** 64 запроса/день (+90% к пред. 30д),
  **ответ 483 мс** (норма сети 60–180), 200 = 97%, цель «обнаружено» 2% (остальное переобход), по типам JS 43% / HTML 29%,
  по роботам AdsBot 17% / ПК 28% / загрузка объектов 36% → бот ходит чаще, но тратит бюджет на JS/объекты и почти не открывает
  новое. Мой замер 12.11 (UA Googlebot, 5 страниц × 2): TTFB 0,33–2,84 с при `x-nextjs-cache: HIT` и БЕЗ `cf-cache-status`
  → HTML отдаёт Worker (кэш OpenNext), а не edge-кэш Cloudflare; разброс = холодные старты/догрузка кэша. HTML тяжёлый:
  главная **475 KB**, калькулятор ~150–160 KB; на странице 10 hashed JS-чанков (имена меняются каждый деплой → переобход).
  К разбору 16.11 / сб: (1) edge-кэш HTML (Cache Rule «cache everything» для /en/* с учётом cookie-баннера, либо Cache API
  в OpenNext), (2) ужать HTML главной (не инлайнить весь реестр/RSC-пейлоад), (3) стабильность чанков между деплоями (vendor-чанк),
  (4) AdsBot 17% — пока AdSense на пересмотре смысла ограничивать нет (без Mediapartners реклама не пройдёт), пересмотреть после.
- **10.12 чт (ритм: аудит, индексация, офферы).** Срез: GSC 7д 0 кликов / 0 показов, 28д 0 / 15 (пред. срез 08.12: 0 / 15); Bing 28д 15 кликов; URL Inspection (281 URL): индексировано 133, «просканировано, не проиндексировано» 54, неизвестны Google 85, noindex 9 (без изменений к 08.12; baseline для следующего раза: 133/54/85/9). События 28д: tool_opened 181, tool_used 4, affiliate_click 1. Офферы: offers_check — у calclumen замечаний нет; 20 из 20 партнёрских URL отдают 302; следующая сверка 17.12. Техника: AdSense-тег и мета видны краулеру (client=ca-pub-5535516142831006), ads.txt pub-…, workers.dev выключен (`workers_dev: false`), GA на /embed отсутствует, 8 последних деплоев success, TTFB /en/bac-calculator 0.58 с (замер с моей машины). Сделано днём: источники на 5 страницах здоровья + BAC; ядро кластеров +8 страниц Bing-спроса с блоком источников NIST; water/sleep/macro в noindex.
- **10.12 (аудит сети, приоритет):** bac-calculator получил методику и источники (WSP, NIST, NIAAA, CDC), бэклог 73 → 72. Ядро кластеров пересобрано по Bing (+7 units, +1 data), на страницах units/data/combinations появился блок источников (NIST), тест на коэффициенты. Удалений до 05.01.2027 нет. Пересчёт: в исходном ядре 57 страниц (21 units + 10 data + 26 combinations), порог Bing (>=20 показов/28д до 04.12) проходят 9 (4 data + 5 combinations), не проходят 48 (21 units + 6 data + 21 combinations); в первом отчёте ошибочно были 59/17/38. Решение диспетчера 10.12: 48 не трогать до теста 05.01.2027, 8 открытых 10.12 страниц считать отдельной группой (7 units + 1 data), не смешивать с исходными 57.
- **10.12 (доп. задача 2):** источники и методика на 5 страницах здоровья (BMR, target-heart-rate, calories-burned, ideal-weight, due-date), бэклог без источников 78 → 73. Источники сверены по Europe PMC (PubMed отдаёт ботам reCAPTCHA, не обходил). Не сделаны из пачки 1: BAC, body-fat, one-rep-max, water-intake, sleep, macro, ovulation (нужна переработка текста или noindex) и ипотечные.
- **09.12 (доп. задача диспетчера):** Keeper: кабинет «Account Not Active» → оффер и /go/keeper удалены из кода (404). **6/8 investment-fee-calculator** на проде (✅ <!-- crm:0mw8uga2zbfb945070341f750 -->): модель (1+r)(1−fee) как в SEC Investor Bulletin, дефолт = пример бюллетеня ($208 413 / $179 213), тест сверяет с цифрами бюллетеня; донор compound-interest-calculator.
- **08.12, ответ владельца через диспетчера:** «Reviewed by» остаётся. До 22.12 копить список изменённых страниц в
  research/review-list.md и приложить его к отчёту 22.12.
- **08.12 вт (ритм):** 6b8e97a — **T4 UK self-assessment** на проде (✅ <!-- crm:0mwd3lgkid45a2cc0b6926872 -->; ✅ план контента 0mw8uw0xh9; ✅ 0mw8ug9o95; ✅ 0mwpsudqf1; ✅ 0mwd3lfqub).
  Заглушки и недостоверное: capital gains (пороги 2025 → 2026, прибыль по ступеням), mileage (ставки 2024 → 2026), solar (убран отменённый
  кредит 30%), гайд про скобки (2024 → 2026), About/editorial (неподтверждённые «с 2010», «100+ стран»), car-maintenance в noindex.
  Тесты в CI перед деплоем + content-rules (стоп-слова, источники); бэклог без источников 78 страниц, только убывает.
  Следующий коммит: клики по кнопкам считаются tool_used; заголовок не распирает мобильный экран.
- **Сверка с CRM 08.12** (задачи, которых не было в плане):
  - ✅ Раздел self-employed tax (закрыто в CRM) <!-- crm:0mwd3jhww8 -->
  - Контент 7/8 lump-sum-vs-annuity <!-- crm:0mw8ugae6e --> <!-- due:2027-01-05 -->
  - Контент 8/8 credit-utilization <!-- crm:0mw8ugapy0 --> <!-- due:2027-01-19 -->
  - Retirement 1/6 rmd апгрейд <!-- crm:0mwd4wesyc --> <!-- due: 2027-01-05 -->
  - Retirement 3/6 social-security break-even <!-- crm:0mwd4wfkd6 --> <!-- due: 2027-01-19 -->
  - Retirement 4/6 retirement withdrawal <!-- crm:0mwd4wfx28 --> <!-- due: 2027-01-26 -->
  - Retirement 5/6 fire апгрейд <!-- crm:0mwd4xmotb --> <!-- due: 2027-02-02 -->
  - Retirement 6/6 uk state pension age <!-- crm:0mwd4wxg1c --> <!-- due: 2027-02-09 -->
  - Домен calclumen.com истекает, решить судьбу <!-- crm:0mx5p7tqx1 --> <!-- due: 2027-06-23 -->
- **05.12 сб (ритм):** 15e1582/3da816c — **.ics календарь сроков 1040-ES** (кнопка на quarterly-странице, 5 сроков, напоминания 14/3 дня; T2 ✅ <!-- crm:0mwd3lfquba40d0720845d1f7 closed -->), **НГ-гирлянда** (10.12–10.01 по дате посетителя; ✅ <!-- crm:0mwk84on5f63e93163fdf9c34 closed -->),
  gtag: из page_location вырезаются q/s/query/search, meta google-adsense-account в HTML (тег `client=ca-pub-…` краулеру виден), CSP нет, search шлёт len/kind. **Приёмка Cursor** <!-- crm:0mx945jxd7 --> <!-- due:2026-12-08 -->: три ветки cursor/* проверены на временной ветке (tsc 0, 238 тестов, build 0, coast-fire 231,377 ✓; eslint 33 — старые), в main НЕ влиты — ждут «да» владельца. CJ-отказы: Barclays, TaxSlayer → нет в плане (AFFILIATE.md). Retirement 2/6 (coast-fire): **влит и на проде 06.12 (2372e63)** — CRM 0mwd4wf786 ✅, приёмка 0mx945jxd7 ✅; аудит-находка (кластеры) <!-- crm:0mx9y75o49676ec66cbb13987 --> <!-- due:2026-12-12 -->.
- **03.12 Keeper:** кабинет «Account Not Active» (аккаунт отключён Keeper) — оффер остаётся снятым; ждём ответа поддержки, <!-- crm:0mx73bz3v91737358479a6e8b --> <!-- due:2026-12-22 -->; нет ответа → замена CJ/Impact.
- **03.12 чт (ритм, замеры):** GSC 7д 0/0, 28д 0 кликов / 15 показов (пред. 28д 1 / 37), данные до 30.11; Bing 7д 3 / 1 559, 28д 14 / 10 138.
  Инспекция: калькуляторы в индексе 16, «просканирована, не проиндексирована» 23 (было 20), «неизвестен» 41; кластеры units/data/combinations —
  108 в индексе (из всего), 25 просканированы, 34 неизвестны, 9 noindex. Офферы: Admitad 20/20 active, offers_check — замечаний по calclumen нет; все
  диплинки 3xx, **кроме Keeper: go2cloud offer 25 отдаёт 404 с ~21.11 (в браузере тоже) → оффер отключён на сайте (7e1945a), включить после проверки
  кабинета**; следующая сверка 10.12. Техника: CSP нет (маячок не блокируется), workers.dev 404, ads.txt на месте, deploy 100 %. **События:** tool_used 0 →
  подсказка «Pre-filled with an example — change any number» над калькулятором. **Страница 5/8** /en/home-sale-proceeds-calculator (7e1945a) ✅.
- **01.12 вт (ритм):** d7360aa — **/en/car-maintenance-cost-calculator** + печатный log (решение владельца 23.11, CRM 0mwstsd2sd ✅);
  подпись студии теперь «Made by Igor Zagorodnyi» (nofollow noopener) + Person founder/author в JSON-LD главной. Разбор событий: GA4 сессии
  80–90/день 23–24.11 → 10/день к 30.11 (скачок был нерегулярный), tool_opened 63/7д, **tool_used 0/7д** → узкое место «открыли → пользовались»:
  дефолтный результат виден сразу, поля не трогают; гипотеза — отсутствие побуждения менять входы (не баг: tool_used на проде срабатывает);
  следующий шаг — подсказка «Change the numbers to your own» у результата (чт 03.12). Задачи: AdSense 0mvarrq8hb закрыта (переподача — решение
  владельца, план Б Media.net), OneLink 0mvarrq8ua → 05.12 (действие владельца), переобход 57 URL 0mwzy3j3fc → 03.12 (<!-- crm:0mwzy3j3fc7d55e8ce3e7e143 --> <!-- due:2026-12-22 -->).
- **28.11 сб (ритм):** 977e622 — **57 кластерных URL возвращены** (cluster-core: index,follow + sitemap 240 + блок siblings; остальные
  noindex), критерий 05.01.2027 по показам Google; **/go B'** (click-time token, gotoken.ts + ClickTracker + route; в HTML и props нет
  партнёрских/ go-URL — 0 во всех проверенных страницах; голый/старый токен → 204, боты → 204, жест+свежий токен → 302), sub-id
  `calclumen-<страница>` на всех сетях (p1/subid/aff_sub/sid/ascsubtag); AliExpress и GetYourGuide на сайте не было; соцсетевых задач
  в CRM нет. Ссылки сети: nofollow, блок только на главной/about; было 563 ссылок; блок dofollow 28.08–23.10 (обвал показов с 29.08).
  Keeper-клик в отчёте — кабинет снова на логине. CRM: закрыта 3+5/5. <!-- crm:0mwis9bwwdf77263fc5a862aa closed 28.11 -->
- **24.11 вт (ритм; ход оборвался на лимите, доделано 26.11):** T3 /en/1099-vs-w2-calculator на проде (018b1fc): W-2 vs 1099 с
  бенефитами, break-even rate; 6 тестов (194), методология + 5 источников IRS. **Разбор событий недели:** GA4 после фикса consent —
  56–90 сессий/день (было ~8), но tool_opened 2–3/день: программные страницы (units/data/combinations…, ~половина лендингов) и гайды
  не имели событий вовсе → узкое место «нет инструментовки»; добавлен ToolEvents (tool_opened{tool=кластер,item=slug}) на 12 шаблонов,
  события print и search{len,kind}; проверено на проде (/en/units/50-kg-to-lbs → tool_opened:units в GA и маячке). **Ссылки сети:**
  блок «Our network» убран из футера шаблона (был **dofollow 28.08–23.10**, e2bc925→9e95e43; обвал показов начался 29.08 — на следующий
  день после появления блока), оставлен на / и /about (nofollow); in-body cross-links → nofollow; house-ad сети — только на главной
  (79a9046); на внутренних страницах ссылок на домены сети нет (кроме подписи студии). ✅ T3 CRM закрыта.
- **23.11 решение владельца — авто-довесок:** car-maintenance-cost-calculator + печатный maintenance log (PDF в браузере), одна задача
  ~1 день; спрос 1–1,4K/мес, CPC $3,89; в топе CarEdge/KBB/Edmunds/AAA → наша ценность — расчёт по пробегу/возрасту/типу с
  методологией и печатный лог. Партнёрки только Advance Auto Parts/AutoZone из открытых кабинетов; CarShield/Endurance — нет.
  **Срок: чт 26.11 вместо «4/8 travel-budget» (спрос 0; диспетчер 23.11)**; PDF-лог просто через window.print + печатную вёрстку, общая PDF-машинерия — в F2 12.12. Стоп 28.02.2027:
  <300 показов/нед или <10 кликов/нед → страницы по моделям не делать. <!-- crm:0mwstsd2sd5bfc9e58ebb135b --> <!-- due:2026-11-26 -->
- **21.11 сб (ритм):** 4cf1b08 — Next ^16.4.6 (advisory закрыт, нудж исчез, OG/страницы ок); **/go за жест-гейтом** (route handler
  src/app/go/[slug]/route.ts + src/lib/go.ts, 9 тестов): curl/боты/prefetch/не-navigate → 204, Chrome/Safari без Sec-Fetch-User → 204,
  жест → 302 с sub-id (keeper aff_sub, amazon ascsubtag); матрица на проде 204/302/204/302/204 ✓; подпись студии в футере
  (nofollow noopener, outbound_click); boost-links: 16 проиндексированных → 20 CNI in-body (каждая цель ≥2); методология на annuity,
  cagr, retirement-savings, home-equity (24 страницы всего); налоговая страница: «2026» в H1/title, +2 FAQ, NH. Keeper: клик в
  отчёте не проверен — сессия кабинета истекла (логин владельца) → 26.11. Doctronic broken_link: ссылки на сайте нет с 12.10 — старый
  диплинк, заменять нечего. CRM: закрыты Next, 2б; Keeper → 26.11. Сверка план↔CRM: внесено 13 меток, сроки Media.net/НГ сведены.
- **20.11 (к сб 21.11):** Admitad broken_links «calclumen.com → Doctronic 182747, клик 20.11 09:38»: на сайте ссылки нет с 12.10
  (a173b26; grep кода/прода по doctronic — 0, health-страницы чистые) → это старый диплинк из кэша/закладки с referrer calclumen;
  заменять нечего, в сб отчитаться строкой и убедиться, что в Admitad запись одиночная. Keeper: клик с меткой в Performance → Sub ID.
- **20.11 пт (поручение):** Keeper (HasOffers, прямая) подключён (4d5ebc3): оффер 25 «Free Trial ($50 CPA)», aff_id 2191, на 6
  налоговых страницах через `/go/keeper?src=<slug>` → `aff_sub=calclumen-<slug>`; клик-тест ✓; метка в отчёте — проверить. Владельцу:
  payment method + tax form в кабинете Keeper. Подробности research/AFFILIATE.md.
- **19.11 чт (ритм, замеры):** GSC 7д: 0 кликов / 2 показа; 28д: 0 / 10 (пред. 28д: 1 / 58); данные до 16.11. Bing 7д: 5 / 2 791,
  28д: 14 / 10 634. Инспекция калькуляторов (конвейер, 79 проверенных): в индексе 16, «просканирована, не проиндексирована» 20,
  «неизвестен» 43 — без изменений к 16.11. Офферы: Admitad 20/20 активны, 0 мёртвых, 20/20 диплинков 3xx; следующая сверка 26.11.
  **Sub-id введён на всех партнёрских ссылках** (763f490): Indoleads `p1=<slug>`, Admitad `subid=<slug>`, CJ `sid`, Amazon
  `/go/<slug>?src=<page>` → `ascsubtag=calclumen-<page>`; клик-тест Indoleads/Admitad — 302 с меткой; поиск метки в отчётах — 26.11.
  **TTFB:** `enableCacheInterception` включён (2d1e2e6), на проде `x-opennext-cache: HIT`, TTFB под UA Googlebot 0,31–0,60 с при
  сетевом поле из Бишкека ~0,31 с → воркер почти не добавляет; контроль по crawl stats Google ~03.12. **HTML 20 CNI vs 16 IDX:**
  CNI длиннее (медиана 691 vs 559 слов), методологии больше — причина не в разметке, а в возрасте/конкурентности; шаг 2б → перелинковка
  с 16 проиндексированных + worked examples. **GA4:** tool_used отмечен key event; события tool_opened/tool_used уже в списке событий.
  **CJ:** pending TurboTax/TaxAct/TaxSlayer; MRC — declined (auto), Barclays — 3 клика без заявки (пропустить, если не возьмёт 26.11).
  **Страница 3/8** /en/extra-payment-calculator на проде (2d1e2e6). Плагин: technical 95/100 по новой странице (без Medium+),
  content 78/100, E-E-A-T 66 — советы (год в title, H2 под запросы, поля SEP-IRA/медстраховка) → в сб 21.11.
  CRM-метки (одна задача — одна строка):
  - ✅ партнёрки AUTO/health (закрыто в CRM) <!-- crm:0mwlu1lxsc06ead10b69c955b -->
  - ✅ CJ заявки/статусы (закрыто в CRM) <!-- crm:0mwiradegdd036c1819e9d329 -->
  - Media.net (владелец: письмо pubsales) <!-- crm:0mwk66fae4ad70a65daf14f58 --> <!-- due:2027-01-06 -->
  - НГ-оформление <!-- crm:0mwk84on5f63e93163fdf9c34 --> <!-- due:2026-12-05 -->
  - ✅ Keeper: клик с меткой в Performance → Sub ID (закрыто в CRM) <!-- crm:0mwopoelic80d7b6666a43d33 -->
  - ✅ Next 16.4.6 (21.11) <!-- crm:0mwk91u252a07da96277b49ff -->
  - ✅ GA4 key event (19.11) <!-- crm:0mwk7itlx1a03dd2135800c6f -->
  - ✅ GSC Request Indexing add-days (конвейер) <!-- crm:0mwpsudqf1 --> <!-- due:2026-11-24 -->
- **17.11 вт (ритм):** T1 /en/quarterly-estimated-tax-calculator на проде (3a365ff): общий модуль federal-tax-2026.ts, 1040-ES-математика
  с 8 тестами, safe harbor 90/100/110 % и порог $1,000, 4 даты 2026, worked example в HTML ($80k → $3,746/кв.), методология + 5 источников;
  income-tax переведён на общие константы. Донор: iznkit /en/guides/freelance-tax-explained. Сетевые: НГ-оформление → CRM
  0mwk84on5f63e93163fdf9c34 (срок сб 05.12); сроки выровнены на дни группы B (План контента 06.12 → 05.12; остальные уже на вт/чт/сб);
  «Запросы без своей страницы» — раздел в context пуст («пары ещё не собраны»), не взял; sub-id ревизия — чт 19.11; маячок → b.izntools.com.
- **GA4 17.11 (поручение владельца — события инструментов):** причина «1 сессия за 14 дней при ~380 визитах» — Consent Mode
  default `denied` для ВСЕХ регионов; почти все визиты были неконсентными cookieless-пингами, которые GA4 при нашем объёме в отчёты
  не включает (моделирование требует ~1k консентных событий/день). Починено 8786b73+a2518f2: denied только EEA+IS/LI/NO+GB+CH до
  «Accept all», остальные — granted до «Reject non-essential» (`ec-consent=essential` теперь переприменяется при загрузке); privacy
  page переписан под это. События по стандарту сети: tool_opened{tool}, tool_used{tool} дебаунс 1,5 с, cta_click{placement,tool},
  affiliate_click{network,placement,tool} (Offer.network у всех 20 офферов + amazon), share{method,tool}; схема docs/analytics-events.md.
  Проверено на проде: page_view/tool_opened/tool_used уходят с `gcs=G111`, Realtime видит tool_used. GA4 Admin: созданы custom dimensions
  tool/network/method (+ были action/item/placement/platform). Key event tool_used — отметить чт 19.11, когда появится в списке событий. **izn-beacon подключён 17.11 (44835f6)** через track() + /izn-tools.json; на проде b.js грузится, очередь дренируется, POST /e уходит.
  ⚠️ Next 16.4.2 — уязвимость подтверждена bilimjol по первоисточникам (Moderate, батч advisory 03.11.2026, GHSA-mfr8-8qww-v76h,
  затронуты >=16.3.0 <=16.4.4, фикс 16.4.5). **Сб 21.11: поднять до ^16.4.6 руками** (не через нудж), tsc + 168 тестов + build по коду
  возврата + деплой + проверка /api/og; откат одним коммитом. CRM-задача срок 21.11.
- **Media.net 17.11 (решение владельца — план Б по рекламе):** официальных условий выплат нет (sign-up только через pubsales@media.net /
  форму), Inventory Policy требует ads.txt, оригинальный контент, органический трафик; крипта — «restricted». КГ не исключён; по обзорам
  NET-30, $100, wire/Payoneer. Рельс вероятно ДА — подтверждать ответом pubsales. Письмо-запрос готово в research/AFFILIATE.md
  (отправляет владелец). **Порядок: код Media.net не ставить до решения Google по переподаче AdSense (≥25.11).** CRM-задача срок 20.11.
- **CJ 16.11 (решение владельца — подключить CJ/Awin):** площадка calclumen.com в CJ есть (Property 101867578, Active);
  найдены TurboTax 1905878 (15% TY25), TaxAct 4110283 (10%), FreeTaxUSA 4526117 (15%, 90д), TaxSlayer 5273914 (0–10%),
  Barclays US Online Savings 4931276 (lead $0–250, EPC $1,116), Mortgage Research Center 7647072 (lead 60%); H&R Block и
  Credit Karma в CJ нет. второй заход 16.11 (после разрешения владельца): **TurboTax 1905878 и TaxAct 4110283 — PENDING**, FreeTaxUSA — авто-declined;
  TaxSlayer/Barclays/MRC — клик не оставляет записи (3/2/2 попытки) → владелец кликает по маршруту в заметке CRM; список в
  research/AFFILIATE.md (там же sub-id `sid`, ≤64 симв., правило проверки на проде). Старые заявки: Aflac pending; AAA, Aeroflow,
  Ally — declined. CRM-задача со сроком 19.11.
- Сверка CRM 13.11 (по просьбе владельца через диспетчера): закрыто 2 дубля (AdSense p3-копия 0mwc44jl…, Retirement 5/6
  с датой 17.11 — остался 02.02); сроки: self-employed-раздел → 15.12, favicon.ico → сб 14.11, гео take-home → 16.02.2027
  (гейт — восстановление индексации), заявка GSC apr-calculator → 16.11 (пайплайн); заметки «владелец: …» на ShareASale/Impact
  и OneLink. Остальные 24 даты совпадают с календарём до 24.12 и пенсионным янв–фев.
- Removals 12.11 (проверка по запросу диспетчера): все 12 префиксов (/data /combinations /fraction-to-decimal
  /decimal-to-fraction /roman-numerals /units /multiples /gcf-lcm /percent /simplify /is-prime /factors) — `index:false`
  в коде, на проде `noindex, follow`, в sitemap 0 URL, money-страницы (percentage-calculator, data-storage-converter)
  вне префиксов. Временное удаление истекает ~27.04.2027; noindex остаётся, возврата не будет. Строка в замеры 19.11.
- **Пилот claude-seo 12.11** (research/reports/seo-plugin-pilot-2026-11-12.md): найден и починен баг bonus-tax
  (float-проценты, 2d8b560); в сб 14.11 добавить: офферы ниже пояснения (сейчас первый H2 = офферы), тематические H2,
  убрать HowTo, Person-автор + sameAs, 404 meta, title главной; APR — поле «Nominal interest rate (APR %)» и description
  обещают больше, чем умеет; DOM главной 2439 элементов. Стандарт: `/seo technical` + `/seo schema` + `/seo page` на новое.
- Техника 12.11: thin → `noindex,follow` ок; зеркало workers.dev 404; GA только на calclumen.com; privacy называет GA4;
  прод 200 (/, /en, /en/finance, mortgage, sitemap, ads.txt, robots), деплои 4/4 success; AdSense: «Требуется действие:
  Бесполезный контент» (10.11) — не трогаем до чек-листа.

**Контекст №1 — понижение Google.** Домен алгоритмически понижен (159k показов/день в конце
авг → ~0 весь сент–окт, кликов из поиска 0) из-за молодого домена + ~0 бэклинков + массы тонких
шаблонных страниц. НЕ техника (robots/sitemap/CWV 100% зелёные, Bing показывает). Сделано: чистка
тонкого (noindex units/roman/data/combinations + математика; sitemap 2929→166). Остаётся:
**бэклинки** (рычаг №1, owner-side, в работе) + содержательный контент + ждать (недели-месяцы).

**Внутренняя перелинковка под индексацию — ВСЁ в проде:** контекстные do-follow ссылки,
embed-движок (16 флагманов), Spotlight на главной, «Try also» на каждой calc-странице. Больше
кодом под обнаружение сделать нечего — дальше решают входящие ссылки + время.

**Офферы (детали — `research/MONETIZATION.md`):** Admitad website id 2988056; автоподача через
API мертва (410) — только веб-кабинет; ⚠️ аппрувы откатываются — сверять живые еженедельно.
Платёжные рельсы КГ: Payoneer/крипто (Admitad/Indoleads), AdSense платит в КГ.

**НЕ строить** (~0 CPM, тонкое/vanity): статистика (ANOVA/регрессия), физика/химия, 3D-гео/
тригонометрия, крипто/dev-тулзы, fun (love/dice).

**Инфра:** Cloudflare Workers (@opennextjs/cloudflare, переезд с Vercel 25.10; авто-деплой через
GitHub Actions deploy.yml на push в main); эконом-деплой (батч-пуши, локальный `npm run build`
перед пушем, один поток). Vercel отключён 25.10 (Git-интеграция снята; проект сохранён для отката).

- **Сверка план ↔ CRM 10.12 (задачи, которых не было в плане):**
  - ✓ 12.12 Партнёрские ссылки, месячная проверка: клик в браузере по одной ссылке каждой программы <!-- crm:0mxe89t35a --> <!-- due:2026-12-12 --> (302 у 20 из 20 проверены 10.12).
  - ✓ 12.12 Фича F2: экспорт таблиц по годам в CSV + печать/PDF <!-- crm:0mw8ugbf01 --> <!-- due:2026-12-12 -->.
  - ✅ Tax hub 5/5: IRS late-filing / late-payment / underpayment penalty calculator (закрыто в CRM) <!-- crm:0mwd3lh1f9 -->.
  - Источники на калькуляторах, пачка 1: здоровье и ипотека (BMR, calories-burned, due-date, ideal-weight, target-heart-rate, BAC ✅ 10.12; остались body-fat, one-rep-max, ипотечные) <!-- crm:0mxe8vs9gc --> <!-- due:2026-12-22 -->.
  - Шаблонные страницы с общим текстом >50% (units/data/combinations) ✅ сделано 23.12 (см. ниже) <!-- crm:0mxe8vuihf --> <!-- due:2026-12-24 -->.
  - ✅ Фича F1: ссылка на расчёт (состояние → URL, Copy link) (19.12, закрыто в CRM) <!-- crm:0mw8ugb314 -->.
  - Источники на калькуляторах, пачка 2: остальные страницы бэклога (72) <!-- crm:0mxe8vt219 --> <!-- due:2026-12-25 -->.
  - car-maintenance-cost-calculator в noindex: найти опубликованный источник цен обслуживания <!-- crm:0mxe8vtsy9 --> <!-- due:2026-12-26 -->.

- **12.12 сб (фича + кластеры).** F2 на проде: кнопка «Download CSV» (таблица по годам, UTF-8 с BOM, без формул) на mortgage, loan, rent-vs-buy, depreciation, extra-payment, compound-interest, investment-fee, retirement-savings; событие `download{tool, format:"csv"}`; печать уже была (PrintButton). Кластеры: fire, traditional-ira, cagr, dividend, apy, property-tax добавлены, все 63 finance-калькулятора в кластерах (тест). Браузерный клик по партнёрским ссылкам автоматикой невозможен: `/go` отдаёт 204 без реального жеста (штатная защита от ботов), 302 прямых ссылок 20/20 проверены 10.12. CJ: Chrome не залогинен в CJ, вход и 2FA делает владелец; CJ-задачи перенесены на 15.12.

- **14.12 CJ:** статусы сняты в кабинете (чтение): TurboTax отказ 11.12, FreeTaxUSA отказ, TaxAct pending, активны GearUP/Surfshark/TicketNetwork (нерелевантны). Слотов под отказавших на сайте нет. Задачи CJ закрыты <!-- crm:0mwlu1lxsc --> <!-- crm:0mwiradegd -->; новая сверка CJ 22.12.


## 15.12 вт (ритм)
- IRS penalty calculator на проде (/en/irs-penalty-calculator, tax hub 5/5). Своего спроса в GSC/Bing нет; страница плановая, в выдаче — калькуляторы Keeper, eFile, SuperMoney. Ставки IRS заданы по 31.12.2026: **после публикации ставки Q1 2027 добавить в src/lib/math/irs-penalty.ts**. `контент` <!-- due:2027-01-05 -->
- События: unit-страницы получили поле «Convert another value» (tool_used{units}) и cta_click на полный конвертер; проверить эффект 22.12.
- TTFB: сервер 0,13–0,2 с по замерам, задача закрыта; crawl stats смотреть, только если в GSC вырастет время ответа.

## 17.12 чт (ритм: аудит, индексация, офферы) + разбор идей 17.12
- **Срез (baseline для 24.12):** GSC 7д 0 кликов / 0 показов, 28д 0 / 7 показов (пред. срез 10.12: 0 / 15); Bing 7д 3, 28д 14 кликов (пред. 15 за 28д). Индекс (url_inspection, 281 URL): 133 в индексе, 55 crawled-not-indexed, 84 unknown, 9 noindex — без изменений с 15.12. GA4 7д 90 / 28д 766 сессий, RUM 7д 218 / 28д 1 291.
- **Офферы:** offers_check (Admitad) — по calclumen замечаний нет; следующая сверка 24.12. Техника: зеркало workers.dev закрыто, AdSense-тег `client=ca-pub-…` и meta google-adsense-account виден краулеру, GA4 G-JY9FBM2921 в HTML боевого хоста, robots.txt без изменений, деплои последних 8 запусков CI — success.
- **Разбор идей 17.12 (владелец взял в работу).** Решение владельца q-stop-pages: «выпускаем, но просто в меньшем количестве». Правило индекса (top-05/s2): новые калькуляторы — малыми партиями, не чаще одной в две недели, до контрольной точки 05.01.2027.
  - s1 «как набрать» на /en/combinations/* — ✅ 17.12 (закрыто в CRM) <!-- crm:0mxr64636c --> (Excel/Sheets COMBIN, TI-84 nCr, вручную; Casio и Desmos не добавлены — нет официального источника, который можно прочитать).
  - f1 печатные таблицы: шаг 1 — /en/charts/kg-to-lbs (генератор PDF/PNG + 3 листа, события tool_used/download). <!-- crm:0mxr646lc3 --> <!-- due:2026-12-25 --> Стоп: за 4 недели меньше 30 кликов Bing на страницы таблиц — раздел не расширять.
  - Контрольная точка: показы Google > 0 семь дней подряд и ≥ 1 калькулятор в индексе; нет — сайт как есть, новые страницы только в разделе таблиц. <!-- crm:0mxr6471h7 --> <!-- due:2027-01-05 -->
  - 7/8 lump-sum-vs-annuity перенесён на 05.01.2027, 8/8 credit-utilization на 19.01.2027 (малыми партиями).
  - s3: хвост /en/units/* под noindex не открывать и не дорабатывать; клики Bing в отчётах считать отдельно по страницам из sitemap (43 адреса) и по хвосту (272 адреса).
  - Экономический календарь: к calclumen не относится.



## 19.12 сб (ритм: фича)
- **F1 ссылка на расчёт ✅:** состояние всех калькуляторов ↔ `?calc=` (src/lib/share-state.ts, calc-use-tracker.tsx), кнопка Copy link в шапке CalcShell, ResultActions копирует ссылку с числами; GA4 page_location без `calc`. Проверено на проде (mortgage-calculator?calc=home-price:640000|interest-rate:5.9 → 640 000 и 5,9, платёж 4 266,56). Тесты 297. Новость: каналов нет (у calclumen своих нет).
- Шаблонные страницы >50% общего текста: перенесено на 24.12, делать по типам, начиная с combinations. <!-- crm:0mxe8vuihf --> <!-- due:2026-12-24 -->

## 21.12 — запросы Bing (поручение владельца)
- Разбор 28д до 18.12: 9 574 показа, 13 кликов. units 1 476 показов / 11 кликов, data 684 / 1, combinations 202 / 0, калькуляторы 15 / 1; позиции 6–9. Запросы — голое «число + единица» и «N choose K», на них Bing отвечает сам. Страны в выгрузке нет.
- Правка: title и description у индексируемых (core) unit/data/combinations страниц показывают, что есть сверх числа. Хвост под noindex не трогали (s3).
- Замер 12.01.2027: 6 ключевых страниц против базы в задаче. <!-- crm:0mxxe3y4p21c474080230eb1e --> <!-- due:2027-01-12 -->


## 23.12 Источники, пачка 1 (CRM 0mxe8vs9gc6f9c77cecaf27a5)
- Добавлены источники и методика (прочитаны на первоисточниках 23.12): pmi, ltv, dti (CFPB), student-loan (studentaid.gov; дефолт ставки 6.53 → 6.52 по официальной ставке 2026–27), inflation (Fed), electricity-cost (EIA Table 5.6.A, окт. 2026; дефолт 0.17 → 0.19), macro (Morton 2018), sleep (CDC + AASM), ovulation (Wilcox 1995). SOURCE_BACKLOG 72 → 63.
- Остались в беклоге из пачки: body-fat (формула ВМС — первоисточник Hodgdon & Beckett не прочитан), water-intake (NASEM недоступен, 403). Без прочтения не цитируем.
- 57 возвращённых URL: проверены (200, index,follow, sitemap), заведено 57 задач «Подать в GSC» по 4 в день 24.12–07.01, проверка результата 14.01.2027.

## 23.12 Шаблонные страницы >50% общего текста (CRM 0mxe8vuihfd286a5d6df2b2aa)
- В каждый тип добавлен уникальный вычисляемый блок (не шаблон с подстановкой цифр, а разные выкладки на каждый запрос):
  - units: «Mental-math check» — прикидка в уме для пары единиц, точный ответ, ошибка в % (`src/lib/programmatic/units-notes.ts`, факторы NIST).
  - data: «What a N GB device shows in your system» — байты, показ в двоичных единицах, потеря в % (`shownCapacity`).
  - combinations: «Checking N choose K three ways» — симметрия, правило Паскаля с числами, связь с P(n,k), доля среди 2^n подмножеств.
- Заголовки/описания не менял (замер Bing 12.01 и проверка 05.01 не затронуты). noindex не ставил.
- Измерить: доля общего текста после правки и показы 57 URL — вместе с проверкой 14.01.

## 24.12 ср (ритм: SEO-аудит, индексация, офферы)
- Новогодняя карточка-поздравление (NETWORK-NOTICES 21.12): `NewYearCard`, показ 24.12–10.01 по локальной дате, закрывается крестиком (localStorage), fixed без CLS, скрыта в печати; обе темы и 375px проверены, на проде. <!-- crm:0mxwsacena -->
- GSC Request Indexing, серия 57 URL по 4 в день до 07.01.2027 (id в CRM «Подать в GSC (Request Indexing)»). 24.12 первые 4 поданы (доступ владелец подтвердил: sc-domain:calclumen.com под wmsangel@): 50-kg-to-lbs, 6-choose-3, 5-choose-2, 32-gb-to-mb. Подача — в Chrome: поле «Проверка URL» → «Запросить индексирование», ждать до 30 с.
- Источники, пачка 2 (body-fat, water-intake и др., беклог 63). <!-- crm:0mxzso9t6ac17b4992c2f590c --> <!-- due:2026-12-30 -->
- Проверка индексации и показов 57 URL после подачи. <!-- crm:0mxzs978a83c9690d544fc3d0 --> <!-- due:2027-01-14 -->
- Срез: GSC 7д 0 кликов / 1 показ, 28д 0 / 1; Bing 7д 3 клика / 1 064 показа, 28д 13 / 8 386; RUM 7д 156 визитов, 28д 1 240. События 28д: tool_opened 312, tool_used 8, download 8, share 2, affiliate_click 2. URL Inspection (281): проиндексировано 133, просканировано-не-проиндексировано 55, неизвестно Google 84, noindex 10 (без изменений с 17.12). Из калькуляторов: 28 просканированы-не-в-индексе, 43 неизвестны Google. Админ: offers_check без замечаний для calclumen; /privacy 200, ads.txt 200, GA G-JY9FBM2921 на странице, robots/sitemap 200; workers.dev не отвечает (не открыт). AdSense только читал (ads.txt на месте), не менял.

## 25.12 чт: печатные таблицы (шаг 1) и источники, пачка 2а
- f1 шаг 1 /en/charts/kg-to-lbs: 3 листа (кг→фунты 1–150, фунты→кг до 300, унции→граммы 1–32), печать/PDF, PNG, CSV; события tool_opened{tool:charts}, tool_used (смена листа), print, download{format png|csv}; текст ~350 слов, FAQ 4, источник NIST; в sitemap. Раздел не расширять по стопу (<30 кликов Bing за 4 недели). <!-- crm:0mxr646lc3 -->
- Источники, пачка 2а: weight, length, volume, speed, fuel-economy, cooking-conversion, unit-converter (NIST B.8 + Weights and Measures Act 1985, оба прочитаны 25.12). SOURCE_BACKLOG 63 → 56. Осталось: кредиты/накопления/стройка, body-fat, water-intake, temperature/oven/height/data-storage (нет прочитанного источника). <!-- crm:0mxe8vt219 -->

## 26.12 пт: задачи дня
- GSC Request Indexing: подано 2 (лимит дня): combinations/11-choose-2, 11-choose-3. Остались открытыми 11-choose-6, 11-choose-8 (<!-- crm:0mxzs8h417 --> <!-- crm:0mxzs8hiub -->) и concrete-calculator (<!-- crm:0my2h5r979 -->): лимит ~11 в день на аккаунт.
- car-maintenance-cost-calculator: прочитан AAA Your Driving Costs 2025 (брошюра, сентябрь 2025): обслуживание+ремонт+шины 9.75–11.91 ¢/миля по классам, 11.04 в среднем. Источника цен по отдельным услугам (масло, колодки…) в открытом доступе не нашли, поэтому цены по умолчанию остаются нашими допущениями, как и сказано на странице, и страница остаётся noindex. Добавлено сравнение с AAA под результатом, «6–12 ¢» и «$700–$1 500» заменены на цифры AAA. <!-- crm:0mxe8vtsy9 -->

## 27.12: сквозные ссылки и разбор индексации (по свод аудитов)
- Убран список сестринских сайтов с главной и /about (компонент NetworkPromo удалён), коммит 9e55163, деплой OK; тест `no-sitewide-network-links.test.ts` не даёт списку вернуться. Остались «Made by» в футере, одиночные ссылки по смыслу в тексте (cross-links.ts) и одна рекламная карточка thecryptotools на главной (house ad, nofollow sponsored).
- Индексация по url_inspection (282 URL): noindex 10 — хвост /units/ вне CLUSTER_CORE, намеренно (решение владельца). Не знает Google 84: units 34, калькуляторы 43, гайды 7. Просканированы, не проиндексированы 55: units 22, калькуляторы 28, data 1, combinations 2, гайды 2. Проверены 80 страниц вне units/data/combinations: у всех 200, index,follow, canonical на себя, в sitemap; исключение water-intake-calculator (noindex намеренно, ждёт источников, как macro/sleep/car-maintenance). Технических причин нет: это вопрос доверия и возраста, а не ошибки сайта.
- Прореживание: только список предложений, не делалось.
