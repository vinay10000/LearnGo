import type { Lesson } from "@/types/curriculum";

export const MODULE_26_LESSONS: Lesson[] = [
  {
    id: "26-01",
    moduleId: "26-devops-and-deployment",
    title: "Linux Fundamentals",
    slug: "linux-fundamentals",
    explanationMarkdown: `# Linux Fundamentals

Most Go services run on a Linux server or in a Linux container. This is true even if you write the code on macOS or Windows. You need to know three Linux things when a Go service hangs, drops connections, or restarts in production.

A signal is a message that Linux sends to a process. A process is a running program. A file descriptor is a number that Linux gives to an open file or an open network connection. An exit code is a number that Linux reads when a process ends.

| Primitive | Example | What it tells you |
| :--- | :--- | :--- |
| Signal | \`SIGTERM\`, \`SIGINT\` | Ask the process to shut down cleanly |
| File descriptor | \`ulimit -n\` | Max open files and network sockets |
| Exit code | \`0\` or \`1\`..\`255\` | Whether the process succeeded or failed |

\`\`\`go
fmt.Printf("target=%s/%s\\n", runtime.GOOS, runtime.GOARCH)
\`\`\`

## What a signal is

When you press Ctrl+C locally, Linux sends \`SIGINT\`. When an orchestrator stops a service, it sends \`SIGTERM\`. An orchestrator is a tool that starts and stops services, such as Kubernetes or systemd. Your Go process can catch both signals with \`signal.NotifyContext\`. It can stop accepting new requests and finish work that is already in progress before it exits.

If you ignore \`SIGTERM\`, the orchestrator waits for a grace period, often 30 seconds. It then sends \`SIGKILL\`. A grace period is the time the orchestrator allows for a clean stop. Processes cannot catch \`SIGKILL\`. The kernel ends the process at once, even in the middle of a request. The kernel is the core part of Linux that runs programs.

> **Gotcha:** Never assume \`defer\` cleanup functions run on \`SIGKILL\` or \`os.Exit(1)\`. Only a clean return from \`main\` triggers deferred functions.

## What a file descriptor is

In Linux, open files, pipes, and TCP connections all count as file descriptors. A pipe carries data between programs. TCP connections carry data over a network. Each process has a soft limit and a hard limit for file descriptors. You can see the limits with \`ulimit -n\`. If your Go HTTP client forgets to call \`resp.Body.Close()\`, it leaks file descriptors. A leak uses up file descriptors and does not free them. New requests then fail with \`too many open files\`.

## What an exit code is

Returning from \`main\` exits with code \`0\`. Docker, systemd, or CI reads code \`0\` as success. Calling \`os.Exit(1)\` or \`log.Fatal\` exits with a non-zero code. The orchestrator reads a non-zero code as a crash and restarts the process.

Handle \`SIGTERM\` cleanly, close every response body and database handle, and exit with a non-zero code when startup fails.`,
    exercise: `Write code that prints the target operating system and CPU architecture.

1. Import \`fmt\` and \`runtime\`.
2. Read \`runtime.GOOS\` and \`runtime.GOARCH\`.
3. Print them in the format \`target=<os>/<arch>\`.

\`\`\`
Expected output:
target=linux/amd64
\`\`\`

Note: the actual OS and architecture printed depend on the machine running the code.`,
    hints: [
      "Use the `runtime` package. It holds the current operating system and CPU architecture.",
      "Use `runtime.GOOS` for the operating system. Use `runtime.GOARCH` for the CPU architecture.",
      "Print with `fmt.Printf(\"target=%s/%s\\n\", runtime.GOOS, runtime.GOARCH)`.",
    ],
    keyTakeaway: "Catch `SIGTERM` with `signal.NotifyContext` so your Go service finishes active requests before Linux forces it to stop.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Printf("target=%s/%s\\n", runtime.GOOS, runtime.GOARCH)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Printf("target=%s/%s\\n", runtime.GOOS, runtime.GOARCH)
}
`,
    tests: [{ id: "t1", description: "Prints target=", type: "stdout_contains", expected: "target=" }],
  },
  {
    id: "26-02",
    moduleId: "26-devops-and-deployment",
    title: "Bash Scripting",
    slug: "bash-scripting",
    explanationMarkdown: `# Bash Scripting

Bash is a program that reads commands and runs them. A Bash script is a text file that holds a list of Bash commands. CI, Dockerfiles, and release scripts use Bash to run Go commands in order. CI is a system that runs checks automatically. Without strict settings, a failed test or a missing variable in a script can pass silently and ship a broken binary. Pass silently means the script does not report the failure.

A reliable Go build script starts with strict mode and builds a static binary:

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o app ./cmd/api
\`\`\`

A static binary is one file that does not need other library files at runtime. Runtime means the time while the program runs.

| Flag | Effect |
| :--- | :--- |
| \`set -e\` | Exit immediately if any command returns non-zero |
| \`set -u\` | Fail if an unset variable is referenced |
| \`set -o pipefail\` | Fail a pipeline if any command in it fails |
| \`CGO_ENABLED=0\` | Disable C bindings for a pure static binary |
| \`-ldflags="-s -w"\` | Strip symbol table and debug info to shrink the binary |

A flag is an option that changes how a command works. A pipeline joins commands so the output of one command is the input of the next. A variable holds a value that a script can use later. C bindings are a connection to code written in C. To strip means to remove. The symbol table and debug info help a debugger, a tool that finds faults in code.

## What strict mode does

By default, Bash keeps running after a command fails. By default, Bash also expands an unset variable to an empty string. Expand means replace the variable name with its value. In a deploy script, \`rm -rf "$BUILD_DIR/"\` with an unset variable can delete files in the wrong directory. Adding \`set -euo pipefail\` stops the script at the first mistake.

## What CGO_ENABLED=0 and ldflags do

When \`CGO_ENABLED=1\`, the default on many systems, Go links to the host C library at runtime. The host is the computer that builds the binary. The C library on most Linux systems is \`glibc\`. Copy that binary into an Alpine or \`scratch\` container and it will fail at startup with \`not found\`. Setting \`CGO_ENABLED=0\` compiles a self-contained static binary. Self-contained means the binary needs no other library files.

> **Why it matters:** Stripping debug symbols with \`-ldflags="-s -w"\` cuts binary size by 25% to 35% in most cases. Runtime speed does not change. You only lose stack-trace DWARF info for \`dlv\` debugging. A stack trace lists the functions that were active when an error occurred. DWARF is debug information that \`dlv\` uses.

Always start Go build scripts with \`set -euo pipefail\`, and set \`CGO_ENABLED=0\` when you target minimal Linux containers.`,
    exercise: `Write code that prints a build command. The command must build a small static binary with no C dependencies.

1. Use \`fmt.Println\` to output the build command.
2. Disable cgo with \`CGO_ENABLED=0\`.
3. Pass \`-ldflags="-s -w"\` to strip debug symbols and output \`app\` from \`.\`.

\`\`\`
Expected output:
CGO_ENABLED=0 go build -ldflags="-s -w" -o app .
\`\`\`

Escape the inner double quotes inside the Go string literal.`,
    hints: [
      "Use a `go build` command with `CGO_ENABLED=0` and `-ldflags`.",
      "Escape double quotes inside a Go string literal with `\"`.",
      "Print `\"CGO_ENABLED=0 go build -ldflags=\\\"-s -w\\\" -o app .\"`.",
    ],
    keyTakeaway: "Start Bash build scripts with `set -euo pipefail`, and build container binaries with `CGO_ENABLED=0` and `-ldflags=\"-s -w\"`.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("CGO_ENABLED=0 go build -ldflags=\"-s -w\" -o app .")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("CGO_ENABLED=0 go build -ldflags=\"-s -w\" -o app .")
}
`,
    tests: [{ id: "t1", description: "Prints CGO_ENABLED=0 build command", type: "stdout_contains", expected: "CGO_ENABLED=0" }],
  },
  {
    id: "26-03",
    moduleId: "26-devops-and-deployment",
    title: "Git",
    slug: "git",
    explanationMarkdown: `# Git

Git is a system that records changes to files. A commit is a saved snapshot of the files at one point in time. A commit hash is a string that identifies one commit. Since Go 1.18, the compiler reads your Git repository automatically and embeds the commit hash and dirty state straight into the compiled binary. Dirty state shows whether uncommitted local changes exist. This is useful when you need to know which commit is running in production.

You can read that embedded information at runtime with \`runtime/debug\`:

\`\`\`go
info, ok := debug.ReadBuildInfo()
if ok {
	for _, s := range info.Settings {
		if s.Key == "vcs.revision" {
			fmt.Println("commit:", s.Value)
		}
	}
}
\`\`\`

| Setting Key | Meaning | Example |
| :--- | :--- | :--- |
| \`vcs\` | Version control system | \`git\` |
| \`vcs.revision\` | Full Git commit SHA | \`a1b2c3d4...\` |
| \`vcs.time\` | Commit timestamp | \`2025-01-15T10:00:00Z\` |
| \`vcs.modified\` | Uncommitted local changes | \`true\` or \`false\` |

A version control system stores changes to files. SHA is the hash format Git uses for a commit. A timestamp is the date and time of a commit.

## How Go adds Git information to a binary

Previously, teams had to run \`git rev-parse HEAD\` in Bash and inject it with \`-ldflags="-X main.commit=..."\`. Now \`go build\` records VCS information for you when you build inside a Git working tree. A working tree is the folder that holds your checked-out files. Note that \`go run\` on a single file outside a module may omit VCS keys. \`ReadBuildInfo()\` still returns \`ok == true\` for Go version and module data in that case.

## What \`vcs.modified\` means

If someone builds a hotfix from a laptop with uncommitted edits, \`vcs.modified\` is \`true\`. That one boolean warns you that the binary in production does not match the commit SHA in GitHub. A hotfix is a small urgent fix.

> **Rule of thumb:** Log \`vcs.revision\` at startup or expose it on a \`/version\` endpoint so you can verify deployments in seconds.

Use \`debug.ReadBuildInfo()\` to get your build commit instead of maintaining custom \`-ldflags\` scripts.`,
    exercise: `Write code that checks build information and prints the result.

1. Import \`fmt\` and \`runtime/debug\`.
2. Call \`debug.ReadBuildInfo()\` and capture the \`ok\` boolean.
3. Print \`build_info_ok=true\` using \`fmt.Printf\`.

\`\`\`
Expected output:
build_info_ok=true
\`\`\`

Make sure the output matches the exact key and value format.`,
    hints: [
      "Use the `runtime/debug` package. It exposes build metadata compiled into the binary.",
      "`debug.ReadBuildInfo()` returns `(*debug.BuildInfo, bool)`.",
      "Call `_, ok := debug.ReadBuildInfo()` and print `fmt.Printf(\"build_info_ok=%v\\n\", ok)`.",
    ],
    keyTakeaway: "Read the Git commit hash and dirty-tree status that Go embeds in a binary with `debug.ReadBuildInfo()`.",
    starterCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	_, ok := debug.ReadBuildInfo()
	fmt.Printf("build_info_ok=%v\\n", ok)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	_, ok := debug.ReadBuildInfo()
	fmt.Printf("build_info_ok=%v\\n", ok)
}
`,
    tests: [{ id: "t1", description: "Prints build_info_ok=true", type: "stdout_exact", expected: "build_info_ok=true" }],
  },
  {
    id: "26-04",
    moduleId: "26-devops-and-deployment",
    title: "GitHub",
    slug: "github",
    explanationMarkdown: `# GitHub

