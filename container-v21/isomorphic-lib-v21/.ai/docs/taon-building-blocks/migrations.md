# Taon Migrations

Taon provides a database migration system built on top of **TypeORM**, supporting **Node.js backends**, **WebSQL browser backends**, and **Cloudflare Workers with D1**.

Migration classes are generated automatically, can be shared between Taon projects, and can be versioned in Git alongside application code.

Migrations can be executed locally or integrated into CI/CD workflows to keep database schemas synchronized with application changes.

## 1. Migration Workflow

The typical migration workflow is:

```text
Database schema change
        ↓
Create migration
        ↓
Implement up() and down() using explicit SQL
        ↓
Review and enable
        ↓
Collect ordered SQL statements
        ↓
Execute against the target database
        ├── Node.js backend
        ├── WebSQL browser backend
        └── Cloudflare Workers / D1
```

Taon manages migration discovery and execution through its context system.

Each migration belongs to a specific Taon context, allowing applications with multiple contexts to manage their database changes independently.

## 2. Interactive Migration Menu

The easiest way to manage migrations is through Taon's interactive terminal interface.

```bash
taon migration
```

Short alias:

```bash
taon m
```

The terminal menu provides access to migration operations such as creating, running, and reverting migrations.

You can also execute these operations directly using CLI commands.

## 3. Creating Migrations

Before generating migrations, start the application at least once so Taon can detect and initialize its active contexts.

Then stop the application and execute the command from the Taon project root.

```bash
taon migration:create my-new-migration
```

Short alias:

```bash
taon mc my-new-migration
```

Taon generates migration classes for all detected contexts in:

```text
src/lib/migrations/
```

### Example Generated Structure

```text
src/
└── lib/
    └── migrations/
        ├── MainContext_1735315075962_firstMigration.ts
        ├── AdminContext_1735315075962_firstMigration.ts
        └── ReportingContext_1735315075962_firstMigration.ts
```

Each generated migration is associated with its corresponding **active** context.

### Migration Safety

Newly generated migrations are disabled by default.

```ts
isReadyToRun(): boolean {
  return false;
}
```

After implementing and reviewing the migration, remove the generated `isReadyToRun()` override to enable it, as instructed in the generated template.

This prevents incomplete migration classes from being executed accidentally.

## 4. Writing Migrations

Taon migrations extend `TaonBaseMigration` and follow a mandatory **SQL-only migration contract** across all supported execution environments.

- `up()` applies database changes.
- `down()` reverses database changes where possible.

Both methods receive `Pick<QueryRunner, 'query'>`. Only `queryRunner.query()` may be used to perform database operations. TypeORM schema manipulation methods are no longer supported in Taon migrations.

### Why explicit SQL is mandatory

Taon collects the ordered SQL statements before executing them against the target database. In particular, Cloudflare D1 migrations may be collected without access to the actual database. Every query must therefore be discoverable during collection, in exactly the order in which it will execute.

### Mandatory rules for developers and AI coding agents

1. Write every schema and data change as explicit SQL.
2. Use sequential, awaited `queryRunner.query()` calls, preferably one SQL statement per call.
3. Do not use TypeScript or JavaScript conditions, ternary expressions, loops, early returns, or exception handling to control which queries are collected.
4. Do not use `hasTable()`, `hasColumn()`, `createTable()`, `addColumn()`, `dropColumn()`, or other TypeORM schema manipulation or introspection methods.
5. Do not inject repositories, use entity managers, or perform database operations outside `queryRunner.query()`.
6. Do not inspect query results to construct or select subsequent queries. Do not depend on external services, runtime database state, random values, or environment-dependent SQL generation.
7. Use literal SQL or deterministic template literals with stable identifiers, such as names obtained from `ClassHelpers.getName()`.
8. Apply these rules equally to `up()` and `down()`.

These are requirements, not optional best practices. AI coding agents must not generate legacy TypeORM migration patterns.

### Example migration

```ts
@TaonMigration({
  className: 'MainContext_1735315075962_firstMigration',
})
export class MainContext_1735315075962_firstMigration
  extends TaonBaseMigration {

  // Remove this method after implementing and reviewing the migration.
  public isReadyToRun(): boolean {
    return false;
  }

  async up(queryRunner: Pick<QueryRunner, 'query'>): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "displayName" TEXT;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_users_displayName"
      ON "users" ("displayName");
    `);
  }

  async down(queryRunner: Pick<QueryRunner, 'query'>): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_users_displayName";
    `);

    await queryRunner.query(`
      ALTER TABLE "users" DROP COLUMN "displayName";
    `);
  }
}
```

### Resolving class names with ClassHelpers

Use `ClassHelpers.getName()` to obtain the unique Taon class name from a class constructor or an instance.

```ts
import { ClassHelpers } from 'taon/src';

const className = ClassHelpers.getName(UserEntity);
// An existing instance is also supported:
// ClassHelpers.getName(userEntityInstance);
```

