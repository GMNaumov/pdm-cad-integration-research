---
title: "Windchill и CATIA V5: большие сборки"
tags: [large-assemblies, catia, windchill, cache, lightweight]
systems: [catia, windchill]
pattern: native-integration
status: draft
sources: [links/large-assemblies#catia-v5-and-windchill-cgr-cache, links/large-assemblies#catia-v5-large-assembly-open-in-windchill]
---

Рассматривается Windchill Workgroup Manager для CATIA V5 по справке 13.1.2.0, включая Windchill Plus. Этот вариант дополняет [разбор ENOVIA и CATIA](enovia-catia.md): механизмы и настройки конкретного PDM-коннектора нельзя автоматически переносить между ними.

## Открытие и уровень представления

PTC рекомендует для документов commonspace и workspace команду **Open from Windchill**. В разделе Open (CATIA V5) перечислены три инструмента для больших сборок:

- **Work with Cache System** в `Tools > Options > Infrastructure > Product Structure > Cache Management`: использование CGR — CATIA Graphical Representation;
- **Assembly-level CGR / super CGR**: представление уровня сборки или подсборки;
- **Do not activate default shapes on open** в `Product Visualization`: открытие без загрузки геометрии в графическое окно.

Это даёт разные начальные состояния сессии. Для пилота сравнить получение дерева без геометрии, обзор сборочного CGR и работу с точной моделью выбранной детали.

## Кэш метаданных и переход в Design Mode

В CGR Cache Management описан выборочный переход: неизменённые модели благодаря кэшированным метаданным и зависимостям сохраняют Visualization Mode; для применения изменений детали открываются в Design Mode. Кроме графики используется **XML Data Cache** — метаданные и зависимости, сохраняемые как secondary content CAD-модели. Он сокращает необходимость читать исходную деталь для извлечения этой информации.

В справке отдельно перечислены `Upload CGR files`, `Upload XML Data Cache files`, серверные категории `Download > CATIA V5 CGR` и `Mark Out Of Date > CATIA V5 CGR`. Указанные значения по умолчанию различаются: upload обоих кэшей — No, download CGR — Yes, mark out-of-date CGR — No. Поэтому наличия локального CGR недостаточно для вывода о настройке его доставки и актуальности.

## Ограничения и проверка

Сведения относятся к указанной справке интеграции, а не ко всем выпускам CATIA и ENOVIA. Поддержку сочетания CAD, Workgroup Manager и серверного релиза нужно проверить отдельно. Из наличия CGR не следует возможность любой операции над точной геометрией.

На стенде сохранить исходную сборку и производные, очистить кэш отдельного тестового профиля и открыть её через Windchill. Затем изменить деталь, опубликовать новую версию и повторить обзор и переход к редактированию. Записать версии исходника, CGR и XML, сетевой трафик и фактический режим каждой модели.

## Для собственной PDM

Кэшировать графику и сведения о зависимостях как разные производные объекты с известным происхождением. Не считать отсутствие перехода в Design Mode доказательством неизменности без проверки версии кэша. Сравнить этот вариант с [общей моделью частичной загрузки](../01-integration-patterns/large-assemblies.md), где полный состав хранится независимо от текущей графики.
