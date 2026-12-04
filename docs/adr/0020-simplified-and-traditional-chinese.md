# 0020. Add Simplified and Traditional Chinese

- Status: Accepted
- Date: 2026-12-05

## Context

The app shipped `en` and `ja` only. Chinese readers were left with English, even though Chinese is one of the largest groups of GitHub users and the app is aimed at phones. Simplified and Traditional Chinese are separate writing systems, not two spellings of one catalog, so they need distinct catalogs and a rule for which one the system language selects.

## Decision

Ship four catalogs: `en`, `ja`, `zh-Hans` and `zh-Hant`. Treat Chinese as one language family when following the system: a tag whose script is Hant, or whose region is TW, HK or MO, selects `zh-Hant`; every other `zh` tag selects `zh-Hans`. An explicit preference in Settings wins over the system.

Keep the catalogs structurally identical to English, including the plural keys. Chinese has no grammatical plural, so each `one`/`other` pair carries the same text and `Intl.PluralRules("zh-Hans")` always selects `other`. Translate the Simplified catalog first and derive the Traditional catalog by script and phrase conversion (OpenCC `s2twp`), so terminology stays consistent between the two. List the language names in their own script and keep each catalog's settings label unchanged across languages.

Extend the CI key check to compare every catalog with English rather than only Japanese, and keep `Language` as a closed union so an unknown preference still falls back to the system language and then English.

## Consequences

Two more lazy-loaded catalog chunks, each about the size of the Japanese one, so the initial bundle is unchanged. Users who pick Chinese see a fully translated interface immediately; users who follow the system get the script their device asks for, including Hong Kong, Macao and Taiwan. Every future message must be added to four catalogs, and the check fails if any one is missing a key or placeholder. Traditional phrasing is derived rather than hand-written, so Taiwan-specific wording is converted automatically but still needs review when a message uses a term OpenCC doesn't cover.