GitHub is a website that stores Git repositories and runs tools on them. Pushing commits to \`main\` does not publish a Go package or trigger a release. Go's module system and tools like GoReleaser look for semantic version tags pushed to GitHub. A tag is a label on one commit. A semantic version tag has three numbers and starts with \`v\`.

\`\`\`bash
git tag v1.4.2
git push origin v1.4.2
\`\`\`

| Part | Example | When to change it |
| :--- | :--- | :--- |
| \`v\` prefix | \`v1.4.2\` | Required by Go modules |
| Major (\`1\`) | \`v2.0.0\` | Breaking API changes |
| Minor (\`4\`) | \`v1.4.0\` | Backwards-compatible features |
| Patch (\`2\`) | \`v1.4.2\` | Backwards-compatible bug fixes |

An API is the set of functions and types that other code can use.

## How Git tags control Go module versions

When you push a tag like \`v1.4.2\` to GitHub, the Go module proxy at \`proxy.golang.org\` fetches that exact commit. The proxy then indexes the documentation on \`pkg.go.dev\`. Anyone who runs \`go get github.com/you/repo@v1.4.2\` downloads that snapshot.

On GitHub Actions, pushing a \`v*\` tag is also the standard trigger to run GoReleaser. GoReleaser builds binaries for more than one operating system and attaches them to a GitHub Release. A release is a published version that users can download.

## What to do at v2.0.0

Go follows Semantic Import Versioning. This rule uses the major version in the module path. Once your module reaches \`v2.0.0\`, you must add \`/v2\` to the module path in \`go.mod\` and in all import paths. That rule lets a project use \`v1\` and \`v2\` of the same library side by side without conflicts.

> **Gotcha:** Never delete and recreate a Git tag after pushing it. The Go checksum database at \`sum.golang.org\` caches the hash of \`v1.4.2\` forever, so moving the tag breaks \`go get\` for every user.

Treat every pushed \`v*\` tag as permanent, and cut a new patch tag to fix a bad release.`,
    exercise: `Write code that formats a semantic version tag from major, minor, and patch integers.

1. Use \`fmt.Sprintf\` with the format \`"v%d.%d.%d"\`.
2. Pass the integers \`1\`, \`4\`, and \`2\`.
3. Print the resulting tag string.

\`\`\`
Expected output:
v1.4.2
\`\`\`

Notice the leading \`v\`, which Go modules require for valid version tags.`,
    hints: [
      "Semantic version tags in Go always start with a lowercase `v`.",
      "Use `fmt.Sprintf` with `%d` placeholders for the three version numbers.",
      "Call `fmt.Println(fmt.Sprintf(\"v%d.%d.%d\", 1, 4, 2))`.",
    ],
    keyTakeaway: "Go modules resolve versions directly from Git semantic tags (`vMAJOR.MINOR.PATCH`), and published tags must never be moved.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println(fmt.Sprintf("v%d.%d.%d", 1, 4, 2))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println(fmt.Sprintf("v%d.%d.%d", 1, 4, 2))
}
`,
    tests: [{ id: "t1", description: "Prints v1.4.2", type: "stdout_exact", expected: "v1.4.2" }],
  },
  {
    id: "26-05",
    moduleId: "26-devops-and-deployment",
    title: "Docker",
    slug: "docker",
    explanationMarkdown: `# Docker

Docker is a tool that packages a program and the files it needs into a container. A container is an isolated running environment. An image is a saved template that Docker uses to start a container. Containers for Python, Java, or Node often weigh 500 MB to 1 GB because they pack an entire language runtime and OS package manager. A language runtime is the files a program needs while it runs. A package manager is a tool that installs software.

Because Go compiles to a single static binary, your production container only needs that binary and root TLS certificates. A static binary is one file that needs no other library files at runtime. TLS certificates prove identity for encrypted HTTPS connections. Root CA certificates are the standard certificate files that let a program verify other certificates.

Here is the entire runtime stage of a production Go \`Dockerfile\`:

\`\`\`dockerfile
FROM gcr.io/distroless/static-debian12
COPY app /app
ENTRYPOINT ["/app"]
\`\`\`

A Dockerfile is a text file that lists the steps to build an image. \`FROM\` selects the base image. \`COPY\` copies a file into the image. \`ENTRYPOINT\` sets the program that runs when the container starts.

| Base Image | Approx. Size | Includes CA Certs | Includes Shell |
| :--- | :--- | :--- | :--- |
| \`golang:1.23\` | ~850 MB | Yes | Yes |
| \`alpine:3.20\` | ~8 MB | Optional | Yes |
| \`gcr.io/distroless/static-debian12\` | ~2 MB | Yes | No |
| \`scratch\` | 0 MB | No | No |

## Why distroless is small

A smaller image pulls faster during Kubernetes autoscaling and costs less to store. To pull means to download the image. Autoscaling means starting more copies when load increases. \`distroless\` contains no shell, no \`curl\`, and no package manager. A shell is a program that runs typed commands. \`curl\` is a tool that makes HTTP requests. If an attacker exploits a bug in your app, there are no OS tools inside the container to run.

## What scratch does not include

\`scratch\` is an empty image with 0 bytes. It works for simple binaries. It lacks root CA certificates and timezone data. Any outbound HTTPS call from your Go service will fail with \`x509: certificate signed by unknown authority\`. Outbound means from inside the container to outside the container.

> **Gotcha:** Use \`gcr.io/distroless/static-debian12\` instead of \`scratch\` unless you copy \`/etc/ssl/certs/ca-certificates.crt\` yourself. Distroless gives you CA certs and a non-root user out of the box.

Keep the Go compiler out of your final image and ship only your static binary on \`distroless\`.`,
    exercise: `Write code that prints three lines of a minimal runtime \`Dockerfile\` for a pre-compiled static Go binary named \`app\`.

1. Print \`FROM gcr.io/distroless/static-debian12\`.
2. Print \`COPY app /app\`.
3. Print \`ENTRYPOINT ["/app"]\`.

\`\`\`
Expected output:
FROM gcr.io/distroless/static-debian12
COPY app /app
ENTRYPOINT ["/app"]
\`\`\`

Escape the double quotes inside the \`ENTRYPOINT\` JSON array.`,
    hints: [
      "A minimal Go Dockerfile needs three instructions: `FROM`, `COPY`, and `ENTRYPOINT`.",
      "Use `gcr.io/distroless/static-debian12` as the base image.",
      "Print each line with `fmt.Println`, using `fmt.Println(\"ENTRYPOINT [\\\"/app\\\"]\")` for the third line.",
    ],
    keyTakeaway: "Ship static Go binaries in `distroless` images to cut container size to a few megabytes and remove shells from production.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("FROM gcr.io/distroless/static-debian12")
	fmt.Println("COPY app /app")
	fmt.Println("ENTRYPOINT [\"/app\"]")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("FROM gcr.io/distroless/static-debian12")
	fmt.Println("COPY app /app")
	fmt.Println("ENTRYPOINT [\"/app\"]")
}
`,
    tests: [{ id: "t1", description: "Prints distroless Dockerfile", type: "stdout_contains", expected: "distroless" }],
  },
  {
    id: "26-06",
    moduleId: "26-devops-and-deployment",
    title: "Docker Compose",
    slug: "docker-compose",
    explanationMarkdown: `# Docker Compose

Docker Compose is a tool that starts a group of containers from one file. A \`compose.yaml\` file defines your whole stack in one file. A stack is the set of services that run together. A service is one container that runs one part of the system. Your Go API often needs Postgres, Redis, or a message broker locally. A message broker is a program that passes messages between programs. \`compose.yaml\` saves each teammate from installing and starting those services by hand.

\`\`\`yaml
services:
  api:
    build: .
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      DATABASE_URL: postgres://postgres:5432/app
  postgres:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
\`\`\`

## What depends_on and service_healthy do

By default, \`depends_on: [postgres]\` waits only for the Postgres container to start. It does not wait for the database inside it to accept TCP connections. Your Go API starts in milliseconds, tries to connect, and crashes at once. Pairing \`depends_on\` with \`condition: service_healthy\` holds your API until \`pg_isready\` passes. A healthcheck is a check that shows whether a service is ready. \`pg_isready\` is the Postgres check command.

## How service names work as hostnames

Docker Compose creates a private virtual network for your stack. A virtual network is a network that exists in software. Inside that network, each service name becomes a DNS hostname. DNS is the system that turns names into network addresses. A hostname is a name that a program uses to find another program. Your Go app connects to \`postgres:5432\`, not \`localhost:5432\`.

> **Gotcha:** Inside a container, \`localhost\` always means that specific container. It does not mean your laptop and it does not mean sibling containers. If your Go service dials \`localhost:5432\`, it will get connection refused.

Define healthchecks on backing services and point your Go config at the Compose service name.`,
    exercise: `Write code that prints a service dependency line for a local Docker Compose stack. In this stack, \`api\` waits for \`postgres\` on port \`5432\`.

1. Print the dependency line using \`fmt.Println\`.
2. Format it as \`service=api depends_on=postgres:5432\`.

\`\`\`
Expected output:
service=api depends_on=postgres:5432
\`\`\`

Notice how \`postgres\` is used as the hostname rather than \`localhost\`.`,
    hints: [
      "In Docker Compose, services reach each other by service name. The service name is the hostname.",
      "Use `fmt.Println` to output the exact key-value string.",
      "Print `\"service=api depends_on=postgres:5432\"`.",
    ],
    keyTakeaway: "Use Docker Compose healthchecks with `condition: service_healthy` and connect to sibling containers by service name, never `localhost`.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("service=api depends_on=postgres:5432")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("service=api depends_on=postgres:5432")
}
`,
    tests: [{ id: "t1", description: "Prints service=api depends_on=postgres:5432", type: "stdout_exact", expected: "service=api depends_on=postgres:5432" }],
  },
  {
    id: "26-07",
    moduleId: "26-devops-and-deployment",
    title: "Multi-stage Docker builds",
    slug: "multi-stage-docker-builds",
    explanationMarkdown: `# Multi-stage Docker builds

A multi-stage build uses two or more stages in one Dockerfile. A stage is one part of the build process. Stage one compiles the Go binary. Stage two copies only the compiled binary into a minimal base image.

