# Исследование интеграции PDM и CAD

Сервис помогает спроектировать интеграцию собственной PDM. Он собирает в одном интерфейсе разборы промышленных решений, источники и проектные решения. Начать чтение можно с [карты исследования](docs/00-overview.md) или с [архитектуры пилота](docs/03-own-system-concept/architecture-options.md).

## Быстрый старт

Запустите Docker Desktop в режиме Linux-контейнеров. Из корня репозитория выполните:

```powershell
docker compose up -d --build
```

Откройте [Атлас интеграций](http://127.0.0.1:8080/). Для другого порта задайте в PowerShell `$env:PORT = '8081'` перед запуском. При первой сборке Docker загружает базовые образы и зависимости NuGet и npm.

| Действие | Команда |
| --- | --- |
| Проиндексировать изменения в Markdown | `docker compose restart reader` |
| Проверить каталог и API | `docker compose --profile test run --rm check` |
| Посмотреть диагностику | `docker compose logs reader` |
| Остановить сервис | `docker compose down` |

## Содержание

- [Подходы к интеграции](docs/01-integration-patterns/) — встроенный клиент, прямой API, middleware, федерация и события.
- [Разборы систем](docs/02-vendor-analysis/) — Teamcenter, Windchill, ENOVIA, SmarTeam, SOLIDWORKS PDM и Vault в работе с CAD. Разбор NX включает примеры CAM и CAE.
- [Концепция](docs/03-own-system-concept/) — требования, границы пилота, модель вхождений и критерии приёмки.
- [Технологии](docs/04-tech-stack/) — как устроены сервис чтения и сопровождение материалов.
- [Реестр источников](links/) — документация производителей, стандарты, научные публикации и инженерные примеры.

## Как устроен сервис

Исходные данные находятся в `docs/` и `links/`. При запуске [backend](backend/) на ASP.NET Core 10 строит дерево и связывает статьи с реестром по ID. [Клиент React](frontend/) отображает Markdown и запрашивает записи по теме и системе. Для распространения Docker собирает оба компонента в один образ.

| Запрос | Что возвращается |
| --- | --- |
| [GET /api/docs](http://127.0.0.1:8080/api/docs) | Дерево папок и метаданные статей |
| [GET /api/docs/02-vendor-analysis/teamcenter-nx](http://127.0.0.1:8080/api/docs/02-vendor-analysis/teamcenter-nx) | Markdown и метаданные одной статьи |
| [GET /api/links?system=nx&topic=native](http://127.0.0.1:8080/api/links?system=nx&topic=native) | Источники, соответствующие обоим фильтрам |

Правила добавления статьи и источника, проверка и результаты исследования собраны в [AGENTS.md](AGENTS.md).
