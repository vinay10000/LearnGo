import type { Lesson } from "@/types/curriculum";

export const MODULE_37_LESSONS: Lesson[] = [
  {
    id: "37-01",
    moduleId: "37-build-a-billing-rest-api",
    title: "Start With the Folder Layout",
    slug: "start-with-the-folder-layout",
    explanationMarkdown: `# Start With the Folder Layout

You open a billing service that grew fast. Handlers, config, and database code all sit in one folder. One small change now touches five files. Nobody can tell which code calls which code.

Fix the folders before you write a handler. The folders show the direction of calls. Later code can still be wrong, but it cannot hide where it belongs.

\`\`\`text
cmd/api/main.go
internal/config/config.go
internal/httpapi/handlers.go
internal/httpapi/middleware.go
internal/service/service.go
internal/store/memory.go
internal/store/postgres.go
internal/store/store.go
\`\`\`

| Folder | Job |
| :--- | :--- |
| \`cmd/api\` | start the program and wire parts together |
| \`internal/config\` | read settings from the environment |
| \`internal/httpapi\` | turn HTTP requests into service calls |
| \`internal/service\` | hold billing rules |
| \`internal/store\` | read and write data |

## The HTTP layer calls the service, never the store

A handler is code that handles one HTTP request. It reads the body, calls the service, and writes the response. It holds no billing rules.

The service holds the rules. It checks a duplicate email. It starts a subscription. It records usage. HTTP is a delivery detail here, so the service never sees a request or a response.

## The store sits behind an interface

An interface lists methods that a type must have. The \`Store\` interface lives in \`internal/store\`. The memory store and the Postgres store both meet it.

The service depends on the interface, not on one concrete store. A concrete type is one named implementation. You can swap the memory store for Postgres without touching the service.

## Main stays thin on purpose

\`cmd/api/main.go\` creates the config, the logger, and the store. Then it builds the service and the handlers. It passes each part into the next one. It holds no billing rule of its own.

> **Rule of thumb:** if a file in \`internal/httpapi\` imports \`internal/store\`, the layout is broken, even when the code compiles.

Fix this rule in your head now: \`httpapi\` calls \`service\`, and \`service\` calls the store interface. Every lesson in this module keeps that direction.`,
    exercise: `Print the project tree and the dependency rule.

1. Build the file list with \`cmd/api/main.go\` first.
2. Add the \`internal\` files in alphabetical order.
3. Print \`project layout:\`, then one path per line with two spaces at the start.
4. Print the dependency rule on the last line.

\`\`\`
Expected output:
project layout:
  cmd/api/main.go
  internal/config/config.go
  internal/httpapi/handlers.go
  internal/httpapi/middleware.go
  internal/service/service.go
  internal/store/memory.go
  internal/store/postgres.go
  internal/store/store.go
dependency rule: httpapi calls service, service calls store interface
\`\`\``,
    hints: [
      "Put the paths in a `[]string` literal. Print them with a range loop.",
      "Print two spaces before each path with `fmt.Println(\"  \" + p)`.",
      "Print the rule last: `fmt.Println(\"dependency rule: httpapi calls service, service calls store interface\")`.",
    ],
    keyTakeaway: "Handlers call the service, the service calls the store interface, and main only wires the parts together.",
    starterCode: `package main

import "fmt"

func layout() []string {
	// TODO: add the internal files after cmd/api/main.go.
	return []string{
		"cmd/api/main.go",
	}
}

func main() {
	fmt.Println("project layout:")
	for _, p := range layout() {
		fmt.Println("  " + p)
	}
	// TODO: print the dependency rule.
}
`,
    solutionCode: `package main

import "fmt"

func layout() []string {
	return []string{
		"cmd/api/main.go",
		"internal/config/config.go",
		"internal/httpapi/handlers.go",
		"internal/httpapi/middleware.go",
		"internal/service/service.go",
		"internal/store/memory.go",
		"internal/store/postgres.go",
		"internal/store/store.go",
	}
}

func main() {
	fmt.Println("project layout:")
	for _, p := range layout() {
		fmt.Println("  " + p)
	}
	fmt.Println("dependency rule: httpapi calls service, service calls store interface")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the store interface file in the tree",
        type: "stdout_contains",
        expected: "internal/store/store.go",
      },
      {
        id: "t2",
        description: "Prints the dependency rule",
        type: "stdout_contains",
        expected: "dependency rule: httpapi calls service, service calls store interface",
      },
    ],
  },
  {
    id: "37-02",
    moduleId: "37-build-a-billing-rest-api",
    title: "The Config Struct and Environment",
    slug: "the-config-struct-and-environment",
    explanationMarkdown: `# The Config Struct and Environment

Your service runs on your laptop first. Then it runs in production. The port changes. The database address changes. A secret must never live in your source files.

Read every setting once, at startup, into one struct. The rest of the program reads the struct. It never reads the environment again.

| Variable | Field | Default |
| :--- | :--- | :--- |
| \`ADDR\` | \`Addr\` | \`:8080\` |
| \`DATABASE_URL\` | \`DatabaseURL\` | none, required |
| \`LOG_LEVEL\` | \`LogLevel\` | \`info\` |
| \`API_KEY_PEPPER\` | \`APIKeyPepper\` | none, required |

A pepper is an extra secret string the server mixes in when it hashes API keys. Hashing means turning text into a fixed-size fingerprint. You never show the pepper to a client.

## Optional values get defaults

\`ADDR\` and \`LOG_LEVEL\` have safe local defaults. If the variable is missing, the struct keeps the default. Local runs then work with no setup at all.

\`\`\`go
cfg := BillingConfig{Addr: ":8080", LogLevel: "info"}
if v := env["ADDR"]; v != "" {
	cfg.Addr = v
}
\`\`\`

The empty string check matters. An unset variable reads as \`""\`. A set but empty variable also reads as \`""\`. Both mean "use the default".

## Required values fail at startup

\`DATABASE_URL\` and \`API_KEY_PEPPER\` have no safe default. An empty database address points nowhere. An empty pepper makes every stored hash weak.

Return an error when a required value is missing. Main prints the error and stops. The service never starts half configured.

> **Gotcha:** a missing pepper found at the first login looks like an auth bug. Found at startup, it is a clear config bug with the variable name in the message.

## Secrets stay out of source

The pepper comes from the environment only. It never appears in a default. It never appears in a log line. Tests use a fixed fake value in a lookup map, so no real secret is needed.

Fix this rule: defaults for optional values, a hard fail for required ones, and secrets only from the environment.`,
    exercise: `Load the config from a fixed lookup map and print the result.

1. Define \`BillingConfig\` with \`Addr\`, \`DatabaseURL\`, \`LogLevel\`, and \`APIKeyPepper\`.
2. Start from the defaults \`:8080\` and \`info\`. Override from the map when a value is not empty.
3. Return an error when \`DATABASE_URL\` or \`API_KEY_PEPPER\` is missing.
4. Use a map with \`ADDR\`, \`DATABASE_URL\`, and \`LOG_LEVEL\` set, and no pepper. Print each field, then the verdict.

\`\`\`
Expected output:
addr=:8080
database_url=postgres://localhost:5432/billing
log_level=info
api_key_pepper=missing
verdict=FAIL missing API_KEY_PEPPER
\`\`\``,
    hints: [
      "A lookup map is a `map[string]string`. Read it with `env[\"ADDR\"]`.",
      "Set defaults first, then override only when the map value is not empty.",
      "Print the verdict with `fmt.Printf(\"verdict=FAIL %v\\n\", err)` when load returns an error.",
    ],
    keyTakeaway: "Load config once into a struct, default the optional values, and fail at startup when a required value is missing.",
    starterCode: `package main

import "fmt"

type BillingConfig struct {
	Addr         string
	DatabaseURL  string
	LogLevel     string
	APIKeyPepper string
}

func load(env map[string]string) (BillingConfig, error) {
	cfg := BillingConfig{Addr: ":8080", LogLevel: "info"}
	// TODO: override from env, then require DATABASE_URL and API_KEY_PEPPER.
	return cfg, nil
}

func pepperState(s string) string {
	if s == "" {
		return "missing"
	}
	return "set"
}

func main() {
	env := map[string]string{
		"ADDR":         ":8080",
		"DATABASE_URL": "postgres://localhost:5432/billing",
		"LOG_LEVEL":    "info",
	}
	cfg, _ := load(env)
	fmt.Printf("addr=%s\\n", cfg.Addr)
	fmt.Printf("api_key_pepper=%s\\n", pepperState(cfg.APIKeyPepper))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

type BillingConfig struct {
	Addr         string
	DatabaseURL  string
	LogLevel     string
	APIKeyPepper string
}

func load(env map[string]string) (BillingConfig, error) {
	cfg := BillingConfig{Addr: ":8080", LogLevel: "info"}
	if v := env["ADDR"]; v != "" {
		cfg.Addr = v
	}
	if v := env["DATABASE_URL"]; v != "" {
		cfg.DatabaseURL = v
	}
	if v := env["LOG_LEVEL"]; v != "" {
		cfg.LogLevel = v
	}
	if v := env["API_KEY_PEPPER"]; v != "" {
		cfg.APIKeyPepper = v
	}
	if cfg.DatabaseURL == "" {
		return cfg, errors.New("missing DATABASE_URL")
	}
	if cfg.APIKeyPepper == "" {
		return cfg, errors.New("missing API_KEY_PEPPER")
	}
	return cfg, nil
}

func pepperState(s string) string {
	if s == "" {
		return "missing"
	}
	return "set"
}

func main() {
	env := map[string]string{
		"ADDR":         ":8080",
		"DATABASE_URL": "postgres://localhost:5432/billing",
		"LOG_LEVEL":    "info",
	}
	cfg, err := load(env)
	fmt.Printf("addr=%s\\n", cfg.Addr)
	fmt.Printf("database_url=%s\\n", cfg.DatabaseURL)
	fmt.Printf("log_level=%s\\n", cfg.LogLevel)
	fmt.Printf("api_key_pepper=%s\\n", pepperState(cfg.APIKeyPepper))
	if err != nil {
		fmt.Printf("verdict=FAIL %v\\n", err)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the resolved address",
        type: "stdout_contains",
        expected: "addr=:8080",
      },
      {
        id: "t2",
        description: "Fails clearly on the missing pepper",
        type: "stdout_contains",
        expected: "verdict=FAIL missing API_KEY_PEPPER",
      },
    ],
  },
  {
    id: "37-03",
    moduleId: "37-build-a-billing-rest-api",
    title: "Structured Logging With slog",
    slug: "structured-logging-with-slog",
    explanationMarkdown: `# Structured Logging With slog

A customer says a charge looks wrong. You search the logs for that customer. Free text lines mix the id, the amount, and three other events. You read forty lines to find one fact.

Write logs as data, not prose. One log line holds one event with named fields. A tool can then filter by customer, by level, or by amount.

| Field | Meaning |
| :--- | :--- |
| \`level\` | how serious the event is |
| \`msg\` | short name of the event |
| \`customer_id\` | the customer the event is about |
| \`cents\` | the money amount in cents |

\`slog\` is the logging package in the standard library. A handler turns a log call into output. The JSON handler writes one JSON object per line.

## A log call is an event with fields

\`\`\`go
log.Info("customer created", "customer_id", "cus_1", "cents", 1999)
\`\`\`

The first argument is the message. Each pair after it is a key and a value. The output keeps the pairs together, on one line, in order.

\`\`\`json
{"level":"INFO","msg":"customer created","customer_id":"cus_1","cents":1999}
\`\`\`

## The timestamp breaks repeatable tests

The JSON handler adds a time field by default. The time changes on every run. A test that compares full lines then fails for no real reason.

\`HandlerOptions\` holds handler settings. Its \`ReplaceAttr\` field is a function that runs for each attribute. Return an empty attribute for the time key and the field disappears.

> **Why it matters:** tests should fail when behavior changes, not when the clock moves. Drop the time in tests, and keep real timestamps in production logs.

## Log ids and amounts, never secrets

An API key, a pepper, and a card number never go in a log line. Log the customer id and the cents amount. Those two fields answer most billing questions.

Fix this rule: one event per line, named fields for ids and amounts, and no secret ever touches the logger.`,
    exercise: `Log two events with slog as JSON lines with no time field.

1. Send the JSON handler output to a \`bytes.Buffer\`.
2. Use \`ReplaceAttr\` to drop the time key: if the key equals \`slog.TimeKey\`, return \`slog.Attr{}\`.
3. Log \`customer created\` with \`customer_id\` \`cus_1\` and \`cents\` \`1999\`.
4. Log \`subscription started\` with \`customer_id\` \`cus_1\` and \`cents\` \`499\`.
5. Print the buffer.

\`\`\`
Expected output:
{"level":"INFO","msg":"customer created","customer_id":"cus_1","cents":1999}
{"level":"INFO","msg":"subscription started","customer_id":"cus_1","cents":499}
\`\`\``,
    hints: [
      "Create the handler with `slog.NewJSONHandler(&buf, &slog.HandlerOptions{...})`.",
      "The replace function gets a key and an attribute. Compare the key to `slog.TimeKey`.",
      "Return `slog.Attr{}` for the time key, and return the attribute unchanged for all other keys.",
    ],
    keyTakeaway: "Log one structured event per line with ids and amounts as fields, and drop the time field when tests need repeatable output.",
    starterCode: `package main

import "fmt"

func main() {
	// TODO: build a JSON slog handler that drops the time key.
	// TODO: log customer created and subscription started.
	fmt.Println("TODO structured logging")
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"log/slog"
)

func main() {
	var buf bytes.Buffer
	h := slog.NewJSONHandler(&buf, &slog.HandlerOptions{
		ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {
			if a.Key == slog.TimeKey {
				return slog.Attr{}
			}
			return a
		},
	})
	log := slog.New(h)
	log.Info("customer created", "customer_id", "cus_1", "cents", 1999)
	log.Info("subscription started", "customer_id", "cus_1", "cents", 499)
	fmt.Print(buf.String())
}
`,
    tests: [
      {
        id: "t1",
        description: "Logs the customer created event with its fields",
        type: "stdout_contains",
        expected: "\"msg\":\"customer created\"",
      },
      {
        id: "t2",
        description: "Logs the subscription amount in cents",
        type: "stdout_contains",
        expected: "\"cents\":499",
      },
    ],
  },
  {
    id: "37-04",
    moduleId: "37-build-a-billing-rest-api",
    title: "The Database Schema: Customers, Plans, Subscriptions, Usage",
    slug: "the-database-schema",
    explanationMarkdown: `# The Database Schema: Customers, Plans, Subscriptions, Usage

You start writing store code. Halfway through, you discover there is no column for the money amount. Or two handlers disagree on whether a subscription belongs to a customer or to a plan.

Write the schema first. The schema is the list of tables and columns the whole service agrees on. Store code then has one target.

| Table | Holds one | Money column |
| :--- | :--- | :--- |
| \`customers\` | one customer | none |
| \`plans\` | one priced plan version | \`price_cents\` |
| \`subscriptions\` | one customer on one plan | none here |
| \`usage_events\` | one measured use | \`quantity\` |

\`\`\`sql
CREATE TABLE customers (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL);
\`\`\`

## Money is an integer count of cents

\`price_cents\` is an \`INT\`. A price of 19.99 dollars is stored as \`1999\`. Lesson 8 shows why floats lose money. The schema makes that choice early, so no code has to undo it later.

## Unique rules stop duplicates in the database

A unique rule means one value may appear once. \`email\` is unique, so two customers cannot share an address. Plans use a pair rule: \`(name, version)\` is unique, so one plan name can have many versions but never two at the same version.

> **Why it matters:** a handler check can be skipped by a bug or a second service. The database rule still holds. The reject happens at the last line of defense.

## Foreign keys tie rows together

A foreign key is a column that points at another table's key. \`subscriptions.customer_id\` points at \`customers.id\`. \`subscriptions.plan_id\` points at \`plans.id\`. The database refuses a subscription for a customer that does not exist.

Timestamps use \`TIMESTAMPTZ\`, a real time type with a time zone. Date text in a \`TEXT\` column compares by luck, not by time.

Fix this rule: schema first, money as integer cents, unique rules for email and plan versions, and foreign keys on every link.`,
    exercise: `Print the four CREATE TABLE statements.

1. Put the four statements in a \`[]string\` in this order: customers, plans, subscriptions, usage_events.
2. Use \`price_cents INT NOT NULL\` on plans and \`quantity INT NOT NULL\` on usage_events.
3. Add \`UNIQUE\` on the customer email and on the plan \`(name, version)\` pair.
4. Add foreign keys from subscriptions to customers and plans, and from usage_events to customers.
5. Print one statement per line.

\`\`\`
Expected output:
CREATE TABLE customers (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL);
CREATE TABLE plans (id TEXT PRIMARY KEY, name TEXT NOT NULL, price_cents INT NOT NULL, version INT NOT NULL, UNIQUE (name, version));
CREATE TABLE subscriptions (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers (id), plan_id TEXT NOT NULL REFERENCES plans (id), status TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL, ended_at TIMESTAMPTZ);
CREATE TABLE usage_events (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers (id), meter TEXT NOT NULL, quantity INT NOT NULL, occurred_at TIMESTAMPTZ NOT NULL);
\`\`\``,
    hints: [
      "Keep each statement as one long string. Print the slice with a range loop.",
      "The plan pair rule is `UNIQUE (name, version)` inside the plans statement.",
      "Foreign keys read `REFERENCES customers (id)`. Put one on customer_id and one on plan_id.",
    ],
    keyTakeaway: "Write the schema before the store: money as integer cents, unique rules on email and plan versions, and foreign keys on every link.",
    starterCode: `package main

import "fmt"

func schema() []string {
	// TODO: add the plans, subscriptions, and usage_events statements.
	return []string{
		"CREATE TABLE customers (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL);",
	}
}

func main() {
	for _, s := range schema() {
		fmt.Println(s)
	}
}
`,
    solutionCode: `package main

import "fmt"

func schema() []string {
	return []string{
		"CREATE TABLE customers (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL);",
		"CREATE TABLE plans (id TEXT PRIMARY KEY, name TEXT NOT NULL, price_cents INT NOT NULL, version INT NOT NULL, UNIQUE (name, version));",
		"CREATE TABLE subscriptions (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers (id), plan_id TEXT NOT NULL REFERENCES plans (id), status TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL, ended_at TIMESTAMPTZ);",
		"CREATE TABLE usage_events (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers (id), meter TEXT NOT NULL, quantity INT NOT NULL, occurred_at TIMESTAMPTZ NOT NULL);",
	}
}

func main() {
	for _, s := range schema() {
		fmt.Println(s)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Creates the customers table with a unique email",
        type: "stdout_contains",
        expected: "CREATE TABLE customers",
      },
      {
        id: "t2",
        description: "Stores plan money as integer cents",
        type: "stdout_contains",
        expected: "price_cents INT NOT NULL",
      },
    ],
  },
  {
    id: "37-05",
    moduleId: "37-build-a-billing-rest-api",
    title: "Migrations: SQL Files in Order",
    slug: "migrations-sql-files-in-order",
    explanationMarkdown: `# Migrations: SQL Files in Order

Your laptop database has all four tables. A new server starts empty. The code runs, queries fail, and nobody knows which tables exist or which version of the schema this server has.

Ship the schema as numbered SQL files. A small runner applies them in order and records what it applied. Every server then reaches the same schema by the same path.

| File | Table it creates |
| :--- | :--- |
| \`001_users.sql\` | \`customers\` |
| \`002_plans.sql\` | \`plans\` |
| \`003_subscriptions.sql\` | \`subscriptions\` |
| \`004_usage.sql\` | \`usage_events\` |

A migration is one SQL file with one step. The number prefix sets the order. File names sort in that same order, so a plain sort gives the run order.

## The runner skips what is already applied

The runner keeps an applied set: the migrations a database already finished. Before each file, it checks the set. An applied file is skipped. A pending file runs, then joins the set.

This makes restarts safe. You can run the migration step on every deploy. Finished steps cost one set lookup each.

## Dirty means stop, not guess

Dirty means a migration started but never finished. The process died, or the SQL failed halfway. Some of its changes may exist. Some may not.

The runner stops at a dirty file. It does not run later files on a half-built schema. Later files may assume tables that the dirty file failed to create.

> **Gotcha:** clearing a dirty mark by hand, without checking what the file actually did, turns a known unknown into a silent wrong schema. Inspect first, repair second, resume third.

## Order is the whole contract

\`004_usage.sql\` adds a foreign key to \`customers\`. It can only run after \`001_users.sql\`. Swapping two files breaks the run, not just the naming.

Fix this rule: numbered files, applied set checked before each step, and a hard stop on dirty.`,
    exercise: `Run the migration list against a fixed applied set with one dirty file.

1. List the migrations in order: \`001_users\`, \`002_plans\`, \`003_subscriptions\`, \`004_usage\`.
2. Mark \`001_users\` and \`002_plans\` as applied. Mark \`003_subscriptions\` as dirty.
3. Print \`applied skip\` for applied files and \`dirty stop\` for the dirty file.
4. After the stop, print the pending file as \`pending not reached\`, then the verdict line.

\`\`\`
Expected output:
001_users applied skip
002_plans applied skip
003_subscriptions dirty stop
004_usage pending not reached
verdict=STOP dirty migration 003_subscriptions
\`\`\``,
    hints: [
      "Keep two sets: an applied map and a dirty map, both `map[string]bool`.",
      "Loop in list order. Once stopped is true, every later file prints as not reached.",
      "Save the dirty name in a variable so the verdict line can print it.",
    ],
    keyTakeaway: "Run numbered migration files in order, skip the applied ones, and stop hard when one is dirty.",
    starterCode: `package main

import "fmt"

func migrations() []string {
	// TODO: add 002_plans, 003_subscriptions, and 004_usage.
	return []string{"001_users"}
}

func main() {
	applied := map[string]bool{"001_users": true, "002_plans": true}
	dirty := map[string]bool{"003_subscriptions": true}
	_, _, _ = applied, dirty, migrations()
	// TODO: print one line per migration.
	fmt.Println("TODO migrations")
}
`,
    solutionCode: `package main

import "fmt"

func migrations() []string {
	return []string{"001_users", "002_plans", "003_subscriptions", "004_usage"}
}

func main() {
	applied := map[string]bool{"001_users": true, "002_plans": true}
	dirty := map[string]bool{"003_subscriptions": true}
	stopped := false
	dirtyName := ""
	for _, m := range migrations() {
		switch {
		case stopped:
			fmt.Printf("%s pending not reached\\n", m)
		case dirty[m]:
			fmt.Printf("%s dirty stop\\n", m)
			stopped = true
			dirtyName = m
		case applied[m]:
			fmt.Printf("%s applied skip\\n", m)
		default:
			fmt.Printf("%s pending apply\\n", m)
		}
	}
	if dirtyName != "" {
		fmt.Printf("verdict=STOP dirty migration %s\\n", dirtyName)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Stops at the dirty subscriptions migration",
        type: "stdout_contains",
        expected: "003_subscriptions dirty stop",
      },
      {
        id: "t2",
        description: "Prints the stop verdict with the dirty name",
        type: "stdout_contains",
        expected: "verdict=STOP dirty migration 003_subscriptions",
      },
    ],
  },
  {
    id: "37-06",
    moduleId: "37-build-a-billing-rest-api",
    title: "The Store Interface and an In-Memory Store",
    slug: "the-store-interface-and-an-in-memory-store",
    explanationMarkdown: `# The Store Interface and an In-Memory Store

Your service code needs to save a customer and read it back. If the handler writes to a map directly, the handler now owns storage rules. A later database swap rewrites every handler.

Hide storage behind the \`Store\` interface from lesson 1. Handlers and services call methods. One memory implementation satisfies the interface today, in this process, with no database.

| Method | Job |
| :--- | :--- |
| \`CreateCustomer\` | save a new customer |
| \`GetCustomer\` | read one customer by id |
| \`CreateSubscription\` | save a new subscription |
| \`GetSubscription\` | read one subscription by id |
| \`AddUsage\` | append one usage event |

\`\`\`go
type Customer struct {
	ID    string
	Email string
	Name  string
}
\`\`\`

## Sentinel errors name the failure once

A sentinel error is one error value created once and checked in many places. \`ErrNotFound\` means the id does not exist. \`ErrDuplicate\` means the id or email already exists.

Callers check with \`errors.Is\`. The message text can change later. The identity of the error stays the same, so checks keep working.

## The memory store guards its maps

A map is a key lookup table. More than one goroutine can use the store at once. A goroutine is a task Go runs at the same time as other tasks. A mutex is a lock that lets one goroutine change the maps at a time.

This lesson never contests the lock. The lock is still correct. Without it, a later concurrent test corrupts the maps with no compile error.

> **Why it matters:** the same \`Store\` interface serves the memory store now and the Postgres store in lesson 7. The service code does not change when storage does.

## Ids in this module come from counters

Nothing here uses a random id or the clock. A test creates \`cus_1\` explicitly, so every line of output is fixed. Production code assigns ids differently, behind this same interface.

Fix this rule: services depend on \`Store\`, the memory store guards its maps, and failures return \`ErrNotFound\` or \`ErrDuplicate\`.`,
    exercise: `Build the memory store and run a create, get, duplicate, and missing round trip.

1. Define \`Customer\`, \`Plan\`, \`Subscription\`, and \`UsageEvent\`. Define the \`Store\` interface with the five methods in the table.
2. Implement the memory store with maps and a mutex. Reject a duplicate id or email with \`ErrDuplicate\`.
3. Create \`cus_1\` with email \`ana@example.com\` and name \`Ana\`. Print the created line.
4. Get \`cus_1\` back and print it. Create it again and print the error. Get \`cus_9\` and print the error.

\`\`\`
Expected output:
created cus_1 ana@example.com
got cus_1 ana@example.com Ana
duplicate cus_1 err=duplicate
missing cus_9 err=not found
\`\`\``,
    hints: [
      "Keep a second map from email to id so the duplicate email check is one lookup.",
      "Lock with `s.mu.Lock()` in writers and `s.mu.RLock()` in readers. Unlock with defer.",
      "Print sentinel errors with `%v`. `ErrDuplicate` prints as `duplicate`.",
    ],
    keyTakeaway: "Depend on the Store interface, guard the memory maps with a mutex, and report misses and duplicates with sentinel errors.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"sync"
)

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type Store interface {
	CreateCustomer(c Customer) error
	GetCustomer(id string) (Customer, error)
	CreateSubscription(s Subscription) error
	GetSubscription(id string) (Subscription, error)
	AddUsage(e UsageEvent) error
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
	subs      map[string]Subscription
	usage     []UsageEvent
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}, subs: map[string]Subscription{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	// TODO: reject a duplicate id or email, then store the customer.
	return nil
}

func (s *MemoryStore) GetCustomer(id string) (Customer, error) {
	// TODO: return the customer or ErrNotFound.
	return Customer{}, ErrNotFound
}

func (s *MemoryStore) CreateSubscription(sub Subscription) error { return nil }
func (s *MemoryStore) GetSubscription(id string) (Subscription, error) {
	return Subscription{}, ErrNotFound
}
func (s *MemoryStore) AddUsage(e UsageEvent) error { return nil }

func main() {
	store := NewMemoryStore()
	c := Customer{ID: "cus_1", Email: "ana@example.com", Name: "Ana"}
	_ = store.CreateCustomer(c)
	// TODO: print created, got, duplicate, and missing lines.
	fmt.Println("TODO store round trip")
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"sync"
)

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type Store interface {
	CreateCustomer(c Customer) error
	GetCustomer(id string) (Customer, error)
	CreateSubscription(s Subscription) error
	GetSubscription(id string) (Subscription, error)
	AddUsage(e UsageEvent) error
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
	subs      map[string]Subscription
	usage     []UsageEvent
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}, subs: map[string]Subscription{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.customers[c.ID]; exists {
		return ErrDuplicate
	}
	if _, exists := s.byEmail[c.Email]; exists {
		return ErrDuplicate
	}
	s.customers[c.ID] = c
	s.byEmail[c.Email] = c.ID
	return nil
}

func (s *MemoryStore) GetCustomer(id string) (Customer, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	c, ok := s.customers[id]
	if !ok {
		return Customer{}, ErrNotFound
	}
	return c, nil
}

func (s *MemoryStore) CreateSubscription(sub Subscription) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.subs[sub.ID]; exists {
		return ErrDuplicate
	}
	if _, ok := s.customers[sub.CustomerID]; !ok {
		return ErrNotFound
	}
	s.subs[sub.ID] = sub
	return nil
}

