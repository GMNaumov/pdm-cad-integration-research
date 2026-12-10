# Стандарты и спецификации

## Mapping Product Structures

- **URL:** https://doi.org/10.1016/S0010-4485(01)00051-3
- **Тип:** исследовательская статья
- **Релевантность:** Oh, Han и Suh, Computer-Aided Design, 2001. В аннотации описан пример маппинга структур CAD и PDM на основе UML и STEP.
- **Темы:** mapping, federation
- **Системы:** step

## STEP PMI Conformance

- **URL:** https://www.nist.gov/publications/conformance-checking-pmi-representation-cad-model-step-data-exchange-files
- **Тип:** исследовательская статья
- **Релевантность:** Lipman и Lubell, 2015. Представлена проверка соответствия PMI в STEP рекомендуемым практикам представления размеров, допусков и баз.
- **Темы:** federation, exchange
- **Системы:** step

## STEP AP242

- **URL:** https://www.iso.org/standard/84300.html
- **Тип:** международный стандарт
- **Релевантность:** Публичная карточка ISO 10303-242:2025 охватывает управляемое модельное 3D-проектирование, PDM-структуры, конфигурации и delta change, а также электрическую связность, списки проводов/кабелей и определения проводов, кабелей и разъёмов. Полный текст распространяется отдельно.
- **Темы:** federation, exchange
- **Системы:** step

## OSLC Configuration Management

- **URL:** https://archive.open-services.net/wiki/configuration-management/Configuration-Management-Resource-Definitions/index.html
- **Тип:** архивный проект спецификации
- **Релевантность:** Архивный проект спецификации различает конфигурации, компоненты и неизменяемые baseline. Используется как пример модели идентичности.
- **Темы:** federation, revision
- **Системы:** oslc

## HTTP Semantics RFC 9110

- **URL:** https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match
- **Тип:** интернет-стандарт
- **Релевантность:** Раздел If-Match описывает условные запросы и сильное сравнение тегов. В проектном API это основа защиты фиксации от устаревшей базовой версии.
- **Темы:** api, reliability
- **Системы:** platform

## Secure Hash Standard FIPS 180-4

- **URL:** https://csrc.nist.gov/pubs/fips/180-4/upd1/final
- **Тип:** стандарт
- **Релевантность:** NIST определяет алгоритмы хеширования для обнаружения изменения сообщений. В контракте пилота SHA-256 проверяет точные байты CAD-файлов.
- **Темы:** api, reliability
- **Системы:** platform
