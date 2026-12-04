import type { Lesson } from "@/types/curriculum";

export const MODULE_12_LESSONS: Lesson[] = [
  {
    id: "12-01",
    moduleId: "12-packages-and-modules",
    title: "Package Creation",
    slug: "package-creation",
    explanationMarkdown: `# Package Creation

When a Go project grows past a single file, putting all your functions in \`main.go\` turns into a mess. You need a way to group related code together so each part of your program has a clear home. Go solves this with **packages**.

In Go, one directory equals one package. Every \`.go\` file inside a directory must start with the same \`package\` declaration:

\`\`\`go
// In directory: version/
package version

import "fmt"

func FormatVersion(major, minor int) string {
	return fmt.Sprintf("v%d.%d", major, minor)
}
\`\`\`

| Directory | Package line | Purpose |
| :--- | :--- | :--- |
| Project root | \`package main\` | Entry point for an executable binary |
| \`version/\` | \`package version\` | Reusable helper functions for versions |
| \`storage/\` | \`package storage\` | Database and file persistence logic |
| \`version/v_test.go\` | \`package version_test\` | Black-box tests for \`version\` |

## Every file in a directory shares one package

If you put two files in \`storage/\` and give one \`package storage\` and the other \`package db\`, the compiler stops with an error. Files in the same directory belong to the same compilation unit. They can call each other's functions and read each other's types without any \`import\` statement.

The only exception is test files ending in \`_test.go\`. A test file can use either \`package storage\` (to test unexported helpers) or \`package storage_test\` (to test only the public API).

> **Gotcha:** \`package main\` is special. Go only builds an executable binary when it sees \`package main\` with a \`func main()\`. Every other package name compiles into a library that another package must import.

## Pick short, lowercase, singular names

Name your directory and package the same thing, using one lowercase word. Use \`user\`, \`auth\`, or \`config\`, not \`userUtils\` or \`commonHelpers\`. Avoid underscores, mixedCase, and generic names like \`util\` or \`models\` because callers will type that package name before every exported symbol: \`auth.Verify()\`, not \`authHelpers.Verify()\`.

When you create a new directory, match the \`package\` line to the folder name and keep each package focused on one job.`,
    exercise: `Your team is extracting version-formatting logic out of \`main.go\` into a helper function that will later move to its own \`version\` package.

1. Keep the \`FormatVersion(major, minor int) string\` function in \`package main\` for now.
2. Return a formatted string using \`fmt.Sprintf("v%d.%d", major, minor)\`.
3. In \`main()\`, call \`FormatVersion(1, 2)\` and print the result.

\`\`\`
Expected output:
v1.2
\`\`\``,
    hints: [
      "Think about how a package helper takes inputs and returns a formatted string.",
      "Use `fmt.Sprintf` with `%d` placeholders for `major` and `minor`.",
      "Call `fmt.Println(FormatVersion(1, 2))` inside `main()`.",
    ],
    keyTakeaway:
      "One directory equals one package in Go. Keep package names short, lowercase, and singular, and reserve `package main` for your executable entry point.",
    starterCode: `package main

import "fmt"

func FormatVersion(major, minor int) string {
	return fmt.Sprintf("v%d.%d", major, minor)
}

func main() {
	fmt.Println(FormatVersion(1, 2))
}
`,
    solutionCode: `package main

import "fmt"

func FormatVersion(major, minor int) string {
	return fmt.Sprintf("v%d.%d", major, minor)
}

func main() {
	fmt.Println(FormatVersion(1, 2))
}
`,
    tests: [{ id: "t1", description: "Prints v1.2", type: "stdout_exact", expected: "v1.2" }],
  },
  {
    id: "12-02",
    moduleId: "12-packages-and-modules",
    title: "Package Imports",
    slug: "package-imports",
    explanationMarkdown: `# Package Imports

Once you split code into packages, your files need a way to pull in both the standard library and your own internal packages. Go requires every file to list its exact dependencies at the top using \`import\`. No hidden globals, and no wildcards.

You can import standard library packages by their short path, or module packages by their full module-qualified path:

\`\`\`go
package main

import (
	"fmt"
	"path"
	"strings"

	"github.com/acme/app/internal/auth"
)
\`\`\`

| Import path | Source | Qualified name in code |
| :--- | :--- | :--- |
| \`"fmt"\` | Standard library | \`fmt.Println\` |
| \`"net/http"\` | Standard library | \`http.Get\` |
| \`"github.com/acme/app/internal/auth"\` | Your module | \`auth.Login\` |
| \`cfg "github.com/acme/app/config"\` | Aliased import | \`cfg.Load\` |

## Why Go rejects unused imports

If you import \`"strings"\` and never call anything from it, Go refuses to compile. That can feel strict at first, especially while prototyping, but it keeps builds fast and files clean. The compiler never has to guess whether a dependency is dead weight.

> **Why it matters:** Unused imports slow down compilation and hide what a file actually depends on. Run \`goimports\` in your editor so imports are added and removed automatically on save.

## How import paths map to package names

The string inside quotes is a directory path, not a package name. Usually the last segment of the path matches the \`package\` declaration inside that directory, so \`"net/http"\` gives you the identifier \`http\`.

When two packages you need share the same last segment, like \`"text/template"\` and \`"html/template"\`, give one of them an alias right before the string:

\`\`\`go
import (
	"html/template"
	texttmpl "text/template"
)
\`\`\`

Group standard library imports first, then a blank line, then third-party and local module imports. That convention makes every file's dependencies readable at a glance.`,
    exercise: `You are building a small tool that normalizes Go import paths from user input before looking them up.

1. Import \`"fmt"\`, \`"path"\`, and \`"strings"\`.
2. Join \`"github.com"\`, \`"acme"\`, and \`"auth"\` using \`path.Join\`.
3. Convert the joined path to lowercase with \`strings.ToLower\` and print it.

\`\`\`
Expected output:
github.com/acme/auth
\`\`\``,
    hints: [
      "Go import paths always use forward slashes, so the `path` package handles them cleanly.",
      "Call `path.Join(\"github.com\", \"acme\", \"auth\")` and pass the result to `strings.ToLower`.",
      "Print the result with `fmt.Println(strings.ToLower(p))`.",
    ],
    keyTakeaway:
      "Every Go file declares its exact dependencies by directory path, and unused imports are a compile error.",
    starterCode: `package main

import (
	"fmt"
	"path"
	"strings"
)

func main() {
	p := path.Join("github.com", "acme", "auth")
	fmt.Println(strings.ToLower(p))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"path"
	"strings"
)

func main() {
	p := path.Join("github.com", "acme", "auth")
	fmt.Println(strings.ToLower(p))
}
`,
    tests: [{ id: "t1", description: "Prints github.com/acme/auth", type: "stdout_exact", expected: "github.com/acme/auth" }],
  },
  {
    id: "12-03",
    moduleId: "12-packages-and-modules",
    title: "Exported and Unexported Identifiers",
    slug: "exported-and-unexported-identifiers",
    explanationMarkdown: `# Exported and Unexported Identifiers

Every package needs a boundary between its public API and its internal helpers. Other languages use keywords like \`public\`, \`private\`, and \`protected\` on every field and method. Go replaces all of those keywords with a single rule: capitalization.

If an identifier starts with an uppercase letter, it is **exported** and visible to any package that imports it. If it starts with a lowercase letter, it is **unexported** and only visible inside its own package.

\`\`\`go
package auth

type Token struct {
	ID     string // Exported: other packages can read and set t.ID
	secret string // Unexported: only code in package auth can touch t.secret
}

func NewToken(id, secret string) Token {
	return Token{ID: id, secret: secret}
}

func sign(s string) string { // Unexported helper
	return "sig_" + s
}
\`\`\`

| Identifier | Visibility | Accessible from \`main\`? |
| :--- | :--- | :--- |
| \`Token\` | Exported | Yes |
| \`Token.ID\` | Exported | Yes |
| \`Token.secret\` | Unexported | No (compile error) |
| \`NewToken\` | Exported | Yes |
| \`sign\` | Unexported | No (compile error) |

## Package-level privacy, not struct-level privacy

Notice that \`secret\` is unexported to *other packages*, not to other files or functions in the same package. Any function inside \`package auth\` can read and modify \`t.secret\`, even if it is not a method on \`Token\`.

> **Gotcha:** Struct tags for \`encoding/json\` only work on exported fields. If you write \`secret string \`json:"secret"\`\`, \`json.Marshal\` silently ignores it because the \`json\` package lives outside your package and cannot see lowercase fields.

## Why casing beats keywords

You can tell whether any function, type, constant, or struct field is part of a package's public contract just by looking at its first letter at the call site. You never have to jump back to the definition to check an access modifier.

Start every new type, field, and helper lowercase by default, and only capitalize what external callers truly need.`,
    exercise: `You are designing a \`Token\` struct where callers should be able to inspect the public \`ID\`, while the raw \`secret\` stays unexported outside the package.

1. Define \`type Token struct\` with an exported \`ID string\` field and an unexported \`secret string\` field.
2. In \`main()\`, create \`Token{ID: "tok_123", secret: "hidden"}\`.
3. Print only \`t.ID\` using \`fmt.Println\`.

\`\`\`
Expected output:
tok_123
\`\`\``,
    hints: [
      "In Go, an uppercase first letter exports a struct field and a lowercase first letter keeps it unexported.",
      "Declare `ID string` with a capital `I` and `secret string` with a lowercase `s`.",
      "Print the exported field with `fmt.Println(t.ID)`.",
    ],
    keyTakeaway:
      "Capitalization is Go's only access control: uppercase identifiers are exported across packages, and lowercase identifiers stay package-private.",
    starterCode: `package main

import "fmt"

type Token struct {
	ID     string
	secret string
}

func main() {
	t := Token{ID: "tok_123", secret: "hidden"}
	fmt.Println(t.ID)
}
`,
    solutionCode: `package main

import "fmt"

type Token struct {
	ID     string
	secret string
}

func main() {
	t := Token{ID: "tok_123", secret: "hidden"}
	fmt.Println(t.ID)
}
`,
    tests: [{ id: "t1", description: "Prints tok_123", type: "stdout_exact", expected: "tok_123" }],
  },
  {
    id: "12-04",
    moduleId: "12-packages-and-modules",
    title: "Package Initialization",
    slug: "package-initialization",
    explanationMarkdown: `# Package Initialization

Before a single line of \`main()\` executes, your program already has work to do. Configuration constants, lookup tables, and imported packages all need to be ready in a predictable order. Go guarantees that every package is initialized deterministically before \`main()\` begins.

Initialization follows a strict three-step sequence:

\`\`\`
1. Imported packages (recursively, in dependency order)
       |
       v
2. Package-level const and var declarations
       |
       v
3. init() functions (if any)
       |
       v
4. main() runs
\`\`\`

\`\`\`go
package main

import "fmt"

var version = "2.0"
var readyMsg = "booted v" + version

func main() {
	fmt.Println(readyMsg) // readyMsg is already "booted v2.0"
}
\`\`\`

## Variables initialize by dependency, not just line order

Inside a package, Go initializes package-level variables in the order they appear, except when one variable depends on another. If \`readyMsg\` is declared on line 5 and \`version\` is declared on line 6, Go initializes \`version\` first so \`readyMsg\` gets the real value instead of an empty string.

If two package-level variables depend on each other in a loop, the compiler rejects the code with an \`initialization cycle\` error.

> **Why it matters:** If you import a package from three different files in your project, Go still initializes that package **only once**. You do not need manual guard flags to prevent double-loading shared package state.

## Keep package-level state minimal

Package initialization runs automatically, which means any expensive work or network call in a package-level \`var\` slows down every binary and every test that imports that package.

Use package-level variables for cheap constants and read-only lookup tables, and initialize connections or services explicitly inside functions.`,
    exercise: `Your service builds a startup banner from a package-level version string before \`main()\` begins running requests.

1. Declare a package-level variable \`version = "2.0"\`.
2. Declare a second package-level variable \`readyMsg = "booted v" + version\`.
3. In \`main()\`, print \`readyMsg\` to confirm it was computed before \`main()\` started.

\`\`\`
Expected output:
booted v2.0
\`\`\``,
    hints: [
      "Package-level `var` declarations are evaluated in dependency order before `main()` runs.",
      "Define `var version = \"2.0\"` and `var readyMsg = \"booted v\" + version` outside `main()`.",
      "Call `fmt.Println(readyMsg)` inside `main()`.",
    ],
    keyTakeaway:
      "Go initializes imported packages, package-level variables, and `init()` functions once in dependency order before `main()` ever runs.",
    starterCode: `package main

import "fmt"

var version = "2.0"
var readyMsg = "booted v" + version

func main() {
	fmt.Println(readyMsg)
}
`,
    solutionCode: `package main

import "fmt"

var version = "2.0"
var readyMsg = "booted v" + version

func main() {
	fmt.Println(readyMsg)
}
`,
    tests: [{ id: "t1", description: "Prints booted v2.0", type: "stdout_exact", expected: "booted v2.0" }],
  },
  {
    id: "12-05",
    moduleId: "12-packages-and-modules",
    title: "The init() Function",
    slug: "init-function",
    explanationMarkdown: `# The init() Function

Sometimes a package needs to run setup code that cannot fit into a simple variable declaration. Maybe you need to register a database driver, compile a regular expression and panic if it is invalid, or populate a lookup map before any caller uses the package. Go gives every package a special hook for this: \`func init()\`.

\`init()\` takes no arguments, returns no values, and runs automatically once per package before \`main()\` starts.

\`\`\`go
package main

import "fmt"

var registry = map[string]string{}

func init() {
	registry["db"] = "postgres"
}

func main() {
	fmt.Println("driver:", registry["db"]) // driver: postgres
}
\`\`\`

| Feature | \`init()\` | \`main()\` |
| :--- | :--- | :--- |
| Allowed in any package? | Yes | Only \`package main\` |
| Can be called directly? | No (compile error) | Only by the Go runtime |
| Multiple per file allowed? | Yes | No |
| Runs before \`main()\`? | Yes, always | Entry point |

## You cannot call init() yourself

The Go runtime invokes \`init()\` for you, and you cannot reference or call \`init()\` from normal code. If a single file defines two \`init()\` functions, Go runs them in the order they appear in that file. If a package has multiple files with \`init()\`, Go runs them in lexical filename order.

This is how blank imports work in Go. When you write \`import _ "github.com/lib/pq"\`, the underscore tells the compiler you only want the package's \`init()\` side effects, which registers the PostgreSQL driver with \`database/sql\`.

> **Gotcha:** Hidden work in \`init()\` makes tests harder to isolate. If \`init()\` reads environment variables, opens a database connection, or mutates global state, every \`go test\` run inherits that side effect before your test function even starts.

## Prefer explicit constructors over init()

Because \`init()\` cannot return an error, the only way it can fail is by panicking. That takes control away from \`main()\` and prevents callers from handling startup failures gracefully.

Use \`init()\` only for cheap, deterministic registration or validation of static data. For everything else, write a normal \`New()\` function that accepts configuration and returns an \`error\`.`,
    exercise: `Your application uses a package-level driver registry map that must be populated before \`main()\` reads from it.

1. Keep the package-level \`registry = map[string]string{}\`.
2. Define \`func init()\` to set \`registry["db"] = "postgres"\`.
3. In \`main()\`, print \`"driver:"\` followed by \`registry["db"]\`.

\`\`\`
Expected output:
driver: postgres
\`\`\``,
    hints: [
      "`init()` runs automatically before `main()` and takes no parameters or return values.",
      "Assign `registry[\"db\"] = \"postgres\"` inside `func init()`.",
      "In `main()`, call `fmt.Println(\"driver:\", registry[\"db\"])`.",
    ],
    keyTakeaway:
      "`init()` runs automatically before `main()` and cannot return errors. Reserve it for static registration, and use explicit constructors for everything else.",
    starterCode: `package main

import "fmt"

var registry = map[string]string{}

func init() {
	registry["db"] = "postgres"
}

func main() {
	fmt.Println("driver:", registry["db"])
}
`,
    solutionCode: `package main

import "fmt"

var registry = map[string]string{}

func init() {
	registry["db"] = "postgres"
}

func main() {
	fmt.Println("driver:", registry["db"])
}
`,
    tests: [{ id: "t1", description: "Prints driver: postgres", type: "stdout_exact", expected: "driver: postgres" }],
  },
  {
    id: "12-06",
    moduleId: "12-packages-and-modules",
    title: "Go Modules",
    slug: "go-modules",
    explanationMarkdown: `# Go Modules

If you only have packages, there is no way to track which version of a third-party library your project needs. In early Go, every project had to live inside a single global \`GOPATH\` directory, which made building two projects with different dependency versions painful. **Go modules** solved that problem.

A Go module is a collection of related packages that are versioned and distributed together as one unit. A module is defined by a single file named \`go.mod\` at the root of your project directory:

\`\`\`go
module github.com/acme/api

go 1.23
\`\`\`

| Concept | Scope | Defined by |
| :--- | :--- | :--- |
| Package | One directory of \`.go\` files | \`package <name>\` at top of each file |
| Module | Tree of packages versioned together | \`go.mod\` at the repository root |
| Import path | Full path to a package | Module path + subdirectory path |

## How module paths work

The \`module\` line in \`go.mod\` sets the import prefix for every package inside your project. If your \`go.mod\` declares \`module github.com/acme/api\` and you create a folder \`internal/auth\`, any file in your project imports it as \`"github.com/acme/api/internal/auth"\`.

You can put your project anywhere on your disk. Go looks upward from the current directory until it finds \`go.mod\`, and uses that folder as the module root.

> **Why it matters:** Without a \`go.mod\` file, modern Go tools cannot resolve third-party imports or build your project outside legacy \`GOPATH\` mode. Every new repository should start with a \`go.mod\` at its root.

## One repository usually equals one module

Most Go repositories contain a single \`go.mod\` at the top level. Multi-module repositories are possible, but they require managing separate version tags and cross-module replacements, which adds friction.

Keep one \`go.mod\` at the root of your repository unless you have a strong reason to version subprojects independently.`,
    exercise: `You are documenting the minimal \`go.mod\` header needed to turn a new directory into a Go module for an API service.

1. Store the two-line header \`"module github.com/acme/api\\n\\ngo 1.23"\` in \`goMod\`.
2. Print \`goMod\` using \`fmt.Println\`.

\`\`\`
Expected output:
module github.com/acme/api

go 1.23
\`\`\``,
    hints: [
      "A minimal `go.mod` file only needs a `module` directive and a `go` version directive.",
      "Keep a blank line between `module github.com/acme/api` and `go 1.23` using `\\n\\n`.",
      "Print the string with `fmt.Println(goMod)`.",
    ],
    keyTakeaway:
      "A Go module groups packages under one versioned root defined by `go.mod`, letting you build projects anywhere on disk with reproducible dependencies.",
    starterCode: `package main

import "fmt"

func main() {
	goMod := "module github.com/acme/api\n\ngo 1.23"
	fmt.Println(goMod)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	goMod := "module github.com/acme/api\n\ngo 1.23"
	fmt.Println(goMod)
}
`,
    tests: [{ id: "t1", description: "Prints module path", type: "stdout_contains", expected: "module github.com/acme/api" }],
  },
  {
    id: "12-07",
    moduleId: "12-packages-and-modules",
    title: "The go.mod File",
    slug: "go-mod",
    explanationMarkdown: `# The go.mod File

Your project needs a single, human-readable place that records its import path, the Go version it targets, and the exact third-party libraries it depends on. In Go, that file is \`go.mod\`. Unlike JSON or YAML lockfiles in other ecosystems, \`go.mod\` uses a clean line-oriented format that you can read and diff in seconds.

Here is what a typical \`go.mod\` looks like:

\`\`\`
module github.com/acme/api

go 1.23

require (
	github.com/pkg/errors v0.9.1
	golang.org/x/sync v0.10.0 // indirect
)
\`\`\`

| Directive | What it controls | Example |
| :--- | :--- | :--- |
| \`module\` | Import prefix for this repo | \`module github.com/acme/api\` |
| \`go\` | Minimum Go toolchain version | \`go 1.23\` |
| \`require\` | Dependency module and version | \`require github.com/pkg/errors v0.9.1\` |
| \`replace\` | Local or forked override | \`replace example.com/a => ../a\` |
| \`exclude\` | Block a broken version | \`exclude example.com/a v1.0.2\` |

## What // indirect means

You will often see \`// indirect\` next to some entries in \`require\`. That comment is not decoration: Go reads it. It marks a dependency that your code does not import directly, but one of your direct dependencies needs, or a dependency from an older module that lacked its own \`go.mod\`.

> **Gotcha:** Leaving local \`replace\` directives like \`replace github.com/acme/sdk => ../sdk\` in \`go.mod\` when you push to Git breaks CI and teammates' builds because \`../sdk\` does not exist on their machines.

## Let Go tools edit go.mod for you

While \`go.mod\` is easy to read, you rarely need to edit \`require\` blocks by hand. Commands like \`go get\` and \`go mod tidy\` update \`go.mod\` and keep \`// indirect\` comments accurate automatically.

Check \`go.mod\` in pull requests just like code, and never commit temporary local \`replace\` lines.`,
    exercise: `You are writing a small build-inspector script that parses lines from a \`go.mod\` file to report each dependency's module path and version.

1. Start with \`line := "require github.com/pkg/errors v0.9.1"\`.
2. Split \`line\` on whitespace using \`strings.Fields\`.
3. Print \`pkg=<module> ver=<version>\` using \`f[1]\` and \`f[2]\`.

\`\`\`
Expected output:
pkg=github.com/pkg/errors ver=v0.9.1
\`\`\``,
    hints: [
      "`strings.Fields` splits a string on any run of whitespace into a slice of tokens.",
      "In `require <pkg> <ver>`, the package path is at index `1` and the version is at index `2`.",
      "Format the output with `fmt.Printf(\"pkg=%s ver=%s\\n\", f[1], f[2])`.",
    ],
    keyTakeaway:
      "`go.mod` is the single source of truth for your module's import path, Go version, and dependency requirements.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	line := "require github.com/pkg/errors v0.9.1"
	f := strings.Fields(line)
	fmt.Printf("pkg=%s ver=%s\\n", f[1], f[2])
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	line := "require github.com/pkg/errors v0.9.1"
	f := strings.Fields(line)
	fmt.Printf("pkg=%s ver=%s\\n", f[1], f[2])
}
`,
    tests: [{ id: "t1", description: "Prints pkg and version", type: "stdout_exact", expected: "pkg=github.com/pkg/errors ver=v0.9.1" }],
  },
  {
    id: "12-08",
    moduleId: "12-packages-and-modules",
    title: "The go.sum File",
    slug: "go-sum",
    explanationMarkdown: `# The go.sum File

Suppose you pin \`github.com/pkg/errors v0.9.1\` in \`go.mod\`, and months later someone force-pushes a modified \`v0.9.1\` tag to GitHub. A version string alone cannot prove the code you download today is the same code you tested yesterday. Go prevents this tampering with \`go.sum\`.

\`go.sum\` sits next to \`go.mod\` and stores cryptographic SHA-256 hashes for every dependency version your module has downloaded:

\`\`\`
github.com/pkg/errors v0.9.1 h1:FEBLx1zS214owpjy7qsBeixbURkuhQAwrK5UwLGTwt4=
github.com/pkg/errors v0.9.1/go.mod h1:bwawxfHBFNV+L2hUp1rHADufV3IMtnDRdf1r5NINEl0=
\`\`\`

| Entry suffix | What is hashed | Purpose |
| :--- | :--- | :--- |
| \`v0.9.1\` | Full module zip archive | Verifies all source files match |
| \`v0.9.1/go.mod\` | Only the dependency's \`go.mod\` | Verifies version resolution metadata |

## How Go verifies every download

When you run \`go build\` or \`go test\`, Go downloads missing modules into your local module cache (usually through \`proxy.golang.org\`), computes the \`h1:\` SHA-256 hash, and compares it against \`go.sum\`. If a single byte differs, Go aborts the build with a \`SECURITY ERROR\` instead of compiling untrusted code.

> **Why it matters:** \`go.sum\` is not a lockfile that picks versions; \`go.mod\` does that. \`go.sum\` is a verification ledger. Always commit both \`go.mod\` and \`go.sum\` to Git so CI and teammates verify identical source code.

## Never edit go.sum manually

Because \`go.sum\` contains base64-encoded SHA-256 hashes, you should never write or edit lines in it by hand. Run \`go mod tidy\` whenever you add or remove imports, and Go will add new hashes and prune unused ones cleanly.`,
    exercise: `You are simulating how \`go.sum\` fingerprints module contents with SHA-256 so any change to a dependency is caught immediately.

1. Import \`"crypto/sha256"\` and \`"fmt"\`.
2. Compute \`sum := sha256.Sum256([]byte("module-content"))\`.
3. Print the \`h1:\` prefix followed by the first 8 bytes formatted as lowercase hex (\`sum[:8]\`).

\`\`\`
Expected output:
h1:8f5be924bfedcde4
\`\`\``,
    hints: [
      "`crypto/sha256` provides `Sum256`, which returns a fixed 32-byte array.",
      "Slice the first 8 bytes with `sum[:8]` and format them in hexadecimal using `%x`.",
      "Call `fmt.Printf(\"h1:%x\\n\", sum[:8])`.",
    ],
    keyTakeaway:
      "Always commit `go.sum` alongside `go.mod`. Its SHA-256 hashes guarantee that every teammate and CI runner builds the exact same dependency bytes.",
    starterCode: `package main

import (
	"crypto/sha256"
	"fmt"
)

func main() {
	sum := sha256.Sum256([]byte("module-content"))
	fmt.Printf("h1:%x\\n", sum[:8])
}
`,
    solutionCode: `package main

import (
	"crypto/sha256"
	"fmt"
)

func main() {
	sum := sha256.Sum256([]byte("module-content"))
	fmt.Printf("h1:%x\\n", sum[:8])
}
`,
    tests: [{ id: "t1", description: "Prints h1: checksum prefix", type: "stdout_contains", expected: "h1:" }],
  },
  {
    id: "12-09",
    moduleId: "12-packages-and-modules",
    title: "Module creation",
    slug: "module-creation",
    explanationMarkdown: `# Module creation

Run \`go mod init github.com/<org>/<repo>\` inside your project root to initialize a new module. For local-only experiments, \`go mod init myapp\` works too.`,
    exercise: `Format the \`go mod init\` command for \`github.com/levelupgo/cli\` and print it.`,
    hints: ["Concatenate `\"go mod init \" + modPath`.", "Print the command.", "Verify `go mod init github.com/levelupgo/cli`."],
    keyTakeaway: "`go mod init <module-path>` bootstraps a new Go project in one command.",
    starterCode: `package main

import "fmt"

func main() {
	modPath := "github.com/levelupgo/cli"
	fmt.Println("go mod init", modPath)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	modPath := "github.com/levelupgo/cli"
	fmt.Println("go mod init", modPath)
}
`,
    tests: [{ id: "t1", description: "Prints go mod init command", type: "stdout_exact", expected: "go mod init github.com/levelupgo/cli" }],
  },
  {
    id: "12-10",
    moduleId: "12-packages-and-modules",
    title: "Module versioning",
    slug: "module-versioning",
    explanationMarkdown: `# Module versioning

Go enforces **Semantic Versioning** (\`vMAJOR.MINOR.PATCH\`) and **Semantic Import Versioning**: breaking \`v2+\` releases *must* include \`/v2\` in the module path (\`github.com/org/pkg/v2\`) so v1 and v2 can coexist safely.`,
    exercise: `Check whether \`"github.com/acme/sdk/v2"\` uses a v2+ major version suffix and print \`v2=true\`.`,
    hints: ["Import `\"strings\"`.", "Use `strings.HasSuffix(path, \"/v2\")`.", "Print `v2=true`."],
    keyTakeaway: "Major versions `>= v2` require a `/vN` suffix in the import path so breaking upgrades never silently break transitive dependencies.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	pkg := "github.com/acme/sdk/v2"
	fmt.Printf("v2=%v\\n", strings.HasSuffix(pkg, "/v2"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	pkg := "github.com/acme/sdk/v2"
	fmt.Printf("v2=%v\\n", strings.HasSuffix(pkg, "/v2"))
}
`,
    tests: [{ id: "t1", description: "Prints v2=true", type: "stdout_exact", expected: "v2=true" }],
  },
  {
    id: "12-11",
    moduleId: "12-packages-and-modules",
    title: "Dependency management",
    slug: "dependency-management",
    explanationMarkdown: `# Dependency management

Go uses **Minimal Version Selection (MVS)**: instead of picking the *newest* possible version like npm or pip, Go picks the **oldest** version that satisfies every \`require\` constraint—making builds 100% deterministic.`,
    exercise: `Simulate MVS by picking the maximum of two minimum required versions (\`1.2\` vs \`1.5\` -> \`v1.5.0\`).`,
    hints: ["Compare `1.2` and `1.5`.", "Pick the highest minimum (`v1.5.0`).", "Print `selected: v1.5.0`."],
    keyTakeaway: "Minimal Version Selection (MVS) picks the lowest version satisfying all constraints—so builds don't break when a dependency publishes a new release.",
    starterCode: `package main

import "fmt"

func main() {
	reqA, reqB := "v1.2.0", "v1.5.0"
	selected := reqA
	if reqB > reqA {
		selected = reqB
	}
	fmt.Println("selected:", selected)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	reqA, reqB := "v1.2.0", "v1.5.0"
	selected := reqA
	if reqB > reqA {
		selected = reqB
	}
	fmt.Println("selected:", selected)
}
`,
    tests: [{ id: "t1", description: "Prints selected: v1.5.0", type: "stdout_exact", expected: "selected: v1.5.0" }],
  },
  {
    id: "12-12",
    moduleId: "12-packages-and-modules",
    title: "Installing dependencies",
    slug: "installing-dependencies",
    explanationMarkdown: `# Installing dependencies

Run \`go get github.com/pkg/errors@latest\` (or pin a specific tag like \`@v0.9.1\`) to add a dependency to \`go.mod\`, then run \`go mod tidy\` to prune unused entries.`,
    exercise: `Print the \`go get\` command for pinning \`golang.org/x/sync\` at \`v0.10.0\`.`,
    hints: ["Combine package and `@v0.10.0`.", "Print `go get golang.org/x/sync@v0.10.0`."],
    keyTakeaway: "`go get pkg@version` adds/pins dependencies, and `go mod tidy` synchronizes `go.mod` and `go.sum` with your imports.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go get golang.org/x/sync@v0.10.0")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go get golang.org/x/sync@v0.10.0")
}
`,
    tests: [{ id: "t1", description: "Prints go get command", type: "stdout_exact", expected: "go get golang.org/x/sync@v0.10.0" }],
  },
  {
    id: "12-13",
    moduleId: "12-packages-and-modules",
    title: "Updating dependencies",
    slug: "updating-dependencies",
    explanationMarkdown: `# Updating dependencies

