import type { Lesson } from "@/types/curriculum";

export const MODULE_12_LESSONS: Lesson[] = [
  {
    id: "12-01",
    moduleId: "12-packages-and-modules",
    title: "Package Creation",
    slug: "package-creation",
    explanationMarkdown: `# Package Creation

A package is a group of related \`.go\` files in one directory.

In Go, one directory equals one package. Every \`.go\` file in a directory starts with the same \`package\` line:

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

## What files in one directory share

All files in one directory belong to one package. The compiler gives an error if two files in one directory use different package names.

For example, if one file in \`storage/\` uses \`package storage\` and another uses \`package db\`, compilation stops.

Files in the same package can call each other's functions. They can use each other's types. They do not need an \`import\` statement for this.

Test files are the exception. A file ending in \`_test.go\` can use \`package storage\`. This lets it test unexported helpers. Or it can use \`package storage_test\`. This lets it test only the public API.

> **Gotcha:** \`package main\` is special. Go builds an executable file only when it sees \`package main\` with a \`func main()\`. Every other package compiles as a library. Another package must import a library to use it.

## How to name a package

Use the same name for the directory and the package. Use one lowercase word. Use \`user\`, \`auth\`, or \`config\`. Do not use \`userUtils\` or \`commonHelpers\`.

Avoid underscores, mixedCase, and generic names like \`util\` or \`models\`.

Callers type the package name before every exported name. They write \`auth.Verify()\`, not \`authHelpers.Verify()\`.

When you create a directory, match the \`package\` line to the folder name. Keep each package focused on one job.`,
    exercise: `Write a version-formatting function.

1. Keep the \`FormatVersion(major, minor int) string\` function in \`package main\`.
2. Return a formatted string with \`fmt.Sprintf("v%d.%d", major, minor)\`.
3. In \`main()\`, call \`FormatVersion(1, 2)\`. Print the result.

\`\`\`
Expected output:
v1.2
\`\`\``,
    hints: [
      "Use `fmt.Sprintf` to format the two numbers as a string.",
      "Use `%d` placeholders for `major` and `minor`.",
      "`fmt.Println(FormatVersion(1, 2))`",
    ],
    keyTakeaway:
      "One directory equals one package. Use short, lowercase, singular package names, and use `package main` only for the executable entry point.",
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

An import lists a package that a file uses.

Every file lists its exact dependencies at the top with \`import\`. Go has no hidden global imports. Go has no wildcard imports.

Use the short path for a standard library package. Use the full module path for a package in your own module:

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

## Common mistake: unused imports

If you import \`"strings"\` and never use it, Go does not compile the file.

Unused imports slow down compilation. They also hide what a file actually uses.

> **Why it matters:** Run \`goimports\` in your editor. It adds and removes imports automatically on save.

## How to use import paths

The string in quotes is a directory path. It is not a package name.

Usually, the last part of the path matches the \`package\` line in that directory. So \`"net/http"\` gives you the name \`http\`.

Two packages can share the same last part. For example, \`"text/template"\` and \`"html/template"\` both end in \`template\`. Give one of them an alias before the string:

\`\`\`go
import (
	"html/template"
	texttmpl "text/template"
)
\`\`\`

Put standard library imports first. Leave a blank line. Then put third-party imports and local module imports.`,
    exercise: `Write code that builds and prints a lowercase import path.

1. Import \`"fmt"\`, \`"path"\`, and \`"strings"\`.
2. Join \`"github.com"\`, \`"acme"\`, and \`"auth"\` with \`path.Join\`.
3. Convert the joined path to lowercase with \`strings.ToLower\`.
4. Print the result.

\`\`\`
Expected output:
github.com/acme/auth
\`\`\``,
    hints: [
      "Use the `path` package. Import paths use forward slashes.",
      "Use `path.Join(\"github.com\", \"acme\", \"auth\")`. Pass the result to `strings.ToLower`.",
      "`fmt.Println(strings.ToLower(p))`",
    ],
    keyTakeaway:
      "Every file lists its imports by directory path at the top, and an unused import is a compile error.",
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

Exported and unexported identifiers control what other packages can use.

An identifier is a name, like a function, type, or field name.

Other languages use keywords like \`public\`, \`private\`, and \`protected\`. Go uses capitalization instead.

If a name starts with an uppercase letter, it is **exported**. Any package that imports this package can use it.

If a name starts with a lowercase letter, it is **unexported**. Only code in the same package can use it.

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

## What unexported means

The \`secret\` field is unexported to other packages. It is not hidden from other files in the same package.

Any function in \`package auth\` can read and change \`t.secret\`. This is true even if the function is not a method on \`Token\`.

> **Gotcha:** \`encoding/json\` struct tags work only on exported fields. If you write \`secret string \`json:"secret"\`\`, \`json.Marshal\` ignores the field. The \`json\` package is outside your package. It cannot see lowercase fields.

## How to use capitalization

Look at the first letter of a name. You can tell if it is part of the public API.

An uppercase first letter means other packages can use the name. A lowercase first letter means only the same package can use it.

Start every new type, field, and helper with a lowercase letter. Capitalize only the names that other packages truly need.`,
    exercise: `Write a \`Token\` struct with one exported field and one unexported field.

1. Define \`type Token struct\` with \`ID string\` and \`secret string\`.
2. In \`main()\`, create \`Token{ID: "tok_123", secret: "hidden"}\`.
3. Print \`t.ID\` with \`fmt.Println\`.

\`\`\`
Expected output:
tok_123
\`\`\``,
    hints: [
      "Use uppercase for an exported field. Use lowercase for an unexported field.",
      "Write `ID string` with a capital `I` and `secret string` with a lowercase `s`.",
      "`fmt.Println(t.ID)`",
    ],
    keyTakeaway:
      "Capitalization is Go's access control: uppercase names are exported to other packages, and lowercase names stay inside the package.",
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

Package initialization is the setup Go runs before \`main()\` starts. Go initializes every package in a fixed order before \`main()\` begins.

Go uses this order:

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

## How Go initializes variables

Go initializes package-level variables in the order they appear. There is one exception.

If one variable depends on another variable, Go initializes the depended-on variable first.

For example, \`readyMsg\` is on line 5 and \`version\` is on line 6. \`readyMsg\` uses \`version\`. Go initializes \`version\` first. So \`readyMsg\` gets the real value, not an empty string.

If two package-level variables depend on each other in a loop, the compiler gives an \`initialization cycle\` error.

> **Why it matters:** If you import a package in three files, Go initializes that package **only once**. You do not need a manual flag to stop it from loading twice.

## Common mistake: heavy package-level initialization

Package initialization runs automatically. Expensive work in a package-level \`var\` slows down every binary that imports the package. It also slows down every test that imports the package. This includes network calls.

Use package-level variables for cheap constants and read-only lookup tables. Set up connections or services inside functions instead.`,
    exercise: `Write package-level variables that Go computes before \`main()\` starts.

1. Declare \`version = "2.0"\` at package level.
2. Declare \`readyMsg = "booted v" + version\` at package level.
3. In \`main()\`, print \`readyMsg\`.

\`\`\`
Expected output:
booted v2.0
\`\`\``,
    hints: [
      "Declare both variables outside `main()`, at package level.",
      "Write `var version = \"2.0\"` and `var readyMsg = \"booted v\" + version`.",
      "`fmt.Println(readyMsg)`",
    ],
    keyTakeaway:
      "Go initializes imported packages, package-level variables, and `init()` functions once, in dependency order, before `main()` runs.",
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

The \`init()\` function runs setup code for a package.

Use \`init()\` when setup does not fit in a variable declaration. Examples: register a database driver, compile a regular expression, or fill a lookup map before any caller uses the package.

\`init()\` takes no arguments. It returns no values. Go runs it automatically once per package before \`main()\` starts.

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

## Common mistake: calling init() yourself

You cannot call \`init()\` yourself. You cannot refer to \`init()\` in normal code. The Go runtime calls it for you.

If one file defines two \`init()\` functions, Go runs them in the order they appear in the file.

If a package has \`init()\` functions in multiple files, Go runs them in lexical filename order. Lexical order means alphabetical order of the file names.

A blank import runs only the package's \`init()\` function. For example, \`import _ "github.com/lib/pq"\` uses the underscore to say: import this package for its side effects only.

The side effect here is registration. The \`init()\` function in that package registers the PostgreSQL driver with \`database/sql\`.

> **Gotcha:** Work in \`init()\` makes tests harder to isolate. If \`init()\` reads environment variables, opens a database connection, or changes global state, every \`go test\` run gets that side effect before the test function starts.

## When to use init()

\`init()\` cannot return an error. It can fail only by panicking. So \`main()\` cannot handle the failure.

Use \`init()\` only for cheap, fixed registration or checks on static data.

For other setup, write a normal \`New()\` function. Pass configuration to \`New()\`. Return an \`error\` from \`New()\`.`,
    exercise: `Fill a package-level map in \`init()\`, then read it in \`main()\`.

1. Keep the package-level \`registry = map[string]string{}\`.
2. Define \`func init()\`. Set \`registry["db"] = "postgres"\` inside it.
3. In \`main()\`, print \`"driver:"\` and \`registry["db"]\`.

\`\`\`
Expected output:
driver: postgres
\`\`\``,
    hints: [
      "Use `func init()` with no parameters and no return values.",
      "Write `registry[\"db\"] = \"postgres\"` inside `func init()`.",
      "`fmt.Println(\"driver:\", registry[\"db\"])`",
    ],
    keyTakeaway:
      "`init()` runs automatically before `main()` and cannot return an error, so use it only for static registration.",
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

A Go module is a group of related packages with one version.

Packages alone do not track which version of a third-party library a project needs. In early Go, every project had to live in one global \`GOPATH\` directory. Two projects could not easily use different versions of the same library.

**Go modules** fixed this problem.

A module is defined by one file named \`go.mod\` at the root of the project directory:

\`\`\`go
module github.com/acme/api

go 1.23
\`\`\`

| Concept | Scope | Defined by |
| :--- | :--- | :--- |
| Package | One directory of \`.go\` files | \`package <name>\` at top of each file |
| Module | Tree of packages versioned together | \`go.mod\` at the repository root |
| Import path | Full path to a package | Module path + subdirectory path |

## How to use module paths

The \`module\` line in \`go.mod\` sets the import prefix for every package in the project.

If \`go.mod\` declares \`module github.com/acme/api\` and you create a folder \`internal/auth\`, files in the project import it as \`"github.com/acme/api/internal/auth"\`.

You can put the project anywhere on disk. Go searches upward from the current directory until it finds \`go.mod\`. That folder is the module root.

> **Why it matters:** Without \`go.mod\`, current Go tools cannot resolve third-party imports. They cannot build the project outside legacy \`GOPATH\` mode. Start every new repository with a \`go.mod\` at its root.

## How many modules per repository

Most Go repositories have one \`go.mod\` at the top level.

A repository can have more than one module. But you then manage separate version tags for each module. You also manage replacements across modules. This adds work.

Keep one \`go.mod\` at the root unless you need to version subprojects separately.`,
    exercise: `Write a minimal \`go.mod\` header and print it.

1. Store \`"module github.com/acme/api\\n\\ngo 1.23"\` in \`goMod\`.
2. Print \`goMod\` with \`fmt.Println\`.

\`\`\`
Expected output:
module github.com/acme/api

go 1.23
\`\`\``,
    hints: [
      "A minimal `go.mod` needs a `module` line and a `go` line.",
      "Put a blank line between them with `\\n\\n`.",
      "`fmt.Println(goMod)`",
    ],
    keyTakeaway:
      "A Go module groups packages under one versioned root defined by `go.mod`.",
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

The \`go.mod\` file records the module's import path, the Go version it needs, and its third-party dependencies.

A dependency is a library from another module that this project uses.

\`go.mod\` uses one directive per line. You can read it and compare versions in a diff.

Here is a typical \`go.mod\` file:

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

Go reads the \`// indirect\` comment. It is not decoration.

It marks a dependency with these properties:

- Your code does not import it directly.
- One of your direct dependencies needs it. Or it comes from an older module with no \`go.mod\` file.

> **Gotcha:** Do not commit a local \`replace\` line like \`replace github.com/acme/sdk => ../sdk\`. The path \`../sdk\` does not exist on teammates' machines. It breaks CI and their builds.

## How to edit go.mod

You rarely need to edit \`require\` blocks by hand. Use Go tools instead.

\`go get\` adds dependencies. \`go mod tidy\` updates \`go.mod\` and keeps \`// indirect\` comments correct.

Review \`go.mod\` in pull requests like code. Never commit temporary local \`replace\` lines.`,
    exercise: `Parse one \`go.mod\` line and print its module path and version.

1. Start with \`line := "require github.com/pkg/errors v0.9.1"\`.
2. Split \`line\` on whitespace with \`strings.Fields\`.
3. Print \`pkg=<module> ver=<version>\` with \`f[1]\` and \`f[2]\`.

\`\`\`
Expected output:
pkg=github.com/pkg/errors ver=v0.9.1
\`\`\``,
    hints: [
      "Use `strings.Fields`. It splits a string on whitespace.",
      "In `require <pkg> <ver>`, the package path is index `1` and the version is index `2`.",
      "`fmt.Printf(\"pkg=%s ver=%s\\n\", f[1], f[2])`",
    ],
    keyTakeaway:
      "`go.mod` records the module path, the Go version, and all dependency requirements in one file.",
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

The \`go.sum\` file stores a hash for every downloaded dependency.

A hash is a short string computed from data. The same data always gives the same hash. Different data gives a different hash.

A version string alone cannot prove that downloaded code is the same as tested code. Someone could change the code behind a version tag, like \`github.com/pkg/errors v0.9.1\`, after you tested it.

Go uses \`go.sum\` to detect this change.

\`go.sum\` sits next to \`go.mod\`. It stores SHA-256 hashes for every dependency version the module has downloaded. SHA-256 is a hash function that produces a 32-byte result.

\`\`\`
github.com/pkg/errors v0.9.1 h1:FEBLx1zS214owpjy7qsBeixbURkuhQAwrK5UwLGTwt4=
github.com/pkg/errors v0.9.1/go.mod h1:bwawxfHBFNV+L2hUp1rHADufV3IMtnDRdf1r5NINEl0=
\`\`\`

| Entry suffix | What is hashed | Purpose |
| :--- | :--- | :--- |
| \`v0.9.1\` | Full module zip archive | Verifies all source files match |
| \`v0.9.1/go.mod\` | Only the dependency's \`go.mod\` | Verifies version resolution metadata |

## How Go checks every download

When you run \`go build\` or \`go test\`, Go does this:

1. Go downloads missing modules into the local module cache. It usually uses \`proxy.golang.org\`.
2. Go computes the \`h1:\` SHA-256 hash of the downloaded code.
3. Go compares the hash with \`go.sum\`.

If one byte differs, Go stops the build with a \`SECURITY ERROR\`. It does not compile the code.

> **Why it matters:** \`go.mod\` picks the versions. \`go.sum\` checks the downloaded code. Always commit both \`go.mod\` and \`go.sum\` to Git. Then CI and teammates check the same source code.

## Common mistake: editing go.sum by hand

\`go.sum\` contains base64-encoded SHA-256 hashes. Base64 is a text encoding for binary data.

Never write or edit \`go.sum\` lines by hand. Run \`go mod tidy\` when you add or remove imports. Go adds new hashes and removes unused ones.`,
    exercise: `Compute a SHA-256 hash and print its first 8 bytes.

1. Import \`"crypto/sha256"\` and \`"fmt"\`.
2. Compute \`sum := sha256.Sum256([]byte("module-content"))\`.
3. Print \`h1:\` followed by the first 8 bytes in lowercase hex (\`sum[:8]\`).

\`\`\`
Expected output:
h1:8f5be924bfedcde4
\`\`\``,
    hints: [
      "Use `sha256.Sum256`. It returns a 32-byte array.",
      "Take the first 8 bytes with `sum[:8]`. Format them with `%x`.",
      "`fmt.Printf(\"h1:%x\\n\", sum[:8])`",
    ],
    keyTakeaway:
      "Always commit `go.sum` with `go.mod`, so every build checks the same dependency bytes.",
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

Module creation uses \`go mod init\`.

Run \`go mod init github.com/<org>/<repo>\` in the project root. Go creates a new \`go.mod\` file.

For a local experiment only, run \`go mod init myapp\`.`,
    exercise: `Print the \`go mod init\` command for \`github.com/levelupgo/cli\`.

1. Join \`"go mod init "\` and the module path.
2. Print the result.`,
    hints: ["Use string concatenation with `+`.", "Join `\"go mod init \"` and `modPath`.", "`fmt.Println(\"go mod init\", modPath)`"],
    keyTakeaway: "Run `go mod init <module-path>` in the project root to create a new `go.mod` file.",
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

Module versioning uses **Semantic Versioning**: \`vMAJOR.MINOR.PATCH\`.

Go also uses **Semantic Import Versioning** for version 2 and higher.

A breaking \`v2+\` release must include \`/v2\` in the module path. For example: \`github.com/org/pkg/v2\`.

This lets v1 and v2 exist at the same time. A breaking change is a change that breaks existing code.

Without the suffix, a breaking upgrade could break packages that depend on this module indirectly. An indirect dependency is a dependency of one of your dependencies.`,
    exercise: `Check a module path for a \`/v2\` suffix.

1. Store \`"github.com/acme/sdk/v2"\` in a variable.
2. Check if the path ends with \`"/v2"\`.
3. Print \`v2=true\` or \`v2=false\`.`,
    hints: ["Import `\"strings\"`.", "Use `strings.HasSuffix(pkg, \"/v2\")`.", "`fmt.Printf(\"v2=%v\\n\", strings.HasSuffix(pkg, \"/v2\"))`"],
    keyTakeaway: "Major version 2 and higher must use a `/vN` suffix in the module path.",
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

Dependency management is choosing which version of each dependency to use.

Go uses **Minimal Version Selection (MVS)**. MVS picks the **oldest** version that satisfies every \`require\` constraint in \`go.mod\`.

Go does not pick the newest version, as npm or pip do.

MVS makes builds 100% deterministic. Deterministic means the same inputs always give the same result.`,
    exercise: `Pick the higher of two minimum versions.

1. Use \`reqA = "v1.2.0"\` and \`reqB = "v1.5.0"\`.
2. Select the larger of the two values.
3. Print \`selected: v1.5.0\`.`,
    hints: ["Compare `reqA` and `reqB` with `>`.", "Use `reqB` if `reqB > reqA`.", "`fmt.Println(\"selected:\", selected)`"],
    keyTakeaway: "Minimal Version Selection (MVS) picks the lowest version that satisfies all constraints, so a new release does not break a build.",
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

Installing dependencies adds a dependency to \`go.mod\`.

Run \`go get github.com/pkg/errors@latest\` to add the latest version. Or pin one version, like \`@v0.9.1\`.

Then run \`go mod tidy\`. It removes unused entries from \`go.mod\` and \`go.sum\`.`,
    exercise: `Print a \`go get\` command that pins one version.

1. Use package \`golang.org/x/sync\` and version \`v0.10.0\`.
2. Print \`go get golang.org/x/sync@v0.10.0\`.`,
    hints: ["Use `go get` with `package@version`.", "Write `golang.org/x/sync@v0.10.0` with no space before `@`.", "`fmt.Println(\"go get golang.org/x/sync@v0.10.0\")`"],
    keyTakeaway: "`go get pkg@version` adds or pins a dependency, and `go mod tidy` makes `go.mod` and `go.sum` match your imports.",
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

Updating dependencies means moving a dependency to a newer version.

Use \`go get -u ./...\` to upgrade direct and indirect dependencies to their latest minor or patch releases.

Or run \`go list -m -u all\` first. This lists available updates without changing anything.`,
    exercise: `Store update flags in a slice and print the slice.

1. Create a \`[]string\` with \`"-u"\` and \`"-u=patch"\`.
2. Print the slice.`,
    hints: ["Use a `[]string` slice.", "Put `\"-u\"` and `\"-u=patch\"` in the slice.", "`fmt.Println(\"Upgrade flags:\", flags)`"],
    keyTakeaway: "Use `go get pkg@version` or `go get -u=patch` instead of `go get -u all`.",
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

The vendor directory is a local copy of all dependency source code.

Run \`go mod vendor\`. Go copies all dependency source code into \`./vendor\`.

Use this when CI has no network access. This is called an air-gapped environment.

Use it also for strict reproducible builds. Build with \`go build -mod=vendor\`. Reproducible means the same inputs give the same output.`,
    exercise: `Print the two vendor commands.

1. Print \`go mod vendor\`.
2. Print \`go build -mod=vendor ./...\`.`,
    hints: ["Print each command on its own line.", "Use `go mod vendor` first, then `go build -mod=vendor ./...`.", "`fmt.Println(\"go mod vendor\")`"],
    keyTakeaway: "`go mod vendor` copies all third-party source code into `./vendor` for offline builds with no network access.",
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

An internal package is a package under an \`internal/\` directory.

Only packages in the tree rooted at the parent of \`internal/\` can import it. The Go compiler enforces this rule automatically.

Other projects outside that tree cannot import it.`,
    exercise: `Check a package path for \`"/internal/"\`.

1. Store \`"github.com/acme/app/internal/db"\` in a variable.
2. Check if the path contains \`"/internal/"\`.
3. Print \`private=true\` or \`private=false\`.`,
    hints: ["Import `\"strings\"`.", "Use `strings.Contains(pkg, \"/internal/\")`.", "`fmt.Printf(\"private=%v\\n\", strings.Contains(pkg, \"/internal/\"))`"],
    keyTakeaway: "Put private implementation code in `internal/` so outside projects cannot import it.",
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

An import cycle is when package A imports package B, and package B imports package A. Directly or through other packages.

Go **forbids import cycles** at compile time. The compiler gives an \`import cycle not allowed\` error.

To fix a cycle, move shared types or interfaces into a third, lower-level package. Or use interfaces to reverse one dependency.`,
    exercise: `Print a DAG layer list. A DAG is arrows between items with no cycle back to the start.

1. Create \`layers\` with \`"cmd"\`, \`"service"\`, and \`"domain"\` in the order \`cmd -> service -> domain\`.
2. Print the layers and \`acyclic=true\`.`,
    hints: ["Use a `[]string` slice for the layers in order.", "Check that `domain` imports nothing from `cmd` or `service`.", "`fmt.Printf(\"layers=%v acyclic=true\\n\", layers)`"],
    keyTakeaway: "Import cycles are compile errors in Go. Fix a cycle by moving shared interfaces or models into a lower-level package.",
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