A simple Go Dockerfile copies the source code into a \`golang:1.23\` image, around 850 MB. It then runs \`go build\` and ships the whole image. The whole image includes the compiler, the source, and the build cache. The final image is hundreds of megabytes for a binary that is 10 MB.

\`\`\`dockerfile
# Stage 1: compile
FROM golang:1.23 AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -ldflags="-s -w" -o /app ./cmd/api

# Stage 2: runtime
FROM gcr.io/distroless/static-debian12
COPY --from=builder /app /app
ENTRYPOINT ["/app"]
\`\`\`

The final image ships nothing from stage one. It has no Go toolchain, no source, and no module cache. A toolchain is the set of tools that build code. A module cache stores downloaded modules.

## Why go.mod and go.sum come first

Docker layer caching detects whether the input to each step changed. A layer is a saved result of one step. Docker can reuse a layer when its input does not change. If you run \`COPY . .\` and then \`go mod download\`, a change to any source file discards the download layer. Docker must then fetch all dependencies again.

Copy \`go.mod\` and \`go.sum\` first. Run \`go mod download\` next. Copy the rest of the source last. Only a change to \`go.mod\` or \`go.sum\` then triggers a dependency download. Source-only changes skip straight to the \`go build\` step.

| Step | Why |
| :--- | :--- |
| \`COPY go.mod go.sum ./\` | Cache-friendly dependency layer |
| \`RUN go mod download\` | Fetch modules before source changes |
| \`COPY . .\` | Source changes only discard this layer |
| \`CGO_ENABLED=0 go build -ldflags="-s -w"\` | Static binary, stripped symbols |

> **Rule of thumb:** Copy only what changes least first. This order saves time in CI because Docker can reuse saved layers.

Stage one compiles. Stage two ships only the binary. Keep the compiler out of production.`,
    exercise: `Write code that prints the two \`FROM\` stages of a multi-stage Go Dockerfile.

1. Print the builder stage line.
2. Print the runtime stage line.`,
    hints: [
      "Print each stage line with `fmt.Println`.",
      "Stage one uses `golang:1.23 AS builder`. Stage two uses `gcr.io/distroless/static-debian12`.",
      "Print `fmt.Println(\"FROM golang:1.23 AS builder\")` and then `fmt.Println(\"FROM gcr.io/distroless/static-debian12\")`.",
    ],
    keyTakeaway: "Copy `go.mod` and `go.sum` and run `go mod download` before `COPY . .` so Docker reuses downloaded modules.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("FROM golang:1.23 AS builder")
	fmt.Println("FROM gcr.io/distroless/static-debian12")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("FROM golang:1.23 AS builder")
	fmt.Println("FROM gcr.io/distroless/static-debian12")
}
`,
    tests: [{ id: "t1", description: "Prints builder stage", type: "stdout_contains", expected: "AS builder" }],
  },
  {
    id: "26-08",
    moduleId: "26-devops-and-deployment",
    title: "Kubernetes",
    slug: "kubernetes",
    explanationMarkdown: `# Kubernetes

Kubernetes is a system that runs containers, restarts them when they fail, and sends traffic to them. A pod is the unit that Kubernetes runs and restarts. A pod usually holds one container. Running a Go binary in a container is straightforward. Running it in Kubernetes reliably requires three things: health probes, graceful shutdown, and memory limits that agree with Go's garbage collector.

**Liveness and readiness probes** are HTTP endpoints, or URLs, that your service exposes. Kubernetes calls the liveness endpoint at regular intervals. It restarts the pod when calls fail. It calls the readiness endpoint to decide whether to send traffic to the pod. A common pattern is one handler at \`/healthz\` for liveness and one at \`/readyz\` for readiness. A handler is a function that answers an HTTP request. The garbage collector, or GC, frees memory that the program no longer uses.

\`\`\`go
http.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(http.StatusOK)
})
http.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
    // return 503 until database is connected
    w.WriteHeader(http.StatusOK)
})
\`\`\`

## What liveness and readiness probes do

The liveness probe answers one question: is this process healthy, or should Kubernetes restart it? A deadlocked or panicking service might still serve \`200 OK\` on liveness for a while. Deadlocked means the program is stuck and cannot move forward. Panicking means the program has crashed with a panic.

The readiness probe answers a different question: is this pod ready to accept traffic? A pod that has started but has not connected to the database or loaded a large config file should return \`503\` from \`/readyz\`. Kubernetes then stops routing new requests to it. Routing means sending requests to a pod. It sends requests again when the pod recovers.

| Probe | Trigger | Action |
| :--- | :--- | :--- |
| Liveness | Returns error or times out | Kubernetes restarts the pod |
| Readiness | Returns error | Kubernetes removes pod from load balancer |
| Startup | Used during slow initialization | Delays liveness checks |

A load balancer is a tool that sends traffic to pods. Initialization is the setup work at startup.

## How GOMEMLIMIT works with Kubernetes memory limits

Kubernetes sets a hard memory limit on each pod. This limit uses a cgroup. A cgroup is a Linux limit on the resources a process or group of processes can use. When the Go heap grows past the limit, the kernel OOM-kills the process without warning. The heap is the memory Go uses for objects. OOM-kill means the kernel ends the process because it ran out of memory. Setting \`GOMEMLIMIT\` to roughly 80% of the pod memory limit gives the GC a chance to run before the process reaches the hard limit.

> **Gotcha:** Always pair Kubernetes resource limits with \`GOMEMLIMIT\`. Without it, raising \`GOGC\` to cut GC CPU usage can cause your pod to be OOM-killed during traffic spikes.

Handle \`SIGTERM\`, expose \`/healthz\` and \`/readyz\`, and set \`GOMEMLIMIT\` before you deploy to Kubernetes.`,
    exercise: `Write code that serves \`/healthz\` with \`200 OK\` and prints \`200\`.

1. Make an HTTP handler that writes \`http.StatusOK\`.
2. Use \`httptest.NewRecorder()\` to record the response.
3. Call the handler for \`GET /healthz\`.
4. Print the recorded status code.`,
    hints: [
      "Use `httptest.NewRecorder()` on `/healthz`.",
      "Write `http.StatusOK` in the handler. Call the handler with `ServeHTTP`.",
      "Call `h.ServeHTTP(rec, httptest.NewRequest(\"GET\", \"/healthz\", nil))` and then print `rec.Code`.",
    ],
    keyTakeaway: "Set `GOMEMLIMIT` to about 80% of the pod memory limit and handle `SIGTERM` cleanly when you deploy to Kubernetes.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/healthz", nil))
	fmt.Println(rec.Code)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/healthz", nil))
	fmt.Println(rec.Code)
}
`,
    tests: [{ id: "t1", description: "Prints 200", type: "stdout_exact", expected: "200" }],
  },
  {
    id: "26-09",
    moduleId: "26-devops-and-deployment",
    title: "Helm",
    slug: "helm",
    explanationMarkdown: `# Helm

Helm is a tool that packages Kubernetes files into one versioned chart. A chart is a package of template files and default values. Kubernetes YAML is verbose. YAML is a text format for structured data. A production deployment for one Go service can span five or six YAML files. Those files cover the Deployment, Service, ConfigMap, HorizontalPodAutoscaler, Ingress, and ServiceAccount. A manifest is a YAML file that tells Kubernetes what to run. Helm lets you change one set of values for each environment instead of editing many files.

Helm is written in Go. It uses Go's \`text/template\` engine to render manifests. Render means turn a template and values into final YAML. The template syntax you learned in the Go standard library is the same syntax inside Helm chart templates.

\`\`\`yaml
# templates/deployment.yaml
replicas: {{ .Values.replicas }}
image: {{ .Values.image.repository }}:{{ .Values.image.tag }}
\`\`\`

\`\`\`yaml
# values.yaml (defaults)
replicas: 2
image:
  repository: my-org/api
  tag: latest
\`\`\`

## How to install and upgrade a chart

\`helm upgrade --install api ./chart -f values-prod.yaml\` applies your entire manifest set in one step. Atomic means the apply succeeds as one unit. If the deployment fails, for example when pods crash loop or probes fail, Helm can roll back with \`helm rollback api\`. A crash loop means a pod starts, crashes, and starts again many times. A probe is a check that Kubernetes runs on a pod.

| Command | What it does |
| :--- | :--- |
| \`helm install api ./chart\` | First-time install |
| \`helm upgrade api ./chart\` | Update a running release |
| \`helm upgrade --install\` | Install if absent, upgrade if present |
| \`helm rollback api 1\` | Roll back to revision 1 |

## How to manage secrets

Do not store secrets in \`values.yaml\`. A secret is a sensitive value, such as a password. Use Kubernetes Secrets directly, sealed-secrets, or an external secret store like AWS Secrets Manager. Helm charts should reference a secret name, not the secret value itself.

> **Why it matters:** A Helm chart lets you promote the exact same manifests from dev to staging to production by passing a different \`values-<env>.yaml\` file. The template logic stays in one place and there is no difference between environments.

Helm uses Go \`text/template\`, so Go developers already know its syntax before they read the documentation.`,
    exercise: `Write code that uses Go \`text/template\`, the same engine Helm uses, to render \`replicas: 3\`.

1. Import \`bytes\`, \`fmt\`, and \`text/template\`.
2. Parse the template \`replicas: {{.Replicas}}\`.
3. Execute the template with the value \`3\`.
4. Print the rendered text.`,
    hints: [
      "Import `text/template` and `bytes`.",
      "Parse `replicas: {{.Replicas}}`. Execute it with a struct that holds `Replicas: 3`.",
      "Execute with `t.Execute(&buf, struct{ Replicas int }{3})` and print `buf.String()`.",
    ],
    keyTakeaway: "Helm charts use Go's `text/template` engine to parameterize Kubernetes Deployments per environment.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"text/template"
)

func main() {
	t := template.Must(template.New("helm").Parse("replicas: {{.Replicas}}"))
	var buf bytes.Buffer
	_ = t.Execute(&buf, struct{ Replicas int }{3})
	fmt.Println(buf.String())
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"text/template"
)

func main() {
	t := template.Must(template.New("helm").Parse("replicas: {{.Replicas}}"))
	var buf bytes.Buffer
	_ = t.Execute(&buf, struct{ Replicas int }{3})
	fmt.Println(buf.String())
}
`,
    tests: [{ id: "t1", description: "Prints replicas: 3", type: "stdout_exact", expected: "replicas: 3" }],
  },
  {
    id: "26-10",
    moduleId: "26-devops-and-deployment",
    title: "CI/CD",
    slug: "ci-cd",
    explanationMarkdown: `# CI/CD