func (s *MemoryStore) GetSubscription(id string) (Subscription, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	sub, ok := s.subs[id]
	if !ok {
		return Subscription{}, ErrNotFound
	}
	return sub, nil
}

func (s *MemoryStore) AddUsage(e UsageEvent) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.customers[e.CustomerID]; !ok {
		return ErrNotFound
	}
	s.usage = append(s.usage, e)
	return nil
}

func main() {
	store := NewMemoryStore()
	c := Customer{ID: "cus_1", Email: "ana@example.com", Name: "Ana"}
	if err := store.CreateCustomer(c); err != nil {
		fmt.Printf("create failed err=%v\\n", err)
		return
	}
	fmt.Printf("created %s %s\\n", c.ID, c.Email)
	got, err := store.GetCustomer("cus_1")
	if err != nil {
		fmt.Printf("get failed err=%v\\n", err)
		return
	}
	fmt.Printf("got %s %s %s\\n", got.ID, got.Email, got.Name)
	err = store.CreateCustomer(c)
	fmt.Printf("duplicate %s err=%v\\n", c.ID, err)
	_, err = store.GetCustomer("cus_9")
	fmt.Printf("missing cus_9 err=%v\\n", err)
}
`,
    tests: [
      {
        id: "t1",
        description: "Reads the created customer back unchanged",
        type: "stdout_contains",
        expected: "got cus_1 ana@example.com Ana",
      },
      {
        id: "t2",
        description: "Rejects the duplicate create with the sentinel error",
        type: "stdout_contains",
        expected: "duplicate cus_1 err=duplicate",
      },
    ],
  },
  {
    id: "37-07",
    moduleId: "37-build-a-billing-rest-api",
    title: "Postgres Repository: Same Interface, Real SQL",
    slug: "postgres-repository-same-interface-real-sql",
    explanationMarkdown: `# Postgres Repository: Same Interface, Real SQL

The memory store works, but data vanishes when the process stops. Production billing needs durable rows in Postgres. Rewriting every service call for a database would touch all the rule code.

Keep the \`Store\` interface from lesson 6. Write a second store, \`PostgresStore\`, that meets the same interface. The service calls the interface either way. Only the wiring in main changes.

| Method | Work |
| :--- | :--- |
| \`CreateCustomer\` | insert one customer row |
| \`GetCustomer\` | select one customer row by id |

This module is honest about its boundary: no database driver is added here. \`PostgresStore\` methods print the SQL text and the argument values they would run. The SQL and the values are the real parts a driver call needs. The driver call itself is the only simulated step.

## Placeholders keep values out of the SQL

\`\`\`sql
INSERT INTO customers (id, email, name) VALUES ($1, $2, $3)
\`\`\`

\`$1\`, \`$2\`, and \`$3\` are placeholders. A placeholder marks where a value goes. The values travel beside the SQL, never inside the SQL text.

A driver binds each value to its placeholder. An email with a quote or a semicolon stays data. It can never become SQL syntax.

> **Gotcha:** building SQL with string joins, like pasting a user email between quotes, lets a crafted email change the query. That attack is called SQL injection. Placeholders block it by construction.

## The same interface means the same service

\`var _ Store = PostgresStore{}\` checks at compile time that every method exists. If a method goes missing, the build fails in this file, not at runtime in production.

Args print beside the SQL in the output for the same reason. A reviewer can check the pairing by eye: first placeholder, first value. When the counts disagree, the bug is visible before any database is involved. Print both lines together, every time, in tests and in debug output.

Fix this rule: values ride beside the SQL as arguments, the SQL text never contains user data, and the service never learns which store sits behind the interface.`,
    exercise: `Print the SQL and arguments for a customer insert and select, with no driver call.

1. Define \`PostgresStore\` and make it meet the \`Store\` interface from lesson 6.
2. In \`CreateCustomer\`, print the insert statement with \`$1, $2, $3\`, then print the three argument values in order.
3. In \`GetCustomer\`, print the select statement with \`WHERE id = $1\`, then print the id argument.
4. Call both methods, then print the simulation note.

\`\`\`
Expected output:
sql: INSERT INTO customers (id, email, name) VALUES ($1, $2, $3)
args: cus_1 ana@example.com Ana
sql: SELECT id, email, name FROM customers WHERE id = $1
args: cus_1
simulated: no database driver was called
\`\`\``,
    hints: [
      "Print the SQL text first, then the values. That pair is exactly what a driver call receives.",
      "Placeholders `$1` through `$3` stand for id, email, and name in that order.",
      "Add `var _ Store = PostgresStore{}` so a missing method fails the build.",
    ],
    keyTakeaway: "Pass values beside the SQL as placeholder arguments, never inside the SQL text, and keep one Store interface for both stores.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type Store interface {
	CreateCustomer(c Customer) error
	GetCustomer(id string) (Customer, error)
	CreateSubscription(s Subscription) error
	GetSubscription(id string) (Subscription, error)
	AddUsage(e UsageEvent) error
}

type PostgresStore struct{}

func (s PostgresStore) CreateCustomer(c Customer) error {
	// TODO: print the INSERT SQL, then print the three args.
	return nil
}

func (s PostgresStore) GetCustomer(id string) (Customer, error) {
	// TODO: print the SELECT SQL, then print the id arg.
	return Customer{}, ErrNotFound
}

func (s PostgresStore) CreateSubscription(sub Subscription) error { return nil }
func (s PostgresStore) GetSubscription(id string) (Subscription, error) {
	return Subscription{}, ErrNotFound
}
func (s PostgresStore) AddUsage(e UsageEvent) error { return nil }

var _ Store = PostgresStore{}