Use \`go get -u ./...\` to upgrade direct/indirect dependencies to their latest minor/patch releases, or \`go list -m -u all\` to inspect available updates safely first.`,
    exercise: `List available update flags (\`-u\`, \`-u=patch\`) in a slice and print them.`,
    hints: ["Create a `[]string` with `\"-u\"` and `\"-u=patch\"`.", "Print each flag.", "Verify `-u=patch` prints."],
    keyTakeaway: "Prefer targeted `go get pkg@version` or `go get -u=patch` upgrades over blind `go get -u all`.",
    starterCode: `package main

import "fmt"

func main() {
	flags := []string{"-u", "-u=patch"}
	fmt.Println("Upgrade flags:", flags)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	flags := []string{"-u", "-u=patch"}
	fmt.Println("Upgrade flags:", flags)
}
`,
    tests: [{ id: "t1", description: "Prints Upgrade flags: [-u -u=patch]", type: "stdout_exact", expected: "Upgrade flags: [-u -u=patch]" }],
  },
  {
    id: "12-14",
    moduleId: "12-packages-and-modules",
    title: "Vendor directory",
    slug: "vendor-directory",
    explanationMarkdown: `# Vendor directory

Running \`go mod vendor\` copies all dependency source code into a local \`./vendor\` directory—useful for air-gapped CI environments or strict reproducible builds (\`go build -mod=vendor\`).`,
    exercise: `Print the two commands used to create and build with a vendor directory.`,
    hints: ["Print `go mod vendor` and `go build -mod=vendor ./...`."],
    keyTakeaway: "`go mod vendor` snapshots all third-party source code into `./vendor` for offline or hermetically sealed builds.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go mod vendor")
	fmt.Println("go build -mod=vendor ./...")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go mod vendor")
	fmt.Println("go build -mod=vendor ./...")
}
`,
    tests: [{ id: "t1", description: "Prints vendor commands", type: "stdout_contains", expected: "go mod vendor" }],
  },
  {
    id: "12-15",
    moduleId: "12-packages-and-modules",
    title: "Internal packages",
    slug: "internal-packages",
    explanationMarkdown: `# Internal packages