CI/CD is a set of automatic checks and delivery steps. CI means continuous integration: a system runs checks on each change. CD means the checked code is delivered to environments after the checks pass. A pull request that passes tests locally but fails in production is usually missing a step that only runs in CI. A solid Go pipeline catches format drift, vet findings, race conditions, and known vulnerabilities before a single line of code reaches \`main\`. Format drift means code that \`gofmt\` would change. A pipeline is the list of steps that CI runs in order.

These four commands form the minimum bar for a production Go CI pipeline, in the order they should run:

| Step | Command | What it catches |
| :--- | :--- | :--- |
| Formatting | \`gofmt -l .\` | Files that differ from \`gofmt\` output |
| Static analysis | \`go vet ./...\` | Suspicious constructs the compiler accepts but are almost always bugs |
| Tests with race detector | \`go test -race ./...\` | Data races that only appear under concurrent load |
| Vulnerability check | \`govulncheck ./...\` | Known CVEs in your dependencies |

Static analysis checks code without running it. A data race occurs when two parts of a program access the same memory at the same time and at least one part writes to it. Concurrent load means many requests at the same time. A CVE is a known security fault with a published name. A dependency is a module your code uses.

## Why run -race in CI

The race detector is not on by default because it adds 5x to 10x runtime overhead. Overhead is the extra time and memory a tool uses. That cost is acceptable in a CI pipeline but not in production. Races that your laptop missed because you have fewer cores often appear on a CI machine with 8 or 16 cores under load. A core is one processing unit in a CPU.

A data race produces undefined behavior. The same read might return different values based on scheduling. Scheduling means the order in which the computer runs tasks. The race detector catches over 90% of data races. Run it in CI, always.

## What golangci-lint adds

\`go vet\` runs the checks the Go team considers reliable. \`golangci-lint run\` runs dozens more linters in one pass. A linter is a tool that checks code for likely errors without running it. Those checks include unused parameters, error return values that are discarded without action, and potential nil dereferences. Configure it in \`.golangci.yml\` and add it after \`go vet\`.

> **Rule of thumb:** A PR that changes a \`go.sum\` file should always trigger \`govulncheck\`. A new dependency might bring in a transitive module with a known CVE. A transitive module is a dependency of a dependency.

## What CD means here: build once, deploy the same binary

Your CI pipeline should build one binary and tag it with the Git commit SHA. That exact binary is promoted through dev, staging, and production. Promoted means used in the next environment. Rebuilding on each environment introduces environment-specific differences. It also breaks the guarantee that "it passed in staging" means anything.

Run \`gofmt\`, \`go vet\`, \`go test -race\`, and \`govulncheck\` on every pull request. Ship the same binary the pipeline tested.`,
    exercise: `Write code that prints the 4 core Go CI pipeline steps in order.

1. Make a slice with the four commands in order.
2. Loop over the slice with its index.
3. Print each step as a numbered line.`,
    hints: [
      "Loop over a slice of the 4 commands and print them.",
      "Use the index plus 1 as the step number. Use `%s` for the command string.",
      "Use `steps := []string{\"gofmt -l .\", \"go vet ./...\", \"go test -race ./...\", \"govulncheck ./...\"}` and print with `fmt.Printf(\"%d. %s\\n\", i+1, s)`.",
    ],
    keyTakeaway: "Run `gofmt`, `go vet`, `go test -race`, and `govulncheck` on every pull request, and ship the same binary the pipeline tested.",
    starterCode: `package main

import "fmt"

func main() {
	steps := []string{"gofmt -l .", "go vet ./...", "go test -race ./...", "govulncheck ./..."}
	for i, s := range steps {
		fmt.Printf("%d. %s\\n", i+1, s)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	steps := []string{"gofmt -l .", "go vet ./...", "go test -race ./...", "govulncheck ./..."}
	for i, s := range steps {
		fmt.Printf("%d. %s\\n", i+1, s)
	}
}
`,
    tests: [{ id: "t1", description: "Prints go test -race", type: "stdout_contains", expected: "go test -race ./..." }],
  },
  {
    id: "26-11",
    moduleId: "26-devops-and-deployment",
    title: "GitHub Actions",
    slug: "github-actions",
    explanationMarkdown: `# GitHub Actions

GitHub Actions is a tool that runs a workflow in the cloud on every push and pull request. A workflow is a list of steps in a YAML file. A YAML file holds structured data as text. Without automatic checks, a developer can merge a formatting change that breaks the build on a different OS. A dependency update can also bring in a vulnerability that nobody noticed. GitHub Actions needs no infrastructure for you to manage. Infrastructure means the servers and tools the system runs on.

The official Go action reads the Go version directly from \`go.mod\`. It caches the module download and build cache automatically. Cache means a saved copy that later runs can reuse.

\`\`\`yaml
- uses: actions/setup-go@v5
  with:
    go-version-file: go.mod
    cache: true
\`\`\`

That single step replaces manual version pinning and cache configuration that used to take ten lines. Version pinning means setting an exact version in the file.

## A complete Go CI workflow

\`\`\`yaml
name: CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version-file: go.mod
      - run: go vet ./...
      - run: go test -race ./...
\`\`\`

This workflow runs on every push and every pull request. The \`-race\` flag catches data races that only appear under concurrent load.

## Why go-version-file is better than a hard-coded version

Pinning \`go-version: "1.23"\` in the workflow means updating Go requires editing both \`go.mod\` and the workflow file. Using \`go-version-file: go.mod\` reads the \`go\` directive from your module file and uses that version. One update in one place keeps everything consistent.

## How to add lint and vulnerability scanning

\`\`\`yaml
- name: Lint
  uses: golangci/golangci-lint-action@v6
  with:
    version: latest

- name: Vulnerability check
  run: go install golang.org/x/vuln/cmd/govulncheck@latest && govulncheck ./...
\`\`\`

> **Rule of thumb:** Keep the CI workflow fast enough that developers run it in their heads before pushing. A pipeline that takes 15 minutes discourages small, clean commits. \`go test -race ./...\` on a fresh module with no external services typically finishes in under 2 minutes.

## What matrix builds do

Go code that uses \`filepath.Join\` or \`os.TempDir\` behaves differently on Windows and Linux. A matrix build runs the same workflow on \`ubuntu-latest\`, \`macos-latest\`, and \`windows-latest\` with one addition:

\`\`\`yaml
strategy:
  matrix:
    os: [ubuntu-latest, windows-latest]
runs-on: \${{ matrix.os }}
\`\`\`

Add a matrix when your package touches the filesystem, processes paths, or ships a CLI that users run on their own machines. A CLI is a program that a user runs with typed commands. The filesystem is the files and folders on a computer.`,
    exercise: `Write code that prints the \`actions/setup-go@v5\` step name and version file config.

1. Print the \`uses:\` line.
2. Print the \`go-version-file:\` line.`,
    hints: [
      "Print the setup-go step with `fmt.Println`.",
      "Print `uses: actions/setup-go@v5` first. Print `go-version-file: go.mod` second.",
      "Use `fmt.Println(\"uses: actions/setup-go@v5\")` and then `fmt.Println(\"go-version-file: go.mod\")`.",
    ],
    keyTakeaway: "`actions/setup-go@v5` caches Go modules automatically and reads your Go version straight from `go.mod`.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("uses: actions/setup-go@v5")
	fmt.Println("go-version-file: go.mod")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("uses: actions/setup-go@v5")
	fmt.Println("go-version-file: go.mod")
}
`,
    tests: [{ id: "t1", description: "Prints setup-go step", type: "stdout_contains", expected: "actions/setup-go@v5" }],
  },
  {
    id: "26-12",
    moduleId: "26-devops-and-deployment",
    title: "Jenkins",
    slug: "jenkins",
    explanationMarkdown: `# Jenkins

Jenkins is a tool that runs a pipeline on servers you control. Many large companies already run Jenkins and cannot move to GitHub Actions all at once. Jenkins works fine for Go projects. You must be explicit about the build environment. You must also avoid problems from a shared build server. A shared build server is one computer that runs builds for many jobs. Multiple Go versions on one server can cause problems.

The cleanest approach is to run each stage inside an official Go Docker image. A stage is one named part of the pipeline. This gives you the same build environment on every run, regardless of the Go version installed on the Jenkins agent. An agent is the computer that runs the build.

\`\`\`groovy
pipeline {
  agent {
    docker {
      image 'golang:1.23'
      args '-v /root/go/pkg:/go/pkg'  // persist module cache
    }
  }
  stages {
    stage('Vet') {
      steps { sh 'go vet ./...' }
    }
    stage('Test') {
      steps { sh 'go test -race ./...' }
    }
    stage('Build') {
      steps { sh 'CGO_ENABLED=0 go build -o app ./cmd/api' }
    }
  }
}
\`\`\`

## Why pin the Docker image version

\`golang:latest\` changes without warning. A new Go release might introduce a vet check that breaks your build. Pin to a specific minor version like \`golang:1.23\`. Update it deliberately after you review the release notes. Pin means set an exact version and keep it.

## How to cache modules across builds

By default, every Jenkins build inside a container downloads all dependencies again. The \`args '-v /root/go/pkg:/go/pkg'\` line mounts a persistent volume on the host into the module cache directory in the container. A volume is storage that stays after a container stops. Downloads then happen once, and later builds reuse them.

| Approach | Build time | Isolation |
| :--- | :--- | :--- |
| No cache mount | Slow (re-downloads every run) | Perfect |
| Shared volume mount | Fast | Shared across jobs |
| Jenkins Artifact Cache plugin | Fast | Configurable per job |

Isolation means one job does not affect another job. A plugin is an add-on tool for Jenkins.

## When to run the race detector in CI

The race detector adds 5-10x runtime overhead. Add a dedicated \`Test-Race\` stage that only runs on pull request builds, not on every commit to a feature branch:

\`\`\`groovy
stage('Race Check') {
  when { changeRequest() }
  steps { sh 'go test -race ./...' }
}
\`\`\`

> **Gotcha:** Jenkins workspaces on shared agents accumulate stale build artifacts. Add \`cleanWs()\` in a \`post { always {} }\` block or your Docker layer cache will grow without limit and eventually fill the disk. A workspace is the folder where a build puts its files. Stale means old files that are no longer needed.

Use a pinned \`golang:1.23\` image, mount the module cache, and clean the workspace after every build.`,
    exercise: `Write code that prints a declarative Jenkins Go test stage command.

1. Print the test stage line with \`fmt.Println\`.`,
    hints: [
      "Print the Jenkins test stage with `fmt.Println`.",
      "The line holds the stage name and the shell command `go test -race ./...`.",
      "Print `fmt.Println(\"stage('Test') { steps { sh 'go test -race ./...' } }\")`.",
    ],
    keyTakeaway: "Run Jenkins Go stages inside official pinned `golang:1.23` containers so every build uses the same environment.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("stage('Test') { steps { sh 'go test -race ./...' } }")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("stage('Test') { steps { sh 'go test -race ./...' } }")
}
`,
    tests: [{ id: "t1", description: "Prints Jenkins Test stage", type: "stdout_contains", expected: "stage('Test')" }],
  },
  {
    id: "26-13",
    moduleId: "26-devops-and-deployment",
    title: "GitLab CI",
    slug: "gitlab-ci",
    explanationMarkdown: `# GitLab CI