func main() {
	store := PostgresStore{}
	c := Customer{ID: "cus_1", Email: "ana@example.com", Name: "Ana"}
	_ = store.CreateCustomer(c)
	_, _ = store.GetCustomer("cus_1")
	fmt.Println("simulated: no database driver was called")
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type Store interface {
	CreateCustomer(c Customer) error
	GetCustomer(id string) (Customer, error)
	CreateSubscription(s Subscription) error
	GetSubscription(id string) (Subscription, error)
	AddUsage(e UsageEvent) error
}

type PostgresStore struct{}

func (s PostgresStore) CreateCustomer(c Customer) error {
	fmt.Println("sql: INSERT INTO customers (id, email, name) VALUES ($1, $2, $3)")
	fmt.Printf("args: %s %s %s\\n", c.ID, c.Email, c.Name)
	return nil
}

func (s PostgresStore) GetCustomer(id string) (Customer, error) {
	fmt.Println("sql: SELECT id, email, name FROM customers WHERE id = $1")
	fmt.Printf("args: %s\\n", id)
	return Customer{ID: id, Email: "ana@example.com", Name: "Ana"}, nil
}

func (s PostgresStore) CreateSubscription(sub Subscription) error {
	fmt.Println("sql: INSERT INTO subscriptions (id, customer_id, plan_id, status) VALUES ($1, $2, $3, $4)")
	fmt.Printf("args: %s %s %s %s\\n", sub.ID, sub.CustomerID, sub.PlanID, sub.Status)
	return nil
}

func (s PostgresStore) GetSubscription(id string) (Subscription, error) {
	fmt.Println("sql: SELECT id, customer_id, plan_id, status FROM subscriptions WHERE id = $1")
	fmt.Printf("args: %s\\n", id)
	return Subscription{ID: id, CustomerID: "cus_1", PlanID: "plan_basic_v1", Status: "active"}, nil
}

func (s PostgresStore) AddUsage(e UsageEvent) error {
	fmt.Println("sql: INSERT INTO usage_events (customer_id, meter, quantity, occurred_at) VALUES ($1, $2, $3, $4)")
	fmt.Printf("args: %s %s %d %s\\n", e.CustomerID, e.Meter, e.Qty, e.At)
	return nil
}

var _ Store = PostgresStore{}

func main() {
	store := PostgresStore{}
	c := Customer{ID: "cus_1", Email: "ana@example.com", Name: "Ana"}
	_ = store.CreateCustomer(c)
	_, _ = store.GetCustomer("cus_1")
	fmt.Println("simulated: no database driver was called")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the insert with numbered placeholders",
        type: "stdout_contains",
        expected: "VALUES ($1, $2, $3)",
      },
      {
        id: "t2",
        description: "States honestly that no driver was called",
        type: "stdout_contains",
        expected: "simulated: no database driver was called",
      },
    ],
  },
  {
    id: "37-08",
    moduleId: "37-build-a-billing-rest-api",
    title: "Money Is Integer Cents, Never Floats",
    slug: "money-is-integer-cents-never-floats",
    explanationMarkdown: `# Money Is Integer Cents, Never Floats

An invoice total comes out one cent high. The same math on a second machine gives a different answer. Support cannot explain either number, because both came from floating point rounding.

A float is a number with a decimal point, stored in binary. Most cent values have no exact binary form. Small errors sneak into every multiply and add.

| Step | Integer cents form |
| :--- | :--- |
| subtotal | \`priceCents * qty\` |
| tax | \`subtotal * taxBps / 10000\` |
| total | \`subtotal + tax\` |

Store every price as a count of cents: 19.99 dollars is \`1999\`. The database column from lesson 4 already says \`INT\`. This lesson does the matching math.

## The float error is real and fixed

\`\`\`go
dime := 0.10
fmt.Printf("%v\\n", dime*3) // 0.30000000000000004
\`\`\`

That output is not a display quirk. The stored value really is slightly above 0.3. At billing scale, thousands of tiny errors become visible cents.

## Integer division truncates, so order matters

Integer division throws away the remainder. \`5247375 / 10000\` is \`524\`, not 525. Truncation means cutting off the part after the point.

Multiply first, divide last. \`subtotal * taxBps / 10000\` keeps full precision until the final cut. Dividing first would throw away cents before the multiply could use them.

Tax rates use basis points here. One basis point is 0.01 percent. A rate of \`875\` basis points is 8.75 percent, with no float anywhere near it.

> **Why it matters:** two services computing the same invoice must agree to the cent. Integer math agrees on every machine, every run, with no rounding mode to configure.

Display is the only place dollars and cents appear as a decimal, and it converts at the edge. A formatter can show 6521 cents as a dollar amount for a screen without ever storing a float. Storage, math, and totals stay in cents at every step. Conversion happens once, at the moment a human reads the number.

Fix this rule: money is an integer count of cents from storage to invoice, and a float touches money only in a demo of what goes wrong.`,
    exercise: `Compute a subtotal, tax, and total in integer cents, then show the float failure.

1. Use price \`1999\` cents and quantity \`3\`. Compute the subtotal by multiplication.
2. Use a tax rate of \`875\` basis points. Compute tax as \`subtotal * 875 / 10000\` with integer division.
3. Print the price line, the tax and total line, then the float demo with \`%v\`.

\`\`\`
Expected output:
price=1999c qty=3 subtotal=5997c
tax_bps=875 tax=524c total=6521c
float demo 0.10*3=0.30000000000000004
\`\`\``,
    hints: [
      "Keep every money value in an `int`. The total is subtotal plus tax, both in cents.",
      "Multiply before you divide: `subtotal * 875 / 10000` keeps the precision until the cut.",
      "Put 0.10 in a variable first, then print that variable times 3 with `%v`. Go prints the true stored value.",
    ],
    keyTakeaway: "Keep money as integer cents end to end, multiply before dividing for tax, and never let a float near an invoice.",
    starterCode: `package main

import "fmt"

func main() {
	priceCents := 1999
	qty := 3
	subtotal := priceCents * qty
	// TODO: compute tax with 875 basis points, then total.
	fmt.Printf("price=%dc qty=%d subtotal=%dc\\n", priceCents, qty, subtotal)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	priceCents := 1999
	qty := 3
	subtotal := priceCents * qty
	taxBps := 875
	tax := subtotal * taxBps / 10000
	total := subtotal + tax
	fmt.Printf("price=%dc qty=%d subtotal=%dc\\n", priceCents, qty, subtotal)
	fmt.Printf("tax_bps=%d tax=%dc total=%dc\\n", taxBps, tax, total)
	dime := 0.10
	fmt.Printf("float demo 0.10*3=%v\\n", dime*3)
}
`,
    tests: [
      {
        id: "t1",
        description: "Computes the exact integer-cent total",
        type: "stdout_contains",
        expected: "tax=524c total=6521c",
      },
      {
        id: "t2",
        description: "Shows the float representation error",
        type: "stdout_contains",
        expected: "0.30000000000000004",
      },
    ],
  },
  {
    id: "37-09",
    moduleId: "37-build-a-billing-rest-api",
    title: "API Keys: Hash at Rest, Check on Every Request",
    slug: "api-keys-hash-at-rest-check-on-every-request",
    explanationMarkdown: `# API Keys: Hash at Rest, Check on Every Request

Your database leaks in a backup incident. The attacker finds a table of API keys stored in plain text. Every key now works against your live service, because the stored value is the usable value.

Store only a fingerprint of each key. A fingerprint made by SHA-256 cannot be turned back into the key. The client keeps the real key. The server keeps the fingerprint.

| Value | Where it lives |
| :--- | :--- |
| raw key | only with the client |
| first 8 chars of the key | shown in lists, so a key can be recognized |
| SHA-256 hex digest | stored in the database |

A digest is the fixed-size fingerprint a hash function produces. SHA-256 always produces 64 hex characters, whatever the input length.

## Hashing is one way, on purpose

\`\`\`go
sum := sha256.Sum256([]byte(rawKey))
stored := hex.EncodeToString(sum[:])
\`\`\`

You can hash a presented key and compare fingerprints. You cannot recover the key from a fingerprint. A leaked table gives an attacker nothing usable.

The fixed test key here is \`abc\`. Its hash is a published test vector, so you can check the output by eye. Real keys are long and random, and production hashing also mixes in the server pepper from lesson 2.

## The compare must not stop early

A normal string compare stops at the first different byte. That timing gap can leak how much of a guess was right. \`subtle.ConstantTimeCompare\` checks every byte before it answers. Timing attacks are slow, repeated guessing attacks. This compare removes the signal they need.

> **Gotcha:** a correct hash compared with \`==\` is still a timing leak. The hash protects the stored value. The constant time compare protects each check.

## The prefix is for humans, not for auth

The first 8 characters identify a key in a list, like the last digits of a card. Auth never trusts the prefix alone. Auth always hashes the whole presented key and compares the full digest.

Fix this rule: store the hash only, show the prefix, and compare digests in constant time on every request.`,
    exercise: `Hash a fixed key, store only the hash, and verify good and bad keys.

1. Use the fixed raw key \`abc\`. Compute its SHA-256 digest and print the hex form.
2. Print the key prefix: the first 8 characters, or the whole key when it is shorter.
3. Store the hash in a variable. Verify the raw key by hashing it again and comparing with \`subtle.ConstantTimeCompare\`.
4. Verify \`wrong\` the same way. Print both verdicts.

\`\`\`
Expected output:
key_prefix=abc
hash=ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
stored=hash only
verify good=ok
verify bad=fail
\`\`\``,
    hints: [
      "Hash with `sha256.Sum256([]byte(rawKey))`, then `hex.EncodeToString(sum[:])` for the printable form.",
      "Guard the prefix: take `rawKey[:8]` only when the key is at least 8 bytes long.",
      "Compare the two hex strings with `subtle.ConstantTimeCompare`. It returns 1 for equal, 0 otherwise.",
    ],
    keyTakeaway: "Store only the SHA-256 hash of an API key, show a short prefix for humans, and verify with a constant time compare.",
    starterCode: `package main

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
)

func hashKey(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func main() {
	rawKey := "abc"
	// TODO: print the prefix, the hash, and both verify verdicts.
	fmt.Println("hash", hashKey(rawKey))
}
`,
    solutionCode: `package main

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"fmt"
)

func hashKey(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func prefix(raw string) string {
	if len(raw) > 8 {
		return raw[:8]
	}
	return raw
}

func main() {
	rawKey := "abc"
	stored := hashKey(rawKey)
	fmt.Printf("key_prefix=%s\\n", prefix(rawKey))
	fmt.Printf("hash=%s\\n", stored)
	fmt.Println("stored=hash only")
	good := subtle.ConstantTimeCompare([]byte(hashKey(rawKey)), []byte(stored)) == 1
	fmt.Printf("verify good=%s\\n", verdict(good))
	bad := subtle.ConstantTimeCompare([]byte(hashKey("wrong")), []byte(stored)) == 1
	fmt.Printf("verify bad=%s\\n", verdict(bad))
}

func verdict(ok bool) string {
	if ok {
		return "ok"
	}
	return "fail"
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the known SHA-256 digest of the test key",
        type: "stdout_contains",
        expected: "ba7816bf8f01cfea",
      },
      {
        id: "t2",
        description: "Verifies the good key in constant time",
        type: "stdout_contains",
        expected: "verify good=ok",
      },
    ],
  },
  {
    id: "37-10",
    moduleId: "37-build-a-billing-rest-api",
    title: "Authentication Middleware",
    slug: "authentication-middleware",
    explanationMarkdown: `# Authentication Middleware

One handler checks the API key. The next handler forgets. The third checks it after writing part of the response. Now auth means a different thing on every route, and one route is open.

Put the check in one place that wraps every handler. That wrapper is middleware. Middleware is a function that takes a handler, does work before or after it, and returns a handler.

| Case | Result |
| :--- | :--- |
| no \`X-API-Key\` header | 401 |
| wrong key | 401 |
| good key | handler runs |

401 means unauthenticated: the server cannot tell who is calling. The failure body stays plain here, \`unauthorized\`. Lesson 12 gives every failure one JSON shape.

## The wrapper runs before the handler

\`\`\`go
type handlerFunc func(w http.ResponseWriter, r *http.Request)
\`\`\`

The auth wrapper receives the next handler. It hashes the presented key, the same way lesson 9 stored it. Then it compares digests in constant time.

A match calls \`next(w, r)\`. A miss writes 401 and returns. The inner handler never runs, so a failed check cannot leak a partial response.

> **Why it matters:** auth before the handler means no handler code path can be reached without a key. One wrapper protects every route added later, with no per-handler discipline to remember.

## Tests pass requests through the wrapper

\`httptest.NewRequest\` builds a request object. \`httptest.NewRecorder\` collects the response. You call the wrapped handler directly. No port opens, and each case is one function call.

The inner handler in this lesson writes one fixed body, so the test isolates auth. Nothing else can mask a pass or a fail. Real handlers add bodies and statuses of their own, but the wrapper contract stays identical: bad key, 401, handler never runs. Test the wrapper alone first, then test real routes through it, so an auth failure is never confused with a handler bug.

Fix this rule: check the key in middleware, fail with 401 before the handler runs, and keep the stored value a hash from lesson 9.`,
    exercise: `Wrap a handler with auth middleware and run three cases through httptest.

1. Define \`handlerFunc\` and an inner handler that writes \`{"status":"ok"}\`.
2. The wrapper hashes the \`X-API-Key\` header and compares it to the stored hash of \`abc\`. On a miss it writes 401 with body \`unauthorized\` and returns.
3. Send three requests: no header, key \`wrong\`, key \`abc\`.
4. Print \`<label> <status> <body>\` for each case.

\`\`\`
Expected output:
missing 401 unauthorized
bad 401 unauthorized
good 200 {"status":"ok"}
\`\`\``,
    hints: [
      "Hash the header value with the lesson 9 helper. Compare hex strings with `subtle.ConstantTimeCompare`.",
      "On failure write the status first, then the body, then return. Never call next on failure.",
      "Build each request with `httptest.NewRequest`, set `X-API-Key` when the case has one, and call the wrapped handler.",
    ],
    keyTakeaway: "Check the hashed API key in middleware before the handler, and answer 401 without calling the next handler on any miss.",
    starterCode: `package main

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

type handlerFunc func(w http.ResponseWriter, r *http.Request)

func hashKey(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func auth(storedHash string, next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		got := hashKey(r.Header.Get("X-API-Key"))
		_ = subtle.ConstantTimeCompare([]byte(got), []byte(storedHash))
		// TODO: on a miss, write 401 unauthorized and return.
		next(w, r)
	}
}

func main() {
	inner := func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, "{\\"status\\":\\"ok\\"}")
	}
	wrapped := auth(hashKey("abc"), inner)
	run := func(label, key string) {
		req := httptest.NewRequest(http.MethodGet, "/customers", nil)
		if key != "" {
			req.Header.Set("X-API-Key", key)
		}
		rec := httptest.NewRecorder()
		wrapped(rec, req)
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}
	run("missing", "")
	run("bad", "wrong")
	run("good", "abc")
}
`,
    solutionCode: `package main

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

type handlerFunc func(w http.ResponseWriter, r *http.Request)

func hashKey(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func auth(storedHash string, next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		got := hashKey(r.Header.Get("X-API-Key"))
		if subtle.ConstantTimeCompare([]byte(got), []byte(storedHash)) != 1 {
			w.WriteHeader(http.StatusUnauthorized)
			fmt.Fprint(w, "unauthorized\\n")
			return
		}
		next(w, r)
	}
}

func main() {
	inner := func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, "{\\"status\\":\\"ok\\"}")
	}
	wrapped := auth(hashKey("abc"), inner)
	run := func(label, key string) {
		req := httptest.NewRequest(http.MethodGet, "/customers", nil)
		if key != "" {
			req.Header.Set("X-API-Key", key)
		}
		rec := httptest.NewRecorder()
		wrapped(rec, req)
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}
	run("missing", "")
	run("bad", "wrong")
	run("good", "abc")
}
`,
    tests: [
      {
        id: "t1",
        description: "Rejects a request with no API key",
        type: "stdout_contains",
        expected: "missing 401 unauthorized",
      },
      {
        id: "t2",
        description: "Lets a good key reach the handler",
        type: "stdout_contains",
        expected: "good 200 {\"status\":\"ok\"}",
      },
    ],
  },
  {
    id: "37-11",
    moduleId: "37-build-a-billing-rest-api",
    title: "Request IDs and Middleware Order",
    slug: "request-ids-and-middleware-order",
    explanationMarkdown: `# Request IDs and Middleware Order

A client reports a failed request. Your logs show the handler failing, but three other requests failed at the same second. Nothing ties the client's request to your log lines.

Give every request an id first. Then let each later layer log that same id. One request id ties the whole journey together.

| Layer | Job |
| :--- | :--- |
| request id | accept or create the request id |
| logging | record the path and outcome |
| auth | reject bad keys |
| handler | do the work |

Middleware wraps like an onion. The outer layer runs first on the way in. It runs last on the way out, after the inner layer returns.

## The outermost layer runs first

In this lesson the order is request id, then logging, then auth, then the handler. The request id layer is outermost, so every later line can carry the id.

Composition reads inside out. You wrap the handler with auth, wrap that with logging, then wrap the result with the request id layer.

> **Gotcha:** any layer placed inside auth never sees unauthenticated requests. If logging sits inside auth, every rejected request vanishes from the log. Order decides what each layer can observe.

## Honor the client's id, else make one

If the request carries \`X-Request-ID\`, keep it. The client can then quote the exact id from your logs. If the header is missing, make one from a counter: \`req_1\`, \`req_2\`, and so on.

A counter is a plain incrementing integer. It is deterministic in tests and unique within one process run.

## Exits unwind in reverse

Each layer prints an enter line, calls the next layer, then prints an exit line. The output shows the onion opening and closing. A failure in auth still unwinds through logging and the request id layer.

Fix this rule: request id outermost, logging next, auth inside logging, handler innermost, so failures are logged and every layer shares the id.`,
    exercise: `Chain request id, logging, and auth middleware around a handler and trace two requests.

1. Define a middleware type that wraps one \`handlerFunc\` in another.
2. The request id layer uses the \`X-Request-ID\` header when present, else a counter starting at \`req_1\`. Print enter and exit lines.
3. The logging layer prints enter and exit lines with the path. The auth layer checks key \`good-key\` and prints enter and exit lines.
4. Run one request with no id header and one with \`req_fixed\`, both to \`/customers\` with the good key.

\`\`\`
Expected output:
enter requestID id=req_1
enter logging path=/customers
enter auth
handler status=200
exit auth
exit logging
exit requestID
enter requestID id=req_fixed
enter logging path=/customers
enter auth
handler status=200
exit auth
exit logging
exit requestID
\`\`\``,
    hints: [
      "Hold the counter in a small struct so the generated ids increase across requests.",
      "Each wrapper prints its enter line, calls next, then prints its exit line. The reverse order comes free.",
      "Compose inside out: auth wraps the handler, logging wraps auth, request id wraps logging.",
    ],
    keyTakeaway: "Put the request id layer outermost and logging before auth, so every layer shares the id and failures still get logged.",
    starterCode: `package main

import (
	"crypto/subtle"
	"fmt"
	"net/http"
	"net/http/httptest"
)

type handlerFunc func(w http.ResponseWriter, r *http.Request)
type middleware func(next handlerFunc) handlerFunc

type server struct {
	nextID int
}

func (s *server) requestID(next handlerFunc) handlerFunc {
	// TODO: use X-Request-ID or make req_N from the counter.
	return next
}

func logging(next handlerFunc) handlerFunc {
	return next
}

func auth(key string, next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if subtle.ConstantTimeCompare([]byte(r.Header.Get("X-API-Key")), []byte(key)) != 1 {
			w.WriteHeader(http.StatusUnauthorized)
			fmt.Fprint(w, "unauthorized\\n")
			return
		}
		next(w, r)
	}
}

func main() {
	s := &server{}
	handler := func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("handler status=200")
		fmt.Fprint(w, "ok")
	}
	wrapped := s.requestID(logging(auth("good-key", handler)))
	req := httptest.NewRequest(http.MethodGet, "/customers", nil)
	req.Header.Set("X-API-Key", "good-key")
	_ = req
	// TODO: send this request with no id header, then one with req_fixed.
	_ = wrapped
	fmt.Println("TODO middleware order")
}
`,
    solutionCode: `package main

import (
	"crypto/subtle"
	"fmt"
	"net/http"
	"net/http/httptest"
)

type handlerFunc func(w http.ResponseWriter, r *http.Request)
type middleware func(next handlerFunc) handlerFunc

type server struct {
	nextID int
}

func (s *server) requestID(next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := r.Header.Get("X-Request-ID")
		if id == "" {
			s.nextID++
			id = fmt.Sprintf("req_%d", s.nextID)
		}
		fmt.Printf("enter requestID id=%s\\n", id)
		next(w, r)
		fmt.Println("exit requestID")
	}
}

func logging(next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		fmt.Printf("enter logging path=%s\\n", r.URL.Path)
		next(w, r)
		fmt.Println("exit logging")
	}
}

func auth(key string, next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("enter auth")
		if subtle.ConstantTimeCompare([]byte(r.Header.Get("X-API-Key")), []byte(key)) != 1 {
			w.WriteHeader(http.StatusUnauthorized)
			fmt.Fprint(w, "unauthorized\\n")
			fmt.Println("exit auth")
			return
		}
		next(w, r)
		fmt.Println("exit auth")
	}
}

func main() {
	s := &server{}
	handler := func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("handler status=200")
		fmt.Fprint(w, "ok")
	}
	wrapped := s.requestID(logging(auth("good-key", handler)))
	run := func(reqID string) {
		req := httptest.NewRequest(http.MethodGet, "/customers", nil)
		req.Header.Set("X-API-Key", "good-key")
		if reqID != "" {
			req.Header.Set("X-Request-ID", reqID)
		}
		rec := httptest.NewRecorder()
		wrapped(rec, req)
	}
	run("")
	run("req_fixed")
}
`,
    tests: [
      {
        id: "t1",
        description: "Generates the first request id from the counter",
        type: "stdout_contains",
        expected: "enter requestID id=req_1",
      },
      {
        id: "t2",
        description: "Enters auth inside logging on the way in",
        type: "stdout_contains",
        expected: "enter auth",
      },
    ],
  },
  {
    id: "37-12",
    moduleId: "37-build-a-billing-rest-api",
    title: "Standard Error Responses: One Shape for Every Failure",
    slug: "standard-error-responses-one-shape-for-every-failure",
    explanationMarkdown: `# Standard Error Responses: One Shape for Every Failure

One endpoint answers failures with plain text. Another sends JSON with a \`message\` field. A third sends only a status code. Your client now needs three error parsers, and it still misses cases.

Send every failure in one envelope. An envelope is a wrapper object with fixed fields. Clients parse one shape for all failures, forever.

| Status | Code | When |
| :--- | :--- | :--- |
| 400 | \`bad_request\` | the request itself is wrong |
| 401 | \`unauthorized\` | the key is missing or bad |
| 404 | \`not_found\` | the id does not exist |
| 500 | \`internal_error\` | the server failed |

\`\`\`json
{"error":{"code":"not_found","details":"cus_9","message":"customer not found"}}
\`\`\`

Three fields sit inside \`error\`: a stable \`code\`, a human \`message\`, and client-safe \`details\`.

## The status code is the branch point

Clients branch on the status first: retry a 500, fix a 400, ask the user about a 404. The code refines the branch inside that class. Message text is for humans, so clients never parse it.

A wrong status is a real bug. A 404 sent as 400 makes clients show "fix your request" for a missing resource.

## One writer makes one shape

\`writeJSON\` would marshal any value. \`writeError\` builds the envelope map every time. Because Go marshals map keys in sorted order, the output field order is fixed: \`code\`, \`details\`, \`message\`.

> **Why it matters:** metrics and alerts key off the code. One writer means one place sets codes, so a new endpoint cannot invent a fifth shape by accident.

## Details stay client-safe

A 500 message stays generic: \`internal error\`. The SQL error and the stack stay in server logs. The \`details\` field carries only what the caller may safely see, like the id they asked for.

Fix this rule: one envelope, one writer, status for the class, code for the kind, and internals never in the body.`,
    exercise: `Write four failures through one \`writeError\` helper and print each response.

1. The helper takes status, code, message, and details. It marshals \`{"error":{...}}\` and writes the status.
2. Send a 400 \`bad_request\`, a 401 \`unauthorized\`, a 404 \`not_found\`, and a 500 \`internal_error\` through recorders.
3. Print \`<label> <status> <body>\` per case, with the details from the table in the lesson.

\`\`\`
Expected output:
bad input 400 {"error":{"code":"bad_request","details":"email is required","message":"validation failed"}}
unauthorized 401 {"error":{"code":"unauthorized","details":"missing api key","message":"unauthorized"}}
not found 404 {"error":{"code":"not_found","details":"cus_9","message":"customer not found"}}
server error 500 {"error":{"code":"internal_error","details":"database unavailable","message":"internal error"}}
\`\`\``,
    hints: [
      "Build a nested `map[string]any`. Go marshals map keys sorted, so the field order is stable.",
      "Set the header, call `WriteHeader(status)`, then write the marshalled bytes.",
      "Use fixed details per case. The 500 details stay generic on purpose.",
    ],
    keyTakeaway: "Every failure uses one envelope with a code, a message, and safe details, written by one helper with the right status.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	// TODO: marshal the envelope and write it with the status.
	w.WriteHeader(status)
}

