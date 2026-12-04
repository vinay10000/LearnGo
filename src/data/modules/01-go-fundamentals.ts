import type { Lesson } from "@/types/curriculum";

export const MODULE_01_LESSONS: Lesson[] = [
  {
    id: "01-01",
    moduleId: "01-go-fundamentals",
    title: "Introduction to Go",
    slug: "introduction-to-go",
    explanationMarkdown: `# Introduction to Go

You have a folder of \`.go\` files. One command turns them into a single file you can copy to a server and run. The server needs no runtime, no dependency folder, and no version manager. That is the first thing most people notice about Go.

Here is a complete program:

\`\`\`go
package main

import "fmt"

func main() {
	fmt.Println("Welcome to LevelUpGo!")
}
\`\`\`

Three parts: the package clause, the import, and the entry function. There is no class to wrap the code in and no build file to write.

## One build, one binary

\`go build\` compiles your code and links the standard library into a native executable. Copy that file to a Linux machine and it runs. The machine does not need Go installed.

| What you ship | What the server needs |
| :--- | :--- |
| One Go binary | Nothing else |
| A jar file | A matching Java runtime |
| A folder with \`node_modules\` | Node and the right packages |

Small containers are the practical result. A Go service often fits in an image under 20 MB, because the binary is the program.

## The standard library does real work

Go ships with an HTTP server, a JSON encoder, cryptography, compression, and a test runner. You can build a working web service without a single third-party package.

The language stays small on purpose. No inheritance, no operator overloading, no macros. Twenty-five keywords in total. A new teammate can read a service on their first day and follow it.

## Where Go fits

Go is built for network services, command line tools, and anything that runs in a container. It is a weak fit for heavy numerical work that needs a large math ecosystem, and a weak fit for user interface code.

> **Why it matters:** the deployment story is not a side detail. It changes how you design. One binary with no runtime is why Go became a default choice for containers, CLIs, and small services.

The rest of this module covers the pieces of that program one at a time: packages, imports, variables, and types. By the end you will be able to read a Go file and know what every line does.`,
    exercise: `You just installed Go on a new laptop. Before you write real code, prove the toolchain works and record what it reports.

1. Print \`Welcome to LevelUpGo!\` as the first line, exactly as written.
2. Print a second line that starts with \`Running Go\`, then the version, the OS, and the architecture.
3. Read all three values from the \`runtime\` package.

Your version and platform will differ from the sample:

\`\`\`
Expected output:
Welcome to LevelUpGo!
Running Go go1.23.4 on linux/amd64
\`\`\``,
    hints: [
      "`runtime.Version()` returns the toolchain string. `runtime.GOOS` and `runtime.GOARCH` return the platform.",
      "Use one `fmt.Printf` with three `%s` verbs, in the order version, OS, architecture.",
      "The second call is `fmt.Printf(\"Running Go %s on %s/%s\\n\", runtime.Version(), runtime.GOOS, runtime.GOARCH)`.",
    ],
    keyTakeaway:
      "Go builds to one native binary that needs nothing installed on the target machine. That single property is why it fits containers and small servers.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Println("Welcome to LevelUpGo!")
	fmt.Printf("Running Go %s on %s/%s\\n", runtime.Version(), runtime.GOOS, runtime.GOARCH)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Println("Welcome to LevelUpGo!")
	fmt.Printf("Running Go %s on %s/%s\\n", runtime.Version(), runtime.GOOS, runtime.GOARCH)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the welcome banner",
        type: "stdout_contains",
        expected: "Welcome to LevelUpGo!",
      },
      {
        id: "t2",
        description: "Reports runtime Go version",
        type: "stdout_contains",
        expected: "Running Go",
      },
    ],
  },
  {
    id: "01-02",
    moduleId: "01-go-fundamentals",
    title: "History and Features of Go",
    slug: "history-and-features-of-go",
    explanationMarkdown: `# History and Features of Go

In 2007, a build at Google could take tens of minutes. A single large C++ binary pulled in a huge dependency graph, and one small change could trigger a long wait. Robert Griesemer, Rob Pike, and Ken Thompson started Go to fix that, not to add new syntax.

| Year | What happened |
| :--- | :--- |
| 2007 | Design starts at Google |
| 2009 | Go is open sourced |
| 2012 | Go 1.0 ships with a compatibility promise |
| 2018 | Go modules replace the old workspace rules |

## Fast builds came first

The team treated compile time as a feature. The language has a clean import graph with no cycles, and the compiler rejects an import you do not use. That keeps the graph small and the build fast.

A Go build of a large service is usually seconds. That changes how you work. You can run the full test suite on every save instead of waiting for a coffee.

## The features follow from that goal

| Feature | What it buys you |
| :--- | :--- |
| Garbage collection | No manual free, short pauses |
| Goroutines | Thousands of concurrent tasks on small stacks |
| Interfaces | Small contracts, no inheritance tree |
| One binary | Simple deployment |
| \`gofmt\` | No formatting arguments |

None of these are new ideas. The contribution is the combination: a small language with fast builds, a garbage collector, and concurrency built into the syntax.

## Go 1 is a promise

Go 1.0 came with a written promise: code that compiles under Go 1 keeps compiling under later Go 1.x releases. That has held for more than a decade. Old tutorials still work, and a service from 2014 still builds.

The promise has a cost. The language changes slowly, and some handy features take years to arrive. The team trades speed of change for stability, on purpose.

> **Why it matters:** you are learning a language that will not invalidate your notes next year. Code you write today is likely to compile unchanged on a much newer toolchain. Very few languages can say that.

Docker, Kubernetes, Terraform, Prometheus, and Caddy are all written in Go. That does not prove it is the best language. It proves it works well for network services and command line tools.`,
    exercise: `A new teammate asked what makes Go different. Answer with a numbered list they can scan in five seconds.

1. Put \`Fast compilation\` first, so it prints as item 1.
2. Include \`Go 1 backward compatibility\` in the list.
3. Number the items starting at 1, one per line.

\`\`\`
Expected output:
1. Fast compilation
2. Static single binary
3. Built-in concurrency
4. Go 1 backward compatibility
\`\`\``,
    hints: [
      "A `[]string` holds the features in order, and `range` gives you the index and the value.",
      "`for i, f := range features` gives you a zero-based index.",
      "Print with `fmt.Printf(\"%d. %s\\n\", i+1, f)` so numbering starts at 1.",
    ],
    keyTakeaway:
      "Go 1 compatibility means code that compiles today should keep compiling on future Go 1.x toolchains. That promise is why old Go code still builds.",
    starterCode: `package main

import "fmt"

func main() {
	features := []string{
		"Fast compilation",
		"Static single binary",
		"Built-in concurrency",
		"Go 1 backward compatibility",
	}

	for i, f := range features {
		fmt.Printf("%d. %s\\n", i+1, f)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	features := []string{
		"Fast compilation",
		"Static single binary",
		"Built-in concurrency",
		"Go 1 backward compatibility",
	}

	for i, f := range features {
		fmt.Printf("%d. %s\\n", i+1, f)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints numbered list of Go features",
        type: "stdout_contains",
        expected: "1. Fast compilation",
      },
      {
        id: "t2",
        description: "Includes backward compatibility feature",
        type: "stdout_contains",
        expected: "Go 1 backward compatibility",
      },
    ],
  },
  {
    id: "01-03",
    moduleId: "01-go-fundamentals",
    title: "Installing Go",
    slug: "installing-go",
    explanationMarkdown: `# Installing Go

You download one archive, unpack it, and run one command to check it. There is no installer chain, no virtual environment, and no version manager in the required path.

| Platform | Usual install | Where it lands |
| :--- | :--- | :--- |
| macOS | \`brew install go\` or the \`.pkg\` | \`/usr/local/go\` |
| Linux | the official tarball | \`/usr/local/go\` |
| Windows | the \`.msi\` installer | \`C:\\Program Files\\Go\` |

After that, the \`go\` command is on your PATH and the toolchain is ready.

## The toolchain is one directory

\`GOROOT\` points at that directory. It holds the compiler, the linker, the standard library source, and tools like \`gofmt\`. You rarely set it by hand, because the installer does it for you.

\`GOPATH\` is a different thing. It is your workspace for downloaded modules and installed binaries. It defaults to \`~/go\`. The module cache lives in \`GOPATH/pkg/mod\`. Tools you install with \`go install\` land in \`GOPATH/bin\`.

## Put GOPATH/bin on your PATH

If you install a tool with \`go install\`, the binary goes into \`GOPATH/bin\`. If that folder is not on your PATH, the shell cannot find the tool and you will think the install failed.

\`\`\`sh
go install golang.org/x/tools/cmd/stringer@latest
export PATH="$PATH:$(go env GOPATH)/bin"
\`\`\`

The export line belongs in your shell profile, not in a single terminal session.

## Prove the install works

Three commands answer every early question:

\`\`\`sh
go version
go env GOROOT GOPATH
go env GOOS GOARCH
\`\`\`

Use \`go version\` to confirm which release you have, and \`go env\` to see the paths and the target platform.

\`go env\` with no arguments prints the whole configuration. That output is the first thing to paste into a bug report, because it shows the version, the paths, and the target platform in one place.

Once the toolchain is installed, \`go mod init example.com/hello\` creates a \`go.mod\` and turns the folder into a module. You do not need a special workspace directory, and the project can live anywhere on disk.

> **Gotcha:** on Windows the installer adds Go to PATH for new terminals only. If \`go\` is not found right after install, close the terminal and open a new one before you reinstall anything.`,
    exercise: `A teammate says the project will not run. Before you debug their code, ask for an environment report.

1. Print \`OS:\` followed by the operating system.
2. Print \`Arch:\` followed by the CPU architecture.
3. Print \`CPUs:\` followed by the number of logical CPUs.

The values depend on the machine, so only the labels are fixed:

\`\`\`
Expected output:
OS: linux
Arch: amd64
CPUs: 8
\`\`\``,
    hints: [
      "The `runtime` package exposes the platform as `runtime.GOOS` and `runtime.GOARCH`.",
      "The CPU count comes from `runtime.NumCPU()`.",
      "Print each line with `fmt.Println(\"OS:\", runtime.GOOS)` and the same shape for the other two.",
    ],
    keyTakeaway:
      "`GOROOT` is the SDK, `GOPATH` is your workspace, and `GOPATH/bin` must be on PATH for installed tools to run.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Println("OS:", runtime.GOOS)
	fmt.Println("Arch:", runtime.GOARCH)
	fmt.Println("CPUs:", runtime.NumCPU())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Println("OS:", runtime.GOOS)
	fmt.Println("Arch:", runtime.GOARCH)
	fmt.Println("CPUs:", runtime.NumCPU())
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints OS and Arch",
        type: "stdout_contains",
        expected: "OS:",
      },
      {
        id: "t2",
        description: "Prints CPU count",
        type: "stdout_contains",
        expected: "CPUs:",
      },
    ],
  },
  {
    id: "01-04",
    moduleId: "01-go-fundamentals",
    title: "Setting Up Go in VS Code",
    slug: "setting-up-go-in-vs-code",
    explanationMarkdown: `# Setting Up Go in VS Code

You open a \`.go\` file and nothing works. No completion, no red underlines, no jump to definition. In most cases the extension is installed, but the tools behind it are missing, or the wrong folder is open.

The Go extension is \`golang.go\`. It drives a set of small programs:

| Tool | Job |
| :--- | :--- |
| \`gopls\` | completion, diagnostics, rename, jump to definition |
| \`dlv\` | breakpoints and step debugging |
| \`staticcheck\` | deeper bug and performance checks |
| \`goimports\` | adds and removes imports on save |

## gopls is the editor brain

\`gopls\` is the official language server. It parses your whole module, not just the open file, so it can answer questions that cross packages. Hover, rename, and "find references" all run through it.

If those features are missing, run \`Go: Install/Update Tools\` from the command palette and select every tool in the list.

\`gopls\` also reports errors as you type, before you save. When it gets slow or stuck, the \`Go: Restart Language Server\` command clears its cache without closing the editor.

## Format on save ends the spacing debate

\`gofmt\` has one output. There is no config file and no team argument about tabs. Turn it on once:

\`\`\`json
{
  "editor.formatOnSave": true,
  "go.useLanguageServer": true,
  "go.lintTool": "staticcheck"
}
\`\`\`

After that, saving the file is the format step. You stop thinking about alignment and spend the time on the code.

\`gofmt\` only changes whitespace. It will not rename a variable or reorder your code, so running it is safe at any point in the day.

## Open the module folder

\`gopls\` needs to find \`go.mod\` to resolve packages. If you open a single file, or a parent folder that holds several modules, imports show as unresolved even when the code is fine.

Open the folder that contains \`go.mod\`. If you have several modules side by side, use a \`go.work\` file, which the workspace lesson covers.

In a monorepo, put \`go.work\` at the root so \`gopls\` knows which modules belong together. Without it, only one module resolves at a time and the other folders show errors.

> **Gotcha:** a red import does not always mean a missing package. Check the workspace root first. Opening the right folder fixes more "broken" Go setups than reinstalling anything.`,
    exercise: `The starter prints one line. Rebuild it so a new teammate can confirm their editor setup at a glance.

1. Store \`VS Code\` and \`gopls\` in two string variables.
2. Print exactly \`IDE: VS Code powered by gopls\`.
3. Run Format before you submit, so the file matches \`gofmt\`.

\`\`\`
Expected output:
IDE: VS Code powered by gopls
\`\`\``,
    hints: [
      "Two string variables and one `fmt.Printf` are enough.",
      "`%s` takes a string, so the format string is `\"IDE: %s powered by %s\\n\"`.",
      "Call `fmt.Printf(\"IDE: %s powered by %s\\n\", editor, lsp)`.",
    ],
    keyTakeaway:
      "`gopls` gives you the editor features and `gofmt` gives you one formatting answer. Set format on save once and stop thinking about spacing.",
    starterCode: `package main

import "fmt"

// Try hitting Format in the editor toolbar to see canonical gofmt spacing!
func main() {
	editor := "VS Code"
	lsp := "gopls"
	fmt.Printf("IDE: %s powered by %s\\n", editor, lsp)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	editor := "VS Code"
	lsp := "gopls"
	fmt.Printf("IDE: %s powered by %s\\n", editor, lsp)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints IDE and language server",
        type: "stdout_exact",
        expected: "IDE: VS Code powered by gopls",
      },
    ],
  },
  {
    id: "01-05",
    moduleId: "01-go-fundamentals",
    title: "Workspace and Project Structure",
    slug: "go-workspace-and-project-structure",
    explanationMarkdown: `# Workspace and Project Structure

You clone a Go service and see \`cmd/\`, \`internal/\`, \`pkg/\`, and a \`go.mod\`. Nothing tells you where a new file belongs. The layout is a convention, and once you know the reason for each folder it stops being guesswork.

| Path | What lives there |
| :--- | :--- |
| \`go.mod\`, \`go.sum\` | module path, Go version, dependency checksums |
| \`cmd/api/main.go\` | the entrypoint for one binary |
| \`internal/\` | code only your module can import |
| \`pkg/\` | code you are happy to publish |

## go.mod names the module

The first line of \`go.mod\` is the module path. That path is how other code imports your packages.

\`\`\`
module github.com/acme/billing

go 1.23
\`\`\`

Every package in the repo gets that prefix. A folder at \`internal/ledger\` is imported as \`github.com/acme/billing/internal/ledger\`.

\`go.sum\` is generated, not written by hand. It holds a hash for every dependency version, and \`go mod verify\` checks those hashes against the module cache. Commit both files.

## cmd holds entrypoints, internal holds secrets

\`cmd/<name>\` exists so one repo can build more than one binary. Keep \`main.go\` thin: parse flags, wire dependencies, call into a package. Logic inside \`main\` is hard to test.

\`internal/\` is the interesting one. The compiler refuses to let code outside your module import a package under \`internal/\`. That is not a style rule. It is enforced.

\`\`\`go
import "github.com/acme/billing/internal/ledger" // fine inside the module
\`\`\`

The same import from another module fails to build.

Tests live beside the code they test. \`ledger.go\` and \`ledger_test.go\` sit in the same folder and the same package, which is why a test can call unexported functions.

## go.work is for editing two modules at once

Sometimes you need to change a shared library and the service that uses it in the same afternoon. Publishing a tag for every experiment is slow. \`go work init ./service ./lib\` writes a \`go.work\` file that points both modules at your local copies.

\`go work sync\` pushes the workspace versions back into each \`go.mod\` when you are done experimenting. Delete \`go.work\` before you tag a release, so the build uses published versions.

> **Why it matters:** \`internal/\` lets you keep implementation details private without a separate repo or an API review. If you might break someone by changing it, it belongs there.`,
    exercise: `A setup script needs the full path of the entrypoint and the private package. Build both with \`path.Join\` so the separators are correct everywhere.

1. Set the module root to \`github.com/acme/billing\`.
2. Join the root with \`cmd\`, \`api\`, \`main.go\` and print it after \`Entrypoint:\`.
3. Join the root with \`internal\`, \`ledger\` and print it after \`Private package:\`.

\`\`\`
Expected output:
Entrypoint: github.com/acme/billing/cmd/api/main.go
Private package: github.com/acme/billing/internal/ledger
\`\`\``,
    hints: [
      "`path.Join` cleans up slashes and joins as many parts as you pass.",
      "Use `path`, not `filepath`, because import paths always use forward slashes.",
      "`entry := path.Join(moduleRoot, \"cmd\", \"api\", \"main.go\")`.",
    ],
    keyTakeaway:
      "`internal/` is compiler-enforced privacy. Nothing outside your module can import it, so it is the right home for code you do not want to support.",
    starterCode: `package main

import (
	"fmt"
	"path"
)

func main() {
	moduleRoot := "github.com/acme/billing"
	entry := path.Join(moduleRoot, "cmd", "api", "main.go")
	internalPkg := path.Join(moduleRoot, "internal", "ledger")

	fmt.Println("Entrypoint:", entry)
	fmt.Println("Private package:", internalPkg)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"path"
)

func main() {
	moduleRoot := "github.com/acme/billing"
	entry := path.Join(moduleRoot, "cmd", "api", "main.go")
	internalPkg := path.Join(moduleRoot, "internal", "ledger")

	fmt.Println("Entrypoint:", entry)
	fmt.Println("Private package:", internalPkg)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints cmd entrypoint path",
        type: "stdout_contains",
        expected: "github.com/acme/billing/cmd/api/main.go",
      },
      {
        id: "t2",
        description: "Prints internal package path",
        type: "stdout_contains",
        expected: "github.com/acme/billing/internal/ledger",
      },
    ],
  },
  {
    id: "01-06",
    moduleId: "01-go-fundamentals",
    title: "Go Commands",
    slug: "go-commands-go-run-go-build-go-install",
    explanationMarkdown: `# The go Commands

You need to run the code, ship it, and install a tool. All three use the same \`go\` binary, with different subcommands. There is no separate compiler, linker, or package manager to learn.

| Command | What it does |
| :--- | :--- |
| \`go run .\` | compiles to a temp folder and runs |
| \`go build -o app .\` | writes a binary you can ship |
| \`go install ./...\` | builds and copies binaries to \`GOPATH/bin\` |
| \`go test ./...\` | runs every test in every package |
| \`go mod tidy\` | adds missing modules, removes unused ones |

## go run is for the edit loop

\`go run .\` compiles and executes in one step. The binary goes to a temp folder and disappears. Use it while you are editing. It is not how you ship.

For a single file, \`go run main.go\` works too. Once the project has more than one file, use the package form with a dot.

## go build writes the artifact

\`go build\` leaves a binary in the current folder, named after the module or folder. \`-o\` names it yourself. That file is what goes into the container or the release page.

Cross compilation is a flag, not a toolchain install:

\`\`\`sh
GOOS=linux GOARCH=amd64 go build -o server-linux .
\`\`\`

That command runs from macOS or Windows. The output runs on Linux. No extra compiler is needed, because the standard library is already built for every supported target.

## go install puts tools on your PATH

\`go install\` builds and copies the binary into \`GOPATH/bin\`. That is how you get \`stringer\`, \`mockgen\`, or any small CLI written in Go. The target must be a \`main\` package.

> **Why it matters:** keeping \`go run\` for development and \`go build\` for release prevents a whole class of "works on my machine" problems. Build the artifact once, then ship that exact file.

Two more worth knowing early: \`go vet\` catches suspicious code the compiler accepts, and \`go fmt ./...\` rewrites every file in the module to the canonical style.`,
    exercise: `You are writing the help text for an internal CLI. Build a small command table from a struct slice.

1. Define a \`Command\` struct with \`Name\` and \`Purpose\` string fields.
2. Add \`go run\`, \`go build\`, and \`go install\` with a one-line purpose each.
3. Print one line per command: the name padded to 12 characters, then \` -> \`, then the purpose.

\`\`\`
Expected output:
go run       -> Compile and execute immediately
go build     -> Produce a standalone binary
go install   -> Compile and copy to GOPATH/bin
\`\`\``,
    hints: [
      "A struct holds the two strings, and a slice holds the three commands.",
      "Loop with `for _, c := range cmds` so you get each struct by value.",
      "Print with `fmt.Printf(\"%-12s -> %s\\n\", c.Name, c.Purpose)`. The minus left-aligns the name.",
    ],
    keyTakeaway:
      "`go run` is for the edit loop, `go build` is for the artifact, and `go install` is for tools. The same compiler sits behind all three.",
    starterCode: `package main

import "fmt"

type Command struct {
	Name    string
	Purpose string
}

func main() {
	cmds := []Command{
		{"go run", "Compile and execute immediately"},
		{"go build", "Produce a standalone binary"},
		{"go install", "Compile and copy to GOPATH/bin"},
	}

	for _, c := range cmds {
		fmt.Printf("%-12s -> %s\\n", c.Name, c.Purpose)
	}
}
`,
    solutionCode: `package main

import "fmt"

type Command struct {
	Name    string
	Purpose string
}

func main() {
	cmds := []Command{
		{"go run", "Compile and execute immediately"},
		{"go build", "Produce a standalone binary"},
		{"go install", "Compile and copy to GOPATH/bin"},
	}

	for _, c := range cmds {
		fmt.Printf("%-12s -> %s\\n", c.Name, c.Purpose)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Lists go run, go build, and go install",
        type: "stdout_contains",
        expected: "go build",
      },
    ],
  },
  {
    id: "01-07",
    moduleId: "01-go-fundamentals",
    title: "The Go Playground",
    slug: "go-playground",
    explanationMarkdown: `# The Go Playground

You found a bug in a 20-line function and want a teammate to look at it. Sending the whole repo is too much. The playground gives you a short link that compiles and runs the code in their browser.

| Limit | What happens |
| :--- | :--- |
| no network | \`net\` calls fail |
| no real files | only an in-memory filesystem |
| frozen clock | \`time.Now()\` returns Go's birthday |
| CPU and memory caps | long loops are killed |

## The clock is frozen on purpose

The playground runs code in a sandbox that must give the same answer for everyone. A real clock would break that. So \`time.Now()\` returns \`2009-11-10 23:00:00 UTC\`, the day Go was announced.

That is useful when you share timing code, because the output is reproducible. It is confusing when you forget.

The version selector at the top of the page runs the same snippet on an older release. That helps when a user reports a bug on a version you no longer have installed.

## The sandbox blocks the outside world

There are no sockets, no files on disk, and no useful environment variables. Code that reads a config file or calls an API fails, even when the code is correct.

Keep shared snippets small. Replace the network call with a fixed value, and show the bug in the logic that remains.

Playground code cannot import third-party modules. If your snippet needs one, copy the function you are testing into the page instead of the import.

## Check the version before you compare

Every playground page shows the Go version it used. When a snippet behaves differently from your laptop, compare the two versions first. Language changes are rare, but library changes are not.

Sharing a snippet also runs \`go vet\` before the code executes. A program with an obvious mistake fails with a message instead of output.

> **Gotcha:** a playground link is a snapshot. If you edit the code after sharing, the old link still shows the old code. Make a new link, or the other person will debug a version you already fixed.

The playground is also a good place to test a guess about the language. Change one thing, run it, read the output. That loop is faster than a full local build when the question is small.`,
    exercise: `Your team wants a smoke test that proves the browser runner can execute time code. Print two lines.

1. Take \`time.Now()\` and convert it to UTC.
2. Format it with \`time.RFC3339\` after \`Current UTC time: \`.
3. Print \`Playground test passed!\` on the second line.

In the playground the clock is frozen at Go's birthday. On a real machine the date will differ:

\`\`\`
Expected output:
Current UTC time: 2009-11-10T23:00:00Z
Playground test passed!
\`\`\``,
    hints: [
      "`time.Now()` gives the current time, and `.UTC()` converts it to UTC.",
      "Calling `.Format(time.RFC3339)` turns a `time.Time` into the standard string.",
      "`fmt.Println(\"Current UTC time:\", now.Format(time.RFC3339))`.",
    ],
    keyTakeaway:
      "The playground runs in a sandbox with a frozen clock and no network. It is for sharing small, reproducible programs, not for testing integration code.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

func main() {
	now := time.Now().UTC()
	fmt.Println("Current UTC time:", now.Format(time.RFC3339))
	fmt.Println("Playground test passed!")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

func main() {
	now := time.Now().UTC()
	fmt.Println("Current UTC time:", now.Format(time.RFC3339))
	fmt.Println("Playground test passed!")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints formatted UTC timestamp",
        type: "stdout_contains",
        expected: "Current UTC time:",
      },
      {
        id: "t2",
        description: "Prints completion line",
        type: "stdout_contains",
        expected: "Playground test passed!",
      },
    ],
  },
  {
    id: "01-08",
    moduleId: "01-go-fundamentals",
    title: "Writing Your First Go Program",
    slug: "writing-your-first-go-program",
    explanationMarkdown: `# Writing Your First Go Program

The first program is five lines, and every line has a job. Remove one and the compiler tells you exactly what is missing. That feedback loop is the point of starting here.

\`\`\`go
package main

import "fmt"

func main() {
	fmt.Println("Hello, Go!")
}
\`\`\`

## package main makes it a program

Every file starts with a package clause. \`package main\` is special: it tells the linker to produce an executable. A file in any other package compiles to a library that something else imports.

One folder can hold several files, and all of them declare the same package.

## main is the entry point

The runtime looks for a function named \`main\` that takes no parameters and returns no values. It calls that function after package variables are initialized.

\`\`\`go
func main() {
	// the program starts here
}
\`\`\`

Rename it to \`Main\` and the build fails with "function main is undeclared in the main package". The capital letter does not make it special. It makes the runtime unable to find it.

\`main\` cannot take arguments and cannot return a value. When you need command line input, read \`os.Args\` or use the \`flag\` package. When you need an exit code, call \`os.Exit\`.

## Println adds a newline

\`fmt.Println\` writes its arguments separated by spaces and ends the line. \`fmt.Print\` does not add the newline. \`fmt.Printf\` takes a format string.

\`\`\`go
fmt.Println("Hello, Go!")        // Hello, Go!
fmt.Print("no newline")          // no newline
fmt.Printf("%s\\n", "formatted") // formatted
\`\`\`

\`Println\` puts a space between arguments, so \`fmt.Println("Hello,", name)\` prints \`Hello, Ada\`. \`Printf\` does not add spaces. It prints exactly what the format string says.

> **Gotcha:** \`Println\` is capitalized because it is exported from the \`fmt\` package. \`fmt.println\` does not exist and the compiler will say so. Capitalization is not a style choice in Go. It is the visibility rule.

That is the whole skeleton. Everything else in this module adds to it.

The package name in the first line and the folder name do not have to match, but keeping them the same avoids confusion when you import the package later. A file that imports \`fmt\` and never uses it will not build, which is the compiler keeping the file honest.`,
    exercise: `The starter prints one line. Finish it so the build check passes.

1. Keep \`package main\` and the \`fmt\` import.
2. Print \`Hello, Go!\` first.
3. Print \`Ready to build.\` on the next line, with the period.

\`\`\`
Expected output:
Hello, Go!
Ready to build.
\`\`\``,
    hints: [
      "Two `fmt.Println` calls, one per line, are enough.",
      "The period is part of the string: `\"Ready to build.\"`.",
      "Add `fmt.Println(\"Ready to build.\")` under the first call.",
    ],
    keyTakeaway:
      "Every executable starts with `package main` and a `func main()` that takes nothing and returns nothing. The runtime calls it for you.",
    starterCode: `package main

import "fmt"

func main() {
	// TODO: Print "Hello, Go!" and "Ready to build."
	fmt.Println("Hello, Go!")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("Hello, Go!")
	fmt.Println("Ready to build.")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints Hello, Go!",
        type: "stdout_contains",
        expected: "Hello, Go!",
      },
      {
        id: "t2",
        description: "Prints Ready to build.",
        type: "stdout_contains",
        expected: "Ready to build.",
      },
    ],
  },
  {
    id: "01-09",
    moduleId: "01-go-fundamentals",
    title: "Go Program Structure",
    slug: "go-program-structure",
    explanationMarkdown: `# Go Program Structure

You paste a working example from a blog and the compiler points at a line that looks fine. The opening brace sits on its own line. Go will not accept that, and the reason is semicolons.

| Zone | Example | Rule |
| :--- | :--- | :--- |
| package clause | \`package main\` | first non-comment line |
| imports | \`import "fmt"\` | before other declarations |
| declarations | \`const\`, \`var\`, \`type\`, \`func\` | any order after imports |

## The file has three zones

The package clause comes first. Then imports. Then everything else: constants, types, package variables, and functions.

The compiler enforces the first two. After that, declarations can be in any order, and Go does not care whether a function is defined above or below its caller.

## Semicolons are inserted at line ends

Go's lexer adds a semicolon at the end of a line when that line ends in an identifier, a literal, or a closing bracket. That is why this fails:

\`\`\`go
func main()
{ // syntax error: unexpected { at end of statement
}
\`\`\`

The lexer turned \`func main()\` into \`func main();\`, and a semicolon cannot sit between a signature and its body. Keep the brace on the same line:

\`\`\`go
func main() {
}
\`\`\`

The same rule applies to \`if\`, \`for\`, \`switch\`, and struct literals.

## Keep the reader oriented

Structure is not only syntax. A file that reads top to bottom is easier to review: package, imports, constants, types, then functions in the order a reader needs them.

Group related declarations. Put the exported API near the top and the helpers below it. Go does not force this, but reviewers notice.

Blank lines are free. Use one between the package clause, the import block, and each function. \`gofmt\` keeps those gaps, and the file scans faster.

A comment above a declaration stays attached to it. A comment separated by a blank line is a free-standing note, and \`go doc\` will not treat it as documentation.

> **Why it matters:** the brace rule is the first Go error almost everyone hits. Once you know that semicolons are inserted at line ends, the error message makes sense and you stop making the mistake.

A package-level constant is also the simplest way to keep a value shared without passing it through five function calls.`,
    exercise: `The starter defines a package constant and a small helper. Rebuild it so the program prints one banner line.

1. Declare \`appName\` as a package-level constant set to \`LevelUpGo\`.
2. Write \`banner(title string) string\` that returns \`[LevelUpGo] \` followed by the title.
3. Call it from \`main\` with \`Program Structure\` and print the result.

\`\`\`
Expected output:
[LevelUpGo] Program Structure
\`\`\``,
    hints: [
      "A package-level `const` sits outside `main`, above the functions that use it.",
      "String concatenation with `+` is enough for the brackets and the space.",
      "Return `\"[\" + appName + \"] \" + title`.",
    ],
    keyTakeaway:
      "Go inserts semicolons at line ends, so the opening brace must stay on the same line as `func`, `if`, `for`, and `struct`.",
    starterCode: `package main

import "fmt"

const appName = "LevelUpGo"

func banner(title string) string {
	return "[" + appName + "] " + title
}

func main() {
	fmt.Println(banner("Program Structure"))
}
`,
    solutionCode: `package main

import "fmt"

const appName = "LevelUpGo"

func banner(title string) string {
	return "[" + appName + "] " + title
}

func main() {
	fmt.Println(banner("Program Structure"))
}
`,
    tests: [
      {
        id: "t1",
        description: "Outputs formatted banner",
        type: "stdout_exact",
        expected: "[LevelUpGo] Program Structure",
      },
    ],
  },
  {
    id: "01-10",
    moduleId: "01-go-fundamentals",
    title: "Packages",
    slug: "packages",
    explanationMarkdown: `# Packages

You need a square root and a value for pi. You do not write either one, and you do not install anything. The standard library has both, and one import line gets you there.

\`\`\`go
import "math"

fmt.Println(math.Sqrt(16)) // 4
fmt.Println(math.Pi)       // 3.141592653589793
\`\`\`

## A package is a directory

Every folder is one package. Every \`.go\` file in that folder declares the same package name. There is no file-level namespace.

The import path is the location: \`math\`, \`net/http\`, \`encoding/json\`. The package name is what you type in code, and it is usually the last part of the path.

\`package main\` is the one package name with a special meaning. Any other name builds a library. A repo can hold many packages, and each binary needs exactly one \`main\`.

## Capital letters decide what leaves

An identifier that starts with an uppercase letter is exported. Lowercase stays inside the package.

\`\`\`go
math.Pi   // exported
math.pi   // does not exist outside the package
\`\`\`

That is the entire visibility system. No \`public\` keyword and no export list to maintain.

The rule covers types, functions, constants, and struct fields. A lowercase field cannot be set from another package, even with a struct literal, which is how you keep internal state private.

## Import paths and package names can differ

Most of the time the last path element is the package name. Not always. \`math/rand\` declares \`package rand\`, and \`gopkg.in/yaml.v3\` declares \`package yaml\`. Your editor and \`go doc\` will tell you which name to type.

If two imports share a name, alias one:

\`\`\`go
import (
	crand "crypto/rand"
	mrand "math/rand"
)
\`\`\`

\`go doc math\` prints the package summary in the terminal. \`go doc math.Sqrt\` prints one function. It is faster than a browser when you only need a signature.

The standard library uses short names because the import path gives the context. \`http.Server\` reads better than \`nethttp.HTTPServer\`, and the package name is part of the API.

> **Gotcha:** \`math.Sqrt\` takes and returns \`float64\`. Passing an \`int\` is a compile error, and so is assigning the result to an \`int\`. Convert first, as the next lessons show.

Short, lowercase, single-word package names are the norm: \`http\`, \`json\`, \`ledger\`. Names like \`utils\` and \`common\` say nothing about what is inside, so avoid them.`,
    exercise: `A pricing page needs two values from the standard library. Print them with fixed formatting.

1. Import \`math\` next to \`fmt\`.
2. Print pi with two decimal places after \`Pi: \`.
3. Print the square root of 16 with no decimal places after \`Sqrt(16): \`.

\`\`\`
Expected output:
Pi: 3.14
Sqrt(16): 4
\`\`\``,
    hints: [
      "`math.Pi` and `math.Sqrt(16)` are both exported, so the capital letter matters.",
      "`%.2f` fixes two decimals, and `%.0f` prints a whole number with no decimal point.",
      "`fmt.Printf(\"Pi: %.2f\\n\", math.Pi)` and `fmt.Printf(\"Sqrt(16): %.0f\\n\", math.Sqrt(16))`.",
    ],
    keyTakeaway:
      "A package is a folder, and the first letter of a name decides whether other packages can use it. Capitalization is the whole visibility system.",
    starterCode: `package main

import (
	"fmt"
	"math"
)

func main() {
	// Pi and Sqrt start with uppercase letters -> exported by package math
	fmt.Printf("Pi: %.2f\\n", math.Pi)
	fmt.Printf("Sqrt(16): %.0f\\n", math.Sqrt(16))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Printf("Pi: %.2f\\n", math.Pi)
	fmt.Printf("Sqrt(16): %.0f\\n", math.Sqrt(16))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints Pi to 2 decimal places",
        type: "stdout_contains",
        expected: "Pi: 3.14",
      },
      {
        id: "t2",
        description: "Prints Sqrt(16)",
        type: "stdout_contains",
        expected: "Sqrt(16): 4",
      },
    ],
  },
  {
    id: "01-11",
    moduleId: "01-go-fundamentals",
    title: "Imports",
    slug: "imports",
    explanationMarkdown: `# Imports

You add \`strings\` to a file, use it once, then delete the call. The build now fails because the import is still there. Go treats an unused import as an error, not a warning.

| Form | Example | When to use it |
| :--- | :--- | :--- |
| grouped | \`import ("fmt"; "strings")\` | more than one import |
| aliased | \`import str "strings"\` | a name collision or a shorter name |
| blank | \`import _ "image/png"\` | run \`init\` for its side effect |
| dot | \`import . "fmt"\` | almost never |

## Unused imports are errors

The compiler refuses to build a file with an import it does not use. The rule sounds harsh for a minute, then you notice the benefit: your dependency list matches reality, and nobody scrolls past ten imports to find the two that matter.

\`goimports\` fixes this for you. It adds the missing imports and removes the dead ones every time you save.

The same rule applies to unused local variables, and for the same reason: dead code is hard to spot in review. The compiler makes it impossible to ignore.

## Aliases solve two problems

The first is a collision. \`crypto/rand\` and \`math/rand\` are both \`rand\`. Alias one and the file reads clearly.

The second is a long or awkward name. An alias is local to the file, so it does not affect anyone else.

An alias is not exported and does not travel with the package. It only changes the name you type in this one file.

\`\`\`go
import (
	"fmt"
	str "strings"
)

fmt.Println(str.ToUpper("go"))
\`\`\`

## Blank imports run init

\`import _ "github.com/lib/pq"\` imports a package for its side effects only. You cannot refer to it by name, but its \`init\` function runs. Database drivers register themselves this way.

A blank import with no registration is dead weight. Keep them rare and write a comment that says why each one exists.

Group imports with a blank line between the standard library and third-party packages. \`gofmt\` keeps the groups separate, and a reviewer can see at a glance what comes from outside.

> **Gotcha:** dot imports put every exported name into your file's scope. \`Println\` works without the \`fmt.\` prefix, and a reader can no longer tell where it came from. Avoid them in code other people have to maintain.`,
    exercise: `The starter uppercases a message through an alias. Rebuild it so the alias is the only way the code reaches the package.

1. Import \`strings\` with the alias \`str\`.
2. Convert \`grouped and aliased imports\` to uppercase.
3. Print the result on one line.

\`\`\`
Expected output:
GROUPED AND ALIASED IMPORTS
\`\`\``,
    hints: [
      "An alias gives a package a different name inside this one file.",
      "The alias goes before the import path: `str \"strings\"`.",
      "`msg := str.ToUpper(\"grouped and aliased imports\")`.",
    ],
    keyTakeaway:
      "An unused import is a compile error in Go. That single rule keeps the dependency list honest and the build fast.",
    starterCode: `package main

import (
	"fmt"
	str "strings"
)

func main() {
	msg := str.ToUpper("grouped and aliased imports")
	fmt.Println(msg)
}
`,
    solutionCode: `package main

import (
	"fmt"
	str "strings"
)

func main() {
	msg := str.ToUpper("grouped and aliased imports")
	fmt.Println(msg)
}
`,
    tests: [
      {
        id: "t1",
        description: "Uppercases string using aliased import",
        type: "stdout_exact",
        expected: "GROUPED AND ALIASED IMPORTS",
      },
    ],
  },
  {
    id: "01-12",
    moduleId: "01-go-fundamentals",
    title: "Comments",
    slug: "comments",
    explanationMarkdown: `# Comments

Six months from now you will open a function you wrote and wonder why the retry limit is three. A comment above the function answers that in one line. A comment inside the loop usually just repeats what the code already says.

\`\`\`go
// Greet returns a friendly greeting for the given learner name.
func Greet(name string) string {
	return "Hello, " + name + "!"
}
\`\`\`

## Doc comments start with the name

A comment directly above an exported declaration is a doc comment. \`go doc\` and \`pkg.go.dev\` read it and show it as the documentation.

The convention is to start with the symbol's name:

\`\`\`go
// CalculateTax returns the regional tax for amount in cents.
func CalculateTax(amount int64) int64
\`\`\`

That reads as a sentence and sorts correctly in the docs. Starting with "This function..." is legal, but it breaks the pattern every Go developer expects.

A doc comment can span several lines. The first line should stand alone as a summary, because that is what \`go doc\` shows in a list. The details go below it.

## Comment the why, not the what

\`i++\` does not need a comment. A workaround for a bug in an old library does. A non-obvious ordering constraint does.

A useful test: if the comment would still be true after someone rewrites the line, it is probably worth keeping.

TODO comments work when they name an owner or an issue: \`// TODO(ana): drop this after the v2 migration\`. A bare TODO with no name lives forever.

## Block comments have a narrow use

\`/* ... */\` is for temporarily disabling a block while debugging, or for a license header at the top of a generated file. For everything else, \`//\` is the norm, and \`gofmt\` keeps it tidy.

Generated files usually carry a header that says so. Do not edit them by hand, because the next generation run will erase the change.

> **Why it matters:** the doc comment is the API documentation. If it is missing or starts with the wrong word, \`go doc\` shows a blank or awkward entry. Writing it is part of shipping the function, not an optional extra.

Comments are for the reader, not the compiler. The compiler strips them, so they cost nothing at runtime.`,
    exercise: `The starter has a doc comment and a greeting. Keep the comment and finish the greeting so it prints one line.

1. Leave the doc comment above \`Greet\` in place, starting with \`// Greet\`.
2. Return \`Hello, \` followed by the name and \`!\`.
3. Print the result of \`Greet("Gopher")\`.

\`\`\`
Expected output:
Hello, Gopher!
\`\`\``,
    hints: [
      "A doc comment sits directly above the function, with no blank line between them.",
      "Build the string with `+`: the opening, the name, then the closing mark.",
      "`return \"Hello, \" + name + \"!\"`.",
    ],
    keyTakeaway:
      "A doc comment sits right above an exported symbol and starts with its name, because that is what `go doc` and `pkg.go.dev` display.",
    starterCode: `package main

import "fmt"

// Greet returns a friendly greeting for the given learner name.
func Greet(name string) string {
	return "Hello, " + name + "!"
}

func main() {
	/*
		Doc comments start with the symbol name
		so go doc extracts clean API docs.
	*/
	fmt.Println(Greet("Gopher"))
}
`,
    solutionCode: `package main

import "fmt"

// Greet returns a friendly greeting for the given learner name.
func Greet(name string) string {
	return "Hello, " + name + "!"
}

func main() {
	fmt.Println(Greet("Gopher"))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints greeting for Gopher",
        type: "stdout_exact",
        expected: "Hello, Gopher!",
      },
    ],
  },
  {
    id: "01-13",
    moduleId: "01-go-fundamentals",
    title: "Variables",
    slug: "variables",
    explanationMarkdown: `# Variables

You need a port number that lives for the whole program, and a counter that starts at zero and gets incremented later. Go gives you \`var\` for both, and it refuses to let either one sit unused.

| Form | Example | Scope |
| :--- | :--- | :--- |
| explicit type, zero value | \`var port int\` | package or function |
| explicit type, value | \`var port int = 8080\` | package or function |
| grouped block | \`var (host = "localhost")\` | package or function |
| short form | \`port := 8080\` | function only |

## var always works

\`var\` is legal at package level and inside functions. It is the only form allowed outside a function. It also gives you the zero value when you skip the initializer, which is useful for a counter or a buffer.

\`\`\`go
var serviceName string = "auth-api"

func main() {
	var port int = 8080
	var healthy bool = true
	fmt.Println(serviceName, port, healthy)
}
\`\`\`

The explicit type is optional when you provide a value. \`var port = 8080\` infers \`int\`. Writing it out is useful when the type matters, like \`int64\` or \`float64\`.

## Package level and function level are not the same

A package-level variable lives for the whole run of the program and is shared by every function in the package. A local variable is created when the function runs and is gone when it returns.

Prefer locals. Shared mutable state is the source of most "it worked yesterday" bugs.

## Unused locals stop the build

\`\`\`go
func main() {
	port := 8080 // declared and not used: compile error
}
\`\`\`

The compiler rejects a local variable that is never read. It does not apply that rule to package-level variables, because another file in the package might use them.

> **Gotcha:** \`var port int\` gives you \`0\`, not an error and not a random value. That is helpful, but \`0\` is also a valid port in some contexts. Do not use "is it zero?" as a check for "was it set?" unless zero is impossible.`,
    exercise: `The starter prints a health line for a service. Rebuild it with \`var\` declarations.

1. Declare \`serviceName\` at package level as a string set to \`auth-api\`.
2. Inside \`main\`, declare \`port\` as an \`int\` set to \`8080\`, and \`healthy\` as a \`bool\` set to \`true\`.
3. Print all three on one line.

\`\`\`
Expected output:
auth-api listening on :8080 (healthy=true)
\`\`\``,
    hints: [
      "A package-level `var` goes above `func main`, outside any function.",
      "Use `fmt.Printf` with `%s`, `%d`, and `%v` for the three values.",
      "`fmt.Printf(\"%s listening on :%d (healthy=%v)\\n\", serviceName, port, healthy)`.",
    ],
    keyTakeaway:
      "`var` works at package level, gives you a defined zero value, and lets you name the type. Locals declared with `var` must be used or the build fails.",
    starterCode: `package main

import "fmt"

var serviceName string = "auth-api"

func main() {
	var port int = 8080
	var healthy bool = true

	fmt.Printf("%s listening on :%d (healthy=%v)\\n", serviceName, port, healthy)
}
`,
    solutionCode: `package main

import "fmt"

var serviceName string = "auth-api"

func main() {
	var port int = 8080
	var healthy bool = true

	fmt.Printf("%s listening on :%d (healthy=%v)\\n", serviceName, port, healthy)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints service name, port, and health",
        type: "stdout_exact",
        expected: "auth-api listening on :8080 (healthy=true)",
      },
    ],
  },
  {
    id: "01-14",
    moduleId: "01-go-fundamentals",
    title: "Constants",
    slug: "constants",
    explanationMarkdown: `# Constants

A tax rate, an app version, or the number of retries should not be a variable. Nothing is allowed to change them, so the compiler should know that too.

\`\`\`go
const AppVersion = "1.4.0"

const (
	RoleGuest = iota
	RoleMember
	RoleAdmin
)
\`\`\`

## Constants are fixed at compile time

The value must be known while the program is being compiled. A string, a number, or a bool is fine. A function call is not.

\`\`\`go
const timeout = time.Second * 5 // fine, a constant expression
const now = time.Now()          // compile error
\`\`\`

\`time.Second\` is a typed constant, so the multiplication works at compile time. \`time.Now()\` only has a value when the program runs.

Constants can be grouped with a shared type, and the expression can use other constants. That is how the standard library defines limits like \`math.MaxInt64\` without a magic number.

## iota numbers a block

Inside a \`const\` block, \`iota\` starts at \`0\` and goes up by one per line. It repeats the previous expression, which is why the following lines are blank:

\`\`\`go
const (
	StatusPending = iota // 0
	StatusActive         // 1
	StatusClosed         // 2
)
\`\`\`

Use it for enums and bit flags. If the numbers are stored in a database, write them down explicitly anyway, so reordering the block does not silently change the meaning of old rows.

When several constants share an expression, only the first line spells it out. Go repeats the expression for every blank line, with \`iota\` advanced.

## Untyped constants keep precision

\`const Pi = 3.141592653589793\` has no type until you use it. That lets it fit into a \`float32\` or a \`float64\` without a conversion, and it keeps more precision than either during the calculation.

A typed constant behaves like a typed variable: \`const Pi float64 = 3.14\`.

Untyped constants are also why \`const answer = 42\` can meet an \`int64\` without a conversion. The constant takes the type it needs at the point of use.

A constant cannot be the target of a pointer. There is no address to take, because the value may never exist in memory.

> **Gotcha:** \`iota\` depends on line position, not on names. Inserting a line in the middle renumbers everything below it. If those numbers leave the program, spell them out.`,
    exercise: `The starter is a version banner plus a role enum. Rebuild it so the numbers come from \`iota\`, not from literals.

1. Declare \`AppVersion\` as \`1.4.0\`.
2. Declare \`RoleGuest\`, \`RoleMember\`, and \`RoleAdmin\` in one \`const\` block, starting \`iota\` on the first line.
3. Print the version and all three role values.

\`\`\`
Expected output:
Version: 1.4.0
Roles: guest=0 member=1 admin=2
\`\`\``,
    hints: [
      "`iota` starts at 0 on the first line of a `const` block and goes up by one per line.",
      "Only the first line needs `= iota`. The lines below repeat the expression with the next value.",
      "`RoleGuest = iota` gives 0, `RoleMember` gives 1, and `RoleAdmin` gives 2.",
    ],
    keyTakeaway:
      "`const` fixes a value at compile time, and `iota` numbers a block in order. Use explicit numbers when those values leave the program.",
    starterCode: `package main

import "fmt"

const AppVersion = "1.4.0"

const (
	RoleGuest = iota
	RoleMember
	RoleAdmin
)

func main() {
	fmt.Println("Version:", AppVersion)
	fmt.Printf("Roles: guest=%d member=%d admin=%d\\n", RoleGuest, RoleMember, RoleAdmin)
}
`,
    solutionCode: `package main

import "fmt"

const AppVersion = "1.4.0"

const (
	RoleGuest = iota
	RoleMember
	RoleAdmin
)

func main() {
	fmt.Println("Version:", AppVersion)
	fmt.Printf("Roles: guest=%d member=%d admin=%d\\n", RoleGuest, RoleMember, RoleAdmin)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints AppVersion",
        type: "stdout_contains",
        expected: "Version: 1.4.0",
      },
      {
        id: "t2",
        description: "Prints iota enum values 0, 1, 2",
        type: "stdout_contains",
        expected: "guest=0 member=1 admin=2",
      },
    ],
  },
  {
    id: "01-15",
    moduleId: "01-go-fundamentals",
    title: "Zero Values",
    slug: "zero-values",
    explanationMarkdown: `# Zero Values

In C, a local variable holds whatever happened to be in that memory. In Go it holds a defined value, every time. You can read it before you assign anything, and you know what you will get.

| Type | Zero value |
| :--- | :--- |
| \`int\`, \`int64\`, \`float64\` | \`0\` |
| \`bool\` | \`false\` |
| \`string\` | \`""\` |
| pointer, slice, map, channel, func | \`nil\` |
| struct | each field at its own zero value |

## Every type has a defined empty value

\`\`\`go
var count int
var price float64
var active bool
var label string
\`\`\`

After those four lines, \`count\` is \`0\`, \`price\` is \`0\`, \`active\` is \`false\`, and \`label\` is the empty string. No garbage and no random bytes.

The same applies to struct fields and array elements. A new \`[]int\` of length 3 holds three zeros.

The same rule covers function parameters and named return values. A \`string\` return that is never assigned is \`""\`, which is why a missing return value can hide in a long function.

## Zero values are usable

The standard library is designed around this. \`bytes.Buffer\` works as soon as you declare it. A \`sync.Mutex\` is unlocked and ready. You do not need a constructor for either one.

\`\`\`go
var buf bytes.Buffer
buf.WriteString("hello") // works, no init call
\`\`\`

This is why Go code often has \`var wg sync.WaitGroup\` at the top of a function with no setup line.

\`new(T)\` allocates a zeroed \`T\` and returns a pointer. \`&T{}\` does the same and lets you set fields on the same line.

## nil is a value, not a crash

A nil slice has length zero and can be appended to. A nil map can be read, but writing to it panics. A nil pointer panics when you dereference it.

The zero value tells you the state. It does not protect you from using it wrong.

> **Why it matters:** you never debug "uninitialized memory" in Go. If a value looks wrong, it is either a zero value you forgot to set, or a bug in the code that sets it. That removes a whole category of C-style problems.`,
    exercise: `The starter prints four zero values. Keep the declarations and rebuild the output line.

1. Declare \`count\` as \`int\`, \`price\` as \`float64\`, \`active\` as \`bool\`, and \`label\` as \`string\`, with no initial values.
2. Print them on one line with the labels \`count=\`, \`price=\`, \`active=\`, and \`label=\`.
3. Print the empty string with \`%q\` so the quotes are visible.

\`\`\`
Expected output:
count=0 price=0.0 active=false label=""
\`\`\``,
    hints: [
      "`var name type` with no `=` gives you the zero value.",
      "Use `%d` for the int, `%.1f` for the float, `%v` for the bool, and `%q` for the string.",
      "`fmt.Printf(\"count=%d price=%.1f active=%v label=%q\\n\", count, price, active, label)`.",
    ],
    keyTakeaway:
      "Every variable in Go starts at a defined zero value. `0`, `false`, `\"\"`, and `nil` are the defaults, and the standard library is built to make them useful.",
    starterCode: `package main

import "fmt"

func main() {
	var count int
	var price float64
	var active bool
	var label string

	fmt.Printf("count=%d price=%.1f active=%v label=%q\\n", count, price, active, label)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var count int
	var price float64
	var active bool
	var label string

	fmt.Printf("count=%d price=%.1f active=%v label=%q\\n", count, price, active, label)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints zero values for int, float64, bool, and string",
        type: "stdout_exact",
        expected: 'count=0 price=0.0 active=false label=""',
      },
    ],
  },
  {
    id: "01-16",
    moduleId: "01-go-fundamentals",
    title: "Data Types",
    slug: "data-types",
    explanationMarkdown: `# Data Types

An ID from another system is 64 bits wide. On your laptop \`int\` is 64 bits. In a 32-bit build it is 32. If the value has to fit, say the width in the type.

| Type | Size | Use it for |
| :--- | :--- | :--- |
| \`bool\` | 1 byte | yes or no |
| \`int\` | 32 or 64 bits | local counters and indexes |
| \`int8\`, \`int16\`, \`int32\`, \`int64\` | fixed | wire formats, IDs, timestamps |
| \`uint8\` / \`byte\` | 8 bits | raw bytes, \`0\` to \`255\` |
| \`int32\` / \`rune\` | 32 bits | one Unicode code point |
| \`float64\` | 64 bits | measurements, not money |
| \`string\` | variable | UTF-8 text |

## int is not a fixed size

\`int\` is the width the platform prefers. On a 64-bit machine it is 64 bits. On a 32-bit build it is 32, and a value that fit yesterday can overflow today.

Use \`int\` for loop counters and indexes. Use \`int64\` for anything that crosses a file, a database, or a network.

\`uint\` follows the same width rule and cannot hold a negative number. Use it for counts and byte offsets, not for differences, because \`0 - 1\` wraps to a huge value.

## byte and rune are aliases with meaning

\`byte\` is another name for \`uint8\`. \`rune\` is another name for \`int32\`. The aliases exist to say what the value means: a byte is raw data, a rune is a character.

\`\`\`go
var b byte = 255
var r rune = 'G'

fmt.Printf("%d %c\\n", b, r) // 255 G
\`\`\`

\`%c\` prints the rune as a character. \`%d\` prints the number behind it.

A \`string\` is a read-only slice of bytes, not a slice of runes. \`len("héllo")\` counts bytes, not characters.

## Never store money in a float

\`float64\` cannot represent \`0.1\` exactly. Add a few prices and the total is off by a cent. Store money as integer cents in an \`int64\`, and format it for display at the edge.

> **Rule of thumb:** if a value comes from another system, name its width. A silent change from \`int64\` to \`int\` on a 32-bit build is the kind of bug that only shows up in production.`,
    exercise: `The starter prints one line with four typed values. Rebuild it with the right verbs.

1. Declare a \`byte\` set to \`255\`.
2. Declare a \`rune\` set to \`'G'\`, with single quotes.
3. Declare an \`int64\` set to \`1999\` and a \`float64\` set to \`0.75\`.
4. Print all four on one line.

\`\`\`
Expected output:
byte=255 rune=G cents=1999 ratio=0.75
\`\`\``,
    hints: [
      "`byte` is `uint8`, and `rune` is `int32`.",
      "A rune literal uses single quotes: `'G'`, not double quotes.",
      "`fmt.Printf(\"byte=%d rune=%c cents=%d ratio=%.2f\\n\", b, r, cents, ratio)`.",
    ],
    keyTakeaway:
      "Pick the type width when a value crosses a file, a database, or a network. Use `int` for local counters, and never store money in a float.",
    starterCode: `package main

import "fmt"

func main() {
	var b byte = 255
	var r rune = 'G'
	var cents int64 = 1999
	var ratio float64 = 0.75

	fmt.Printf("byte=%d rune=%c cents=%d ratio=%.2f\\n", b, r, cents, ratio)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var b byte = 255
	var r rune = 'G'
	var cents int64 = 1999
	var ratio float64 = 0.75

	fmt.Printf("byte=%d rune=%c cents=%d ratio=%.2f\\n", b, r, cents, ratio)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints byte, rune, int64, and float64 values",
        type: "stdout_exact",
        expected: "byte=255 rune=G cents=1999 ratio=0.75",
      },
    ],
  },
  {
    id: "01-17",
    moduleId: "01-go-fundamentals",
    title: "Type Inference",
    slug: "type-inference",
    explanationMarkdown: `# Type Inference

You write \`x := 42\` and never name a type. The compiler still knows it is an \`int\`, and it will not let you store a string there later. Inference saves typing, not safety.

| Literal | Inferred type |
| :--- | :--- |
| \`42\` | \`int\` |
| \`3.14\` | \`float64\` |
| \`"hello"\` | \`string\` |
| \`true\` | \`bool\` |
| \`'A'\` | \`rune\` (\`int32\`) |

## The literal decides the type

\`\`\`go
n := 42
pi := 3.14
lang := "Go"
ok := true
\`\`\`

Those four lines produce \`int\`, \`float64\`, \`string\`, and \`bool\`. The type is fixed at compile time and never changes.

If you need a specific width, say it: \`var id int64 = 42\`. Inference gives you \`int\`, which may be 32 bits on another platform.

An integer literal defaults to \`int\` and a floating literal defaults to \`float64\`. A rune literal defaults to \`rune\`, which is an alias for \`int32\`.

## Inference is not dynamic typing

After \`n := 42\`, this is a compile error:

\`\`\`go
n = "forty-two" // cannot use string as int
\`\`\`

The variable has one type for its whole life. That is different from Python or JavaScript, where the same name can hold a different type on the next line.

Functions follow the same rule. A function that returns \`int\` cannot return a string on the next call, and the compiler checks every call site.

## %T shows the choice

When you are not sure what the compiler picked, print the type:

\`\`\`go
fmt.Printf("%T\\n", 3.14) // float64
\`\`\`

\`%T\` is also a quick way to check a value that came out of a standard library function. For an interface value, it prints the concrete type stored inside. An \`error\` holding a custom type prints that type, which is a useful surprise the first time you see it.

> **Gotcha:** \`3\` and \`3.0\` are different types. \`n := 3\` gives an \`int\`. \`x := 3.0\` gives a \`float64\`. Adding \`n + x\` does not compile until you convert one side.

\`var x = 42\` is the explicit form of \`x := 42\` and infers the same type. If a width matters, declare it and skip inference.`,
    exercise: `The starter prints four inferred types. Rebuild it so you can see exactly what the compiler chose.

1. Declare \`n\` as \`42\`, \`pi\` as \`3.14\`, \`lang\` as \`"Go"\`, and \`ok\` as \`true\` with \`:=\`.
2. Print all four types with \`%T\`.
3. Keep the order: number, float, string, bool.

\`\`\`
Expected output:
int float64 string bool
\`\`\``,
    hints: [
      "`:=` declares the variable and infers the type in one step.",
      "`%T` prints the type of a value, and `fmt.Printf` takes one verb per value.",
      "`fmt.Printf(\"%T %T %T %T\\n\", n, pi, lang, ok)`.",
    ],
    keyTakeaway:
      "Type inference picks a static type from the literal. The variable keeps that type, so `:=` saves typing without giving up compile-time checks.",
    starterCode: `package main

import "fmt"

func main() {
	n := 42
	pi := 3.14
	lang := "Go"
	ok := true

	fmt.Printf("%T %T %T %T\\n", n, pi, lang, ok)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	n := 42
	pi := 3.14
	lang := "Go"
	ok := true

	fmt.Printf("%T %T %T %T\\n", n, pi, lang, ok)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints inferred types int, float64, string, bool",
        type: "stdout_exact",
        expected: "int float64 string bool",
      },
    ],
  },
  {
    id: "01-18",
    moduleId: "01-go-fundamentals",
    title: "Type Conversion",
    slug: "type-conversion",
    explanationMarkdown: `# Type Conversion

You have an \`int\` count and a \`float64\` price. \`count * price\` does not compile. Go wants you to say which type the result should be.

\`\`\`go
var items int = 7
var unitPrice float64 = 4.50

total := float64(items) * unitPrice // explicit conversion
\`\`\`

## Every numeric mix needs a conversion

\`\`\`go
var a int = 10
var b float64 = 2.5
sum := a + b // error: mismatched types
\`\`\`

Go has no implicit numeric conversion, not even between \`int\` and \`int64\`. The rule feels noisy at first. It also means every narrowing conversion is visible in code review, which is where those bugs used to hide.

Untyped constants are the exception. A literal like \`2.5\` adapts to the type of the expression around it, so \`total := 10 * 2.5\` works without a conversion.

## Conversions truncate, they do not round

\`\`\`go
fmt.Println(int(3.9))  // 3
fmt.Println(int(-3.9)) // -3
\`\`\`

The decimal part is dropped, toward zero. If you need rounding, call \`math.Round\` before the conversion.

Round before the cast when the value is money. \`int(math.Round(3.5))\` gives 4, while \`int(3.5)\` gives 3. The difference matters at the edge of a receipt.

Widening is safe for integers up to the target width. Narrowing can wrap: a large \`int\` cast to \`int8\` keeps only the low eight bits.

## String conversions are a different tool

\`string(65)\` gives \`"A"\`, not \`"65"\`. That surprises people. Converting a number to its decimal text is \`strconv.Itoa(65)\`, and parsing text back is \`strconv.Atoi\`.

\`strconv.Atoi\` returns two values: the number and an error. Check the error before you use the number, or bad input quietly becomes zero.

\`\`\`go
fmt.Println(string(rune(65))) // A
fmt.Println(strconv.Itoa(65)) // 65
\`\`\`

There is no cast syntax in Go. A conversion is a call: \`T(v)\`. It looks like a function because it is one.

Converting between \`string\` and \`[]byte\` copies the data. That is fine for small values and worth measuring for large ones.

A type alias (\`type ID = int64\`) converts for free. A defined type (\`type ID int64\`) still needs a conversion.

> **Gotcha:** a conversion can lose data without an error. \`int64\` to \`int32\`, \`float64\` to \`int\`, and \`int\` to \`byte\` all trim. Check the range yourself when the value came from outside your program.`,
    exercise: `A cart has 7 items at 4.50 each. Print the exact total and the whole-dollar part.

1. Convert \`items\` to \`float64\` before multiplying by \`unitPrice\`.
2. Store the result in \`total\`.
3. Convert \`total\` to \`int\` and store it in \`truncated\`.
4. Print both on one line.

\`\`\`
Expected output:
Total: 31.50, Whole: 31
\`\`\``,
    hints: [
      "Go needs both sides of `*` to have the same type. One of them has to change.",
      "Convert with `float64(items)` for the math, then cast back with `int(total)`.",
      "The two lines are `total := float64(items) * unitPrice` and `truncated := int(total)`.",
    ],
    keyTakeaway:
      "Go never converts numbers for you. Write the conversion, and remember that converting a float to an int truncates instead of rounding.",
    starterCode: `package main

import "fmt"

func main() {
	var items int = 7
	var unitPrice float64 = 4.50

	// Convert items to float64 before multiplying
	total := float64(items) * unitPrice
	truncated := int(total)

	fmt.Printf("Total: %.2f, Whole: %d\\n", total, truncated)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var items int = 7
	var unitPrice float64 = 4.50

	total := float64(items) * unitPrice
	truncated := int(total)

	fmt.Printf("Total: %.2f, Whole: %d\\n", total, truncated)
}
`,
    tests: [
      {
        id: "t1",
        description: "Computes 7 * 4.50 = 31.50 and truncates to 31",
        type: "stdout_exact",
        expected: "Total: 31.50, Whole: 31",
      },
    ],
  },
  {
    id: "01-19",
    moduleId: "01-go-fundamentals",
    title: "Multiple Variable Declarations",
    slug: "multiple-variable-declarations",
    explanationMarkdown: `# Multiple Variable Declarations

You have two values and need them swapped. In most languages that costs a temporary variable and three lines. In Go it costs one line.

\`\`\`go
a, b := 1, 2
a, b = b, a
fmt.Println(a, b) // 2 1
\`\`\`

## One statement, several names

\`var width, height int = 1920, 1080\` declares two variables with the same type. The short form works the same way.

A grouped \`var\` block is the package-level version. It keeps related values together and lets you document them as a set.

\`\`\`go
x, y := 10, 20
name, age := "ana", 31
\`\`\`

The counts on both sides must match. \`a, b := 1\` is a compile error.

## Swap without a temp

The right side is evaluated before anything is assigned. So \`a, b = b, a\` reads both old values first, then writes them back in the new order.

That detail also explains why this works:

\`\`\`go
x, y = y, x+y
\`\`\`

Both expressions use the old \`x\` and \`y\`, not the values being written.

Functions that return several values use the same syntax on the left: \`n, err := f()\`. The values arrive in the order the function declares them.

## The blank identifier throws a value away

\`_\` is a valid name that discards whatever is assigned to it. It is how you ignore one of several return values.

\`\`\`go
value, _ := strconv.Atoi("42") // ignore the error, on purpose
\`\`\`

Only do that when you are sure the error cannot matter. Ignoring an error is a decision, and it deserves a comment.

\`_\` can appear more than once in one assignment. \`_, _ = a, b\` discards both values, which is occasionally useful to satisfy the unused variable rule.

Parallel assignment is not atomic in the concurrency sense. Another goroutine can still see a half-updated pair.

You can mix new and existing names only with \`:=\`, not with \`var\`. The short declaration lesson covers the exact rule.

> **Why it matters:** functions that return several values are common in Go, and parallel assignment is how you consume them. \`n, err := f()\` is the same feature you use for the swap.`,
    exercise: `The starter has two labels in the wrong order. Swap them in one statement and print the result.

1. Declare \`a\` as \`first\` and \`b\` as \`second\` with \`:=\`.
2. Swap them with a single assignment.
3. Print both as \`a=second b=first\`.

\`\`\`
Expected output:
a=second b=first
\`\`\``,
    hints: [
      "Go reads the whole right side before it assigns anything, so no temporary is needed.",
      "Put both names on both sides of `=`: `a, b = b, a`.",
      "Use `=` for the swap, not `:=`, because both names already exist.",
    ],
    keyTakeaway:
      "The right side of a parallel assignment is evaluated first, which is why `a, b = b, a` swaps two values without a temporary.",
    starterCode: `package main

import "fmt"

func main() {
	a, b := "first", "second"
	// Swap a and b in a single statement
	a, b = b, a

	fmt.Printf("a=%s b=%s\\n", a, b)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a, b := "first", "second"
	a, b = b, a

	fmt.Printf("a=%s b=%s\\n", a, b)
}
`,
    tests: [
      {
        id: "t1",
        description: "Swaps a and b cleanly",
        type: "stdout_exact",
        expected: "a=second b=first",
      },
    ],
  },
  {
    id: "01-20",
    moduleId: "01-go-fundamentals",
    title: "Short Variable Declaration",
    slug: "short-variable-declaration",
    explanationMarkdown: `# Short Variable Declaration

\`:=\` is the form you will type most. It declares and assigns in one step, and it only works inside a function.

| Rule | Detail |
| :--- | :--- |
| only inside functions | \`x := 1\` at package level is a syntax error |
| at least one new name | \`port, protocol := 8443, "https"\` is fine when \`port\` exists |
| same block | the new name must be new in the current block |
| type comes from the value | \`x := 42\` gives an \`int\` |

## := declares, = assigns

\`\`\`go
count := 3 // declaration plus assignment
count = 4  // plain assignment
\`\`\`

You cannot use \`:=\` to change a value on its own. If every name on the left already exists in the same block, the compiler says "no new variables on left side of :=".

The type comes from the value, so \`port := 3000\` is an \`int\`. If you need \`int64\`, declare it with \`var\`.

## One new name is enough

This is the pattern you see with errors:

\`\`\`go
value, err := os.ReadFile("config.json")
if err != nil {
	return err
}

value, err = os.ReadFile("other.json") // both exist now, use =
\`\`\`

If at least one name on the left is new, \`:=\` is allowed and the existing names are assigned. That is why \`port, protocol := 8443, "https"\` works when \`port\` already exists.

The same rule explains why \`value, err :=\` works on the first call and fails on the second. By then, both names exist in that block.

## Shadowing hides the variable you meant

A short declaration inside a nested block creates a new variable with the same name. The outer one does not change.

\`\`\`go
err := doFirst()
if true {
	err := doSecond() // new err, scoped to the if block
	_ = err
}
fmt.Println(err) // still the first error
\`\`\`

This is the classic bug with \`err\` inside an \`if\`. Run \`go vet\` or a linter. They catch most of these.

> **Gotcha:** \`:=\` inside an \`if\` or \`for\` block creates a new variable, not an assignment to the outer one. If you meant to update the outer value, use \`=\`.`,
    exercise: `The starter builds a URL from a host and a port. Rebuild it so one \`:=\` line replaces the port and adds the protocol.

1. Declare \`host\` as \`localhost\` and \`port\` as \`3000\`.
2. On one line, set \`port\` to \`8443\` and declare \`protocol\` as \`https\` with \`:=\`.
3. Print the URL.

\`\`\`
Expected output:
https://localhost:8443
\`\`\``,
    hints: [
      "`:=` is allowed when at least one name on the left is new. `protocol` is new.",
      "A short declaration can assign an existing name and declare a new one in the same statement.",
      "The line is `port, protocol := 8443, \"https\"`.",
    ],
    keyTakeaway:
      "`:=` needs at least one new variable on the left. If every name already exists in that block, use `=` instead.",
    starterCode: `package main

import "fmt"

func main() {
	host := "localhost"
	port := 3000
	port, protocol := 8443, "https"

	fmt.Printf("%s://%s:%d\\n", protocol, host, port)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	host := "localhost"
	port := 3000
	port, protocol := 8443, "https"

	fmt.Printf("%s://%s:%d\\n", protocol, host, port)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints https://localhost:8443",
        type: "stdout_exact",
        expected: "https://localhost:8443",
      },
    ],
  },
  {
    id: "01-21",
    moduleId: "01-go-fundamentals",
    title: "Naming Conventions",
    slug: "naming-conventions",
    explanationMarkdown: `# Naming Conventions

Go code from different teams looks similar, and naming is a big reason. One casing rule, short names, and acronyms kept in one case.

| Convention | Good | Avoid |
| :--- | :--- | :--- |
| MixedCaps | \`userID\`, \`httpServer\` | \`user_id\`, \`Http_Server\` |
| acronyms in one case | \`URL\`, \`ID\`, \`HTTP\`, \`JSON\` | \`Url\`, \`Id\`, \`Http\` |
| short locals | \`i\`, \`r\`, \`ctx\`, \`req\`, \`w\` | \`indexCounter\`, \`httpRequestObject\` |
| interfaces | \`Reader\`, \`Closer\` | \`IReader\`, \`ReaderInterface\` |

## MixedCaps, never snake_case

\`userID\` is correct. \`user_id\` is not idiomatic Go, and a linter will flag it. The length of a name should match the size of its scope: \`i\` in a loop, \`customerAccount\` for a package-level value.

Package names are short, lowercase, and one word. \`billing\` is a good package name. \`billingService\` repeats the folder and reads badly at the call site.

## Short names for short lives

A name that lives for three lines can be short. A name that lives for the whole package needs to be clear.

\`ctx\`, \`req\`, and \`w\` are conventional in HTTP handlers. They are short because every Go developer already knows what they mean.

Receiver names are one or two letters, and the same letter across every method of a type. \`func (u *User) Name()\` reads better than \`func (user *User) Name()\` across a long method set.

## The first letter is an API decision

\`UserID\` is exported. \`userID\` is private to the package. The case is not a style choice. It decides who can use the name.

Changing an exported name is a breaking change for every importer. Pick it once, and be careful.

Initialisms are the exception to normal capitalization. \`ID\` and \`URL\` stay uppercase in the middle of a name, because that is how they are written in prose.

Test functions follow a fixed pattern: \`TestXxx(t *testing.T)\`. The name after \`Test\` must start with a capital letter, or \`go test\` ignores it.

Avoid names that repeat the package: \`billing.Invoice\`, not \`billing.BillingInvoice\`.

> **Why it matters:** Go has no \`public\` or \`private\` keywords. The first letter is the whole system. A typo in case can expose an internal field or hide an intended API.`,
    exercise: `The starter defines a profile struct. Rebuild the fields with Go's acronym rules.

1. Define \`UserProfile\` with an exported \`UserID\` field of type \`int\`.
2. Add an exported \`HTMLURL\` field of type \`string\`.
3. Create a value with \`7\` and \`https://levelupgo.dev\`, then print it as shown.

\`\`\`
Expected output:
ID=7 URL=https://levelupgo.dev
\`\`\``,
    hints: [
      "Exported fields start with a capital letter, so `UserID` and `HTMLURL` both work.",
      "Keep each acronym together: `ID`, not `Id`, and `URL`, not `Url`.",
      "`fmt.Printf(\"ID=%d URL=%s\\n\", u.UserID, u.HTMLURL)`.",
    ],
    keyTakeaway:
      "Go uses MixedCaps and keeps acronyms in one case. The first letter is not style, it decides whether the name is exported.",
    starterCode: `package main

import "fmt"

type UserProfile struct {
	UserID  int
	HTMLURL string
}

func main() {
	u := UserProfile{UserID: 7, HTMLURL: "https://levelupgo.dev"}
	fmt.Printf("ID=%d URL=%s\\n", u.UserID, u.HTMLURL)
}
`,
    solutionCode: `package main

import "fmt"

type UserProfile struct {
	UserID  int
	HTMLURL string
}

func main() {
	u := UserProfile{UserID: 7, HTMLURL: "https://levelupgo.dev"}
	fmt.Printf("ID=%d URL=%s\\n", u.UserID, u.HTMLURL)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints ID and URL",
        type: "stdout_exact",
        expected: "ID=7 URL=https://levelupgo.dev",
      },
    ],
  },
  {
    id: "01-22",
    moduleId: "01-go-fundamentals",
    title: "Keywords and Identifiers",
    slug: "keywords-and-identifiers",
    explanationMarkdown: `# Keywords and Identifiers

You name a variable \`type\` and the file stops compiling. The word is reserved. The full list is 25 words, short enough to learn in one sitting.

| Group | Keywords |
| :--- | :--- |
| declarations | \`const\`, \`func\`, \`import\`, \`package\`, \`type\`, \`var\` |
| composite types | \`chan\`, \`interface\`, \`map\`, \`struct\` |
| control flow | \`break\`, \`case\`, \`continue\`, \`default\`, \`defer\`, \`else\`, \`fallthrough\`, \`for\`, \`goto\`, \`if\`, \`range\`, \`return\`, \`select\`, \`switch\` |
| concurrency | \`go\` |

## Twenty-five words are reserved

A keyword cannot be used as a name. That is why you see \`type_\` or \`typ\` in code that talks to an API with a \`type\` field.

The list is short because Go has no \`class\`, \`public\`, \`private\`, \`while\`, or \`extends\`. Control flow is \`if\`, \`for\`, and \`switch\`, and that is the whole set.

Identifiers can contain letters, digits, and underscores. They must start with a letter or an underscore, and they are case-sensitive: \`user\` and \`User\` are two different names.

## Predeclared names are not keywords

\`int\`, \`string\`, \`true\`, \`false\`, \`nil\`, \`len\`, \`cap\`, \`make\`, \`new\`, and \`error\` are identifiers, not keywords. You can shadow them.

\`\`\`go
len := 5 // legal, and a bad idea
\`\`\`

The compiler will not stop you. Your teammates will. Shadowing a builtin makes the function of the same name unreachable in that scope, and the bug is hard to see.

A shadowed builtin is still reachable in an inner block, but that is a workaround, not a fix. Rename the variable instead.

The blank identifier \`_\` is special. It is not a keyword, but it is always available and never holds a value. Use it when a function returns something you do not need.

## Pick names that read at the call site

A function name should make the call read like a sentence: \`user.DisplayName()\`, \`ledger.Post(entry)\`. Avoid stutter. \`user.UserName\` becomes \`user.Name\` when the type already says user.

Unicode letters are allowed in identifiers, but most teams stick to ASCII. A name that only some keyboards can type is a maintenance problem.

> **Gotcha:** \`error\` is a predeclared identifier, not a keyword. A local variable named \`error\` compiles, and then every error check in that function is confusing. Do not do it.`,
    exercise: `The starter lists five sample keywords. Rebuild it so the output matches the format below.

1. Store \`func\`, \`go\`, \`chan\`, \`defer\`, and \`select\` in a \`[]string\`.
2. Print the count as \`Sample Go keywords: 5\`.
3. Print each keyword on its own line, prefixed with \`- \`.

\`\`\`
Expected output:
Sample Go keywords: 5
- func
- go
- chan
- defer
- select
\`\`\``,
    hints: [
      "`[]string{...}` builds the slice, and `len` gives you the count.",
      "`for _, kw := range keywords` visits each value in order.",
      "`fmt.Println(\"-\", kw)` prints the hyphen and the word with a space between them.",
    ],
    keyTakeaway:
      "Go reserves 25 keywords. Everything else, including `len`, `error`, and `true`, is a normal identifier you can shadow, which is exactly why you should not.",
    starterCode: `package main

import "fmt"

func main() {
	keywords := []string{"func", "go", "chan", "defer", "select"}
	fmt.Println("Sample Go keywords:", len(keywords))
	for _, kw := range keywords {
		fmt.Println("-", kw)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	keywords := []string{"func", "go", "chan", "defer", "select"}
	fmt.Println("Sample Go keywords:", len(keywords))
	for _, kw := range keywords {
		fmt.Println("-", kw)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints keyword count 5",
        type: "stdout_contains",
        expected: "Sample Go keywords: 5",
      },
      {
        id: "t2",
        description: "Lists defer keyword",
        type: "stdout_contains",
        expected: "- defer",
      },
    ],
  },
];
