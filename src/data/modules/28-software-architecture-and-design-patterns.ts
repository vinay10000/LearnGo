import type { Lesson } from "@/types/curriculum";

export const MODULE_28_LESSONS: Lesson[] = [
  {
    id: "28-01",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "SOLID Principles",
    slug: "solid-principles",
    explanationMarkdown: `# SOLID Principles

A small Go service is easy to change on day one. Six months later, one handler imports the database driver, formats JSON, and sends emails in the same function. Every edit breaks something unrelated, and unit tests require a running database. The five SOLID principles keep code modular so you can change one part without rewriting the rest.

| Letter | Principle | How it looks in Go |
| :--- | :--- | :--- |
| S | Single Responsibility | One package or struct owns one job |
| O | Open-Closed | Extend behavior through new interface implementations |
| L | Liskov Substitution | Any implementation honors the interface contract |
| I | Interface Segregation | Tiny interfaces with one or two methods |
| D | Dependency Inversion | High-level code depends on interfaces, not concrete types |

\`\`\`go
type Notifier interface {
	Send(msg string) error
}

type AlertService struct {
	notifier Notifier
}
\`\`\`

## Small interfaces beat giant hierarchies

In class-based languages, SOLID often leads to deep inheritance trees and dozens of files. Go skips inheritance and uses implicit interfaces instead. A type satisfies an interface simply by having the right methods, with no \`implements\` keyword needed.

Because interfaces are implicit, the caller should define them, not the provider. If your service only needs to read a greeting, accept a one-method \`Greeter\` interface instead of a ten-method \`UserManager\` struct. Smaller interfaces are easier to fake in tests and harder to break when unrelated methods change.

> **Why it matters:** When a function accepts a concrete \`*sql.DB\` or \`*http.Client\`, every unit test has to spin up real infrastructure. Accepting a tiny interface lets you pass an in-memory stub in two lines.

## Dependency inversion keeps wiring at the edge

Dependency Inversion means your business logic should not import or construct low-level drivers directly. Instead, your service asks for an interface in its constructor or struct fields. Your \`main\` function creates the real Postgres or SMTP client and hands it in.

When you swap a third-party vendor or add a mock for tests, the core logic does not change at all. Keep interfaces small, define them where they are used, and push concrete dependencies to the edges of your program.`,
    exercise: `You are refactoring a startup greeting service so the caller depends on an abstraction rather than a concrete struct.

1. Define a \`Greeter\` interface with a single \`Greet() string\` method.
2. Implement \`Greet()\` on a \`HelloSOLID\` struct so it returns \`"Hello SOLID"\`.
3. Assign \`HelloSOLID{}\` to a variable of type \`Greeter\` in \`main\` and print the result of \`g.Greet()\`.

\`\`\`
Expected output:
Hello SOLID
\`\`\``,
    hints: [
      "Dependency Inversion uses a Go interface to decouple the caller from the concrete struct.",
      "Declare `type Greeter interface{ Greet() string }` and implement `Greet() string` on `HelloSOLID`.",
      "In `main()`, write `var g Greeter = HelloSOLID{}` and pass `g.Greet()` to `fmt.Println`.",
    ],
    keyTakeaway:
      "Define small interfaces on the consumer side and pass concrete implementations in from main.",
    starterCode: `package main

import "fmt"

type Greeter interface{ Greet() string }
type HelloSOLID struct{}

func (HelloSOLID) Greet() string { return "Hello SOLID" }

func main() {
	var g Greeter = HelloSOLID{}
	fmt.Println(g.Greet())
}
`,
    solutionCode: `package main

import "fmt"

type Greeter interface{ Greet() string }
type HelloSOLID struct{}

func (HelloSOLID) Greet() string { return "Hello SOLID" }

func main() {
	var g Greeter = HelloSOLID{}
	fmt.Println(g.Greet())
}
`,
    tests: [{ id: "t1", description: "Prints Hello SOLID", type: "stdout_exact", expected: "Hello SOLID" }],
  },
  {
    id: "28-02",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Clean Architecture",
    slug: "clean-architecture",
    explanationMarkdown: `# Clean Architecture

When your business rules live inside SQL queries or HTTP handlers, switching frameworks or databases feels like open-heart surgery. Clean Architecture prevents this by organizing your codebase into concentric rings where dependencies only point inward. Your core business rules sit at the center and know nothing about the outside world.

\`\`\`
+-----------------------------------+
|  Frameworks & Drivers (HTTP, SQL) |
|  +-----------------------------+  |
|  |  Adapters (Handlers, Repos) |  |
|  |  +-----------------------+  |  |
|  |  |  Use Cases (Services) |  |  |
|  |  |  +-----------------+  |  |  |
|  |  |  | Domain Entities |  |  |  |
|  |  |  +-----------------+  |  |  |
|  |  +-----------------------+  |  |
|  +-----------------------------+  |
+-----------------------------------+
        Dependencies point INWARD ->
\`\`\`

## The Dependency Rule forbids outward imports

The single strict rule in Clean Architecture is the Dependency Rule: source code dependencies can only point inward. Your inner \`domain\` package can import the Go standard library like \`time\` or \`errors\`, but it must never import \`database/sql\`, \`net/http\`, or a third-party router.

\`\`\`go
package domain

type Order struct {
	AmountCents int
}

func (o Order) IsValid() bool {
	return o.AmountCents > 0
}
\`\`\`

Because \`Order\` has zero external imports, its validation rule runs in microseconds. You can test edge cases without starting a server, seeding a database, or mocking HTTP requests.

> **Gotcha:** Adding \`json:"amount"\` or \`db:"amount"\` struct tags directly on domain structs couples your business rules to transport formats. If your API format diverges from your database columns, use separate DTO structs in the outer layers instead.

## How outer layers talk to the core

Outer layers translate external data into domain types, call the core, and translate results back out. An HTTP handler parses JSON into a request struct, calls a use case, and writes a status code. A repository maps SQL rows into \`domain.Order\` values.

Keep your innermost domain types pure Go structs and methods. Once an outer library leaks into your domain package, every test in your core inherits that dependency.`,
    exercise: `You are extracting order validation out of an HTTP handler into a pure domain package with zero infrastructure dependencies.

1. Define an \`Order\` struct with an \`AmountCents int\` field.
2. Add an \`IsValid() bool\` method on \`Order\` that returns \`true\` when \`AmountCents > 0\`.
3. In \`main\`, create \`Order{AmountCents: 500}\` and print the result of \`IsValid()\`.

\`\`\`
Expected output:
true
\`\`\``,
    hints: [
      "Domain entities should be plain Go structs with methods that hold business rules and no external imports.",
      "Write a value receiver method `func (o Order) IsValid() bool` to check the amount.",
      "Return `o.AmountCents > 0` inside `IsValid()` and call `fmt.Println(Order{AmountCents: 500}.IsValid())`.",
    ],
    keyTakeaway:
      "Keep your domain package free of HTTP, SQL, and SDK imports so business rules stay fast to test and easy to change.",
    starterCode: `package main

import "fmt"

type Order struct{ AmountCents int }

func (o Order) IsValid() bool { return o.AmountCents > 0 }

func main() {
	fmt.Println(Order{AmountCents: 500}.IsValid())
}
`,
    solutionCode: `package main

import "fmt"

type Order struct{ AmountCents int }

func (o Order) IsValid() bool { return o.AmountCents > 0 }

func main() {
	fmt.Println(Order{AmountCents: 500}.IsValid())
}
`,
    tests: [{ id: "t1", description: "Prints true", type: "stdout_exact", expected: "true" }],
  },
  {
    id: "28-03",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Hexagonal Architecture",
    slug: "hexagonal-architecture",
    explanationMarkdown: `# Hexagonal Architecture

Your application needs to talk to Postgres in production, an in-memory map in unit tests, and maybe a gRPC client next year. Hexagonal Architecture, also called Ports and Adapters, solves this by putting your core logic behind explicit boundaries. Instead of calling Postgres directly, your core defines a **port** (a Go interface) and lets **adapters** plug into it.

| Role | Direction | Go construct | Examples |
| :--- | :--- | :--- | :--- |
| Driving adapter | Outside -> Core | Calls core methods | HTTP handler, CLI command, gRPC server |
| Port | Boundary | Go \`interface\` | \`UserPort\`, \`PaymentGateway\` |
| Driven adapter | Core -> Outside | Implements port interface | Postgres repo, Redis cache, \`MemAdapter\` |

\`\`\`go
type UserPort interface {
	Get(id int) string
}

type MemAdapter struct{}

func (MemAdapter) Get(id int) string {
	return "ada"
}
\`\`\`

## Driving vs. driven adapters

A **driving adapter** initiates an action. When a user hits \`GET /users/1\`, the HTTP handler translates the URL parameter and calls your core service. A CLI tool or message queue consumer works the exact same way.

A **driven adapter** is called by your core when it needs external state or side effects. Your core calls \`port.Get(1)\` without knowing whether \`port\` is backed by Postgres, an HTTP call, or a Go map.

> **Why it matters:** Swapping a real database for an in-memory adapter in tests means your test suite runs in milliseconds and never flakes because of a dead container.

## Keep ports focused on what the core needs

Do not mirror every method of a third-party SDK in your port interface. If your core only fetches a user name by ID, put only \`Get(id int) string\` on \`UserPort\`.

Define the port interface next to the core logic that uses it, and keep each adapter in its own package. When a new storage backend arrives, you write one new adapter and leave the core untouched.`,
    exercise: `You are building a user lookup boundary so unit tests can run without a real database.

1. Define a \`UserPort\` interface with a \`Get(id int) string\` method.
2. Implement \`UserPort\` on a \`MemAdapter\` struct that returns \`"ada"\`.
3. In \`main\`, assign \`MemAdapter{}\` to a \`UserPort\` variable and print \`port.Get(1)\`.

\`\`\`
Expected output:
ada
\`\`\``,
    hints: [
      "A port in Go is an interface, and an adapter is a struct that implements its methods.",
      "Declare `type UserPort interface{ Get(id int) string }` and a matching method on `MemAdapter`.",
      "Set `var port UserPort = MemAdapter{}` and call `fmt.Println(port.Get(1))`.",
    ],
    keyTakeaway:
      "Ports are Go interfaces owned by your core, and adapters are swappable implementations for real infrastructure or tests.",
    starterCode: `package main

import "fmt"

type UserPort interface{ Get(id int) string }
type MemAdapter struct{}

func (MemAdapter) Get(id int) string { return "ada" }

func main() {
	var port UserPort = MemAdapter{}
	fmt.Println(port.Get(1))
}
`,
    solutionCode: `package main

import "fmt"

type UserPort interface{ Get(id int) string }
type MemAdapter struct{}

func (MemAdapter) Get(id int) string { return "ada" }

func main() {
	var port UserPort = MemAdapter{}
	fmt.Println(port.Get(1))
}
`,
    tests: [{ id: "t1", description: "Prints ada", type: "stdout_exact", expected: "ada" }],
  },
  {
    id: "28-04",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Layered Architecture",
    slug: "layered-architecture",
    explanationMarkdown: `# Layered Architecture

Most production Go web services do not start with complex hexagonal diagrams. They start with three clear layers: Handler, Service, and Repository. Each layer has one job and only calls the layer directly below it, keeping HTTP parsing out of business rules and SQL queries out of handlers.

| Layer | Responsibility | Knows about |
| :--- | :--- | :--- |
| Handler (Transport) | Parse HTTP/gRPC requests, write status codes | Service layer |
| Service (Business) | Validate rules, coordinate steps | Repository layer |
| Repository (Data) | Read and write rows in DB or cache | Database driver |

\`\`\`go
func repoSave(id string) string {
	return "saved:" + id
}

func serviceSave(id string) string {
	return repoSave(id)
}
\`\`\`

## Each layer talks only to the next one down

A handler should never run a SQL query, and a repository should never return an HTTP \`400 Bad Request\`. When a request arrives, the handler decodes the input, passes clean Go values to the service, and maps any returned error to an HTTP status.

The service runs business checks and calls one or more repository functions. The repository executes the query and returns a domain value or an error.

> **Gotcha:** Skipping layers by calling the repository directly from a handler feels faster at first. Six months later, validation rules get duplicated across three handlers and nobody knows which one is the source of truth.

## When three layers are enough vs. too much

Layered architecture works well for CRUD-heavy services and small teams because every developer immediately knows where to find code. Every new feature follows the same predictable path from handler to service to repository.

If your service grows so complex that the repository layer needs to be swapped or mocked from multiple directions, you can introduce interfaces between layers later. Until then, keep each layer in its own file or package and never let layers call upward.`,
    exercise: `You are wiring a minimal two-step save flow where the service layer delegates persistence to the repository layer.

1. Define \`repoSave(id string) string\` to return \`"saved:" + id\`.
2. Define \`serviceSave(id string) string\` that calls \`repoSave(id)\`.
3. In \`main\`, call \`serviceSave("item-1")\` and print the result.

\`\`\`
Expected output:
saved:item-1
\`\`\``,
    hints: [
      "In layered architecture, the service function delegates data persistence to the repository function.",
      "Have `repoSave` prefix `\"saved:\"` to `id`, and have `serviceSave` return `repoSave(id)`.",
      "Call `fmt.Println(serviceSave(\"item-1\"))` inside `main()`.",
    ],
    keyTakeaway:
      "Layered architecture separates transport, business logic, and persistence so each layer changes independently.",
    starterCode: `package main

import "fmt"

func repoSave(id string) string    { return "saved:" + id }
func serviceSave(id string) string { return repoSave(id) }

func main() {
	fmt.Println(serviceSave("item-1"))
}
`,
    solutionCode: `package main

import "fmt"

func repoSave(id string) string    { return "saved:" + id }
func serviceSave(id string) string { return repoSave(id) }

func main() {
	fmt.Println(serviceSave("item-1"))
}
`,
    tests: [{ id: "t1", description: "Prints saved:item-1", type: "stdout_exact", expected: "saved:item-1" }],
  },
  {
    id: "28-05",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Domain-Driven Design",
    slug: "domain-driven-design",
    explanationMarkdown: `# Domain-Driven Design

Using raw \`int\` and \`string\` everywhere invites subtle bugs. Nothing stops a developer from passing a user ID into an order ID parameter, or adding \`100\` USD to \`50\` EUR as if they were the same unit. Domain-Driven Design (DDD) fixes this by modeling your domain with explicit **Value Objects** and **Entities**.

\`\`\`go
type Money struct {
	Cents    int
	Currency string
}

func (m Money) Add(o Money) Money {
	return Money{Cents: m.Cents + o.Cents, Currency: m.Currency}
}
\`\`\`

## Value Objects replace raw primitives

A Value Object has no unique ID and is defined purely by its fields. Two \`Money{Cents: 500, Currency: "USD"}\` values are equal because their contents match. In Go, value objects are small structs passed by value and never mutated in place.

When you call \`m.Add(o)\`, it returns a brand-new \`Money\` struct instead of changing \`m\`. That immutability means you can share \`Money\` across goroutines or functions without worrying about unexpected side effects.

> **Why it matters:** Storing money as \`float64\` causes rounding drift, and passing bare \`int\` loses the currency. Wrapping \`Cents\` and \`Currency\` in a \`Money\` struct makes invalid states impossible to ignore.

## Entities own identity and invariants

Unlike a Value Object, an **Entity** has a stable identity that persists even when its attributes change. A \`User\` or \`Order\` is an entity because changing a user's email does not make them a different user.

Entities and Value Objects enforce their own rules through constructors and methods. Instead of scattering \`if cents < 0\` checks across ten handlers, put the rule on the domain type once and reuse it everywhere.`,
    exercise: `You are modeling billing amounts as an immutable Value Object so prices cannot lose their currency.

1. Define a \`Money\` struct with \`Cents int\` and \`Currency string\` fields.
2. Add a value-receiver method \`Add(o Money) Money\` that returns a new \`Money\` with summed \`Cents\` and \`m.Currency\`.
3. In \`main\`, add \`Money{1000, "USD"}\` and \`Money{500, "USD"}\`, then print \`total.Cents\` and \`total.Currency\`.

\`\`\`
Expected output:
1500 USD
\`\`\``,
    hints: [
      "Value Objects in Go are immutable structs whose methods use value receivers and return a new struct.",
      "Implement `func (m Money) Add(o Money) Money` returning `Money{Cents: m.Cents + o.Cents, Currency: m.Currency}`.",
      "Call `total := Money{1000, \"USD\"}.Add(Money{500, \"USD\"})` and `fmt.Println(total.Cents, total.Currency)`.",
    ],
    keyTakeaway:
      "Model domain concepts like Money or Email as immutable Value Objects instead of raw primitives.",
    starterCode: `package main

import "fmt"

type Money struct {
	Cents    int
	Currency string
}

func (m Money) Add(o Money) Money {
	return Money{Cents: m.Cents + o.Cents, Currency: m.Currency}
}

func main() {
	total := Money{1000, "USD"}.Add(Money{500, "USD"})
	fmt.Println(total.Cents, total.Currency)
}
`,
    solutionCode: `package main

import "fmt"

type Money struct {
	Cents    int
	Currency string
}

func (m Money) Add(o Money) Money {
	return Money{Cents: m.Cents + o.Cents, Currency: m.Currency}
}

func main() {
	total := Money{1000, "USD"}.Add(Money{500, "USD"})
	fmt.Println(total.Cents, total.Currency)
}
`,
    tests: [{ id: "t1", description: "Prints 1500 USD", type: "stdout_exact", expected: "1500 USD" }],
  },
  {
    id: "28-06",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Repository Pattern",
    slug: "repository-pattern",
    explanationMarkdown: `# Repository Pattern

When SQL queries live inside your business logic, every test needs a live database and every schema tweak breaks service code. The Repository pattern puts a clean collection-like interface between your domain and your storage engine. Your service calls \`Save\` and \`Find\` without knowing if data sits in Postgres, Redis, or a Go map.

\`\`\`go
type InMemRepo struct {
	m map[int]string
}

func (r *InMemRepo) Save(id int, name string) {
	r.m[id] = name
}

func (r *InMemRepo) Find(id int) string {
	return r.m[id]
}
\`\`\`

## Speak domain terms, not SQL terms

A good repository method is named after what the business does, like \`FindByEmail\` or \`SaveOrder\`, not \`RunSelectQuery\`. It accepts and returns domain structs, hiding SQL rows, \`sql.NullString\`, and driver errors inside the repository implementation.

In Go, you often pair a repository interface in the service package with two implementations: a production Postgres repository and a lightweight \`InMemRepo\` backed by a \`map\`. Both satisfy the exact same contract.

> **Gotcha:** Returning raw \`*sql.Rows\` or ORM query builders from a repository defeats the purpose of the pattern. If the caller has to close rows or scan columns, the database has leaked out.

## Pointer receivers keep state shared

Notice that \`Save\` uses a pointer receiver \`(r *InMemRepo)\`. Even though a Go \`map\` is a reference type, using pointer receivers consistently across repository methods avoids subtle bugs when you later add a \`sync.RWMutex\` or a \`*sql.DB\` field to the struct.

Keep repository methods focused on loading and storing aggregates, and leave business decisions in the service layer.`,
    exercise: `You are writing an in-memory user repository to back fast unit tests before wiring up Postgres.

1. Define \`InMemRepo\` with a \`m map[int]string\` field.
2. Add pointer-receiver methods \`Save(id int, name string)\` and \`Find(id int) string\`.
3. In \`main\`, initialize \`InMemRepo\`, save \`1\` with \`"Gopher"\`, and print \`r.Find(1)\`.

\`\`\`
Expected output:
Gopher
\`\`\``,
    hints: [
      "Initialize the underlying map before calling `Save`, or writing to a nil map will panic.",
      "Use `r.m[id] = name` in `Save` and `return r.m[id]` in `Find`.",
      "Create `r := &InMemRepo{m: map[int]string{}}`, call `r.Save(1, \"Gopher\")`, and print `r.Find(1)`.",
    ],
    keyTakeaway:
      "Repositories hide database details behind domain-focused Save and Find methods.",
    starterCode: `package main

import "fmt"

type InMemRepo struct{ m map[int]string }

func (r *InMemRepo) Save(id int, name string) { r.m[id] = name }
func (r *InMemRepo) Find(id int) string       { return r.m[id] }

func main() {
	r := &InMemRepo{m: map[int]string{}}
	r.Save(1, "Gopher")
	fmt.Println(r.Find(1))
}
`,
    solutionCode: `package main

import "fmt"

type InMemRepo struct{ m map[int]string }

func (r *InMemRepo) Save(id int, name string) { r.m[id] = name }
func (r *InMemRepo) Find(id int) string       { return r.m[id] }

func main() {
	r := &InMemRepo{m: map[int]string{}}
	r.Save(1, "Gopher")
	fmt.Println(r.Find(1))
}
`,
    tests: [{ id: "t1", description: "Prints Gopher", type: "stdout_exact", expected: "Gopher" }],
  },
  {
    id: "28-07",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Service pattern",
    slug: "service-pattern",
    explanationMarkdown: `# Service pattern

Your handlers are growing. One function parses the HTTP request, checks business rules, calls the database, formats the response, and fires an email notification. When you need to reuse that logic in a background job or a CLI command, you have no clean way to do it. The Service pattern fixes this by moving use-case logic into a struct that any entry point can call.

| Responsibility | Lives in |
| :--- | :--- |
| Parse HTTP request, write response | Handler |
| Validate rules, coordinate steps | Service |
| Read and write rows | Repository |
| Send emails, call external APIs | Notifier / client |

\`\`\`go
type AuthService struct {
	repo   UserRepo
	mailer Mailer
}

func NewAuthService(r UserRepo, m Mailer) *AuthService {
	return &AuthService{repo: r, mailer: m}
}

func (s *AuthService) Register(email string) (string, error) {
	if err := s.repo.Save(email); err != nil {
		return "", err
	}
	s.mailer.Send("welcome", email)
	return "registered:" + email, nil
}
\`\`\`

## A service struct holds its dependencies

A service struct receives its dependencies through a constructor like \`NewAuthService\`. It never creates a database connection or HTTP client on its own. That means you can pass a real Postgres repo in production and an in-memory stub in tests with no other changes.

> **Why it matters:** When logic lives in a handler, you must start an HTTP server just to test a registration rule. When it lives in a service, you call the method directly with a stub repo.

## One method per use case

Each exported method on a service corresponds to one use case: \`Register\`, \`Login\`, \`ResetPassword\`. Methods stay focused. If you find a method calling three other service methods, that is a sign the use case should be its own service or the methods should be consolidated.

Keep services free of HTTP-specific types like \`http.Request\` or \`http.ResponseWriter\`. That boundary lets the same service serve HTTP today and gRPC or a CLI tomorrow without changes.

## Services coordinate, they do not store

A service is stateless beyond its injected dependencies. It reads from and writes to the repository, delegates side effects to injected clients, and returns a domain value or an error. Any state that needs to persist across requests belongs in the repository, not in a field on the service struct.`,
    exercise: `Create \`AuthService\` with \`Register(email string) string\` and print \`registered:a@b.com\`.`,
    hints: ["Define `type AuthService struct{}` with `Register`."],
    keyTakeaway: "Service structs encapsulate application use-cases and coordinate multiple repositories or external clients.",
    starterCode: `package main

import "fmt"

type AuthService struct{}

func (AuthService) Register(email string) string { return "registered:" + email }

func main() {
	svc := AuthService{}
	fmt.Println(svc.Register("a@b.com"))
}
`,
    solutionCode: `package main

import "fmt"

type AuthService struct{}

func (AuthService) Register(email string) string { return "registered:" + email }

func main() {
	svc := AuthService{}
	fmt.Println(svc.Register("a@b.com"))
}
`,
    tests: [{ id: "t1", description: "Prints registered:a@b.com", type: "stdout_exact", expected: "registered:a@b.com" }],
  },
  {
    id: "28-08",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Factory pattern",
    slug: "factory-pattern",
    explanationMarkdown: `# Factory pattern

You have three notification channels: email, SMS, and Slack. At startup you read a config string, and you need the right implementation wired up without an \`if-else\` chain scattered across your codebase. A factory function centralizes that decision in one place and returns a consistent interface to all callers.

| Approach | Go idiom | When to use |
| :--- | :--- | :--- |
| Simple factory function | \`NewNotifier(kind string) Notifier\` | A handful of variants, no state |
| Factory with error | \`NewNotifier(kind string) (Notifier, error)\` | Unknown kind must be reported |
| Map of constructors | \`map[string]func() Notifier\` | Many variants, runtime registration |

\`\`\`go
type Notifier interface {
	Notify(msg string)
}

type EmailNotifier struct{}
func (EmailNotifier) Notify(msg string) { fmt.Println("email:", msg) }

type SMSNotifier struct{}
func (SMSNotifier) Notify(msg string) { fmt.Println("sms:", msg) }

func NewNotifier(kind string) (Notifier, error) {
	switch kind {
	case "email":
		return EmailNotifier{}, nil
	case "sms":
		return SMSNotifier{}, nil
	}
	return nil, fmt.Errorf("unknown notifier: %s", kind)
}
\`\`\`

## Functions returning interfaces beat abstract factories

In Java or C#, the Factory pattern often involves a factory class with a \`Create\` method. Go has first-class functions, so a plain function is enough. The function accepts configuration and returns a concrete type behind an interface. The caller never imports the concrete type at all.

> **Rule of thumb:** Return an error from the factory when the kind is determined at runtime from user input or config. Return the value directly when every valid option is known at compile time (a closed enum of two or three values).

## Factories at the edge, not inside business logic

Factory calls belong in \`main\` or in an initialization layer where you know the runtime config. Keep them out of service methods. If your service calls \`NewNotifier("email")\` directly, it owns the construction logic, which makes it harder to test and impossible to override.

Pass the constructed interface to the service through the constructor. The factory runs once at startup; the interface lives for the lifetime of the program.`,
    exercise: `Write \`NewFormatter(kind string) func(string) string\` returning uppercase for \`"upper"\`.`,
    hints: ["Import `\"strings\"`.", "Switch on `kind`."],
    keyTakeaway: "Simple factory functions returning interfaces replace verbose AbstractFactory classes in Go.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func NewFormatter(kind string) func(string) string {
	if kind == "upper" {
		return strings.ToUpper
	}
	return strings.ToLower
}

func main() {
	fn := NewFormatter("upper")
	fmt.Println(fn("go"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func NewFormatter(kind string) func(string) string {
	if kind == "upper" {
		return strings.ToUpper
	}
	return strings.ToLower
}

func main() {
	fn := NewFormatter("upper")
	fmt.Println(fn("go"))
}
`,
    tests: [{ id: "t1", description: "Prints GO", type: "stdout_exact", expected: "GO" }],
  },
  {
    id: "28-09",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Singleton pattern",
    slug: "singleton-pattern",
    explanationMarkdown: `# Singleton pattern

Your application opens a database connection pool at startup. Opening that pool takes two seconds and allocates real resources. Opening it twice wastes those resources, and opening it inside every request handler is a disaster. You need exactly one instance, created on first use, shared across all callers, and safe for concurrent access.

\`\`\`go
var (
	once sync.Once
	cfg  *Config
)

func getConfig() *Config {
	once.Do(func() {
		cfg = loadFromDisk()
	})
	return cfg
}
\`\`\`

## \`sync.Once\` guarantees one initialization

\`sync.Once.Do\` runs its argument exactly once, even when hundreds of goroutines call \`Do\` at the same moment. All goroutines block until the first one finishes. After that, every call returns immediately with no lock contention. The Go memory model guarantees that every goroutine sees the fully initialized value after \`Do\` returns.

Using a plain \`if cfg == nil\` check is a data race. Using a mutex on every read is unnecessary overhead once the value is set. \`sync.Once\` threads the needle between the two.

> **Gotcha:** Once initialized, a \`sync.Once\` value can never be reset. That means tests that call \`getConfig()\` will see the first test's initialization for the rest of the test suite. If you need per-test isolation, inject the config explicitly instead of using a global singleton.

## Prefer injection over globals

The Go community's standard advice is to prefer explicit constructor injection over package-level globals. When you inject a \`*Config\` as a struct field, you can substitute a different value in tests without globals, and the dependency is visible in every function signature that uses it.

Use \`sync.Once\` when you have a genuine one-time initialization cost (opening a connection pool, loading a large lookup table) and the value is truly shared and read-only after setup. Avoid it for state that changes during the life of the program.`,
    exercise: `Initialize a singleton \`Config\` pointer using \`sync.Once\` and verify two calls return the exact same pointer.`,
    hints: ["Check `getConfig() == getConfig()`."],
    keyTakeaway: "Prefer explicit dependency injection; use `sync.Once` if lazy singleton initialization is strictly required.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

var (
	once sync.Once
	cfg  *string
)

func getConfig() *string {
	once.Do(func() {
		s := "prod"
		cfg = &s
	})
	return cfg
}

func main() {
	fmt.Printf("same=%v\\n", getConfig() == getConfig())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

var (
	once sync.Once
	cfg  *string
)

func getConfig() *string {
	once.Do(func() {
		s := "prod"
		cfg = &s
	})
	return cfg
}

func main() {
	fmt.Printf("same=%v\\n", getConfig() == getConfig())
}
`,
    tests: [{ id: "t1", description: "Prints same=true", type: "stdout_exact", expected: "same=true" }],
  },
  {
    id: "28-10",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Strategy pattern",
    slug: "strategy-pattern",
    explanationMarkdown: `# Strategy pattern

Your \`checkout\` function applies a 10% discount for regular customers, 20% for members, and no discount for guest users. Right now that logic is a long \`switch\` block inside the handler. Adding a new tier means opening the handler and risk breaking the existing cases. The Strategy pattern moves each algorithm out into its own value, so you can swap them without touching the caller.

| Approach | Go idiom | Trade-off |
| :--- | :--- | :--- |
| Interface strategy | \`type Discount interface{ Apply(int) int }\` | Explicit, testable by type |
| Function type strategy | \`type DiscountFn func(int) int\` | Lighter, composable with closures |

\`\`\`go
type DiscountFn func(price int) int

func checkout(price int, discount DiscountFn) int {
	return discount(price)
}

var memberDiscount DiscountFn = func(p int) int { return p * 80 / 100 }
var guestDiscount DiscountFn = func(p int) int { return p }
\`\`\`

## Function types are the Go-idiomatic strategy

In class-based languages, Strategy usually means a \`Discount\` interface with one method. In Go, a function type with the right signature is simpler and achieves the same goal. \`DiscountFn\` is a type, so you can define named strategies, pass them as arguments, store them in maps, and compose them.

> **Why it matters:** When you pass a strategy as a parameter instead of a \`switch\` inside the function, every new variant is a new named function. The \`checkout\` function never changes, so it can never break.

## Closures capture context

A strategy function can close over external state. A bulk discount that depends on the customer's order history can capture that context in a closure and still match the \`DiscountFn\` type signature. No extra struct fields or interface methods needed.

Pick an interface strategy when the strategy has multiple methods or needs to be identified by type assertion. Pick a function type when there is one operation and the caller only needs to invoke it.`,
    exercise: `Pass a 20% discount strategy function to \`checkout(price int, discount func(int) int)\` and print \`80\`.`,
    hints: ["Pass `func(p int) int { return p * 80 / 100 }`."],
    keyTakeaway: "In Go, a simple function type often replaces an entire Strategy interface + concrete classes.",
    starterCode: `package main

import "fmt"

func checkout(price int, discount func(int) int) int {
	return discount(price)
}

func main() {
	fmt.Println(checkout(100, func(p int) int { return p * 80 / 100 }))
}
`,
    solutionCode: `package main

import "fmt"

func checkout(price int, discount func(int) int) int {
	return discount(price)
}

func main() {
	fmt.Println(checkout(100, func(p int) int { return p * 80 / 100 }))
}
`,
    tests: [{ id: "t1", description: "Prints 80", type: "stdout_exact", expected: "80" }],
  },
  {
    id: "28-11",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Adapter pattern",
    slug: "adapter-pattern",
    explanationMarkdown: `# Adapter pattern

You chose a third-party logging SDK six months ago, and your entire codebase calls \`sdk.Logger.WriteLog(level, msg)\`. Now the SDK is abandoned and you want to swap it for a different library. Because every file imports the SDK directly, the change touches hundreds of call sites. An Adapter would have kept the blast radius to one file.

\`\`\`go
type Printer interface {
	Print(s string)
}

type Legacy struct{}

func (Legacy) OldPrint(s string) { fmt.Println("legacy:", s) }

type Adapter struct{ l Legacy }

func (a Adapter) Print(s string) { a.l.OldPrint(s) }
\`\`\`

## Define the interface you want, then adapt what you have

The key step is writing your domain interface first, without looking at the third-party SDK at all. \`Printer\` describes what your code needs. \`Adapter\` is the bridge that translates your interface into whatever the legacy type provides.

Your domain code imports only your interface. The \`Adapter\` struct is the only file that imports the third-party package. When you switch libraries, you rewrite the adapter; the rest of the codebase is untouched.

> **Why it matters:** Go's standard library uses this pattern directly. \`http.HandlerFunc\` is an adapter that lets a plain \`func(ResponseWriter, *Request)\` satisfy the \`http.Handler\` interface. You call it every time you write an HTTP handler.

## When one type must satisfy a narrower interface

Adapters also solve the reverse problem: a type with ten methods needs to satisfy a two-method interface, but its method names differ. Write a small adapter struct that holds the original type and implements the target interface by delegating to the right methods.

Keep adapters thin. If you find business logic creeping into an adapter, extract it into the service layer where it belongs and keep the adapter as pure translation.`,
    exercise: `Adapt a \`LegacyPrinter\` (\`OldPrint(s)\`) into a \`Printer\` interface (\`Print(s)\`).`,
    hints: ["Wrap `LegacyPrinter` in `PrinterAdapter` implementing `Print`."],
    keyTakeaway: "Adapters isolate third-party SDK quirks behind your own clean domain interfaces.",
    starterCode: `package main

import "fmt"

type Printer interface{ Print(s string) }
type Legacy struct{}

func (Legacy) OldPrint(s string) { fmt.Println("legacy:", s) }

type Adapter struct{ l Legacy }

func (a Adapter) Print(s string) { a.l.OldPrint(s) }

func main() {
	var p Printer = Adapter{}
	p.Print("ok")
}
`,
    solutionCode: `package main

import "fmt"

type Printer interface{ Print(s string) }
type Legacy struct{}

func (Legacy) OldPrint(s string) { fmt.Println("legacy:", s) }

type Adapter struct{ l Legacy }

func (a Adapter) Print(s string) { a.l.OldPrint(s) }

func main() {
	var p Printer = Adapter{}
	p.Print("ok")
}
`,
    tests: [{ id: "t1", description: "Prints legacy: ok", type: "stdout_exact", expected: "legacy: ok" }],
  },
  {
    id: "28-12",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Decorator pattern",
    slug: "decorator-pattern",
    explanationMarkdown: `# Decorator pattern

Your \`Fetcher\` already works. Now you need logging, then a cache, then a retry on timeout. You could add all three inside the existing \`Fetch\` method, but that mixes concerns and makes each one harder to test. The Decorator pattern lets you stack behaviors by wrapping one implementation inside another, each one implementing the exact same interface.

\`\`\`go
type Fetcher interface {
	Fetch(id string) string
}

type LogFetcher struct{ next Fetcher }

func (l LogFetcher) Fetch(id string) string {
	fmt.Println("fetching:", id)
	return l.next.Fetch(id)
}

// Stack decorators at wiring time:
// f := CacheFetcher{next: LogFetcher{next: Base{}}}
\`\`\`

## Each decorator does one thing

A logging decorator logs and delegates. A caching decorator checks the cache, delegates on a miss, and stores the result. A retry decorator retries on error. Because each wrapper implements the same interface, you can chain them in any order.

The order matters. Put the logging decorator on the outside if you want to log even on cache hits. Put the caching decorator on the outside if you want to skip the log for cached responses. Neither change requires editing the other decorator.

> **Why it matters:** Go HTTP middleware works exactly this way. \`http.Handler\` is an interface. Every middleware function takes a \`next http.Handler\` and returns a new \`http.Handler\`. You have been using the Decorator pattern every time you write middleware.

## Decorators versus inheritance

Languages with inheritance often add cross-cutting behavior through subclasses. In Go, there is no inheritance. Decorators achieve the same result through composition. Each decorator holds a \`next\` field of the interface type, so it can wrap anything that satisfies the interface, including other decorators.

Build the chain in \`main\` or in a constructor, not inside business logic. That keeps the stacking decision in one visible place.`,
    exercise: `Decorate a \`Fetcher\` with a \`LoggingFetcher\` wrapper that prints \`fetching:\` before delegating.`,
    hints: ["Store `next Fetcher` in `LoggingFetcher`."],
    keyTakeaway: "Decorators stack caching, metrics, and retries cleanly around any Go interface.",
    starterCode: `package main

import "fmt"

type Fetcher interface{ Fetch(id string) string }
type Base struct{}

func (Base) Fetch(id string) string { return "data:" + id }

type LogFetcher struct{ next Fetcher }

func (l LogFetcher) Fetch(id string) string {
	fmt.Println("fetching:", id)
	return l.next.Fetch(id)
}

func main() {
	f := LogFetcher{next: Base{}}
	fmt.Println(f.Fetch("42"))
}
`,
    solutionCode: `package main

import "fmt"

type Fetcher interface{ Fetch(id string) string }
type Base struct{}

func (Base) Fetch(id string) string { return "data:" + id }

type LogFetcher struct{ next Fetcher }

func (l LogFetcher) Fetch(id string) string {
	fmt.Println("fetching:", id)
	return l.next.Fetch(id)
}

func main() {
	f := LogFetcher{next: Base{}}
	fmt.Println(f.Fetch("42"))
}
`,
    tests: [{ id: "t1", description: "Prints fetching: 42 and data:42", type: "stdout_contains", expected: "fetching: 42\ndata:42" }],
  },
  {
    id: "28-13",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Observer pattern",
    slug: "observer-pattern",
    explanationMarkdown: `# Observer pattern

Your e-commerce service needs to send a confirmation email, update inventory, and trigger a recommendation refresh every time an order is placed. If you wire all three directly into the order handler, adding a fourth action means editing the handler again. The Observer pattern decouples the event source from its listeners so each listener can be added, removed, or replaced without touching the publisher.

\`\`\`go
type EventBus struct {
	listeners []func(event string)
}

func (b *EventBus) Subscribe(fn func(string)) {
	b.listeners = append(b.listeners, fn)
}

func (b *EventBus) Publish(event string) {
	for _, fn := range b.listeners {
		fn(event)
	}
}
\`\`\`

## Two Go implementations: callbacks and channels

Go offers two natural ways to implement Observer. A slice of callbacks is the simplest: iterate and call each function. A fanout channel is the right choice when observers run concurrently or when producers and consumers are in different goroutines.

| Approach | When to use |
| :--- | :--- |
| \`[]func(string)\` slice | Same goroutine, simple synchronous fan-out |
| Buffered channels per subscriber | Concurrent subscribers, backpressure matters |

For most in-process use cases, a callback slice is enough and avoids the channel management overhead.

> **Gotcha:** If a subscriber panics, it will crash the loop and skip the remaining observers. In production code, recover inside each \`fn\` call or run each observer in a deferred closure with a recover guard.

## Registration and lifecycle

Observers are usually registered at startup. If your design needs dynamic subscribe and unsubscribe, store listeners by a key (a function pointer or a string name) in a \`map\` and delete the entry to unsubscribe.

Keep the publisher ignorant of what subscribers do. The publisher emits an event string or a struct; it never imports the subscriber packages. That separation lets you add a Slack notification subscriber without the order service knowing Slack exists.`,
    exercise: `Notify 2 registered observer callbacks when \`"price_drop"\` fires.`,
    hints: ["Loop over `observers` slice and invoke each callback."],
    keyTakeaway: "Slices of callbacks or fan-out channels implement Observer cleanly in Go.",
    starterCode: `package main

import "fmt"

func main() {
	observers := []func(string){
		func(e string) { fmt.Println("obs1:", e) },
		func(e string) { fmt.Println("obs2:", e) },
	}
	for _, fn := range observers {
		fn("price_drop")
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	observers := []func(string){
		func(e string) { fmt.Println("obs1:", e) },
		func(e string) { fmt.Println("obs2:", e) },
	}
	for _, fn := range observers {
		fn("price_drop")
	}
}
`,
    tests: [{ id: "t1", description: "Notifies both observers", type: "stdout_contains", expected: "obs1: price_drop\nobs2: price_drop" }],
  },
  {
    id: "28-14",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Dependency injection",
    slug: "arch-dependency-injection",
    explanationMarkdown: `# Dependency injection

You have a service that sends a welcome email on registration. Inside the method you call \`smtp.Dial("mail.company.com")\` directly. Now every test sends a real email, every CI run needs a mail server, and switching to SendGrid means hunting through your business logic. Dependency injection solves this by giving the service what it needs through its constructor instead of letting it reach out and grab it.

\`\`\`go
type Mailer interface {
	Send(to, subject string) error
}

type UserService struct {
	repo   UserRepo
	mailer Mailer
}

func NewUserService(r UserRepo, m Mailer) *UserService {
	return &UserService{repo: r, mailer: m}
}
\`\`\`

## Constructor injection is the Go standard

Go applications wire dependencies in \`main\` (or in a dedicated \`cmd\` package) by creating concrete types and passing them to constructors. The business logic receives interfaces and never calls \`new\` or a factory for its own dependencies.

\`\`\`go
// main.go
repo := postgres.NewUserRepo(db)
mailer := sendgrid.NewMailer(apiKey)
svc := NewUserService(repo, mailer)
\`\`\`

The dependency graph is visible in one place. The compiler catches a missing argument. No runtime reflection, no config files, no magic.

> **Why it matters:** When \`UserService\` accepts a \`Mailer\` interface, your test passes a \`FakeMailer\` that records calls. No network, no credentials, and your test runs in microseconds instead of seconds.

## Avoid global state and \`init()\`

Package-level \`var db *sql.DB\` and wiring inside \`init()\` make the dependency graph implicit. Tests that run in parallel can interfere with each other through shared globals. When you wire through constructors, each test creates its own service with its own stubs.

If your dependency graph grows large, tools like \`google/wire\` generate the \`main\` wiring code from annotations at compile time. That is still explicit, compile-time injection, just with less boilerplate.`,
    exercise: `Wire \`Repo\` into \`NewService(r Repo)\` in \`main()\` and print \`ready\`.`,
    hints: ["Pass `Repo{}` to `NewService`."],
    keyTakeaway: "Explicit constructor wiring in `main()` keeps your dependency graph visible and compile-time checked.",
    starterCode: `package main

import "fmt"

type Repo struct{}
type Service struct{ repo Repo }

func NewService(r Repo) *Service { return &Service{repo: r} }

func main() {
	s := NewService(Repo{})
	fmt.Println("ready", s != nil)
}
`,
    solutionCode: `package main

import "fmt"

type Repo struct{}
type Service struct{ repo Repo }

func NewService(r Repo) *Service { return &Service{repo: r} }

func main() {
	s := NewService(Repo{})
	fmt.Println("ready", s != nil)
}
`,
    tests: [{ id: "t1", description: "Prints ready true", type: "stdout_exact", expected: "ready true" }],
  },
  {
    id: "28-15",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Functional options pattern",
    slug: "functional-options-pattern",
    explanationMarkdown: `# Functional options pattern

Your server constructor takes a port, a timeout, and a TLS certificate. You want sensible defaults for all three, but callers should be able to override any subset without passing empty values or nil pointers. Traditional builders work, but Go has a cleaner idiom: functions that modify configuration and are themselves passed as variadic arguments.

\`\`\`go
type Server struct {
	Port    int
	Timeout time.Duration
}

type Option func(*Server)

func WithPort(p int) Option {
	return func(s *Server) { s.Port = p }
}

func WithTimeout(d time.Duration) Option {
	return func(s *Server) { s.Timeout = d }
}

func NewServer(opts ...Option) *Server {
	s := &Server{Port: 8080, Timeout: 30 * time.Second}
	for _, opt := range opts {
		opt(s)
	}
	return s
}
\`\`\`

## Why \`...Option\` beats positional arguments

A constructor with five parameters forces every caller to pass five values, even if only one changes. With functional options, the caller passes zero options for defaults or three options to override three settings. Order does not matter because each \`Option\` modifies the field it owns.

> **Rule of thumb:** Use functional options when your constructor has more than two or three parameters, or when the parameters have sensible defaults and most callers never override them. Use plain struct literals when most fields are always set.

## Naming and discoverability

Prefix option functions with \`With\` so they group together in autocomplete: \`WithPort\`, \`WithTimeout\`, \`WithLogger\`. Return \`Option\` from them so the type signature is uniform and the caller can build a list of options dynamically.

Each \`Option\` is a closure. The \`WithPort(9090)\` call returns a function that closes over \`9090\`. That function is later applied inside \`NewServer\`. No global state, no builder struct, and callers who never need a custom port never mention it.

## Validation happens after all options apply

Apply every option first, then run validation on the final \`Server\` struct. If conflicting options were passed, validation catches the problem. That design prevents individual options from throwing errors, keeping the API clean.`,
    exercise: `Implement \`NewServer(opts ...Option)\` with \`WithPort(p int)\` and print \`port=9090\`.`,
    hints: ["Define `type Option func(*Server)`.", "Apply each `opt(s)` in a loop."],
    keyTakeaway: "Functional options (`WithTimeout`, `WithLogger`) make public Go APIs extensible without breaking existing callers.",
    starterCode: `package main

import "fmt"

type Server struct{ Port int }
type Option func(*Server)

func WithPort(p int) Option {
	return func(s *Server) { s.Port = p }
}

func NewServer(opts ...Option) *Server {
	s := &Server{Port: 8080}
	for _, opt := range opts {
		opt(s)
	}
	return s
}

func main() {
	s := NewServer(WithPort(9090))
	fmt.Printf("port=%d\\n", s.Port)
}
`,
    solutionCode: `package main

import "fmt"

type Server struct{ Port int }
type Option func(*Server)

func WithPort(p int) Option {
	return func(s *Server) { s.Port = p }
}

func NewServer(opts ...Option) *Server {
	s := &Server{Port: 8080}
	for _, opt := range opts {
		opt(s)
	}
	return s
}

func main() {
	s := NewServer(WithPort(9090))
	fmt.Printf("port=%d\\n", s.Port)
}
`,
    tests: [{ id: "t1", description: "Prints port=9090", type: "stdout_exact", expected: "port=9090" }],
  },
  {
    id: "28-16",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Builder pattern",
    slug: "builder-pattern",
    explanationMarkdown: `# Builder pattern

You are constructing SQL queries programmatically. Some queries have a \`WHERE\` clause, some have \`ORDER BY\`, and some have both. If you try to build the string in one constructor call, you end up with a parameter list that grows every time a new clause type is needed. The Builder pattern chains method calls on a struct, accumulating state, and produces the final object on a dedicated \`Build()\` call.

\`\`\`go
type QueryBuilder struct {
	table string
	where string
	limit int
}

func (q *QueryBuilder) From(t string) *QueryBuilder { q.table = t; return q }
func (q *QueryBuilder) Where(c string) *QueryBuilder { q.where = c; return q }
func (q *QueryBuilder) Limit(n int) *QueryBuilder   { q.limit = n; return q }

func (q *QueryBuilder) Build() string {
	s := "SELECT * FROM " + q.table
	if q.where != "" {
		s += " WHERE " + q.where
	}
	if q.limit > 0 {
		s += fmt.Sprintf(" LIMIT %d", q.limit)
	}
	return s
}
\`\`\`

## Pointer receivers enable method chaining

Each method must use a pointer receiver (\`*QueryBuilder\`) and return \`*QueryBuilder\` to chain. With a value receiver, the method works on a copy, so the next call in the chain sees the original empty struct. This is the most common mistake when first writing Builders in Go.

> **Gotcha:** Chaining returns the same pointer each time, so a builder is not safe to use from multiple goroutines without a mutex. If you need concurrent builds, construct one builder per goroutine.

## \`Build()\` is where validation lives

Accumulate state freely through the method chain, but validate in \`Build()\`. Missing required fields, conflicting options, or values out of range all become errors returned by \`Build()\`. That way each individual method stays simple and the error surface is concentrated in one place.

## Builders vs functional options

Use a Builder when the construction is a multi-step process that resembles a DSL (SQL, HTML, protocol buffers). Use functional options when you are configuring a single struct at startup. Builders shine when the intermediate state has meaning (you can preview a partial query); functional options shine when every caller just wants a configured value with minimal ceremony.`,
    exercise: `Build a chainable \`QueryBuilder\` (\`.From("users").Limit(10).Build()\`) printing \`SELECT * FROM users LIMIT 10\`.`,
    hints: ["Return `*QueryBuilder` from `From` and `Limit`."],
    keyTakeaway: "Use Builders for multi-step DSLs (like SQL builders); prefer struct literals or Functional Options for config.",
    starterCode: `package main

import "fmt"

type QueryBuilder struct {
	table string
	limit int
}

func (q *QueryBuilder) From(t string) *QueryBuilder { q.table = t; return q }
func (q *QueryBuilder) Limit(n int) *QueryBuilder  { q.limit = n; return q }
func (q *QueryBuilder) Build() string {
	return fmt.Sprintf("SELECT * FROM %s LIMIT %d", q.table, q.limit)
}

func main() {
	sql := (&QueryBuilder{}).From("users").Limit(10).Build()
	fmt.Println(sql)
}
`,
    solutionCode: `package main

import "fmt"

type QueryBuilder struct {
	table string
	limit int
}

func (q *QueryBuilder) From(t string) *QueryBuilder { q.table = t; return q }
func (q *QueryBuilder) Limit(n int) *QueryBuilder  { q.limit = n; return q }
func (q *QueryBuilder) Build() string {
	return fmt.Sprintf("SELECT * FROM %s LIMIT %d", q.table, q.limit)
}

func main() {
	sql := (&QueryBuilder{}).From("users").Limit(10).Build()
	fmt.Println(sql)
}
`,
    tests: [{ id: "t1", description: "Prints SQL query", type: "stdout_exact", expected: "SELECT * FROM users LIMIT 10" }],
  },
  {
    id: "28-17",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "CQRS",
    slug: "cqrs",
    explanationMarkdown: `# CQRS

Your API serves millions of reads per second, but writes happen once per minute. Indexing every field for fast reads makes writes slow. Full normalization helps writes but makes complex joins crawl. Command Query Responsibility Segregation (CQRS) solves this by using separate models: Commands change state, Queries read optimized projections. Each side is tuned for its access pattern.

| Side | Responsibility | Storage | Shape |
| :--- | :--- | :--- | :--- |
| Command | Validate, enforce rules, write | Normalized, append-only | Domain entities |
| Query | Read fast, no business rules | Denormalized, indexed | Flat views or caches |

\`\`\`go
type DepositCmd struct{ AccountID string; Cents int }

func HandleDeposit(cmd DepositCmd) error {
	// validate, write to event log
	return appendEvent(cmd.AccountID, "deposited", cmd.Cents)
}

func QueryBalance(id string) int {
	// read from materialized view or cache
	return balanceCache[id]
}
\`\`\`

## Commands validate and mutate, queries just read

A Command is an imperative instruction: \`DepositMoney\`, \`PlaceOrder\`, \`CancelSubscription\`. The command handler validates business rules, enforces constraints, and writes changes. It returns success or an error. It never returns domain data for display.

A Query is a request for information: \`GetBalance\`, \`ListOrders\`. The query handler reads from a projection built for speed (a Redis cache, a denormalized table, or an in-memory index). It never writes anything.

> **Why it matters:** When writes append events to a log and reads hit a precomputed table, you can scale each side independently. The read side can run on ten replicas; the write side can enforce constraints on a single primary.

## Projections turn events into views

The query side does not read from the same tables the command side writes. Instead, a background process reads the event log and updates a projection: a denormalized table, a Redis hash, or an Elasticsearch index. Each projection is built for one query shape.

That separation lets you add new read models without touching the write side. Need a full-text search view? Add a new projection consumer that feeds Elasticsearch. The command handler has no idea it exists.`,
    exercise: `Separate a \`DepositCmd\` write handler from a \`GetBalanceQuery\` read handler and print \`500\`.`,
    hints: ["Mutate state in `HandleDeposit`, read in `QueryBalance`."],
    keyTakeaway: "CQRS lets you scale and optimize read projections independently from transactional write models.",
    starterCode: `package main

import "fmt"

func main() {
	balance := 0
	handleDeposit := func(cents int) { balance += cents }
	queryBalance := func() int { return balance }

	handleDeposit(500)
	fmt.Println(queryBalance())
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	balance := 0
	handleDeposit := func(cents int) { balance += cents }
	queryBalance := func() int { return balance }

	handleDeposit(500)
	fmt.Println(queryBalance())
}
`,
    tests: [{ id: "t1", description: "Prints 500", type: "stdout_exact", expected: "500" }],
  },
  {
    id: "28-18",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "Event sourcing",
    slug: "event-sourcing",
    explanationMarkdown: `# Event sourcing

Your accounting system needs a full audit log. With a traditional "latest state" database, you overwrite the balance on every deposit or withdrawal. When a customer disputes a charge, you have no history to replay. Event Sourcing solves this by never updating rows in place. Instead, you append an immutable event for every change, and you derive current state by replaying the event log from the beginning.

\`\`\`go
type EventKind string

const (
	Deposited  EventKind = "deposited"
	Withdrawn  EventKind = "withdrawn"
)

type Event struct {
	Kind  EventKind
	Delta int
}

func Replay(events []Event) int {
	balance := 0
	for _, e := range events {
		balance += e.Delta
	}
	return balance
}
\`\`\`

## The event log is the source of truth

Rows in a "current state" table are a cache derived from history. With event sourcing, the event log IS the data. You can always delete and rebuild any projection from scratch by replaying events from the beginning.

Each event describes something that already happened, stated in the past tense: \`OrderPlaced\`, \`PaymentFailed\`, \`ItemShipped\`. Events are immutable. You never update or delete them.

> **Why it matters:** You get a free audit trail with zero extra code. You can replay events to any point in time to debug a production issue or run what-if analyses on historical data.

## Snapshots prevent slow replays

Replaying ten events is instant. Replaying ten million events is not. Snapshot the aggregate state periodically (after every 1000 events, or once per day) and store the snapshot alongside the event log. On load, find the latest snapshot and replay only the events that came after it.

\`\`\`go
type Snapshot struct {
	Balance    int
	AfterEvent int // index of last replayed event
}
\`\`\`

## Event sourcing pairs naturally with CQRS

The write side appends events. The read side consumes events from the log and updates projections. Each projection is built for a specific query. Because events are immutable and ordered, projections can be rebuilt deterministically whenever the read model changes.

Event sourcing adds complexity: out-of-order events, schema evolution of old events, and eventual consistency between the write and read sides. It pays for itself when you need a complete audit trail, time-travel debugging, or independent scaling of reads and writes.`,
    exercise: `Replay \`+100, -30, +50\` events to reconstruct account balance \`120\`.`,
    hints: ["Fold over the slice of events starting from `0`."],
    keyTakeaway: "Event sourcing gives you a complete audit log and time-travel state reconstruction by replaying immutable events.",
    starterCode: `package main

import "fmt"

type Event struct{ Delta int }

func main() {
	events := []Event{{100}, {-30}, {50}}
	balance := 0
	for _, ev := range events {
		balance += ev.Delta
	}
	fmt.Println("balance:", balance)
}
`,
    solutionCode: `package main

import "fmt"

type Event struct{ Delta int }

func main() {
	events := []Event{{100}, {-30}, {50}}
	balance := 0
	for _, ev := range events {
		balance += ev.Delta
	}
	fmt.Println("balance:", balance)
}
`,
    tests: [{ id: "t1", description: "Prints balance: 120", type: "stdout_exact", expected: "balance: 120" }],
  },
];