func main() {
	cases := []struct {
		label                         string
		status                        int
		code, message, details string
	}{
		{"bad input", http.StatusBadRequest, "bad_request", "validation failed", "email is required"},
	}
	for _, tc := range cases {
		rec := httptest.NewRecorder()
		writeError(rec, tc.status, tc.code, tc.message, tc.details)
		fmt.Printf("%s %d %s\\n", tc.label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	body := map[string]any{
		"error": map[string]any{
			"code":    code,
			"details": details,
			"message": message,
		},
	}
	data, err := json.Marshal(body)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(data)
}

func main() {
	cases := []struct {
		label                         string
		status                        int
		code, message, details string
	}{
		{"bad input", http.StatusBadRequest, "bad_request", "validation failed", "email is required"},
		{"unauthorized", http.StatusUnauthorized, "unauthorized", "unauthorized", "missing api key"},
		{"not found", http.StatusNotFound, "not_found", "customer not found", "cus_9"},
		{"server error", http.StatusInternalServerError, "internal_error", "internal error", "database unavailable"},
	}
	for _, tc := range cases {
		rec := httptest.NewRecorder()
		writeError(rec, tc.status, tc.code, tc.message, tc.details)
		fmt.Printf("%s %d %s\\n", tc.label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Wraps a 400 in the standard envelope",
        type: "stdout_contains",
        expected: "400 {\"error\":{\"code\":\"bad_request\"",
      },
      {
        id: "t2",
        description: "Wraps a 500 in the same envelope shape",
        type: "stdout_contains",
        expected: "500 {\"error\":{\"code\":\"internal_error\"",
      },
    ],
  },
  {
    id: "37-13",
    moduleId: "37-build-a-billing-rest-api",
    title: "Validating Input Before Anything Else",
    slug: "validating-input-before-anything-else",
    explanationMarkdown: `# Validating Input Before Anything Else

A client sends a signup with no email and no name. Your code rejects the email. The client fixes only the email, resubmits, and now learns the name is missing. Four round trips later, the signup works.

Validate everything before any service or store code runs. Collect all field errors in one pass. The client fixes every problem in one round trip.

| Field | Rule |
| :--- | :--- |
| \`Email\` | required, must contain \`@\` |
| \`Name\` | required, not blank |

Blank means empty after trimming spaces. \`strings.TrimSpace\` removes spaces at both ends, then you compare to \`""\`.

## Collect errors, do not bail early

An early return loses every error after the first. Append each problem to a slice instead, then check the slice length at the end.

\`\`\`go
errs := []string{}
if strings.TrimSpace(in.Email) == "" {
	errs = append(errs, "email is required")
}
\`\`\`

The slice starts empty but non-nil. An empty slice marshals to \`[]\`. A nil slice marshals to \`null\`, which breaks clients expecting a list.

## One error per field

Each field reports its first problem only. An empty email is "required", not also "must contain @". Branch with \`else if\` so one field never argues with itself.

> **Why it matters:** a caller reading two errors for one field cannot tell which fix matters. One error per field makes the fix list exact.

## Validation checks shape, not existence

Duplicate emails and unknown ids are not validation failures. Those need the store, so they belong to the service and return 409 or 404 later. Validation only asks: is this input well formed?

Order the errors by field, email before name, on every run. Clients can map the list straight onto a form, top field first. A list that changes order between runs forces clients to sort defensively for no gain. Stable order is part of the validation contract, even though no single rule mentions it.

Fix this rule: validate first, collect every field error, one per field, and touch no store until the list is empty.`,
    exercise: `Validate create-customer input and print the collected errors as JSON.

1. Define an input struct with \`Email\` and \`Name\`.
2. Collect errors: email required or missing \`@\`, name required. One error per field, email before name.
3. Print three cases as \`case <label>: {"errors":[...]}\`: empty input, email \`ana\` with a name, and a good input.
4. Print \`verdict=ok\` when the good case has no errors.

\`\`\`
Expected output:
case empty: {"errors":["email is required","name is required"]}
case bad email: {"errors":["email must contain @"]}
case good: {"errors":[]}
verdict=ok
\`\`\``,
    hints: [
      "Start with `errs := []string{}` so the good case marshals to `[]`, not `null`.",
      "Use `else if` between the required check and the contains check for the email.",
      "Marshal `map[string]any{\"errors\": errs}`. The one key keeps the output shape fixed.",
    ],
    keyTakeaway: "Validate before anything else, collect one error per field in a single pass, and let the client fix everything in one round trip.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type createCustomerInput struct {
	Email string
	Name  string
}

func validate(in createCustomerInput) []string {
	errs := []string{}
	_ = strings.TrimSpace(in.Email)
	// TODO: check email required, then email contains @.
	// TODO: check name required.
	return errs
}

func show(label string, in createCustomerInput) {
	data, _ := json.Marshal(map[string]any{"errors": validate(in)})
	fmt.Printf("case %s: %s\\n", label, data)
}

func main() {
	show("empty", createCustomerInput{})
	show("bad email", createCustomerInput{Email: "ana", Name: "Ana"})
	show("good", createCustomerInput{Email: "ana@example.com", Name: "Ana"})
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type createCustomerInput struct {
	Email string
	Name  string
}

func validate(in createCustomerInput) []string {
	errs := []string{}
	email := strings.TrimSpace(in.Email)
	if email == "" {
		errs = append(errs, "email is required")
	} else if !strings.Contains(email, "@") {
		errs = append(errs, "email must contain @")
	}
	if strings.TrimSpace(in.Name) == "" {
		errs = append(errs, "name is required")
	}
	return errs
}

func show(label string, in createCustomerInput) {
	errs := validate(in)
	data, _ := json.Marshal(map[string]any{"errors": errs})
	fmt.Printf("case %s: %s\\n", label, data)
	if label == "good" && len(errs) == 0 {
		fmt.Println("verdict=ok")
	}
}

func main() {
	show("empty", createCustomerInput{})
	show("bad email", createCustomerInput{Email: "ana", Name: "Ana"})
	show("good", createCustomerInput{Email: "ana@example.com", Name: "Ana"})
}
`,
    tests: [
      {
        id: "t1",
        description: "Collects both field errors in one pass",
        type: "stdout_contains",
        expected: "{\"errors\":[\"email is required\",\"name is required\"]}",
      },
      {
        id: "t2",
        description: "Passes good input with an empty error list",
        type: "stdout_contains",
        expected: "verdict=ok",
      },
    ],
  },
  {
    id: "37-14",
    moduleId: "37-build-a-billing-rest-api",
    title: "The Customer Endpoints: Create and Get",
    slug: "the-customer-endpoints-create-and-get",
    explanationMarkdown: `# The Customer Endpoints: Create and Get

Docs say \`POST /customers\` creates a customer. The handler in front of you writes straight to a map, checks nothing, and returns 200 with no id. Clients cannot tell success from a partial write.

Build the two endpoints properly, through handler, service, and the memory store. Each layer keeps its own job from lesson 1.

| Route | Success | Failure |
| :--- | :--- | :--- |
| \`POST /customers\` | 201 with the customer | 400 bad input, 409 duplicate email |
| \`GET /customers/{id}\` | 200 with the customer | 404 unknown id |

## The handler translates, the service decides

The handler decodes JSON, runs the lesson 13 validation shape, and calls the service. The service assigns the next id, \`cus_1\`, \`cus_2\`, and asks the store to save. The store alone decides duplicate versus saved.

Field names match JSON keys here: \`email\` lands in \`Email\` with no struct tags, because Go matching ignores case.

## A duplicate is a conflict, not a bad request

\`\`\`json
{"error":{"code":"conflict","details":"ana@example.com","message":"email already exists"}}
\`\`\`

400 means the request text is wrong. 409 means the request is well formed but clashes with stored data. The same request fails until the email changes, so the client must change the data, not the format.

> **Why it matters:** clients retry 500s, fix 400s, and show 409s to the user. Sending the right one of the three is the difference between a self-healing client and a support ticket.

## Get parses the id from the path

\`GET /customers/cus_1\` registers under the \`/customers/\` prefix. The handler trims the prefix to get the id, asks the store, and maps \`ErrNotFound\` to the standard 404 envelope.

Fixed ids come from a counter in the service, so test output never changes between runs.

Fix this rule: handler translates HTTP, service applies rules and ids, store saves and judges duplicates, and every failure uses the lesson 12 envelope.`,
    exercise: `Run create, duplicate create, get, and missing get through httptest.

1. Decode \`email\` and \`name\` for \`POST /customers\`. Validate the email is non-empty. Let the service assign ids from a counter.
2. Save through the memory \`Store\`. Map \`ErrDuplicate\` to a 409 envelope with code \`conflict\`.
3. For \`GET /customers/{id}\`, trim the prefix to read the id. Map \`ErrNotFound\` to a 404 envelope.
4. Print \`<label> <status> <body>\` for create, duplicate, get, and missing get.

\`\`\`
Expected output:
create 201 {"email":"ana@example.com","id":"cus_1","name":"Ana"}
dup 409 {"error":{"code":"conflict","details":"ana@example.com","message":"email already exists"}}
get 200 {"email":"ana@example.com","id":"cus_1","name":"Ana"}
missing 404 {"error":{"code":"not_found","details":"cus_9","message":"customer not found"}}
\`\`\``,
    hints: [
      "JSON keys `email` and `name` match the struct fields `Email` and `Name` with no tags needed.",
      "Map responses from a `map[string]any`. Sorted keys give email, id, name every time.",
      "Check the store error with `errors.Is(err, ErrDuplicate)` for 409 and `ErrNotFound` for 404.",
    ],
    keyTakeaway: "Create returns 201, a duplicate email returns 409, and a missing customer returns 404, all through handler, service, and store.",
    starterCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
)

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type Store interface {
	CreateCustomer(c Customer) error
	GetCustomer(id string) (Customer, error)
	CreateSubscription(s Subscription) error
	GetSubscription(id string) (Subscription, error)
	AddUsage(e UsageEvent) error
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
	subs      map[string]Subscription
	usage     []UsageEvent
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}, subs: map[string]Subscription{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.customers[c.ID]; exists {
		return ErrDuplicate
	}
	if _, exists := s.byEmail[c.Email]; exists {
		return ErrDuplicate
	}
	s.customers[c.ID] = c
	s.byEmail[c.Email] = c.ID
	return nil
}

func (s *MemoryStore) GetCustomer(id string) (Customer, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	c, ok := s.customers[id]
	if !ok {
		return Customer{}, ErrNotFound
	}
	return c, nil
}

func (s *MemoryStore) CreateSubscription(sub Subscription) error { return nil }
func (s *MemoryStore) GetSubscription(id string) (Subscription, error) {
	return Subscription{}, ErrNotFound
}
func (s *MemoryStore) AddUsage(e UsageEvent) error { return nil }

var _ Store = (*MemoryStore)(nil)

type createRequest struct {
	Email string
	Name  string
}

type api struct {
	store Store
	next  int
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	data, _ := json.Marshal(v)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(data)
}

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	writeJSON(w, status, map[string]any{"error": map[string]any{"code": code, "details": details, "message": message}})
}

func (a *api) createCustomerSvc(email, name string) (Customer, error) {
	a.next++
	c := Customer{ID: fmt.Sprintf("cus_%d", a.next), Email: email, Name: name}
	err := a.store.CreateCustomer(c)
	return c, err
}

func (a *api) createCustomer(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "bad_request", "validation failed", "invalid json")
		return
	}
	c, _ := a.createCustomerSvc(req.Email, req.Name)
	// TODO: validate the email, then map ErrDuplicate to the 409 envelope.
	writeJSON(w, http.StatusCreated, map[string]any{"email": c.Email, "id": c.ID, "name": c.Name})
}

func (a *api) getCustomer(w http.ResponseWriter, r *http.Request) {
	// TODO: trim the /customers/ prefix, get the id, map ErrNotFound to 404.
	writeError(w, http.StatusNotFound, "not_found", "customer not found", "unknown")
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/customers", a.createCustomer)
	mux.HandleFunc("/customers/", a.getCustomer)

	post := func(body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodPost, "/customers", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		return rec
	}
	get := func(path string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, path, nil)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		return rec
	}
	show := func(label string, rec *httptest.ResponseRecorder) {
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}

	show("create", post("{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}"))
	show("dup", post("{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}"))
	show("get", get("/customers/cus_1"))
	show("missing", get("/customers/cus_9"))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
)

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type Store interface {
	CreateCustomer(c Customer) error
	GetCustomer(id string) (Customer, error)
	CreateSubscription(s Subscription) error
	GetSubscription(id string) (Subscription, error)
	AddUsage(e UsageEvent) error
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
	subs      map[string]Subscription
	usage     []UsageEvent
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}, subs: map[string]Subscription{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.customers[c.ID]; exists {
		return ErrDuplicate
	}
	if _, exists := s.byEmail[c.Email]; exists {
		return ErrDuplicate
	}
	s.customers[c.ID] = c
	s.byEmail[c.Email] = c.ID
	return nil
}

func (s *MemoryStore) GetCustomer(id string) (Customer, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	c, ok := s.customers[id]
	if !ok {
		return Customer{}, ErrNotFound
	}
	return c, nil
}

func (s *MemoryStore) CreateSubscription(sub Subscription) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.subs[sub.ID]; exists {
		return ErrDuplicate
	}
	if _, ok := s.customers[sub.CustomerID]; !ok {
		return ErrNotFound
	}
	s.subs[sub.ID] = sub
	return nil
}

func (s *MemoryStore) GetSubscription(id string) (Subscription, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	sub, ok := s.subs[id]
	if !ok {
		return Subscription{}, ErrNotFound
	}
	return sub, nil
}

func (s *MemoryStore) AddUsage(e UsageEvent) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.customers[e.CustomerID]; !ok {
		return ErrNotFound
	}
	s.usage = append(s.usage, e)
	return nil
}

var _ Store = (*MemoryStore)(nil)

type createRequest struct {
	Email string
	Name  string
}

