# Проверка ссылок на источники, 28.12.2026

Проверено 105 адресов после правок (до правок 106). Как: PubMed — E-utilities (название, авторы, год, отзывы), остальные — открытие страницы скриптом, при отказе — в браузере; содержимое (даты «reviewed», номера документов, ключевые цифры) сверено там, где это названо в подписи. Не сверялось построчно, что каждая цифра на странице есть в источнике.

## Неверные или мёртвые (исправлены)
| Где | Было | Стало |
|---|---|---|
| extra-payment | CFPB loan recast — 404 | ссылка убрана; убрана и сумма «несколько сотен долларов» за recast (источника нет) |
| home-equity | CFPB HELOC explore — 404 | CFPB en-107 «What is a HELOC?» |
| combinations | TI KB 11700 — 404 (вся база поддержки TI отдаёт 404) | ссылка убрана; шаги TI-84 (MATH, PRB, 3:nCr) оставлены, замены у TI не нашли |
| retirement-savings | Investor.gov retirement toolkit — 404 | Investor.gov Retirement Savings |
| 1099-vs-w2 | IRS Pub 535 — публикация снята, редирект | Instructions for Form 7206 |
| calorie | dietaryguidelines.gov главная (уже не та редакция) | PDF 2020–2025 с таблицами калорий |
| apr, mortgage-points | CFPB переименовал страницы | новые адреса и названия |
| cagr | CFA: подпись обещала «TWR vs MWR», по адресу общая страница GIPS | подпись и адрес приведены в соответствие |
| annuity, combinations (Excel) | редиректы | конечные адреса |
| rmd | «reviewed 8 April 2026», на странице 8 December 2026 | дата исправлена |

## Не проверены (6, список `unverified` в src/lib/checked-sources.json)
DOL overtime, DOL «401(k) fees», DOL «Top 10 ways» (403 и скрипту, и браузеру); Bogleheads Trinity study (проверка Cloudflare); NYT rent-or-buy (не открывал); fueleconomy.gov maintain (503, сайт на обслуживании).

## Тест
`src/lib/source-links.test.ts`: новая или изменённая ссылка не проходит, пока её нет в `checked-sources.json`; список непроверенных может только сокращаться.

## Открытие в браузере, 28.12
Bogleheads (статья «Safe withdrawal rates» с разделом Trinity study) и NYT «Is It Better to Rent or Buy?» открываются и соответствуют подписям, переведены в проверенные. Три страницы DOL отдают Access Denied и в Chrome, fueleconomy.gov на обслуживании: перепроверка 14.01 (задача в CRM). Утверждения на страницах не меняли: ссылки не признаны сломанными.