GitLab CI is a tool that runs a pipeline inside Docker containers. A pipeline is a list of steps that run in order. The steps are defined in \`.gitlab-ci.yml\`. For Go projects, pick the right image, cache the module download, and run the race detector. Cache means a saved copy that later runs can reuse, so you do not download modules on every pipeline run.

A minimal but complete Go pipeline:

\`\`\`yaml
image: golang:1.23

variables:
  GOPATH: \${CI_PROJECT_DIR}/.go

cache:
  key: \${CI_COMMIT_REF_SLUG}
  paths:
    - .go/pkg/mod/

stages:
  - test
  - build

test:
  stage: test
  script:
    - go vet ./...
    - go test -race ./...

build:
  stage: build
  script:
    - CGO_ENABLED=0 go build -ldflags="-s -w" -o app ./cmd/api
  artifacts:
    paths:
      - app
\`\`\`

## Why GOPATH matters for caching

By default, \`GOPATH\` points to \`/root/go\` inside the container. \`GOPATH\` is the folder Go uses for downloaded modules and tools. That directory is wiped between pipeline runs because the container is destroyed. Setting \`GOPATH\` to a path under \`\${CI_PROJECT_DIR}\` puts the module cache inside the project directory. GitLab can then persist that cache between runs. Persist means keep the files for later runs.

The \`cache.key\` uses the branch name. Feature branches then get their own module cache. A dependency upgrade on one branch does not affect parallel pipelines on other branches. Parallel means at the same time.

## When merge request pipelines run

Add \`rules\` to run heavier checks only on merge requests. A merge request is a request to merge one branch into another.

\`\`\`yaml
race-test:
  stage: test
  script: go test -race -timeout 5m ./...
  rules:
    - if: \$CI_MERGE_REQUEST_ID
\`\`\`

> **Gotcha:** GitLab CI variables that contain a \`$\` need to be escaped as \`$$\` when used inside a \`script\` block, because YAML and shell both interpret \`$\`. This catches people who copy Bash scripts directly into \`script\` blocks.

## How to store the binary as an artifact

The \`artifacts.paths\` block makes the compiled \`app\` binary available to download from the GitLab UI. Later pipeline stages can use it too. An artifact is a file that a pipeline saves as output. A deploy stage can pick it up without rebuilding:

\`\`\`yaml
deploy:
  stage: deploy
  needs: [build]
  script: scp app user@server:/opt/api/app
\`\`\`

Cache the module directory under \`\${CI_PROJECT_DIR}/.go/pkg/mod\` and run \`go test -race ./...\` on every merge request.`,
    exercise: `Write code that prints the GitLab CI \`image: golang:1.23\` line and the \`script: go test -race ./...\` line.

1. Print the image line.
2. Print the script line.`,
    hints: [
      "Print both YAML lines with `fmt.Println`.",
      "The first line sets the Docker image. The second line sets the test script.",
      "Use `fmt.Println(\"image: golang:1.23\")` and then `fmt.Println(\"script: go test -race ./...\")`.",
    ],
    keyTakeaway: "Cache `GOPATH/pkg/mod` in `.gitlab-ci.yml` to keep Go CI runs fast.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("image: golang:1.23")
	fmt.Println("script: go test -race ./...")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("image: golang:1.23")
	fmt.Println("script: go test -race ./...")
}
`,
    tests: [{ id: "t1", description: "Prints GitLab CI config", type: "stdout_contains", expected: "image: golang:1.23" }],
  },
  {
    id: "26-14",
    moduleId: "26-devops-and-deployment",
    title: "Environment configuration",
    slug: "environment-configuration",
    explanationMarkdown: `# Environment configuration

Environment configuration means a program reads its settings from environment variables at startup. An environment variable is a named value that the operating system passes to a program. A service that reads its database URL from a hardcoded string has three problems. You cannot test it without touching a production database. You cannot deploy it to multiple environments. It leaks credentials into source control. Hardcoded means written directly in the code. Credentials are passwords and keys. Reading configuration from environment variables at startup solves all three problems with no extra libraries.

The standard pattern uses \`os.LookupEnv\` to distinguish between a variable that was not set and one explicitly set to an empty string:

\`\`\`go
func getEnvOrDefault(key, def string) string {
    if v, ok := os.LookupEnv(key); ok {
        return v
    }
    return def
}
\`\`\`

\`os.Getenv(key)\` returns \`""\` whether the variable is unset or set to empty. \`os.LookupEnv(key)\` returns both the value and a boolean so you can tell the difference.

## What to do when a required variable is missing

Optional config has a default. Required config should cause the program to exit at once with a clear error:

\`\`\`go
func requireEnv(key string) string {
    v := os.Getenv(key)
    if v == "" {
        log.Fatalf("required environment variable %s is not set", key)
    }
    return v
}

func main() {
    dbURL := requireEnv("DATABASE_URL")
    port   := getEnvOrDefault("PORT", "8080")
    // ...
}
\`\`\`

A service that starts silently with a missing database URL will crash on first use with a confusing error. Failing at startup gives you a clear message during deployment.

## How to parse and validate config at startup

Pull every environment variable in \`main()\` before you start any goroutines. A goroutine is a task that Go runs along with other tasks. Store the results in a \`Config\` struct and pass it to the layers that need it:

\`\`\`go
type Config struct {
    Port      string
    DatabaseURL string
    LogLevel  string
}

cfg := Config{
    Port:        getEnvOrDefault("PORT", "8080"),
    DatabaseURL: requireEnv("DATABASE_URL"),
    LogLevel:    getEnvOrDefault("LOG_LEVEL", "info"),
}
\`\`\`

| Variable | Pattern | Why |
| :--- | :--- | :--- |
| Required | \`requireEnv\` | Stop at startup with a clear message |
| Optional with default | \`getEnvOrDefault\` | A sensible default for development |
| Feature flag | \`os.Getenv("FLAG") == "true"\` | Zero dependencies |

A feature flag turns a feature on or off by name. A struct literal is a value written directly as \`Config{...}\`.

> **Why it matters:** A \`Config\` struct lists every setting your program reads from outside in one place. Any test that needs a non-default value passes a struct literal. There is no global state, no \`os.Setenv\` in tests, and no race between test goroutines. Global state means variables shared by all parts of a program.

Read \`os.Getenv\` or \`os.LookupEnv\` exactly once per variable, validate at startup, and stop at startup when a required value is missing.`,
    exercise: `Write \`getEnvOrDefault(key, def string) string\` using \`os.LookupEnv\` and print \`PORT=8080\`.

1. Call \`os.LookupEnv\` with the key.
2. Return the value when \`ok\` is true. Return \`def\` otherwise.
3. Print \`PORT=\` plus the result for key \`PORT\` with default \`8080\`.`,
    hints: [
      "Use `os.LookupEnv` to get the value and the `ok` boolean.",
      "Return `v` when `ok` is true. Return `def` when `ok` is false.",
      "Print with `fmt.Println(\"PORT=\" + getEnvOrDefault(\"PORT\", \"8080\"))`.",
    ],
    keyTakeaway: "Read and validate all environment config once at startup in `main()` and stop at startup when a required value is missing.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func getEnvOrDefault(k, def string) string {
	if v, ok := os.LookupEnv(k); ok {
		return v
	}
	return def
}