type api struct {
	store Store
	next  int
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	data, _ := json.Marshal(v)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(data)
}

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	writeJSON(w, status, map[string]any{"error": map[string]any{"code": code, "details": details, "message": message}})
}

func (a *api) createCustomerSvc(email, name string) (Customer, error) {
	a.next++
	c := Customer{ID: fmt.Sprintf("cus_%d", a.next), Email: email, Name: name}
	err := a.store.CreateCustomer(c)
	return c, err
}

func (a *api) createCustomer(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "bad_request", "validation failed", "invalid json")
		return
	}
	if strings.TrimSpace(req.Email) == "" {
		writeError(w, http.StatusBadRequest, "bad_request", "validation failed", "email is required")
		return
	}
	c, err := a.createCustomerSvc(req.Email, req.Name)
	if errors.Is(err, ErrDuplicate) {
		writeError(w, http.StatusConflict, "conflict", "email already exists", req.Email)
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "internal_error", "internal error", "database unavailable")
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"email": c.Email, "id": c.ID, "name": c.Name})
}

func (a *api) getCustomer(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimPrefix(r.URL.Path, "/customers/")
	c, err := a.store.GetCustomer(id)
	if errors.Is(err, ErrNotFound) {
		writeError(w, http.StatusNotFound, "not_found", "customer not found", id)
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "internal_error", "internal error", "database unavailable")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"email": c.Email, "id": c.ID, "name": c.Name})
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/customers", a.createCustomer)
	mux.HandleFunc("/customers/", a.getCustomer)

	post := func(body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodPost, "/customers", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		return rec
	}
	get := func(path string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, path, nil)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		return rec
	}
	show := func(label string, rec *httptest.ResponseRecorder) {
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}

	show("create", post("{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}"))
	show("dup", post("{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}"))
	show("get", get("/customers/cus_1"))
	show("missing", get("/customers/cus_9"))
}
`,
    tests: [
      {
        id: "t1",
        description: "Creates the customer with a counter id",
        type: "stdout_contains",
        expected: "create 201 {\"email\":\"ana@example.com\",\"id\":\"cus_1\",\"name\":\"Ana\"}",
      },
      {
        id: "t2",
        description: "Rejects the duplicate email as a conflict",
        type: "stdout_contains",
        expected: "dup 409 {\"error\":{\"code\":\"conflict\"",
      },
    ],
  },
  {
    id: "37-15",
    moduleId: "37-build-a-billing-rest-api",
    title: "Plans and Prices: Versioned, Never Edited",
    slug: "plans-and-prices-versioned-never-edited",
    explanationMarkdown: `# Plans and Prices: Versioned, Never Edited

Marketing raises the basic price from 999 to 1299 cents. Someone edits the one plan row. Every existing subscription now charges the new price at the next invoice, including customers who agreed to 999.

A plan price is a promise made at signup time. Promises do not change when a row is edited.

