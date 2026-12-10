---
title: "SOLIDWORKS и SOLIDWORKS PDM"
tags: ["solidworks","native","references","cache","large-assemblies","lightweight"]
systems: ["solidworks","solidworks-pdm"]
pattern: native-integration
status: draft
sources: ["links/vendor-docs#solidworks-pdm-where-used","links/vendor-docs#solidworks-pdm-reference-dialog","links/vendor-docs#solidworks-pdm-reference-api", "links/large-assemblies#solidworks-selective-open-from-large-design-review", "links/large-assemblies#solidworks-speedpak", "links/large-assemblies#solidworks-pdm-batch-get-api", "links/large-assemblies#solidworks-lightweight-component-api"]
---

Запрос «в каких сборках используется деталь?» имеет смысл только вместе с версией. Инженер, исправляющий дефект в старом выпуске, может получить другой ответ при поиске по последней версии файла.

## Механизм

Вкладка Where Used показывает родительские файлы и даёт выбрать конкретную версию или все версии. Настройки Reference Dialog управляют выбором зависимостей для получения в локальный кэш. Через API PDM Professional можно явно передать номер версии при перечислении дочерних ссылок.

## Большие сборки: режим CAD и пакетное получение

В справке **SOLIDWORKS 2025** команда **Selective Open** на вкладке **Large Design Review** загружает выбранные компоненты как resolved; вариант **Selective Open in Lightweight** — как lightweight. Остальные не загружаются и скрываются. Эти команды завершают LDR; для возврата требуется закрыть и снова открыть сборку. Вариант lightweight доступен при `Manually manage resolved and lightweight modes` в настройках Performance.

**SpeedPak configuration** оставляет подмножество геометрии и ссылок подсборки для использования на верхнем уровне. В частности, можно сохранить нужные поверхности для сопряжений. После изменения исходной сборки конфигурацию SpeedPak требуется явно обновить: обычное перестроение не гарантирует актуальности. **SpeedPak instance** не изменяет исходную модель, но не предназначен для повторного использования в других сборках. Для PDM следует проверять происхождение упрощения, а для чертежей — доступность необходимых элементов.

На стороне **PDM Professional API 2025** есть `IEdmBatchGet`: получить интерфейс через `IEdmVault7::CreateUtility(EdmUtil_BatchGet)`, добавить выборку через `AddSelection` / `AddSelectionEx`, выполнить `CreateTree`, при необходимости `ShowDlg`, затем `GetFiles`. Документация прямо рекомендует этот путь вместо отдельных `GetFileCopy` и `LockFile` для каждого файла. Пакетный вызов не заменяет проверки точных версий ссылок.

При выгрузке состава CAD-адаптеру нужно учитывать доступность API-данных в lightweight; конкретные методы и риск ошибочной интерпретации подавления разобраны в [общей статье](../01-integration-patterns/large-assemblies.md). Проверка пилота: открыть историческую сборку частично, догрузить один узел, изменить его и убедиться, что незагруженные вхождения и их версии сохранены.

## Ограничения

Обновление кэша по настройке Get Latest может привести к отличию между локально открытой сборкой и исторически прикреплёнными версиями. При сравнении результатов нужно записывать политику получения, версию родителя и конфигурацию CAD.

## Для собственной PDM

Строить прямой и обратный поиск из одного набора версионных связей. Проверить, что после замены детали в новой итерации обратный поиск по старой версии продолжает находить прежнюю сборку. Показывать инженеру различие между запрошенной и локально доступной версией до открытия.