func main() {
	fmt.Println("PORT=" + getEnvOrDefault("PORT", "8080"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func getEnvOrDefault(k, def string) string {
	if v, ok := os.LookupEnv(k); ok {
		return v
	}
	return def
}

func main() {
	fmt.Println("PORT=" + getEnvOrDefault("PORT", "8080"))
}
`,
    tests: [{ id: "t1", description: "Prints PORT=8080", type: "stdout_exact", expected: "PORT=8080" }],
  },
  {
    id: "26-15",
    moduleId: "26-devops-and-deployment",
    title: "Cloud deployment",
    slug: "cloud-deployment",
    explanationMarkdown: `# Cloud deployment

Cloud deployment means running your program on computers or services that a cloud provider manages. A Go binary compiled with \`CGO_ENABLED=0\` is a self-contained executable. Self-contained means the one file needs no other library files at runtime. It runs on any Linux host with no runtime installed. That property fits every major cloud deployment model: serverless functions, managed containers, Kubernetes clusters, and plain VMs.

A serverless function runs only when it is called. A managed container runs in a container that the cloud provider operates. A VM is a virtual machine, a computer that exists in software. A cold start is the time the first request waits while a service starts.

| Platform | Go deployment model | Cold start |
| :--- | :--- | :--- |
| AWS Lambda | Static binary as custom runtime (\`provided.al2023\`) | Under 20 ms |
| Google Cloud Run | Container image (distroless or scratch) | Under 200 ms |
| Fly.io | Container image | Under 500 ms |
| Kubernetes (EKS/GKE/AKS) | Container image | Immediate (always running) |
| Systemd on a VM | Binary copied to server | Immediate |

## How to listen on the right port

Serverless platforms and managed container services assign the HTTP port dynamically through the \`PORT\` environment variable. Dynamic means the value changes per deployment. A service that hardcodes \`8080\` will fail on Cloud Run, Fly.io, or Heroku. To listen means to wait for network connections on a port.

\`\`\`go
port := os.Getenv("PORT")
if port == "" {
    port = "8080"
}
http.ListenAndServe(":"+port, mux)
\`\`\`

Always bind to \`0.0.0.0\` rather than \`127.0.0.1\`. Bind means attach the server to a network address. Omitting the host also uses \`0.0.0.0\`. \`127.0.0.1\` is the loopback address. Loopback traffic reaches only the same container. A container that only listens on loopback cannot receive traffic from outside itself.

## Serverless compared with always-on containers

Serverless services such as Lambda and Cloud Run start your binary on demand. They shut it down when idle. Idle means no requests are running. This is cost-effective for sporadic workloads, meaning work that arrives at irregular times. It also introduces cold starts. Go cold starts are fast, under 20 ms on Lambda with \`arm64\`, because there is no JVM or Node.js to warm up. The JVM is the Java runtime. Warm up means get ready to answer requests.

Always-on containers, such as Kubernetes and ECS Fargate, keep your binary running. They cost more when idle but have zero cold-start latency. Latency is the delay before a response starts. The tradeoff depends on traffic patterns and how much cost you accept.

> **Gotcha:** Cloud Run, App Engine, and Lambda all send \`SIGTERM\` before killing your container. If your server does not catch \`SIGTERM\` and drain in-flight requests, the platform kills it mid-request after a grace period. Handle shutdown with \`signal.NotifyContext\` and \`srv.Shutdown(ctx)\`. Drain means let active requests finish.

## One binary for all environments

Build once in CI and promote the same binary or container image through dev, staging, and production. Promote means use the same artifact in the next environment. Environment-specific behavior comes from environment variables, not from different builds. This guarantees that "it passed in staging" is a meaningful statement.

Listen on \`$PORT\`, handle \`SIGTERM\` gracefully, and promote one artifact through every environment.`,
    exercise: `Write code that reads \`PORT\` with fallback \`8080\` and formats \`:8080\`.

1. Read \`PORT\` with \`os.Getenv\`.
2. If the value is empty, use \`8080\`.
3. Print \`:\` plus the port.`,
    hints: [
      "Read the port with `os.Getenv(\"PORT\")`.",
      "Use `8080` when the value is empty.",
      "Print with `fmt.Println(\":\" + port)`.",
    ],
    keyTakeaway: "Listen on `0.0.0.0:$PORT` so the same Go container works on Cloud Run, Fly.io, and Kubernetes.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	fmt.Println(":" + port)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	fmt.Println(":" + port)
}
`,
    tests: [{ id: "t1", description: "Prints :8080", type: "stdout_exact", expected: ":8080" }],
  },
  {
    id: "26-16",
    moduleId: "26-devops-and-deployment",
    title: "AWS",
    slug: "aws",
    explanationMarkdown: `# AWS

AWS is a cloud provider from Amazon. Many Go services run on AWS in production. Production means the live system that users use. Go fits two AWS compute models especially well. AWS Lambda runs event-driven functions. Event-driven means the function runs when an event occurs. ECS Fargate runs long-running HTTP services. Both use the same static binary you already know how to build.

## How to use AWS Lambda with the custom runtime

Lambda's \`provided.al2023\` runtime expects a file named \`bootstrap\` in the deployment package. A deployment package is the file or archive you send to Lambda. You compile your Go binary to that name:

\`\`\`bash
GOOS=linux GOARCH=arm64 go build -tags lambda.norpc -o bootstrap .
zip function.zip bootstrap
aws lambda update-function-code --function-name my-fn --zip-file fileb://function.zip
\`\`\`

| Flag | Why |
| :--- | :--- |
| \`GOOS=linux GOARCH=arm64\` | Graviton2 processor, 20% cheaper than x86 |
| \`-tags lambda.norpc\` | Disables unused RPC runtime overhead |
| \`-o bootstrap\` | Required filename for custom runtimes |

A flag is an option that changes how a command works. Graviton2 is an ARM processor from AWS. RPC means remote procedure calls, where one program calls a function in another program over a network.

The \`aws-lambda-go\` SDK handles the Lambda invocation protocol. SDK means software development kit, the tools and libraries for building on the platform. Invocation means the call Lambda makes to your handler. Your handler receives an event struct and returns a response struct. Cold starts on \`arm64\` with a stripped binary are typically under 20 ms. A cold start is the delay while a new function instance starts.

## How to use ECS Fargate for HTTP services

Fargate runs your container image without managing EC2 instances. EC2 is the AWS service for virtual servers. The deployment path is: build a container image, push it to ECR, and update the ECS service. ECR is the AWS registry for container images. A registry stores and serves images:

\`\`\`bash
aws ecr get-login-password | docker login --username AWS --password-stdin \${ECR_REGISTRY}
docker build -t my-api .
docker tag my-api:latest \${ECR_REGISTRY}/my-api:latest
docker push \${ECR_REGISTRY}/my-api:latest
aws ecs update-service --cluster prod --service my-api --force-new-deployment
\`\`\`

## How credentials work with aws-sdk-go-v2

The Go AWS SDK v2 uses the standard credential chain. A credential chain is a list of sources the SDK tries in order for keys. The sources are environment variables, a shared credentials file, EC2 instance metadata, and an ECS task role. Metadata is information that AWS gives to the running instance. In production, always attach an IAM role to the Lambda function or ECS task instead of hardcoding credentials. IAM means Identity and Access Management, the AWS system that controls who can do what. Hardcoding means writing the value directly in code.

\`\`\`go
cfg, err := config.LoadDefaultConfig(context.Background())
if err != nil {
    log.Fatal(err)
}
s3Client := s3.NewFromConfig(cfg)
\`\`\`

> **Why it matters:** IAM roles scoped to the minimum required permissions mean a compromised container cannot read S3 buckets it has no business accessing. Never store AWS credentials in environment variables or config files in production. S3 is the AWS storage service for files and objects.

Use \`provided.al2023\` with \`arm64\` for Lambda and ECS Fargate with distroless containers for HTTP services.`,
    exercise: `Write code that prints the AWS Lambda Go bootstrap binary build command, \`GOOS=linux GOARCH=arm64 go build -o bootstrap\`.

1. Print the full build command with \`fmt.Println\`.`,
    hints: [
      "Print the build command with `fmt.Println`.",
      "The command sets `GOOS=linux` and `GOARCH=arm64` and writes the output file `bootstrap`.",
      "Print `fmt.Println(\"GOOS=linux GOARCH=arm64 go build -tags lambda.norpc -o bootstrap .\")`.",
    ],
    keyTakeaway: "Go on AWS Lambda with `provided.al2023` and `arm64` Graviton gives cold starts under 20 ms.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("GOOS=linux GOARCH=arm64 go build -tags lambda.norpc -o bootstrap .")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("GOOS=linux GOARCH=arm64 go build -tags lambda.norpc -o bootstrap .")
}
`,
    tests: [{ id: "t1", description: "Prints Lambda bootstrap build command", type: "stdout_contains", expected: "bootstrap" }],
  },
  {
    id: "26-17",
    moduleId: "26-devops-and-deployment",
    title: "Google Cloud",
    slug: "google-cloud",
    explanationMarkdown: `# Google Cloud

Google Cloud is a cloud provider from Google. Google wrote Go and uses it internally for infrastructure projects including Kubernetes, Docker, and many internal services. Go has first-class support across Google Cloud Platform. First-class support means official tools that work well with the platform. That support includes official client libraries, Cloud Buildpacks that detect and build Go projects automatically, and tight integration with Cloud Run's scale-to-zero model. A client library is code that talks to a cloud service. A Buildpack is a tool that builds a container image from source code. Scale to zero means the service uses no running instances when there is no traffic.

## How to deploy with Cloud Run

Cloud Run builds your container from source and deploys it with a single command:

\`\`\`bash
gcloud run deploy api \\
  --source . \\
  --region us-central1 \\
  --allow-unauthenticated
\`\`\`

This command runs Cloud Build. It builds a container image with the Go Buildpack, with no Dockerfile required. It pushes the image to Artifact Registry. Then it deploys the image to Cloud Run. The service gets a public HTTPS URL automatically.

Cloud Run scales to zero when there is no traffic. You pay only for actual request processing time. The minimum billing unit is 100 ms. A Go service that processes 100,000 requests per month at 10 ms each costs a fraction of a cent.

| Feature | How it works in Cloud Run |
| :--- | :--- |
| HTTPS | Automatic, managed by Google |
| Scaling | 0 to N instances based on request rate |
| Port | Read from \`PORT\` environment variable |
| Auth | Google IAM or \`--allow-unauthenticated\` |

## When to use GKE

Cloud Run is ideal for stateless HTTP services. Stateless means the service does not save information between requests. When you need persistent connections, background goroutines, or more control over networking, Google Kubernetes Engine (GKE) is the next step. A persistent connection stays open for later use. GKE Autopilot removes node management entirely. A node is a computer that Kubernetes runs pods on. Autopilot charges per pod rather than per node.

\`\`\`bash
gcloud container clusters create-auto prod --region us-central1
kubectl apply -f deployment.yaml
\`\`\`

## How Google Cloud client libraries sign in

The \`cloud.google.com/go\` packages authenticate using Application Default Credentials. Authenticate means prove identity. On Cloud Run and GKE, your service account is attached automatically with no credential files needed. A service account is an identity that a service uses, not a person.

\`\`\`go
client, err := storage.NewClient(ctx)
// uses the Cloud Run service account automatically
\`\`\`

> **Why it matters:** Application Default Credentials mean the same code works locally, using your developer credentials from \`gcloud auth application-default login\`, and in production, using the service account, with no code that changes by environment.

Use Cloud Run for stateless HTTP services. Use GKE Autopilot when you need persistent background work or detailed pod scheduling. Scheduling means choosing where and when pods run.`,
    exercise: `Write code that prints the \`gcloud run deploy\` command for a containerized Go service.

1. Print the deploy command with \`fmt.Println\`.`,
    hints: [
      "Print the deploy command with `fmt.Println`.",
      "The command uses `--source .` to build from source and `--region us-central1` to set the region.",
      "Print `fmt.Println(\"gcloud run deploy api --source . --region us-central1\")`.",
    ],
    keyTakeaway: "`gcloud run deploy --source .` builds and deploys a Go service to Cloud Run with automatic HTTPS and scale-to-zero.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("gcloud run deploy api --source . --region us-central1")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("gcloud run deploy api --source . --region us-central1")
}
`,
    tests: [{ id: "t1", description: "Prints gcloud run deploy", type: "stdout_contains", expected: "gcloud run deploy" }],
  },
  {
    id: "26-18",
    moduleId: "26-devops-and-deployment",
    title: "Azure",
    slug: "azure",
    explanationMarkdown: `# Azure

Azure is a cloud provider from Microsoft. Azure Container Apps and Azure Kubernetes Service both run Go containers without modification. The deployment path is the same pattern as other clouds: build a container image, push it to Azure Container Registry (ACR), and deploy. ACR stores container images. Azure's Go SDK uses a credential chain that works from your laptop to production. A credential chain is a list of sources the SDK tries in order for keys.

## What Azure Container Apps is

Container Apps is Azure's managed serverless container platform. Serverless means Azure runs the containers and you do not manage servers. It handles HTTPS, scaling, and infrastructure. Infrastructure means the servers and platform tools underneath.

