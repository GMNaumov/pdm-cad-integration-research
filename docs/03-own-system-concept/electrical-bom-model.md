---
title: "Электротехническая модель и EBOM собственной PDM"
tags: ["concept","electrical","ecad","bom","mapping","api","variants","acceptance"]
systems: ["platform","ecad","ipc-2581","vec"]
pattern: concept
status: draft
sources: ["links/electrical-integration#prostep-vec-harness-mapping","links/electrical-integration#ipc-pdx-supply-chain","links/electrical-integration#altium-concord-pro-data-model","links/electrical-integration#altium-project-releaser","links/electrical-integration#creo-harness-manufacturing-drawing","links/electrical-integration#solidworks-electrical-routing-bom"]
---

Ниже предложено расширение [базовой модели](data-model-mapping.md) и [API фиксации](integration-api-contract.md). Это проектная спецификация для пилота, а не реализованный в репозитории сервис.

## Дополнительные сущности

| Сущность | Назначение | Обязательные ключи и связи |
| --- | --- | --- |
| `EcadProject` | Согласованный нативный проект | `projectId`, `iterationId`, приложение и версия |
| `LibraryComponent` | Повторно используемый ECAD-компонент | `componentId`, `revisionId`, символы, footprint, 3D |
| `ManufacturerPart` | Конкретная деталь производителя | `manufacturerId`, `mpn`, внутренний `itemId` при наличии |
| `PartChoice` | Разрешённая связь компонента и MPN | Компонент/позиция, MPN, ранг, применимость, основание |
| `Device` | Аппарат на одном или нескольких листах | `deviceId`, изделие, функция |
| `Terminal` | Электрический/механический контакт | `terminalId`, владелец, локальный номер |
| `Net` | Логическая цепь | `netId`, проект, имя и свойства |
| `Conductor` | Провод, жила или экран в физическом кабеле | `conductorId`, спецификация, родитель |
| `Connection` | Окончание проводника на контакте | Контакт, проводник, конец, терминал оконцевания |
| `TopologyNode/Segment` | Физический маршрут | ID, геометрия, единицы, конфигурация |
| `Placement` | Конкретный компонент на плате | `placementId`, designator, компонент, преобразование |
| `AssemblyVariant` | Правило монтажного варианта | `variantId`, выражения Fitted/DNP/Alternate |
| `ExchangeMessage` | Baseline/proposal/response между доменами | `messageId`, схема, версии обеих сторон, статус |
| `DerivedRelease` | Производственный пакет | Исходная итерация, профиль, файлы, проверки |

Не все сущности обязаны быть отдельными таблицами в первом прототипе. Важно разделить идентичности и связи, чтобы переход к нормализованному хранению не менял внешний контракт.

## Связи между графами

```text
Logical Device ──has──> Terminal
Net ──connects──> Terminal
Conductor ──terminates at──> Connection ──references──> Terminal
Conductor ──routed by──> RouteAssignment ──uses──> TopologySegment
TopologySegment ──captured from──> McadIteration
Placement ──realizes──> Logical Component
Placement ──uses──> LibraryComponent Revision
Placement ──resolved by variant──> Configured Occurrence
Configured Occurrence ──grouped into──> EBOM Line
ManufacturerPart ──approved by──> PartChoice
DerivedRelease ──generated from──> Exact Baseline
```

Связь `Placement → EBOM Line` многие-к-одному после группировки. Связь `Conductor → EBOM Line` тоже может быть многие-к-одному для бухты провода. Обратный путь обязателен: по строке EBOM нужно получить все вхождения и проводники, из которых получено количество.

## Пример расширенного манифеста

Пример намеренно сокращён: хеши файлов, общие occurrences и references наследуют семантику [базового контракта](integration-api-contract.md). Поля электротехнического раздела являются полным снимком изменяемого подграфа либо явной разностью от `baseIterationId`.

