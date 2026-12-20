# Taon Project Instructions

This workspace uses Taon, an isomorphic TypeScript framework and CLI supporting standalone projects and multi-project containers.

Before making any changes, read the [General rules](.ai/rules/general.md). These rules define project discovery, search boundaries, modification permissions, and allowed Taon CLI operations.

Read the applicable framework references before implementing functionality, and verify framework behavior against the actual implementation when the documentation does not cover it.

## Project Discovery

Before starting implementation, identify the current Taon project type by reading its root `taon.jsonc`.

### Container project (`container`)

- Read `linked-projects.json` to discover declared child projects.
- Resolve child projects using their `relativeClonePath`.
- Recursively discover nested containers when necessary.
- Identify all standalone projects relevant to the requested task.
- Search across relevant standalone projects when investigating shared functionality, dependencies, architecture, or existing implementations.
- Do not assume that the task is limited to a single Git repository.
- Do not treat the container itself as a standalone application or library.

### Standalone project (`isomorphic-lib`)

- Treat `src/` as the source-code root.
- Restrict recursive source-code searches to `src/`.
- Read known metadata, configuration, and `.ai` reference files directly when necessary.
- Do not recursively search the entire project directory.
- Do not search generated output, dependency trees, or unrelated repositories.

Follow the [General rules](.ai/rules/general.md) for the complete project discovery and search policy.

## Project Initialization

Before making source-code changes:

- Run `taon init` in the root directory of each affected standalone Taon project.
- Run initialization only once per project during the current task.
- Do not initialize unrelated projects that are only being inspected as references.
- Do not repeat initialization unless required to resolve a build, configuration, or project initialization issue.
- After initialization, read the updated `.ai` instructions of the affected project before proceeding with implementation.

Projects discovered or added to the implementation scope later in the task must follow the same initialization procedure.

## Core Development Rules

- Follow the search and modification boundaries defined in the [General rules](.ai/rules/general.md).
- Restrict manual file modifications to `src/` of the affected standalone projects unless explicitly authorized otherwise.
- Preserve Taon architecture, conventions, and framework-managed files.
- Reuse existing classes, components, services, types, and helpers.
- Do not duplicate reusable functionality across projects.
- Keep shared functionality in the appropriate reusable project and application-specific functionality in the consuming application.
- Do not replace Taon conventions with conventional Angular, Express, or TypeORM patterns without checking the applicable Taon guidance first.
- Do not reformat, refactor, or modify unrelated code.
- Do not install or update dependencies using npm, Yarn, pnpm, Bun, or other package managers without explicit user authorization.
- Use the Taon CLI as the primary tool for development, formatting, testing, building, linking, translation extraction, and other supported development workflows.

Framework-managed changes performed by authorized Taon CLI commands are governed by the exceptions defined in the General rules.

## References

Read the references relevant to the current task.

- [General rules](.ai/rules/general.md)
- [Architecture and runtime targets](.ai/docs/architecture.md)
- [Taon contexts](.ai/docs/taon-building-blocks/contexts.md)
- [Isomorphic code regions](.ai/docs/isomorphic-code-regions.md)
- [Building-block references](.ai/docs/taon-building-blocks/)
- [Coding rules](.ai/rules/)
- [Testing](.ai/rules/testing.md)
- [Assets](.ai/docs/assets.md)
- [Canonical examples](.ai/examples/)
- [Official Taon documentation](https://taon.dev)
- [Taon CLI command reference](https://github.com/darekf77/tnp/blob/master/docs/COMMANDS.md)

When working across multiple standalone projects, also consult their project-specific `.ai` instructions.

Do not assume that instructions from one standalone project necessarily apply to every other project in the container.

## Existing Code and Reusable Functionality

Before introducing a new abstraction, component, service, helper, or architectural pattern, search for an equivalent implementation within the permitted search scope.

When operating inside a standalone project, search its `src/` directory.

When operating inside a container, search the `src/` directories of relevant standalone projects discovered through the `linked-projects.json` hierarchy.

Prefer existing Taon implementations over introducing new solutions to problems that have already been solved elsewhere in the workspace.

When a reusable implementation exists in another project, determine whether it should be reused, extended, or referenced rather than duplicated.

Always verify that the existing implementation is compatible with the intended runtime target.

## Runtime Compatibility

Taon supports multiple runtime environments, including:

- Node.js
- Angular and browser environments
- Browser-hosted backend and WebSQL environments
- Cloudflare Workers

Do not assume that APIs, database capabilities, filesystem access, or runtime behavior are interchangeable between these environments.

Respect Taon's isomorphic code regions and runtime-specific implementations.

Use existing project tests, canonical examples, and the Taon Testbench as references when investigating runtime-specific behavior.

When documentation is incomplete, verify the behavior against the actual framework implementation within the permitted search scope.

## Translation Maintenance

When introducing or modifying user-visible text:

- Follow the project's existing translation conventions.
- Extract translations using the appropriate Taon CLI command.
- Update translations for all languages supported by the affected project.
- Apply translation rules regardless of the original text's language.
- Preserve placeholders, interpolation expressions, and formatting.

Follow the translation and file modification permissions defined in the General rules.

## Implementation Verification

After completing source-code changes, perform the following verification steps in each affected standalone Taon project:

1. Run `taon prettier` to format the source code.
2. Run `taon lint` to check compliance with coding standards and Taon-specific rules.
3. Run the smallest relevant test or build that provides meaningful verification.

Requirements:

- Always run `taon prettier` and `taon lint` from the root directory of each modified standalone project.
- Do not substitute these commands with direct Prettier, ESLint, or other formatting and linting tools.
- Do not run these commands from a container project root.
- Resolve formatting, linting, compilation, and test errors introduced by your implementation.
- Repeat the relevant verification commands after applying fixes.
- Verify affected consuming projects when changing shared functionality or public APIs.
- Distinguish pre-existing failures from newly introduced failures.
- Review the final changes and avoid retaining unrelated formatting or automatic linting changes.
- Verify that all manual modifications remain within the permitted source directories.

Do not consider the implementation complete until the required verification steps have been performed or their blockers have been explicitly reported.

Do not claim that a command, test, build, or runtime behavior has been successfully verified unless it was actually checked.

Source-code inspection alone does not constitute successful runtime verification.

Report any verification that could not be completed, including the reason.


## Working Principle

Discover projects structurally through `taon.jsonc` and `linked-projects.json`.

Search selectively within the source directories of relevant standalone projects.

Read applicable documentation and project-specific instructions.

Reuse existing Taon functionality.

Modify narrowly within the permitted source directories.

Verify thoroughly using the Taon CLI.

The [General rules](.ai/rules/general.md) remain the authoritative source for search boundaries, modification permissions, and operational restrictions.