\`\`\`bash
# Build and push to ACR
az acr build --registry myregistry --image api:latest .

# Deploy to Container Apps
az containerapp up \\
  --name api \\
  --resource-group prod \\
  --image myregistry.azurecr.io/api:latest \\
  --target-port 8080
\`\`\`

The \`--source .\` flag on \`az containerapp up\` builds directly from source without a separate ACR push step. This matches the Cloud Run behavior.

## When to use AKS

Azure Kubernetes Service (AKS) gives you a managed Kubernetes control plane with Azure-managed nodes. The control plane is the part of Kubernetes that directs the cluster. A cluster is the set of nodes Kubernetes manages. A node is a computer that runs pods. Use AKS for production workloads that need detailed networking policies, persistent volumes, or advanced scheduling. A networking policy is a rule that controls traffic between pods. A persistent volume is storage that stays after a pod stops. Scheduling means choosing where and when pods run.

| Service | Best fit | Scaling |
| :--- | :--- | :--- |
| Container Apps | Stateless HTTP, event-driven | Scale to zero |
| AKS | Complex workloads, persistent state | Cluster autoscaler |
| Azure Functions | Short-lived event handlers | Serverless |

A cluster autoscaler adds or removes nodes as load changes. Persistent state means data that stays between requests.

## How to sign in with Managed Identity

Never store Azure credentials in your Go binary or environment variables. Azure Managed Identity attaches a service principal to your Container App or AKS pod. A service principal is an identity for an app or service. The Go SDK picks it up automatically:

\`\`\`go
cred, err := azidentity.NewDefaultAzureCredential(nil)
if err != nil {
    log.Fatal(err)
}
client, err := armstorage.NewAccountsClient(subscriptionID, cred, nil)
\`\`\`

\`NewDefaultAzureCredential\` tries multiple credential sources in order: environment variables, Managed Identity, Azure CLI, and others. The same code runs locally, using your CLI login, and in production, using Managed Identity, with no changes.

> **Why it matters:** Managed Identity means no rotation schedule, no secrets in Key Vault for your own service, and no risk of credentials being leaked in logs or crash dumps. Rotation means replacing a secret on a schedule. Key Vault is the Azure store for secrets.

Use Managed Identity for all Azure SDK calls. Use Container Apps for stateless services. Use AKS when you need built-in Kubernetes features.`,
    exercise: `Write code that prints the \`az containerapp up\` deployment command.

1. Print the deployment command with \`fmt.Println\`.`,
    hints: [
      "Print the deployment command with `fmt.Println`.",
      "Use `--name api` for the app name. Use `--source .` to build from source.",
      "Print `fmt.Println(\"az containerapp up --name api --source .\")`.",
    ],
    keyTakeaway: "Use Azure Managed Identity (`azidentity.NewDefaultAzureCredential`) instead of storing cloud secrets.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("az containerapp up --name api --source .")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("az containerapp up --name api --source .")
}
`,
    tests: [{ id: "t1", description: "Prints az containerapp up", type: "stdout_contains", expected: "az containerapp up" }],
  },
  {
    id: "26-19",
    moduleId: "26-devops-and-deployment",
    title: "Logging and monitoring",
    slug: "logging-and-monitoring",
    explanationMarkdown: `# Logging and monitoring

Structured logging means each log line holds named fields as key-value pairs. A key-value pair is a name and its value, such as \`"status"\` and \`200\`. A Go service that writes logs with \`fmt.Println\` produces plain strings. A log aggregation system cannot search those strings well. When you need to find one request, you want to filter logs by request ID, user ID, or error code. You do not want to scroll through paragraphs of unstructured text. Unstructured means text with no named fields. A log aggregation system collects logs from many services and lets you search them.

Go 1.21 added \`log/slog\` to the standard library. It brings structured logging with no external dependencies. External dependencies are packages outside the standard library.

\`\`\`go
logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
logger.Info("request completed",
    "method", "GET",
    "path", "/users/42",
    "duration_ms", 12,
    "status", 200,
)
\`\`\`

Output:

\`\`\`json
{"time":"2025-01-15T10:00:00Z","level":"INFO","msg":"request completed","method":"GET","path":"/users/42","duration_ms":12,"status":200}
\`\`\`

Each field is a key-value pair. Your log aggregation system, such as Datadog, Loki, or Cloud Logging, can index and query each field. To index means to organize fields for fast search. To query means to search with a condition.

## Why containers should log to stdout

\`os.Stdout\` is the standard output stream of a program. Log files inside containers cause maintenance problems. The container filesystem is short-lived. Files grow without limit. You need to run a sidecar or an agent to ship files out. A sidecar is an extra container that does one extra job beside the main container. An agent is a program that collects data from a machine. The standard approach is to write to \`os.Stdout\`. The container runtime, such as Docker or Kubernetes, forwards the stream to your log platform.

Kubernetes collects \`stdout\` and \`stderr\` from every container automatically. \`stderr\` is the standard error stream. You need no log agent to configure, no rotation policy, and no disk fill. Rotation means replacing a log file with a new one after it grows large. A policy is a rule for how that happens.

| Destination | Management | Retention |
| :--- | :--- | :--- |
| \`os.Stdout\` to Loki or Datadog | None (platform handles it) | Configured in the platform |
| File inside container | Manual rotation, sidecar | Lost when pod restarts |
| Syslog | Infrastructure dependency | Server config |

Retention means how long logs are kept. Syslog is a standard system for sending log messages to a server.

## How to add context to every log line

A request ID on every log line lets you trace one user request through hundreds of log entries. Trace here means follow the same request through many lines. The pattern is to add the request ID to a logger stored in the request context. Then pull it back out in handlers:

\`\`\`go
logger := slog.With("request_id", requestID)
ctx = context.WithValue(ctx, loggerKey, logger)
\`\`\`

Context is the values passed along with a request. A handler is a function that answers an HTTP request.

> **Why it matters:** A log line that says \`"error connecting to database"\` tells you something is wrong. A log line that also says \`"request_id":"a1b2c3"\` lets you find the five other log lines from that exact request and reconstruct exactly what happened.

## How log levels work

Use \`slog.Debug\` for per-request details you only want during active debugging. Use \`slog.Info\` for normal operations. Use \`slog.Warn\` for degraded but non-critical conditions. Use \`slog.Error\` for failures that need attention. Degraded means working poorly. Non-critical means not urgent. Set the minimum level with an environment variable:

\`\`\`go
level := slog.LevelInfo
if os.Getenv("LOG_LEVEL") == "debug" {
    level = slog.LevelDebug
}
handler := slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: level})
\`\`\`

Write structured JSON to \`os.Stdout\`, add a request ID on every log line, and configure the minimum level through an environment variable.`,
    exercise: `Write code that logs a structured JSON line with \`slog.NewJSONHandler\` containing \`"service", "api"\`.

1. Make a \`bytes.Buffer\` and write the log to it.
2. Create a logger with \`slog.NewJSONHandler\`.
3. Log the message with the field \`"service", "api"\`.
4. Print the buffer contents.`,
    hints: [
      "Write to a `bytes.Buffer` and print `buf.String()`.",
      "Create the logger with `slog.New(slog.NewJSONHandler(&buf, nil))`.",
      "Log with `l.Info(\"up\", \"service\", \"api\")` and print with `fmt.Print(buf.String())`.",
    ],
    keyTakeaway: "Write structured JSON logs to `os.Stdout` with `log/slog` instead of log files inside containers.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"log/slog"
)

func main() {
	var buf bytes.Buffer
	l := slog.New(slog.NewJSONHandler(&buf, nil))
	l.Info("up", "service", "api")
	fmt.Print(buf.String())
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
	l := slog.New(slog.NewJSONHandler(&buf, nil))
	l.Info("up", "service", "api")
	fmt.Print(buf.String())
}
`,
    tests: [{ id: "t1", description: "Prints JSON log with service api", type: "stdout_contains", expected: '"service":"api"' }],
  },
  {
    id: "26-20",
    moduleId: "26-devops-and-deployment",
    title: "Prometheus",
    slug: "prometheus",
    explanationMarkdown: `# Prometheus

