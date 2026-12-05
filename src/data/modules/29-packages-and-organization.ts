import type { Lesson } from "@/types/curriculum";

export const MODULE_29_LESSONS: Lesson[] = [
  {
    id: "29-01",
    moduleId: "29-packages-and-organization",
    title: "Project Layout: cmd, internal, pkg",
    slug: "project-layout-cmd-internal-pkg",
    explanationMarkdown: `# Project Layout: cmd, internal, pkg

A Go project layout separates three kinds of code. A program you build and run is called a binary. The \`cmd\` folder holds binaries. The \`internal\` folder holds code that only your own module can import. The \`pkg\` folder holds code that other modules can import.

| Path | Package name | Who may import it |
| :--- | :--- | :--- |
| \`cmd/api/\` | \`main\` | no one. It builds a program |
| \`internal/order/\` | \`order\` | only code inside this module |
| \`pkg/money/\` | \`money\` | any module that imports it |

## What cmd is

\`cmd\` is not a package. It is a folder that holds one folder for each program. Each folder inside \`cmd\` is its own \`package main\`. You build each \`package main\` folder on its own:

\`\`\`go
// cmd/api/main.go
package main

func main() {
	run()
}
\`\`\`

\`go build ./cmd/api\` builds one program. \`go build ./cmd/worker\` builds a second program from the same repo. Separate folders mean the worker program does not include the API flags and routes in its binary.

Keep \`main\` small. Parse flags. Read the config. Build the real objects. Call one function. Return. Put code that makes decisions in a library package. A test can call a library package. A test cannot easily call \`main\`.

## What internal is

\`internal/\` is the one part of this layout that the compiler checks. The compiler is the program that builds your code. A package inside \`internal\` can only be imported by code in the directory above \`internal\`, and in folders inside that directory. Inside one module, this means your own code can import it. Code outside the module cannot import \`github.com/acme/shop/internal/storage\`.

Use \`internal/\` for code that will change. Other people are not meant to depend on this code. You can rename, split, or delete these packages. This is not a breaking change.

> **Rule of thumb:** put code in \`internal/\` if you would not write a changelog entry for a change to it.

## What pkg is

\`pkg/\` has no meaning to the compiler. The compiler does not check this folder. \`pkg/\` is a convention. It means: other modules may import this package. Many Go repos do not use \`pkg/\` at all. They put public packages at the module root.

A public package is a package that other modules can import. Create \`pkg/\` only when you want other teams to import the code. A \`pkg/utils\` package is a warning sign. It usually means code was put there because it had no real home.

## When to add each folder

Do not create this full layout on day one. A module with one binary and five packages can use a few top-level folders. Add \`cmd/\` when you get a second binary. Add \`internal/\` when a package becomes code that only your module should use. Move \`money\` into \`pkg/\` on the day someone else asks to import it.

Add folders when the code needs them. Do not create folders for code that does not exist yet. Empty folders made "just in case" fill with files that no one owns.

Use one folder under \`cmd\` for each binary. Put code under \`internal\` if you will not support it for a year. Keep all other code at the top level until a real caller outside the module needs it.`,
    exercise: `Write \`layout.lines()\` so it prints a folder layout as text lines.

1. Keep the \`dir\` and \`layout\` structs as they are.
2. Make \`layout.lines()\` return the module path first. Then return one line for each directory.
3. Each directory line is two spaces, the path with a trailing \`/\` padded to 18 characters, a space, then the kind text.
4. Print one line for each entry with \`fmt.Println\`.

\`\`\`
Expected output:
github.com/acme/shop
  cmd/api/           package main
  cmd/worker/        package main
  internal/order/    private to the module
  internal/storage/  private to the module
  pkg/money/         public, no promise
\`\`\``,
    hints: [
      "Use `fmt.Sprintf` to build one line. Use `%-18s` to left-align the path in 18 characters.",
      "Start the slice with `l.module`. Then use `append` to add one formatted line for each `d` in `l.dirs`.",
      "Write the line with `fmt.Sprintf(\"  %-18s %s\", d.path+\"/\", d.kind)`.",
    ],
    keyTakeaway:
      "`cmd/` holds programs to build, `internal/` holds code only your module can import, and `pkg/` holds code you allow other modules to import.",
    starterCode: `package main

import "fmt"

type dir struct {
	path string
	kind string
}

type layout struct {
	module string
	dirs   []dir
}

func (l layout) lines() []string {
	// TODO: append one formatted line per directory in l.dirs
	return []string{l.module}
}

func main() {
	l := layout{
		module: "github.com/acme/shop",
		dirs: []dir{
			{"cmd/api", "package main"},
			{"cmd/worker", "package main"},
			{"internal/order", "private to the module"},
			{"internal/storage", "private to the module"},
			{"pkg/money", "public, no promise"},
		},
	}
	for _, line := range l.lines() {
		fmt.Println(line)
	}
}
`,
    solutionCode: `package main

import "fmt"

type dir struct {
	path string
	kind string
}

type layout struct {
	module string
	dirs   []dir
}

func (l layout) lines() []string {
	out := []string{l.module}
	for _, d := range l.dirs {
		out = append(out, fmt.Sprintf("  %-18s %s", d.path+"/", d.kind))
	}
	return out
}

func main() {
	l := layout{
		module: "github.com/acme/shop",
		dirs: []dir{
			{"cmd/api", "package main"},
			{"cmd/worker", "package main"},
			{"internal/order", "private to the module"},
			{"internal/storage", "private to the module"},
			{"pkg/money", "public, no promise"},
		},
	}
	for _, line := range l.lines() {
		fmt.Println(line)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the module path and each directory line",
        type: "stdout_exact",
        expected:
          "github.com/acme/shop\n  cmd/api/           package main\n  cmd/worker/        package main\n  internal/order/    private to the module\n  internal/storage/  private to the module\n  pkg/money/         public, no promise",
      },
    ],
  },
  {
    id: "29-02",
    moduleId: "29-packages-and-organization",
    title: "Exported vs Unexported",
    slug: "exported-vs-unexported",
    explanationMarkdown: `# Exported vs Unexported

In Go, an exported name can be used by code in other packages. An unexported name can only be used by code in the same package. Go uses the first letter of the name to decide this. Go has no \`public\` or \`private\` keyword.

| Declaration | Visible outside the package? |
| :--- | :--- |
| \`type Order struct\` | yes |
| \`func NewOrder()\` | yes |
| \`Order.Total\` | yes |
| \`type order struct\` | no |
| \`func newOrder()\` | no |
| \`Order.total\` | no |

## What exported and unexported mean

An identifier is a name you declare, such as a type name or a function name. An identifier that starts with an uppercase letter is exported. An identifier that starts with a lowercase letter or an underscore is unexported. This rule applies to types, functions, methods, struct fields, constants, and package-level variables.

\`\`\`go
package billing

type Invoice struct {
	ID    string // exported
	total int    // unexported
}

func NewInvoice(id string, total int) Invoice {
	return Invoice{ID: id, total: total}
}
\`\`\`

Code in another package can write \`inv.ID\`. It can call \`billing.NewInvoice\`. It cannot write \`inv.total\`. The compiler rejects this code. No cast makes it legal.

## The package is the boundary

Unexported does not mean private to the struct. Every function in \`package billing\` can read \`inv.total\`. This includes plain functions that are not methods. The rule applies to the whole package directory.

One directory equals one package. If you split a package into two packages, the two halves can no longer share unexported fields. Code in one half now needs an exported method to read a field in the other half.

## Common mistake: json.Marshal skips unexported fields

\`encoding/json\` is in another package. So \`json.Marshal\` skips every lowercase field. It does not return an error. You get \`{"ID":"inv_1"}\` and you lose the other data. This is a common way to lose data in an API response.

> **Gotcha:** \`fmt.Println(inv)\` still prints unexported fields. \`fmt\` uses reflection to do this. Reflection can read values. It cannot give your code the right to name the field. A printed field does not mean callers can use it.

## How to use a method to expose a value

Keep the data unexported. Then write one small exported method that returns a safe form of the data.

\`\`\`go
func (i Invoice) TotalCents() int { return i.total }

func (i Invoice) Redacted() string {
	return "invoice " + i.ID
}
\`\`\`

Now you can change how \`total\` is stored. Callers do not need to change. You can also add validation in the method later.

Write new types and fields with a lowercase first letter. When code in another package needs one, change the first letter to uppercase in the same commit that adds the caller. A commit is one saved change. This way you only export names that real code needs.

Keep data lowercase. Export methods that do something. Do not export fields that callers can overwrite.`,
    exercise: `Write code that lists each field of a \`Config\` struct. Show if the field is exported or unexported.

1. Keep the \`Config\` struct and its \`Redacted\` method.
2. Use \`reflect.TypeOf(c)\` and loop over \`t.NumField()\`.
3. For each field, print the name padded to 9 columns, the type padded to 6 columns, then \`exported\` or \`unexported\`. A field is exported when \`f.PkgPath\` is empty.
4. Print \`redacted=\` followed by \`c.Redacted()\`.

\`\`\`
Expected output:
Host      string exported
Port      int    exported
password  string unexported
debug     bool   unexported
redacted=localhost:5432
\`\`\``,
    hints: [
      "Use `reflect.TypeOf(c)` to get the type. Use `NumField()` and `Field(i)` to loop over the fields in source order.",
      "`f.PkgPath` is the empty string for an exported field. Test this with `if f.PkgPath != \"\"`.",
      "Write the row with `fmt.Printf(\"%-9s %-6s %s\\n\", f.Name, f.Type, visibility)`.",
    ],
    keyTakeaway:
      "A name that starts with an uppercase letter is exported, and a name that starts with a lowercase letter is unexported.",
    starterCode: `package main

import "fmt"

type Config struct {
	Host     string
	Port     int
	password string
	debug    bool
}

func (c Config) Redacted() string {
	return fmt.Sprintf("%s:%d", c.Host, c.Port)
}

func main() {
	c := Config{Host: "localhost", Port: 5432, password: "s3cret", debug: true}

	// TODO: list every field with its visibility, then print the redacted form

	fmt.Println("redacted=" + c.Redacted())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"reflect"
)

type Config struct {
	Host     string
	Port     int
	password string
	debug    bool
}

func (c Config) Redacted() string {
	return fmt.Sprintf("%s:%d", c.Host, c.Port)
}

func main() {
	c := Config{Host: "localhost", Port: 5432, password: "s3cret", debug: true}

	t := reflect.TypeOf(c)
	for i := 0; i < t.NumField(); i++ {
		f := t.Field(i)
		visibility := "exported"
		if f.PkgPath != "" {
			visibility = "unexported"
		}
		fmt.Printf("%-9s %-6s %s\\n", f.Name, f.Type, visibility)
	}

	fmt.Println("redacted=" + c.Redacted())
}
`,
    tests: [
      {
        id: "t1",
        description: "Reports the visibility of each field and the redacted form",
        type: "stdout_exact",
        expected:
          "Host      string exported\nPort      int    exported\npassword  string unexported\ndebug     bool   unexported\nredacted=localhost:5432",
      },
    ],
  },
  {
    id: "29-03",
    moduleId: "29-packages-and-organization",
    title: "Import Cycles and Dependency Direction",
    slug: "import-cycles-and-dependency-direction",
    explanationMarkdown: `# Import Cycles and Dependency Direction

An import cycle is when two packages import each other. For example, \`order\` imports \`notify\` to send a receipt. \`notify\` imports \`order\` because its function takes an \`order.Order\`. Each file compiles on its own. Together they do not build.

\`\`\`
order -> notify -> order   // import cycle not allowed
\`\`\`

## Why Go rejects an import cycle

Go builds each package once. It builds packages in dependency order. A dependency is a package that another package imports. To build \`order\`, Go must first build \`notify\`. To build \`notify\`, Go must first build \`order\`. There is no first step. So Go cannot build either package.

Some languages allow cycles. They load modules at runtime, when the program runs. Go does not do this. Go checks the import graph before it builds anything. This is one reason Go builds stay fast.

## Common mistake: a shared type is in the wrong package

The most common cause is a shared type in the package that uses it most. A shared type is a type that two packages both need. \`notify\` needs \`Order\`. So \`Order\` is in \`order\`. So \`notify\` imports \`order\`. So \`order\` cannot import \`notify\`.

Use one of these three fixes, in this order of preference:

1. Move the type that both packages need into a third package. The third package imports neither package.
2. Let the consumer define the interface. Let the provider implement the interface.
3. Merge the two packages into one package, if they are really one idea.

Option 2 keeps all imports pointing in one direction. You will use Option 2 most often.

## How to use an interface owned by the consumer

The consumer is the package that needs a service. The provider is the package that gives the service. \`order\` needs to send a receipt. It does not need to know that email exists. So \`order\` declares the shape it needs:

\`\`\`go
package order

type Notifier interface {
	Receipt(orderID string, cents int) error
}

type Service struct {
	notifier Notifier
}
\`\`\`

\`notify\` implements that method on its own type. It never imports \`order\`. \`order\` no longer appears in any signature that \`notify\` must match. Go interfaces are satisfied in this way: a type implements an interface if it has the right methods. You do not need to register the type.

Now \`cmd\` imports \`order\`. \`cmd\` also imports \`notify\`. No package imports back.

> **Rule of thumb:** if two packages import each other, move the shared type to a package that both packages can import. Do not move the logic up.

You can also remove a cycle by moving all shared types into \`internal/types\`. This is a bad fix. Every package then imports \`types\`. The package names stop meaning anything. \`types\` slowly becomes the whole program. Move a type to a new package only when both sides genuinely own it jointly, meaning both packages need it as part of their own work.

## How to set the import direction

Imports should point in one direction. \`cmd\` imports services. Services import domain code. Domain code imports nothing from this repo.

Do not import a package that is higher in this list. That import starts a cycle. Fix the direction now. It is much harder to fix after ten more packages depend on it.

When two packages need each other, put the shared type in a third package. Or put an interface in the caller, meaning the package that needs the service.`,
    exercise: `Write the two parts that remove the import cycle between \`order\` and \`notify\`.

1. Keep the \`Notifier\` interface and the \`Service\` struct. \`Service\` holds a \`Notifier\`.
2. Implement \`Receipt(orderID string, cents int) error\` on \`EmailNotifier\`. Make it print \`email: order <id> total <cents>\`.
3. Make \`Service.Place\` call the notifier first. Return any error. Then print \`placed <id>\`.
4. Keep the two graph lines already in \`main\`. Then place order \`A-1001\` for \`4599\` cents.

\`\`\`
Expected output:
before: order -> notify -> order (import cycle)
after: order defines Notifier, notify implements it
email: order A-1001 total 4599
placed A-1001
\`\`\``,
    hints: [
      "Put the interface in the consumer. `Service` only sees a `Notifier`.",
      "In `Place`, call `s.notifier.Receipt(orderID, cents)`. Return the error before you print `placed`.",
      "In `Receipt`, write `fmt.Printf(\"email: order %s total %d\\n\", orderID, cents)`.",
    ],
    keyTakeaway:
      "Go rejects an import cycle when it builds, so break the cycle by moving the shared type or by letting the consumer define the interface.",
    starterCode: `package main

import "fmt"

// package order
type Notifier interface {
	Receipt(orderID string, cents int) error
}

type Service struct {
	notifier Notifier
}

func NewService(n Notifier) Service {
	return Service{notifier: n}
}

func (s Service) Place(orderID string, cents int) error {
	// TODO: call the notifier first, then print "placed <id>"
	fmt.Println("placed", orderID)
	return nil
}

// package notify
type EmailNotifier struct{}

func (EmailNotifier) Receipt(orderID string, cents int) error {
	// TODO: print the email line
	return nil
}

func main() {
	fmt.Println("before: order -> notify -> order (import cycle)")
	fmt.Println("after: order defines Notifier, notify implements it")

	svc := NewService(EmailNotifier{})
	if err := svc.Place("A-1001", 4599); err != nil {
		fmt.Println("error:", err)
	}
}
`,
    solutionCode: `package main

import "fmt"

// package order
type Notifier interface {
	Receipt(orderID string, cents int) error
}

type Service struct {
	notifier Notifier
}

func NewService(n Notifier) Service {
	return Service{notifier: n}
}

func (s Service) Place(orderID string, cents int) error {
	if err := s.notifier.Receipt(orderID, cents); err != nil {
		return err
	}
	fmt.Println("placed", orderID)
	return nil
}

// package notify
type EmailNotifier struct{}

func (EmailNotifier) Receipt(orderID string, cents int) error {
	fmt.Printf("email: order %s total %d\\n", orderID, cents)
	return nil
}

func main() {
	fmt.Println("before: order -> notify -> order (import cycle)")
	fmt.Println("after: order defines Notifier, notify implements it")

	svc := NewService(EmailNotifier{})
	if err := svc.Place("A-1001", 4599); err != nil {
		fmt.Println("error:", err)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the graph fix and the email receipt",
        type: "stdout_contains",
        expected: "email: order A-1001 total 4599",
      },
      {
        id: "t2",
        description: "Prints the fixed graph and the placed order",
        type: "stdout_exact",
        expected:
          "before: order -> notify -> order (import cycle)\nafter: order defines Notifier, notify implements it\nemail: order A-1001 total 4599\nplaced A-1001",
      },
    ],
  },
  {
    id: "29-04",
    moduleId: "29-packages-and-organization",
    title: "Go Modules: go.mod and go.sum",
    slug: "go-mod-and-go-sum",
    explanationMarkdown: `# Go Modules: go.mod and go.sum

A Go module is a group of Go packages with one module path. The files \`go.mod\` and \`go.sum\` record the versions of the modules your code uses. \`go.mod\` records what your module is and what it requires. \`go.sum\` records hashes for what those requirements contain. A hash is a short text value made from data. The hash changes if the data changes.

\`\`\`
module github.com/acme/shop

go 1.23

require (
	github.com/google/uuid v1.6.0
	golang.org/x/sync v0.10.0 // indirect
)
\`\`\`

| Directive | Meaning |
| :--- | :--- |
| \`module\` | first part of the import path for every package in this repo |
| \`go\` | lowest Go version the code needs |
| \`require\` | module path and exact version |
| \`replace\` | use a fork or a local folder instead of the downloaded module |
| \`exclude\` | do not use one specific version |

## What the module line does

The \`module\` line is the first part you type in every import inside the repo. With \`module github.com/acme/shop\`, you import code in \`internal/storage\` with \`"github.com/acme/shop/internal/storage"\`.

The path does not have to point at a real server. \`go mod init example.com/shop\` works. But if you plan to publish the module, use the path that people will actually download.

## What the go line does

\`go 1.23\` means the code needs at least Go 1.23. It also means the code uses the language rules of Go 1.23. A toolchain is the set of programs that build Go code. An older toolchain refuses to build the code. A newer toolchain builds the code with the same meaning. So a Go upgrade does not quietly change how your loops behave.

Set the \`go\` line to the version you actually test on. Do not raise it only to look modern.

## What go.sum does

\`go.mod\` picks the version. \`go.sum\` checks the bytes of that version. Each module gets two lines in \`go.sum\`: one hash for the source zip file, and one hash for its \`go.mod\` file.

\`\`\`
github.com/google/uuid v1.6.0 h1:NIvaJDMOsjHA8n1jAhLSgzrAzy1Hgr+hNrb57e+94F0=
github.com/google/uuid v1.6.0/go.mod h1:TIyPZe4MgqvfeYDBFedMoGGpEw/LqOeaOT+nhxU+yHo=
\`\`\`

A version tag can be moved. A proxy, meaning a server that serves downloaded modules, can be compromised. When a downloaded module does not match the recorded hash, Go stops with a security error. Go does not compile the code.

> **Gotcha:** \`go.sum\` is not a version list. Deleting it does not update anything. Editing it by hand does not fix a version. Run \`go mod tidy\` and let the tools write the file.

## What major versions do to the import path

A module at \`v2\` or higher must include the major version in its path: \`github.com/acme/sdk/v2\`. So one program can import \`v1\` and \`v2\` at the same time. They do not conflict. A breaking release is a release that changes the API in a way that breaks old code. A breaking release uses a new import path. So code does not upgrade to it by accident.

Both files are made by the tools. \`go get\` adds a requirement. \`go mod tidy\` fixes the rest. \`go test ./...\` tells you when something is missing. Commit both files after every dependency change. Commit means save the files in version control.

\`go.mod\` is what you asked for. \`go.sum\` is what you got. Put both files in the repo. Do not edit either file by hand.`,
    exercise: `Read a \`go.mod\` file line by line. Print a short summary of the module, the Go version, and the dependencies.

1. Split \`goMod\` on \`"\\n"\`. Trim each line with \`strings.TrimSpace\`.
2. Skip empty lines, \`require (\`, and \`)\`.
3. When the first field is \`module\` or \`go\`, store the second field.
4. Every other line is a dependency. Store \`path version\`. Count it as indirect when the line contains \`// indirect\`.
5. Print the summary below. Print dependencies in file order.

\`\`\`
Expected output:
module=github.com/acme/shop
go=1.23
direct=2 indirect=1
dep github.com/google/uuid v1.6.0
dep github.com/jackc/pgx/v5 v5.6.0
dep golang.org/x/sync v0.10.0
\`\`\``,
    hints: [
      "Use `strings.Fields` to split a line on whitespace. This handles the tab before each dependency.",
      "Trim the line first. Then use `switch f[0]` for `module` and `go`. Use the default case for dependencies.",
      "Use `strings.Contains(line, \"// indirect\")` for the counter. Use `fmt.Printf(\"direct=%d indirect=%d\\n\", direct, indirect)` for the totals.",
    ],
    keyTakeaway:
      "`go.mod` records the versions you require, and `go.sum` records the hashes that check those versions.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

const goMod = \`module github.com/acme/shop

go 1.23

require (
	github.com/google/uuid v1.6.0
	github.com/jackc/pgx/v5 v5.6.0
	golang.org/x/sync v0.10.0 // indirect
)\`

func main() {
	// TODO: read every directive, count direct and indirect requires,
	// then print the summary

	for _, line := range strings.Split(goMod, "\\n") {
		if strings.HasPrefix(line, "module ") {
			fmt.Println("module=" + strings.Fields(line)[1])
		}
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

const goMod = \`module github.com/acme/shop

go 1.23

require (
	github.com/google/uuid v1.6.0
	github.com/jackc/pgx/v5 v5.6.0
	golang.org/x/sync v0.10.0 // indirect
)\`

func main() {
	module := ""
	goVersion := ""
	direct, indirect := 0, 0
	var deps []string

	for _, line := range strings.Split(goMod, "\\n") {
		line = strings.TrimSpace(line)
		if line == "" || line == "require (" || line == ")" {
			continue
		}
		f := strings.Fields(line)
		switch f[0] {
		case "module":
			module = f[1]
		case "go":
			goVersion = f[1]
		default:
			deps = append(deps, f[0]+" "+f[1])
			if strings.Contains(line, "// indirect") {
				indirect++
			} else {
				direct++
			}
		}
	}

	fmt.Println("module=" + module)
	fmt.Println("go=" + goVersion)
	fmt.Printf("direct=%d indirect=%d\\n", direct, indirect)
	for _, d := range deps {
		fmt.Println("dep " + d)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the parsed module, Go version, counts, and dependencies",
        type: "stdout_exact",
        expected:
          "module=github.com/acme/shop\ngo=1.23\ndirect=2 indirect=1\ndep github.com/google/uuid v1.6.0\ndep github.com/jackc/pgx/v5 v5.6.0\ndep golang.org/x/sync v0.10.0",
      },
    ],
  },
  {
    id: "29-05",
    moduleId: "29-packages-and-organization",
    title: "Managing Dependencies",
    slug: "managing-dependencies",
    explanationMarkdown: `# Managing Dependencies

A dependency is a module your code imports. Five Go commands manage dependencies. Each command changes \`go.mod\`, \`go.sum\`, your imports, or the \`vendor\` folder. Learn what each command writes.

| Command | What it changes |
| :--- | :--- |
| \`go get pkg@v1.6.0\` | adds or moves one requirement |
| \`go get -u=patch ./...\` | upgrade patch versions only |
| \`go mod tidy\` | makes requirements match your imports |
| \`go mod vendor\` | copies dependency source into \`vendor/\` |
| \`go list -m -u all\` | shows what could be upgraded |

## How to use go get

\`go get github.com/google/uuid@v1.6.0\` writes that version into \`go.mod\`. It writes the hashes into \`go.sum\`. There is no global install step. There is no shared cache you have to clean. Each module has its own list of requirements.

Use \`@latest\` only when you mean it. On a shared repo, \`@latest\` turns a normal import into an upgrade that no one reviewed.

> **Gotcha:** if you run \`go get\` on a package you do not import yet, the next \`go mod tidy\` removes it. Add the import first. Then run \`go mod tidy\`. Run these two commands together.

## How to use go mod tidy

\`go mod tidy\` reads every import in the module. It adds requirements that are missing. It drops requirements that nothing uses. It also fixes the \`// indirect\` comments. Do not fix these comments by hand.

Run \`go mod tidy\` before every commit that changed imports. It is fast. It is the supported way to make \`go.mod\` match your imports.

## When to use go mod vendor

\`go mod vendor\` copies the source code of every dependency into the \`vendor\` folder. Builds then read that folder. Use this when the build must not use the network. Examples are CI with no network access, regulated audits, or a build system that cannot reach a proxy.

Vendoring has a cost. Every upgrade makes a large diff. A diff is the list of changes in a commit. \`vendor/modules.txt\` must match \`go.mod\`. Reviewers stop reading the vendor diff because it has thousands of files. Most services do not need vendoring.

> **Rule of thumb:** always commit \`go.mod\` and \`go.sum\`. Commit \`vendor/\` only if you decided to vendor on purpose. Then commit all of \`vendor/\`.

## How to check for upgrades

\`go list -m -u all\` prints the current version and the available version of each module. It changes nothing. Use it to plan. Then upgrade one module at a time with \`go get\`. If the build fails, you know which one change broke it.

Go versioning has two rules. \`v0.x\` makes no promise that the API stays the same. \`v1+\` promises that minor releases do not break your code. A jump from \`v1.4\` to \`v2.0\` uses a different import path. So it never happens silently.

Looping over a map gives the keys in a random order. Sort the keys before you print them. Otherwise the same repo gives a different report on every run. No one can compare two reports.

Use \`go get\` to add a requirement. Use \`go mod tidy\` to clean \`go.mod\`. Use \`go mod vendor\` only for a clear reason. Sort everything you print.`,
    exercise: `Print a dependency report from \`requireBlock\`. The report must be in the same order on every run.

1. Parse each line of \`requireBlock\` with \`strings.Fields\`.
2. Store the version in a \`map[string]string\` keyed by module path. A module listed twice keeps one entry.
3. Copy the keys into a slice. Sort the slice with \`sort.Strings\`.
4. Print \`path version\` for each entry. Then print \`count=N\`.

\`\`\`
Expected output:
github.com/google/uuid v1.6.0
github.com/jackc/pgx/v5 v5.6.0
github.com/stretchr/testify v1.9.0
golang.org/x/sync v0.10.0
count=4
\`\`\``,
    hints: [
      "Use a map to remove duplicates. Use a slice of keys and `sort.Strings` to get a stable order.",
      "Collect the keys with `for name := range deps` into a slice made with `make([]string, 0, len(deps))`.",
      "Print each row with `fmt.Printf(\"%s %s\\n\", name, deps[name])`. Then write `fmt.Printf(\"count=%d\\n\", len(names))`.",
    ],
    keyTakeaway:
      "`go get` adds a requirement, `go mod tidy` makes `go.mod` match your imports, and you sort map keys before you print them.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

const requireBlock = \`github.com/stretchr/testify v1.9.0
github.com/google/uuid v1.6.0
github.com/jackc/pgx/v5 v5.6.0
golang.org/x/sync v0.10.0
github.com/google/uuid v1.6.0\`

func main() {
	deps := map[string]string{}

	for _, line := range strings.Split(requireBlock, "\\n") {
		f := strings.Fields(line)
		if len(f) < 2 {
			continue
		}
		deps[f[0]] = f[1]
	}

	// TODO: collect the keys, sort them, print each pair, then the count

	fmt.Printf("count=%d\\n", len(deps))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"strings"
)

const requireBlock = \`github.com/stretchr/testify v1.9.0
github.com/google/uuid v1.6.0
github.com/jackc/pgx/v5 v5.6.0
golang.org/x/sync v0.10.0
github.com/google/uuid v1.6.0\`

func main() {
	deps := map[string]string{}

	for _, line := range strings.Split(requireBlock, "\\n") {
		f := strings.Fields(line)
		if len(f) < 2 {
			continue
		}
		deps[f[0]] = f[1]
	}

	names := make([]string, 0, len(deps))
	for name := range deps {
		names = append(names, name)
	}
	sort.Strings(names)

	for _, name := range names {
		fmt.Printf("%s %s\\n", name, deps[name])
	}
	fmt.Printf("count=%d\\n", len(names))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the deduplicated dependencies in sorted order",
        type: "stdout_exact",
        expected:
          "github.com/google/uuid v1.6.0\ngithub.com/jackc/pgx/v5 v5.6.0\ngithub.com/stretchr/testify v1.9.0\ngolang.org/x/sync v0.10.0\ncount=4",
      },
    ],
  },
  {
    id: "29-06",
    moduleId: "29-packages-and-organization",
    title: "Internal Packages and API Boundaries",
    slug: "internal-packages-and-api-boundaries",
    explanationMarkdown: `# Internal Packages and API Boundaries

The \`internal\` folder in a Go module limits who can import a package. The compiler checks this limit when it builds the code. Code outside the module cannot import a package under \`internal\`.

\`\`\`
github.com/acme/shop/internal/storage   // only from github.com/acme/shop/...
github.com/acme/shop/pkg/money          // importable by anyone
\`\`\`

## What the internal rule is

The rule uses the import path. It does not use a config file. A package with \`internal\` in its import path can only be imported by code in the directory above \`internal\`, and in folders inside that directory. For \`github.com/acme/shop/internal/storage\`, the directory above \`internal\` is \`github.com/acme/shop\`. Code under that path can import it. All other code cannot.

The compiler shows an error when the other repo builds. The error appears before any code runs. There is no allowlist to set wrong. An allowlist is a list of names that are allowed. There is also no proxy that can turn this rule off.

## What a nested internal folder does

You can put \`internal\` at more than one level. Each \`internal\` folder creates its own limit:

\`\`\`
github.com/acme/shop/internal/auth/internal/token
\`\`\`

Here \`token\` can only be imported by code under \`internal/auth\`. Use a nested \`internal\` in a large subsystem. The rest of the repo can use \`auth\`. Only \`auth\` can use the token code.

## What to export from a module

Every package outside \`internal/\` is public. Other modules can import it. Keep the public part small:

- Export types and constructors. A constructor is a function that builds a value. Do not export mutable global variables. A global variable is a variable declared at package level. Mutable means callers can change it.
- Return concrete types from constructors. A concrete type is a specific struct type. Callers can then use the values.
- Accept interfaces when the caller needs to provide its own implementation.
- Return \`error\` from any function that can fail. Do not panic. A panic stops the program.

One exported \`Client\` type with five methods is easier to keep stable. It is easier than a package with thirty exported helper functions that no one asked for.

> **Gotcha:** \`internal/\` limits imports. It does not protect data. It does not stop anyone from copying your code, calling the same third-party API, or reading the same database. Keep secrets in a service. Do not rely on a folder name to keep secrets safe.

## How to use internal inside your own module

Inside the module, the compiler lets any package import any \`internal\` package. This does not mean every import is a good design. If \`cmd/api\` uses SQL helper functions directly from \`internal/storage\`, it skips your own service layer.

Draw the import direction once. \`cmd\` calls a service. The service calls a store. The store calls a driver. Then put \`internal\` around everything below the service.

Put code in \`internal/\` if you are not ready to support it for years. Export only a small set of names for everything else.`,
    exercise: `Write \`decide\` so it checks if an import breaks the \`internal\` rule.

1. Keep the \`decide(importer, imported string) string\` signature.
2. Find the first \`"/internal/"\` in the imported path with \`strings.Index\`.
3. If there is none, return \`allowed\`. The package is public.
4. Otherwise the root is everything before \`/internal/\`. Return \`allowed\` when the importer equals the root or starts with \`root + "/"\`. Return \`blocked\` otherwise.
5. Print \`importer -> imported: decision\` for each pair.

\`\`\`
Expected output:
github.com/acme/shop/cmd/api -> github.com/acme/shop/internal/storage: allowed
github.com/acme/shop/internal/storage -> github.com/acme/shop/internal/config: allowed
github.com/other/app -> github.com/acme/shop/internal/storage: blocked
github.com/other/app -> github.com/acme/shop/pkg/money: allowed
\`\`\``,
    hints: [
      "Use `strings.Index`. It returns `-1` when the marker is missing. The package is public then.",
      "Use `strings.HasPrefix(importer, root+\"/\")` for code under the root, such as `cmd/api`. Also allow `importer == root`.",
      "Print each row with `fmt.Printf(\"%s -> %s: %s\\n\", pair[0], pair[1], decide(pair[0], pair[1]))`.",
    ],
    keyTakeaway:
      "`internal/` is checked by the compiler, and only code under the directory above `internal` can import it.",
    starterCode: `package main

import "fmt"

func decide(importer, imported string) string {
	// TODO: block imports that reach /internal/ from outside its root
	return "allowed"
}

func main() {
	imports := [][2]string{
		{"github.com/acme/shop/cmd/api", "github.com/acme/shop/internal/storage"},
		{"github.com/acme/shop/internal/storage", "github.com/acme/shop/internal/config"},
		{"github.com/other/app", "github.com/acme/shop/internal/storage"},
		{"github.com/other/app", "github.com/acme/shop/pkg/money"},
	}

	for _, pair := range imports {
		fmt.Printf("%s -> %s: %s\\n", pair[0], pair[1], decide(pair[0], pair[1]))
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func decide(importer, imported string) string {
	marker := strings.Index(imported, "/internal/")
	if marker < 0 {
		return "allowed"
	}
	root := imported[:marker]
	if importer == root || strings.HasPrefix(importer, root+"/") {
		return "allowed"
	}
	return "blocked"
}

func main() {
	imports := [][2]string{
		{"github.com/acme/shop/cmd/api", "github.com/acme/shop/internal/storage"},
		{"github.com/acme/shop/internal/storage", "github.com/acme/shop/internal/config"},
		{"github.com/other/app", "github.com/acme/shop/internal/storage"},
		{"github.com/other/app", "github.com/acme/shop/pkg/money"},
	}

	for _, pair := range imports {
		fmt.Printf("%s -> %s: %s\\n", pair[0], pair[1], decide(pair[0], pair[1]))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Blocks the import from outside the module",
        type: "stdout_contains",
        expected: "github.com/other/app -> github.com/acme/shop/internal/storage: blocked",
      },
      {
        id: "t2",
        description: "Allows every import inside the module root and every public package",
        type: "stdout_exact",
        expected:
          "github.com/acme/shop/cmd/api -> github.com/acme/shop/internal/storage: allowed\ngithub.com/acme/shop/internal/storage -> github.com/acme/shop/internal/config: allowed\ngithub.com/other/app -> github.com/acme/shop/internal/storage: blocked\ngithub.com/other/app -> github.com/acme/shop/pkg/money: allowed",
      },
    ],
  },
  {
    id: "29-07",
    moduleId: "29-packages-and-organization",
    title: "The Standard Library First",
    slug: "standard-library-first",
    explanationMarkdown: `# The Standard Library First

The standard library is the set of packages that ships with Go. Use the standard library first. Add a dependency only when the standard library cannot do the job.

| Need | Standard library |
| :--- | :--- |
| HTTP client and server | \`net/http\` |
| JSON encode and decode | \`encoding/json\` |
| Structured logs | \`log/slog\` |
| Sorting and searching | \`sort\`, \`slices\` |
| Map keys and values | \`maps\` |
| Table tests and fuzzing | \`testing\` |
| Deadlines and cancellation | \`context\` |

## When to add a dependency

Add a dependency when at least one of these is true:

- The standard library has nothing close. Database drivers, protobuf, and vendor SDKs are the normal cases.
- The problem is hard and easy to get wrong. Crypto protocols and parsers qualify.
- The module is maintained and versioned, and you would rather not own that code. Maintained means someone still fixes bugs in it.

Do not add a dependency because it saves ten lines. Do not add one because the README has badges. You do not only call that code. You ship that code in your program.

## What the standard library covers

Go does have an HTTP router in the standard library. \`net/http\` handles HTTP clients and servers. It handles timeouts and TLS. Since Go 1.22, \`ServeMux\` also handles method patterns and wildcard patterns. A wildcard pattern matches many URL paths.

\`log/slog\` arrived in Go 1.21. It writes structured logs with levels and handlers. \`slices\` and \`maps\` sort, search, clone, and collect map keys. They use generics. Generics let one function work with many types. \`encoding/json\` covers most API work. \`testing\` covers table tests, subtests, and fuzzing.

This list removes the reason for many dependencies in a typical service.

## When a dependency is the right choice

Drivers, SDKs, and protocols are a clear yes. An SDK is a client library from a vendor. If the vendor publishes a Go client, use it. Do not write your own Postgres wire protocol to avoid a dependency.

A small helper module is harder to decide. Ask two questions before you add it. Will this module still exist in three years? If it disappears, how much of your code breaks?

> **Rule of thumb:** if you can write it in an afternoon and test it in ten lines, write it yourself. If it needs a full spec and a compatibility matrix, use the dependency.

## What a dependency costs you

A module in \`go.mod\` ends up in your binary. It also ends up in your CVE report, your licence review, and your upgrade path. CVE means a public list of known security bugs. This is true if you call one function from it. It is also true if you call fifty functions from it.

Small modules with a real release history and a \`go.mod\` file are safer than large modules with none. Check the release tags. Do not check the star count.

Start with the standard library. Add a dependency when it is a driver, an SDK, or a genuinely hard problem. Pin the version when you add it. Pin means record the exact version in \`go.mod\`.`,
    exercise: `Write \`verdict\` so it prints, for each need, whether to use the standard library or add a dependency.

1. Keep the \`need\` struct and the \`verdict\` function.
2. \`verdict\` returns \`use stdlib: <target>\` when \`n.stdlib\` is true. It returns \`add dependency: <target>\` otherwise.
3. Print one line for each need. Print the task padded to 16 columns. Then print the verdict.
4. Count the two kinds. Print \`stdlib=<n> dependencies=<n>\`.

\`\`\`
Expected output:
http server      use stdlib: net/http
json encode      use stdlib: encoding/json
structured logs  use stdlib: log/slog
slice sorting    use stdlib: slices
uuid v7          add dependency: github.com/google/uuid
postgres driver  add dependency: github.com/jackc/pgx/v5
stdlib=4 dependencies=2
\`\`\``,
    hints: [
      "Check `n.stdlib` inside `verdict`. The struct field holds the decision. The function only formats it as text.",
      "Use `%-16s` to pad the task name. Then use `fmt.Printf` to print the verdict on the same line.",
      "Count with two integers inside the loop. Then write `fmt.Printf(\"stdlib=%d dependencies=%d\\n\", std, dep)`.",
    ],
    keyTakeaway:
      "Use the standard library first, because every dependency you add also ships in your binary and your CVE list.",
    starterCode: `package main

import "fmt"

type need struct {
	task   string
	stdlib bool
	target string
}

func verdict(n need) string {
	// TODO: return the stdlib or dependency decision
	return "use stdlib: " + n.target
}

func main() {
	needs := []need{
		{"http server", true, "net/http"},
		{"json encode", true, "encoding/json"},
		{"structured logs", true, "log/slog"},
		{"slice sorting", true, "slices"},
		{"uuid v7", false, "github.com/google/uuid"},
		{"postgres driver", false, "github.com/jackc/pgx/v5"},
	}

	std, dep := 0, 0
	for _, n := range needs {
		if n.stdlib {
			std++
		} else {
			dep++
		}
		fmt.Printf("%-16s %s\\n", n.task, verdict(n))
	}
	fmt.Printf("stdlib=%d dependencies=%d\\n", std, dep)
}
`,
    solutionCode: `package main

import "fmt"

type need struct {
	task   string
	stdlib bool
	target string
}

func verdict(n need) string {
	if n.stdlib {
		return "use stdlib: " + n.target
	}
	return "add dependency: " + n.target
}

func main() {
	needs := []need{
		{"http server", true, "net/http"},
		{"json encode", true, "encoding/json"},
		{"structured logs", true, "log/slog"},
		{"slice sorting", true, "slices"},
		{"uuid v7", false, "github.com/google/uuid"},
		{"postgres driver", false, "github.com/jackc/pgx/v5"},
	}

	std, dep := 0, 0
	for _, n := range needs {
		if n.stdlib {
			std++
		} else {
			dep++
		}
		fmt.Printf("%-16s %s\\n", n.task, verdict(n))
	}
	fmt.Printf("stdlib=%d dependencies=%d\\n", std, dep)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the stdlib or dependency call for each need",
        type: "stdout_exact",
        expected:
          "http server      use stdlib: net/http\njson encode      use stdlib: encoding/json\nstructured logs  use stdlib: log/slog\nslice sorting    use stdlib: slices\nuuid v7          add dependency: github.com/google/uuid\npostgres driver  add dependency: github.com/jackc/pgx/v5\nstdlib=4 dependencies=2",
      },
    ],
  },
];