| Version | Plan id | Price |
| :--- | :--- | :--- |
| 1 | \`plan_basic_v1\` | 999 cents |
| 2 | \`plan_basic_v2\` | 1299 cents |

A version is a numbered copy. Version 2 is a new row beside version 1, never a rewrite of it. The \`(name, version)\` unique rule from lesson 4 keeps the numbers honest.

## The subscription pins its price

\`\`\`go
sub := Subscription{ID: "sub_1", CustomerID: "cus_1", PlanID: p.ID, PriceCents: p.PriceCents, Status: "active"}
\`\`\`

Starting a subscription copies the plan price into the subscription. From then on, the subscription carries its own price. A later plan version cannot reach it.

New subscriptions copy the current version. Old subscriptions keep the version they started on. Both facts print side by side in the exercise output.

> **Gotcha:** reading the price through the plan at invoice time feels simpler. It is also how a price edit quietly re-prices ten thousand customers. Copy at start, then charge the copy.

## Changing price means a new version

A price change enters the catalog as the next version number. The service then decides, per customer, who moves and who stays. Lesson 23 handles a mid-period switch with proration.

Catalog screens should list versions newest first and mark the current one plainly. The mark tells operators which row a new subscription will pin. Old versions stay visible, because live subscriptions still point at them and still charge by them. Hiding an old version makes its pinned customers look like data errors during an audit.

Fix this rule: plan rows are versioned and frozen, subscriptions pin the price they started on, and a price rise is a new row plus an explicit move.`,
    exercise: `Create plan version 1, pin it on a subscription, create version 2, and show who kept which price.

1. Define \`Plan\` and \`Subscription\` with a \`PriceCents\` field on both.
2. Create \`plan_basic_v1\` at 999 cents. Start \`sub_1\` for \`cus_1\` on it, copying the price.
3. Create \`plan_basic_v2\` at 1299 cents. Print \`sub_1\` again, unchanged.
4. Start \`sub_2\` on version 2. Print all five lines.

\`\`\`
Expected output:
plan plan_basic_v1 price=999c
subscription sub_1 plan=plan_basic_v1 price=999c
plan plan_basic_v2 price=1299c
subscription sub_1 plan=plan_basic_v1 price=999c
subscription sub_2 plan=plan_basic_v2 price=1299c
\`\`\``,
    hints: [
      "Copy the price when the subscription starts: `PriceCents: p.PriceCents`.",
      "Version 2 is a second Plan value with its own id. Leave version 1 untouched.",
      "Print the subscription from its own fields, so the pin shows itself.",
    ],
    keyTakeaway: "Plans are versioned rows that never change, and each subscription pins the price it started on.",
    starterCode: `package main

import "fmt"

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

func startSub(id, customerID string, p Plan) Subscription {
	// TODO: copy the plan id and price into the subscription.
	return Subscription{ID: id, CustomerID: customerID, Status: "active"}
}

func main() {
	v1 := Plan{ID: "plan_basic_v1", Name: "basic", PriceCents: 999, Version: 1}
	sub1 := startSub("sub_1", "cus_1", v1)
	fmt.Printf("plan %s price=%dc\\n", v1.ID, v1.PriceCents)
	fmt.Printf("subscription %s plan=%s price=%dc\\n", sub1.ID, sub1.PlanID, sub1.PriceCents)
	// TODO: add version 2 and sub_2.
}
`,
    solutionCode: `package main

import "fmt"

type Plan struct {
	ID         string
	Name       string
	PriceCents int
	Version    int
}

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

func startSub(id, customerID string, p Plan) Subscription {
	return Subscription{ID: id, CustomerID: customerID, PlanID: p.ID, PriceCents: p.PriceCents, Status: "active"}
}

func showPlan(p Plan) {
	fmt.Printf("plan %s price=%dc\\n", p.ID, p.PriceCents)
}

func showSub(s Subscription) {
	fmt.Printf("subscription %s plan=%s price=%dc\\n", s.ID, s.PlanID, s.PriceCents)
}

func main() {
	v1 := Plan{ID: "plan_basic_v1", Name: "basic", PriceCents: 999, Version: 1}
	showPlan(v1)
	sub1 := startSub("sub_1", "cus_1", v1)
	showSub(sub1)
	v2 := Plan{ID: "plan_basic_v2", Name: "basic", PriceCents: 1299, Version: 2}
	showPlan(v2)
	showSub(sub1)
	sub2 := startSub("sub_2", "cus_2", v2)
	showSub(sub2)
}
`,
    tests: [
      {
        id: "t1",
        description: "Keeps the old subscription on the version 1 price",
        type: "stdout_contains",
        expected: "subscription sub_1 plan=plan_basic_v1 price=999c",
      },
      {
        id: "t2",
        description: "Starts the new subscription on the version 2 price",
        type: "stdout_contains",
        expected: "subscription sub_2 plan=plan_basic_v2 price=1299c",
      },
    ],
  },
  {
    id: "37-16",
    moduleId: "37-build-a-billing-rest-api",
    title: "Subscriptions: Start, Change Plan, Cancel",
    slug: "subscriptions-start-change-plan-cancel",
    explanationMarkdown: `# Subscriptions: Start, Change Plan, Cancel

A canceled subscription gets restarted by a stray admin click. The customer is charged again for a plan they already left. Nobody can say which state transitions the system ever allowed.

Name the states and the allowed moves between them. That pair is a state machine: a fixed set of states plus the legal transitions. Code outside the list is rejected in one place.

| From | To | Allowed |
| :--- | :--- | :--- |
| \`none\` | \`active\` | yes, start |
| \`active\` | \`canceled\` | yes, cancel |
| \`canceled\` | \`active\` | no |
| \`canceled\` | \`canceled\` | no |

\`none\` is the state before a subscription exists, used here to show the first move.

## Illegal moves fail and change nothing

\`\`\`go
var ErrInvalidTransition = errors.New("illegal transition")
\`\`\`

The transition function checks the pair first. A legal pair updates the status. Any other pair returns the unchanged subscription plus \`ErrInvalidTransition\`. The word unchanged matters: a rejected move leaves no half state behind.

> **Why it matters:** billing code that charges by status must trust the status. One guarded transition function is the only writer, so trust is easy to audit.

## Cancel records when, restart makes a new row

Cancelling sets \`EndedAt\` to a fixed date string passed in. In this module times are fixed strings, so output never depends on a clock. The ended date is the fact later periods are checked against.

A customer who returns gets a new subscription id. The old canceled row stays as history. Resurrecting it would erase the gap where no billing should happen.

Print the from state and the to state on every attempt, even the rejected ones. A rejected line in a log answers the question of why nothing changed, without a second lookup. Silent rejections become disputes during incidents, because nobody can prove what was attempted. The trace line ends the argument early.

Fix this rule: one transition function owns every status change, legal pairs move, illegal pairs return an error and change nothing.`,
    exercise: `Run start, cancel, and two illegal transitions through one transition function.

1. Define \`Subscription\` with \`Status\` and \`EndedAt\`. Start from status \`none\` with id \`sub_1\`.
2. Allow \`none\` to \`active\` and \`active\` to \`canceled\`. On cancel, set \`EndedAt\` from the passed date.
3. Reject every other pair with \`ErrInvalidTransition\`, returning the subscription unchanged.
4. Print ok lines for legal moves and rejected lines for illegal ones, cancel date \`2026-01-15\`.

\`\`\`
Expected output:
sub_1 none->active ok
sub_1 active->canceled ok ended_at=2026-01-15
sub_1 canceled->active rejected: illegal transition
sub_1 canceled->canceled rejected: illegal transition
\`\`\``,
    hints: [
      "Check the from and to pair together in one switch. Default returns the error.",
      "Only the cancel branch sets EndedAt. Pass the date in as a fixed string.",
      "Print the from state before calling transition, since a legal move overwrites it.",
    ],
    keyTakeaway: "One transition function owns every status change: legal pairs move forward, illegal pairs fail and change nothing.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrInvalidTransition = errors.New("illegal transition")

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

func transition(sub Subscription, to, at string) (Subscription, error) {
	// TODO: allow none->active and active->canceled (set EndedAt).
	// TODO: reject all other pairs with ErrInvalidTransition.
	return sub, ErrInvalidTransition
}

func main() {
	sub := Subscription{ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "none"}
	from := sub.Status
	next, err := transition(sub, "active", "")
	fmt.Printf("%s %s->active err=%v\\n", sub.ID, from, err)
	_ = next
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrInvalidTransition = errors.New("illegal transition")

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

func transition(sub Subscription, to, at string) (Subscription, error) {
	switch {
	case sub.Status == "none" && to == "active":
		sub.Status = to
		return sub, nil
	case sub.Status == "active" && to == "canceled":
		sub.Status = to
		sub.EndedAt = at
		return sub, nil
	default:
		return sub, ErrInvalidTransition
	}
}

func attempt(sub Subscription, to, at string) Subscription {
	from := sub.Status
	next, err := transition(sub, to, at)
	if err != nil {
		fmt.Printf("%s %s->%s rejected: %v\\n", sub.ID, from, to, err)
		return next
	}
	if to == "canceled" {
		fmt.Printf("%s %s->%s ok ended_at=%s\\n", sub.ID, from, to, next.EndedAt)
	} else {
		fmt.Printf("%s %s->%s ok\\n", sub.ID, from, to)
	}
	return next
}

func main() {
	sub := Subscription{ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "none"}
	sub = attempt(sub, "active", "")
	sub = attempt(sub, "canceled", "2026-01-15")
	sub = attempt(sub, "active", "")
	sub = attempt(sub, "canceled", "2026-01-15")
}
`,
    tests: [
      {
        id: "t1",
        description: "Allows the cancel and records the end date",
        type: "stdout_contains",
        expected: "active->canceled ok ended_at=2026-01-15",
      },
      {
        id: "t2",
        description: "Rejects restarting a canceled subscription",
        type: "stdout_contains",
        expected: "canceled->active rejected: illegal transition",
      },
    ],
  },
  {
    id: "37-17",
    moduleId: "37-build-a-billing-rest-api",
    title: "Usage Events: Record What Was Used",
    slug: "usage-events-record-what-was-used",
    explanationMarkdown: `# Usage Events: Record What Was Used

A customer disputes an invoice: "We never made that many calls." Your database holds only a running counter set to a number. The number has no history, so the dispute ends in a guess.

Record each use as its own immutable fact. That fact is a usage event: who used what, how much, and when. Invoices then sum facts instead of trusting a counter.

| Meter | Meaning |
| :--- | :--- |
| \`api_calls\` | counted API requests |
| \`storage_gb\` | gigabytes stored |

A meter is the name of the measured thing. Each event belongs to one customer and one meter, with a quantity and a time.

\`\`\`go
type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}
\`\`\`

## Events are append-only facts

Append-only means new facts are added, old facts are never edited or deleted. A wrong event gets a correcting event beside it, so the history stays readable. The invoice sum can always be traced back to named rows.

## The time is a fixed string in this module

\`At\` is a string like \`"2026-01-02"\` here, so test output never depends on a clock. The lesson 4 schema stores a real timestamp type in Postgres. ISO date strings sort in time order, which keeps the lesson honest and simple.

> **Why it matters:** when a total is questioned, you list the events behind it. A bare counter cannot answer. A fact list always can.

## Totals are sums, computed on read

No stored running counter means no counter to drift out of sync. Sum the customer's events per meter whenever a total is needed. Sorting the meter names before printing keeps map output in a fixed order.

One more habit matters: never update an event in place. Store code exposes an append method only. If a quantity was wrong, append a correcting event with the delta. The pair sums to the truth, and the audit trail shows both entries side by side.

Fix this rule: record each use as an append-only event with customer, meter, quantity, and time, and compute totals by summing events.`,
    exercise: `Store three usage events and print running totals per meter.

1. Define \`UsageEvent\` with \`CustomerID\`, \`Meter\`, \`Qty\`, and \`At\`.
2. Append events for \`cus_1\`: \`api_calls\` 10 on 2026-01-02, \`api_calls\` 5 on 2026-01-03, \`storage_gb\` 2 on 2026-01-03. Print each stored line as it lands.
3. Sum quantities per meter for the customer. Print meters in sorted order.

\`\`\`
Expected output:
stored cus_1 api_calls qty=10 at=2026-01-02
stored cus_1 api_calls qty=5 at=2026-01-03
stored cus_1 storage_gb qty=2 at=2026-01-03
total cus_1 api_calls=15
total cus_1 storage_gb=2
\`\`\``,
    hints: [
      "Append each event to a slice in the store. Print from the event fields right after the append.",
      "Sum into a `map[string]int` keyed by meter. Reset the map per customer query.",
      "Sort the meter names with `sort.Strings` before printing. Map order is not guaranteed.",
    ],
    keyTakeaway: "Record usage as append-only events, and compute per-meter totals by summing those facts on read.",
    starterCode: `package main

import (
	"fmt"
	"sort"
)

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type eventStore struct {
	events []UsageEvent
}

func (s *eventStore) AddUsage(e UsageEvent) error {
	// TODO: append the event, then print the stored line.
	return nil
}

func (s *eventStore) totals(customerID string) map[string]int {
	// TODO: sum quantities per meter for this customer.
	return map[string]int{}
}

func main() {
	store := &eventStore{}
	events := []UsageEvent{
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 10, At: "2026-01-02"},
	}
	for _, e := range events {
		_ = store.AddUsage(e)
	}
	totals := store.totals("cus_1")
	meters := make([]string, 0, len(totals))
	for m := range totals {
		meters = append(meters, m)
	}
	sort.Strings(meters)
	for _, m := range meters {
		fmt.Printf("total cus_1 %s=%d\\n", m, totals[m])
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
)

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type eventStore struct {
	events []UsageEvent
}

func (s *eventStore) AddUsage(e UsageEvent) error {
	s.events = append(s.events, e)
	fmt.Printf("stored %s %s qty=%d at=%s\\n", e.CustomerID, e.Meter, e.Qty, e.At)
	return nil
}

func (s *eventStore) totals(customerID string) map[string]int {
	out := map[string]int{}
	for _, e := range s.events {
		if e.CustomerID != customerID {
			continue
		}
		out[e.Meter] += e.Qty
	}
	return out
}

func main() {
	store := &eventStore{}
	events := []UsageEvent{
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 10, At: "2026-01-02"},
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 5, At: "2026-01-03"},
		{CustomerID: "cus_1", Meter: "storage_gb", Qty: 2, At: "2026-01-03"},
	}
	for _, e := range events {
		_ = store.AddUsage(e)
	}
	totals := store.totals("cus_1")
	meters := make([]string, 0, len(totals))
	for m := range totals {
		meters = append(meters, m)
	}
	sort.Strings(meters)
	for _, m := range meters {
		fmt.Printf("total cus_1 %s=%d\\n", m, totals[m])
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Stores the third event with its fixed time",
        type: "stdout_contains",
        expected: "stored cus_1 storage_gb qty=2 at=2026-01-03",
      },
      {
        id: "t2",
        description: "Sums the api_calls meter to 15",
        type: "stdout_contains",
        expected: "total cus_1 api_calls=15",
      },
    ],
  },
  {
    id: "37-18",
    moduleId: "37-build-a-billing-rest-api",
    title: "The Handler, Service, Repository Split",
    slug: "the-handler-service-repository-split",
    explanationMarkdown: `# The Handler, Service, Repository Split

A bug report says creates fail sometimes. The handler checks email format, the store checks duplicates, and a log line in the middle looks like a service rule. Nobody can point at the layer that owns the failure.

Split one request across three layers, and trace it. Each layer prints one line. The trace shows exactly where each decision happened.

| Layer | Prints | Owns |
| :--- | :--- | :--- |
| handler | validate input | HTTP in and out |
| service | check rules | billing decisions |
| repository | insert row | storage |

Repository means the store implementation. Here it is the memory store from lesson 6, behind the same \`Store\` interface.

## The handler only translates

The handler decodes the JSON body and prints that the input passed its shape check. It calls the service with plain values: email and name. No status codes, no JSON types travel past this line.

## The service only decides

The service checks the duplicate rule and assigns the next id. It speaks in customers, not in requests. It never sees \`http.Request\` or \`http.ResponseWriter\`, so it can be tested with plain function calls.

> **Rule of thumb:** if a service function names an HTTP type, the split is broken. Move that code up into the handler.

## The repository only stores

The memory repository prints the insert, then saves. It holds no billing rule. Swap it for \`PostgresStore\` from lesson 7 and the two lines above it do not change.

Testing follows the same split. Handler tests use httptest recorders at the edge. Service tests call plain functions with plain values and no HTTP objects at all. Repository tests check storage alone. A failure then points at one layer, because the other layers were never in the room. Keep that habit and layer bugs stop hiding behind each other.

Fix this rule: one request, three layers, each printing its own line, and dependencies pointing handler to service to store, never back.`,
    exercise: `Trace one create request through handler, service, and repository with httptest.

1. The handler decodes the body, prints \`handler: validate input email=<email>\`, and calls the service.
2. The service prints \`service: check duplicate email=<email>\`, assigns \`cus_1\`, and calls the repository.
3. The repository prints \`repo: insert <id> <email>\` and stores the customer.
4. The handler writes 201. Main prints the response line from the recorder.

\`\`\`
Expected output:
handler: validate input email=ana@example.com
service: check duplicate email=ana@example.com
repo: insert cus_1 ana@example.com
response 201 {"email":"ana@example.com","id":"cus_1","name":"Ana"}
\`\`\``,
    hints: [
      "Print inside each layer function, not in main. The order of calls gives the trace order.",
      "Pass plain values between layers: email and name down, the customer back up.",
      "Main prints the response line from the recorder after the handler returns.",
    ],
    keyTakeaway: "Trace one request through handler, service, and repository, with each layer printing its own line and owning only its own job.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
)

type Customer struct {
	ID    string
	Email string
	Name  string
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	// TODO: print the repo line, then store under id and email.
	return nil
}

type createRequest struct {
	Email string
	Name  string
}

type api struct {
	store *MemoryStore
	next  int
}

func (a *api) createCustomerSvc(email, name string) (Customer, error) {
	// TODO: print the service line, assign the id, call the repository.
	return Customer{ID: "cus_1", Email: email, Name: name}, nil
}

func (a *api) createCustomer(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	// TODO: print the handler line, call the service, write 201.
	c, _ := a.createCustomerSvc(req.Email, req.Name)
	data, _ := json.Marshal(map[string]any{"email": c.Email, "id": c.ID, "name": c.Name})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	w.Write(data)
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/customers", a.createCustomer)
	req := httptest.NewRequest(http.MethodPost, "/customers", strings.NewReader("{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}"))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	fmt.Printf("response %d %s\\n", rec.Code, strings.TrimSpace(rec.Body.String()))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
)

type Customer struct {
	ID    string
	Email string
	Name  string
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	fmt.Printf("repo: insert %s %s\\n", c.ID, c.Email)
	s.mu.Lock()
	defer s.mu.Unlock()
	s.customers[c.ID] = c
	s.byEmail[c.Email] = c.ID
	return nil
}

type createRequest struct {
	Email string
	Name  string
}

type api struct {
	store *MemoryStore
	next  int
}

func (a *api) createCustomerSvc(email, name string) (Customer, error) {
	fmt.Printf("service: check duplicate email=%s\\n", email)
	a.next++
	c := Customer{ID: fmt.Sprintf("cus_%d", a.next), Email: email, Name: name}
	err := a.store.CreateCustomer(c)
	return c, err
}

func (a *api) createCustomer(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	fmt.Printf("handler: validate input email=%s\\n", req.Email)
	c, err := a.createCustomerSvc(req.Email, req.Name)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	data, _ := json.Marshal(map[string]any{"email": c.Email, "id": c.ID, "name": c.Name})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	w.Write(data)
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/customers", a.createCustomer)
	req := httptest.NewRequest(http.MethodPost, "/customers", strings.NewReader("{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}"))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	fmt.Printf("response %d %s\\n", rec.Code, strings.TrimSpace(rec.Body.String()))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the service rule check in the trace",
        type: "stdout_contains",
        expected: "service: check duplicate email=ana@example.com",
      },
      {
        id: "t2",
        description: "Ends the trace with the 201 response",
        type: "stdout_contains",
        expected: "response 201 {\"email\":\"ana@example.com\",\"id\":\"cus_1\",\"name\":\"Ana\"}",
      },
    ],
  },
  {
    id: "37-19",
    moduleId: "37-build-a-billing-rest-api",
    title: "Transactions: Two Writes or None",
    slug: "transactions-two-writes-or-none",
    explanationMarkdown: `# Transactions: Two Writes or None

Starting a subscription writes two facts: the subscription row, and an opening usage event that marks the period start. The second write fails. Now a live subscription exists with no opening event, and billing starts from a broken state.

Group the writes so both land or neither lands. That group is a transaction: a set of operations that succeeds as a unit or fails as a unit.

| Write | Fact recorded |
| :--- | :--- |
| subscription row | the customer is now subscribed |
| opening usage event | the first period has begun, quantity 0 |

This lesson simulates the transaction over memory maps. Real Postgres code runs the same two inserts between a begin and a commit, and rolls back on any error. The simulation keeps the counts visible.

## Rollback undoes the first write

\`\`\`go
s.subs[sub.ID] = sub
if fail {
	delete(s.subs, sub.ID)
	return ErrForced
}
\`\`\`

The simulated rollback deletes the just-inserted subscription and returns the error. The usage append never happens. Counts after the failed transaction match counts before it.

> **Gotcha:** catching the error and continuing leaves the first write behind as an orphan. The count print is how you prove nothing leaked.

## Counts are the proof

Before: zero subscriptions, zero events. After the good transaction: one and one. After the forced failure: still one and one. The second subscription id never appears in the store.

Real Postgres transactions follow the same shape with driver calls. Begin opens the transaction. Each insert runs inside it. Commit makes both writes durable together. Any error before commit triggers a rollback call instead. The simulated version swaps driver calls for map writes, but the ordering rule is identical. Learn the ordering here, where counts prove it, then swap the store later without relearning the pattern.

Fix this rule: travel with both writes in one transaction, roll back fully on any failure, and prove it with before and after counts.`,
    exercise: `Simulate a transaction that writes a subscription plus an opening usage event, then a forced failure.

1. Print counts before: subscriptions and usage events in the store.
2. Run transaction 1 with no failure: insert \`sub_1\`, append its opening event (quantity 0, at 2026-01-01). Print the committed line with counts.
3. Run transaction 2 with a forced failure after the insert: delete the new subscription, return the error, append nothing. Print the rolled back line.
4. Print counts after. They must match the counts after transaction 1.

\`\`\`
Expected output:
before subs=0 usage=0
tx1 committed subs=1 usage=1
tx2 forced failure rolled back
after subs=1 usage=1
\`\`\``,
    hints: [
      "Insert the subscription first, check the fail flag, then delete it as the rollback step.",
      "Append the usage event only after the failure check passes.",
      "Print counts from the map length and slice length, not from hand-kept numbers.",
    ],
    keyTakeaway: "Write related facts in one transaction, roll back fully on failure, and prove it with before and after counts.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrForced = errors.New("forced failure")

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type txStore struct {
	subs  map[string]Subscription
	usage []UsageEvent
}

func (s *txStore) createWithOpening(sub Subscription, e UsageEvent, fail bool) error {
	// TODO: insert the subscription, handle fail as rollback, else append usage.
	s.subs[sub.ID] = sub
	return nil
}

func main() {
	store := &txStore{subs: map[string]Subscription{}}
	sub1 := Subscription{ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "active"}
	open1 := UsageEvent{CustomerID: "cus_1", Meter: "api_calls", Qty: 0, At: "2026-01-01"}
	_ = store.createWithOpening(sub1, open1, false)
	fmt.Printf("tx1 committed subs=%d usage=%d\\n", len(store.subs), len(store.usage))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrForced = errors.New("forced failure")

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type txStore struct {
	subs  map[string]Subscription
	usage []UsageEvent
}

func (s *txStore) createWithOpening(sub Subscription, e UsageEvent, fail bool) error {
	s.subs[sub.ID] = sub
	if fail {
		delete(s.subs, sub.ID)
		return ErrForced
	}
	s.usage = append(s.usage, e)
	return nil
}

func main() {
	store := &txStore{subs: map[string]Subscription{}}
	fmt.Printf("before subs=%d usage=%d\\n", len(store.subs), len(store.usage))
	sub1 := Subscription{ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "active"}
	open1 := UsageEvent{CustomerID: "cus_1", Meter: "api_calls", Qty: 0, At: "2026-01-01"}
	_ = store.createWithOpening(sub1, open1, false)
	fmt.Printf("tx1 committed subs=%d usage=%d\\n", len(store.subs), len(store.usage))
	sub2 := Subscription{ID: "sub_2", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "active"}
	open2 := UsageEvent{CustomerID: "cus_1", Meter: "api_calls", Qty: 0, At: "2026-01-02"}
	err := store.createWithOpening(sub2, open2, true)
	if err != nil {
		fmt.Println("tx2 forced failure rolled back")
	}
	fmt.Printf("after subs=%d usage=%d\\n", len(store.subs), len(store.usage))
}
`,
    tests: [
      {
        id: "t1",
        description: "Commits both writes in transaction one",
        type: "stdout_contains",
        expected: "tx1 committed subs=1 usage=1",
      },
      {
        id: "t2",
        description: "Proves the rollback left the counts unchanged",
        type: "stdout_contains",
        expected: "after subs=1 usage=1",
      },
    ],
  },
  {
    id: "37-20",
    moduleId: "37-build-a-billing-rest-api",
    title: "Retries for Transient Database Errors",
    slug: "retries-for-transient-database-errors",
    explanationMarkdown: `# Retries for Transient Database Errors

The database hiccups for a split second. A charge that should succeed returns an error. The client shows a failure for a request that would work if it simply tried again.

Some errors are transient: they might succeed on a fresh try. Retry those, with a growing wait between tries. Other errors will fail identically forever. Never retry those.

| Error | Retry | Reason |
| :--- | :--- | :--- |
| \`ErrTransient\` | yes | a fresh try may succeed |
| validation error | no | same input, same answer |

The wait between tries is backoff. Backoff grows each round: 100 ms, then 200 ms here. Growing waits give the failed system room to recover, instead of hammering it.

## The wrapper decides by sentinel

\`\`\`go
if !errors.Is(err, ErrTransient) {
	return attempt, err
}
\`\`\`

The retry loop checks the error identity after every try. Only \`ErrTransient\` loops again. Any other error returns at once, with the attempt count showing exactly how many tries happened.

This lesson prints the computed backoff and sleeps nothing. Production code sleeps for that long. Printing keeps the test instant and the numbers checkable.

> **Gotcha:** retrying a validation error wastes attempts and hides the real problem in retry noise. One attempt, one clear error, done.

## Tries are capped

The loop stops at a fixed maximum. A database down for an hour must not produce an infinite retry loop holding a request open. After the cap, the last error returns to the caller.

Retry budgets belong in config, next to the other startup values from lesson 2. A team that changes attempt counts in code, then redeploys just to test one number, wastes time. Read the cap and the starting backoff once at startup. Operators can then tune the behaviour without a rebuild, and the code path stays unchanged.

Fix this rule: retry only transient errors, grow the wait each try, cap the tries, and return validation errors on the first attempt.`,
    exercise: `Wrap a flaky operation in a retry loop, then show a non-retryable error stopping at once.

1. The flaky operation fails twice with \`ErrTransient\`, then succeeds. Count calls in a struct.
2. The retry loop prints each attempt. On transient errors it prints the backoff: 100, then 200, doubling each round. It sleeps nothing.
3. Print the ok result with its attempt count.
4. Run a validation operation that returns \`ErrInvalidInput\`. The loop must print one attempt and the fail result.

\`\`\`
Expected output:
attempt=1 err=transient backoff_ms=100
attempt=2 err=transient backoff_ms=200
attempt=3 ok
result ok attempts=3
attempt=1 err=invalid input not retryable
result fail attempts=1 err=invalid input
\`\`\``,
    hints: [
      "Keep the call count in a struct field. Fail while calls are at or below the fail count.",
      "Backoff doubles with a shift: `100 << (attempt - 1)` gives 100, then 200.",
      "Check `errors.Is(err, ErrTransient)` first. Everything else returns on attempt one.",
    ],
    keyTakeaway: "Retry only transient sentinel errors with growing backoff and a capped attempt count, and never retry validation failures.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrTransient = errors.New("transient")
var ErrInvalidInput = errors.New("invalid input")

type flaky struct {
	calls     int
	failTimes int
}

func (f *flaky) op() error {
	f.calls++
	// TODO: return ErrTransient while calls <= failTimes, else nil.
	return nil
}

func retry(op func() error) (int, error) {
	// TODO: loop up to 4 attempts, print attempts, retry only ErrTransient.
	return 1, nil
}

func main() {
	f := &flaky{failTimes: 2}
	attempts, err := retry(f.op)
	fmt.Printf("attempts=%d err=%v\\n", attempts, err)
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrTransient = errors.New("transient")
var ErrInvalidInput = errors.New("invalid input")

type flaky struct {
	calls     int
	failTimes int
}

func (f *flaky) op() error {
	f.calls++
	if f.calls <= f.failTimes {
		return ErrTransient
	}
	return nil
}

func retry(op func() error) (int, error) {
	const maxAttempts = 4
	lastErr := ErrTransient
	for attempt := 1; attempt <= maxAttempts; attempt++ {
		err := op()
		if err == nil {
			fmt.Printf("attempt=%d ok\\n", attempt)
			return attempt, nil
		}
		lastErr = err
		if !errors.Is(err, ErrTransient) {
			fmt.Printf("attempt=%d err=%v not retryable\\n", attempt, err)
			return attempt, err
		}
		backoff := 100 << (attempt - 1)
		fmt.Printf("attempt=%d err=%v backoff_ms=%d\\n", attempt, err, backoff)
	}
	return maxAttempts, lastErr
}

func main() {
	f := &flaky{failTimes: 2}
	attempts, err := retry(f.op)
	if err == nil {
		fmt.Printf("result ok attempts=%d\\n", attempts)
	}
	attempts, err = retry(func() error { return ErrInvalidInput })
	if err != nil {
		fmt.Printf("result fail attempts=%d err=%v\\n", attempts, err)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Doubles the backoff on the second transient failure",
        type: "stdout_contains",
        expected: "attempt=2 err=transient backoff_ms=200",
      },
      {
        id: "t2",
        description: "Stops the validation error after one attempt",
        type: "stdout_contains",
        expected: "result fail attempts=1 err=invalid input",
      },
    ],
  },
  {
    id: "37-21",
    moduleId: "37-build-a-billing-rest-api",
    title: "Listing Customers with Limit and Offset",
    slug: "listing-customers-with-limit-and-offset",
    explanationMarkdown: `# Listing Customers with Limit and Offset

An admin page loads every customer at once. With a handful of rows nobody notices. With a hundred thousand rows the page stalls, and the response body carries data nobody asked to see.

Return one page at a time. Two query values control the page: \`limit\` caps how many rows come back, and \`offset\` skips that many rows first.

| Page | Offset | Rows returned |
| :--- | :--- | :--- |
| 1 | 0 | \`cus_1\` to \`cus_3\` |
| 2 | 3 | \`cus_4\` to \`cus_6\` |
| 3 | 6 | \`cus_7\` alone |

## Offset is a skip count

For a slice, the page is \`rows[offset : offset+limit]\`. Guard the top end first: when \`offset+limit\` runs past the length, stop at the length. An offset past the end returns no rows.

\`\`\`go
end := offset + limit
if end > len(rows) {
	end = len(rows)
}
page := rows[offset:end]
\`\`\`

## Pages walk the whole list

Seven customers with a limit of 3 make pages of 3, 3, and 1. The client asks for offset 0, then 3, then 6, until a short page arrives. A short page means the list ended.

> **Gotcha:** the guard is not decoration. Without it, the last page panics on a slice bound, in production, on the most common final page of all.

## The flaw you should see now

Offset counts positions, not rows. If a row is inserted near the front between page 1 and page 2, every later row shifts by one position: one customer appears on two pages and another falls between the cracks. A later module fixes this with keyset pagination, paging by the last seen id instead of by position.

Return the page size the server actually used, not only the size the client asked for. A capped limit that silently lowers is honest only when it says so. Clients then compute their next offset from the returned size, not from a guess.

Fix this rule: cap every list with a limit, walk with offset, guard the slice end, and remember the shift flaw is real.`,
    exercise: `Seed seven customers and print three pages of three with limit and offset.

1. Build customers \`cus_1\` to \`cus_7\` in order.
2. Write a list helper returning \`rows[offset:end]\` with the end guarded at the slice length.
3. Print pages at offsets 0, 3, and 6 with limit 3, ids joined by commas.

\`\`\`
Expected output:
page1 limit=3 offset=0 ids=cus_1,cus_2,cus_3
page2 limit=3 offset=3 ids=cus_4,cus_5,cus_6
page3 limit=3 offset=6 ids=cus_7
\`\`\``,
    hints: [
      "Build the seed list with a loop from 1 to 7 and `fmt.Sprintf(\"cus_%d\", i)`.",
      "Guard the end before slicing: cap it at `len(rows)` when offset plus limit runs past it.",
      "Join the page ids with `strings.Join(ids, \",\")` so the line stays one line.",
    ],
    keyTakeaway: "Page lists with limit and offset, guard the slice end, and know that position-based paging shifts when rows are inserted.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type Customer struct {
	ID    string
	Email string
	Name  string
}

func list(rows []Customer, limit, offset int) []Customer {
	// TODO: guard the end, then return rows[offset:end].
	return nil
}

func idsOf(rows []Customer) []string {
	ids := make([]string, 0, len(rows))
	for _, c := range rows {
		ids = append(ids, c.ID)
	}
	return ids
}

func main() {
	rows := []Customer{}
	for i := 1; i <= 7; i++ {
		rows = append(rows, Customer{ID: fmt.Sprintf("cus_%d", i), Email: fmt.Sprintf("user%d@example.com", i), Name: fmt.Sprintf("User%d", i)})
	}
	page := list(rows, 3, 0)
	fmt.Printf("page1 limit=3 offset=0 ids=%s\\n", strings.Join(idsOf(page), ","))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type Customer struct {
	ID    string
	Email string
	Name  string
}

func list(rows []Customer, limit, offset int) []Customer {
	if offset > len(rows) {
		return nil
	}
	end := offset + limit
	if end > len(rows) {
		end = len(rows)
	}
	return rows[offset:end]
}

func idsOf(rows []Customer) []string {
	ids := make([]string, 0, len(rows))
	for _, c := range rows {
		ids = append(ids, c.ID)
	}
	return ids
}

func main() {
	rows := []Customer{}
	for i := 1; i <= 7; i++ {
		rows = append(rows, Customer{ID: fmt.Sprintf("cus_%d", i), Email: fmt.Sprintf("user%d@example.com", i), Name: fmt.Sprintf("User%d", i)})
	}
	fmt.Printf("page1 limit=3 offset=0 ids=%s\\n", strings.Join(idsOf(list(rows, 3, 0)), ","))
	fmt.Printf("page2 limit=3 offset=3 ids=%s\\n", strings.Join(idsOf(list(rows, 3, 3)), ","))
	fmt.Printf("page3 limit=3 offset=6 ids=%s\\n", strings.Join(idsOf(list(rows, 3, 6)), ","))
}
`,
    tests: [
      {
        id: "t1",
        description: "Returns the first full page",
        type: "stdout_contains",
        expected: "page1 limit=3 offset=0 ids=cus_1,cus_2,cus_3",
      },
      {
        id: "t2",
        description: "Returns the short final page without panicking",
        type: "stdout_contains",
        expected: "page3 limit=3 offset=6 ids=cus_7",
      },
    ],
  },
  {
    id: "37-22",
    moduleId: "37-build-a-billing-rest-api",
    title: "Usage Summary Endpoint",
    slug: "usage-summary-endpoint",
    explanationMarkdown: `# Usage Summary Endpoint

Support needs one answer: how much did this customer use in January, per meter? The event list from lesson 17 holds the facts, but nobody sums them into the answer a person can read.

Build a summary endpoint. It filters one customer's events to a period, sums quantities per meter, and returns one JSON object.

| Field | Meaning |
| :--- | :--- |
| \`customer_id\` | whose usage this is |
| \`from\` and \`to\` | the period, inclusive at both ends |
| \`totals\` | quantity sum per meter |

## Filter first, then sum

Two tests gate every event: the customer matches, and the date sits inside the period. Events outside the period count as skipped, never as zero silently ignored.

\`\`\`go
if e.At < from || e.At > to {
	skipped++
	continue
}
\`\`\`

Date strings in \`YYYY-MM-DD\` form compare in time order, character by character. A plain string compare is therefore a correct period test here.

> **Why it matters:** printing the counted and skipped numbers next to the totals proves the filter ran. A total with no counts could be a filter bug wearing a correct-looking answer.

## One object, sorted keys

Go marshals map keys in sorted order. The outer keys come out as \`customer_id\`, \`from\`, \`to\`, \`totals\`, and the inner meter keys sort too. The response shape is fixed on every run.

The period belongs in the response, not only in the request. A summary without its dates cannot be trusted later, when nobody remembers which month was asked about. Printing from and to beside the totals makes every saved response self-describing. Support can forward one JSON object and the whole answer travels with it. Dates stay fixed strings here, so the boundary is testable to the day, and the same object shape works unchanged in production.

Fix this rule: filter by customer and period first, count what was kept and skipped, then sum per meter into one stable JSON object.`,
    exercise: `Summarize one customer's January usage over a period, through a handler.

1. Seed four events for \`cus_1\`: \`api_calls\` 10 on 2026-01-02, \`api_calls\` 5 on 2026-01-20, \`storage_gb\` 2 on 2026-01-03, and \`api_calls\` 7 on 2026-02-01.
2. Sum per meter for events with \`At\` between 2026-01-01 and 2026-01-31 inclusive. Count kept and skipped events.
3. Write the summary map as JSON from a handler. Print the response line, then the counted and skipped line.

\`\`\`
Expected output:
summary 200 {"customer_id":"cus_1","from":"2026-01-01","to":"2026-01-31","totals":{"api_calls":15,"storage_gb":2}}
counted events=3 skipped=1
\`\`\``,
    hints: [
      "Test the customer first, then the period with string compares. ISO dates sort in time order.",
      "Count skipped only for this customer's events outside the period.",
      "Marshal nested maps. Sorted keys make the totals object deterministic.",
    ],
    keyTakeaway: "Filter events by customer and period, report counted and skipped, then sum quantities per meter into one JSON object.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type eventStore struct {
	events []UsageEvent
}

func summarize(events []UsageEvent, customerID, from, to string) (map[string]int, int, int) {
	// TODO: sum per meter inside the period, count kept and skipped.
	return map[string]int{}, 0, 0
}

func main() {
	store := &eventStore{events: []UsageEvent{
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 10, At: "2026-01-02"},
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 5, At: "2026-01-20"},
		{CustomerID: "cus_1", Meter: "storage_gb", Qty: 2, At: "2026-01-03"},
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 7, At: "2026-02-01"},
	}}
	handler := func(w http.ResponseWriter, r *http.Request) {
		// TODO: read the id from the path, summarize, write the JSON map.
		empty, _ := json.Marshal(map[string]any{})
		_ = empty
		w.WriteHeader(http.StatusOK)
	}
	req := httptest.NewRequest(http.MethodGet, "/customers/cus_1/usage-summary", nil)
	rec := httptest.NewRecorder()
	handler(rec, req)
	fmt.Printf("summary %d %s\\n", rec.Code, strings.TrimSpace(rec.Body.String()))
	_ = store
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type eventStore struct {
	events []UsageEvent
}

