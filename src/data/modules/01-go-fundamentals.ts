import type { Lesson } from "@/types/curriculum";

export const MODULE_01_LESSONS: Lesson[] = [
  {
    id: "01-01",
    moduleId: "01-go-fundamentals",
    title: "Introduction to Go",
    slug: "introduction-to-go",
    explanationMarkdown: `# Introduction to Go

\`go build\` turns your \`.go\` files into one executable file. You copy that one file to a server and run it. The server does not need Go installed. The server does not need a runtime. The server does not need a dependency folder. The server does not need a version manager.

Here is a complete program:

\`\`\`go
package main

import "fmt"

func main() {
	fmt.Println("Welcome to LevelUpGo!")
}
\`\`\`

A complete program has three parts. The parts are the package clause, the import, and the entry function. You do not wrap the code in a class. You do not write a build file.

## How go build works

\`go build\` compiles your code. It links the standard library into a native executable file. You copy that file to a Linux machine. The file runs. The machine does not need Go installed.

| What you ship | What the server needs |
| :--- | :--- |
| One Go binary | Nothing else |
| A jar file | A matching Java runtime |
| A folder with \`node_modules\` | Node and the right packages |

This is why Go services fit in small containers. A Go service often fits in an image under 20 MB. The image is small because the binary is the program.

## What the standard library includes

The standard library includes an HTTP server. It includes a JSON encoder. It includes cryptography. It includes compression. It includes a test runner. You can build a working web service with no third-party packages.

The language has 25 keywords in total. Go has no inheritance. Go has no operator overloading. Go has no macros. A new teammate can read a Go service on the first day and follow it.

## When to use Go

Use Go for network services. Use Go for command line tools. Use Go for programs that run in a container. Go is a weak fit for heavy numerical work that needs a large math ecosystem. Go is a weak fit for user interface code.

> **Why it matters:** Deployment changes how you design. One binary needs no runtime. This is why Go is a common choice for containers, command line tools, and small services.

The rest of this module covers packages, imports, variables, and types. Each lesson covers one part of the program above. By the end, you can read a Go file and know what every line does.`,
    exercise: `Write a program that prints your Go version and platform. Follow these steps:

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
      "Use the `runtime` package. `runtime.Version()` returns the toolchain string. `runtime.GOOS` and `runtime.GOARCH` return the platform.",
      "Use one `fmt.Printf` with three `%s` verbs. Put the verbs in this order: version, OS, architecture.",
      "The second call is `fmt.Printf(\"Running Go %s on %s/%s\\n\", runtime.Version(), runtime.GOOS, runtime.GOARCH)`.",
    ],
    keyTakeaway:
      "Go builds to one native binary with nothing else to install, so it fits containers and small servers.",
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

Go started at Google in 2007. The goal was fast builds. A large C++ build could take tens of minutes. One small change could trigger a long wait for one large binary with a huge dependency graph. A dependency graph is the list of packages a program depends on. Robert Griesemer, Rob Pike, and Ken Thompson started Go to fix slow builds. They did not start Go to add new syntax.

| Year | What happened |
| :--- | :--- |
| 2007 | Design starts at Google |
| 2009 | Go is open sourced |
| 2012 | Go 1.0 ships with a compatibility promise |
| 2018 | Go modules replace the old workspace rules |

## Why Go builds fast

Compile time is build time. The Go team treated a fast build as a feature. Go has a clean import graph with no cycles. The compiler rejects an import you do not use. This keeps the graph small. A small graph makes the build fast.

A Go build of a large service usually takes seconds. You can run the full test suite on every save. You do not wait for a long build.

## What the main features do

| Feature | What it does for you |
| :--- | :--- |
| Garbage collection | No manual free, short pauses |
| Goroutines | Thousands of concurrent tasks on small stacks |
| Interfaces | Small interfaces, no inheritance tree |
| One binary | Simple deployment |
| \`gofmt\` | No formatting arguments |

These ideas are not new. Go combines them in one small language. The language has fast builds. The language has a garbage collector. Concurrency is built into the syntax. A goroutine is a task the Go runtime manages. You start a goroutine with \`go\`.

## What the Go 1 promise is

Go 1.0 came with a written promise. Code that compiles under Go 1 keeps compiling under later Go 1.x releases. This promise has held for more than a decade. Old tutorials still work. A service from 2014 still builds.

The promise has a cost. The language changes slowly. Some handy features take years to arrive. The team trades speed of change for stability on purpose.

> **Why it matters:** You learn a language that will not invalidate your notes next year. Code you write today is likely to compile unchanged on a much newer toolchain. Very few languages can say that.

Docker, Kubernetes, Terraform, Prometheus, and Caddy are all written in Go. This does not prove Go is the best language. It proves Go works well for network services and command line tools.`,
    exercise: `Print a numbered list of four Go features. Follow these steps:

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
      "Use a `[]string` to hold the features in order. Use `range` to get the index and the value.",
      "Use `for i, f := range features`. The index `i` starts at 0.",
      "Print with `fmt.Printf(\"%d. %s\\n\", i+1, f)` so numbering starts at 1.",
    ],
    keyTakeaway:
      "Go 1 compatibility means code that compiles today should keep compiling on future Go 1.x toolchains, so old Go code still builds.",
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

You install Go from one archive. You unpack the archive. You run one command to check the install. You do not need an installer chain. You do not need a virtual environment. You do not need a version manager.

| Platform | Usual install | Where it lands |
| :--- | :--- | :--- |
| macOS | \`brew install go\` or the \`.pkg\` | \`/usr/local/go\` |
| Linux | the official tarball | \`/usr/local/go\` |
| Windows | the \`.msi\` installer | \`C:\\Program Files\\Go\` |

After the install, the \`go\` command is on your PATH. PATH is the list of folders your shell searches for commands. The toolchain is ready.

## What GOROOT is

\`GOROOT\` points to the Go installation folder. This folder holds the compiler, the linker, the standard library source, and tools such as \`gofmt\`. You rarely set \`GOROOT\` by hand. The installer sets it for you.

## What GOPATH is

\`GOPATH\` is your workspace. It holds downloaded modules and installed binaries. It defaults to \`~/go\`. The module cache lives in \`GOPATH/pkg/mod\`. Tools you install with \`go install\` land in \`GOPATH/bin\`.

## How to put GOPATH/bin on your PATH

If you install a tool with \`go install\`, the binary goes into \`GOPATH/bin\`. If that folder is not on your PATH, the shell cannot find the tool. You will think the install failed.

\`\`\`sh
go install golang.org/x/tools/cmd/stringer@latest
export PATH="$PATH:$(go env GOPATH)/bin"
\`\`\`

Put the \`export\` line in your shell profile. Do not put it in one terminal session only. A shell profile is a file your shell reads each time it starts.

## How to check the install

Three commands answer early questions:

\`\`\`sh
go version
go env GOROOT GOPATH
go env GOOS GOARCH
\`\`\`

Use \`go version\` to confirm which release you have. Use \`go env\` to see the paths and the target platform. \`go env GOOS\` and \`go env GOARCH\` show the target platform.

\`go env\` with no arguments prints the whole configuration. Paste this output into a bug report first. It shows the version, the paths, and the target platform in one place.

After you install the toolchain, \`go mod init example.com/hello\` creates a \`go.mod\` file. This command turns the folder into a module. You do not need a special workspace folder. The project can live anywhere on disk.

> **Gotcha:** On Windows, the installer adds Go to PATH for new terminals only. If \`go\` is not found right after install, close the terminal and open a new one. Do this before you reinstall anything.`,
    exercise: `Print your operating system, architecture, and CPU count. Follow these steps:

1. Print \`OS:\` followed by the operating system.
2. Print \`Arch:\` followed by the CPU architecture.
3. Print \`CPUs:\` followed by the number of logical CPUs.

The values depend on the machine. Only the labels are fixed:

\`\`\`
Expected output:
OS: linux
Arch: amd64
CPUs: 8
\`\`\``,
    hints: [
      "Use the `runtime` package. `runtime.GOOS` gives the operating system. `runtime.GOARCH` gives the CPU architecture.",
      "Use `runtime.NumCPU()` for the CPU count.",
      "Print each line with `fmt.Println(\"OS:\", runtime.GOOS)`. Use the same shape for the other two lines.",
    ],
    keyTakeaway:
      "`GOROOT` is the SDK folder, `GOPATH` is your workspace, and `GOPATH/bin` must be on PATH for installed tools to run.",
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

VS Code works with Go files through the Go extension. The extension ID is \`golang.go\`. If the extension tools are missing, completion does not work. Diagnostics do not work. Jump to definition does not work. The wrong folder can also cause these problems.

The extension drives a set of small tools:

| Tool | Job |
| :--- | :--- |
| \`gopls\` | completion, diagnostics, rename, jump to definition |
| \`dlv\` | breakpoints and step debugging |
| \`staticcheck\` | deeper bug and performance checks |
| \`goimports\` | adds and removes imports on save |

## What gopls is

\`gopls\` is the official language server. A language server is a program that answers editor questions such as completion and rename. \`gopls\` parses your whole module. It does not parse only the open file. It can answer questions that cross packages. Hover, rename, and find references all run through it.

If these features are missing, run \`Go: Install/Update Tools\` from the command palette. Select every tool in the list.

\`gopls\` also reports errors as you type, before you save. If \`gopls\` gets slow or stuck, run \`Go: Restart Language Server\`. This command clears its cache. You do not close the editor.

## How to format on save

\`gofmt\` has one output for a given file. No config file changes the output. You turn on format on save once:

\`\`\`json
{
  "editor.formatOnSave": true,
  "go.useLanguageServer": true,
  "go.lintTool": "staticcheck"
}
\`\`\`

After this setting, saving the file runs the format step. You do not think about alignment.

\`gofmt\` only changes whitespace. It will not rename a variable. It will not reorder your code. You can run it at any point.

## How to open the folder

\`gopls\` needs to find \`go.mod\` to resolve packages. To resolve means to find the correct package for an import path. If you open a single file, imports show as unresolved. If you open a parent folder that holds several modules, imports also show as unresolved. The code can be fine.

Open the folder that contains \`go.mod\`. If you have several modules side by side, use a \`go.work\` file. The workspace lesson covers \`go.work\`.

In a monorepo, put \`go.work\` at the root. A monorepo is one repository with several modules. With \`go.work\` at the root, \`gopls\` knows which modules belong together. Without it, only one module resolves at a time. The other folders show errors.

> **Gotcha:** A red import does not always mean a missing package. Check the workspace root first. Open the right folder before you reinstall anything.`,
    exercise: `Print one line that shows your editor and language server. Follow these steps:

1. Store \`VS Code\` and \`gopls\` in two string variables.
2. Print exactly \`IDE: VS Code powered by gopls\`.
3. Run Format before you submit. The file must match \`gofmt\`.

\`\`\`
Expected output:
IDE: VS Code powered by gopls
\`\`\``,
    hints: [
      "Use two string variables and one `fmt.Printf`.",
      "Use `%s` for a string. The format string is `\"IDE: %s powered by %s\\n\"`.",
      "Call `fmt.Printf(\"IDE: %s powered by %s\\n\", editor, lsp)`.",
    ],
    keyTakeaway:
      "`gopls` gives you the editor features and `gofmt` gives you one formatting answer, so set format on save once and stop thinking about spacing.",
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

A Go project has standard folders. The folders are \`cmd/\`, \`internal/\`, \`pkg/\`, and a \`go.mod\` file. Each folder has a set job. This lesson states the job of each folder.

| Path | What lives there |
| :--- | :--- |
| \`go.mod\`, \`go.sum\` | module path, Go version, dependency checksums |
| \`cmd/api/main.go\` | the entrypoint for one binary |
| \`internal/\` | code only your module can import |
| \`pkg/\` | code you are happy to publish |

## What go.mod contains

The first line of \`go.mod\` is the module path. The module path is how other code imports your packages.

\`\`\`
module github.com/acme/billing

go 1.23
\`\`\`

Every package in the repo gets this prefix. A folder at \`internal/ledger\` is imported as \`github.com/acme/billing/internal/ledger\`.

\`go.sum\` is generated. You do not write it by hand. It holds a hash for every dependency version. A hash is a short value computed from data. \`go mod verify\` checks these hashes against the module cache. Commit both files.

## What cmd and internal are for

\`cmd/<name>\` lets one repo build more than one binary. Keep \`main.go\` thin. Parse flags in \`main\`. Wire dependencies in \`main\`. Call a package from \`main\`. Logic inside \`main\` is hard to test.

The compiler refuses to let code outside your module import a package under \`internal/\`. This rule is enforced by the compiler. It is not a style rule.

\`\`\`go
import "github.com/acme/billing/internal/ledger" // fine inside the module
\`\`\`

The same import from another module fails to build.

Tests live beside the code they test. \`ledger.go\` and \`ledger_test.go\` sit in the same folder and the same package. A test can call unexported functions for this reason. Unexported means lowercase. Only code in the same package can use an unexported name.

## What go.work is for

Sometimes you change a shared library and the service that uses it in the same session. Publishing a tag for every experiment is slow. \`go work init ./service ./lib\` writes a \`go.work\` file. This file points both modules at your local copies.

\`go work sync\` pushes the workspace versions back into each \`go.mod\` when you finish the experiment. Delete \`go.work\` before you tag a release. The build must use published versions.

> **Why it matters:** \`internal/\` keeps implementation details private. You do not need a separate repo. You do not need an API review. If a change can break another user, put the code in \`internal/\`.`,
    exercise: `Build two import paths with \`path.Join\` and print them. Follow these steps:

1. Set the module root to \`github.com/acme/billing\`.
2. Join the root with \`cmd\`, \`api\`, \`main.go\`. Print it after \`Entrypoint:\`.
3. Join the root with \`internal\`, \`ledger\`. Print it after \`Private package:\`.

\`\`\`
Expected output:
Entrypoint: github.com/acme/billing/cmd/api/main.go
Private package: github.com/acme/billing/internal/ledger
\`\`\``,
    hints: [
      "Use `path.Join`. It joins parts with slashes and cleans up extra slashes.",
      "Use package `path`, not `filepath`. Import paths always use forward slashes.",
      "Use `entry := path.Join(moduleRoot, \"cmd\", \"api\", \"main.go\")`.",
    ],
    keyTakeaway:
      "`internal/` is private by compiler rule; nothing outside your module can import it, so it is the right home for code you do not want to support.",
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
    explanationMarkdown: `# Go Commands

The \`go\` command does three jobs. It runs code. It builds code. It installs tools. Each job uses a different subcommand. You use the same \`go\` binary for all three jobs. You do not learn a separate compiler, linker, or package manager.

| Command | What it does |
| :--- | :--- |
| \`go run .\` | compiles to a temp folder and runs |
| \`go build -o app .\` | writes a binary you can ship |
| \`go install ./...\` | builds and copies binaries to \`GOPATH/bin\` |
| \`go test ./...\` | runs every test in every package |
| \`go mod tidy\` | adds missing modules, removes unused ones |

## What go run does

\`go run .\` compiles and runs in one step. The binary goes to a temp folder. The binary disappears after the run. Use \`go run\` while you edit code. Do not use \`go run\` to ship code.

For a single file, \`go run main.go\` works. For a project with more than one file, use the package form with a dot: \`go run .\`.

## What go build does

\`go build\` leaves a binary in the current folder. The binary is named after the module or folder. \`-o\` lets you choose the name. This file goes into the container or onto the release page.

You cross-compile with a flag. You do not install a new toolchain:

\`\`\`sh
GOOS=linux GOARCH=amd64 go build -o server-linux .
\`\`\`

This command runs from macOS or Windows. The output runs on Linux. No extra compiler is needed. The standard library is built for every supported target.

## What go install does

\`go install\` builds a binary and copies it into \`GOPATH/bin\`. Use it to install tools such as \`stringer\` and \`mockgen\`. Use it for any small command line tool written in Go. The target must be a \`main\` package. A \`main\` package builds an executable.

> **Why it matters:** Use \`go run\` for development and \`go build\` for release. Build the artifact once. Ship that exact file. This prevents many "works on my machine" problems.

Two more commands are useful early. \`go vet\` catches suspicious code that the compiler accepts. \`go fmt ./...\` rewrites every file in the module in the standard style.`,
    exercise: `Build a small command table and print it. Follow these steps:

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
      "Use a struct to hold the two strings. Use a slice to hold the three commands.",
      "Loop with `for _, c := range cmds` to get each struct by value.",
      "Print with `fmt.Printf(\"%-12s -> %s\\n\", c.Name, c.Purpose)`. The minus sign left-aligns the name.",
    ],
    keyTakeaway:
      "`go run` is for the edit loop, `go build` is for the artifact, and `go install` is for tools; the same compiler sits behind all three.",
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

The Go Playground runs Go code in a browser. You share a short link. Your teammate opens the link. The code compiles and runs in their browser. You do not send the whole repo.

| Limit | What happens |
| :--- | :--- |
| no network | \`net\` calls fail |
| no real files | only an in-memory filesystem |
| frozen clock | \`time.Now()\` returns Go's birthday |
| CPU and memory caps | long loops are killed |

## How the frozen clock works

The playground runs code in a sandbox. A sandbox is a closed environment with limited access. The sandbox must give the same answer for everyone. A real clock would break this. So \`time.Now()\` returns \`2009-11-10 23:00:00 UTC\`. This is the day Go was announced.

The output is reproducible. You get the same output each run. This helps when you share timing code. It confuses you when you forget the clock is frozen.

The version selector at the top of the page runs the same snippet on an older release. Use it when a user reports a bug on a version you do not have installed.

## What the sandbox blocks

The playground has no sockets. It has no files on disk. It has no useful environment variables. Code that reads a config file fails. Code that calls an API fails. The code can be correct and still fail.

Keep shared snippets small. Replace the network call with a fixed value. Show the bug in the remaining logic.

Playground code cannot import third-party modules. If your snippet needs a third-party module, copy the function you test into the page. Do not copy the import.

## How to check the version

Every playground page shows the Go version it used. When a snippet behaves differently from your laptop, compare the two versions first. Language changes are rare. Library changes are not rare.

Sharing a snippet also runs \`go vet\` before the code runs. A program with an obvious mistake fails with a message. It does not produce output in this case.

> **Gotcha:** A playground link is a snapshot of the code at share time. If you edit the code after sharing, the old link still shows the old code. Make a new link after you edit.

The playground is a good place to test a guess about the language. Change one thing. Run it. Read the output. This loop is faster than a full local build when the question is small.`,
    exercise: `Print the current UTC time in RFC3339 format, then a pass line. Follow these steps:

1. Take \`time.Now()\` and convert it to UTC.
2. Format it with \`time.RFC3339\` after \`Current UTC time: \`.
3. Print \`Playground test passed!\` on the second line.

In the playground, the clock is frozen at Go's birthday. On a real machine, the date will differ:

\`\`\`
Expected output:
Current UTC time: 2009-11-10T23:00:00Z
Playground test passed!
\`\`\``,
    hints: [
      "Use `time.Now()` for the current time. Call `.UTC()` to convert it to UTC.",
      "Call `.Format(time.RFC3339)` to turn a `time.Time` into the standard string.",
      "Use `fmt.Println(\"Current UTC time:\", now.Format(time.RFC3339))`.",
    ],
    keyTakeaway:
      "The playground runs in a sandbox with a frozen clock and no network, so use it for small reproducible programs and not for integration code.",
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

A Go program starts with a package clause and a \`main\` function. This program has five lines. Each line has a job. If you remove one line, the compiler tells you what is missing.

\`\`\`go
package main

import "fmt"

func main() {
	fmt.Println("Hello, Go!")
}
\`\`\`

## What package main does

Every file starts with a package clause. \`package main\` is special. It tells the linker to produce an executable. A file in any other package compiles to a library. Another program imports that library.

One folder can hold several files. All files in the folder declare the same package.

## What the main function is

The runtime looks for a function named \`main\`. This function takes no parameters. This function returns no values. The runtime calls \`main\` after it initializes package variables. To initialize means to set the first value.

\`\`\`go
func main() {
	// the program starts here
}
\`\`\`

If you rename \`main\` to \`Main\`, the build fails with "function main is undeclared in the main package". A capital letter does not make the function special. The runtime cannot find \`Main\`.

\`main\` cannot take arguments. \`main\` cannot return a value. To read command line input, read \`os.Args\` or use the \`flag\` package. To set the exit code, call \`os.Exit\`.

## How fmt.Println works

\`fmt.Println\` writes its arguments separated by spaces. It ends the line with a newline. \`fmt.Print\` does not add the newline. \`fmt.Printf\` takes a format string.

\`\`\`go
fmt.Println("Hello, Go!")        // Hello, Go!
fmt.Print("no newline")          // no newline
fmt.Printf("%s\\n", "formatted") // formatted
\`\`\`

\`Println\` puts a space between arguments. \`fmt.Println("Hello,", name)\` prints \`Hello, Ada\`. \`Printf\` does not add spaces. It prints exactly what the format string says.

> **Gotcha:** \`Println\` is capitalized because it is exported from the \`fmt\` package. \`fmt.println\` does not exist. The compiler reports this error. Capitalization is the visibility rule in Go. It is not a style choice.

This is the full skeleton of a program. The rest of this module adds to it.

The package name in the first line and the folder name do not have to match. Keep them the same. This avoids confusion when you import the package later. A file that imports \`fmt\` and never uses it will not build. The compiler rejects unused imports.`,
    exercise: `Print two lines. Follow these steps:

1. Keep \`package main\` and the \`fmt\` import.
2. Print \`Hello, Go!\` first.
3. Print \`Ready to build.\` on the next line, with the period.

\`\`\`
Expected output:
Hello, Go!
Ready to build.
\`\`\``,
    hints: [
      "Use two `fmt.Println` calls. Print one line per call.",
      "The period is part of the string: `\"Ready to build.\"`.",
      "Add `fmt.Println(\"Ready to build.\")` under the first call.",
    ],
    keyTakeaway:
      "Every executable starts with `package main` and a `func main()` that takes nothing and returns nothing; the runtime calls it for you.",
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

A Go file has three zones in order. The zones are the package clause, the imports, and then declarations. Go inserts a semicolon at the end of a line in many cases. This is why an opening brace on its own line fails.

| Zone | Example | Rule |
| :--- | :--- | :--- |
| package clause | \`package main\` | first non-comment line |
| imports | \`import "fmt"\` | before other declarations |
| declarations | \`const\`, \`var\`, \`type\`, \`func\` | any order after imports |

## What the three zones are

The package clause comes first. Imports come second. Constants, types, package variables, and functions come after imports.

The compiler enforces the first two zones. After imports, declarations can be in any order. Go does not care if a function is defined above its caller or below its caller. The caller is the function that calls another function.

## How semicolons work

The lexer adds a semicolon at the end of a line when the line ends in an identifier, a literal, or a closing bracket. A literal is a value written in the code, such as \`42\` or \`"hello"\`. The lexer is the part of the compiler that reads the text. This is why one brace placement fails:

\`\`\`go
func main()
{ // syntax error: unexpected { at end of statement
}
\`\`\`

The lexer turns \`func main()\` into \`func main();\`. A semicolon cannot sit between a function signature and its body. Put the brace on the same line:

\`\`\`go
func main() {
}
\`\`\`

The same rule applies to \`if\`, \`for\`, \`switch\`, and struct literals. A struct literal creates a struct value.

## How to order declarations

Put items in a clear order. One clear order is package, imports, constants, types, then functions. Put functions in the order a reader needs them.

Group related declarations. Put the exported API near the top. Put helper functions below it. Go does not force this order. Reviewers notice the order.

Use blank lines between sections. Use one blank line after the package clause. Use one blank line after the import block. Use one blank line between functions. \`gofmt\` keeps these gaps. The file is easier to scan.

A comment above a declaration stays attached to it. A comment separated by a blank line is a free-standing note. \`go doc\` will not treat a free-standing note as documentation.

> **Why it matters:** The brace rule is the first Go syntax error most people hit. When you know Go inserts semicolons at line ends, the error message makes sense. You stop making this mistake.

A package-level constant is a simple way to share a value. You do not pass the value through five function calls.`,
    exercise: `Print one banner line. Follow these steps:

1. Declare \`appName\` as a package-level constant set to \`LevelUpGo\`.
2. Write \`banner(title string) string\`. It returns \`[LevelUpGo] \` followed by the title.
3. Call it from \`main\` with \`Program Structure\` and print the result.

\`\`\`
Expected output:
[LevelUpGo] Program Structure
\`\`\``,
    hints: [
      "Declare a package-level `const` outside `main`, above the functions that use it.",
      "Join strings with `+`. Add the brackets and the space.",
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

A package is a folder of Go files. Use an import to use the package. The standard library has \`math.Sqrt\` and \`math.Pi\`. You do not write these values. You do not install anything for them. One import line gives you both:

\`\`\`go
import "math"

fmt.Println(math.Sqrt(16)) // 4
fmt.Println(math.Pi)       // 3.141592653589793
\`\`\`

## What a package is

Every folder is one package. Every \`.go\` file in that folder declares the same package name. Go has no file-level namespace. A namespace is a named area for names. All files in the folder share one namespace.

The import path is the location of the package. Examples are \`math\`, \`net/http\`, and \`encoding/json\`. The package name is what you type in code. The package name is usually the last part of the path.

\`package main\` is the one package name with a special meaning. Any other package name builds a library. A repo can hold many packages. Each binary needs exactly one \`main\` package.

## How capitalization controls use

An identifier that starts with an uppercase letter is exported. Exported means other packages can use the name. A lowercase name stays inside the package.

\`\`\`go
math.Pi   // exported
math.pi   // does not exist outside the package
\`\`\`

This is the whole visibility system. Visibility means who can use a name. Go has no \`public\` keyword. Go has no export list to maintain.

The rule covers types, functions, constants, and struct fields. You cannot set a lowercase field from another package. This is true even with a struct literal. This rule keeps internal state private. Private means only the same package can use the name.

## When the import path and package name differ

Most of the time, the last path element is the package name. This is not always true. \`math/rand\` declares \`package rand\`. \`gopkg.in/yaml.v3\` declares \`package yaml\`. Your editor and \`go doc\` tell you which name to type.

If two imports share a name, alias one import:

\`\`\`go
import (
	crand "crypto/rand"
	mrand "math/rand"
)
\`\`\`

An alias gives a package a new name in this file only. \`crand\` and \`mrand\` are the aliases in the example above.

\`go doc math\` prints the package summary in the terminal. \`go doc math.Sqrt\` prints one function. This is faster than a browser when you need only a signature.

The standard library uses short names. The import path gives the context. \`http.Server\` reads better than \`nethttp.HTTPServer\`. The package name is part of the API.

> **Gotcha:** \`math.Sqrt\` takes and returns \`float64\`. Passing an \`int\` is a compile error. Assigning the result to an \`int\` is also a compile error. Convert the value first. Later lessons show conversion.

Use short, lowercase, single-word package names. Examples are \`http\`, \`json\`, and \`ledger\`. Avoid names such as \`utils\` and \`common\`. These names say nothing about what is inside. The name must say what the package contains.`,
    exercise: `Print pi and a square root with fixed formatting. Follow these steps:

1. Import \`math\` next to \`fmt\`.
2. Print pi with two decimal places after \`Pi: \`.
3. Print the square root of 16 with no decimal places after \`Sqrt(16): \`.

\`\`\`
Expected output:
Pi: 3.14
Sqrt(16): 4
\`\`\``,
    hints: [
      "Use `math.Pi` and `math.Sqrt(16)`. Both names start with a capital letter, so both are exported.",
      "Use `%.2f` for two decimals. Use `%.0f` for a whole number with no decimal point.",
      "Use `fmt.Printf(\"Pi: %.2f\\n\", math.Pi)` and `fmt.Printf(\"Sqrt(16): %.0f\\n\", math.Sqrt(16))`.",
    ],
    keyTakeaway:
      "A package is a folder, and the first letter of a name decides whether other packages can use it; capitalization is the whole visibility system.",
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

An import brings a package into a file. Go requires you to use every import. If you delete the only use of an import, the build fails. Go treats an unused import as an error. It is not a warning.

| Form | Example | When to use it |
| :--- | :--- | :--- |
| grouped | \`import ("fmt"; "strings")\` | more than one import |
| aliased | \`import str "strings"\` | a name collision or a shorter name |
| blank | \`import _ "image/png"\` | run \`init\` for its side effect |
| dot | \`import . "fmt"\` | almost never |

## What happens with unused imports

The compiler refuses to build a file with an unused import. Your dependency list then matches reality. Nobody scrolls past ten imports to find the two imports that matter.

\`goimports\` fixes unused imports for you. It adds missing imports. It removes unused imports. It runs each time you save.

The same rule applies to unused local variables. Dead code is hard to spot in review. The compiler makes dead code impossible to ignore. Dead code is code that never runs or is never used.

## When to use an alias

Use an alias for a name collision. \`crypto/rand\` and \`math/rand\` both have the package name \`rand\`. Alias one import. The file then reads clearly.

Use an alias for a long or awkward name. An alias is local to the file. It does not affect other files.

An alias is not exported. An alias does not travel with the package. It only changes the name you type in this one file.

\`\`\`go
import (
	"fmt"
	str "strings"
)

fmt.Println(str.ToUpper("go"))
\`\`\`

## What blank imports do

\`import _ "github.com/lib/pq"\` imports a package for its side effects only. A side effect is a change outside the value returned. You cannot refer to this package by name. Its \`init\` function still runs. \`init\` is a function Go runs before \`main\`. Database drivers register themselves this way. To register means to add an entry to a list.

A blank import with no registration is dead weight. Keep blank imports rare. Write a comment that states why each blank import exists.

Group imports with a blank line between groups. Put the standard library in one group. Put third-party packages in a second group. \`gofmt\` keeps the groups separate. A reviewer can see what comes from outside at a glance.

> **Gotcha:** Dot imports put every exported name into your file scope. \`Println\` works without the \`fmt.\` prefix. A reader cannot tell where \`Println\` came from. Avoid dot imports in code other people maintain.`,
    exercise: `Convert a message to uppercase through an aliased import. Follow these steps:

1. Import \`strings\` with the alias \`str\`.
2. Convert \`grouped and aliased imports\` to uppercase.
3. Print the result on one line.

\`\`\`
Expected output:
GROUPED AND ALIASED IMPORTS
\`\`\``,
    hints: [
      "Use an alias to give a package a different name in this file.",
      "Put the alias before the import path: `str \"strings\"`.",
      "Use `msg := str.ToUpper(\"grouped and aliased imports\")`.",
    ],
    keyTakeaway:
      "An unused import is a compile error in Go; this rule keeps the dependency list correct and the build fast.",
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

A comment is text for the reader. The compiler ignores comments. A comment above a function can state why a choice exists. One example is why a retry limit is three. A comment inside a loop often repeats what the code already says.

\`\`\`go
// Greet returns a friendly greeting for the given learner name.
func Greet(name string) string {
	return "Hello, " + name + "!"
}
\`\`\`

## What doc comments are

A comment directly above an exported declaration is a doc comment. \`go doc\` and \`pkg.go.dev\` read this comment. They show it as the documentation.

Start the comment with the symbol name:

\`\`\`go
// CalculateTax returns the regional tax for amount in cents.
func CalculateTax(amount int64) int64
\`\`\`

This pattern reads as a sentence. It sorts correctly in the docs. \`"This function..."\` is legal. It breaks the pattern Go developers expect.

A doc comment can span several lines. The first line should stand alone as a summary. \`go doc\` shows this line in a list. Put details below the first line.

## When to write a comment

Write a comment for the reason behind code. Do not comment simple code. \`i++\` needs no comment.

Write a comment for a workaround for a bug in an old library. Write a comment for a non-obvious ordering constraint. Write a comment for any choice the code does not show.

Use this test. Write the comment. Ask if the comment would still be true after a rewrite of the line. If the answer is yes, the comment is probably worth keeping.

TODO comments work when they name an owner or an issue. Example: \`// TODO(ana): drop this after the v2 migration\`. A bare TODO with no name stays forever. TODO means a task to do later.

## When to use block comments

\`/* ... */\` is a block comment. Use it to disable a block while you debug code. Use it for a license header at the top of a generated file. For other cases, use \`//\`. \`gofmt\` keeps \`//\` comments tidy.

Generated files usually carry a header that says so. Do not edit generated files by hand. The next generation run erases your change.

> **Why it matters:** The doc comment is the API documentation. If it is missing, \`go doc\` shows a blank entry. If it starts with the wrong word, \`go doc\` shows an awkward entry. Write the doc comment as part of shipping the function.

The compiler strips comments. Comments cost nothing at run time.`,
    exercise: `Keep the doc comment and finish the greeting. Follow these steps:

1. Leave the doc comment above \`Greet\` in place. It starts with \`// Greet\`.
2. Return \`Hello, \` followed by the name and \`!\`.
3. Print the result of \`Greet("Gopher")\`.

\`\`\`
Expected output:
Hello, Gopher!
\`\`\``,
    hints: [
      "Put a doc comment directly above the function. Do not put a blank line between the comment and the function.",
      "Build the string with `+`: the opening text, the name, then the closing mark.",
      "Use `return \"Hello, \" + name + \"!\"`.",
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

A variable stores a value. Use \`var\` to declare a variable. You can declare a port number for the whole program. You can declare a counter that starts at zero. Go rejects a local variable that you never use.

| Form | Example | Scope |
| :--- | :--- | :--- |
| explicit type, zero value | \`var port int\` | package or function |
| explicit type, value | \`var port int = 8080\` | package or function |
| grouped block | \`var (host = "localhost")\` | package or function |
| short form | \`port := 8080\` | function only |

## How var works

\`var\` is legal at package level. \`var\` is legal inside functions. \`var\` is the only form allowed outside a function. If you skip the initializer, the variable gets its zero value. The zero value is the default empty value for the type. This is useful for a counter or a buffer.

\`\`\`go
var serviceName string = "auth-api"

func main() {
	var port int = 8080
	var healthy bool = true
	fmt.Println(serviceName, port, healthy)
}
\`\`\`

You can omit the explicit type when you provide a value. \`var port = 8080\` infers \`int\`. To infer means the compiler picks the type from the value. Write the type when the type matters. Examples are \`int64\` and \`float64\`.

## Package variables and local variables

A package-level variable lives for the whole run of the program. Every function in the package shares it. A local variable is created when the function runs. It is gone when the function returns.

Prefer local variables. Shared mutable state causes many bugs. Mutable means the value can change. One common bug report is "it worked yesterday".

## What happens with unused local variables

\`\`\`go
func main() {
	port := 8080 // declared and not used: compile error
}
\`\`\`

The compiler rejects a local variable that is never read. The compiler does not apply this rule to package-level variables. Another file in the package might use a package-level variable.

> **Gotcha:** \`var port int\` gives you \`0\`. It does not give an error. It does not give a random value. \`0\` is a valid port in some contexts. Do not use "is it zero?" to test "was it set?" unless zero is impossible.`,
    exercise: `Print a health line for a service. Use \`var\` declarations. Follow these steps:

1. Declare \`serviceName\` at package level as a string set to \`auth-api\`.
2. Inside \`main\`, declare \`port\` as an \`int\` set to \`8080\`, and \`healthy\` as a \`bool\` set to \`true\`.
3. Print all three values on one line.

\`\`\`
Expected output:
auth-api listening on :8080 (healthy=true)
\`\`\``,
    hints: [
      "Put a package-level `var` above `func main`, outside any function.",
      "Use `fmt.Printf` with `%s`, `%d`, and `%v` for the three values.",
      "Use `fmt.Printf(\"%s listening on :%d (healthy=%v)\\n\", serviceName, port, healthy)`.",
    ],
    keyTakeaway:
      "`var` works at package level, gives you a defined zero value, and lets you name the type; a local `var` must be used or the build fails.",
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

A constant is a value the program cannot change. Use \`const\` for a fixed value. Examples are a tax rate, an app version, and a retry count. Nothing may change these values. The compiler knows this.

\`\`\`go
const AppVersion = "1.4.0"

const (
	RoleGuest = iota
	RoleMember
	RoleAdmin
)
\`\`\`

## How constants work

The value must be known while the program compiles. A string is fine. A number is fine. A bool is fine. A function call is not fine.

\`\`\`go
const timeout = time.Second * 5 // fine, a constant expression
const now = time.Now()          // compile error
\`\`\`

\`time.Second\` is a typed constant. Typed means the constant has a type in the declaration. The multiplication works at compile time. \`time.Now()\` has a value only when the program runs.

You can group constants with a shared type. The expression can use other constants. The standard library defines limits such as \`math.MaxInt64\` this way. This avoids a magic number. A magic number is a number in code with no name.

## How iota works

Inside a \`const\` block, \`iota\` starts at \`0\`. It goes up by one per line. It repeats the previous expression. This is why the following lines are blank:

\`\`\`go
const (
	StatusPending = iota // 0
	StatusActive         // 1
	StatusClosed         // 2
)
\`\`\`

Use \`iota\` for enums and bit flags. An enum is a set of named values. A bit flag is a value that marks options with bits. If numbers go into a database, write the numbers explicitly anyway. Reordering the block must not change the meaning of old rows in silence. A row is one record in a database table.

When several constants share an expression, only the first line spells it out. Go repeats the expression for every blank line. Go advances \`iota\` for each new line.

## What untyped constants are

\`const Pi = 3.141592653589793\` has no type until you use it. An untyped constant has no type in the declaration. It fits a \`float32\` or a \`float64\` with no conversion. It keeps more precision than either type during a calculation. Precision is how many decimal digits a value keeps.

A typed constant behaves like a typed variable. Example: \`const Pi float64 = 3.14\`.

Untyped constants explain one case. \`const answer = 42\` can meet an \`int64\` with no conversion. The constant takes the type it needs at the point of use.

A constant cannot be the target of a pointer. You cannot take its address. The value may never exist in memory. A pointer is a value that holds an address.

> **Gotcha:** \`iota\` depends on line position. It does not depend on names. Inserting a line in the middle renumbers everything below it. If these numbers leave the program, spell them out in full.`,
    exercise: `Print a version and three role values from \`iota\`. Follow these steps:

1. Declare \`AppVersion\` as \`1.4.0\`.
2. Declare \`RoleGuest\`, \`RoleMember\`, and \`RoleAdmin\` in one \`const\` block. Start with \`iota\` on the first line.
3. Print the version and all three role values.

\`\`\`
Expected output:
Version: 1.4.0
Roles: guest=0 member=1 admin=2
\`\`\``,
    hints: [
      "Use `iota` in a `const` block. It starts at 0 on the first line and goes up by one per line.",
      "Write `= iota` on the first line only. The lines below repeat the expression with the next value.",
      "`RoleGuest = iota` gives 0. `RoleMember` gives 1. `RoleAdmin` gives 2.",
    ],
    keyTakeaway:
      "`const` fixes a value at compile time, and `iota` numbers a block in order; use explicit numbers when those values leave the program.",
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

Every Go variable starts with a defined zero value. The zero value depends on the type. In C, a local variable can hold old memory bytes. In Go, a variable holds a defined value each time. You can read the variable before you assign a value. You know what value you will get.

| Type | Zero value |
| :--- | :--- |
| \`int\`, \`int64\`, \`float64\` | \`0\` |
| \`bool\` | \`false\` |
| \`string\` | \`""\` |
| pointer, slice, map, channel, func | \`nil\` |
| struct | each field at its own zero value |

\`nil\` means no value. A pointer holds an address. A slice holds a list of values. A map holds key and value pairs. A channel passes values between goroutines. A func value holds a function.

## What zero values are

\`\`\`go
var count int
var price float64
var active bool
var label string
\`\`\`

After these four lines, \`count\` is \`0\`. \`price\` is \`0\`. \`active\` is \`false\`. \`label\` is the empty string. There is no garbage. There are no random bytes.

The same rule applies to struct fields and array elements. A new \`[]int\` with length 3 holds three zeros.

The same rule covers function parameters and named return values. A \`string\` return value that you never assign is \`""\`. A missing return value can hide in a long function for this reason.

## How zero values work in code

The standard library is designed for zero values. \`bytes.Buffer\` works as soon as you declare it. A \`sync.Mutex\` is unlocked and ready. You need no constructor for either one. A constructor is a function that creates a value. A mutex is a lock for one goroutine at a time.

\`\`\`go
var buf bytes.Buffer
buf.WriteString("hello") // works, no init call
\`\`\`

This is why Go code often has \`var wg sync.WaitGroup\` at the top of a function with no setup line. A WaitGroup waits for goroutines to finish.

\`new(T)\` allocates a zeroed \`T\` and returns a pointer to it. \`&T{}\` does the same work. \`&T{}\` also lets you set fields on the same line.

## What nil means

A nil slice has length zero. You can append to a nil slice. You can read a nil map. Writing to a nil map causes a panic. A panic stops the program with an error message. A nil pointer causes a panic when you dereference it. To dereference means to follow the pointer to its value.

The zero value tells you the state. It does not protect you from wrong use of the value.

> **Why it matters:** You never debug uninitialized memory in Go. If a value looks wrong, it is a zero value you forgot to set, or a bug in the code that sets it. This removes a whole category of C-style problems.`,
    exercise: `Print four zero values. Follow these steps:

1. Declare \`count\` as \`int\`, \`price\` as \`float64\`, \`active\` as \`bool\`, and \`label\` as \`string\`, with no initial values.
2. Print them on one line with the labels \`count=\`, \`price=\`, \`active=\`, and \`label=\`.
3. Print the empty string with \`%q\` so the quotes are visible.

\`\`\`
Expected output:
count=0 price=0.0 active=false label=""
\`\`\``,
    hints: [
      "Declare with `var name type` and no `=`. This gives you the zero value.",
      "Use `%d` for the int. Use `%.1f` for the float. Use `%v` for the bool. Use `%q` for the string.",
      "Use `fmt.Printf(\"count=%d price=%.1f active=%v label=%q\\n\", count, price, active, label)`.",
    ],
    keyTakeaway:
      "Every Go variable starts at a defined zero value (`0`, `false`, `\"\"`, or `nil` depending on the type), and the standard library makes those values usable.",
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

A data type states what values a variable can hold. It also states how much space one value uses. An ID from another system can be 64 bits wide. On your laptop, \`int\` is 64 bits. In a 32-bit build, \`int\` is 32 bits. If a value must fit, state the width in the type.

| Type | Size | Use it for |
| :--- | :--- | :--- |
| \`bool\` | 1 byte | yes or no |
| \`int\` | 32 or 64 bits | local counters and indexes |
| \`int8\`, \`int16\`, \`int32\`, \`int64\` | fixed | wire formats, IDs, timestamps |
| \`uint8\` / \`byte\` | 8 bits | raw bytes, \`0\` to \`255\` |
| \`int32\` / \`rune\` | 32 bits | one Unicode code point |
| \`float64\` | 64 bits | measurements, not money |
| \`string\` | variable | UTF-8 text |

A byte is 8 bits. A bit is one binary digit. A wire format is the format used to send data. A code point is one character number in Unicode. UTF-8 is a text encoding that stores each character in one or more bytes.

## How int works

\`int\` is the width the platform prefers. On a 64-bit machine, \`int\` is 64 bits. On a 32-bit build, \`int\` is 32 bits. A value that fits on one platform can overflow on another platform. To overflow means the value is too large for the type.

Use \`int\` for loop counters and indexes. Use \`int64\` for a value that crosses a file, a database, or a network. A value crosses a boundary when it leaves your program or enters your program.

\`uint\` follows the same width rule. \`uint\` cannot hold a negative number. Use \`uint\` for counts and byte offsets. Do not use \`uint\` for differences. \`0 - 1\` wraps to a huge value. To wrap means the result goes past the limit and starts again at the other end.

## What byte and rune mean

\`byte\` is another name for \`uint8\`. \`rune\` is another name for \`int32\`. These names are aliases. An alias is a second name for the same type. The alias states what the value means. A byte is raw data. A rune is a character.

\`\`\`go
var b byte = 255
var r rune = 'G'

fmt.Printf("%d %c\\n", b, r) // 255 G
\`\`\`

\`%c\` prints the rune as a character. \`%d\` prints the number behind the rune.

A \`string\` is a read-only slice of bytes. It is not a slice of runes. \`len("héllo")\` counts bytes. It does not count characters.

## Money and floats

\`float64\` cannot represent \`0.1\` exactly. A float is a number with a decimal part. Add a few prices. The total can be off by a cent. Store money as integer cents in an \`int64\`. Format the cents for display later.

> **Rule of thumb:** If a value comes from another system, name its width. A silent change from \`int64\` to \`int\` on a 32-bit build is a bug that shows up only in production. Production is the live system users use.`,
    exercise: `Print four typed values on one line. Follow these steps:

1. Declare a \`byte\` set to \`255\`.
2. Declare a \`rune\` set to \`'G'\`, with single quotes.
3. Declare an \`int64\` set to \`1999\` and a \`float64\` set to \`0.75\`.
4. Print all four values on one line.

\`\`\`
Expected output:
byte=255 rune=G cents=1999 ratio=0.75
\`\`\``,
    hints: [
      "Use `byte` for `uint8` and `rune` for `int32`.",
      "Write a rune literal with single quotes: `'G'`. Do not use double quotes.",
      "Use `fmt.Printf(\"byte=%d rune=%c cents=%d ratio=%.2f\\n\", b, r, cents, ratio)`.",
    ],
    keyTakeaway:
      "Pick the type width when a value crosses a file, a database, or a network; use `int` for local counters, and never store money in a float.",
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

Type inference means the compiler picks the type from the value you give. You write \`x := 42\`. You do not name a type. The compiler still knows the type is \`int\`. It will not let you store a string there later. Inference saves typing. It does not reduce safety.

| Literal | Inferred type |
| :--- | :--- |
| \`42\` | \`int\` |
| \`3.14\` | \`float64\` |
| \`"hello"\` | \`string\` |
| \`true\` | \`bool\` |
| \`'A'\` | \`rune\` (\`int32\`) |

A literal is a value written in the code. To infer means the compiler picks the type from the value.

## How the compiler picks a type

\`\`\`go
n := 42
pi := 3.14
lang := "Go"
ok := true
\`\`\`

These four lines produce \`int\`, \`float64\`, \`string\`, and \`bool\`. The type is fixed at compile time. It never changes.

If you need a specific width, state it: \`var id int64 = 42\`. Inference gives you \`int\`. \`int\` may be 32 bits on another platform.

An integer literal defaults to \`int\`. A floating literal defaults to \`float64\`. A rune literal defaults to \`rune\`. \`rune\` is an alias for \`int32\`.

## What inference is not

Inference is not dynamic typing. Dynamic typing means one name can hold different types at different times. Go uses static typing. Static typing means one variable has one type for its whole life.

After \`n := 42\`, the next line is a compile error:

\`\`\`go
n = "forty-two" // cannot use string as int
\`\`\`

The variable \`n\` has one type for its whole life. Python and JavaScript allow one name to hold a different type on the next line. Go does not allow this.

Functions follow the same rule. A function that returns \`int\` cannot return a string on the next call. The compiler checks every call site. A call site is a place in code that calls a function.

## How to print a type

Use \`%T\` when you do not know the type the compiler picked.

\`\`\`go
fmt.Printf("%T\\n", 3.14) // float64
\`\`\`

Use \`%T\` to check a value from a standard library function. For an interface value, \`%T\` prints the concrete type stored inside. An \`error\` value can hold a custom type. \`%T\` prints that custom type.

> **Gotcha:** \`3\` and \`3.0\` are different types. \`n := 3\` gives an \`int\`. \`x := 3.0\` gives a \`float64\`. \`n + x\` does not compile. Convert one side first.

\`var x = 42\` is the explicit form of \`x := 42\`. It infers the same type. If width matters, declare the type and do not use inference.`,
    exercise: `Print four inferred types. Follow these steps:

1. Declare \`n\` as \`42\`, \`pi\` as \`3.14\`, \`lang\` as \`"Go"\`, and \`ok\` as \`true\` with \`:=\`.
2. Print all four types with \`%T\`.
3. Keep this order: number, float, string, bool.

\`\`\`
Expected output:
int float64 string bool
\`\`\``,
    hints: [
      "Use `:=` to declare the variable and infer the type in one step.",
      "Use `%T` to print the type of a value. Give `fmt.Printf` one verb per value.",
      "Use `fmt.Printf(\"%T %T %T %T\\n\", n, pi, lang, ok)`.",
    ],
    keyTakeaway:
      "Type inference picks a static type from the literal and the variable keeps that type, so `:=` saves typing without giving up compile-time checks.",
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

Type conversion changes a value from one type to another. Go requires you to write the conversion. You have an \`int\` count and a \`float64\` price. \`count * price\` does not compile. Go needs one type for the result. You state that type with a conversion.

\`\`\`go
var items int = 7
var unitPrice float64 = 4.50

total := float64(items) * unitPrice // explicit conversion
\`\`\`

A conversion writes the new type, then the value in parentheses: \`float64(items)\`. This looks like a function call. It is a conversion, not a function. Go has no cast syntax. A cast is another word for a conversion in some languages.

## When you must convert numbers

\`\`\`go
var a int = 10
var b float64 = 2.5
sum := a + b // error: mismatched types
\`\`\`

Go has no implicit numeric conversion. Implicit means automatic, with no code you write. Go does not convert between \`int\` and \`int64\` for you. Each narrowing conversion is visible in the code. To narrow means to change to a smaller type. Reviewers can see each narrowing conversion. Bugs used to hide in these conversions.

Untyped constants are the exception. An untyped constant has no type until you use it. A literal such as \`2.5\` adapts to the type around it. \`total := 10 * 2.5\` works with no conversion.

## How conversion handles decimals

\`\`\`go
fmt.Println(int(3.9))  // 3
fmt.Println(int(-3.9)) // -3
\`\`\`

The decimal part is dropped. The result moves toward zero. \`int(3.9)\` gives \`3\`. \`int(-3.9)\` gives \`-3\`. If you need rounding, call \`math.Round\` before the conversion. To round means to go to the nearest whole number.

Round before you convert a money value. \`int(math.Round(3.5))\` gives 4. \`int(3.5)\` gives 3. The difference changes the total on a receipt.

Widening is safe for integers up to the target width. To widen means to change to a larger type. Narrowing can wrap. A large \`int\` cast to \`int8\` keeps only the low eight bits. To wrap means the value goes past the limit and starts again.

## How string conversion works

\`string(65)\` gives \`"A"\`. It does not give \`"65"\`. To get decimal text from a number, use \`strconv.Itoa(65)\`. To parse text back to a number, use \`strconv.Atoi\`. To parse means to read text and make a number from it.

\`strconv.Atoi\` returns two values: the number and an error. Check the error before you use the number. Bad input becomes zero if you skip the check.

\`\`\`go
fmt.Println(string(rune(65))) // A
fmt.Println(strconv.Itoa(65)) // 65
\`\`\`

Converting between \`string\` and \`[]byte\` copies the data. This is fine for small values. Measure the cost for large values.

A type alias converts for free. Example: \`type ID = int64\`. A defined type still needs a conversion. Example: \`type ID int64\`. An alias is a second name for the same type. A defined type is a new type with the same base type.

> **Gotcha:** A conversion can lose data with no error. \`int64\` to \`int32\` trims the value. \`float64\` to \`int\` trims the value. \`int\` to \`byte\` trims the value. Check the range yourself when the value came from outside your program. The range is the smallest and largest value the type can hold.`,
    exercise: `Print a cart total and its whole-dollar part. Follow these steps:

1. Convert \`items\` to \`float64\` before you multiply by \`unitPrice\`.
2. Store the result in \`total\`.
3. Convert \`total\` to \`int\` and store it in \`truncated\`.
4. Print both values on one line.

\`\`\`
Expected output:
Total: 31.50, Whole: 31
\`\`\``,
    hints: [
      "Both sides of `*` must have the same type. Change one side with a conversion.",
      "Convert with `float64(items)` for the math. Convert back with `int(total)`.",
      "Write `total := float64(items) * unitPrice` and `truncated := int(total)`.",
    ],
    keyTakeaway:
      "Go never converts numbers for you; write the conversion, and remember that converting a float to an int truncates instead of rounding.",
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

Parallel assignment sets several variables in one statement. You can swap two values in one line. Most languages need a temporary variable and three lines for a swap. Go needs one line:

\`\`\`go
a, b := 1, 2
a, b = b, a
fmt.Println(a, b) // 2 1
\`\`\`

## How to declare several variables

\`var width, height int = 1920, 1080\` declares two variables with one type. The short form works the same way.

A grouped \`var\` block is the package-level form. It keeps related values together. You can document the values as a set.

\`\`\`go
x, y := 10, 20
name, age := "ana", 31
\`\`\`

The counts on both sides must match. \`a, b := 1\` is a compile error.

## How to swap values

Go reads the whole right side before it assigns anything. \`a, b = b, a\` reads both old values first. It then writes them back in the new order.

This detail explains one more case:

\`\`\`go
x, y = y, x+y
\`\`\`

Both expressions use the old values of \`x\` and \`y\`. They do not use the new values being written.

Functions that return several values use the same syntax on the left: \`n, err := f()\`. The values arrive in the order the function declares them.

## What the blank identifier _ is

\`_\` is a valid name. It discards the value assigned to it. Use it to ignore one of several return values.

\`\`\`go
value, _ := strconv.Atoi("42") // ignore the error, on purpose
\`\`\`

Do this only when you are sure the error cannot matter. Ignoring an error is a decision. Write a comment that states the decision.

\`_\` can appear more than once in one assignment. \`_, _ = a, b\` discards both values. This is occasionally useful to satisfy the unused variable rule.

Parallel assignment is not atomic. Atomic means one indivisible step. Another goroutine can still see a half-updated pair. A goroutine is a task the Go runtime manages.

You can mix new and existing names only with \`:=\`. You cannot mix them with \`var\`. The short variable declaration lesson states the exact rule.

> **Why it matters:** Functions that return several values are common in Go. Parallel assignment is how you receive these values. \`n, err := f()\` uses the same feature as the swap \`a, b = b, a\`.`,
    exercise: `Swap two labels in one statement and print the result. Follow these steps:

1. Declare \`a\` as \`first\` and \`b\` as \`second\` with \`:=\`.
2. Swap them with a single assignment.
3. Print both values as \`a=second b=first\`.

\`\`\`
Expected output:
a=second b=first
\`\`\``,
    hints: [
      "Go reads the whole right side before it assigns anything. You need no temporary variable.",
      "Put both names on both sides of `=`: `a, b = b, a`.",
      "Use `=` for the swap. Do not use `:=`, because both names already exist.",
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

\`:=\` declares a variable and assigns a value in one step. It works only inside a function.

| Rule | Detail |
| :--- | :--- |
| only inside functions | \`x := 1\` at package level is a syntax error |
| at least one new name | \`port, protocol := 8443, "https"\` is fine when \`port\` exists |
| same block | the new name must be new in the current block |
| type comes from the value | \`x := 42\` gives an \`int\` |

A block is a group of statements between braces. A syntax error is an error in the form of the code.

## What := does

\`\`\`go
count := 3 // declaration plus assignment
count = 4  // plain assignment
\`\`\`

You cannot use \`:=\` to change a value on its own. If every name on the left already exists in the same block, the compiler reports "no new variables on left side of :=". The type comes from the value. \`port := 3000\` is an \`int\`. If you need \`int64\`, declare it with \`var\`.

## When one new name is enough

\`\`\`go
value, err := os.ReadFile("config.json")
if err != nil {
	return err
}

value, err = os.ReadFile("other.json") // both exist now, use =
\`\`\`

If at least one name on the left is new, \`:=\` is allowed. Existing names on the left are assigned new values. This is why \`port, protocol := 8443, "https"\` works when \`port\` already exists. \`protocol\` is the new name.

The same rule explains a second case. \`value, err :=\` works on the first call. It fails on the second call. By the second call, both names exist in that block.

## What shadowing is

Shadowing means a new variable hides an outer variable with the same name. A short declaration inside a nested block creates a new variable. The outer variable does not change. A nested block is a block inside another block.

\`\`\`go
err := doFirst()
if true {
	err := doSecond() // new err, scoped to the if block
	_ = err
}
fmt.Println(err) // still the first error
\`\`\`

This bug is common with \`err\` inside an \`if\` block. Run \`go vet\` or a linter. They catch most of these cases. A linter is a tool that reports likely mistakes.

> **Gotcha:** \`:=\` inside an \`if\` or \`for\` block creates a new variable. It does not assign to the outer variable. If you mean to update the outer value, use \`=\`.`,
    exercise: `Build a URL with one \`:=\` line that replaces a port and adds a protocol. Follow these steps:

1. Declare \`host\` as \`localhost\` and \`port\` as \`3000\`.
2. On one line, set \`port\` to \`8443\` and declare \`protocol\` as \`https\` with \`:=\`.
3. Print the URL.

\`\`\`
Expected output:
https://localhost:8443
\`\`\``,
    hints: [
      "Use `:=` when at least one name on the left is new. `protocol` is new.",
      "A short declaration can assign an existing name and declare a new name in the same statement.",
      "Write the line `port, protocol := 8443, \"https\"`.",
    ],
    keyTakeaway:
      "`:=` needs at least one new variable on the left; if every name already exists in that block, use `=` instead.",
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

Go names use MixedCaps. MixedCaps means each word starts with a capital letter and the rest stay lowercase. Names stay short. Acronyms stay in one case. An acronym is a short form made from initials, such as URL.

| Convention | Good | Avoid |
| :--- | :--- | :--- |
| MixedCaps | \`userID\`, \`httpServer\` | \`user_id\`, \`Http_Server\` |
| acronyms in one case | \`URL\`, \`ID\`, \`HTTP\`, \`JSON\` | \`Url\`, \`Id\`, \`Http\` |
| short locals | \`i\`, \`r\`, \`ctx\`, \`req\`, \`w\` | \`indexCounter\`, \`httpRequestObject\` |
| interfaces | \`Reader\`, \`Closer\` | \`IReader\`, \`ReaderInterface\` |

A convention is a shared practice. A local variable lives in one function. An interface is a type that states methods a value must have.

## How to use MixedCaps

\`userID\` is correct. \`user_id\` is not idiomatic Go. Idiomatic means in the normal style for Go. A linter will flag \`user_id\`. The length of a name should match the size of its scope. Scope is the area where a name can be used. Use \`i\` in a loop. Use \`customerAccount\` for a package-level value.

Package names are short, lowercase, and one word. \`billing\` is a good package name. \`billingService\` repeats the folder name. It reads badly at the call site. A call site is a place in code that uses a name.

## How long a name should be

A name that lives for three lines can be short. A name that lives for the whole package must be clear.

\`ctx\`, \`req\`, and \`w\` are conventional in HTTP handlers. A handler is a function that handles a web request. These names are short. Every Go developer knows what they mean.

Receiver names are one or two letters. Use the same letter for every method of a type. \`func (u *User) Name()\` reads better than \`func (user *User) Name()\` across a long method set. A receiver is the value a method acts on. Unexported receiver names stay lowercase.

## What the first letter controls

\`UserID\` is exported. \`userID\` is private to the package. The case is not a style choice. It decides who can use the name.

Changing an exported name is a breaking change for every importer. A breaking change stops old code from working. Pick the name once. Be careful.

Initialisms are the exception to normal capitalization. An initialism is an acronym used as a word. \`ID\` and \`URL\` stay uppercase in the middle of a name. This is how they are written in prose. Prose is normal written text.

Test functions follow a fixed pattern: \`TestXxx(t *testing.T)\`. The name after \`Test\` must start with a capital letter. \`go test\` ignores a test function with a lowercase name.

Avoid names that repeat the package: \`billing.Invoice\`, not \`billing.BillingInvoice\`.

> **Why it matters:** Go has no \`public\` or \`private\` keywords. The first letter is the whole system. A typo in case can expose an internal field. A typo in case can also hide an intended API.`,
    exercise: `Define a profile struct with Go acronym rules and print it. Follow these steps:

1. Define \`UserProfile\` with an exported \`UserID\` field of type \`int\`.
2. Add an exported \`HTMLURL\` field of type \`string\`.
3. Create a value with \`7\` and \`https://levelupgo.dev\`. Print it as shown.

\`\`\`
Expected output:
ID=7 URL=https://levelupgo.dev
\`\`\``,
    hints: [
      "Exported fields start with a capital letter. `UserID` and `HTMLURL` both satisfy this rule.",
      "Keep each acronym together: `ID`, not `Id`; `URL`, not `Url`.",
      "Use `fmt.Printf(\"ID=%d URL=%s\\n\", u.UserID, u.HTMLURL)`.",
    ],
    keyTakeaway:
      "Go uses MixedCaps and keeps acronyms in one case, and the first letter decides whether the name is exported.",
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

A keyword is a reserved word. You cannot use a keyword as a name. If you name a variable \`type\`, the file stops compiling. Go reserves 25 keywords. You can learn the full list in one sitting.

An identifier is a name you choose for a variable, function, or type.

| Group | Keywords |
| :--- | :--- |
| declarations | \`const\`, \`func\`, \`import\`, \`package\`, \`type\`, \`var\` |
| composite types | \`chan\`, \`interface\`, \`map\`, \`struct\` |
| control flow | \`break\`, \`case\`, \`continue\`, \`default\`, \`defer\`, \`else\`, \`fallthrough\`, \`for\`, \`goto\`, \`if\`, \`range\`, \`return\`, \`select\`, \`switch\` |
| concurrency | \`go\` |

## What the 25 keywords are

A keyword cannot be used as a name. This is why you see \`type_\` or \`typ\` in code that reads an API \`type\` field. An API is a set of functions and data another program uses.

The list is short. Go has no \`class\`. Go has no \`public\`. Go has no \`private\`. Go has no \`while\`. Go has no \`extends\`. Control flow uses \`if\`, \`for\`, and \`switch\`. That is the whole set. Control flow means statements that choose, repeat, or stop code.

Identifiers can contain letters, digits, and underscores. They must start with a letter or an underscore. They are case-sensitive. Case-sensitive means \`user\` and \`User\` are two different names.

## What predeclared names are

Predeclared names are not keywords. \`int\`, \`string\`, \`true\`, \`false\`, \`nil\`, \`len\`, \`cap\`, \`make\`, \`new\`, and \`error\` are identifiers. You can shadow these names. To shadow means to create a new local name with the same spelling.

\`\`\`go
len := 5 // legal, and a bad idea
\`\`\`

The compiler will not stop you. Your teammates will stop you. Shadowing a builtin makes the function of the same name unreachable in that scope. A builtin is a name the language provides. The bug is hard to see.

A shadowed builtin is still reachable in an inner block. This is a workaround, not a fix. Rename the variable instead.

The blank identifier \`_\` is special. It is not a keyword. It is always available. It never holds a value. Use it when a function returns a value you do not need.

## How to pick a name

A function name should make the call read like a sentence: \`user.DisplayName()\`, \`ledger.Post(entry)\`. Avoid stutter. \`user.UserName\` becomes \`user.Name\` when the type already states user.

Unicode letters are allowed in identifiers. Most teams stick to ASCII. ASCII is a basic set of letters and symbols. A name that only some keyboards can type is a maintenance problem.

> **Gotcha:** \`error\` is a predeclared identifier, not a keyword. A local variable named \`error\` compiles. Every error check in that function is then confusing. Do not name a variable \`error\`.`,
    exercise: `Print a count and a list of five sample keywords. Follow these steps:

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
      "Build the list with `[]string{...}`. Use `len` for the count.",
      "Loop with `for _, kw := range keywords` to visit each value in order.",
      "Use `fmt.Println(\"-\", kw)` to print the hyphen and the word with a space between them.",
    ],
    keyTakeaway:
      "Go reserves 25 keywords; everything else, including `len`, `error`, and `true`, is a normal identifier you can shadow, which is exactly why you should not.",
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
