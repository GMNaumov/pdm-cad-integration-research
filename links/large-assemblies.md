# Большие сборки: технические источники

Источники проверены 10 декабря 2026 года по открытым публикациям и справке. Выпуск указан в аннотации; описание механизма не означает испытания на лицензированном CAD-стенде. Часть страниц SOLIDWORKS отдаёт текст через поисковый индекс, а при прямом открытии — оболочку Web Help.

## NX Minimal Load and Lightweight Display

- **URL:** https://blogs.sw.siemens.com/designcenter/minimally-load-lightweight-display-to-be-the-default-load-option-in-the-upcoming-release-of-nx/
- **Тип:** техническая публикация производителя
- **Релевантность:** Siemens, 14.11.2019. Объясняет отображение фасет вместо точной B-rep и команду Show Exact для выбранных компонентов. Упоминание режима по умолчанию относится к анонсированному выпуску декабря 2019 года.
- **Темы:** large-assemblies, lightweight, native
- **Системы:** nx, teamcenter

## NX Large Assemblies with Teamcenter

- **URL:** https://training.plm.automation.siemens.com/ilt/iltdescription.cfm?pID=TRCT2390-TC___NX___12.0___B1091
- **Тип:** учебная программа производителя
- **Релевантность:** Курс NX 12.0 с интеграцией Teamcenter перечисляет component groups, zones, reference sets, representations, Wrap Assembly, Linked Exterior и arrangements. Часть функций требует Advanced Assemblies; программа подтверждает состав инструментов, но не их быстродействие.
- **Темы:** large-assemblies, native, configuration
- **Системы:** nx, teamcenter

## Teamcenter FMS Architecture on AWS

- **URL:** https://d1.awsstatic.com/fsx/FSxONTAP-whitepaper-PLM.pdf
- **Тип:** архитектурный документ поставщика инфраструктуры
- **Релевантность:** AWS, Optimize Siemens Teamcenter with Amazon FSx for NetApp ONTAP, 09.07.2024, раздел Architecture Overview, с. 5–6. Различает файловые тома, общие серверные FSC и персональные FCC в составе TCCS. Это источник об архитектуре FMS, а не рекомендация обязательно переносить PDM в AWS.
- **Темы:** large-assemblies, cache, infrastructure
- **Системы:** teamcenter, nx

## Creo and Windchill Simplified Representations

- **URL:** https://support.ptc.com/help/windchill/cloud/r12.0.2.0/en/Windchill_Help_Center/ProEWCIntegAHSimpRep.html
- **Тип:** документация производителя
- **Релевантность:** Windchill 12.0.2.0. Исключение и замещение компонентов, уровни загружаемых данных, получение подмножества файлов. Обычное представление хранится в головной сборке; внешнее — отдельно. Описаны checkout определения и Design Context.
- **Темы:** large-assemblies, configuration, workspace
- **Системы:** creo, windchill

## Windchill Workspace Load Limiting

- **URL:** https://support.ptc.com/help/windchill/plus/r13.1.2.0/en/Windchill_Help_Center/cadx/CADxSrvrWspOviewWspPageFunct.html
- **Тип:** документация производителя
- **Релевантность:** Windchill Plus 13.1.2.0, About Load Limiting for Add to Workspace Client-side Requests. Свойства limitDependencyTracing и chunking.limit ограничивают сбор зависимостей и делят обращения к method server. Уровень дерева обходится целиком, поэтому chunking.limit не задаёт жёсткий размер пакета.
- **Темы:** large-assemblies, workspace, batching
- **Системы:** windchill, creo

## SOLIDWORKS Selective Open from Large Design Review

- **URL:** https://help.solidworks.com/2025/english/solidworks/sldworks/c_LDR_Opening_and_Resolving_Components.htm
- **Тип:** документация производителя
- **Релевантность:** SOLIDWORKS 2025. Selective Open переводит выбранные компоненты из Large Design Review в resolved или lightweight; остальные не загружаются и скрываются. Эти команды завершают LDR. Для lightweight требуется ручное управление режимами в Performance.
- **Темы:** large-assemblies, lightweight, native
- **Системы:** solidworks

## SOLIDWORKS SpeedPak