When an entity's database table name matches its Taon class name, this helper can be used to build SQL queries deterministically:

```ts
async up(queryRunner: Pick<QueryRunner, 'query'>): Promise<void> {
  const tableName = ClassHelpers.getName(UserEntity);

  await queryRunner.query(`
    ALTER TABLE "${tableName}" ADD COLUMN "avatar" TEXT;
  `);
}

async down(queryRunner: Pick<QueryRunner, 'query'>): Promise<void> {
  const tableName = ClassHelpers.getName(UserEntity);

  await queryRunner.query(`
    ALTER TABLE "${tableName}" DROP COLUMN "avatar";
  `);
}
```

`UserEntity` represents an existing imported entity class in your project. The helper resolves a class name, not arbitrary database metadata. If the entity uses a custom table name, use the actual table name instead. Keep historical migration identifiers stable: renaming an entity must not silently change the SQL of an existing migration. Use trusted, valid SQL identifiers; escape embedded double quotes if applicable.

### SQL conditions are allowed

The restriction applies to TypeScript/JavaScript control flow, not SQL expressions. The database may evaluate conditions at execution time using `WHERE`, `CASE WHEN`, `EXISTS`, `NOT EXISTS`, `ON CONFLICT`, and supported conditional DDL syntax.

```ts
await queryRunner.query(`
  UPDATE "users"
  SET "displayName" = 'Anonymous'
  WHERE "displayName" IS NULL;
`);
```

All SQL statements must still be collected regardless of the database state.

### Idempotency and SQLite limitations

Prefer idempotent statements where supported, such as `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `DROP TABLE IF EXISTS`, and `DROP INDEX IF EXISTS`. Individual statements are not required to be idempotent.

SQLite and Cloudflare D1 do not support `ALTER TABLE ADD COLUMN IF NOT EXISTS` or `ALTER TABLE DROP COLUMN IF EXISTS`. Use valid unconditional statements and rely on Taon's migration tracking to avoid rerunning completed migrations. Do not introduce JavaScript conditions to compensate for unsupported SQL syntax.

Complex schema changes may require creating a replacement table, copying data, dropping the old table, and renaming the replacement. Preserve constraints, indexes, triggers, and foreign-key relationships as appropriate. Test the full sequence against the target database engine and version.

### Transactions and execution safety

Transaction handling belongs to Taon's migration execution layer, not individual migration methods. Do not add manual transaction commands to migration SQL unless explicitly supported by the target execution mechanism.

Atomic execution and migration tracking are important because not all SQL statements can safely be executed twice. A failed or partially applied migration must not be blindly retried. Review the database state and migration history before recovery.

A `down()` method can reverse schema changes, but cannot necessarily restore deleted data. Review destructive operations and back up important data before production execution or rollback.

## 5. Running Migrations

(Usually you don't need to do that since `taon release` command includes migration run for every new release/deploy )

Execute pending migrations across all detected contexts:

```bash
taon migration:run
```

Short alias:

```bash
taon mr
```

Unlike starting the full application, this command initializes the necessary application contexts, executes migrations, and then exits.

## 6. Reverting Migrations

Taon supports reverting migrations using their timestamps.

For example, given the migration:

```text
MainContext_1735315075962_firstMigration
```

Use the timestamp:

```bash
taon migration:revert 1735315075962
```

The terminal menu can also guide you through the revert process.

A migration's `down()` method defines how its changes are reversed.

**Important:** Reverting schema changes may cause data loss, particularly when dropping columns or tables. Always review the migration and back up important data before reverting production databases.

## 7. Database Recreation Modes

Taon contexts support different database initialization strategies through `DBRecreateMode`.

The selected mode determines whether existing database data is preserved or recreated.

### Available Modes

```ts
export enum DBRecreateMode {
  DROP_DB__RUN_MIGRATIONS = 'DROP_DB__RUN_MIGRATIONS',
  PRESERVE_DATA__RUN_MIGRATIONS = 'PRESERVE_DATA__RUN_MIGRATIONS',
}
```

(**Websql mode**) by default run DROP_DB__RUN_MIGRATIONS and 

you can change it to PRESERVE_DATA__RUN_MIGRATIONS inside '@taon-dev/sudo'  package backoffice.

The enum is available from the `taon/src` package.

### Behavior Comparison

| Database mode | Node.js backend | WebSQL browser backend |
|---|---|---|
| `DROP_DB__RUN_MIGRATIONS` | Drops and recreates the database and entity tables, then saves default entities. Existing data is deleted and migrations are skipped. | Recreates the database and entity tables on every page reload, deleting existing data. Migrations are skipped and default entities are saved. |
| `PRESERVE_DATA__RUN_MIGRATIONS` | Preserves existing data, runs pending migrations, and saves default entities. | Preserves data across reloads and saves default entities. On the first switch to this mode, existing migrations are marked as completed without execution; subsequent runs execute pending migrations. |

### Development Mode — Recreate Database

`DROP_DB__RUN_MIGRATIONS` is the default development mode.

It is useful when:

- Working on early database schemas.

- Testing entities without preserving existing data.

- Frequently changing database structures.

- Recreating a clean development environment.

However, **this mode deletes existing database data**.

Despite the mode's name, migrations are skipped during database recreation.

### Persistent Mode — Preserve Data

`PRESERVE_DATA__RUN_MIGRATIONS` keeps existing database data and applies pending migrations.

This mode is appropriate when database contents must survive application restarts or page reloads.

It is particularly important for production applications and persistent WebSQL environments.

## 8. Sharing Migrations Between Projects

Taon migrations can be shared between standalone projects and container projects, just like other Taon framework classes.

This is particularly useful for reusable application libraries that provide their own database entities and repositories.

For example:

```text
                  COMPANY CONTAINER
                         │
             ┌───────────┴───────────┐
             │                       │
             ▼                       ▼
       AUTH APP-LIB             CUSTOMER APP-LIB
             │                       │
       Auth Entities           Customer Entities
       Auth Repositories       Customer Repositories
       Auth Migrations         Customer Migrations
             │                       │
             └───────────┬───────────┘
                         │
                         ▼
                  MAIN APPLICATION
                         │
                         ▼
                  TAON CONTEXTS
                         │
                         ▼
                    DATABASES
