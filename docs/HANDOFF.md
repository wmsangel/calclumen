# HANDOFF — calclumen.com (09.12.2026)

**Состояние:** 146 калькуляторов в реестре, sitemap 244 URL, прод на Cloudflare Workers, деплой через CI по push в main (в CI теперь идёт `vitest run` перед сборкой).

**Правила выпуска (08.12):** никаких заглушек и цифр без источника с датой; тест `src/lib/content-rules.test.ts` роняет сборку на словах-заглушках и на калькуляторе без `sources:` (кроме списка чистой арифметики). Бэклог без источников (73 страницы после 10.12) только убывает, срок 22.12. Подпись «Reviewed by Igor Zagorodnyi» остаётся (решение владельца 08.12), список изменённых страниц копится в `research/review-list.md`.

**Сделано 08–09.12:** UK Self Assessment (T4), investment-fee-calculator (6/8, модель как в SEC Investor Bulletin), исправлены capital gains, mileage, solar, гайд про скобки, IRA; car-maintenance в noindex; оффер Keeper удалён.

**Дальше:** чт 10.12 аудит и офферы; 17.12 источники пачка 1; 19.12 шаблонные URL; 22.12 источники пачка 2 и отчёт со списком страниц; 15.12 T5 irs-penalty; 17.12 7/8; 24.12 8/8.

**10.12:** источники на 5 страницах здоровья; в бэклоге остались BAC, body-fat, one-rep-max, water-intake, sleep, macro, ovulation (эвристики без источника).

**Не ждёт владельца / ждёт:** Keeper — кабинет «Account Not Active», ответ поддержки в задаче 0mx73bz3v9; Amazon OneLink — действие владельца, срок 22.12.

- 10.12 (вечер): water-intake, sleep, macro в noindex и вне sitemap до переписывания (17.12/22.12).