```json
{
  "schemaVersion": "1.0-electrical",
  "projectId": "CTRL-017",
  "baseIterationId": "ecad-itr-41",
  "configuration": {
    "expression": "REGION=EU AND OPTIONS=BASE",
    "ruleVersion": "cfg-7",
    "resolvedVariantId": "EU-BASE"
  },
  "libraryDependencies": [
    {"componentId": "RES-10K", "revisionId": "rev-C"},
    {"componentId": "CONN-JST-04", "revisionId": "rev-B"}
  ],
  "placements": [
    {
      "placementId": "plc-R1",
      "designator": "R1",
      "componentRevisionId": "RES-10K/rev-C",
      "side": "TOP",
      "units": "mm",
      "transform": [1, 0, 0, 12.5, 0, 1, 0, 8.0, 0, 0, 1, 0, 0, 0, 0, 1],
      "variantState": "FITTED"
    },
    {
      "placementId": "plc-C8",
      "designator": "C8",
      "componentRevisionId": "CAP-100N/rev-A",
      "variantState": "NOT_FITTED"
    }
  ],
  "conductors": [
    {
      "conductorId": "W17",
      "wireSpecificationItemId": "WIRE-05-GN",
      "parentCableId": null,
      "connections": [
        {"end": "A", "terminalId": "J1.A2", "terminalPartItemId": "CONTACT-F"},
        {"end": "B", "terminalId": "J2.B4", "terminalPartItemId": "CONTACT-F"}
      ],
      "route": {
        "sourceMcadIterationId": "mcad-itr-18",
        "segmentIds": ["S4", "S7", "S9"],
        "routedLength": {"value": 842.5, "unit": "mm"}
      },
      "manufacturingLength": {
        "value": 952.5,
        "unit": "mm",
        "calculatorId": "cut-length-C2",
        "calculatorVersion": "2"
      },
      "activeInResolvedConfiguration": true
    }
  ],
  "exchangeState": {
    "sessionId": "pcb-ctrl-017",
    "acceptedBaselineId": "idx-base-07",
    "lastAcceptedResponseId": "idx-response-12"
  },
  "expectedDerivedOutputs": [
    {"role": "pcb-fabrication", "profileId": "outjob-fab-6"},
    {"role": "pcba-assembly", "profileId": "outjob-ass-9"},
    {"role": "harness-formboard", "profileId": "harness-release-4"}
  ]
}
```

`expectedDerivedOutputs` не означает, что производственные файлы уже готовы. Commit фиксирует источник и ожидания; генераторы позже создают результаты со ссылкой на возвращённый `iterationId`.

## Инварианты commit

Сервер отклоняет манифест, если:

1. один designator встречается более чем у одного активного physical placement в области проекта;
2. ссылка на библиотеку не содержит точную ревизию;
3. `placementId` исчез без явного удаления относительно базы;
4. активный проводник не имеет двух допустимых окончаний либо явно моделируемого исключения;
5. один и тот же конец проводника использован повторно без правила сращивания/шины;
6. маршрут ссылается на неизвестный сегмент или MCAD-итерацию;
7. единицы длины или преобразования не указаны;
8. вариант не разрешён, но количество уже агрегировано;
9. exchange baseline не совпадает с согласованными ECAD/MCAD-версиями;
10. DNP-вхождение даёт ненулевое количество;
11. производственная длина записана без версии правила расчёта;
12. какой-либо объект поддержан частично, но адаптер объявил полный снимок.

Некоторые электрические исключения сложнее универсального правила: незаполненные контакты, шины, сращивания и многоцепевые компоненты требуют типизированных моделей. Нельзя «обходить» неизвестную ситуацию отключением всех проверок; создаётся явный объект исключения с причиной.

## Перестроение EBOM

```text
input: ecadIteration, configuration, previousEbom

baseline = resolveExactLibraries(ecadIteration)
resolved = resolveVariants(baseline, configuration)

activePlacements = resolved.placements.where(state == FITTED)
manualLines = previousEbom.lines.where(owner == "manual")
placementLines = group activePlacements by resolvedItemAndUnit
assert every active placement mapped exactly once

activeConductors = resolved.conductors.where(active)
wireLines = group activeConductors by (wireSpecificationItemId, unit)
for each wireLine:
    retain links to every conductor and manufacturingLength
    quantity = applyVersionedQuantityRule(activeConductors)

componentLines = mapConnectorsTerminalsSealsAndAccessories(resolved)
result = reconcile(placementLines, wireLines, componentLines, manualLines)
assert no DNP or inactive occurrence contributes quantity
assert every quantity has unit and source rule
publishDiff(previousEbom, result)
```

Для штучных позиций количество получается из вхождений. Для провода и покрытий — из длин с явной единицей. Для расходных материалов — из версионированного правила. Эти способы не смешиваются в одном безразмерном поле `qty`.

Справка Creo о consolidated spool usage и SOLIDWORKS о раздельных Electrical BOM/таблице проводников подтверждает практическую необходимость хранить одновременно агрегированный расход и построчную связность.

## Пустая плата, PCBA и прошивка

Предлагаемая структура изделия:

```text
Controller PCBA / EU-BASE
├── Bare Board / revision B
├── Electronic components / resolved placements
├── Adhesive or mounting hardware / owned manual or process lines
└── Firmware / exact released software version, if configuration includes it

Controller product
├── Controller PCBA occurrence
├── Mechanical enclosure occurrences
└── Harness occurrences / resolved electrical configuration
```