func summarize(events []UsageEvent, customerID, from, to string) (map[string]int, int, int) {
	totals := map[string]int{}
	counted := 0
	skipped := 0
	for _, e := range events {
		if e.CustomerID != customerID {
			continue
		}
		if e.At < from || e.At > to {
			skipped++
			continue
		}
		counted++
		totals[e.Meter] += e.Qty
	}
	return totals, counted, skipped
}

func main() {
	store := &eventStore{events: []UsageEvent{
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 10, At: "2026-01-02"},
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 5, At: "2026-01-20"},
		{CustomerID: "cus_1", Meter: "storage_gb", Qty: 2, At: "2026-01-03"},
		{CustomerID: "cus_1", Meter: "api_calls", Qty: 7, At: "2026-02-01"},
	}}
	const from = "2026-01-01"
	const to = "2026-01-31"
	handler := func(w http.ResponseWriter, r *http.Request) {
		id := strings.TrimSuffix(strings.TrimPrefix(r.URL.Path, "/customers/"), "/usage-summary")
		totals, _, _ := summarize(store.events, id, from, to)
		data, _ := json.Marshal(map[string]any{"customer_id": id, "from": from, "to": to, "totals": totals})
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		w.Write(data)
	}
	req := httptest.NewRequest(http.MethodGet, "/customers/cus_1/usage-summary", nil)
	rec := httptest.NewRecorder()
	handler(rec, req)
	fmt.Printf("summary %d %s\\n", rec.Code, strings.TrimSpace(rec.Body.String()))
	_, counted, skipped := summarize(store.events, "cus_1", from, to)
	fmt.Printf("counted events=%d skipped=%d\\n", counted, skipped)
}
`,
    tests: [
      {
        id: "t1",
        description: "Sums only the in-period events per meter",
        type: "stdout_contains",
        expected: "\"api_calls\":15",
      },
      {
        id: "t2",
        description: "Reports the counted and skipped event numbers",
        type: "stdout_contains",
        expected: "counted events=3 skipped=1",
      },
    ],
  },
  {
    id: "37-23",
    moduleId: "37-build-a-billing-rest-api",
    title: "Updating a Subscription Plan Mid-Period",
    slug: "updating-a-subscription-plan-mid-period",
    explanationMarkdown: `# Updating a Subscription Plan Mid-Period

A customer upgrades on day 10 of a 30 day period. Charging the full new price double-bills the overlapping days. Charging nothing for the rest of the period gives 20 days free. Both answers are wrong in a way a customer will spot.

Prorate the switch. Proration means splitting a price by time: pay for the old plan for the days already used, pay the new plan for the days remaining.

| Term | Value here |
| :--- | :--- |
| period | 30 days |
| elapsed | 10 days used on the old plan |
| remaining | 20 days |

## Both sides use the same remaining days

The credit returns the unused part of the old price. The charge bills the unused part at the new price. One remaining-days number drives both, so the two sides always agree about the window.

\`\`\`go
credit := oldPrice * remaining / periodDays
charge := newPrice * remaining / periodDays
\`\`\`

## Multiply before you divide

\`3000 * 20 / 30\` is \`2000\` exactly. Multiply first, divide last, the same integer rule as tax in lesson 8. Dividing first would throw away cents that the multiply could have kept.

> **Why it matters:** the customer already paid for 30 days on the old plan. The credit is not a discount, it is a refund of days never delivered. Framing it that way makes the net charge easy to explain on an invoice.

## The net is the only new money

Due now is charge minus credit: \`4000 - 2000 = 2000\` cents. The elapsed 10 days stay on the old plan price, already paid. Nothing is rebilled for the past.

State the elapsed and remaining days on the invoice line itself. A customer checking the math can see the window that was prorated. Numbers without their day counts invite the same dispute as totals without events behind them. Show the split, and the net due explains itself.

Fix this rule: count remaining days once, credit the old plan for them, charge the new plan for them, and bill only the difference.`,
    exercise: `Prorate a plan switch on day 10 of a 30 day period, in integer cents.

1. Use old price 3000 cents and new price 6000 cents. Period 30 days, elapsed 10, remaining 20.
2. Compute credit as \`oldPrice * remaining / 30\` and charge as \`newPrice * remaining / 30\`.
3. Print the period line, the credit line, the charge line, and the net due.

\`\`\`
Expected output:
period days=30 elapsed=10 remaining=20
old price=3000c credit=2000c
new price=6000c charge=4000c
net due=2000c
\`\`\``,
    hints: [
      "Remaining days are period minus elapsed: 30 minus 10 is 20.",
      "Multiply by remaining days before dividing by the period. Order keeps the cents exact.",
      "Net due is charge minus credit, both already in cents.",
    ],
    keyTakeaway: "Prorate a mid-period switch by crediting the old plan and charging the new plan for the same remaining days, then bill the difference.",
    starterCode: `package main

import "fmt"

func main() {
	periodDays := 30
	elapsed := 10
	remaining := periodDays - elapsed
	// TODO: compute credit and charge, print all four lines.
	fmt.Printf("period days=%d elapsed=%d remaining=%d\\n", periodDays, elapsed, remaining)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	periodDays := 30
	elapsed := 10
	remaining := periodDays - elapsed
	oldPrice := 3000
	newPrice := 6000
	credit := oldPrice * remaining / periodDays
	charge := newPrice * remaining / periodDays
	net := charge - credit
	fmt.Printf("period days=%d elapsed=%d remaining=%d\\n", periodDays, elapsed, remaining)
	fmt.Printf("old price=%dc credit=%dc\\n", oldPrice, credit)
	fmt.Printf("new price=%dc charge=%dc\\n", newPrice, charge)
	fmt.Printf("net due=%dc\\n", net)
}
`,
    tests: [
      {
        id: "t1",
        description: "Credits the unused old-plan days",
        type: "stdout_contains",
        expected: "old price=3000c credit=2000c",
      },
      {
        id: "t2",
        description: "Bills only the difference for the switch",
        type: "stdout_contains",
        expected: "net due=2000c",
      },
    ],
  },
  {
    id: "37-24",
    moduleId: "37-build-a-billing-rest-api",
    title: "Cancelling and Closing Periods",
    slug: "cancelling-and-closing-periods",
    explanationMarkdown: `# Cancelling and Closing Periods

A customer cancels mid-period. Usage events keep arriving for the dead subscription, because nothing told the recorder to check. The next invoice charges a customer who already left.

Cancel through the state machine from lesson 16, and let the cancel close the period. A closed period accepts no new events. The service checks the status before recording anything.

| Step | Effect |
| :--- | :--- |
| record before cancel | event stored |
| cancel | status \`canceled\`, \`EndedAt\` set |
| record after cancel | rejected |

A period is the time window a subscription is billable for. Closing it fixes the end date, so later summaries stop at that date.

## The check lives in the service

\`\`\`go
if sub.Status == "canceled" {
	return ErrCanceled
}
\`\`\`

The recorder checks status before it appends. A rejected event returns \`ErrCanceled\` and stores nothing. The handler can then answer with the standard error shape from lesson 12.

> **Why it matters:** events arriving after the end date usually mean a stale client or a delayed queue. Rejecting them at the recorder keeps the invoice clean without blaming the honest events before the cancel.

## History stays intact

Events stored before the cancel remain. Lesson 22 summaries still count them, up to the period the customer actually used. Closing a period stops the future; it never rewrites the past.

Delayed events deserve a clear answer, not a silent drop. The rejected error gives the producer something actionable: start a new subscription, or discard the event for good. A silent drop looks exactly like data loss in an audit. Loud rejection at the recorder keeps both sides honest. Also note the first event in this lesson stays stored after cancellation. Closing a period stops future inflow, and the recorded past remains billable history that summaries can still count.

Fix this rule: cancel sets the end date, the recorder checks status before appending, and history before the cancel stays exactly as recorded.`,
    exercise: `Record usage, cancel the subscription, and show a later event being rejected.

1. Start with \`sub_1\` active for \`cus_1\`. Record an \`api_calls\` event of quantity 5. Print the ok line.
2. Cancel at 2026-01-15: set status \`canceled\` and \`EndedAt\`. Print the cancel line and the period closed line.
3. Try to record quantity 3. The service returns \`ErrCanceled\` and stores nothing. Print the rejected line.

\`\`\`
Expected output:
usage cus_1 api_calls qty=5 ok
cancel sub_1 at=2026-01-15 status=canceled
period closed sub_1 ended_at=2026-01-15
usage cus_1 api_calls qty=3 rejected: subscription canceled
\`\`\``,
    hints: [
      "Check the subscription status at the top of the record function, before any append.",
      "Cancel sets both fields: Status to canceled and EndedAt to the passed date string.",
      "Print the rejected line from the returned error with `%v`.",
    ],
    keyTakeaway: "Cancelling closes the period with an end date, and the recorder rejects new events for a canceled subscription while history stays intact.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrCanceled = errors.New("subscription canceled")

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type billing struct {
	subs  map[string]Subscription
	usage []UsageEvent
}

func (b *billing) recordUsage(subID string, e UsageEvent) error {
	// TODO: reject canceled subscriptions, else append the event.
	return nil
}

func main() {
	b := &billing{subs: map[string]Subscription{"sub_1": {ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "active"}}}
	_ = b.recordUsage("sub_1", UsageEvent{CustomerID: "cus_1", Meter: "api_calls", Qty: 5, At: "2026-01-10"})
	// TODO: print the usage line, cancel, then try recording again.
	fmt.Println("TODO cancel flow")
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrCanceled = errors.New("subscription canceled")

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type billing struct {
	subs  map[string]Subscription
	usage []UsageEvent
}

func (b *billing) recordUsage(subID string, e UsageEvent) error {
	sub := b.subs[subID]
	if sub.Status == "canceled" {
		return ErrCanceled
	}
	b.usage = append(b.usage, e)
	return nil
}

func (b *billing) cancel(subID, at string) {
	sub := b.subs[subID]
	sub.Status = "canceled"
	sub.EndedAt = at
	b.subs[subID] = sub
}

func (b *billing) attempt(subID string, e UsageEvent) {
	err := b.recordUsage(subID, e)
	if err != nil {
		fmt.Printf("usage %s %s qty=%d rejected: %v\\n", e.CustomerID, e.Meter, e.Qty, err)
		return
	}
	fmt.Printf("usage %s %s qty=%d ok\\n", e.CustomerID, e.Meter, e.Qty)
}

func main() {
	b := &billing{subs: map[string]Subscription{"sub_1": {ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "active"}}}
	b.attempt("sub_1", UsageEvent{CustomerID: "cus_1", Meter: "api_calls", Qty: 5, At: "2026-01-10"})
	b.cancel("sub_1", "2026-01-15")
	sub := b.subs["sub_1"]
	fmt.Printf("cancel sub_1 at=%s status=%s\\n", sub.EndedAt, sub.Status)
	fmt.Printf("period closed sub_1 ended_at=%s\\n", sub.EndedAt)
	b.attempt("sub_1", UsageEvent{CustomerID: "cus_1", Meter: "api_calls", Qty: 3, At: "2026-01-20"})
}
`,
    tests: [
      {
        id: "t1",
        description: "Closes the period with the cancel date",
        type: "stdout_contains",
        expected: "period closed sub_1 ended_at=2026-01-15",
      },
      {
        id: "t2",
        description: "Rejects usage recorded after cancellation",
        type: "stdout_contains",
        expected: "usage cus_1 api_calls qty=3 rejected: subscription canceled",
      },
    ],
  },
  {
    id: "37-25",
    moduleId: "37-build-a-billing-rest-api",
    title: "Wiring main: Config, Logger, Store, Router",
    slug: "wiring-main-config-logger-store-router",
    explanationMarkdown: `# Wiring main: Config, Logger, Store, Router

Your service starts listening right away. The first request arrives before the database check runs, and every call fails against a dead store. The port looks healthy while the service is useless.

Start in dependency order. Each step needs the output of the step before it, and each step can stop the startup.

| Step | Needs | Can stop startup when |
| :--- | :--- | :--- |
| config | the environment | a required value is missing |
| logger | log level from config | never in this lesson |
| store ping | database address from config | the database is unreachable |
| routes | store and service | never, just list them |
| listen | address from config | the port is taken |

A ping is a lightweight check that the database answers. It sends no real query work; it only proves reachability.

## Config first, because everything reads it

The address, the database location, and the log level all come from \`BillingConfig\` in lesson 2. The logger needs the level. The store needs the address. Wiring reads config once and passes pieces down.

## Ping before listen

\`\`\`go
if err := store.ping(); err != nil {
	return err
}
\`\`\`

Listening last is the point. A listening port accepts traffic. If the store is dead, accepted traffic only produces 500 errors. Failing at ping keeps the port closed until the service can actually work.

> **Why it matters:** health checks watch the port. A port that opens before dependencies are ready reports healthy while serving failures. Order protects the signal.

## Main builds, layers stay clean

Main constructs the store, service, and handlers, then hands each layer the next one. No rule code lives here. Swapping the memory store for Postgres is a one-line change in this wiring.

Fix this rule: config, logger, store ping, routes, listen, in that order, and any step may stop the start.`,
    exercise: `Print the startup sequence in wiring order with a fake store ping.

1. Load a fixed config: address \`:8080\`, database \`billing\`, level \`info\`. Print the config line.
2. Print the logger line from the level.
3. Call a fake \`ping\` on the store. Print \`store ping ok\` on success, and stop before listen on failure.
4. List five routes and print their count. Print the listen line last.

\`\`\`
Expected output:
config addr=:8080 database=billing
logger level=info
store ping ok
routes count=5
listen :8080
\`\`\``,
    hints: [
      "Each step prints only after the step it needs has succeeded.",
      "Ping returns an error value. Check it before printing routes or listen lines.",
      "The routes count is just `len(routes())` over a five-entry slice.",
    ],
    keyTakeaway: "Wire main in dependency order (config, logger, store ping, routes, listen) so a dead dependency stops startup instead of failing requests.",
    starterCode: `package main

import "fmt"

type config struct {
	Addr    string
	DBName  string
	Level   string
}

type fakeStore struct{}

func (s fakeStore) ping() error {
	// TODO: return nil for a healthy fake store.
	return nil
}

func routes() []string {
	// TODO: return the five route strings.
	return nil
}

func main() {
	cfg := config{Addr: ":8080", DBName: "billing", Level: "info"}
	fmt.Printf("config addr=%s database=%s\\n", cfg.Addr, cfg.DBName)
	// TODO: logger line, ping check, routes count, listen line.
	fmt.Println("TODO wiring")
}
`,
    solutionCode: `package main

import "fmt"

type config struct {
	Addr   string
	DBName string
	Level  string
}

type fakeStore struct{}

func (s fakeStore) ping() error {
	return nil
}

func routes() []string {
	return []string{
		"POST /customers",
		"GET /customers/{id}",
		"POST /subscriptions",
		"POST /subscriptions/usage",
		"GET /customers/{id}/usage-summary",
	}
}

func main() {
	cfg := config{Addr: ":8080", DBName: "billing", Level: "info"}
	fmt.Printf("config addr=%s database=%s\\n", cfg.Addr, cfg.DBName)
	fmt.Printf("logger level=%s\\n", cfg.Level)
	store := fakeStore{}
	if err := store.ping(); err != nil {
		fmt.Printf("store ping fail err=%v\\n", err)
		return
	}
	fmt.Println("store ping ok")
	fmt.Printf("routes count=%d\\n", len(routes()))
	fmt.Printf("listen %s\\n", cfg.Addr)
}
`,
    tests: [
      {
        id: "t1",
        description: "Pings the store before serving routes",
        type: "stdout_contains",
        expected: "store ping ok",
      },
      {
        id: "t2",
        description: "Listens last on the configured address",
        type: "stdout_contains",
        expected: "listen :8080",
      },
    ],
  },
  {
    id: "37-26",
    moduleId: "37-build-a-billing-rest-api",
    title: "Testing Handlers With httptest",
    slug: "testing-handlers-with-httptest",
    explanationMarkdown: `# Testing Handlers With httptest

You click through the happy path by hand. It works. Then a duplicate signup slips through in production, because no test ever sent the same email twice.

Run requests through the real handler with \`httptest\`. A recorder is a fake response object that captures status and body. No port opens, and each case is a plain function call in \`main\` in this lesson.

| Case | Want status | Want in body |
| :--- | :--- | :--- |
| create | 201 | \`cus_1\` |
| duplicate | 409 | \`conflict\` |
| missing email | 400 | \`validation failed\` |

## Arrange, act, assert

Arrange sets up the world: a fresh store and a request body. Act makes one call: the handler runs against the recorder. Assert compares two facts: the status code, and a substring of the body.

\`\`\`go
ok := rec.Code == tc.wantStatus && strings.Contains(rec.Body.String(), tc.wantSub)
\`\`\`

Both checks must pass. Status alone would accept a 409 body that says the wrong thing. Body alone would accept a 200 carrying an error text.

> **Gotcha:** asserting only the status is the most common handler test bug. Clients read the body. Test the body you promise them.

## Print PASS or FAIL per case

This lesson runs the assertions in \`main\` and prints one verdict line per case. Real \`go test\` functions run the same three steps and fail the test on a bad assert. The harness differs; the checks are identical.

A fresh store per run keeps cases honest. The duplicate case only means something because the create case ran first, against the same store, on purpose.

Name each case after the behaviour it proves, not after the input it sends. Create, duplicate, and missing email each name one promise. When a case fails at 2 a.m., the name alone tells the reader which promise broke. Vague names tell nothing and age badly.

Fix this rule: arrange a fresh world, act with one handler call, assert status plus body substring, and print the verdict.`,
    exercise: `Run three handler cases through httptest and print PASS or FAIL per case.

1. Build the create-customer handler with validation and duplicate mapping from lesson 14, on a fresh memory store.
2. For each case, build the request, run it through the mux, then assert status equals the want and the body contains the want text.
3. Print \`<verdict> <name> status=<got> body contains <want>\` per case. All three cases must pass.

\`\`\`
Expected output:
PASS create status=201 body contains cus_1
PASS duplicate status=409 body contains conflict
PASS missing email status=400 body contains validation failed
\`\`\``,
    hints: [
      "A case struct holds name, body, want status, and want substring. Loop over three cases.",
      "Assert both facts: `rec.Code == tc.wantStatus && strings.Contains(body, tc.wantSub)`.",
      "Share one store across cases on purpose, so the duplicate case duplicates the create case.",
    ],
    keyTakeaway: "Test handlers with httptest using arrange, act, and assert, checking both the status code and a body substring for every case.",
    starterCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
)

var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.byEmail[c.Email]; exists {
		return ErrDuplicate
	}
	s.customers[c.ID] = c
	s.byEmail[c.Email] = c.ID
	return nil
}

