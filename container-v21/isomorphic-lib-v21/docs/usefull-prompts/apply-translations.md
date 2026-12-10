# Apply Internationalization to the Entire Project

Apply the existing Taon internationalization (i18n) system to **all applicable files inside `/src`**, including frontend, backend, and shared/isomorphic code.

Follow the project's existing **Internationalization (i18n)** rules and general coding conventions.

This is a comprehensive internationalization migration, not a refactoring task.

## 1. Preparation and Supported Languages

Before making changes:

- Read the project's existing instructions and internationalization rules.
- Follow the project's initialization requirements. Run `taon init` only if required by the existing instructions.
- Inspect existing working-tree changes and preserve unrelated user modifications.
- Read `generateTranslationsFor` from `taon.jsonc`.

For example:

```jsonc
"generateTranslationsFor": ["en-US", "pl-PL", "de-DE"]
```

This property is the single source of truth for supported locales.

- Do not hardcode supported languages.
- Do not introduce additional languages.
- Do not modify `taon.jsonc`.
- If the property is missing, empty, or invalid, report the issue instead of guessing.

For container projects, apply these rules independently to each affected standalone Taon project.

### Canonical source language

English is the canonical source language, regardless of the application's default display language.

All translatable source strings must be written in correct, natural English.

Existing non-English user-facing strings must also be internationalized.

For example, replace:

```ts
label = 'Zapisz zmiany';
```

With:

```ts
label = this.t.gettext('Save changes');
```

Preserve the original meaning in the corresponding translation catalog.

Polish:

```po
msgid "Save changes"
msgstr "Zapisz zmiany"
```

German:

```po
msgid "Save changes"
msgstr "Änderungen speichern"
```

Apply this approach to every configured non-English locale.

## 2. Identify What Requires Translation

Systematically inspect the entire `/src` directory, including:

- Angular components, templates, services, and directives.
- Backend controllers, services, and shared code.
- Buttons, labels, menus, titles, and placeholders.
- Tooltips, accessibility labels, and image alternative text.
- Forms and validation messages.
- Dialogs and confirmation messages.
- Notifications, alerts, and user-facing errors.
- Loading, progress, and empty-state messages.
- Table headers, pagination labels, and displayed status labels.
- API response messages intended for users.
- Emails and other user-facing communications.
- User-facing application configuration.

Do not translate strings blindly. Determine their purpose by inspecting their usage.

### What NOT to translate

Preserve internal and machine-readable values, including:

- Enum values and technical constants.
- Object properties and code identifiers.
- Database table and column names.
- API paths, route paths, and file paths.
- CSS classes and selectors.
- IDs, storage keys, and configuration keys.
- Environment variable names and event names.
- Error codes, protocol values, and MIME types.
- Material icon names.
- Developer-only logging and debugging messages.
- Regular expressions and technical test fixtures.
- Brand names, personal names, and proper nouns that should remain unchanged.
- User-generated content and content managed through separate CMS or database localization mechanisms.

For example:

```html
<mat-icon>delete</mat-icon>
```

The value `delete` is an icon identifier and must remain unchanged.

Similarly:

```ts
path: 'users'
```

Must remain unchanged, while:

```ts
menuItem: 'Users'
```

Should be translated if the receiving API supports translated values.

When translating displayed enum or status labels, preserve their underlying programmatic values.

## 3. Frontend Internationalization

Reuse existing translation infrastructure.

If a file already contains:

```ts
const t = Translation.for(...);
```

Or:

```ts
t = t.for(this);
```

Reuse it rather than introducing duplicate translation helpers.

Inspect nearby files and the existing implementation when uncertain about Taon APIs.

### Choose the appropriate translation API

Prefer Signal translations when values must react to language changes:

```ts
label = this.t.signal.gettext('Save');
```

Use synchronous translations when reactivity is unnecessary:

```ts
label = this.t.gettext('Save');
```

Use Observable translations only when translation naturally belongs to an existing RxJS stream:

```ts
label$ = source$.pipe(
  switchMap(() => this.t.$.gettext('Save')),
);
```

Do not create Observables solely for translation.

### Template translations

