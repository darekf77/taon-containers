# Review and Fix Project Translations

Review and correct all translations for the languages configured in the project's `taon.jsonc` file.

## 1. Determine Supported Languages

Before making any changes, read the `generateTranslationsFor` property in `taon.jsonc`.

For example:

```jsonc
"generateTranslationsFor": ["en-US", "pl-PL", "de-DE"]
```

This property defines the languages that must be reviewed and maintained.

- Do NOT assume which languages are supported.
- Do NOT hardcode a list of target locales.
- Review all configured locales, including the source language if a corresponding `.po` file exists.
- Do NOT modify translation catalogs for languages that are not configured.
- Do NOT introduce new languages.
- Do NOT modify `taon.jsonc`.

If `generateTranslationsFor` is missing, empty, or invalid, report the issue instead of guessing which languages should be maintained.

## 2. Review Translation Catalogs

Review all applicable `.po` files for the configured locales.

Identify and correct:

- Missing translations.
- Incorrect translations.
- Incomplete translations.
- Poor-quality or unnatural translations.
- Spelling and grammar mistakes.
- Incorrect punctuation.
- Inconsistent terminology.
- Incorrect plural forms.
- Untranslated entries.
- Fuzzy translations that require correction or verification.

Translations should sound natural to native speakers and be appropriate for a professional application.

Preserve the meaning, intent, and context of the original source strings.

Where necessary, inspect the corresponding source code to understand how a translated string is used.

Maintain consistent terminology across the entire project, especially for buttons, menus, forms, notifications, validation messages, and administrative interfaces.

## 3. Preserve Translation Syntax

Preserve all technical elements within translation strings, including:

- Translation parameters such as `[[ username ]]`.
- Interpolation variables.
- HTML markup.
- Markdown formatting.
- Escape sequences.
- Special characters.
- Line breaks.
- Pluralization syntax.

For example:

```po
msgid "Project [[ projectName ]] was deleted"
msgstr "Projekt [[ projectName ]] został usunięty"
```

Parameter names and syntax must remain unchanged, although their position within the translated sentence may change to accommodate the grammar of the target language.

Preserve valid `.po` file structure, encoding, headers, metadata, source references, and pluralization configuration.

Remove fuzzy flags only after the corresponding translation has been reviewed and verified.

## 4. Review Translatable Source Strings

Review `.ts` and `.html` files inside `/src` for clear language mistakes in existing user-facing and translatable source strings.

Correct only:

- Obvious typos.
- Misspellings.
- Clear grammatical mistakes.
- Incorrect punctuation.
- Accidental duplicate words.
- Clearly incorrect word usage.

Do NOT rewrite or rephrase correctly written text merely for stylistic reasons.

Do NOT perform a general internationalization migration or introduce translations for previously untranslated source strings as part of this task.

Do NOT change:

- Application logic.
- TypeScript functionality.
- HTML structure.
- Angular bindings.
- Variables or identifiers.
- Translation parameters.
- Existing translation mechanisms.
- Component styling.
- Unrelated formatting.

Make only the minimum source-code changes necessary to correct the affected text.

## 5. Mandatory Translation Extraction

Whenever a translatable source string is modified in a `.ts` or `.html` file, run the following command from the root of the affected Taon project:

```bash
taon lang:extract
```

This is mandatory whenever source translation strings change.

After extraction:

1. Inspect the updated `.po` files.
2. Locate newly extracted or corrected source strings.
3. Restore or update their corresponding translations for every configured locale.
4. Ensure that valid existing translations have not been lost.
5. Verify that corrected source strings and their translations remain consistent.

If additional source translation strings are modified after extraction, run `taon lang:extract` again.

The final translation extraction must occur after the last source translation string modification and before the final translation catalog review.

If only `.po` translations are modified and no source strings have changed, extraction is not required.

Do NOT merely recommend running the extraction command. Execute it yourself when required.

Do NOT silently ignore extraction failures.

## 6. Preserve Existing Translations

When correcting a source translation string, remember that changing its `msgid` may cause the translation extractor to treat it as a new entry.

Ensure that:

- Existing valid translations are carried over to the corrected source string.
- Translations remain consistent across all configured locales.
- Previously translated entries do not become untranslated because of source corrections.
- Translation parameters remain compatible.
- Existing high-quality translations are not unnecessarily rewritten.

Do NOT replace correct translations simply because an alternative wording is possible.

## 7. Allowed Files

You may manually modify only:

- `.po` files belonging to locales configured in `generateTranslationsFor`.
- `.ts` files inside `/src` containing translatable source strings that require correction.
- `.html` files inside `/src` containing translatable source strings that require correction.

Files automatically maintained by `taon lang:extract` are permitted exceptions when their changes are necessary for translation synchronization.

Do NOT manually modify generated translation infrastructure.

Do NOT modify:

- `taon.jsonc`.
- `package.json`.
- Project configuration.
- Translation catalogs for unconfigured locales.
- Unrelated source files.
- Tests.
- Stylesheets.
- Documentation.

Do NOT build, initialize, start, publish, or release the project.

## 8. Definition of Done

The task is complete only when:

- Supported locales have been determined from `taon.jsonc`.
- All applicable `.po` files for the configured locales have been reviewed.
- Missing, incorrect, and poor-quality translations have been corrected.
- Obvious language mistakes in existing translatable source strings have been corrected.
- Translation parameters and special syntax have been preserved.
- `taon lang:extract` has been executed successfully if source translation strings were modified.
- All configured translation catalogs are consistent with the final source strings.
- No unrelated files or application functionality have been modified.

Provide a concise summary containing:

- Detected locales.
- Translation catalogs reviewed and modified.
- Source strings corrected.
- Translation extraction results, if applicable.
- Remaining translation issues or limitations.

Do not claim that the task is complete if any mandatory requirement remains unresolved.