- **URL:** https://help.solidworks.com/2025/english/SolidWorks/sldworks/c_SpeedPak_OH.htm?id=7.12.3.8
- **Тип:** документация производителя
- **Релевантность:** SOLIDWORKS 2025. SpeedPak сохраняет выбранные геометрические ссылки при упрощении сборки. Различаются configuration и instance; конфигурация требует явного обновления после изменения исходной сборки. Есть ограничения чертежей и BOM.
- **Темы:** large-assemblies, lightweight, configuration
- **Системы:** solidworks

## SOLIDWORKS PDM Batch Get API

- **URL:** https://help.solidworks.com/2025/english/api/epdmapi/EPDM.Interop.epdm~EPDM.Interop.epdm.IEdmBatchGet.html
- **Тип:** документация API производителя
- **Релевантность:** PDM Professional API 2025. IEdmBatchGet строит дерево ссылок и получает несколько файлов через AddSelection, CreateTree и GetFiles. Документация рекомендует пакетный интерфейс вместо отдельных GetFileCopy и LockFile для каждого файла.
- **Темы:** large-assemblies, api, batching, cache
- **Системы:** solidworks-pdm, solidworks

## SOLIDWORKS Lightweight Component API

- **URL:** https://help.solidworks.com/2025/english/api/sldworksapiprogguide/Overview/Work_with_Lightweight_Components.htm?id=1.4.32
- **Тип:** документация API производителя
- **Релевантность:** SOLIDWORKS API 2025. Для lightweight доступна часть данных; приведены GetSuppression, SetSuppression, GetLightWeightComponentCount и ResolveAllLightWeightComponents. Отдельно описано поведение IsHidden и IsSuppressed для облегчённых компонентов, существенное для корректности адаптера.
- **Темы:** large-assemblies, api, lightweight
- **Системы:** solidworks

## CATIA V5 and Windchill CGR Cache

- **URL:** https://support.ptc.com/help/windchill/plus/r13.1.2.0/en/Windchill_Help_Center/WWGMforCatiaV5/WGMCATIAV5AdvTechCGRCache.html
- **Тип:** документация производителя интеграции
- **Релевантность:** Windchill Plus 13.1.2.0, Workgroup Manager для CATIA V5. CGR-кэш, выборочный переход в Design Mode и XML-кэш метаданных и зависимостей как secondary content. Перечислены отдельные настройки upload, download и mark out-of-date для производных данных.
- **Темы:** large-assemblies, cache, metadata
- **Системы:** catia, windchill

## CATIA V5 Large Assembly Open in Windchill

- **URL:** https://support.ptc.com/help/windchill/r13.1.2.0/en/Windchill_Help_Center/WWGMforCatiaV5/WGMCATIAV5PDMActionspdmOpen.html
- **Тип:** документация производителя интеграции
- **Релевантность:** Windchill 13.1.2.0. Рекомендует Open from Windchill для управляемых документов. Среди инструментов больших сборок: Work with Cache System, assembly-level CGR (super CGR) и Do not activate default shapes on open для открытия без геометрии в графическом окне.
- **Темы:** large-assemblies, lightweight, workspace
- **Системы:** catia, windchill

## Inventor Express Mode

- **URL:** https://help.autodesk.com/cloudhelp/2026/ENU/Inventor-Help/files/GUID-34C9AE4C-EDA7-4E46-AD51-3383A67FF1B9.htm
- **Тип:** документация производителя
- **Релевантность:** Inventor 2026. Express использует графические данные внутри IAM и подгружает компоненты при обращении. Порог задаётся числом уникальных файлов. По мере работы компоненты остаются в памяти; для части команд нужен Load Full.
- **Темы:** large-assemblies, lightweight, cache
- **Системы:** inventor

## Vault and Inventor Model States

- **URL:** https://help.autodesk.com/cloudhelp/2026/ENU/Vault-General/files/GUID-A6C34246-4C97-4EC9-B3CD-79B4DCB68A52.htm
- **Тип:** документация производителя
- **Релевантность:** Vault 2026. Model State выбирается в Open/Place from Vault; предусмотрено сокращение загрузки до неподавленных компонентов. Описаны ограничения команд для подавленных файлов, различие Design View и Model State и правила назначения Item и BOM.
- **Темы:** large-assemblies, configuration, workspace, bom
- **Системы:** inventor, vault