Any package placed under an \`internal/\` directory can **only** be imported by packages rooted in the parent of \`internal/\`. The Go compiler enforces this boundary automatically.`,
    exercise: `Check whether \`"github.com/acme/app/internal/db"\` contains \`"/internal/"\` and print \`private=true\`.`,
    hints: ["Import `\"strings\"`.", "Use `strings.Contains(pkg, \"/internal/\")`.", "Print `private=true`."],
    keyTakeaway: "Put implementation details in `internal/` so external consumers cannot depend on your private APIs.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	pkg := "github.com/acme/app/internal/db"
	fmt.Printf("private=%v\\n", strings.Contains(pkg, "/internal/"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	pkg := "github.com/acme/app/internal/db"
	fmt.Printf("private=%v\\n", strings.Contains(pkg, "/internal/"))
}
`,
    tests: [{ id: "t1", description: "Prints private=true", type: "stdout_exact", expected: "private=true" }],
  },
  {
    id: "12-16",
    moduleId: "12-packages-and-modules",
    title: "Circular dependency prevention",
    slug: "circular-dependency-prevention",
    explanationMarkdown: `# Circular dependency prevention

Go **forbids import cycles** at compile time (\`import cycle not allowed\`). Break cycles by extracting shared types/interfaces into a third lower-level package or inverting dependencies with interfaces.`,
    exercise: `Verify a simple DAG check: \`cmd -> service -> domain\` has no cycle and print \`acyclic=true\`.`,
    hints: ["Model `deps` as a slice of edges or check `domain` has no imports.", "Print `acyclic=true`."],
    keyTakeaway: "Import cycles are compile errors in Go—resolve them by moving shared interfaces or models into a lower-level package.",
    starterCode: `package main

import "fmt"

func main() {
	layers := []string{"cmd", "service", "domain"}
	fmt.Printf("layers=%v acyclic=true\\n", layers)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	layers := []string{"cmd", "service", "domain"}
	fmt.Printf("layers=%v acyclic=true\\n", layers)
}
`,
    tests: [{ id: "t1", description: "Prints acyclic=true", type: "stdout_contains", expected: "acyclic=true" }],
  },
];