For simple template text, prefer:

```html
<span>{{ t.gettext('No results found') }}</span>
```

Alternatively, use the existing translation directive when appropriate:

```html
<span translate>No results found</span>
```

Ensure that the required translation field, directive imports, and configuration are present.

Also translate user-facing attribute values:

```html
<input [placeholder]="t.gettext('Enter your name')" />

<button [matTooltip]="t.gettext('Delete this item')">
  <mat-icon>delete</mat-icon>
</button>
```

### Translation parameters and extraction compatibility

Translate complete sentences instead of concatenating translated fragments.

Avoid:

```ts
this.t.gettext('Hello') + ' ' + username;
```

Prefer:

```ts
this.t.gettext('Hello [[ username ]]', {
  username,
});
```

Use explicit string literals compatible with the Taon translation extractor.

Avoid:

```ts
this.t.gettext(`Save ${entityName}`);
```

Prefer:

```ts
this.t.gettext('Save [[ entityName ]]', {
  entityName,
});
```

Use the existing Taon pluralization and formatting mechanisms when applicable.

Do not invent translation APIs.

### Initialization and type safety

- Initialize translation helpers before accessing them.
- Preserve existing property, input, output, and return types.
- Do not replace a `string` with a `Signal<string>` or `Observable<string>` unless the consuming code supports it.
- Ensure signals are consumed correctly.
- Ensure reactive translations update when the active language changes.
- Avoid permanently capturing translated values during initialization when they must remain reactive.

## 4. Backend and Isomorphic Internationalization

For backend controller request translations, use the request-specific `t` provided by Taon:

```ts
return async (req, res, { t }) => {
  return t.gettext('Something went wrong');
};
```

Do NOT create a separate translation helper for controller request translation:

```ts
const t = Translation.for(
  Taon.__FILE_RELATIVE_PATH,
  Taon.LANG_IMPORT_MAP,
);
```

Use only synchronous translation APIs on the backend.

Do not use:

```ts
t.signal
t.$
```

Never store request-specific translation instances in global or shared application state.

For backend code outside controller request handlers, follow existing Taon mechanisms for obtaining the appropriate translation context.

### Preserve API contracts

Translate human-readable messages without changing machine-readable values.

```ts
return {
  code: 'USER_NOT_FOUND',
  message: t.gettext('User not found'),
};
```

Before translating a response string, verify that it is not used for comparisons, branching, or error identification.

### Preserve isomorphic architecture

- Preserve Taon browser/backend region markers and decorators.
- Preserve platform-specific import conventions.
- Do not introduce Angular-specific APIs into backend-only code.
- Do not introduce backend-only dependencies into browser code.
- Reuse translation mechanisms compatible with the relevant execution environment.
- Do not duplicate business logic to introduce translations.

## 5. Mandatory Translation Extraction

Whenever translation-related source files are created, modified, deleted, moved, or renamed, run:

```bash
taon lang:extract
```

Execute the command from the root of each affected standalone Taon project.

### Required workflow

1. Inspect and internationalize a logical batch of source files.
2. Run `taon lang:extract`.
3. Inspect the resulting translation catalog changes.
4. Complete missing translations for every configured non-English locale.
5. Resolve extraction-related issues.
6. Continue with the remaining source files.

Always run a final extraction after the last translation-related source modification, followed by a final translation catalog review.

If additional source changes are made, repeat extraction.

- Do not merely recommend running the command. Execute it yourself.
- Do not replace extraction with manually creating translation source entries.
- Do not run a project build instead of extraction.
- Do not silently ignore extraction failures.

Successful translation extraction is mandatory for task completion.

## 6. Complete All Configured Translations

Running `taon lang:extract` alone is NOT sufficient.

After extraction, manually review and complete the `.po` translation catalogs for **every non-English locale configured in `generateTranslationsFor`**.

For example:

- `en-US`: preserve English source strings and existing English catalog conventions.
- `pl-PL`: provide complete Polish translations.
- `de-DE`: provide complete German translations.
- `es-ES`: provide complete Spanish translations.

Apply this dynamically to the actual project configuration.

### Translation quality requirements