Prometheus is a time-series database. Time-series data is a set of values recorded over time. Prometheus scrapes \`/metrics\` endpoints at regular intervals. To scrape means to call the endpoint and read the values. It stores the data and lets you query it. To query means to search the stored values. Prometheus is written in Go. The official Go client library needs little repeated setup code.

Logs tell you what happened. Metrics tell you how your system is doing right now. A metric is a number that measures one part of a system.

The three metric types you use most:

| Type | Use it for | Example |
| :--- | :--- | :--- |
| Counter | Things that only go up | Total HTTP requests, errors, bytes sent |
| Gauge | Values that go up and down | Active connections, queue depth, memory in use |
| Histogram | Distributions with percentiles | Request duration, response size |

A distribution shows how values spread out. A percentile is a value that a given percentage of requests are at or below. For example, p95 is a value that 95% of requests are at or below. A counter only increases or resets to zero. A gauge goes up and down.

\`\`\`go
var requestsTotal = prometheus.NewCounterVec(
    prometheus.CounterOpts{
        Name: "http_requests_total",
        Help: "Total HTTP requests processed.",
    },
    []string{"method", "code"},
)

func init() {
    prometheus.MustRegister(requestsTotal)
}

// In your handler:
requestsTotal.WithLabelValues(r.Method, strconv.Itoa(code)).Inc()
\`\`\`

A label is a named field on a metric, such as \`method\` or \`code\`. \`Inc()\` adds one to a counter.

## How the /metrics endpoint works

Calling \`promhttp.Handler()\` creates an HTTP handler. The handler returns all registered metrics in Prometheus text format. Mount it on a separate admin port or behind authentication. An admin port is a private port for operational endpoints. Authentication means checking identity before access. This keeps \`/metrics\` from public reach:

\`\`\`go
adminMux := http.NewServeMux()
adminMux.Handle("/metrics", promhttp.Handler())
go http.ListenAndServe("127.0.0.1:9090", adminMux)
\`\`\`

## What RED metrics cover

The RED method uses Rate, Errors, and Duration. It gives you three dashboards and alerts that answer the most common questions about an HTTP service:

- **Rate**: How many requests per second is the service handling?
- **Errors**: What fraction of requests are failing?
- **Duration**: How long are requests taking at the 50th, 95th, and 99th percentile?

A histogram metric covers Duration automatically. A counter with a label for the HTTP status code covers Rate and Errors together. Middleware is code that runs around handlers, for example before and after each request. Instrument the RED metrics in middleware.

> **Why it matters:** A counter that shows 500 errors spiked at 14:32 is worth more than a page of logs during an incident. Graphs answer "when did this start?" in one look.

## What default Go runtime metrics you get

The \`prometheus/client_golang\` library registers Go runtime metrics automatically. Runtime metrics are measurements Go reports about itself. They include garbage collection pause time, goroutine count, heap memory, and CPU time. Heap memory is the memory Go uses for objects. These metrics arrive with no extra setup when you call \`promhttp.Handler()\`.

Instrument the RED metrics at the HTTP middleware layer, expose \`/metrics\` on a private admin port, and let Prometheus scrape it every 15 seconds.`,
    exercise: `Write code that formats a Prometheus text-exposition counter line, \`http_requests_total{code="200"} 42\`.

1. Set the count value to \`42\`.
2. Use \`fmt.Printf\` to print the metric name, the label, and the count.`,
    hints: [
      "Use `fmt.Printf` to output the Prometheus metric format.",
      "The line holds the metric name, the `code=\"200\"` label, and the count.",
      "Print with `fmt.Printf(\"http_requests_total{code=\\\"200\\\"} %d\\n\", count)`.",
    ],
    keyTakeaway: "Expose RED metrics (Rate, Errors, Duration) at `/metrics` so Prometheus can scrape them.",
    starterCode: `package main

import "fmt"

func main() {
	count := 42
	fmt.Printf("http_requests_total{code=\"200\"} %d\\n", count)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	count := 42
	fmt.Printf("http_requests_total{code=\"200\"} %d\\n", count)
}
`,
    tests: [{ id: "t1", description: "Prints Prometheus counter", type: "stdout_exact", expected: 'http_requests_total{code="200"} 42' }],
  },
  {
    id: "26-21",
    moduleId: "26-devops-and-deployment",
    title: "Grafana",
    slug: "grafana",
    explanationMarkdown: `# Grafana

Grafana is a tool that displays metrics. Prometheus stores metrics. Grafana shows them as live dashboards, historical graphs, and alerting rules. You write no frontend code. Frontend code is the code that runs in a browser. Grafana queries Prometheus with PromQL. PromQL is a query language for time-series data. A query language is a language for asking questions of stored data.

The two PromQL functions you use most:

\`\`\`promql
# Rate of HTTP requests over the last 5 minutes (per second)
rate(http_requests_total[5m])

# 95th percentile request duration
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))
\`\`\`

The \`rate()\` function converts a counter into a per-second rate over the given time window. A counter only goes up. The \`histogram_quantile()\` function takes a histogram metric. It computes the latency that 95% of requests fell below. Latency is the delay before a response, here the request duration. A histogram records how values spread out.

## Why percentiles are better than averages

A percentile is a value that a given percentage of requests are at or below. For example, p99 is a value that 99% of requests are at or below. Suppose 1000 requests run in 10 ms and 10 requests run in 2000 ms. The average is about 29 ms. The p99 is 2000 ms. Those 10 slow requests belong to real users who experienced a two-second wait. Alerting on the p99 surfaces that problem. Alerting on the average hides it.

| Query | What it shows |
| :--- | :--- |
| \`rate(http_requests_total[5m])\` | Requests per second |
| \`rate(http_errors_total[5m]) / rate(http_requests_total[5m])\` | Error rate as a fraction |
| \`histogram_quantile(0.95, rate(duration_bucket[5m]))\` | p95 latency |
| \`go_goroutines\` | Live goroutine count |

## How to build a service dashboard

A useful Go service dashboard has four panels: request rate, error rate, p50/p95/p99 latency, and goroutine count. A panel is one graph area on a dashboard. The goroutine count panel catches leaks. If the count climbs without bound over hours, goroutines keep being created and do not end.

Grafana's panel editor has a query inspector. It shows the raw PromQL results. Raw means the direct values before the graph draws them. This helps you debug dashboards that return unexpected values.

> **Gotcha:** \`histogram_quantile\` returns \`NaN\` when no data matches the selector. This often happens after a deployment when the metric name changed. Add \`or vector(0)\` to the query to display zero instead of an empty graph during gaps. \`NaN\` means not a number. A selector is the part of a query that picks a metric. \`vector(0)\` is a constant zero result.

## How alerting on SLOs works

A Service Level Objective (SLO) is a target, such as "99% of requests complete in under 500 ms." Grafana can evaluate PromQL expressions on a schedule. Evaluate means check the expression at set times. It fires an alert when the expression is true. Connect the alert to PagerDuty, Slack, or email.

\`\`\`promql
histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m])) > 0.5
\`\`\`

Build your first dashboard around rate, error rate, and p95 latency. Add goroutine count. Alert on p99, not on averages.`,
    exercise: `Write code that prints a PromQL query for 95th percentile HTTP request duration.

1. Print the \`histogram_quantile\` query with \`fmt.Println\`.`,
    hints: [
      "Print the p95 query with `fmt.Println`.",
      "The query uses `histogram_quantile(0.95, ...)` around a `rate(...)` over `[5m]`.",
      "Print `fmt.Println(\"histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))\")`.",
    ],
    keyTakeaway: "Alert on the p95 or p99 from `histogram_quantile(0.95, ...)` in Grafana, not on averages.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))")
}
`,
    tests: [{ id: "t1", description: "Prints PromQL p95 query", type: "stdout_contains", expected: "histogram_quantile" }],
  },
  {
    id: "26-22",
    moduleId: "26-devops-and-deployment",
    title: "OpenTelemetry",
    slug: "opentelemetry",
    explanationMarkdown: `# OpenTelemetry

OpenTelemetry (OTel) is a standard for collecting traces, metrics, and logs. A trace records the steps of one request across services. A span records one step in a trace. Logs and metrics answer "what happened" and "how often." Distributed tracing answers "why was this request slow?" Distributed means across many services. When a user request touches an API gateway, three microservices, a database, and a cache, a trace shows the full timeline. Each step shows its duration, attributes, and any errors. An API gateway is the entry point that receives requests and passes them to services. A microservice is a small service that does one part of a system. Attributes are named details attached to a span.

You instrument your Go code once. Instrument means add code that records traces, metrics, or logs. You then export to Jaeger, Tempo, Datadog, Honeycomb, or any other backend by swapping an exporter. Export means send data to a backend. A backend is the system that stores and searches the data. An exporter is the part of your code that sends data to one backend.

\`\`\`go
import (
    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/trace"
)

tracer := otel.Tracer("my-service")

func processOrder(ctx context.Context, orderID string) {
    ctx, span := tracer.Start(ctx, "processOrder",
        trace.WithAttributes(attribute.String("order.id", orderID)),
    )
    defer span.End()

    // Any child operation started with ctx inherits this span
    fetchPayment(ctx, orderID)
}
\`\`\`

Each \`span\` records its start time, end time, and any attributes you attach. Context (\`ctx\`) carries values and trace information between functions. When you pass \`ctx\` to child functions, their spans become children of the current one. The spans then build a tree. A tree is a structure where one parent span holds child spans.

## What each signal is used for

| Signal | Answers | Go package |
| :--- | :--- | :--- |
| Traces | Why was this request slow? | \`go.opentelemetry.io/otel/trace\` |
| Metrics | How is the system behaving overall? | \`go.opentelemetry.io/otel/metric\` |
| Logs | What exactly happened at this line? | \`log/slog\` with OTel bridge |

A signal is one kind of observability data. Observability means seeing what happens inside a system from its logs, metrics, and traces. A bridge is code that connects \`log/slog\` to OpenTelemetry.

OTel can correlate all three signals. Correlate means link records about the same request. It embeds a trace ID in log lines and metric exemplars. An exemplar is an example value in a metric that links back to one trace.

## What OTLP is

The OpenTelemetry Protocol (OTLP) is a standard wire format. A wire format is the format data uses on the network. Configure your Go service to export to an OTel Collector. The Collector forwards data to whichever backend you chose. Swapping from Jaeger to Datadog means changing the Collector config, not the application code:

\`\`\`go
exporter, _ := otlptracehttp.New(ctx,
    otlptracehttp.WithEndpoint("otel-collector:4318"),
    otlptracehttp.WithInsecure(),
)
\`\`\`

> **Why it matters:** Proprietary SDKs make it hard to leave a vendor. Proprietary means owned by one company. OTel lets you try three observability backends in a month without touching application code. That freedom is worth the slightly higher setup cost.

## What auto-instrumentation does

Libraries like \`net/http\`, \`database/sql\`, \`gRPC\`, and popular ORMs have contrib packages. Contrib means community-contributed packages. An ORM is a tool that maps database tables to Go types. Those packages instrument the libraries automatically. Wrapping your HTTP mux with \`otelhttp.NewHandler\` adds trace context propagation and span creation for every request with two lines. An HTTP mux routes requests to handlers. Propagation means passing trace information between services.

Instrument at the HTTP middleware and database layers first. Export via OTLP. Add span attributes on the paths where latency questions arise.`,
    exercise: `Create a \`SpanEvent\` struct with a service name and a duration, and print \`otel: api 12ms\`.

1. Set the service name to \`api\` and the duration to \`12\`.
2. Use \`fmt.Printf\` to print the service name and duration.`,
    hints: [
      "Use `fmt.Printf` to print the service name and the duration in milliseconds.",
      "Set the service to `\"api\"` and the duration to `12`.",
      "Print with `fmt.Printf(\"otel: %s %dms\\n\", svc, ms)`.",
    ],
    keyTakeaway: "Instrument Go services with OpenTelemetry once so you can switch observability backends without code changes.",
    starterCode: `package main

import "fmt"

func main() {
	svc, ms := "api", 12
	fmt.Printf("otel: %s %dms\\n", svc, ms)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	svc, ms := "api", 12
	fmt.Printf("otel: %s %dms\\n", svc, ms)
}
`,
    tests: [{ id: "t1", description: "Prints otel: api 12ms", type: "stdout_exact", expected: "otel: api 12ms" }],
  },
  {
    id: "26-23",
    moduleId: "26-devops-and-deployment",
    title: "Deployment strategies",
    slug: "deployment-strategies",
    explanationMarkdown: `# Deployment strategies

A deployment strategy is a way to replace one version of a program with a new version. A rollout is the release of a new version to users. A pod is one running copy of a program in Kubernetes. A readiness check is a probe that shows whether a pod can accept traffic.

- **Rolling**: replaces pods gradually with readiness checks.
- **Blue/Green**: switches router traffic from Blue to Green at once. Blue is the old version. Green is the new version. A router sends traffic to the version that should receive it.
- **Canary**: routes 5% of traffic to the new binary and compares error and latency metrics before full rollout. A canary is a small first part of traffic. Metrics are numbers that measure errors and speed.`,
    exercise: `Write code that simulates a 10% canary router for IDs \`0..9\`. An ID uses \`id % 10 == 0\` to route to \`v2\`.

1. Start a counter at \`0\`.
2. Loop over IDs \`0\` to \`9\`.
3. Add one to the counter when \`id%10 == 0\`.
4. Print the count as \`canary_hits=<count>/10\`.`,
    hints: [
      "Loop over IDs `0` to `9` and count the canary hits.",
      "Check `if id%10 == 0 { canary++ }` for each ID.",
      "Print with `fmt.Printf(\"canary_hits=%d/10\\n\", canary)`.",
    ],
    keyTakeaway: "Use canary deployments with automated error-rate checks and handle `SIGTERM` cleanly so active requests finish.",
    starterCode: `package main

import "fmt"

func main() {
	canary := 0
	for id := 0; id < 10; id++ {
		if id%10 == 0 {
			canary++
		}
	}
	fmt.Printf("canary_hits=%d/10\\n", canary)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	canary := 0
	for id := 0; id < 10; id++ {
		if id%10 == 0 {
			canary++
		}
	}
	fmt.Printf("canary_hits=%d/10\\n", canary)
}
`,
    tests: [{ id: "t1", description: "Prints canary_hits=1/10", type: "stdout_exact", expected: "canary_hits=1/10" }],
  },
];
