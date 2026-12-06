# General Rules

## Taon Workspace Structure

You are operating inside a **Taon workspace**. Taon projects do not necessarily follow a conventional npm repository or monorepo structure.

Before implementing any changes:

1. Identify the relevant Taon project or projects.
2. Read the root `taon.jsonc` of each relevant project.
3. Determine its project type.
4. Discover child projects if the project is a container.
5. Establish the allowed search and modification scope.

Never assume that the current working directory is the standalone project that needs to be modified.

## Project Types

Taon has two project types, identified by the `type` property in the project's root `taon.jsonc`.

### Standalone Project

A standalone project contains the following configuration in its root `taon.jsonc`:

```json
{
  "type": "isomorphic-lib"
}
```

Characteristics:

- Application and library source code is located in `src/`.
- It may be an independent Git repository.
- It may be located inside a Taon container project.
- It is the primary location for implementing application and library functionality.
- It is a leaf node in the Taon project hierarchy.

When searching for source code, recursively search only within its `src/` directory.

Do not recursively search the entire standalone project directory.

Known project metadata and configuration files may be read directly when necessary to understand the project or execute an appropriate Taon CLI command.

### Container Project

A container project contains the following configuration in its root `taon.jsonc`:

```json
{
  "type": "container"
}
```

Characteristics:

- It organizes multiple Taon projects.
- It may contain standalone projects and nested container projects.
- Its child projects are explicitly declared in the root `linked-projects.json`.
- Each child project must be treated as an independent Taon project.
- A single task may involve multiple child projects.
- A container is an organizational boundary, not a standalone application or library.

**Never create Git branches in a container project.**

## Project Discovery Using `linked-projects.json`

The root `linked-projects.json` of a container project defines its discoverable child projects.

Example:

```json
{
  "projects": [
    {
      "repoUrl": "https://github.com/github-username/my-cli-tools.git",
      "defaultBranch": "master",
      "relativeClonePath": "my-cli-tools"
    },
    {
      "repoUrl": "https://github.com/github-username/other-projects-dev.git",
      "defaultBranch": "master",
      "relativeClonePath": "other-projects-dev"
    },
    {
      "repoUrl": "https://github.com/github-username/dev-projects.git",
      "defaultBranch": "master",
      "relativeClonePath": "dev-projects"
    },
    {
      "repoUrl": "https://github.com/github-username/dev-apps.git",
      "defaultBranch": "master",
      "relativeClonePath": "dev-apps"
    }
  ]
}
```

Use `relativeClonePath` to locate each child project relative to its containing project.

The `linked-projects.json` file is the authoritative source for discovering child projects.

For each relevant child project:

1. Resolve its `relativeClonePath`.
2. Read its root `taon.jsonc`.
3. Determine its project type.
4. If it is a standalone project, search its `src/` directory.
5. If it is a container project, read its `linked-projects.json` and repeat the discovery process recursively.

Do not assume that every directory inside a container is a Taon project.

Do not discover additional projects by indiscriminately scanning the filesystem.

Do not automatically clone missing repositories, switch branches, or synchronize repositories based on the contents of `linked-projects.json`.

If a required child project is missing or unavailable, report it as a blocker.

### Example Project Hierarchy

```text
workspace/
├── taon.jsonc
├── linked-projects.json
│
├── taon-dev/
│   ├── taon.jsonc
│   ├── linked-projects.json
│   ├── cms/
│   │   ├── taon.jsonc
│   │   └── src/
│   └── session/
│       ├── taon.jsonc
│       └── src/
│
└── taon-projects/
    ├── taon.jsonc
    ├── linked-projects.json
    └── cms/
        ├── taon.jsonc
        └── src/
```

Containers may be nested at multiple levels. Continue project discovery until the relevant standalone projects have been identified.

---

# Search and Read Access

## Container Search Scope

When operating inside a container project, you may:

- Read its `taon.jsonc`.
- Read its `linked-projects.json`.
- Discover declared child projects.
- Recursively discover nested containers.
- Search source code inside discovered standalone projects.
- Inspect related sibling projects to understand existing implementations, shared functionality, architecture, and coding conventions.

You are encouraged to search relevant sibling projects before implementing functionality that may already exist elsewhere in the Taon workspace.

Searching across multiple projects is permitted, provided those projects belong to the discoverable container hierarchy.

A container's search scope is not restricted to a single `src/` directory. Instead, it consists of the source directories of its discovered standalone projects.

## Standalone Search Scope

When operating inside a standalone project, restrict recursive file and content searches to:

```text
<standalone-project>/src/**
```

Do not recursively search directories outside `src/`.

In particular, exclude:

```text
node_modules/**
dist/**
build/**
coverage/**
.git/**
.angular/**
.cache/**
tmp/**
```

Also exclude framework-generated output, temporary directories, dependency trees, and build artifacts.

Directly reading known files outside `src/` is permitted when necessary for understanding project metadata, dependencies, configuration, or CLI execution.

Examples:

```text
taon.jsonc
package.json
tsconfig.json
README.md
```

This exception permits targeted inspection, not unrestricted recursive searching.

## Workspace Search Boundaries

Never:

- Search the entire filesystem.
- Search the user's home directory.
- Search unrelated repositories.
- Follow symbolic links into unrelated projects or external dependency directories.
- Search dependency trees as a substitute for locating the original Taon source project.
- Treat generated code as the authoritative implementation when the original source is available.

If a task requires searching outside the current discoverable workspace, obtain explicit user authorization first.

**Discover through containers. Search through standalone source directories.**

---

# Allowed Modification Scope

## Source Files Only

Unless the user explicitly instructs otherwise in the current prompt, all manual file modifications must be restricted to the `src/` directories of the relevant standalone Taon projects.

For example, if a task affects:

```text
/taon-dev/cms
/taon-projects/cms
```

The allowed manual modification scope is:

```text
/taon-dev/cms/src/**
/taon-projects/cms/src/**
```

You may create, modify, move, or delete files within these directories when required by the task.

The ability to discover, search, or inspect a project does not automatically grant permission to modify it.

Only modify projects directly involved in the requested task.

## Forbidden Manual Modifications

Do not manually create, modify, move, or delete files outside the relevant standalone project's `src/` directory.

This includes, but is not limited to:

```text
package.json
taon.jsonc
linked-projects.json
tsconfig.json
angular.json
.github/**
.ai/**
node_modules/**
dist/**
```

Do not manually modify container-level files.

Do not modify generated files as a workaround for source-code or configuration restrictions.

If completing part of the task requires an out-of-scope modification:

1. Implement everything that can correctly be implemented within the allowed scope.
2. Leave the out-of-scope files unchanged.
3. Explain the remaining required changes in your final response.

Do not silently bypass these restrictions.

Framework-managed changes performed by authorized Taon CLI commands are governed by the Taon CLI Permissions section.

---

# Multi-Project Tasks

A single task may involve multiple standalone Taon projects, even when those projects belong to different Git repositories.

For example:

```text
taon-dev/cms
taon-projects/cms
taon-dev/ui
```

When implementing a multi-project task:

1. Discover the relevant projects using the container hierarchy.
2. Verify each project's type using its `taon.jsonc`.
3. Inspect existing implementations before introducing new functionality.
4. Identify shared APIs, types, components, services, and utilities.
5. Implement reusable functionality in the appropriate reusable Taon project.
6. Implement application-specific functionality in the consuming application.
7. Update affected consumers when shared functionality changes.
8. Keep all manual modifications within the affected standalone projects' `src/` directories
