import type { Lesson } from "@/types/curriculum";

export const MODULE_26_LESSONS: Lesson[] = [
  {
    id: "26-01",
    moduleId: "26-devops-and-deployment",
    title: "Linux Fundamentals",
    slug: "linux-fundamentals",
    explanationMarkdown: `# Linux Fundamentals

Almost every Go service you ship will run on a Linux server or container, even if you write it on macOS or Windows. When your app hangs, drops connections, or restarts unexpectedly in production, you need to know how Linux talks to processes and reports failures.

Three Linux primitives govern how your Go binary behaves in production:

| Primitive | Example | What it tells you |
| :--- | :--- | :--- |
| Signal | \`SIGTERM\`, \`SIGINT\` | Ask the process to shut down cleanly |
| File descriptor | \`ulimit -n\` | Max open files and network sockets |
| Exit code | \`0\` or \`1\`..\`255\` | Whether the process succeeded or failed |

\`\`\`go
fmt.Printf("target=%s/%s\\n", runtime.GOOS, runtime.GOARCH)
\`\`\`

## Signals tell your process when to stop

When you press Ctrl+C locally, Linux sends \`SIGINT\`. When Kubernetes or systemd stops a service, it sends \`SIGTERM\`. Your Go process can catch both with \`signal.NotifyContext\`, stop accepting new requests, and finish in-flight work before exiting.

If you ignore \`SIGTERM\`, the orchestrator waits for a grace period (often 30 seconds) and then sends \`SIGKILL\`. Processes cannot catch \`SIGKILL\`. The kernel terminates them immediately, mid-request.

> **Gotcha:** Never assume \`defer\` cleanup functions run on \`SIGKILL\` or \`os.Exit(1)\`. Only a clean return from \`main\` triggers deferred functions.

## Every socket is a file descriptor

In Linux, open files, pipes, and TCP connections all count as file descriptors. Each process has a soft and hard limit (\`ulimit -n\`). If your Go HTTP client forgets to call \`resp.Body.Close()\`, you leak file descriptors until new requests fail with \`too many open files\`.

## Exit codes tell the orchestrator what happened

Returning from \`main\` exits with code \`0\`, which tells Docker, systemd, or CI that everything succeeded. Calling \`os.Exit(1)\` or \`log.Fatal\` exits with a non-zero code so the orchestrator knows the process crashed and should be restarted.

Handle \`SIGTERM\` cleanly, close every response body and database handle, and exit non-zero when startup fails.`,
    exercise: `Before cross-compiling or deploying a Go binary, you often verify which operating system and CPU architecture your code is targeting.

1. Import \`fmt\` and \`runtime\`.
2. Read \`runtime.GOOS\` and \`runtime.GOARCH\`.
3. Print them in the format \`target=<os>/<arch>\`.

\`\`\`
Expected output:
target=linux/amd64
\`\`\`

Note: the actual OS and architecture printed depend on the machine running the code.`,
    hints: [
      "Go exposes the current operating system and CPU architecture in the `runtime` standard library package.",
      "Use `runtime.GOOS` and `runtime.GOARCH` to read the target OS and architecture strings.",
      "Format the line with `fmt.Printf(\"target=%s/%s\\n\", runtime.GOOS, runtime.GOARCH)`.",
    ],
    keyTakeaway:
      "Catch `SIGTERM` with `signal.NotifyContext` so your Go service drains active requests before the kernel forces it down.",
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

Your CI pipeline, Dockerfile, and release scripts all glue Go commands together with Bash. Without a few defensive flags, a failed test or missing variable in a script can pass silently and ship a broken binary.

A reliable Go build script starts with strict mode and builds a static binary:

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o app ./cmd/api
\`\`\`

| Flag | Effect |
| :--- | :--- |
| \`set -e\` | Exit immediately if any command returns non-zero |
| \`set -u\` | Fail if an unset variable is referenced |
| \`set -o pipefail\` | Fail a pipeline if any command in it fails |
| \`CGO_ENABLED=0\` | Disable C bindings for a pure static binary |
| \`-ldflags="-s -w"\` | Strip symbol table and debug info to shrink the binary |

## Why strict mode belongs at the top

By default, Bash keeps running after a command fails and expands unset variables to empty strings. In a deploy script, \`rm -rf "$BUILD_DIR/"\` with an unset variable can wipe the wrong directory. Adding \`set -euo pipefail\` stops the script at the first mistake.

## What CGO_ENABLED=0 and ldflags do

When \`CGO_ENABLED=1\` (the default on many systems), Go dynamically links against the host's C library (\`glibc\`). Copy that binary into an Alpine or \`scratch\` container and it will fail at startup with \`not found\`. Setting \`CGO_ENABLED=0\` compiles a self-contained static binary.

> **Why it matters:** Stripping debug symbols with \`-ldflags="-s -w"\` typically cuts binary size by 25% to 35% with zero impact on runtime speed. You only lose stack-trace DWARF info for \`dlv\` debugging.

Always start Go build scripts with \`set -euo pipefail\`, and set \`CGO_ENABLED=0\` whenever you target minimal Linux containers.`,
    exercise: `Your team wants a reproducible build command to put in their CI script that produces a small, static Go binary with no C dependencies.

1. Use \`fmt.Println\` to output the build command.
2. Disable cgo with \`CGO_ENABLED=0\`.
3. Pass \`-ldflags="-s -w"\` to strip debug symbols and output \`app\` from \`.\`.

\`\`\`
Expected output:
CGO_ENABLED=0 go build -ldflags="-s -w" -o app .
\`\`\`

Remember to escape the inner double quotes inside the Go string literal.`,
    hints: [
      "You need a `go build` command with `CGO_ENABLED=0` and `-ldflags`.",
      "Escape double quotes inside a Go string literal using `\\\"`.",
      "Print `\"CGO_ENABLED=0 go build -ldflags=\\\"-s -w\\\" -o app .\"`.",
    ],
    keyTakeaway:
      "Start Bash build scripts with `set -euo pipefail`, and build container binaries with `CGO_ENABLED=0` and `-ldflags=\"-s -w\"`.",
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

When an alert fires in production, the first question is always: which commit is running right now? Since Go 1.18, the compiler reads your Git repository automatically and embeds the commit hash and dirty state straight into the compiled binary.

You can inspect that embedded metadata at runtime using \`runtime/debug\`:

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

## How Go stamps Git metadata into binaries

Previously, teams had to run \`git rev-parse HEAD\` in Bash and inject it with \`-ldflags="-X main.commit=..."\`. Now \`go build\` records VCS info for you whenever you build inside a Git working tree. Note that \`go run\` on a single file outside a module may omit VCS keys, though \`ReadBuildInfo()\` still returns \`ok == true\` for Go version and module data.

## Why clean working trees matter for releases

If someone builds a hotfix from a laptop with uncommitted edits, \`vcs.modified\` is \`true\`. That single boolean warns you that the binary in production does not match the commit SHA in GitHub.

> **Rule of thumb:** Log \`vcs.revision\` at startup or expose it on a \`/version\` endpoint so you can verify deployments in seconds.

Let \`debug.ReadBuildInfo()\` supply your build commit instead of maintaining custom \`-ldflags\` scripts.`,
    exercise: `Your service needs to verify at startup that Go's embedded build metadata is available before reading version settings.

1. Import \`fmt\` and \`runtime/debug\`.
2. Call \`debug.ReadBuildInfo()\` and capture the \`ok\` boolean.
3. Print \`build_info_ok=true\` using \`fmt.Printf\`.

\`\`\`
Expected output:
build_info_ok=true
\`\`\`

Make sure the output matches the exact key and value format.`,
    hints: [
      "The `runtime/debug` package exposes build metadata compiled into the binary.",
      "`debug.ReadBuildInfo()` returns `(*debug.BuildInfo, bool)`.",
      "Call `_, ok := debug.ReadBuildInfo()` and print `fmt.Printf(\"build_info_ok=%v\\n\", ok)`.",
    ],
    keyTakeaway:
      "Go automatically embeds Git commit and dirty-tree status in compiled binaries; read it at runtime with `debug.ReadBuildInfo()`.",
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

Pushing commits to \`main\` does not publish a Go package or trigger a release. Go's module system and tools like GoReleaser look for semantic version tags pushed to GitHub.

A semantic version tag has three numbers prefixed with \`v\`:

\`\`\`bash
git tag v1.4.2
git push origin v1.4.2
\`\`\`

| Part | Example | When to increment |
| :--- | :--- | :--- |
| \`v\` prefix | \`v1.4.2\` | Required by Go modules |
| Major (\`1\`) | \`v2.0.0\` | Breaking API changes |
| Minor (\`4\`) | \`v1.4.0\` | Backwards-compatible features |
| Patch (\`2\`) | \`v1.4.2\` | Backwards-compatible bug fixes |

## How Git tags drive Go module versions

When you push a tag like \`v1.4.2\` to GitHub, the Go module proxy (\`proxy.golang.org\`) fetches that exact commit and indexes the documentation on \`pkg.go.dev\`. Anyone running \`go get github.com/you/repo@v1.4.2\` downloads that snapshot.

On GitHub Actions, pushing a \`v*\` tag is also the standard trigger to run GoReleaser, build cross-platform binaries, and attach them to a GitHub Release.

## What happens at v2.0.0 and beyond

Go enforces Semantic Import Versioning. Once your module reaches \`v2.0.0\`, you must add \`/v2\` to the module path in \`go.mod\` and in all import paths. That rule lets a project use \`v1\` and \`v2\` of the same library side by side without conflicts.

> **Gotcha:** Never delete and recreate a Git tag after pushing it. The Go checksum database (\`sum.golang.org\`) caches the hash of \`v1.4.2\` forever, so moving the tag breaks \`go get\` for every user.

Treat every pushed \`v*\` tag as permanent, and always cut a new patch tag to fix a bad release.`,
    exercise: `A release script needs to format a semantic version tag from major, minor, and patch integers before tagging a GitHub release.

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
    keyTakeaway:
      "Go modules resolve versions directly from Git semantic tags (`vMAJOR.MINOR.PATCH`), and published tags must never be moved.",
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

Containers for Python, Java, or Node often weigh 500 MB to 1 GB because they pack an entire language runtime and OS package manager. Because Go compiles to a single static binary, your production container only needs that binary and root TLS certificates.

Here is the entire runtime stage of a production Go \`Dockerfile\`:

\`\`\`dockerfile
FROM gcr.io/distroless/static-debian12
COPY app /app
ENTRYPOINT ["/app"]
\`\`\`

| Base Image | Approx. Size | Includes CA Certs | Includes Shell |
| :--- | :--- | :--- | :--- |
| \`golang:1.23\` | ~850 MB | Yes | Yes |
| \`alpine:3.20\` | ~8 MB | Optional | Yes |
| \`gcr.io/distroless/static-debian12\` | ~2 MB | Yes | No |
| \`scratch\` | 0 MB | No | No |

## Why distroless beats full OS images

A smaller image pulls faster during Kubernetes autoscaling and costs less to store. More importantly, \`distroless\` contains no shell (\`/bin/sh\`), no \`curl\`, and no package manager. If an attacker exploits a bug in your app, there are no OS tools inside the container to run.

## What scratch is missing

\`scratch\` is an empty image (0 bytes). While it works for simple binaries, it lacks root CA certificates and timezone data. Any outbound HTTPS call from your Go service will fail with \`x509: certificate signed by unknown authority\`.

> **Gotcha:** Use \`gcr.io/distroless/static-debian12\` instead of \`scratch\` unless you copy \`/etc/ssl/certs/ca-certificates.crt\` yourself. Distroless gives you CA certs and a non-root user out of the box.

Keep the Go compiler out of your final image and ship only your static binary on \`distroless\`.`,
    exercise: `You are writing a minimal runtime \`Dockerfile\` for a pre-compiled static Go binary named \`app\`.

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
      "Print each line with `fmt.Println`, escaping quotes in `ENTRYPOINT [\\\"/app\\\"]`.",
    ],
    keyTakeaway:
      "Ship static Go binaries in `distroless` images to cut container size to a few megabytes and remove shells from production.",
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

Your Go API rarely runs alone. Locally it needs Postgres, Redis, or a message broker, and asking every teammate to install and start those services by hand wastes hours. \`compose.yaml\` defines your whole stack in one file.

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

## Why depends_on alone is not enough

By default, \`depends_on: [postgres]\` only waits for the Postgres container to start, not for the database inside it to accept TCP connections. Your Go API starts in milliseconds, tries to connect, and crashes immediately. Pairing \`depends_on\` with \`condition: service_healthy\` holds your API until \`pg_isready\` passes.

## How service names become hostnames

Docker Compose creates a private virtual network for your stack. Inside that network, each service name becomes a DNS hostname. Your Go app connects to \`postgres:5432\`, not \`localhost:5432\`.

> **Gotcha:** Inside a container, \`localhost\` always means that specific container, not your laptop and not sibling containers. If your Go service dials \`localhost:5432\`, it will get connection refused.

Define healthchecks on backing services and point your Go config at the Compose service name.`,
    exercise: `You are verifying the service dependency mapping for a local Docker Compose stack where \`api\` waits for \`postgres\` on port \`5432\`.

1. Print the dependency line using \`fmt.Println\`.
2. Format it as \`service=api depends_on=postgres:5432\`.

\`\`\`
Expected output:
service=api depends_on=postgres:5432
\`\`\`

Notice how \`postgres\` is used as the hostname rather than \`localhost\`.`,
    hints: [
      "In Docker Compose, services reach each other using their service name as the hostname.",
      "Use `fmt.Println` to output the exact key-value string.",
      "Print `\"service=api depends_on=postgres:5432\"`.",
    ],
    keyTakeaway:
      "Use Docker Compose healthchecks with `condition: service_healthy` and connect to sibling containers by service name, never `localhost`.",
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

A naive Go Dockerfile copies the source code into a \`golang:1.23\` image (around 850 MB), runs \`go build\`, and ships the whole thing including the compiler, source, and build cache. The final image is hundreds of megabytes for a binary that is 10 MB.

A **multi-stage build** solves this by separating the build environment from the runtime environment. Stage one compiles; stage two copies only the compiled binary into a minimal base image.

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

The final image ships nothing from Stage 1. No Go toolchain, no source, no module cache.

## Why go.mod and go.sum come first

Docker layer caching works by detecting whether the input to each step changed. If you \`COPY . .\` and then \`go mod download\`, any change to any source file invalidates the download layer and forces Docker to fetch all dependencies again.

Copying \`go.mod\` and \`go.sum\` first, running \`go mod download\`, then copying the rest of the source means only a change to \`go.mod\` or \`go.sum\` triggers a dependency download. Source-only changes skip straight to the \`go build\` step.

| Step | Why |
| :--- | :--- |
| \`COPY go.mod go.sum ./\` | Cache-friendly dependency layer |
| \`RUN go mod download\` | Fetch modules before source changes |
| \`COPY . .\` | Source changes only invalidate this layer |
| \`CGO_ENABLED=0 go build -ldflags="-s -w"\` | Static binary, stripped symbols |

> **Rule of thumb:** Copy only what changes least first. The layering order is a performance contract between you and your CI cache.

Stage one compiles; stage two ships. Keep the compiler out of production.`,
    exercise: `Print the two \`FROM\` stages of a multi-stage Go Dockerfile.`,
    hints: ["Print `FROM golang:1.23 AS builder` and `FROM gcr.io/distroless/static-debian12`."],
    keyTakeaway: "Copy `go.mod` and `go.sum` and run `go mod download` *before* `COPY . .` so Docker caches dependencies.",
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

Running a Go binary in a container is straightforward. Running it in Kubernetes reliably requires three things the binary must actively support: health probes, graceful shutdown, and memory limits that agree with Go's garbage collector.

**Liveness and readiness probes** are HTTP endpoints you expose on your service. Kubernetes hits the liveness endpoint periodically to decide whether to restart the pod, and the readiness endpoint to decide whether to send traffic to it. A common pattern is a single handler at \`/healthz\` for liveness and \`/readyz\` for readiness.

\`\`\`go
http.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(http.StatusOK)
})
http.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
    // return 503 until database is connected
    w.WriteHeader(http.StatusOK)
})
\`\`\`

## Why you need both a liveness and a readiness probe

The liveness probe answers: "Is this process healthy or should I restart it?" A deadlocked or panicking service might still serve \`200 OK\` on liveness for a while.

The readiness probe answers: "Is this pod ready to accept traffic?" A pod that has started but has not yet connected to the database or loaded a large config file should return \`503\` from \`/readyz\`. Kubernetes stops routing new requests to it until it recovers.

| Probe | Triggers | Action |
| :--- | :--- | :--- |
| Liveness | Returns error or times out | Kubernetes restarts the pod |
| Readiness | Returns error | Kubernetes removes pod from load balancer |
| Startup | Used during slow initialization | Delays liveness checks |

## Pairing GOMEMLIMIT with Kubernetes memory limits

Kubernetes sets a hard memory cgroup limit on each pod. When the Go heap grows past the limit, the kernel OOM-kills the process without warning. Setting \`GOMEMLIMIT\` to roughly 80% of the pod's memory limit gives Go's GC a chance to run before hitting the hard cgroup wall.

> **Gotcha:** Always pair Kubernetes resource limits with \`GOMEMLIMIT\`. Without it, raising \`GOGC\` to cut GC CPU usage can cause your pod to be OOM-killed during traffic spikes.

Handle \`SIGTERM\`, expose \`/healthz\` and \`/readyz\`, and set \`GOMEMLIMIT\` before deploying to Kubernetes.`,
    exercise: `Serve \`/healthz\` returning \`200 OK\` and print \`200\`.`,
    hints: ["Use `httptest.NewRecorder()` on `/healthz`."],
    keyTakeaway: "Always pair Kubernetes memory limits with Go's `GOMEMLIMIT` (~80% of pod limit) and graceful `SIGTERM` shutdown.",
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

Kubernetes YAML is verbose. A production deployment for one Go service can easily span five or six YAML files for the Deployment, Service, ConfigMap, HorizontalPodAutoscaler, Ingress, and ServiceAccount. Helm packages all of that into a single versioned **chart** and lets you parameterize it per environment.

Helm is itself written in Go and uses Go's \`text/template\` engine to render manifests. That means the template syntax you learned in Go standard library is exactly the syntax inside Helm chart templates.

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

## Installing and upgrading with one command

\`helm upgrade --install api ./chart -f values-prod.yaml\` does an atomic apply of your entire manifest set. If the deployment fails (pod crash loops, probe fails), Helm can roll back with \`helm rollback api\`.

| Command | What it does |
| :--- | :--- |
| \`helm install api ./chart\` | First-time install |
| \`helm upgrade api ./chart\` | Update a running release |
| \`helm upgrade --install\` | Install if absent, upgrade if present |
| \`helm rollback api 1\` | Roll back to revision 1 |

## Managing secrets

Do not store secrets in \`values.yaml\`. Use Kubernetes Secrets directly, sealed-secrets, or an external secret store like AWS Secrets Manager. Helm charts should reference a secret name, not the secret value itself.

> **Why it matters:** A Helm chart lets you promote the exact same manifests from dev to staging to production by passing a different \`values-<env>.yaml\` file. The template logic stays in one place and there is no drift between environments.

Helm uses Go \`text/template\`, so Go developers already know its syntax before reading the documentation.`,
    exercise: `Render a Go \`text/template\` (the exact engine Helm uses!) for \`replicas: 3\`.`,
    hints: ["Import `\"text/template\"`.", "Execute `replicas: {{.Replicas}}`."],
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

A pull request that passes tests locally but fails in production is usually missing a step that only runs in CI. A solid Go pipeline catches format drift, vet findings, race conditions, and known vulnerabilities before a single line of code reaches \`main\`.

These four commands form the minimum bar for a production Go CI pipeline, in the order they should run:

| Step | Command | What it catches |
| :--- | :--- | :--- |
| Formatting | \`gofmt -l .\` | Files that differ from \`gofmt\` output |
| Static analysis | \`go vet ./...\` | Suspicious constructs the compiler accepts but are almost always bugs |
| Tests with race detector | \`go test -race ./...\` | Data races that only appear under concurrent load |
| Vulnerability check | \`govulncheck ./...\` | Known CVEs in your dependencies |

## Why -race belongs in CI

The race detector is not on by default because it adds a 5x to 10x runtime overhead. That is acceptable in a CI pipeline but not in production. Races that your laptop missed because you have fewer cores often surface on a CI machine with 8 or 16 cores under load.

A data race produces undefined behavior: the same read might return different values depending on scheduling. The race detector catches over 90% of them. Run it in CI, always.

## golangci-lint adds more checks in one pass

\`go vet\` runs the checks the Go team considers reliable. \`golangci-lint run\` runs dozens more linters in one pass: unused parameters, error return values that are silently discarded, potential nil dereferences, and more. Configure it in \`.golangci.yml\` and add it after \`go vet\`.

> **Rule of thumb:** A PR that changes a \`go.sum\` file should always trigger \`govulncheck\`. A new dependency might bring in a transitive module with a known CVE.

## CD: build once, deploy the same binary

Your CI pipeline should build one binary and tag it with the Git commit SHA. That exact binary gets promoted through dev, staging, and production. Rebuilding on each environment introduces environment-specific differences and breaks the guarantee that "it passed in staging" means anything.

Run \`gofmt\`, \`go vet\`, \`go test -race\`, and \`govulncheck\` on every pull request. Ship the same binary the pipeline tested.`,
    exercise: `Print the 4 core Go CI pipeline steps in order.`,
    hints: ["Loop over a slice of the 4 commands and print them."],
    keyTakeaway: "Run `gofmt`, `go vet`, `go test -race`, and `govulncheck` on every pull request.",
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

Every Go repository benefits from automatic checks on every pull request. Without them, a developer merges a formatting change that breaks the build on a different OS, or a dependency update brings in a vulnerability nobody noticed. GitHub Actions runs your pipeline in the cloud on every push with zero infrastructure to manage.

The official Go action reads the Go version directly from \`go.mod\` and caches the module download and build cache automatically:

\`\`\`yaml
- uses: actions/setup-go@v5
  with:
    go-version-file: go.mod
    cache: true
\`\`\`

That single step replaces manual version pinning and cache configuration that used to take ten lines.

## A minimal but complete Go CI workflow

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

This runs on every push and every pull request. The \`-race\` flag catches data races that only appear under concurrent load, which is exactly what CI is for.

## Why go-version-file beats a hardcoded version

Pinning \`go-version: "1.23"\` in the workflow means updating Go requires editing both \`go.mod\` and the workflow file. Using \`go-version-file: go.mod\` reads the \`go\` directive from your module file and uses that version. One update in one place keeps everything consistent.

## Adding lint and vulnerability scanning

\`\`\`yaml
- name: Lint
  uses: golangci/golangci-lint-action@v6
  with:
    version: latest

- name: Vulnerability check
  run: go install golang.org/x/vuln/cmd/govulncheck@latest && govulncheck ./...
\`\`\`

> **Rule of thumb:** Keep the CI workflow fast enough that developers run it in their heads before pushing. A pipeline that takes 15 minutes discourages small, clean commits. \`go test -race ./...\` on a fresh module with no external services typically finishes in under 2 minutes.

## Matrix builds catch OS-specific bugs

Go code that uses \`filepath.Join\` or \`os.TempDir\` behaves differently on Windows and Linux. A matrix build runs the same workflow on \`ubuntu-latest\`, \`macos-latest\`, and \`windows-latest\` with one addition:

\`\`\`yaml
strategy:
  matrix:
    os: [ubuntu-latest, windows-latest]
runs-on: \${{ matrix.os }}
\`\`\`

Add a matrix when your package touches the filesystem, processes paths, or ships a CLI that users run on their own machines.`,
    exercise: `Print the \`actions/setup-go@v5\` step name and version file config.`,
    hints: ["Print `uses: actions/setup-go@v5` and `go-version-file: go.mod`."],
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

Many enterprises already run Jenkins and cannot migrate to GitHub Actions overnight. Jenkins works fine for Go projects; it just requires you to be more explicit about the build environment and to avoid the pitfalls of a shared build server where multiple Go versions coexist.

The cleanest approach is to run each stage inside an official Go Docker image. This gives you a reproducible environment regardless of what Go version is installed on the Jenkins agent.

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

\`golang:latest\` changes without warning. A new Go release might introduce a vet check that breaks your build on a Monday morning. Pin to a specific minor version like \`golang:1.23\` and update it deliberately after reviewing the release notes.

## Caching modules across builds

By default, every Jenkins build inside a container downloads all dependencies from scratch. The \`args '-v /root/go/pkg:/go/pkg'\` line mounts a persistent volume on the host into the container's module cache directory. Downloads happen once and subsequent builds reuse them.

| Approach | Build time | Isolation |
| :--- | :--- | :--- |
| No cache mount | Slow (re-downloads every run) | Perfect |
| Shared volume mount | Fast | Shared across jobs |
| Jenkins Artifact Cache plugin | Fast | Configurable per job |

## Running the race detector in CI only

The race detector adds 5-10x runtime overhead. Add a dedicated \`Test-Race\` stage that only runs on pull request builds, not on every commit to a feature branch:

\`\`\`groovy
stage('Race Check') {
  when { changeRequest() }
  steps { sh 'go test -race ./...' }
}
\`\`\`

> **Gotcha:** Jenkins workspaces on shared agents accumulate stale build artifacts. Add \`cleanWs()\` in a \`post { always {} }\` block or your Docker layer cache will grow unbounded and eventually fill the disk.

Use a pinned \`golang:1.23\` image, mount the module cache, and clean the workspace after every build.`,
    exercise: `Print a declarative Jenkins Go test stage command.`,
    hints: ["Print `sh 'go test -race ./...'`."],
    keyTakeaway: "Run Jenkins Go stages inside official pinned `golang:1.23` containers for reproducibility.",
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

GitLab CI runs your pipeline inside Docker containers defined in \`.gitlab-ci.yml\`. For Go projects, the key concerns are picking the right image, caching the module download so you do not pay for it on every pipeline run, and running the race detector.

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

By default, \`GOPATH\` points to \`/root/go\` inside the container. That directory is wiped between pipeline runs because the container is destroyed. Setting \`GOPATH\` to a path under \`\${CI_PROJECT_DIR}\` puts the module cache inside the project directory, which GitLab can persist as a named cache between runs.

The \`cache.key\` using the branch name means feature branches get their own module cache. That prevents a dependency upgrade on one branch from affecting parallel pipelines on other branches.

## Merge request pipelines catch regressions early

Add \`rules\` to run heavier checks only on merge requests:

\`\`\`yaml
race-test:
  stage: test
  script: go test -race -timeout 5m ./...
  rules:
    - if: \$CI_MERGE_REQUEST_ID
\`\`\`

> **Gotcha:** GitLab CI variables that contain a \`\$\` need to be escaped as \`\$\$\` when used inside a \`script\` block, because YAML and shell both interpret \`\$\`. This catches people who copy Bash scripts directly into \`script\` blocks.

## Storing the binary as an artifact

The \`artifacts.paths\` block makes the compiled \`app\` binary available to download from the GitLab UI and to later pipeline stages. A deploy stage can pick it up without rebuilding:

\`\`\`yaml
deploy:
  stage: deploy
  needs: [build]
  script: scp app user@server:/opt/api/app
\`\`\`

Cache the module directory under \`\${CI_PROJECT_DIR}/.go/pkg/mod\` and run \`go test -race ./...\` on every merge request.`,
    exercise: `Print the GitLab CI \`image: golang:1.23\` and \`script: go test -race ./...\`.`,
    hints: ["Print both YAML lines."],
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

A service that reads its database URL from a hardcoded string cannot be tested without touching a production database, cannot be deployed to multiple environments, and leaks credentials into source control. Reading configuration from environment variables at startup solves all three problems with no extra libraries.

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

## Fail fast on missing required variables

Optional config has a default. Required config should cause the program to exit immediately with a clear error:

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

A service that starts silently with a missing database URL will crash on first use with a confusing error. Failing at startup gives you a clear, actionable message during deployment.

## Parse and validate config once at startup

Pull every environment variable in \`main()\` before starting any goroutines. Store the results in a \`Config\` struct and pass it through to the layers that need it:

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
| Required | \`requireEnv\` | Crash at startup with a clear message |
| Optional with default | \`getEnvOrDefault\` | Sensible behavior in dev without overhead |
| Feature flag | \`os.Getenv("FLAG") == "true"\` | Zero dependencies |

> **Why it matters:** A \`Config\` struct makes your program's external surface explicit. Any test that needs a non-default value passes a struct literal. No global state, no \`os.Setenv\` in tests, no race between test goroutines.

Read \`os.Getenv\` or \`os.LookupEnv\` exactly once per variable, validate at startup, fail fast on missing required values.`,
    exercise: `Write \`getEnvOrDefault(key, def string) string\` using \`os.LookupEnv\` and print \`PORT=8080\`.`,
    hints: ["Return `v` when `ok` is true, else `def`."],
    keyTakeaway: "Parse and validate all environment config once at startup in `main()`—fail fast on missing required vars.",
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

A Go binary compiled with \`CGO_ENABLED=0\` is a self-contained executable that runs on any Linux host with no runtime installed. That property fits every major cloud deployment model: serverless functions, managed containers, Kubernetes clusters, and plain VMs.

| Platform | Go deployment model | Cold start |
| :--- | :--- | :--- |
| AWS Lambda | Static binary as custom runtime (\`provided.al2023\`) | Under 20 ms |
| Google Cloud Run | Container image (distroless or scratch) | Under 200 ms |
| Fly.io | Container image | Under 500 ms |
| Kubernetes (EKS/GKE/AKS) | Container image | Immediate (always running) |
| Systemd on a VM | Binary copied to server | Immediate |

## Listening on the right port

Serverless platforms and managed container services assign the HTTP port dynamically through the \`PORT\` environment variable. A service that hardcodes \`8080\` will fail on Cloud Run, Fly.io, or Heroku:

\`\`\`go
port := os.Getenv("PORT")
if port == "" {
    port = "8080"
}
http.ListenAndServe(":"+port, mux)
\`\`\`

Always bind to \`0.0.0.0\` (the default when you omit the host) rather than \`127.0.0.1\`. A container that only listens on loopback cannot receive traffic from outside itself.

## Serverless vs. always-on containers

Serverless (Lambda, Cloud Run) spins your binary up on demand and shuts it down when idle. This is cost-effective for sporadic workloads but introduces cold starts. Go cold starts are fast (under 20 ms on Lambda with \`arm64\`) because there is no JVM or Node.js to warm up.

Always-on containers (Kubernetes, ECS Fargate) keep your binary running. They cost more when idle but have zero cold-start latency. The tradeoff is purely about traffic patterns and cost tolerance.

> **Gotcha:** Cloud Run, App Engine, and Lambda all send \`SIGTERM\` before killing your container. If your server does not catch \`SIGTERM\` and drain in-flight requests, the platform kills it mid-request after a grace period. Handle shutdown with \`signal.NotifyContext\` and \`srv.Shutdown(ctx)\`.

## One binary for all environments

Build once in CI and promote the same binary (or container image) through dev, staging, and production. Environment-specific behavior comes from environment variables, not from different builds. This guarantees that "it passed in staging" is a meaningful statement.

Listen on \`\$PORT\`, handle \`SIGTERM\` gracefully, and promote one artifact through every environment.`,
    exercise: `Read \`PORT\` with fallback \`8080\` (Cloud Run / Heroku standard) and format \`":8080"\`.`,
    hints: ["Format `\":\" + port`."],
    keyTakeaway: "Listen on `0.0.0.0:$PORT` so your Go container works on Cloud Run, Fly.io, and Kubernetes seamlessly.",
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

AWS is where many Go services run in production. Go fits two AWS compute models especially well: AWS Lambda for event-driven functions and ECS Fargate for long-running HTTP services. Both use the same static binary you already know how to build.

## AWS Lambda with the custom runtime

Lambda's \`provided.al2023\` runtime expects a file named \`bootstrap\` in the deployment package. You compile your Go binary to that name:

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

The \`aws-lambda-go\` SDK handles the Lambda invocation protocol. Your handler receives an event struct and returns a response struct. Cold starts on \`arm64\` with a stripped binary are typically under 20 ms.

## ECS Fargate for HTTP services

Fargate runs your container image without managing EC2 instances. The deployment path is: build a container image, push it to ECR, update the ECS service:

\`\`\`bash
aws ecr get-login-password | docker login --username AWS --password-stdin \${ECR_REGISTRY}
docker build -t my-api .
docker tag my-api:latest \${ECR_REGISTRY}/my-api:latest
docker push \${ECR_REGISTRY}/my-api:latest
aws ecs update-service --cluster prod --service my-api --force-new-deployment
\`\`\`

## Credentials with aws-sdk-go-v2

The Go AWS SDK v2 uses the standard credential chain: environment variables, shared credentials file, EC2 instance metadata, and ECS task role. In production, always attach an IAM role to the Lambda function or ECS task instead of hardcoding credentials.

\`\`\`go
cfg, err := config.LoadDefaultConfig(context.Background())
if err != nil {
    log.Fatal(err)
}
s3Client := s3.NewFromConfig(cfg)
\`\`\`

> **Why it matters:** IAM roles scoped to the minimum required permissions mean a compromised container cannot read S3 buckets it has no business accessing. Never store AWS credentials in environment variables or config files in production.

Use \`provided.al2023\` with \`arm64\` for Lambda and ECS Fargate with distroless containers for HTTP services.`,
    exercise: `Print the AWS Lambda Go bootstrap binary build command (\`GOOS=linux GOARCH=arm64 go build -o bootstrap\`).`,
    hints: ["Print `GOOS=linux GOARCH=arm64 go build -tags lambda.norpc -o bootstrap .`."],
    keyTakeaway: "Go on AWS Lambda (`provided.al2023` + `arm64` Graviton) delivers sub-20ms cold starts.",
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

Google wrote Go and uses it internally for infrastructure projects including Kubernetes, Docker, and many internal services. As a result, Go has first-class support across Google Cloud Platform, with official client libraries, Cloud Buildpacks that detect and build Go projects automatically, and tight integration with Cloud Run's scale-to-zero model.

## Cloud Run: the fastest path to production

Cloud Run builds your container from source and deploys it with a single command:

\`\`\`bash
gcloud run deploy api \\
  --source . \\
  --region us-central1 \\
  --allow-unauthenticated
\`\`\`

Under the hood this runs Cloud Build, builds a container image using the Go Buildpack (no Dockerfile required), pushes it to Artifact Registry, and deploys it to Cloud Run. The service gets a public HTTPS URL automatically.

Cloud Run scales to zero when there is no traffic, so you pay only for actual request processing time. The minimum billing unit is 100 ms. A Go service that processes 100,000 requests per month at 10 ms each costs a fraction of a cent.

| Feature | How it works in Cloud Run |
| :--- | :--- |
| HTTPS | Automatic, managed by Google |
| Scaling | 0 to N instances based on request rate |
| Port | Read from \`PORT\` environment variable |
| Auth | Google IAM or \`--allow-unauthenticated\` |

## GKE for persistent workloads

Cloud Run is ideal for stateless HTTP services. When you need persistent connections, background goroutines, or more control over networking, Google Kubernetes Engine is the next step. GKE Autopilot removes node management entirely and charges per pod rather than per node.

\`\`\`bash
gcloud container clusters create-auto prod --region us-central1
kubectl apply -f deployment.yaml
\`\`\`

## Using Google Cloud client libraries

The \`cloud.google.com/go\` packages authenticate using Application Default Credentials. On Cloud Run and GKE, your service account is attached automatically with no credential files needed.

\`\`\`go
client, err := storage.NewClient(ctx)
// uses the Cloud Run service account automatically
\`\`\`

> **Why it matters:** Application Default Credentials mean the same code works locally (using your developer credentials from \`gcloud auth application-default login\`) and in production (using the service account), with no environment-specific branching.

Use Cloud Run for stateless HTTP services and GKE Autopilot when you need persistent background work or fine-grained pod scheduling.`,
    exercise: `Print the \`gcloud run deploy\` command for a containerized Go service.`,
    hints: ["Print `gcloud run deploy api --source . --region us-central1`."],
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

Azure Container Apps and Azure Kubernetes Service both run Go containers without modification. The deployment path mirrors other clouds: build a container image, push it to Azure Container Registry (ACR), and deploy. Azure's Go SDK uses a credential chain that works seamlessly from your laptop to production.

## Azure Container Apps: the simplest path

Container Apps is Azure's managed serverless container platform. It handles HTTPS, scaling, and infrastructure:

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

The \`--source .\` flag on \`az containerapp up\` builds directly from source without a separate ACR push step, similar to Cloud Run's behavior.

## AKS for full Kubernetes control

Azure Kubernetes Service gives you a managed Kubernetes control plane with Azure-managed nodes. For production workloads that need fine-grained networking policies, persistent volumes, or advanced scheduling, AKS is the right choice.

| Service | Best fit | Scaling |
| :--- | :--- | :--- |
| Container Apps | Stateless HTTP, event-driven | Scale to zero |
| AKS | Complex workloads, persistent state | Cluster autoscaler |
| Azure Functions | Short-lived event handlers | Serverless |

## Authenticating with Managed Identity

Never store Azure credentials in your Go binary or environment variables. Azure Managed Identity attaches a service principal to your Container App or AKS pod, and the Go SDK picks it up automatically:

\`\`\`go
cred, err := azidentity.NewDefaultAzureCredential(nil)
if err != nil {
    log.Fatal(err)
}
client, err := armstorage.NewAccountsClient(subscriptionID, cred, nil)
\`\`\`

\`NewDefaultAzureCredential\` tries multiple credential sources in order: environment variables, Managed Identity, Azure CLI, and others. The same code runs locally (using your CLI login) and in production (using Managed Identity) with no changes.

> **Why it matters:** Managed Identity means no rotation schedule, no secrets in Key Vault for your own service, and no risk of credentials being leaked in logs or crash dumps.

Use Managed Identity for all Azure SDK calls, Container Apps for stateless services, and AKS when you need Kubernetes-native features.`,
    exercise: `Print the \`az containerapp up\` deployment command.`,
    hints: ["Print `az containerapp up --name api --source .`."],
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

A Go service that writes logs with \`fmt.Println\` produces strings that are hard to query in a log aggregation system. When an alert fires at 3 AM, you want to filter logs by request ID, user ID, or error code, not scroll through paragraphs of unstructured text.

Go 1.21 added \`log/slog\` to the standard library, bringing structured logging with no external dependencies.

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

Each field is a key-value pair that your log aggregation system (Datadog, Loki, Cloud Logging) can index and query.

## Why containers should log to stdout

Log files inside containers are a maintenance problem. The container filesystem is ephemeral, files grow unbounded, and you need to run a sidecar or agent to ship them out. The idiomatic approach is to write to \`os.Stdout\` and let the container runtime (Docker, Kubernetes) forward the stream to your log platform.

Kubernetes collects \`stdout\` and \`stderr\` from every container automatically. No log agent to configure, no rotation policy, no disk fill.

| Destination | Management | Retention |
| :--- | :--- | :--- |
| \`os.Stdout\` to Loki or Datadog | None (platform handles it) | Configured in the platform |
| File inside container | Manual rotation, sidecar | Lost when pod restarts |
| Syslog | Infrastructure dependency | Server config |

## Adding context to every log line

A request ID on every log line makes it possible to trace a single user request through hundreds of log entries. The pattern is to add the request ID to a logger stored in the request context, then pull it back out in handlers:

\`\`\`go
logger := slog.With("request_id", requestID)
ctx = context.WithValue(ctx, loggerKey, logger)
\`\`\`

> **Why it matters:** A log line that says \`"error connecting to database"\` tells you something is wrong. A log line that also says \`"request_id":"a1b2c3"\` lets you find the five other log lines from that exact request and reconstruct exactly what happened.

## Log levels keep noise down

Use \`slog.Debug\` for per-request details you only want during active debugging, \`slog.Info\` for normal operations, \`slog.Warn\` for degraded but non-critical conditions, and \`slog.Error\` for failures that need attention. Set the minimum level with an environment variable:

\`\`\`go
level := slog.LevelInfo
if os.Getenv("LOG_LEVEL") == "debug" {
    level = slog.LevelDebug
}
handler := slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: level})
\`\`\`

Write structured JSON to \`os.Stdout\`, add a request ID on every log line, and configure the minimum level through an environment variable.`,
    exercise: `Log a structured JSON line with \`slog.NewJSONHandler\` containing \`"service", "api"\`.`,
    hints: ["Write to a `bytes.Buffer` and print `buf.String()`."],
    keyTakeaway: "Emit structured JSON logs to stdout with `log/slog`—never manage rotating log files inside containers.",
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

Logs tell you what happened. Metrics tell you how your system is doing right now. Prometheus is a time-series database that scrapes \`/metrics\` endpoints at regular intervals, stores the data, and lets you query it. It is itself written in Go, and the official Go client library integrates with minimal boilerplate.

The three metric types you use most:

| Type | Use it for | Example |
| :--- | :--- | :--- |
| Counter | Things that only go up | Total HTTP requests, errors, bytes sent |
| Gauge | Values that go up and down | Active connections, queue depth, memory in use |
| Histogram | Distributions with percentiles | Request duration, response size |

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

## The /metrics endpoint

Calling \`promhttp.Handler()\` creates an HTTP handler that returns all registered metrics in Prometheus text format. Mount it on a separate admin port or behind authentication so it is not publicly reachable:

\`\`\`go
adminMux := http.NewServeMux()
adminMux.Handle("/metrics", promhttp.Handler())
go http.ListenAndServe("127.0.0.1:9090", adminMux)
\`\`\`

## RED metrics cover most HTTP services

The RED method (Rate, Errors, Duration) gives you three dashboards and alerts that answer the most common questions about an HTTP service:

- **Rate**: How many requests per second is the service handling?
- **Errors**: What fraction of requests are failing?
- **Duration**: How long are requests taking at the 50th, 95th, and 99th percentile?

A histogram metric covers Duration automatically. A counter with a label for the HTTP status code covers Rate and Errors together.

> **Why it matters:** A counter that shows 500 errors spiked at 14:32 is worth more than a page of logs during an incident. Graphs answer "when did this start?" in one look.

## Default Go runtime metrics

The \`prometheus/client_golang\` library also registers Go runtime metrics automatically: garbage collection pause time, goroutine count, heap memory, and CPU time. These arrive for free when you call \`promhttp.Handler()\`.

Instrument the RED metrics at the HTTP middleware layer, expose \`/metrics\` on a private admin port, and let Prometheus scrape it every 15 seconds.`,
    exercise: `Format a Prometheus text-exposition counter line \`http_requests_total{code="200"} 42\`.`,
    hints: ["Use `fmt.Printf` to output the Prometheus metric format."],
    keyTakeaway: "Expose RED metrics (Rate, Errors, Duration) at `/metrics` for Prometheus scraping.",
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

Prometheus stores metrics. Grafana displays them. The combination gives you live dashboards, historical graphs, and alerting rules without writing a single line of frontend code. Grafana queries Prometheus with PromQL, a functional query language designed for time-series data.

The two PromQL functions you use most:

\`\`\`promql
# Rate of HTTP requests over the last 5 minutes (per second)
rate(http_requests_total[5m])

# 95th percentile request duration
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))
\`\`\`

The \`rate()\` function converts a counter (which only goes up) into a per-second rate over the given time window. The \`histogram_quantile()\` function takes a histogram metric and computes the latency that 95% of requests fell below.

## Why percentiles beat averages

Suppose 1000 requests run in 10 ms and 10 requests run in 2000 ms. The average is about 29 ms. The p99 is 2000 ms. Those 10 slow requests belong to real users who experienced a two-second wait. Alerting on the p99 surfaces that problem; alerting on the average hides it.

| Query | What it shows |
| :--- | :--- |
| \`rate(http_requests_total[5m])\` | Requests per second |
| \`rate(http_errors_total[5m]) / rate(http_requests_total[5m])\` | Error rate as a fraction |
| \`histogram_quantile(0.95, rate(duration_bucket[5m]))\` | p95 latency |
| \`go_goroutines\` | Live goroutine count |

## Building a service dashboard

A useful Go service dashboard has four panels: request rate, error rate, p50/p95/p99 latency, and goroutine count. The goroutine count panel catches leaks: if it climbs without bound over hours, goroutines are piling up somewhere.

Grafana's panel editor has a query inspector that shows the raw PromQL results, which is useful for debugging dashboards that return unexpected values.

> **Gotcha:** \`histogram_quantile\` returns \`NaN\` when no data matches the selector. This often happens after a deployment when the metric name changed. Add \`or vector(0)\` to the query to display zero instead of an empty graph during gaps.

## Alerting on SLOs

A Service Level Objective is a target like "99% of requests complete in under 500 ms." Grafana can evaluate PromQL expressions on a schedule and fire an alert when the expression is true. Connect the alert to PagerDuty, Slack, or email.

\`\`\`promql
histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m])) > 0.5
\`\`\`

Build your first dashboard around rate, error rate, and p95 latency. Add goroutine count. Alert on p99, not on averages.`,
    exercise: `Print a PromQL query computing 95th percentile HTTP request duration.`,
    hints: ["Print `histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))`."],
    keyTakeaway: "Use `histogram_quantile(0.95, ...)` in Grafana to alert on tail latency, not averages.",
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

Logs and metrics answer "what happened" and "how often." Distributed tracing answers "why was this request slow?" When a user request touches an API gateway, three microservices, a database, and a cache, a trace shows you the full timeline with each step's duration, attributes, and any errors.

OpenTelemetry (OTel) is the industry standard for collecting traces, metrics, and logs behind a vendor-neutral SDK. You instrument your Go code once and export to Jaeger, Tempo, Datadog, Honeycomb, or any other backend by swapping an exporter.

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

Each \`span\` records its start time, end time, and any attributes you attach. When you pass \`ctx\` to child functions, their spans become children of the current one, building a tree.

## The three signals and when to use each

| Signal | Answers | Go package |
| :--- | :--- | :--- |
| Traces | Why was this request slow? | \`go.opentelemetry.io/otel/trace\` |
| Metrics | How is the system behaving overall? | \`go.opentelemetry.io/otel/metric\` |
| Logs | What exactly happened at this line? | \`log/slog\` with OTel bridge |

OTel can correlate all three by embedding a trace ID in log lines and metric exemplars.

## OTLP: one exporter, any backend

The OpenTelemetry Protocol (OTLP) is a standard wire format. Configure your Go service to export to an OTel Collector, and the Collector forwards data to whichever backend you chose. Swapping from Jaeger to Datadog means changing the Collector config, not the application code.

\`\`\`go
exporter, _ := otlptracehttp.New(ctx,
    otlptracehttp.WithEndpoint("otel-collector:4318"),
    otlptracehttp.WithInsecure(),
)
\`\`\`

> **Why it matters:** Proprietary SDKs lock you into a vendor. OTel lets you try three observability backends in a month without touching application code. That freedom is worth the slightly higher setup cost.

## Auto-instrumentation covers common libraries

Libraries like \`net/http\`, \`database/sql\`, \`gRPC\`, and popular ORMs have contrib packages that instrument them automatically. Wrapping your HTTP mux with \`otelhttp.NewHandler\` adds trace context propagation and span creation for every request with two lines.

Instrument at the HTTP middleware and database layers first, export via OTLP, and add span attributes on the paths where latency questions arise.`,
    exercise: `Create a \`SpanEvent\` struct with service name and duration and print \`otel: api 12ms\`.`,
    hints: ["Format `\"otel: \" + svc + \" 12ms\"`."],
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
    explanationMarkdown: `# Deployment strategies\n\n- **Rolling**: replaces pods gradually with readiness checks.\n- **Blue/Green**: switches router traffic from Blue to Green instantaneously.\n- **Canary**: routes 5% of traffic to the new binary and compares error/latency metrics before full rollout.`,
    exercise: `Simulate a 10% canary router sending IDs \`0..9\` where \`id % 10 == 0\` routes to \`v2\`.`,
    hints: ["Check `if id%10 == 0 { canary++ }`."],
    keyTakeaway: "Combine canary deployments with automated error-rate checks and graceful `SIGTERM` draining.",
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
