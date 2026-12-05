import type { Lesson } from "@/types/curriculum";

export const MODULE_28_LESSONS: Lesson[] = [
  {
    id: "28-01",
    moduleId: "28-software-architecture-and-design-patterns",
    title: "SOLID Principles",
    slug: "solid-principles",
    explanationMarkdown: `# SOLID Principles

SOLID is five principles for structuring code. Each principle helps you change one part without rewriting the rest. One package or struct should do one job. One function should not import a database driver, format JSON, and send emails all at once. A test also should not need a running database only to test logic.

| Letter | Principle | How it looks in Go |
| :--- | :--- | :--- |
| S | Single Responsibility | One package or struct does one job |
| O | Open-Closed | Add behavior with new implementations of an interface |
| L | Liskov Substitution | Each implementation follows the rules of the interface |
| I | Interface Segregation | Tiny interfaces with one or two methods |
| D | Dependency Inversion | Main code uses interfaces, not concrete types |

\`\`\`go
type Notifier interface {
	Send(msg string) error
}

type AlertService struct {
	notifier Notifier
}
\`\`\`

## What small interfaces are in Go

An interface is a type that lists methods. A type satisfies an interface by having those methods. Go calls this an implicit interface. You do not write an \`implements\` keyword. In class-based languages, SOLID often leads to deep inheritance trees and dozens of files. Go does not use inheritance here.

The caller should define the interface. The caller is the code that uses the type. If your service only needs to read a greeting, accept a one-method \`Greeter\` interface. Do not accept a ten-method \`UserManager\` struct. A small interface is easier to fake in tests. A fake is a test type that gives fixed results. A small interface also breaks less when other methods change.

> **Why it matters:** If a function accepts a concrete \`*sql.DB\` or \`*http.Client\`, each unit test must start real infrastructure. If it accepts a tiny interface, you can pass an in-memory stub in two lines. A stub is a simple test type that stores data in memory.

## How dependency inversion works

Dependency Inversion means business logic does not import or create low-level drivers directly. Your service asks for an interface in its constructor or in its struct fields. A constructor is a function that creates a struct and returns it. Your \`main\` function creates the real Postgres or SMTP client. \`main\` passes that client to the service.

When you change a third-party vendor, the core logic does not change. When you add a mock for tests, the core logic does not change. Keep interfaces small. Define each interface where it is used. Create concrete types in \`main\` and pass them in.`,
    exercise: `Write a \`Greeter\` interface and use it in \`main\`.

1. Define a \`Greeter\` interface with a single \`Greet() string\` method.
2. Implement \`Greet()\` on a \`HelloSOLID\` struct so it returns \`"Hello SOLID"\`.
3. Assign \`HelloSOLID{}\` to a variable of type \`Greeter\` in \`main\` and print the result of \`g.Greet()\`.

\`\`\`
Expected output:
Hello SOLID
\`\`\``,
    hints: [
      "Use a Go interface so the caller does not name the concrete struct directly.",
      "Declare `type Greeter interface{ Greet() string }` and implement `Greet() string` on `HelloSOLID`.",
      "In `main()`, write `var g Greeter = HelloSOLID{}` and pass `g.Greet()` to `fmt.Println`.",
    ],
    keyTakeaway:
      "Define small interfaces where they are used and pass real implementations in from main.",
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

Clean Architecture organizes code into rings. A ring is one layer around the next layer. Dependencies only point inward. A dependency is code that a package imports and uses. Your core business rules sit in the center ring. The center does not import code from the outer rings. You can change a framework or a database without changing the center.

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

## What the Dependency Rule is

Dependencies can only point inward. Your inner \`domain\` package can import Go standard packages such as \`time\` or \`errors\`. It must never import \`database/sql\`, \`net/http\`, or a third-party router. A router is a package that sends HTTP requests to handlers.

\`\`\`go
package domain

type Order struct {
	AmountCents int
}

func (o Order) IsValid() bool {
	return o.AmountCents > 0
}
\`\`\`

\`Order\` has no external imports. Its validation rule runs in microseconds. You can test special cases without starting a server. You do not need to fill a database with test data. You do not need to mock HTTP requests. To mock is to replace a real system with a test type.

> **Gotcha:** Do not put \`json:"amount"\` or \`db:"amount"\` tags on domain structs. A tag tells a package how to map a field. These tags tie business rules to API and database formats. If your API format differs from your database columns, use separate DTO structs in the outer layers. A DTO is a struct that only carries data between layers.

## How outer layers use the core

Outer layers change external data into domain types. They call the core. They change the result back for outside use. An HTTP handler parses JSON into a request struct. It calls a use case. A use case is one job the program must do. The handler writes a status code. A repository maps SQL rows into \`domain.Order\` values.

Keep domain types as plain Go structs and methods. Do not import outer libraries in the domain package. If you import an outer library there, each core test also needs that library.`,
    exercise: `Write order validation in a plain \`Order\` type with no external imports.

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
      "Keep the domain package free of HTTP, SQL, and SDK imports so business rules stay fast to test.",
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

Hexagonal Architecture is also called Ports and Adapters. It puts core logic behind clear boundaries. A port is a Go interface that the core defines. An adapter is code that implements a port. The core does not call Postgres directly. An adapter calls Postgres for the core. In tests, a different adapter can use an in-memory map. A map is a Go type that stores key and value pairs.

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

## What driving and driven adapters are

A **driving adapter** starts an action from outside the core. An HTTP handler is a driving adapter. For \`GET /users/1\`, the handler reads the URL parameter \`1\`. It calls your core service. A CLI tool works the same way. A message queue consumer also works the same way.

A **driven adapter** is called by the core. The core calls it when it needs outside data or an outside action. Your core calls \`port.Get(1)\`. The core does not know if \`port\` uses Postgres, an HTTP call, or a Go map.

> **Why it matters:** In tests, you can replace a real database with an in-memory adapter. Tests run in milliseconds. Tests do not fail because a database container stopped.

## How to keep a port small

Do not copy every method of a third-party SDK into your port interface. If the core only needs a user name by ID, put only \`Get(id int) string\` on \`UserPort\`.

Define the port interface next to the core code that uses it. Keep each adapter in its own package. For a new storage backend, write one new adapter. Leave the core unchanged.`,
    exercise: `Write a \`UserPort\` interface and an in-memory adapter for it.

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
      "A port is a Go interface defined by the core, and an adapter is code that implements it.",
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

Layered Architecture splits a web service into three layers. The layers are Handler, Service, and Repository. Each layer does one job. Each layer only calls the layer directly below it. The Handler parses HTTP input. The Service holds business rules. The Repository runs SQL queries. A business rule is a condition the program must follow, such as a valid price.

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

## How each layer calls the next layer

A handler must never run a SQL query. A repository must never return an HTTP \`400 Bad Request\`. When a request arrives, the handler decodes the input. It passes clean Go values to the service. It maps a returned error to an HTTP status code.

The service runs business checks. It calls one or more repository functions. The repository runs the query. It returns a domain value or an error. A domain value is a value from your program's subject area, such as an \`Order\`.

> **Gotcha:** Do not skip layers. Do not call the repository directly from a handler. That may feel faster at first. Later, three handlers may each hold a copy of the same validation rule. No handler is then the one correct place for the rule.

## When to use three layers

Use three layers for services with many CRUD operations and for small teams. CRUD means create, read, update, and delete. Each developer knows where to find the code. Each new feature follows the same path: handler, service, repository.

If the service grows and the repository must be swapped or mocked in tests from several places, you can add interfaces between layers later. Until then, keep each layer in its own file or package. Never let a layer call upward.`,
    exercise: `Write a service function that calls a repository function.

1. Define \`repoSave(id string) string\` to return \`"saved:" + id\`.
2. Define \`serviceSave(id string) string\` that calls \`repoSave(id)\`.
3. In \`main\`, call \`serviceSave("item-1")\` and print the result.

\`\`\`
Expected output:
saved:item-1
\`\`\``,
    hints: [
      "Use the service function to call the repository function, which stores the data.",
      "Have `repoSave` prefix `\"saved:\"` to `id`, and have `serviceSave` return `repoSave(id)`.",
      "Call `fmt.Println(serviceSave(\"item-1\"))` inside `main()`.",
    ],
    keyTakeaway:
      "Layered Architecture separates transport, business logic, and storage so each layer can change alone.",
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

Domain-Driven Design (DDD) models a subject area with clear types. It uses **Value Objects** and **Entities**. A value object holds a value, such as money. An entity is a thing with its own identity, such as a user. Raw \`int\` and \`string\` values can cause bugs. Code can pass a user ID where an order ID is required. Code can add \`100\` USD to \`50\` EUR as if both use the same unit.

\`\`\`go
type Money struct {
	Cents    int
	Currency string
}

func (m Money) Add(o Money) Money {
	return Money{Cents: m.Cents + o.Cents, Currency: m.Currency}
}
\`\`\`

## What a Value Object is

A Value Object has no unique ID. Its fields define it. Two \`Money{Cents: 500, Currency: "USD"}\` values are equal because their fields match. In Go, use a small struct for a value object. Pass it by value. Do not change the original in place.

\`m.Add(o)\` returns a new \`Money\` struct. It does not change \`m\`. This is immutability. Immutable means the original value does not change. You can share a \`Money\` value across goroutines or functions. A goroutine is a Go function that runs at the same time as other code.

> **Why it matters:** A \`float64\` can cause rounding errors over time. A bare \`int\` loses the currency. A \`Money\` struct holds both \`Cents\` and \`Currency\`. Invalid values are then easy to see at the type.

## What an Entity is

An **Entity** has a stable identity. The identity stays the same when fields change. \`User\` and \`Order\` are entities. Changing a user's email does not make a different user.

Entities and Value Objects hold their own rules in constructors and methods. A constructor is a function that creates a valid value. Do not repeat \`if cents < 0\` checks in ten handlers. Put the rule on the domain type once. Reuse it everywhere.`,
    exercise: `Write a \`Money\` value object and add two values.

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
      "Use immutable Value Objects such as Money instead of raw int and string values.",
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

The Repository pattern puts an interface between your domain and your storage. Storage can be Postgres, Redis, or a Go map. Your service calls \`Save\` and \`Find\`. It does not write SQL. Tests can use a Go map and do not need a live database. A schema change also does not break service code. A schema is the structure of database tables and columns.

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

## How to name repository methods

Name a repository method after the business action. Use names such as \`FindByEmail\` or \`SaveOrder\`. Do not use a name such as \`RunSelectQuery\`. The method accepts and returns domain structs. It hides SQL rows, \`sql.NullString\`, and driver errors inside the repository code.

In Go, define a repository interface in the service package. Write two implementations. Use a Postgres repository in production. Use a small \`InMemRepo\` backed by a \`map\` in tests. Both implementations follow the same interface rules.

> **Gotcha:** Do not return raw \`*sql.Rows\` or ORM query builders from a repository. ORM means object-relational mapping. It maps database rows to Go values. If the caller must close rows or scan columns, database details have moved outside the repository.

## How pointer receivers work here

\`Save\` uses a pointer receiver \`(r *InMemRepo)\`. A pointer receiver lets a method change the struct itself. Even though a Go \`map\` is a reference type, use pointer receivers on all repository methods. This avoids bugs if you later add a \`sync.RWMutex\` or a \`*sql.DB\` field to the struct. A mutex is a lock that stops goroutines from changing shared data at the same time.

Keep repository methods to loading and storing aggregates. An aggregate is a group of related domain values treated as one unit, such as an order and its items. Leave business decisions in the service layer.`,
    exercise: `Write an in-memory repository with \`Save\` and \`Find\`.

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
      "A repository hides database details behind domain methods such as Save and Find.",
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

The Service pattern moves use-case logic into a service struct. A use case is one job the program must do, such as registering a user. A handler parses HTTP input and writes the HTTP response. A service checks rules and coordinates steps. A repository reads and writes data. Any entry point can call the service. An entry point can be an HTTP handler, a background job, or a CLI command. A CLI is a program you run with text commands.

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

## How a service struct gets its dependencies

A service struct receives its dependencies through a constructor such as \`NewAuthService\`. A dependency is code the service needs, such as a repository or a mailer. The service never creates a database connection or HTTP client on its own. Pass a real Postgres repo in production. Pass an in-memory stub in tests. A stub is a simple test type that gives fixed results.

> **Why it matters:** If logic lives in a handler, you must start an HTTP server to test a registration rule. If logic lives in a service, you call the method directly with a stub repo.

## How to write one method per use case

Write one exported method for each use case: \`Register\`, \`Login\`, \`ResetPassword\`. Keep each method focused on one job. If one method calls three other service methods, split the use case into its own service or combine the methods.

Keep HTTP types out of services. Do not use \`http.Request\` or \`http.ResponseWriter\` in a service. The same service can then serve HTTP today and gRPC or a CLI later. gRPC is a system for calling functions in another program over a network.

## What a service does not store

A service holds no changing state except its injected dependencies. It reads from and writes to the repository. It passes side effects to injected clients. A side effect is an action outside the function, such as sending email. It returns a domain value or an error. Data that must persist across requests belongs in the repository. Do not store it in a field on the service struct.`,
    exercise: `Write an \`AuthService\` with a \`Register\` method.

1. Define \`type AuthService struct{}\`.
2. Add method \`Register(email string) string\` that returns \`"registered:" + email\`.
3. In \`main\`, create \`AuthService{}\` and print \`svc.Register("a@b.com")\`.`,
    hints: [
      "Use an empty struct named `AuthService`.",
      "Add `func (AuthService) Register(email string) string` and return `\"registered:\" + email`.",
      "Call `fmt.Println(svc.Register(\"a@b.com\"))` in `main()`.",
    ],
    keyTakeaway: "A service struct holds one use case and coordinates repositories and external clients.",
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

A factory function creates one of several types and returns it as an interface. At startup, code reads a config string, such as \`"email"\`, \`"sms"\`, or \`"slack"\`. Calling code does not need an \`if-else\` chain in many places. The factory makes the choice in one place. All callers get the same interface.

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

## How to use a plain factory function in Go

In Java or C#, a factory often uses a factory class with a \`Create\` method. Go does not need a class for this. A plain function is enough because Go treats functions as values. The function accepts the kind. It returns a concrete type as an interface. The caller does not import the concrete type.

> **Rule of thumb:** Return an error when the kind comes from user input or config at runtime. Runtime means while the program runs. Return only the value when all valid options are known at compile time. Compile time means while Go builds the program. A closed enum of two or three values is one example. An enum is a named list of choices.

## When to call a factory

Call the factory in \`main\` or in startup code that knows the runtime config. Do not call it inside service methods. If a service calls \`NewNotifier("email")\` directly, the service creates its own dependency. Tests then cannot replace it.

Pass the interface to the service through its constructor. The factory runs once at startup. The program uses the interface until it ends.`,
    exercise: `Write \`NewFormatter(kind string) func(string) string\`.

1. Import \`"strings"\` and \`"fmt"\`.
2. If \`kind\` is \`"upper"\`, return \`strings.ToUpper\`.
3. Return \`strings.ToLower\` for other values.
4. In \`main\`, call \`NewFormatter("upper")\` and print the result of applying it to \`"go"\`.`,
    hints: [
      "Use `strings.ToUpper` for `\"upper\"` and `strings.ToLower` for other kinds.",
      "Write `if kind == \"upper\" { return strings.ToUpper }`.",
      "Return `strings.ToLower` after the `if`, and call `fmt.Println(fn(\"go\"))` in `main()`.",
    ],
    keyTakeaway: "In Go, a simple factory function that returns an interface replaces a factory class.",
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

A singleton is one instance shared by all callers. A database connection pool holds connections that the program can reuse. Opening the pool takes two seconds. Opening it twice wastes resources. You create the one instance on first use. All callers share that instance. Concurrent access must be safe. Concurrent means goroutines run at the same time.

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

## What \`sync.Once\` does

\`sync.Once.Do\` runs its function exactly once. This holds even when hundreds of goroutines call \`Do\` at the same moment. Other goroutines block until the first call finishes. Block means wait. After that, each call returns at once. There is no lock contention. Contention is waiting for the same lock. The Go memory model is the set of rules for what goroutines can see. It ensures each goroutine sees the fully initialized value after \`Do\` returns.

A plain \`if cfg == nil\` check is a data race. A data race is two goroutines with unsynchronized read and write access to the same data. It is a bug. A mutex on every read adds cost after the value is set. A mutex is a lock that lets only one goroutine change shared data at a time.

> **Gotcha:** You cannot reset a \`sync.Once\` value after initialization. Tests that call \`getConfig()\` see the first test's value for the rest of the test suite. If each test needs its own value, inject the config explicitly. Do not use a global singleton.

## When to use injection instead of a global

Prefer explicit constructor injection over package-level globals. Injection means passing a value into a struct or function. When you inject a \`*Config\` as a struct field, you can use a different value in tests. You do not need globals. The dependency is visible in each function signature that uses it.

Use \`sync.Once\` only for a real one-time cost, such as opening a connection pool or loading a large lookup table. The value must be shared and read-only after setup. Do not use it for state that changes while the program runs.`,
    exercise: `Write a singleton with \`sync.Once\` and check that two calls return the same pointer.

1. Declare package variables \`once sync.Once\` and \`cfg *string\`.
2. In \`getConfig()\`, call \`once.Do\` with a function that sets \`cfg\` to a pointer to \`"prod"\`.
3. Return \`cfg\` from \`getConfig()\`.
4. In \`main\`, print \`"same=%v"\` with \`getConfig() == getConfig()\`.`,
    hints: [
      "Use package variables `once sync.Once` and `cfg *string`.",
      "Call `once.Do(func() { ... })` and set `cfg = &s` inside it, where `s` is `\"prod\"`.",
      "Return `cfg` and print `getConfig() == getConfig()` with `fmt.Printf(\"same=%v\\n\", ...)`.",
    ],
    keyTakeaway: "Prefer explicit injection, and use `sync.Once` only when lazy one-time initialization is required.",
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

The Strategy pattern puts each algorithm in its own value. The caller passes the value it wants. The caller does not change when you add a new value. For example, \`checkout\` can apply a 10% discount for regular customers. It can apply 20% for members. It can apply no discount for guest users. Do not put all three choices in one long \`switch\` block inside the handler. A switch block chooses one case by comparing a value.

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

## How to use a function type as a strategy

In class-based languages, Strategy usually uses a \`Discount\` interface with one method. In Go, use a function type with the right signature. A signature is the parameter types and return type of a function. \`DiscountFn\` is a named function type. You can define named strategies with it. You can pass them as arguments. You can store them in maps. You can combine them.

> **Why it matters:** Pass a strategy as a parameter. Do not use a \`switch\` inside the function. Each new variant is then one new named function. The \`checkout\` function does not change. It cannot break from a new variant.

## What a closure is in a strategy

A closure is a function that uses variables from the code around it. A strategy function can use such variables. For example, a bulk discount can use the customer's order history. It keeps that history in the closure. It still matches the \`DiscountFn\` signature. You need no extra struct fields or interface methods.

Use an interface strategy when the strategy has multiple methods. Use an interface strategy when code must identify the strategy by type assertion. Type assertion checks the concrete type held in an interface value. Use a function type when there is one operation and the caller only needs to call it.`,
    exercise: `Pass a 20% discount function to \`checkout\`.

1. Write \`checkout(price int, discount func(int) int) int\` that returns \`discount(price)\`.
2. In \`main\`, call \`checkout(100, ...)\`.
3. Pass \`func(p int) int { return p * 80 / 100 }\` as the discount.
4. Print the result.`,
    hints: [
      "Use a function value for the 20% discount.",
      "Pass `func(p int) int { return p * 80 / 100 }` as the second argument.",
      "Print `checkout(100, func(p int) int { return p * 80 / 100 })` with `fmt.Println`.",
    ],
    keyTakeaway: "In Go, a function type often replaces a Strategy interface and its concrete types.",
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

An adapter changes one interface into another interface. Your code uses your interface. The adapter calls a third-party library. For example, your code calls \`sdk.Logger.WriteLog(level, msg)\` in many files. If you replace that library, each file must change. With an adapter, only the adapter file must change. An SDK is a set of packages and tools from a third-party provider.

\`\`\`go
type Printer interface {
	Print(s string)
}

type Legacy struct{}

func (Legacy) OldPrint(s string) { fmt.Println("legacy:", s) }

type Adapter struct{ l Legacy }

func (a Adapter) Print(s string) { a.l.OldPrint(s) }
\`\`\`

## How to write an adapter

Write your domain interface first. Do not look at the third-party SDK while you write it. \`Printer\` describes what your code needs. \`Adapter\` changes calls to \`Printer\` into calls that the legacy type provides. A legacy type is older code you still use.

Your domain code imports only your interface. Only the file with \`Adapter\` imports the third-party package. When you switch libraries, rewrite the adapter. The rest of the code does not change.

> **Why it matters:** Go's standard library uses adapters. \`http.HandlerFunc\` lets a plain \`func(ResponseWriter, *Request)\` satisfy the \`http.Handler\` interface. You use it each time you write an HTTP handler.

## When to use an adapter for a narrower interface

Use an adapter when a type has ten methods but must satisfy a two-method interface. The method names may also differ. Write a small adapter struct. It holds the original type. It implements the target interface. Each method calls the matching method on the original type. To delegate is to pass the call to another type.

Keep adapters small. Do not put business logic in an adapter. Put business logic in the service layer. Keep the adapter to translation only.`,
    exercise: `Write an adapter from \`Legacy\` to \`Printer\`.

1. Define \`Printer\` with \`Print(s string)\`.
2. Define \`Legacy\` with \`OldPrint(s string)\` that prints \`"legacy:"\` and \`s\`.
3. Define \`Adapter\` with field \`l Legacy\`.
4. Add \`Print(s string)\` on \`Adapter\` that calls \`a.l.OldPrint(s)\`.
5. In \`main\`, assign \`Adapter{}\` to a \`Printer\` variable and call \`p.Print("ok")\`.`,
    hints: [
      "Use a struct `Adapter` with field `l Legacy`.",
      "Implement `func (a Adapter) Print(s string) { a.l.OldPrint(s) }`.",
      "Write `var p Printer = Adapter{}` and call `p.Print(\"ok\")` in `main()`.",
    ],
    keyTakeaway: "An adapter hides third-party library details behind your own interface.",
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

The Decorator pattern wraps one implementation inside another. Each wrapper implements the same interface as the inner code. You can add logging, then a cache, then a retry on timeout. Each behavior stays in its own wrapper. Do not put all three inside the existing \`Fetch\` method. That mixes separate jobs and makes each job harder to test.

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

## How each decorator does one job

A logging decorator logs and then delegates. To delegate is to pass the call to the next implementation. A caching decorator checks the cache. On a miss, it delegates and stores the result. A retry decorator retries on error. Each wrapper implements the same interface. You can chain them in any order.

Order matters. Put logging outside the cache if you want to log even on cache hits. Put the cache outside logging if you want no log for cached responses. You do not need to edit the other decorator.

> **Why it matters:** Go HTTP middleware works this way. \`http.Handler\` is an interface. Each middleware function takes a \`next http.Handler\` and returns a new \`http.Handler\`. Middleware is code that runs before or after a handler.

## Decorators without inheritance

Languages with inheritance often add shared behavior through subclasses. Go has no inheritance. Decorators get the same result through composition. Composition means a struct holds another value and uses it. Each decorator holds a \`next\` field of the interface type. It can wrap any type that satisfies the interface, including other decorators.

Build the chain in \`main\` or in a constructor. Do not build it inside business logic. The full chain is then visible in one place.`,
    exercise: `Wrap a \`Fetcher\` with logging.

1. Define \`Fetcher\` with \`Fetch(id string) string\`.
2. Define \`Base\` so \`Fetch\` returns \`"data:" + id\`.
3. Define \`LogFetcher\` with field \`next Fetcher\`.
4. In \`LogFetcher.Fetch\`, print \`"fetching:"\` and \`id\`, then return \`l.next.Fetch(id)\`.
5. In \`main\`, set \`f := LogFetcher{next: Base{}}\` and print \`f.Fetch("42")\`.`,
    hints: [
      "Store the next implementation in field `next Fetcher`.",
      "Print with `fmt.Println(\"fetching:\", id)` before you call `l.next.Fetch(id)`.",
      "Write `f := LogFetcher{next: Base{}}` and `fmt.Println(f.Fetch(\"42\"))` in `main()`.",
    ],
    keyTakeaway: "Decorators add logging, caching, and retries around any Go interface.",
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

The Observer pattern separates an event source from its listeners. A listener is code that runs when an event occurs. For example, placing an order can send a confirmation email. It can update inventory. It can start a recommendation refresh. If all three actions live in the order handler, a fourth action means editing the handler again. With Observer, you add, remove, or replace a listener without changing the publisher. The publisher is the code that sends the event.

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

## What callbacks and channels are in Go

Go has two common ways to implement Observer. A callback is a function passed to other code. A slice of callbacks is the simplest way. Iterate over the slice and call each function. A channel is a Go type for sending values between goroutines. Fan-out means one publisher sends one event to many listeners. Use channels when observers run at the same time. Use channels when producers and consumers are in different goroutines. A producer sends values. A consumer receives values.

| Approach | When to use |
| :--- | :--- |
| \`[]func(string)\` slice | Same goroutine, simple synchronous fan-out |
| Buffered channels per subscriber | Concurrent subscribers, backpressure matters |

Synchronous means the calls finish one after another. Buffered means the channel can hold values before a receiver takes them. Backpressure means a slow receiver limits how fast a sender can send. For most in-process use cases, a slice of callbacks is enough. In-process means the code runs in one program. A callback slice also avoids channel management cost.

> **Gotcha:** If a subscriber panics, the loop crashes and skips the remaining observers. A panic is a runtime failure that stops the program. In production code, use \`recover\` inside each \`fn\` call. Or run each observer in a closure with a \`defer\` and a \`recover\` guard. \`recover\` stops a panic and returns its value.

## How registration works

Register observers at startup in most designs. If listeners must subscribe and unsubscribe while the program runs, store them in a \`map\`. Use a key for each listener, such as a function pointer or a string name. Delete the map entry to unsubscribe.

The publisher must not know what subscribers do. It sends an event string or a struct. It never imports subscriber packages. You can add a Slack notification subscriber. The order service does not need to know Slack exists.`,
    exercise: `Notify two observer callbacks with \`"price_drop"\`.

1. Define \`observers\` as a slice of \`func(string)\` with two functions.
2. The first function prints \`"obs1:"\` and the event.
3. The second function prints \`"obs2:"\` and the event.
4. Loop over \`observers\` and call each function with \`"price_drop"\`.`,
    hints: [
      "Use a slice value `[]func(string)` for `observers`.",
      "Loop with `for _, fn := range observers`.",
      "Call `fn(\"price_drop\")` inside the loop.",
    ],
    keyTakeaway: "Use a slice of callbacks or fan-out channels to implement Observer in Go.",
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

Dependency injection passes the code a service needs into its constructor. The service does not create that code itself. For example, a service must not call \`smtp.Dial("mail.company.com")\` inside its method. That call sends a real email in each test. Each CI run also needs a mail server. CI means continuous integration, where a system builds and tests code automatically. Changing to SendGrid then means searching business logic for the call. With injection, \`main\` creates the mailer and passes it to the service.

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

## How constructor injection works in Go

Constructor injection is the standard way in Go. Wire dependencies in \`main\` or in a dedicated \`cmd\` package. Create concrete types there. Pass them to constructors. Business logic receives interfaces. It never calls \`new\` or a factory to create its own dependencies. To wire is to connect each dependency to the code that uses it.

\`\`\`go
// main.go
repo := postgres.NewUserRepo(db)
mailer := sendgrid.NewMailer(apiKey)
svc := NewUserService(repo, mailer)
\`\`\`

The full dependency graph is visible in one place. A graph is the set of dependencies and how they connect. The compiler catches a missing argument. You need no runtime reflection, config files, or hidden setup. Reflection is code that inspects or changes types while the program runs.

> **Why it matters:** \`UserService\` accepts a \`Mailer\` interface. Your test passes a \`FakeMailer\` that records calls. The test needs no network and no credentials. It runs in microseconds instead of seconds.

## What to avoid: globals and \`init()\`

Do not use package-level \`var db *sql.DB\`. Do not wire dependencies inside \`init()\`. \`init()\` is a function Go runs before \`main\`. These choices hide the dependency graph. Parallel tests can interfere through shared globals. Parallel means tests run at the same time. When you wire through constructors, each test creates its own service and its own stubs.

If the dependency graph grows large, \`google/wire\` can generate the \`main\` wiring code. It uses annotations at compile time. An annotation is a marker in code that a tool reads. The wiring is still explicit and checked at compile time. There is only less boilerplate code to write by hand.`,
    exercise: `Pass a \`Repo\` to \`NewService\` in \`main\`.

1. Define \`Service\` with field \`repo Repo\`.
2. Write \`NewService(r Repo) *Service\` that returns \`&Service{repo: r}\`.
3. In \`main\`, call \`NewService(Repo{})\`.
4. Print \`"ready"\` and whether the returned pointer is not nil.`,
    hints: [
      "Pass a `Repo{}` value to `NewService`.",
      "Write `func NewService(r Repo) *Service { return &Service{repo: r} }`.",
      "Call `s := NewService(Repo{})` and print `\"ready\"` with `s != nil`.",
    ],
    keyTakeaway: "Constructor wiring in `main()` keeps dependencies visible and checked at compile time.",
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

Functional options let callers set optional configuration. A server may need a port, a timeout, and a TLS certificate. The constructor sets sensible defaults for all three. A caller can override any subset. The caller passes no empty values and no nil pointers for options it does not change. Each option is a function that changes one field. Callers pass these functions as variadic arguments. Variadic means the function accepts zero or more values of one type.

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

## Why \`...Option\` works well

A constructor with five parameters forces each caller to pass five values. That holds even if only one value changes. With functional options, a caller passes zero options to use defaults. It passes three options to override three settings. Order does not matter. Each \`Option\` changes only the field it owns.

> **Rule of thumb:** Use functional options when a constructor has more than two or three parameters. Use them when parameters have sensible defaults and most callers never override them. Use plain struct literals when most fields are always set.

## How to name option functions

Start each option function name with \`With\`. Examples are \`WithPort\`, \`WithTimeout\`, and \`WithLogger\`. Names with the same start group together in autocomplete. Each function returns \`Option\`. The signature is then the same for all options. A caller can build a list of options in code.

Each \`Option\` is a closure. A closure is a function that uses a variable from the code around it. \`WithPort(9090)\` returns a function that uses \`9090\`. \`NewServer\` applies that function later. There is no global state and no builder struct. Callers that need no custom port never mention it.

## When validation runs

Apply all options first. Then validate the final \`Server\` struct. Validation checks that values are correct and do not conflict. If conflicting options were passed, validation catches the problem. Individual options do not return errors. The API stays small.`,
    exercise: `Write \`NewServer\` with a \`WithPort\` option.

1. Define \`type Option func(*Server)\`.
2. Write \`WithPort(p int) Option\` that sets \`s.Port = p\` in the returned function.
3. Write \`NewServer(opts ...Option) *Server\` with default port \`8080\`.
4. In \`NewServer\`, loop over \`opts\` and call \`opt(s)\` for each one.
5. In \`main\`, call \`NewServer(WithPort(9090))\` and print \`"port=%d"\` with the port.`,
    hints: [
      "Define `type Option func(*Server)`.",
      "Return `func(s *Server) { s.Port = p }` from `WithPort(p int)`.",
      "Start with `s := &Server{Port: 8080}`, loop with `for _, opt := range opts { opt(s) }`, and print with `fmt.Printf(\"port=%d\\n\", s.Port)`.",
    ],
    keyTakeaway: "Functional options such as `WithTimeout` and `WithLogger` add settings without breaking existing callers.",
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

The Builder pattern builds a value in steps. You call methods in a chain on one struct. Each method stores one part of the result. A final \`Build()\` call produces the finished value. For example, a SQL query can have a \`WHERE\` clause. It can have an \`ORDER BY\` clause. It can have both. One constructor call with all parts would need a longer parameter list each time a new clause type is added.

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

## How pointer receivers make chaining work

Each method must use a pointer receiver \`(*QueryBuilder)\`. It must return \`*QueryBuilder\`. A pointer receiver changes the original struct. The next call in the chain then sees the stored values. A value receiver works on a copy. The next call would see the original empty struct. This is the most common mistake in Go builders.

> **Gotcha:** Chaining returns the same pointer each time. A builder is not safe to use from multiple goroutines without a mutex. A mutex is a lock for shared data. If goroutines must build at the same time, create one builder per goroutine.

## How \`Build()\` works

Store values through the method chain. Validate in \`Build()\`. Validation checks required fields, conflicting options, and values out of range. \`Build()\` returns errors for these problems. Each other method stays simple. Errors come from one place.

## When to use a Builder instead of functional options

Use a Builder for a multi-step process that resembles a DSL. A DSL is a small language for one job, such as SQL, HTML, or protocol buffers. Use functional options to configure one struct at startup. A Builder helps when the steps between calls have meaning, such as a partial query you can preview. Functional options help when each caller wants one configured value with little extra code.`,
    exercise: `Write a chainable \`QueryBuilder\`.

1. Define \`QueryBuilder\` with fields \`table string\` and \`limit int\`.
2. Add \`From(t string) *QueryBuilder\` that stores \`t\` and returns the builder.
3. Add \`Limit(n int) *QueryBuilder\` that stores \`n\` and returns the builder.
4. Add \`Build() string\` that returns \`"SELECT * FROM %s LIMIT %d"\` with \`table\` and \`limit\`.
5. In \`main\`, call \`(&QueryBuilder{}).From("users").Limit(10).Build()\` and print it.`,
    hints: [
      "Use a pointer receiver and return `*QueryBuilder` from `From` and `Limit`.",
      "Write `func (q *QueryBuilder) From(t string) *QueryBuilder { q.table = t; return q }`.",
      "Write `return fmt.Sprintf(\"SELECT * FROM %s LIMIT %d\", q.table, q.limit)` in `Build()`.",
    ],
    keyTakeaway: "Use a Builder for multi-step DSLs such as SQL, and struct literals or functional options for config.",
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

CQRS means Command Query Responsibility Segregation. It uses separate models for writes and reads. Commands change state. Queries read data. Each side uses storage tuned for its job. For example, an API can serve millions of reads per second and one write per minute. Indexing every field makes writes slow. Full normalization helps writes. Normalization means splitting data into tables with little repetition. It makes complex joins slow. A join combines rows from two or more tables.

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

## What commands and queries do

A command is an instruction to change state: \`DepositMoney\`, \`PlaceOrder\`, \`CancelSubscription\`. The command handler validates business rules. It enforces constraints. It writes changes. It returns success or an error. It never returns domain data for display.

A query is a request for information: \`GetBalance\`, \`ListOrders\`. The query handler reads from a projection. A projection is data built for fast reads. It can be a Redis cache, a denormalized table, or an in-memory index. The query handler never writes anything.

> **Why it matters:** Writes can append events to a log. Reads can use a precomputed table. You can scale each side alone. The read side can run on ten replicas. A replica is a copy of the read data on another server. The write side can enforce constraints on a single primary. A primary is the one server that accepts writes.

## What projections are

The query side does not read the same tables the command side writes. A background process reads the event log. It updates a projection. The projection can be a denormalized table, a Redis hash, or an Elasticsearch index. Each projection is built for one query shape.

You can add new read models without changing the write side. For a full-text search view, add a new projection consumer. It feeds Elasticsearch. The command handler does not know it exists.`,
    exercise: `Separate the write from the read and print the balance.

1. Set \`balance := 0\` in \`main\`.
2. Define \`handleDeposit\` as a function that adds its \`cents int\` argument to \`balance\`.
3. Define \`queryBalance\` as a function that returns \`balance\`.
4. Call \`handleDeposit(500)\`.
5. Print \`queryBalance()\`.`,
    hints: [
      "Change balance in `handleDeposit`. Read balance in `queryBalance`.",
      "Write `handleDeposit := func(cents int) { balance += cents }`.",
      "Write `queryBalance := func() int { return balance }` and print `queryBalance()`.",
    ],
    keyTakeaway: "CQRS scales and tunes read projections apart from write models.",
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

Event Sourcing stores each change as an immutable event. Immutable means the event does not change after it is added. The program does not update rows in place. It appends one event for each change. It derives current state by replaying the event log from the beginning. An audit log is a record of changes for checking later. A traditional database stores only the latest state. It overwrites the balance on each deposit or withdrawal. It keeps no history of past changes.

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

## What the event log stores

Rows in a "current state" table are a cache. A cache is stored data copied for faster access. The cache comes from history. With event sourcing, the event log is the data. You can delete a projection and rebuild it. Replay the events from the beginning to rebuild it. A projection is data built for fast reads.

Each event describes something that already happened. Write the name in the past tense: \`OrderPlaced\`, \`PaymentFailed\`, \`ItemShipped\`. Events are immutable. Never update or delete them.

> **Why it matters:** The event log is an audit trail with no extra code. You can replay events to any point in time. You can debug a production issue. You can run what-if analyses on historical data.

## How snapshots work

Replaying ten events is instant. Replaying ten million events is not instant. Take a snapshot of the aggregate state at regular times. Do this after every 1000 events, or once per day. An aggregate is a group of related values treated as one unit. Store the snapshot with the event log. On load, find the latest snapshot. Replay only the events after that snapshot.

\`\`\`go
type Snapshot struct {
	Balance    int
	AfterEvent int // index of last replayed event
}
\`\`\`

## How Event Sourcing works with CQRS

The write side appends events. The read side reads events from the log. It updates projections. Each projection is built for one specific query. Events are immutable and ordered. Deterministic means the same events give the same result each time. You can rebuild projections the same way each time the read model changes.

Event Sourcing adds complexity. Events can arrive out of order. Old event schemas can change over time. A schema is the structure of stored data. The write side and read side can differ for a short time. This is eventual consistency. Use Event Sourcing when you need a complete audit trail. Use it for time-travel debugging. Use it to scale reads and writes apart.`,
    exercise: `Replay events to get the balance \`120\`.

1. Define \`Event\` with field \`Delta int\`.
2. Create a slice with \`Event{100}\`, \`Event{-30}\`, and \`Event{50}\`.
3. Set \`balance := 0\`.
4. Loop over the events and add each \`Delta\` to \`balance\`.
5. Print \`"balance:"\` and \`balance\`.`,
    hints: [
      "Start from `balance := 0` and add each event in order.",
      "Loop with `for _, ev := range events` and write `balance += ev.Delta`.",
      "Print with `fmt.Println(\"balance:\", balance)`.",
    ],
    keyTakeaway: "Event Sourcing replays immutable events to rebuild state and keep a complete audit log.",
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