```

This allows database schema changes to remain close to the functionality that depends on them.

Shared migration classes should be managed carefully to avoid duplicate registration or conflicting execution across contexts.

## 9. Raw Migrations and Database Snapshots

Schema migrations are not always the best solution for restoring large amounts of development data.

Since `DROP_DB__RUN_MIGRATIONS` recreates the database by default in development mode, developers may need a convenient way to save and restore database contents.

Taon provides raw migration and data snapshot functionality through:

**`@taon-dev/sudo`**

The Sudo backoffice can be used to create, export, and restore database snapshots.

### Schema Migrations vs. Raw Data Snapshots

| Feature | Schema migrations | Raw migrations / snapshots |
|---|---|---|
| Main purpose | Evolve database structure | Save and restore database contents |
| Implementation | SQL-only Taon migration classes | Sudo backoffice |
| Version control | Migration source files | Exported snapshot files |
| Typical use | Production schema evolution | Development data restoration |
| Reversible | Through `down()` when implemented | Through restoring a suitable snapshot |

### Example Development Workflow

```text
                  DEVELOPMENT DATABASE
                           │
                           ▼
                  EXPORT DATA SNAPSHOT
                           │
                           ▼
                    MODIFY ENTITIES
                           │
                           ▼
                  RECREATE DATABASE
                           │
                           ▼
                  RESTORE DATA SNAPSHOT
                           │
                           ▼
                   CONTINUE DEVELOPMENT
```

This is useful for preserving representative development data while working with frequently changing entity definitions.

Snapshots should be compatible with the target schema. Restoring data into a changed database structure may require transformation or additional validation.

## 10. CLI Command Reference

| Command | Alias | Description |
|---|---|---|
| `taon migration` | `taon m` | Open the interactive migration menu |
| `taon migration:create` | `taon mc` | Generate migration classes for detected contexts |
| `taon migration:run` | `taon mr` | Run pending migrations and exit |
| `taon migration:revert <timestamp>` | — | Revert migration changes using a timestamp |

### Create

```bash
taon migration:create my-new-migration
taon mc my-new-migration
```

### Run

```bash
taon migration:run
taon mr
```

### Revert

```bash
taon migration:revert 1794523651172
```

### Interactive Menu

```bash
taon migration
taon m
```

## 11. Recommended Practices

1. **Keep migrations in version control.** Migration history should evolve alongside application code.

2. **Review generated migrations before enabling them.** Generated classes start with `isReadyToRun()` returning `false` for a reason.

3. **Implement both `up()` and `down()`.** Reversible migrations make development and recovery easier, although some data changes cannot be fully reversed.

4. **Use explicit SQL exclusively.** Follow the SQL-only migration contract in both `up()` and `down()`.

5. **Test migrations against every target runtime.** Node.js, WebSQL and Cloudflare D1 may differ in supported SQL syntax and transaction behavior.

6. **Use persistent database mode when data matters.** Avoid destructive database recreation outside disposable development environments.

7. **Use Sudo snapshots for development data.** Schema migrations and database snapshots solve different problems.

8. **Integrate migrations into release workflows.** Validate database changes before deploying application code that depends on them.

---

## Summary

Taon migrations provide a unified way to manage database evolution across Node.js, browser-based WebSQL, and Cloudflare D1 applications.

The migration system integrates with Taon's context architecture, supports reusable migration classes, and can participate in automated build and deployment workflows.

**One migration architecture. Explicit SQL. Multiple execution environments. Consistent database evolution.**
