import type { Lesson } from "@/types/curriculum";

export const MODULE_29_LESSONS: Lesson[] = [
  {
    id: "29-01",
    moduleId: "29-packages-and-organization",
    title: "Project Layout: cmd, internal, pkg",
    slug: "project-layout-cmd-internal-pkg",
    explanationMarkdown: `# Project Layout: cmd, internal, pkg

A new service starts as one \`main.go\`. Three months later it is four thousand lines, every file imports every other file, and nobody can point at the real entry point. The problem is not Go. It is that the folder structure never said what each part was allowed to be.

A layout that survives growth separates three things: the binaries, the code you refuse to support, and the code you promise to support.

| Path | Package name | Who may import it |
| :--- | :--- | :--- |
| \`cmd/api/\` | \`main\` | nobody, it is a binary |
| \`internal/order/\` | \`order\` | only code inside this module |
| \`pkg/money/\` | \`money\` | anyone who imports the module |

## cmd holds one folder per binary

\`cmd\` is not a package. It is a container for entry points. Each child directory is its own \`package main\`, and each one is built on its own:

\`\`\`go
// cmd/api/main.go
package main

func main() {
	run()
}
\`\`\`

\`go build ./cmd/api\` produces one binary. \`go build ./cmd/worker\` produces another from the same repo. Keeping them apart means the worker does not pull the API's flags and routes into its binary.

Keep \`main\` small. Parse flags, read config, build the real objects, call one function, return. Anything with a decision in it belongs in a library package where a test can call it.

## internal is the code you refuse to support

\`internal/\` is the one part of the layout the compiler enforces. A package inside it can only be imported by code rooted at the directory above \`internal\`. Inside a module, that means "my own code only". Someone outside the module cannot import \`github.com/acme/shop/internal/storage\`, no matter what they write.

That is a promise in both directions. You are telling the world: this code will change, and you were never meant to depend on it. In return you get to rename, split, or delete those packages without calling it a breaking change.

> **Rule of thumb:** if you would not write a changelog entry for it, put it in \`internal/\`.

## pkg is a promise, so use it rarely

\`pkg/\` has no compiler meaning. It is a convention that says "this package is safe for outsiders". Many good Go repos skip it completely and put public packages at the module root.

Only create \`pkg/\` when you actually want other teams importing the code. A \`pkg/utils\` package is a warning sign: it means code was put there because it had no real home.

## Flat until it hurts

Do not draw this tree on day one. A module with one binary and five packages can live in a few top-level directories. Add \`cmd/\` when you get a second binary. Add \`internal/\` when a package becomes an implementation detail. Move \`money\` into \`pkg/\` on the day someone else asks to import it.

The layout should follow the code, not predict it. Folders you create "just in case" fill with files that have no owner.

The practical rule: one binary, one folder under \`cmd\`. Anything you would be embarrassed to support for a year goes under \`internal\`. Everything else stays at the top until a real caller appears.`,
    exercise: `Your team is creating the repo for a new order service and wants the layout agreed before any code is written. You are writing the small tool that prints the agreed tree into the design doc.

1. Keep the \`dir\` and \`layout\` structs as they are.
2. Fill in \`layout.lines()\` so it returns the module path first, then one line per directory.
3. Each directory line is two spaces, the path with a trailing \`/\` padded to 18 characters, a space, then the kind text.
4. Print one line per entry with \`fmt.Println\`.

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
      "`fmt.Sprintf` builds one line, and `%-18s` left-aligns the path inside 18 columns.",
      "Start the slice with `l.module`, then `append` a formatted line for each `d` in `l.dirs`.",
      "The line format is `fmt.Sprintf(\"  %-18s %s\", d.path+\"/\", d.kind)`.",
    ],
    keyTakeaway:
      "`cmd/` holds binaries, `internal/` holds code the compiler will not let outsiders import, and `pkg/` is an explicit promise. Everything else can stay flat.",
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

You rename a field on a struct. Three services stop compiling. Or the opposite happens: a teammate writes straight into a field you planned to change next month, and now it is part of your API whether you agreed to it or not.

Go has no \`public\` or \`private\` keyword. It has capitalization, applied to every name you can declare.

| Declaration | Visible outside the package? |
| :--- | :--- |
| \`type Order struct\` | yes |
| \`func NewOrder()\` | yes |
| \`Order.Total\` | yes |
| \`type order struct\` | no |
| \`func newOrder()\` | no |
| \`Order.total\` | no |

## The first letter is the whole rule

An identifier that starts with an uppercase letter is exported. Anything that starts with a lowercase letter or an underscore is unexported. That applies to types, functions, methods, struct fields, constants, and package-level variables.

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

Code in another package can write \`inv.ID\` and call \`billing.NewInvoice\`. It cannot write \`inv.total\`. The compiler rejects it, and no cast makes it legal.

## The boundary is the package, not the type

Unexported does not mean private to the struct. Every function in \`package billing\` can read \`inv.total\`, including plain functions that are not methods. The unit of privacy is the package directory.

This is why "one directory equals one package" matters so much. Splitting a package in two creates a real API boundary between the halves, and code that used to share fields now needs exported accessors.

## Other packages cannot name the field, but they can see the value

\`encoding/json\` lives in another package, so \`json.Marshal\` skips every lowercase field silently. You get \`{"ID":"inv_1"}\` and no error, which is a common way to lose data in an API response.

> **Gotcha:** \`fmt.Println(inv)\` still prints unexported fields, because \`fmt\` uses reflection. Reflection can read values; it cannot give your code the right to name them. A printed field is not proof that callers can use it.

## A method can expose what the field hides

The usual pattern is to keep the data unexported and expose one small method that returns a safe form of it.

\`\`\`go
func (i Invoice) TotalCents() int { return i.total }

func (i Invoice) Redacted() string {
	return "invoice " + i.ID
}
\`\`\`

Now you can change how \`total\` is stored without touching callers. You can add validation in the method later. That is the whole point of the boundary: it leaves you room to change your mind.

The habit that keeps this cheap is to write new types and fields in lowercase. When a caller outside the package needs one, capitalize it in the same commit that adds the caller. The exported surface then reflects real demand instead of guesses.

The practical rule: data is lowercase, behavior is exported. Give callers methods that do something, not fields they can overwrite.`,
    exercise: `Your team is reviewing a config struct before it becomes part of a shared library. You need a one-page report of what callers outside the package could actually touch.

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
      "`reflect.TypeOf(c)` gives you a type; `NumField()` and `Field(i)` walk the fields in source order.",
      "`f.PkgPath` is the empty string for an exported field. Test it with `if f.PkgPath != \"\"`.",
      "Format the row with `fmt.Printf(\"%-9s %-6s %s\\n\", f.Name, f.Type, visibility)`.",
    ],
    keyTakeaway:
      "One uppercase letter is the whole access rule, and the boundary is the package directory. Keep data unexported and expose a small method instead.",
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

Two packages need each other. \`order\` imports \`notify\` to send a receipt, and \`notify\` imports \`order\` because its function takes an \`order.Order\`. Neither file is wrong on its own. Together they do not build.

\`\`\`
order -> notify -> order   // import cycle not allowed
\`\`\`

## Why Go refuses instead of sorting it out

Go compiles each package once, in dependency order. To build \`order\` it must first finish \`notify\`. To build \`notify\` it must first finish \`order\`. There is no first step, so there is no build.

Some languages allow cycles and resolve them by loading modules lazily at runtime. Go does not, and that is why its builds stay fast. The graph is checked before anything compiles, and the compiler never has to guess what a name means halfway through.

## A cycle is usually a type in the wrong place

The most common cause is a shared type sitting in the package that uses it most. \`notify\` needs \`Order\`, so \`Order\` lives in \`order\`, so \`notify\` imports \`order\`, so \`order\` cannot import \`notify\`.

Three ways out, in order of preference:

1. Move the type both sides need into a third package that imports neither.
2. Let the consumer define the interface and the provider implement it.
3. Merge the two packages, if they were really one idea.

Option 2 keeps the dependency pointing one way, so it is the one you will use most.

## The interface lives with the consumer

\`order\` knows it needs to send a receipt. It does not need to know that email exists. So it declares the shape it needs:

\`\`\`go
package order

type Notifier interface {
	Receipt(orderID string, cents int) error
}

type Service struct {
	notifier Notifier
}
\`\`\`

\`notify\` then implements that method on its own type. It never imports \`order\`, because \`order\` no longer appears in any signature it has to match. Go interfaces are satisfied implicitly, so there is no registration step.

Now the graph is \`cmd -> order\`, \`cmd -> notify\`, and nothing points back.

> **Rule of thumb:** if two packages import each other, the shared type is in the wrong package. Move the type down, not the logic up.

Every cycle can also be "fixed" by dumping the shared types into \`internal/types\`. That deletes the meaning of your packages: everything imports \`types\`, and \`types\` slowly becomes the whole program. Move a type out only when both sides genuinely own it.

## Watch the direction of the arrow

A healthy Go repo has a direction. \`cmd\` imports services, services import domain code, domain imports nothing from the repo. The arrow points inward.

When you feel the urge to import "up", that is the cycle forming. It is much cheaper to fix now than after ten more packages depend on it.

The practical rule: when two packages need each other, the shared type belongs in a third package, or behind an interface owned by the caller.`,
    exercise: `You are fixing the cycle between \`order\` and \`notify\` in a single-file sketch before splitting it into real packages.

1. Keep the \`Notifier\` interface and the \`Service\` struct, where \`Service\` holds a \`Notifier\`.
2. Implement \`Receipt(orderID string, cents int) error\` on \`EmailNotifier\` so it prints \`email: order <id> total <cents>\`.
3. Make \`Service.Place\` call the notifier first, return any error, then print \`placed <id>\`.
4. Keep the two graph lines already in \`main\`, then place order \`A-1001\` for \`4599\` cents.

\`\`\`
Expected output:
before: order -> notify -> order (import cycle)
after: order defines Notifier, notify implements it
email: order A-1001 total 4599
placed A-1001
\`\`\``,
    hints: [
      "The interface belongs to the consumer, so `Service` should only ever see a `Notifier`.",
      "In `Place`, call `s.notifier.Receipt(orderID, cents)` and return the error before printing `placed`.",
      "In `Receipt`, use `fmt.Printf(\"email: order %s total %d\\n\", orderID, cents)`.",
    ],
    keyTakeaway:
      "Go rejects import cycles at build time. Break one by moving the shared type down, or by letting the consumer define the interface the provider implements.",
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

You clone a repo, run \`go build\`, and it fails on a dependency version that does not exist. Or it builds on your laptop and CI gets different bytes. Both problems come from the same missing idea: recorded, reproducible versions.

\`go.mod\` records what your module is and what it requires. \`go.sum\` records what those requirements are supposed to contain.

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
| \`module\` | import prefix for every package in this repo |
| \`go\` | minimum Go version the code needs |
| \`require\` | module path and exact version |
| \`replace\` | send a module to a fork or a local folder |
| \`exclude\` | refuse one specific broken version |

## module sets the import prefix

The \`module\` line is the prefix you type in every import inside the repo. With \`module github.com/acme/shop\`, the code in \`internal/storage\` is imported as \`"github.com/acme/shop/internal/storage"\`.

The path does not have to point at a real server. \`go mod init example.com/shop\` works. But if you plan to publish, use the path people will actually fetch.

## The go line is a floor, not a target

\`go 1.23\` means the code needs at least Go 1.23, and it opts into the language rules of that version. An older toolchain refuses to build it. A newer one builds it with the same semantics, which is what stops a Go upgrade from quietly changing how your loops behave.

Set it to the version you actually test on. Do not raise it to look modern.

## go.sum is a receipt, not a lockfile

\`go.mod\` picks the version. \`go.sum\` proves the bytes of that version. Each module gets two lines: one hash for the source zip, one for its \`go.mod\` file.

\`\`\`
github.com/google/uuid v1.6.0 h1:NIvaJDMOsjHA8n1jAhLSgzrAzy1Hgr+hNrb57e+94F0=
github.com/google/uuid v1.6.0/go.mod h1:TIyPZe4MgqvfeYDBFedMoGGpEw/LqOeaOT+nhxU+yHo=
\`\`\`

Tags can be moved and proxies can be compromised. When a downloaded module does not match the recorded hash, Go stops with a security error instead of compiling the code.

> **Gotcha:** \`go.sum\` is not a version list. Deleting it does not update anything, and editing it by hand does not pin anything. Run \`go mod tidy\` and let the tools write it.

## Major versions change the import path

A module at \`v2\` or higher must carry the major version in its path: \`github.com/acme/sdk/v2\`. That is why \`v1\` and \`v2\` can be imported by the same program without a conflict. A breaking release is a new import path, so nothing upgrades by accident.

Both files are generated. \`go get\` adds a requirement, \`go mod tidy\` fixes the rest, and \`go test ./...\` tells you when something is missing. Commit both files after every dependency change.

The practical rule: \`go.mod\` is what you asked for, \`go.sum\` is what you got. Both go in the repo, neither goes in your editor.`,
    exercise: `Before your team adopts a service, your build dashboard reads its \`go.mod\` and prints a short summary. No YAML and no external tools: just the file, line by line.

1. Split \`goMod\` on \`"\\n"\` and trim each line with \`strings.TrimSpace\`.
2. Skip empty lines, \`require (\`, and \`)\`.
3. When the first field is \`module\` or \`go\`, store the second field.
4. Every other line is a dependency. Store \`path version\`, and count it as indirect when the line contains \`// indirect\`.
5. Print the summary below, dependencies in file order.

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
      "`strings.Fields` splits on any run of whitespace, which handles the tab before each dependency.",
      "Trim first, then `switch f[0]` on `module`, `go`, and the default case for dependencies.",
      "Use `strings.Contains(line, \"// indirect\")` for the counter and `fmt.Printf(\"direct=%d indirect=%d\\n\", direct, indirect)` for the totals.",
    ],
    keyTakeaway:
      "`go.mod` pins versions and `go.sum` verifies the bytes of those versions. Commit both, and edit neither by hand.",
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

A dependency report that lies is worse than no report. You upgrade one library, forget to tidy, and now \`go.mod\` lists a module that nothing imports. Or you vendor by hand, and the next person cannot tell which files are yours.

Go has five commands that cover the whole lifecycle. Learn what each one writes, and the file stays clean.

| Command | What it changes |
| :--- | :--- |
| \`go get pkg@v1.6.0\` | adds or moves one requirement |
| \`go get -u=patch ./...\` | patch-level upgrades only |
| \`go mod tidy\` | makes requirements match your imports |
| \`go mod vendor\` | copies dependency source into \`vendor/\` |
| \`go list -m -u all\` | shows what could be upgraded |

## go get records, it does not install globally

\`go get github.com/google/uuid@v1.6.0\` writes that version into \`go.mod\` and its hashes into \`go.sum\`. There is no global install step and no shared cache you have to clean. Each module owns its own list.

Use \`@latest\` only when you mean it. On a shared repo it turns a routine import into an unreviewed upgrade.

> **Gotcha:** \`go get\` on a package you do not import yet will be removed by the next \`go mod tidy\`. Add the import first, then tidy. The two commands are meant to be run together.

## go mod tidy is the cleanup pass

\`tidy\` reads every import in the module, adds what is missing, and drops what nothing uses. It also fixes the \`// indirect\` markers, which is the part people get wrong by hand.

Run it before every commit that touched imports. It is fast, and it is the only supported way to make \`go.mod\` honest.

## Vendor when the build must not touch the network

\`go mod vendor\` copies the source of every dependency into \`vendor/\`. Builds then read that folder, which matters for air-gapped CI, regulated audits, or a build system that cannot reach a proxy.

The cost is real. Every upgrade becomes a large diff, \`vendor/modules.txt\` must match \`go.mod\`, and reviewers stop reading the vendor diff because it is thousands of files. Most services do not need it.

> **Rule of thumb:** always commit \`go.mod\` and \`go.sum\`. Commit \`vendor/\` only if you made a deliberate decision to vendor, and then commit all of it.

## Read the graph before you upgrade

\`go list -m -u all\` prints current and available versions without changing anything. Use it to plan, then upgrade one module at a time with \`go get\`, so a failure points at one change instead of twenty.

Remember how Go versioning works: \`v0.x\` makes no compatibility promise, and \`v1+\` promises that minor releases do not break you. A jump from \`v1.4\` to \`v2.0\` is a different import path, so it never happens silently.

When you build your own dependency tooling, remember that iterating a map gives random order. Sort the keys before printing, or the same repo produces a different report on every run and nobody can diff it.

The practical rule: \`go get\` to add, \`tidy\` to clean, \`vendor\` only for a reason, and sort everything you print.`,
    exercise: `Your CI job prints a dependency report for the security review. The input is the list of require lines from a \`go.mod\`, and the report has to be stable, so it cannot depend on map order.

1. Parse each line of \`requireBlock\` with \`strings.Fields\`.
2. Store the version in a \`map[string]string\` keyed by module path, so a module listed twice keeps one entry.
3. Copy the keys into a slice and sort it with \`sort.Strings\`.
4. Print \`path version\` for each entry, then \`count=N\`.

\`\`\`
Expected output:
github.com/google/uuid v1.6.0
github.com/jackc/pgx/v5 v5.6.0
github.com/stretchr/testify v1.9.0
golang.org/x/sync v0.10.0
count=4
\`\`\``,
    hints: [
      "A map gives you deduplication. A slice of keys plus `sort.Strings` gives you stable output.",
      "Collect keys with `for name := range deps` into a slice sized by `make([]string, 0, len(deps))`.",
      "Print with `fmt.Printf(\"%s %s\\n\", name, deps[name])`, then `fmt.Printf(\"count=%d\\n\", len(names))`.",
    ],
    keyTakeaway:
      "`go get` adds a requirement and `go mod tidy` makes `go.mod` match your imports. Map iteration order is random, so sort before you print.",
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

A customer's service imports one of your packages. Six months later you rename it, their build breaks at 2am, and the bug report lands on your repo. Nothing in the import path warned them that the package was yours to change.

\`internal/\` is how Go warns them, and unlike most conventions it is enforced by the compiler.

\`\`\`
github.com/acme/shop/internal/storage   // only from github.com/acme/shop/...
github.com/acme/shop/pkg/money          // importable by anyone
\`\`\`

## The rule is about the path, not a config file

A package whose import path contains an \`internal\` element can only be imported by code rooted at the directory just above that \`internal\`. For \`github.com/acme/shop/internal/storage\`, the parent is \`github.com/acme/shop\`. Anything under that prefix is allowed. Everything else is rejected.

The error appears when the other repo builds, before any code runs. There is no allowlist to misconfigure and no proxy that can turn it off.

## Nested internal narrows the wall

You can put \`internal\` anywhere, and each one creates its own boundary:

\`\`\`
github.com/acme/shop/internal/auth/internal/token
\`\`\`

Here \`token\` can only be imported by code under \`internal/auth\`. That is useful in a large subsystem. The rest of the repo can use \`auth\`, but only \`auth\` gets to touch the token internals.

## What to export at the module edge

Everything outside \`internal/\` is public whether you like it or not. Keep that surface small:

- Export types and constructors, not mutable globals.
- Return concrete types from constructors so callers can use the values.
- Accept interfaces where the caller benefits from substituting an implementation.
- Return \`error\` from anything that can fail, instead of panicking.

A package with one exported \`Client\` type and five methods is easier to keep stable than a package with thirty exported helpers that nobody asked for.

> **Gotcha:** \`internal/\` protects an import path, not data. It does not stop anyone from copying your code, calling the same third-party API, or reading the same database. Keep secrets behind a service, not behind a folder name.

## Internal is still a promise to yourself

Inside the module the compiler lets any package import any \`internal\` package. That does not make it a good idea. If \`cmd/api\` reaches into \`internal/storage\` SQL helpers, you have skipped your own service layer.

Draw the arrows on a whiteboard once. \`cmd\` talks to a service, the service talks to a store, the store talks to a driver. Then put \`internal\` around everything below the service.

The practical rule: \`internal/\` for anything you are not ready to support for years, and a narrow exported surface for everything else.`,
    exercise: `You are writing the check that your platform team runs when reviewing a new service's imports. It flags any import that reaches into another module's \`internal\` tree.

1. Keep the \`decide(importer, imported string) string\` signature.
2. Find the first \`"/internal/"\` in the imported path with \`strings.Index\`.
3. If there is none, return \`allowed\`, because the package is public.
4. Otherwise the root is everything before \`/internal/\`. Return \`allowed\` when the importer equals the root or starts with \`root + "/"\`, and \`blocked\` otherwise.
5. Print \`importer -> imported: decision\` for each pair.

\`\`\`
Expected output:
github.com/acme/shop/cmd/api -> github.com/acme/shop/internal/storage: allowed
github.com/acme/shop/internal/storage -> github.com/acme/shop/internal/config: allowed
github.com/other/app -> github.com/acme/shop/internal/storage: blocked
github.com/other/app -> github.com/acme/shop/pkg/money: allowed
\`\`\``,
    hints: [
      "`strings.Index` returns `-1` when the marker is missing, which means the package is public.",
      "`strings.HasPrefix(importer, root+\"/\")` covers `cmd/api`; also allow `importer == root` exactly.",
      "Print each row with `fmt.Printf(\"%s -> %s: %s\\n\", pair[0], pair[1], decide(pair[0], pair[1]))`.",
    ],
    keyTakeaway:
      "`internal/` is enforced by the compiler and the boundary is the directory above it. Put anything you are not ready to support for years behind that wall.",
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

A 40-line service with 60 transitive dependencies. The vulnerability scanner has more entries than the codebase, and half of those modules were added to do something \`net/http\` or \`encoding/json\` already does.

Go ships with a large, well-tested standard library. The rule is simple: reach for it before you reach for \`go get\`.

| Need | Standard library |
| :--- | :--- |
| HTTP client and server | \`net/http\` |
| JSON encode and decode | \`encoding/json\` |
| Structured logs | \`log/slog\` |
| Sorting and searching | \`sort\`, \`slices\` |
| Map keys and values | \`maps\` |
| Table tests and fuzzing | \`testing\` |
| Deadlines and cancellation | \`context\` |

## The bar for adding a module

Add a dependency when at least one of these is true:

- The standard library has nothing close. Database drivers, protobuf, and vendor SDKs are the normal cases.
- The problem is hard and easy to get wrong. Crypto protocols and parsers qualify.
- The module is maintained, versioned, and you would rather not own that code.

Do not add one because it saves ten lines, or because the README has badges. You are not only calling that code. You are shipping it.

## What the standard library actually covers now

The old advice that Go has no HTTP router is out of date. \`net/http\` handles clients, servers, timeouts, TLS, and since 1.22 method and wildcard patterns in \`ServeMux\`.

\`log/slog\` arrived in 1.21 and covers structured logs with levels and handlers. \`slices\` and \`maps\` cover sorting, searching, cloning, and key collection with generics. \`encoding/json\` covers most API work, and \`testing\` covers table tests, subtests, and fuzzing.

That list removes the reason for a large share of the dependencies in a typical service.

## When a dependency is the right call

Drivers, SDKs, and protocols are the easy yes. If the vendor publishes a Go client, use it. Nobody should reimplement the Postgres wire protocol to avoid a dependency.

The harder case is a small helper. Before adding it, ask two questions. Will this module still exist in three years? And if it disappears, how much of my code breaks?

> **Rule of thumb:** if you can write it in an afternoon and test it in ten lines, write it. If it needs a spec and a compatibility matrix, take the dependency.

## Every dependency is code you ship

A module in \`go.mod\` ends up in your binary, your CVE report, your licence review, and your upgrade path. That is true whether you call one function from it or fifty.

Small modules with a real release history and a \`go.mod\` are safer than large ones with none. Check the release tags, not the star count.

The practical rule: start with the standard library, add a dependency when it is a driver, an SDK, or genuinely hard, and pin the version when you do.`,
    exercise: `Your team is about to start a new service and wants the dependency decisions written down before any code exists. You are producing the list your tech lead will review.

1. Keep the \`need\` struct and the \`verdict\` function.
2. \`verdict\` returns \`use stdlib: <target>\` when \`n.stdlib\` is true, and \`add dependency: <target>\` otherwise.
3. Print one line per need: the task padded to 16 columns, then the verdict.
4. Count the two kinds and print \`stdlib=<n> dependencies=<n>\`.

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
      "Branch on `n.stdlib` inside `verdict`. The struct field holds the decision; the function only formats it.",
      "`%-16s` pads the task name, then `fmt.Printf` appends the verdict on the same line.",
      "Count with two integers inside the loop, then `fmt.Printf(\"stdlib=%d dependencies=%d\\n\", std, dep)`.",
    ],
    keyTakeaway:
      "Every dependency joins your binary, your CVE list, and your upgrade path. Use the standard library unless it genuinely cannot do the job.",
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