Firmware связан с конфигурацией изделия, но имеет независимый жизненный цикл. При смене только firmware не перестраиваются медь и монтажный BOM; создаётся новая допустимая комбинация по правилам предприятия.

## Владельцы значений при синхронизации

| Поле | Мастер | Обратное направление |
| --- | --- | --- |
| Цепь, designator, footprint, маршрут | ECAD/MCAD по типу поля | PDM хранит снимок, не редактирует произвольно |
| Внутренний номер изделия | PDM/PLM | Возвращается в ECAD как внешний ключ |
| MPN и разрешённые производители | Согласованный владелец компонентного мастера | ECAD получает Part Choices по версии |
| Поставщик, цена и доступность | ERP/supply-chain сервис | В ECAD передаётся отдельный актуальный снимок |
| DNP и alternate | ECAD-вариант или PLM-конфигуратор, но не оба без правила | Конфликт показывается до выпуска |
| Суммарный расход и припуск | Версионированный калькулятор | Не перезаписывает исходные длины отрезков |
| MBOM-операция | Производственная система | Сохраняет ссылку на исходную EBOM-позицию |

Altium Concord Pro даёт конкретный прецедент: `PlmPartNumber` возвращается из PLM как ключ, а Part Choices в описанной интеграции идут только из корпоративной системы в Concord Pro. Для своего API направление задаётся на уровне каждого поля, а не общей настройкой «двусторонняя синхронизация».

## События и актуальность результатов

`EcadIterationCommitted` содержит точный ID итерации. Обработчики создают превью, EBOM diff и производственные пакеты независимо. После нового commit старые результаты не удаляются, а получают состояние `superseded` или `needs-review` по типу изменения.

Матрица влияния:

| Изменение | EBOM | Fabrication | Assembly | Formboard | MES/test | 3D MCAD |
| --- | --- | --- | --- | --- | --- | --- |
| Медь или стек PCB | Проверить bare board | Пересоздать | Проверить | Нет | Проверить тест | Обновить модель |
| Только DNP | Пересоздать вариант | Не менять при общей плате | Пересоздать | Нет | Проверить | Обновить отображение PCBA |
| Длина трассы жгута | Пересчитать расход | Нет | Нет | Пересоздать | Пересоздать по профилю | Сохранить новый маршрут |
| Только поставщик | Обновить supply-проекцию | Нет | Проверить AML | Нет | Проверить | Нет |
| Только firmware | Обновить комбинацию изделия | Нет | Возможно программирование | Нет | Пересоздать программу/тест | Нет |

Событие содержит причину и изменённые ID; не следует помечать все результаты устаревшими без различения.

## Обмен с партнёрами

- Для ECAD/MCAD — версионированный IDX с baseline/proposal/response.
- Для жгута — профиль KBL/VEC с проверкой семантики и отчётом неподдержанных объектов.
- Для PCB-производства — IPC-2581/ODB++ либо согласованный Gerber-комплект.
- Для BOM/AML/AS-built и ECO — профиль IPC-2570 PDX или внутренний эквивалент.

VEC позволяет представлять PartVersion, PartOccurrence и PartStructureSpecification, но внешний XML не заменяет внутреннюю модель: импорт создаёт новую зафиксированную проекцию с исходным файлом, версией схемы и отчётом маппинга.

## Сквозная приёмка

Контрольное изделие: корпус, PCBA с двумя вариантами и жгут с тремя проводами одной спецификации.

1. Выпустить `A`: зафиксировать ECAD, MCAD, библиотеки, вариант, From-to, длины и производственные пакеты.
2. В рабочей версии сдвинуть разъём через IDX, изменить маршрут W17 и назначить C8 как DNP.
3. Не принимать одно механическое предложение и убедиться, что оно не вошло в `B`.
4. Проверить EBOM `B`: три активных отрезка дали правильный суммарный расход, C8 дал ноль, изменилась только нужная позиция разъёма.
5. Проверить fabrication: общая плата не получила новую ревизию только из-за DNP; изменение контура обработано отдельно по факту.
6. Проверить assembly и formboard: они получены из `B`, старые пакеты остались связаны с `A`.
7. Открыть `A` на чистом рабочем месте после выпуска `B`: сравнить хеши, ревизии библиотек, designator, From-to, сегменты и длины.
8. Передать `B` внешнему партнёру и независимо импортировать нейтральные файлы; сверить не только BOM, но и связность.
9. Повторить публикацию в ERP/MES с тем же ключом — дублей нет; изменить тело с тем же ключом — конфликт.
10. Построить Where Used по заменённому MPN и разъёму: результаты включают точные выпуски, варианты и производственные результаты.

Приёмка считается выполненной только при успешном восстановлении старого изделия и объяснимой разности нового. Совпадение последних PDF без графа версий недостаточно.