type createRequest struct {
	Email string
	Name  string
}

type api struct {
	store *MemoryStore
	next  int
}

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	data, _ := json.Marshal(map[string]any{"error": map[string]any{"code": code, "details": details, "message": message}})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(data)
}

func (a *api) createCustomer(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "bad_request", "validation failed", "invalid json")
		return
	}
	// TODO: reject a blank email with 400, map ErrDuplicate to 409.
	a.next++
	c := Customer{ID: fmt.Sprintf("cus_%d", a.next), Email: req.Email, Name: req.Name}
	_ = a.store.CreateCustomer(c)
	data, _ := json.Marshal(map[string]any{"email": c.Email, "id": c.ID, "name": c.Name})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	w.Write(data)
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/customers", a.createCustomer)
	cases := []struct {
		name       string
		body       string
		wantStatus int
		wantSub    string
	}{
		{"create", "{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}", http.StatusCreated, "cus_1"},
		{"duplicate", "{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}", http.StatusConflict, "conflict"},
		{"missing email", "{\\"email\\":\\"\\",\\"name\\":\\"Ana\\"}", http.StatusBadRequest, "validation failed"},
	}
	for _, tc := range cases {
		req := httptest.NewRequest(http.MethodPost, "/customers", strings.NewReader(tc.body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		// TODO: assert status and body substring, print PASS or FAIL.
		fmt.Printf("TODO %s status=%d\\n", tc.name, rec.Code)
	}
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
)

var ErrDuplicate = errors.New("duplicate")

type Customer struct {
	ID    string
	Email string
	Name  string
}

type MemoryStore struct {
	mu        sync.RWMutex
	customers map[string]Customer
	byEmail   map[string]string
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{customers: map[string]Customer{}, byEmail: map[string]string{}}
}

func (s *MemoryStore) CreateCustomer(c Customer) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.byEmail[c.Email]; exists {
		return ErrDuplicate
	}
	s.customers[c.ID] = c
	s.byEmail[c.Email] = c.ID
	return nil
}

type createRequest struct {
	Email string
	Name  string
}

type api struct {
	store *MemoryStore
	next  int
}

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	data, _ := json.Marshal(map[string]any{"error": map[string]any{"code": code, "details": details, "message": message}})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(data)
}

func (a *api) createCustomer(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "bad_request", "validation failed", "invalid json")
		return
	}
	if strings.TrimSpace(req.Email) == "" {
		writeError(w, http.StatusBadRequest, "bad_request", "validation failed", "email is required")
		return
	}
	a.next++
	c := Customer{ID: fmt.Sprintf("cus_%d", a.next), Email: req.Email, Name: req.Name}
	if err := a.store.CreateCustomer(c); errors.Is(err, ErrDuplicate) {
		writeError(w, http.StatusConflict, "conflict", "email already exists", req.Email)
		return
	}
	data, _ := json.Marshal(map[string]any{"email": c.Email, "id": c.ID, "name": c.Name})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	w.Write(data)
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/customers", a.createCustomer)
	cases := []struct {
		name       string
		body       string
		wantStatus int
		wantSub    string
	}{
		{"create", "{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}", http.StatusCreated, "cus_1"},
		{"duplicate", "{\\"email\\":\\"ana@example.com\\",\\"name\\":\\"Ana\\"}", http.StatusConflict, "conflict"},
		{"missing email", "{\\"email\\":\\"\\",\\"name\\":\\"Ana\\"}", http.StatusBadRequest, "validation failed"},
	}
	for _, tc := range cases {
		req := httptest.NewRequest(http.MethodPost, "/customers", strings.NewReader(tc.body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		body := rec.Body.String()
		ok := rec.Code == tc.wantStatus && strings.Contains(body, tc.wantSub)
		verdict := "FAIL"
		if ok {
			verdict = "PASS"
		}
		fmt.Printf("%s %s status=%d body contains %s\\n", verdict, tc.name, rec.Code, tc.wantSub)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Passes the create case with status and body",
        type: "stdout_contains",
        expected: "PASS create status=201 body contains cus_1",
      },
      {
        id: "t2",
        description: "Passes the duplicate case with the conflict body",
        type: "stdout_contains",
        expected: "PASS duplicate status=409 body contains conflict",
      },
    ],
  },
  {
    id: "37-27",
    moduleId: "37-build-a-billing-rest-api",
    title: "The Whole API in One Request Walkthrough",
    slug: "the-whole-api-in-one-request-walkthrough",
    explanationMarkdown: `# The Whole API in One Request Walkthrough

Each lesson built one layer. Now a real request arrives: record five API calls for a customer. Which code runs first, where could it stop, and what proves the event landed?

Follow one request through every layer. Each layer prints one trace line, so the journey reads top to bottom.

| Order | Layer | Line it prints |
| :--- | :--- | :--- |
| 1 | auth middleware | ok or fail |
| 2 | handler | validate meter and qty |
| 3 | service | record usage for the customer |
| 4 | store | append the event |

The route is \`POST /subscriptions/usage\` with an \`X-API-Key\` header. The good key is the test key from lesson 9, checked by its stored hash.

## Auth runs before any body is trusted

The middleware hashes the header and compares in constant time. A bad key prints one fail line and writes the 401 envelope. Validation, service, and store never run, so untrusted bytes are never parsed into billing facts.

> **Why it matters:** the short-circuit is visible in the output. One middleware line, then the 401 response, and nothing else. That gap is the security boundary, working as designed.

## Success means the fact landed first

On the good path the store appends the event before the handler writes 201. The response body is built from the recorded fact: customer, meter, quantity, status recorded. If the append failed, no success body would exist.

## One line per layer is the audit trail

Request id, auth, validation, service, store, response. A missing line names the layer that stopped the request. Debugging becomes reading the trace, not guessing at the code.

Read the trace top to bottom once, slowly, before you change anything. Each line is a checkpoint that either passed or stopped the request. The first missing line is the layer to inspect. That single habit turns a long request chain into a short debugging list.

Fix this rule: auth first, then validation, then service rules, then the store append, and only then a success response.`,
    exercise: `Run one good usage request and one bad-key request through the full chain and print the trace.

1. Seed an active subscription \`sub_1\` for \`cus_1\` in the store.
2. Wrap the usage handler with auth. The stored hash is lesson 9 hash of \`abc\`. Print \`middleware auth ok\` or \`middleware auth fail\`.
3. On success, the handler prints the validate line, the service prints the record line, and the store prints the append line. Then main prints the 201 response.
4. On a bad key, print the 401 response only. Body for both requests: customer \`cus_1\`, meter \`api_calls\`, quantity 5.

\`\`\`
Expected output:
middleware auth ok
handler validate meter=api_calls qty=5
service record usage customer=cus_1
store append cus_1 api_calls qty=5
response 201 {"customer_id":"cus_1","meter":"api_calls","qty":5,"status":"recorded"}
middleware auth fail
response 401 {"error":{"code":"unauthorized","details":"bad api key","message":"unauthorized"}}
\`\`\``,
    hints: [
      "Print from inside each layer function. Call order produces the trace order.",
      "Decode the body into a map and read customer_id, meter, and qty from it.",
      "Write the 201 body only after the store append returns. Order in code is the guarantee.",
    ],
    keyTakeaway: "One request proves the whole design: auth short-circuits bad keys, then validation, service, and store each leave one trace line before the 201.",
    starterCode: `package main

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

type handlerFunc func(w http.ResponseWriter, r *http.Request)

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type store struct {
	subs  map[string]Subscription
	usage []UsageEvent
}

func hashKey(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	data, _ := json.Marshal(map[string]any{"error": map[string]any{"code": code, "details": details, "message": message}})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(data)
}

type api struct {
	store     *store
	keyHash   string
}

func (a *api) auth(next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		got := hashKey(r.Header.Get("X-API-Key"))
		_ = subtle.ConstantTimeCompare([]byte(got), []byte(a.keyHash))
		// TODO: print the middleware line, and reject a bad key with 401.
		next(w, r)
	}
}

func (a *api) recordSvc(e UsageEvent) {
	// TODO: print the service line, then append through the store.
}

func (a *api) usageHandler(w http.ResponseWriter, r *http.Request) {
	// TODO: decode the map body, print the handler line, call the service, write 201.
	w.WriteHeader(http.StatusCreated)
}

func main() {
	a := &api{store: &store{subs: map[string]Subscription{"sub_1": {ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "active"}}}, keyHash: hashKey("abc")}
	wrapped := a.auth(a.usageHandler)
	run := func(key string) {
		body := "{\\"customer_id\\":\\"cus_1\\",\\"meter\\":\\"api_calls\\",\\"qty\\":5}"
		req := httptest.NewRequest(http.MethodPost, "/subscriptions/usage", strings.NewReader(body))
		req.Header.Set("X-API-Key", key)
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		wrapped(rec, req)
		fmt.Printf("response %d %s\\n", rec.Code, strings.TrimSpace(rec.Body.String()))
	}
	run("abc")
	run("wrong")
}
`,
    solutionCode: `package main

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

type handlerFunc func(w http.ResponseWriter, r *http.Request)

type Subscription struct {
	ID         string
	CustomerID string
	PlanID     string
	PriceCents int
	Status     string
	EndedAt    string
}

type UsageEvent struct {
	CustomerID string
	Meter      string
	Qty        int
	At         string
}

type store struct {
	subs  map[string]Subscription
	usage []UsageEvent
}

func (s *store) appendUsage(e UsageEvent) {
	fmt.Printf("store append %s %s qty=%d\\n", e.CustomerID, e.Meter, e.Qty)
	s.usage = append(s.usage, e)
}

func hashKey(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func writeError(w http.ResponseWriter, status int, code, message, details string) {
	data, _ := json.Marshal(map[string]any{"error": map[string]any{"code": code, "details": details, "message": message}})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(data)
}

type api struct {
	store   *store
	keyHash string
}

func (a *api) auth(next handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		got := hashKey(r.Header.Get("X-API-Key"))
		if subtle.ConstantTimeCompare([]byte(got), []byte(a.keyHash)) != 1 {
			fmt.Println("middleware auth fail")
			writeError(w, http.StatusUnauthorized, "unauthorized", "unauthorized", "bad api key")
			return
		}
		fmt.Println("middleware auth ok")
		next(w, r)
	}
}

func (a *api) recordSvc(e UsageEvent) {
	fmt.Printf("service record usage customer=%s\\n", e.CustomerID)
	a.store.appendUsage(e)
}

func (a *api) usageHandler(w http.ResponseWriter, r *http.Request) {
	var body map[string]any
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "bad_request", "validation failed", "invalid json")
		return
	}
	customerID, _ := body["customer_id"].(string)
	meter, _ := body["meter"].(string)
	qtyFloat, _ := body["qty"].(float64)
	qty := int(qtyFloat)
	fmt.Printf("handler validate meter=%s qty=%d\\n", meter, qty)
	e := UsageEvent{CustomerID: customerID, Meter: meter, Qty: qty, At: "2026-01-15"}
	a.recordSvc(e)
	data, _ := json.Marshal(map[string]any{"customer_id": customerID, "meter": meter, "qty": qty, "status": "recorded"})
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	w.Write(data)
}

func main() {
	a := &api{store: &store{subs: map[string]Subscription{"sub_1": {ID: "sub_1", CustomerID: "cus_1", PlanID: "plan_basic_v1", PriceCents: 999, Status: "active"}}}, keyHash: hashKey("abc")}
	wrapped := a.auth(a.usageHandler)
	run := func(key string) {
		body := "{\\"customer_id\\":\\"cus_1\\",\\"meter\\":\\"api_calls\\",\\"qty\\":5}"
		req := httptest.NewRequest(http.MethodPost, "/subscriptions/usage", strings.NewReader(body))
		req.Header.Set("X-API-Key", key)
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		wrapped(rec, req)
		fmt.Printf("response %d %s\\n", rec.Code, strings.TrimSpace(rec.Body.String()))
	}
	run("abc")
	run("wrong")
}
`,
    tests: [
      {
        id: "t1",
        description: "Appends the usage event in the store layer",
        type: "stdout_contains",
        expected: "store append cus_1 api_calls qty=5",
      },
      {
        id: "t2",
        description: "Short-circuits the bad key at auth with a 401",
        type: "stdout_contains",
        expected: "response 401 {\"error\":{\"code\":\"unauthorized\"",
      },
    ],
  },
];
