---
title: "Сервис индексации на ASP.NET Core"
tags: ["backend","api","markdown"]
systems: ["aspnet-core"]
pattern: implementation
status: draft
sources: ["links/community-and-examples#asp-net-core-minimal-apis","links/community-and-examples#yamldotnet"]
---

Сервис строит снимок каталога при запуске. ASP.NET Core Minimal APIs достаточно для трёх маршрутов чтения. Клиент получает исходный Markdown, поэтому преобразование в HTML выполняется один раз в React.

## Сборка индекса

Сначала читаются записи реестра, затем все Markdown-файлы в docs рекурсивно. YamlDotNet разбирает заголовок YAML. Относительный путь без расширения служит slug документа. При повторе ID источника, пропущенном поле или неизвестной ссылке на источник запуск завершается с диагностикой.

| Запрос | Результат |
| --- | --- |
| GET /api/docs | Массив узлов с title, slug, metadata и children. У папки metadata равно null. |
| GET /api/docs/02-vendor-analysis/teamcenter-nx | Объект с полями slug, metadata и markdown. Неизвестный slug возвращает HTTP 404. |
| GET /api/links?topic=native&system=nx | Записи, подходящие под оба фильтра. Сравнение без учёта регистра. Пустая выборка возвращается как массив. |

## Эксплуатация

Docker Compose монтирует docs и links в режиме чтения. После изменения статьи перезапустить reader для построения нового снимка. После изменения кода пересобрать образ. Статический клиент раздаёт тот же процесс, поэтому браузер обращается к API по своему origin. Данные каталога хранятся в памяти процесса.
