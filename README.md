# Expense Tracker

A personal expense tracker with monthly budgets per category, built with **Clean Architecture** in TypeScript.
It lets you define monthly budgets, register expenses, list them and get a monthly summary with budget alerts.

**Author:** <Your Full Name> (ID: <your ID number>)
**Course:** <Course name> - <University / Career>
**Lecturer:** <Lecturer name>

## Tools and versions

| Tool               | Version                               |
| ------------------ | ------------------------------------- |
| Node.js            | <output of `node -v`>                 |
| npm                | <output of `npm -v`>                  |
| TypeScript         | <output of `npx tsc -v`>              |
| Vitest             | <output of `npx vitest --version`>    |
| ESLint             | <output of `npx eslint -v`>           |
| Prettier           | <output of `npx prettier -v`>         |
| dependency-cruiser | <output of `npx depcruise --version`> |
| better-sqlite3     | <version in package.json>             |

Node.js 22 or newer is required (the start script uses `--env-file`).

## Installation

```bash
git clone <your repository URL>
cd expense-tracker
npm install
cp .env.example .env
```

On Windows PowerShell use `copy .env.example .env`.

## Configuration

The app reads these variables from the `.env` file:

| Variable      | Values              | Default              | Description                                          |
| ------------- | ------------------- | -------------------- | ---------------------------------------------------- |
| `AUTHOR_NAME` | any text            | `TU NOMBRE COMPLETO` | Name shown in the output header                      |
| `REPOSITORY`  | `sqlite` / `memory` | `sqlite`             | Persistent SQLite repository or in-memory repository |
| `FORMAT`      | `text` / `json`     | `text`               | Output format of the presenter                       |
| `DB_FILE`     | file path           | `data/expenses.db`   | SQLite database file                                 |

## Usage

```bash
npm start -- budget <category> <amount>
npm start -- add <amount> <category> <YYYY-MM-DD> <description...>
npm start -- list <YYYY-MM> [category]
npm start -- summary <YYYY-MM>
npm start                      # interactive mode (type "exit" to quit)
```

Example:

```bash
npm start -- budget Comida 300
npm start -- add 50 Comida 2026-12-01 lunch
npm start -- summary 2026-12
```

## Scripts

| Command                | Description                                                    |
| ---------------------- | -------------------------------------------------------------- |
| `npm test`             | Run all automated tests                                        |
| `npm run format`       | Format the code with Prettier                                  |
| `npm run format:check` | Check formatting without changing files                        |
| `npm run lint`         | Run ESLint                                                     |
| `npm run deps:check`   | Verify the dependency rule between layers (dependency-cruiser) |

## Business rules

1. The amount must be greater than 0 and not exceed the maximum per expense.
2. The category must be one of the 5 defined categories.
3. The expense date cannot be in the future.
4. After registering an expense, the monthly total of its category is compared against its budget:
   above 100 % the alert is `EXCEDIDO`; otherwise, from the alert threshold on, it is `CERCA DEL LÍMITE`.
   The expense is saved in both cases. Without a budget there is no alert.

The personalized values (alert threshold, maximum amount per expense) and the categories are defined
in a single place: `src/domain/BusinessRules.ts`.

## Project structure

```
control_de_gastos/
├── src/
│   ├── domain/            # Layer 1 - Entities and business rules
│   ├── application/       # Layer 2 - Use cases, DTOs and ports (repository, clock)
│   │   ├── use-cases/
│   │   ├── dto/
│   │   └── ports/
│   ├── adapters/          # Layer 3 - Repositories, presenters, controllers, clocks
│   │   ├── repositories/
│   │   ├── presenters/
│   │   ├── controllers/
│   │   └── clocks/
│   └── infrastructure/    # Layer 4 - Database connection, entry point, composition root
├── tests/                 # Unit tests and SQLite integration test
├── docs/                  # Layers diagram
├── .github/workflows/     # CI pipeline
└── README.md
```

## Architecture

The dependency rule: source code dependencies point only inwards.
`domain` imports nothing; `application` imports only `domain`; `adapters` import `application` and `domain`;
only `infrastructure` knows everything and wires the dependencies in `composition.ts`.
The rule is verified automatically with `npm run deps:check`.

```mermaid
flowchart TB
  subgraph INF["4. Infrastructure: main.ts, composition.ts, database.ts"]
    subgraph ADP["3. Adapters: CliController, Presenters, Repositories, Clocks"]
      subgraph APP["2. Application: Use cases, DTOs, ExpenseRepository, Clock"]
        subgraph DOM["1. Domain: Expense, Budget, BudgetPolicy, BusinessRules"]
        end
      end
    end
  end
```

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every push: format check, lint, dependency check and tests.

## Sources

- Robert C. Martin, _Clean Architecture_ (book) and "The Clean Architecture" (blog.cleancoder.com).
- Documentation of Node.js, TypeScript, Vitest, ESLint, Prettier.
- dependency-cruiser: https://github.com/sverweij/dependency-cruiser
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3