- Translate all missing and newly extracted entries.
- Correct clearly incorrect, incomplete, or poor-quality existing translations.
- Use natural, grammatically correct language.
- Preserve the original meaning and intent.
- Maintain consistent terminology throughout the application.
- Preserve translation parameters, interpolation variables, HTML, Markdown, and special syntax.
- Preserve valid `.po` structure, headers, metadata, encoding, and pluralization rules.
- Complete all required plural translation forms.
- Preserve existing high-quality translations.
- Remove fuzzy flags only after verifying the corresponding translations.

Do not leave unintentionally empty `msgstr` entries in active non-English translation catalogs.

Do not copy English source strings into non-English translations as a shortcut. Identical values are acceptable only when linguistically appropriate.

When correcting an existing source string, preserve or migrate its existing translations to the corrected `msgid`.

Do not modify catalogs for unconfigured locales.

### Generated files

Translation catalogs (`.po` files) are an explicit exception to the restriction on manually editing generated files.

Agents MUST manually maintain their translated content.

Do not manually modify generated translation import maps or other generated translation infrastructure.

## 7. Scope, Safety, and Systematic Execution

This task must preserve existing application behavior and architecture.

### Allowed changes

- Application source files inside `/src` that require internationalization.
- Translation catalogs for configured locales.
- Necessary files automatically maintained by `taon lang:extract`.
- Initialization-related changes required by existing project instructions.

### Restrictions

Do not:

- Change business logic, routing, database schemas, or API contracts.
- Redesign components or introduce new architecture.
- Rename unrelated variables or reorganize files.
- Introduce alternative internationalization libraries.
- Perform unrelated cleanup or formatting.
- Modify `package.json`, `taon.jsonc`, or unrelated project configuration.
- Install dependencies.
- Create or modify tests or test configuration.
- Build or start the application.
- Publish or release anything.
- Initialize new projects or repeat initialization unnecessarily.
- Modify unrelated projects.
- Manually modify generated application source files.
- Revert unrelated user changes.
- Commit, stash, reset, or restore files without explicit permission.

When generated content contains untranslated strings, locate its original source or supported generation workflow.

If the original source cannot be modified within the permitted scope, report it as an outstanding issue.

### Systematic execution

Before modifying source files, enumerate all applicable files and organize them into logical groups by directory, feature, or module.

Maintain an internal progress checklist throughout the task.

- Inspect every applicable source file.
- Do not rely exclusively on searching for common English words.
- Include files containing non-English text.
- Process large projects incrementally.
- Do not mark directories as completed until all applicable files have been inspected.
- Resume from the last incomplete group if interrupted or context is compacted.
- Do not create additional progress-tracking files in the repository.

Do not stop after internationalizing a few obvious components.

## 8. Final Verification and Definition of Done

Before completing the task:

- Verify that the entire applicable `/src` tree has been inspected.
- Search again for remaining hardcoded user-facing strings.
- Verify translation initialization, imports, types, and reactivity.
- Verify backend request-specific translation contexts.
- Verify translation parameters and plural forms.
- Verify that internal identifiers and application behavior remain unchanged.
- Verify that existing user modifications have been preserved.
- Review the final diff for unrelated changes.

Run the final:

```bash
taon lang:extract
```

After extraction, review all configured translation catalogs and complete any remaining missing translations.

**The task is complete only when:**

- All applicable user-facing source strings have been internationalized.
- Canonical source strings are written in correct English.
- Supported locales have been determined from `taon.jsonc`.
- Every configured non-English locale has complete, natural, and accurate translations.
- No active non-English translation entries are unintentionally untranslated.
- The final translation extraction has succeeded.
- Translation catalogs are synchronized with the final source code.
- Existing valid translations and application behavior have been preserved.
- No unrelated modifications have been introduced.

Provide a concise final summary containing:

- Detected locales.
- Areas and files inspected.
- Source files modified.
- Translation catalogs updated.
- Translation extraction results.
- Intentionally skipped strings and reasons.
- Remaining issues or limitations.

Do not claim that the internationalization migration is complete if any mandatory completion condition remains unresolved.
