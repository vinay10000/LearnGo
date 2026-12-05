import type { Lesson } from "@/types/curriculum";

export const MODULE_38_LESSONS: Lesson[] = [
  {
    id: "38-01",
    moduleId: "38-docker-for-go-developers",
    title: "From a Go Binary to a Container Image",
    slug: "from-a-go-binary-to-a-container-image",
    explanationMarkdown: `# From a Go Binary to a Container Image

Your Go service runs fine on your laptop. Then you copy it to a server with no Go installed and it cannot start. A container image fixes that. The image carries your built program and everything that program needs at run time.

Build means the compiler turns your source into one binary file. A container image is a saved pack Docker can start on any machine. The image needs no Go installed.

| Step | Command | What it proves |
| :--- | :--- | :--- |
| 1 | \`CGO_ENABLED=0 go build -o app .\` | the code builds into one file |
| 2 | copy \`app\` into the image | the image holds only the binary |
| 3 | \`ENTRYPOINT\` runs \`/app/app\` | the binary is the main process |

\`\`\`go
steps := []string{
	"CGO_ENABLED=0 go build -o app .",
	"copy the binary into the image",
	"entrypoint starts the binary as PID 1",
}
\`\`\`

## What the image carries

An image carries files in layers. A layer is one step that adds or changes files. The first layers can hold the base system. A later layer can hold your binary at \`/app/app\`. Docker starts the copied binary and stops there.

The image does not carry your source folder. It does not carry your editor files. It does not carry the Go tool chain unless you put it there. That is good news. Less in the image means less to break and less to download.

## Why you build before you copy

You build on a machine that has Go. The run machine only needs Docker. That split is the whole point of the image. Build once, then run the same file anywhere.

\`CGO_ENABLED=0\` tells Go to build with no C library calls. C is another language that some Go packages can call. With the value \`0\`, the binary is static. Static means the binary calls nothing outside itself. A static binary runs in an almost empty image. Lesson 10 shows why that matters.

> **Gotcha:** If you copy the whole project folder into the image and build there, the image grows and the build can fail on the run server. Build the binary first, then copy the one file.

## What ENTRYPOINT does to signals

\`ENTRYPOINT\` names the program Docker runs when the container starts. PID 1 is the first process inside the container. If your binary is PID 1, a stop signal from Docker reaches your Go code. Your code can shut down cleanly and close its database links.

Write the entrypoint in exec form, as a list with no shell. The shell form runs a shell first. The shell can swallow the stop signal. Then Docker waits, then Docker kills the process after a timeout. Exec form keeps your binary as PID 1.

Build the binary first, copy only that file, and run it directly as PID 1.`,
    exercise: `Your Go service builds on your laptop but fails on a clean server. Write the three build steps as a numbered list and print the image command.

1. Set \`steps\` to the three step strings shown in the lesson, in order.
2. Print \`build steps for a Go binary:\` first.
3. Print each step as a number, a dot, a space, then the step text.
4. Print \`image cmd: /app/app\` last.

\`\`\`
Expected output:
build steps for a Go binary:
1. CGO_ENABLED=0 go build -o app .
2. copy the binary into the image
3. entrypoint starts the binary as PID 1
image cmd: /app/app
\`\`\``,
    hints: [
      "Think of the flow in order: build the binary, copy the file, then run it as PID 1.",
      "A range loop over a []string with the index gives you the number: `for i, s := range steps`.",
      "Print with `fmt.Printf(\"%d. %s\\n\", i+1, s)`, then print the image cmd line with `fmt.Println`.",
    ],
    keyTakeaway:
      "Build the binary first, copy only that file into the image, and run it directly as PID 1.",
    starterCode: `package main

import "fmt"

func main() {
	steps := []string{
		"CGO_ENABLED=0 go build -o app .",
		// TODO: add the copy step and the entrypoint step
	}

	fmt.Println("build steps for a Go binary:")
	// TODO: print each step numbered from 1
	fmt.Println("1. " + steps[0])
	// TODO: print the image cmd line
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	steps := []string{
		"CGO_ENABLED=0 go build -o app .",
		"copy the binary into the image",
		"entrypoint starts the binary as PID 1",
	}

	fmt.Println("build steps for a Go binary:")
	for i, s := range steps {
		fmt.Printf("%d. %s\\n", i+1, s)
	}
	fmt.Println("image cmd: /app/app")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the build step as step 1",
        type: "stdout_contains",
        expected: "1. CGO_ENABLED=0 go build -o app .",
      },
      {
        id: "t2",
        description: "Prints the entrypoint step and the image command",
        type: "stdout_contains",
        expected: "3. entrypoint starts the binary as PID 1",
      },
    ],
  },
  {
    id: "38-02",
    moduleId: "38-docker-for-go-developers",
    title: "Writing Your First Dockerfile",
    slug: "writing-your-first-dockerfile",
    explanationMarkdown: `# Writing Your First Dockerfile

You have a Go service that works with \`go run .\`. Now you need the same service to run on a server where Go is not installed. A Dockerfile is the recipe that tells Docker how to pack your program into an image. Five short lines are enough for a first version.

A Dockerfile is a plain text file named \`Dockerfile\` with no extension. Each line is one instruction. Docker reads the file top to bottom and runs each line once during the build. The order of the lines controls how fast later builds are. Lesson 4 explains why order matters so much.

| Line | Job |
| :--- | :--- |
| \`FROM golang:1.23\` | pick the base image with Go installed |
| \`WORKDIR /src\` | set the folder for the next lines |
| \`COPY go.mod go.sum ./\` | copy the module files first |
| \`RUN go build -o /app/app .\` | build the binary at \`/app/app\` |
| \`EXPOSE 8080\` | document the port the service uses |
| \`CMD ["/app/app"]\` | run the binary when the container starts |

## What FROM and WORKDIR do

\`FROM\` names the base image. A base image is the starting pack of files that later layers add to. \`golang:1.23\` holds Go 1.23 and a Linux system. Your service then builds inside that pack.

\`WORKDIR\` sets the current folder. Later \`COPY\` and \`RUN\` lines use this folder if they give a path with no folder of their own. \`/src\` is the folder where your code lands inside the image.

## Why go.mod and go.sum go first

\`go.mod\` lists your module and its dependencies. A dependency is a package your code imports from outside your module. \`go.sum\` holds the checksums of those packages. A checksum is a fingerprint that proves a file did not change.

Copy \`go.mod\` and \`go.sum\` before the full source. Docker can then reuse the download layer on the next build when only your code changed. You copy the rest of the project after that line.

> **Why it matters:** A slow build that takes five minutes on every small code change teaches you to skip the build. A fast build you trust gets run before every deploy.

## What EXPOSE and CMD do not do

\`EXPOSE\` only documents the port. It opens nothing on your host machine. Lesson 7 covers the port mapping that actually lets traffic in.

\`CMD\` sets the command that runs at container start. The list form \`["/app/app"]\` runs the binary directly, with no shell in between. Your binary stays PID 1 and gets the stop signal. A plain string form would run a shell first.

Write the base first, copy the module files, copy the code, build once, and end with the binary as the command.`,
    exercise: `A teammate needs a first Dockerfile for a Go service on port 8080. Print the seven Dockerfile lines in build order.

1. Store the seven lines in a string slice, from \`FROM\` to \`CMD\`.
2. Print each line on its own line with a range loop.
3. Keep \`EXPOSE 8080\` before the \`CMD\` line.

\`\`\`
Expected output:
FROM golang:1.23
WORKDIR /src
COPY go.mod go.sum ./
COPY . .
RUN go build -o /app/app .
EXPOSE 8080
CMD ["/app/app"]
\`\`\``,
    hints: [
      "Do not build the Dockerfile as one long string. Keep one line per slice entry so order stays clear.",
      "A range loop prints each entry in order: `for _, line := range lines`.",
      "The last entry needs escaped quotes in Go: `\"CMD [\\\"/app/app\\\"]\"`.",
    ],
    keyTakeaway:
      "FROM picks the base, WORKDIR sets the folder, module files copy before code, and CMD runs the binary directly.",
    starterCode: `package main

import "fmt"

func main() {
	lines := []string{
		"FROM golang:1.23",
		"WORKDIR /src",
		// TODO: add the COPY, RUN, EXPOSE, and CMD lines
	}

	for _, line := range lines {
		fmt.Println(line)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	lines := []string{
		"FROM golang:1.23",
		"WORKDIR /src",
		"COPY go.mod go.sum ./",
		"COPY . .",
		"RUN go build -o /app/app .",
		"EXPOSE 8080",
		"CMD [\\"/app/app\\"]",
	}

	for _, line := range lines {
		fmt.Println(line)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the build line for the binary",
        type: "stdout_contains",
        expected: "RUN go build -o /app/app .",
      },
      {
        id: "t2",
        description: "Prints the CMD line in exec form",
        type: "stdout_contains",
        expected: "CMD [\"/app/app\"]",
      },
    ],
  },
  {
    id: "38-03",
    moduleId: "38-docker-for-go-developers",
    title: "The .dockerignore File",
    slug: "the-dockerignore-file",
    explanationMarkdown: `# The .dockerignore File

Your first image build takes thirty seconds and uploads two gigabytes. Most of that weight is files your program never uses. A \`.git\` folder, old notes, and a \`node_modules\` folder all ride along. The \`.dockerignore\` file stops that waste before the build starts.

The build context is the folder you send to Docker. Docker reads the context, then runs your Dockerfile inside it. Everything in the context can be copied into the image. Everything you ignore stays on your machine. A big context slows every build, even the builds where nothing changed.

| Entry | What it keeps out |
| :--- | :--- |
| \`.git\` | the version control history of the project |
| \`*.md\` | notes and docs the binary never reads |
| \`bin/\` | old build output already on your disk |
| \`node_modules\` | front end packages, useless in a Go image |

## What an ignore line means

Each line names a file or a folder to leave out. The pattern \`*.md\` matches every file whose name ends in \`.md\`. The folder \`bin/\` matches the whole folder and all files inside it. The folder \`.git\` holds your commit history, which the running program never reads.

The rules work like \`.gitignore\` rules, but they apply only to the Docker build context. A file can be tracked by Git and still be ignored by Docker. The two files solve two different problems.

## Why context size hurts you twice

A large context costs time twice. First, Docker packs and uploads the files on every build. Second, any copy of the whole context into the image can change layer hashes. A hash is a fingerprint of file contents. A changed hash means a layer rebuilds.

The \`bin/\` entry stings in a special way. Old binaries in \`bin/\` can slide into the image and run by mistake. The program starts an old build and you debug code that is not in the image at all.

> **Gotcha:** Ignoring \`.env\` keeps secrets out of the image, but the container then has no config at start. Pass secrets at run time with an env file or a secret store. Lesson 6 covers run time config.

## What to leave in the context

Keep the files the build reads. For a Go service that is \`go.mod\`, \`go.sum\`, and the \`.go\` files. Test files can stay out of a release image too. The binary does not carry them either way.

Count your entries and know what each one excludes. A short ignore file you understand beats a long one copied from the internet. Four entries that cut the context to a tenth of its size already win most of the time.

Ignore what the binary never reads, keep the context small, and pass secrets at run time instead of baking them in.`,
    exercise: `A Go repo ships a two gigabyte context because docs, old binaries, and Git history all upload on every build. Print the ignore entries and their count.

1. Store the four entries \`.git\`, \`*.md\`, \`bin/\`, and \`node_modules\` in a slice.
2. Print \`\.dockerignore entries:\` first, then one entry per line.
3. Print \`count=\` followed by the number of entries.
4. Print the context note last.

\`\`\`
Expected output:
.dockerignore entries:
.git
*.md
bin/
node_modules
count=4
context note: only these files are sent to the builder
\`\`\``,
    hints: [
      "Every entry is one string. The star pattern `*.md` is just text in a Go string, no glob call needed.",
      "Print the header, loop the slice, then print the count with `fmt.Printf(\"count=%d\\n\", len(entries))`.",
      "The header line is `fmt.Println(\".dockerignore entries:\")`, and the note line comes after the count.",
    ],
    keyTakeaway:
      "The build context is what Docker uploads, so ignore everything the binary never reads.",
    starterCode: `package main

import "fmt"

func main() {
	entries := []string{
		".git",
		"*.md",
		// TODO: add bin/ and node_modules, then print count and note
	}

	fmt.Println(".dockerignore entries:")
	for _, e := range entries {
		fmt.Println(e)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	entries := []string{
		".git",
		"*.md",
		"bin/",
		"node_modules",
	}

	fmt.Println(".dockerignore entries:")
	for _, e := range entries {
		fmt.Println(e)
	}
	fmt.Printf("count=%d\\n", len(entries))
	fmt.Println("context note: only these files are sent to the builder")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the ignore header and entries",
        type: "stdout_contains",
        expected: ".dockerignore entries:",
      },
      {
        id: "t2",
        description: "Prints the entry count",
        type: "stdout_contains",
        expected: "count=4",
      },
    ],
  },
  {
    id: "38-04",
    moduleId: "38-docker-for-go-developers",
    title: "Image Layers and the Build Cache",
    slug: "image-layers-and-the-build-cache",
    explanationMarkdown: `# Image Layers and the Build Cache

You change one line in \`main.go\` and the full build runs again from the top. Three minutes pass while Docker downloads the same packages it downloaded an hour ago. The build cache exists to stop exactly that waste. Layers are the reason the cache works.

A layer is one instruction from your Dockerfile plus the file changes it made. Docker hashes each layer. A hash is a fingerprint of the instruction and its input files. If the fingerprint matches a layer from the last build, Docker reuses that layer and skips the work. That reuse is a cache hit.

| Layer | Instruction | Main change only | go.mod change |
| :--- | :--- | :--- | :--- |
| 1 | \`FROM golang:1.23\` | hit | hit |
| 2 | \`COPY go.mod go.sum ./\` | hit | rebuild |
| 3 | \`RUN go mod download\` | hit | rebuild |
| 4 | \`COPY . .\` | rebuild | rebuild |
| 5 | \`RUN go build -o app .\` | rebuild | rebuild |

## How one changed file spreads

When \`main.go\` changes, layers 1 to 3 still match the last build. Their inputs did not change. Layer 4 copies the source, so its hash changes. Layer 5 builds from the new source, so it rebuilds too. Two layers redo work and three layers come free.

When \`go.mod\` changes, layer 2 rebuilds. That miss flows down the list. Once a layer rebuilds, every layer after it rebuilds as well, because each later layer builds on the output of the one before. The download step runs again even if the new dependency list is nearly the same.

> **Why it matters:** Order your Dockerfile so the files that change least sit at the top. Module files change rarely. Source code changes on every fix. Top layers stay cached, bottom layers redo the small work.

## What breaks the cache by accident

A line that copies the whole project before the module files breaks the good order. One source change then misses the download layer. The build downloads every package again for a one line fix.

Timestamps break the cache too. A file that Docker copies fresh on each build carries a new time into the layer. Even with the same contents, some steps treat it as new input. Generated files that change on every run cause the same problem.

Keep generated output out of the copied context where you can. Lesson 3 showed how \`.dockerignore\` shrinks that context.

## How to read a cache plan

Print the layers in order. Mark each one hit or rebuild for a given change. Two plans tell the whole story. A main change rebuilds two layers. A module change rebuilds four. If your plan shows the download layer rebuilding on a main change, your Dockerfile order is wrong.

Put the least changed inputs first and let the cache absorb your daily edits.`,
    exercise: `A teammate says every build starts from zero. Print a cache plan for two changes: a \`main.go\` edit and a \`go.mod\` edit.

1. Hold the five layer instructions in order, layer 1 \`FROM\` through layer 5 \`RUN go build\`.
2. For the \`main.go\` change, layers 4 and 5 rebuild. Layers 1 to 3 hit.
3. For the \`go.mod\` change, layers 2 to 5 rebuild. Layer 1 hits.
4. Print \`cache plan:\`, then each scenario line, then one line per layer as \`layer N <instruction> -> CACHE HIT\` or \`-> REBUILD\`.

\`\`\`
Expected output:
cache plan:
scenario: only main.go changed
layer 1 FROM golang:1.23 -> CACHE HIT
layer 2 COPY go.mod go.sum ./ -> CACHE HIT
layer 3 RUN go mod download -> CACHE HIT
layer 4 COPY . . -> REBUILD
layer 5 RUN go build -o app . -> REBUILD
scenario: only go.mod changed
layer 1 FROM golang:1.23 -> CACHE HIT
layer 2 COPY go.mod go.sum ./ -> REBUILD
layer 3 RUN go mod download -> REBUILD
layer 4 COPY . . -> REBUILD
layer 5 RUN go build -o app . -> REBUILD
\`\`\``,
    hints: [
      "Model each layer as a name plus a rebuild flag per scenario. Two boolean slices, one per change, keep the logic simple.",
      "Write a helper that takes the scenario name and a []bool, then loops with the index: `for i, rebuild := range flags`.",
      "Pick the word with a small if: if rebuild is true print REBUILD, else print CACHE HIT, using `fmt.Printf(\"layer %d %s -> %s\\n\", i+1, name, word)`.",
    ],
    keyTakeaway:
      "Layers cache from the top down, so copy the files that change least first and the build stays fast.",
    starterCode: `package main

import "fmt"

func main() {
	layers := []string{
		"FROM golang:1.23",
		"COPY go.mod go.sum ./",
		// TODO: add the remaining three layers
	}

	fmt.Println("cache plan:")
	// TODO: print both scenarios with hit and rebuild marks
	fmt.Println("layer 1 " + layers[0] + " -> CACHE HIT")
}
`,
    solutionCode: `package main

import "fmt"

func printScenario(name string, layers []string, rebuilds []bool) {
	fmt.Println("scenario: only " + name + " changed")
	words := []string{"CACHE HIT", "REBUILD"}
	for i, layer := range layers {
		idx := 0
		if rebuilds[i] {
			idx = 1
		}
		fmt.Printf("layer %d %s -> %s\\n", i+1, layer, words[idx])
	}
}

func main() {
	layers := []string{
		"FROM golang:1.23",
		"COPY go.mod go.sum ./",
		"RUN go mod download",
		"COPY . .",
		"RUN go build -o app .",
	}

	fmt.Println("cache plan:")
	printScenario("main.go", layers, []bool{false, false, false, true, true})
	printScenario("go.mod", layers, []bool{false, true, true, true, true})
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the copy layer rebuilding on a main change",
        type: "stdout_contains",
        expected: "layer 4 COPY . . -> REBUILD",
      },
      {
        id: "t2",
        description: "Shows the download layer rebuilding on a go.mod change",
        type: "stdout_contains",
        expected: "layer 3 RUN go mod download -> REBUILD",
      },
    ],
  },
  {
    id: "38-05",
    moduleId: "38-docker-for-go-developers",
    title: "One Process per Container",
    slug: "one-process-per-container",
    explanationMarkdown: `# One Process per Container

You pack your Go app and Postgres into one container to save effort. Then the app exits and the database keeps running with no app attached. Or the app stays up while the database died an hour ago and nobody noticed. Two programs in one container break that deal.

A container runs one main process, PID 1, the first process inside it. When PID 1 exits, the container stops. Logs, restarts, and health checks all assume that one process.

| Plan | Processes | What stops when app crashes |
| :--- | :--- | :--- |
| One container | app plus Postgres | both, or neither, depending on the shell script |
| Two containers | app in one, Postgres in one | only the app container |

## PID 1 receives the signal

When you stop a container, Docker sends a signal to PID 1. A signal is a message from the system asking a process to stop. SIGTERM is the polite ask. SIGKILL is the force kill after a timeout.

If your Go binary is PID 1, your code gets SIGTERM directly. You can close the HTTP server, drain open requests, and close database links. Lesson 1 set that up.

In a two program container, PID 1 is usually a shell script. The shell starts both and waits. The stop signal reaches the shell, not your app. The app may never shut down cleanly. Docker kills it after ten seconds and your in flight requests die mid write.

> **Gotcha:** People fix this with a supervisor program inside the container. Now you run a supervisor, a shell policy, and two apps, and simple is gone.

## Two processes need two lifecycles

Your app and Postgres restart for different reasons: the app crashes on a bad deploy, Postgres restarts for upgrades. Each needs its own restart policy, logs, and health check.

One container forces one policy on both. Restart the app and you restart the database under it. Kill the database and the app keeps serving errors. Separate containers let each part fail and recover on its own schedule.

Compose, in lesson 14, wires the two containers together with a network and a start order. That link replaces the shared container. The app reaches Postgres by the service name \`db\`, not by \`localhost\`.

## What the bad plan costs you

The bad plan also mixes logs. App errors and database warnings land in one stream. A full disk from database logs can stop the app. Limits apply to the pair, so one greedy process starves the other.

One process per container looks like extra work at first. It removes a class of mystery failures. Each container has one job, one signal path, and one log stream you can read.

Give each process its own container and let PID 1 be the process you actually wrote.`,
    exercise: `A deploy packs the app and Postgres into one container and shutdowns go wrong. Print the one process plan and the bad plan result.

1. Print \`one process per container:\` first.
2. Print the app line: it is PID 1 and gets SIGTERM.
3. Print the Postgres line: PID 1 in its own container, with its own logs and restart policy.
4. Print the bad plan line and the bad plan result line.

\`\`\`
Expected output:
one process per container:
app: PID 1, receives SIGTERM, exits cleanly
postgres: PID 1 in its own container, own logs and restart policy
bad plan: app + postgres share one container
bad plan result: two PID 1 jobs, one signal goes to the wrong process
\`\`\``,
    hints: [
      "Keep each printed line as its own string, or as a field of a small struct. Order is the lesson here.",
      "A struct with Name and Line fields reads well: `type Proc struct { Name string; Line string }`.",
      "Print the struct fields with `fmt.Printf(\"%s: %s\\n\", p.Name, p.Line)` inside the loop.",
    ],
    keyTakeaway:
      "One container runs one main process, so give the app and the database separate containers.",
    starterCode: `package main

import "fmt"

type Proc struct {
	Name string
	Line string
}

func main() {
	procs := []Proc{
		{"app", "PID 1, receives SIGTERM, exits cleanly"},
		// TODO: add the postgres process
	}

	fmt.Println("one process per container:")
	for _, p := range procs {
		fmt.Printf("%s: %s\\n", p.Name, p.Line)
	}
	// TODO: print the bad plan lines
}
`,
    solutionCode: `package main

import "fmt"

type Proc struct {
	Name string
	Line string
}

func main() {
	procs := []Proc{
		{"app", "PID 1, receives SIGTERM, exits cleanly"},
		{"postgres", "PID 1 in its own container, own logs and restart policy"},
	}

	fmt.Println("one process per container:")
	for _, p := range procs {
		fmt.Printf("%s: %s\\n", p.Name, p.Line)
	}
	fmt.Println("bad plan: app + postgres share one container")
	fmt.Println("bad plan result: two PID 1 jobs, one signal goes to the wrong process")
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the app as PID 1 receiving SIGTERM",
        type: "stdout_contains",
        expected: "app: PID 1, receives SIGTERM, exits cleanly",
      },
      {
        id: "t2",
        description: "Shows why the shared container plan fails",
        type: "stdout_contains",
        expected: "bad plan result: two PID 1 jobs, one signal goes to the wrong process",
      },
    ],
  },
  {
    id: "38-06",
    moduleId: "38-docker-for-go-developers",
    title: "Environment Variables and Config at Run Time",
    slug: "environment-variables-and-config-at-run-time",
    explanationMarkdown: `# Environment Variables and Config at Run Time

Your image works on your laptop and fails on the server. The database host in the code points at \`localhost\`, which is now the container itself. You rebuild the image for every server and every port change. Config baked into the image is the root of that pain.

An environment variable is a name and value pair that the system hands to a running process. Docker sets them when the container starts, with flags like \`-e PORT=8080\`. The same image then runs on any server. Only the start command changes.

| Variable | Default | Source at run time |
| :--- | :--- | :--- |
| \`PORT\` | \`8080\` | host flag or compose file |
| \`LOG_LEVEL\` | \`info\` | host flag or compose file |
| \`DATABASE_URL\` | none, required | secret file or host env |

## Reading values with a default

Go reads the process environment with \`os.Getenv\`. The function returns an empty string when the name is absent. That empty result means you must check it. A missing port silently becoming a dial to an empty address wastes your evening.

\`\`\`go
port := os.Getenv("PORT")
if port == "" {
	port = "8080"
}
\`\`\`

Defaults suit values with one sane answer. Port \`8080\` and log level \`info\` are safe defaults. A database address is not. There is no sane default host for a production database, so that value must be required.

This lesson uses a lookup function over a map instead of the real environment. A map is a key and value table passed in as a parameter. The test then controls every input and the output never depends on the machine you run it on. In your own code, pass a small adapter around \`os.Getenv\` with the same shape.

> **Why it matters:** Code that fails at the first line with \`missing=DATABASE_URL\` beats code that starts, accepts traffic, and fails on the first query. Fail fast at start, not in front of a user.

## The required variable pattern

For a required value, check once at start and exit with a clear message. Print the name of the missing variable, not a stack of guesses. The second case in the exercise shows that path. The value is empty, so the program sets \`FAIL_FAST=true\` and names the gap.

An empty string counts as missing. A flag like \`-e DATABASE_URL=\` sets an empty value, which helps nobody. Treat empty and absent the same way in your lookup.

Optional values fall back to defaults. Required values stop the program. That split is the whole pattern, and it works for ports, hosts, and log levels alike.

Read config from the environment at start, default the optional values, and refuse to run when a required one is missing.`,
    exercise: `Your service needs config that changes per server, but the program must never start half configured. Resolve two cases with a lookup function over a map.

1. Write \`lookup(env map[string]string, key, def string)\` returning the value and its source, \`env\` or \`default\`. An absent key or an empty value counts as missing.
2. Case 1 sets only \`DATABASE_URL\` to \`postgres://db/app\`. Print resolved \`PORT\` and \`LOG_LEVEL\` from defaults and \`DATABASE_URL\` from env, then \`FAIL_FAST=false\`.
3. Case 2 uses an empty map. Print \`FAIL_FAST=true missing=DATABASE_URL\`.

\`\`\`
Expected output:
resolved config:
PORT=8080 source=default
LOG_LEVEL=info source=default
DATABASE_URL=postgres://db/app source=env
FAIL_FAST=false
case 2 missing DATABASE_URL:
FAIL_FAST=true missing=DATABASE_URL
\`\`\``,
    hints: [
      "The lookup checks one map key. If the key is absent or the value is empty, return the default and the word default.",
      "Use the two-value map read: `v, ok := env[key]`. Combine it with `v == \"\"` in one if.",
      "Case 2 calls lookup with an empty map and the empty default, then prints `FAIL_FAST=true missing=DATABASE_URL` when the value is empty.",
    ],
    keyTakeaway:
      "Default the optional values, and stop at start when a required value such as DATABASE_URL is missing.",
    starterCode: `package main

import "fmt"

func lookup(env map[string]string, key, def string) (string, string) {
	// TODO: return the env value and "env", or def and "default"
	return def, "default"
}

func main() {
	env := map[string]string{
		"DATABASE_URL": "postgres://db/app",
	}

	port, psrc := lookup(env, "PORT", "8080")
	fmt.Println("resolved config:")
	fmt.Printf("PORT=%s source=%s\\n", port, psrc)
	// TODO: print LOG_LEVEL, DATABASE_URL, FAIL_FAST, and case 2
}
`,
    solutionCode: `package main

import "fmt"

func lookup(env map[string]string, key, def string) (string, string) {
	v, ok := env[key]
	if !ok || v == "" {
		return def, "default"
	}
	return v, "env"
}

func main() {
	env := map[string]string{
		"DATABASE_URL": "postgres://db/app",
	}

	fmt.Println("resolved config:")
	port, psrc := lookup(env, "PORT", "8080")
	fmt.Printf("PORT=%s source=%s\\n", port, psrc)
	level, lsrc := lookup(env, "LOG_LEVEL", "info")
	fmt.Printf("LOG_LEVEL=%s source=%s\\n", level, lsrc)
	db, dsrc := lookup(env, "DATABASE_URL", "")
	fmt.Printf("DATABASE_URL=%s source=%s\\n", db, dsrc)
	fmt.Printf("FAIL_FAST=%t\\n", db == "")

	fmt.Println("case 2 missing DATABASE_URL:")
	missing, _ := lookup(map[string]string{}, "DATABASE_URL", "")
	fmt.Printf("FAIL_FAST=%t missing=DATABASE_URL\\n", missing == "")
}
`,
    tests: [
      {
        id: "t1",
        description: "Resolves PORT from its default",
        type: "stdout_contains",
        expected: "PORT=8080 source=default",
      },
      {
        id: "t2",
        description: "Fails fast when DATABASE_URL is missing in case 2",
        type: "stdout_contains",
        expected: "FAIL_FAST=true missing=DATABASE_URL",
      },
    ],
  },
  {
    id: "38-07",
    moduleId: "38-docker-for-go-developers",
    title: "Ports, Exposed Services, and Localhost",
    slug: "ports-exposed-services-and-localhost",
    explanationMarkdown: `# Ports, Exposed Services, and Localhost

Your container starts and prints a happy log line. You open \`localhost:8080\` on your laptop and get a refusal. The service is up, but nothing on your machine can reach it. Port mapping is the missing step between a running container and a reachable service.

A port is a numbered door on a machine for network traffic. Your Go server listens on a port inside the container, usually \`8080\`. The host machine, your laptop or server, has its own ports. A mapping joins one host port to one container port.

| Mapping | Meaning |
| :--- | :--- |
| \`8080:8080\` | host port 8080 goes to container port 8080 |
| \`3000:8080\` | host port 3000 goes to container port 8080 |
| \`127.0.0.1:8080:8080\` | host loopback only forwards to container 8080 |

## Localhost inside is the container itself

\`localhost\` means "this machine". Inside a container, this machine is the container. A curl to \`localhost:8080\` from inside the container hits your own app. The same curl from your laptop hits your laptop, where nothing listens until you add a mapping.

That split causes the classic bug. A teammate tests inside the container, everything works, then the same address fails from outside. Both results are correct. They asked two different machines.

The same trap hits database links. Code that dials \`localhost:5432\` inside the app container looks for Postgres inside that container. Postgres lives in its own container, reached by the service name \`db\` on a shared network. Lesson 14 wires that up.

> **Gotcha:** \`EXPOSE\` in the Dockerfile only documents the port. It opens nothing. Without a mapping at run time, traffic from the host never arrives, no matter what the image declares.

## How the mapping syntax reads

The syntax is \`hostPort:containerPort\`. Traffic to the host port gets forwarded to the container port. Write \`-p 3000:8080\` and your laptop port 3000 reaches the app on its port 8080. Write \`-p 8080:8080\` and both sides use the same number.

One more condition hides here. Your app must listen on all interfaces inside the container, written \`0.0.0.0:8080\` or just \`:8080\` in Go. If the app listens only on \`127.0.0.1\` inside the container, the forwarded traffic arrives at the container door and finds nobody home. Docker forwards to the container network address, not to its loopback.

Map a host port to the container port, listen on \`:8080\` inside, and remember that \`localhost\` changes meaning at the container wall.`,
    exercise: `A container runs fine but \`localhost:3000\` on the laptop refuses the connection. Print the mapping lines that explain the fix.

1. Set host port \`8080\` and container port \`8080\` as constants or variables.
2. Print the mapping line built from those two numbers.
3. Print the EXPOSE line, the localhost line, and the laptop curl line. The last line uses host port \`3000\` mapped to container port \`8080\`.

\`\`\`
Expected output:
port mapping: 8080:8080 host port -> container port
EXPOSE 8080 documents the port, it does not open it
inside the container localhost is the container itself
curl localhost:3000 from your laptop hits nothing until you map 3000:8080
\`\`\``,
    hints: [
      "Build the mapping line from numbers with string conversion, or print it with %d placeholders.",
      "The first line is `fmt.Printf(\"port mapping: %d:%d host port -> container port\\n\", hostPort, containerPort)`.",
      "The last line pairs laptop port 3000 with container port 8080: `hits nothing until you map 3000:8080`.",
    ],
    keyTakeaway:
      "EXPOSE documents the port, a mapping opens it, and localhost inside a container means the container itself.",
    starterCode: `package main

import "fmt"

func main() {
	hostPort := 8080
	containerPort := 8080

	// TODO: print the mapping line from the two ports
	fmt.Printf("port mapping: %d:%d host port -> container port\\n", hostPort, containerPort)
	// TODO: print the EXPOSE, localhost, and curl lines
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	hostPort := 8080
	containerPort := 8080
	laptopPort := 3000

	fmt.Printf("port mapping: %d:%d host port -> container port\\n", hostPort, containerPort)
	fmt.Printf("EXPOSE %d documents the port, it does not open it\\n", containerPort)
	fmt.Println("inside the container localhost is the container itself")
	fmt.Printf("curl localhost:%d from your laptop hits nothing until you map %d:%d\\n", laptopPort, laptopPort, containerPort)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the host to container port mapping",
        type: "stdout_contains",
        expected: "port mapping: 8080:8080 host port -> container port",
      },
      {
        id: "t2",
        description: "Explains localhost inside the container",
        type: "stdout_contains",
        expected: "inside the container localhost is the container itself",
      },
    ],
  },
  {
    id: "38-08",
    moduleId: "38-docker-for-go-developers",
    title: "Volumes: Keep Data After the Container Stops",
    slug: "volumes-keep-data-after-the-container-stops",
    explanationMarkdown: `# Volumes: Keep Data After the Container Stops

You stop a container to fix a bug and start a fresh one. The database comes up empty. Every row you added during testing is gone. The container file system died with the old container, and your data lived there.

A container starts with a clean, writable folder tree. Writes go into a thin layer on top of the image. Delete the container and that layer goes with it. A volume is storage outside that layer. The container mounts the volume at a folder path and writes there instead.

| Kind | Source | Survives container removal | Best fit |
| :--- | :--- | :--- | :--- |
| Named volume | managed by Docker | yes | database rows, uploads |
| Bind mount | a folder on the host | yes, as host files | local dev folders |

## Named volumes belong to Docker

A named volume has a name, such as \`app-data\`, and Docker stores the files in its own area. You mount it with a flag like \`-v app-data:/data\`. Inside the container, \`/data\` is the volume. Remove the container and the volume stays. Start a new container with the same mount and the same files are there.

That is the right home for Postgres data. Mount a named volume at \`/var/lib/postgresql/data\` and database files persist across container restarts and rebuilds. Lesson 14 puts that mount in the compose file.

## Bind mounts belong to you

A bind mount points at a folder on the host, such as \`./local\` on your laptop. The container sees and writes those exact host files. Changes in the editor appear inside the container at once, with no rebuild.

That live link suits development. It hurts in production. The host path may not exist on the server. File ownership rules differ between host and container. A stray host process can edit the live data folder. Use bind mounts to look at files, and named volumes to keep files.

> **Why it matters:** Data written outside a volume is data on loan from the container life span. The first \`docker rm\` collects the debt, usually on the worst possible day.

## What still dies with the container

The image layers stay read only at run time. Writes outside a mount land in the writable layer and vanish with the container. Logs written to a file inside the container vanish too, which is why apps print logs to standard output.

Plan mounts before you write data paths in code. If a path must survive, it belongs under a mount. If it may vanish, say so in the code and handle the empty folder at start.

Mount named volumes where data must live, bind mount host folders only for local work, and assume every other path dies with the container.`,
    exercise: `A test database lost all its rows when the container was replaced. Print a mount plan that separates lasting data from host folders.

1. Print \`mount plan:\` first.
2. Print the named volume line for \`app-data\` mounted at \`/data\`.
3. Print the bind mount line for \`./local\` mounted at \`/app/local\`.
4. Print the survival line about \`docker stop\`.

\`\`\`
Expected output:
mount plan:
named volume: app-data -> /data (kept by Docker after stop)
bind mount: ./local -> /app/local (your folder, for dev only)
after docker stop: named volume data survives, container files do not
\`\`\``,
    hints: [
      "Model each mount as kind, source, and target. The printed line joins source and target with an arrow.",
      "A struct `Mount` with Kind, Source, and Target fields fits: `fmt.Printf(\"%s: %s -> %s (%s)\\n\", ...)` adds the note.",
      "The survival line is fixed text: it starts with `after docker stop: named volume data survives`.",
    ],
    keyTakeaway:
      "Data outside a volume dies with the container, so mounted named volumes hold anything that must survive.",
    starterCode: `package main

import "fmt"

type Mount struct {
	Kind   string
	Source string
	Target string
	Note   string
}

func main() {
	mounts := []Mount{
		{"named volume", "app-data", "/data", "kept by Docker after stop"},
		// TODO: add the bind mount for ./local
	}

	fmt.Println("mount plan:")
	for _, m := range mounts {
		fmt.Printf("%s: %s -> %s (%s)\\n", m.Kind, m.Source, m.Target, m.Note)
	}
	// TODO: print the survival line
}
`,
    solutionCode: `package main

import "fmt"

type Mount struct {
	Kind   string
	Source string
	Target string
	Note   string
}

func main() {
	mounts := []Mount{
		{"named volume", "app-data", "/data", "kept by Docker after stop"},
		{"bind mount", "./local", "/app/local", "your folder, for dev only"},
	}

	fmt.Println("mount plan:")
	for _, m := range mounts {
		fmt.Printf("%s: %s -> %s (%s)\\n", m.Kind, m.Source, m.Target, m.Note)
	}
	fmt.Println("after docker stop: named volume data survives, container files do not")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the named volume mount",
        type: "stdout_contains",
        expected: "named volume: app-data -> /data (kept by Docker after stop)",
      },
      {
        id: "t2",
        description: "Shows volume data surviving a container stop",
        type: "stdout_contains",
        expected: "after docker stop: named volume data survives, container files do not",
      },
    ],
  },
  {
    id: "38-09",
    moduleId: "38-docker-for-go-developers",
    title: "Multi-Stage Builds for Small Images",
    slug: "multi-stage-builds-for-small-images",
    explanationMarkdown: `# Multi-Stage Builds for Small Images

Your image weighs 800 MB and the app inside it is 12 MB. The other 788 MB is the Go tool chain, the compiler, and source files the running program never touches. Every deploy pushes that weight to every server. A multi-stage build keeps the tool chain out of the final image.

A stage is one \`FROM\` block in a Dockerfile. A build with two stages has two base images and two sets of layers. Only the last stage ships. Earlier stages exist to produce a file that the last stage copies.

| Stage | Base | Job | Ships |
| :--- | :--- | :--- | :--- |
| \`builder\` | \`golang:1.23\` | compile the binary to \`/out/app\` | no |
| final | \`scratch\` | hold only the binary at \`/app/app\` | yes |

\`\`\`dockerfile
FROM golang:1.23 AS builder
RUN CGO_ENABLED=0 go build -o /out/app .

FROM scratch
COPY --from=builder /out/app /app/app
ENTRYPOINT ["/app/app"]
\`\`\`

## The builder stage does the heavy work

Stage one starts from \`golang:1.23\`. It copies your code and runs the build. The output is one binary at \`/out/app\`. The Go tool chain, the module cache, and your source files all live in this stage.

That stage never ships. It is scaffolding around the building. When the build ends, Docker throws the stage away and keeps only what later stages copied out of it.

## The final stage starts almost empty

Stage two starts from \`scratch\`. Scratch is an empty base image with no files at all. The \`COPY --from=builder\` line pulls the one binary across. The final image is that binary plus metadata.

The math is blunt. An 800 MB builder image and a 12 MB final image give 788 MB saved on every push. Servers pull 12 MB instead of 800 MB. A bad deploy rolls back in seconds instead of minutes.

> **Why it matters:** Size is also attack surface. A shipped compiler and shell are tools an intruder can use after a bug. A binary alone gives them almost nothing to run.

## When one stage is enough

A one stage build suits a quick local test. It is worse for anything you push to a server. The multi-stage form costs three extra lines and pays for itself on the first deploy.

Name the builder stage with \`AS builder\`. The copy line then reads \`--from=builder\` and a reader sees the intent at a glance. Unnamed stages force later readers to count line positions to guess which stage feeds which.

Keep the tool chain in a builder stage and ship an image that holds only the binary.`,
    exercise: `A release image is 800 MB because the compiler ships with the app. Print the two stage plan and the size math.

1. Set builder size 800 and final size 12 as variables.
2. Print the three stage lines: builder base, final base, and the copy line.
3. Print one size line with builder, final, and saved values computed from the variables.

\`\`\`
Expected output:
stage 1 builder: FROM golang:1.23 (toolchain stays here)
stage 2 runtime: FROM scratch
COPY --from=builder /out/app /app/app
builder image=800MB final image=12MB saved=788MB
\`\`\``,
    hints: [
      "The saved value is computed, not typed: `saved := builderMB - finalMB`.",
      "Print the size line with three %d slots: `fmt.Printf(\"builder image=%dMB final image=%dMB saved=%dMB\\n\", ...)`.",
      "The copy line names the stage: `COPY --from=builder /out/app /app/app`.",
    ],
    keyTakeaway:
      "Build in a full tool chain stage, then copy only the binary into a tiny final stage.",
    starterCode: `package main

import "fmt"

func main() {
	builderMB := 800
	finalMB := 12

	fmt.Println("stage 1 builder: FROM golang:1.23 (toolchain stays here)")
	// TODO: print the runtime stage and copy lines
	// TODO: print the size line with saved computed from the two sizes
	_ = builderMB
	_ = finalMB
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	builderMB := 800
	finalMB := 12
	saved := builderMB - finalMB

	fmt.Println("stage 1 builder: FROM golang:1.23 (toolchain stays here)")
	fmt.Println("stage 2 runtime: FROM scratch")
	fmt.Println("COPY --from=builder /out/app /app/app")
	fmt.Printf("builder image=%dMB final image=%dMB saved=%dMB\\n", builderMB, finalMB, saved)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the copy line from the builder stage",
        type: "stdout_contains",
        expected: "COPY --from=builder /out/app /app/app",
      },
      {
        id: "t2",
        description: "Prints the computed size savings",
        type: "stdout_contains",
        expected: "builder image=800MB final image=12MB saved=788MB",
      },
    ],
  },
  {
    id: "38-10",
    moduleId: "38-docker-for-go-developers",
    title: "Static Binaries and CGO_ENABLED=0",
    slug: "static-binaries-and-cgo-enabled-zero",
    explanationMarkdown: `# Static Binaries and CGO_ENABLED=0

You build a tiny final image from \`scratch\`. The container exits at once with a loader error. Your binary starts, looks for a dynamic loader file, and finds an empty image. The binary is fine. The image under it is not.

A dynamic linker is a helper program that loads shared libraries at start. A shared library is code stored in a separate file that many programs share. A dynamic binary names its loader and libraries and needs them present at run time. A static binary carries all its code inside itself.

| Build | Static | Loader at start | Runs on scratch |
| :--- | :--- | :--- | :--- |
| \`CGO_ENABLED=0\` | true | none | yes |
| \`CGO_ENABLED=1\` | false | \`/lib64/ld-linux-x86-64.so.2\` | no |

## What CGO_ENABLED=0 changes

CGO is the bridge that lets Go call C code. With \`CGO_ENABLED=1\`, Go may link against the system C library and produce a dynamic binary. The binary then lists a loader path such as \`/lib64/ld-linux-x86-64.so.2\`. Run it on an image without that file and the kernel cannot start the program. You get a loader error before your \`main\` runs.

With \`CGO_ENABLED=0\`, Go builds a static binary. No loader, no shared C library, no external files. The binary runs on \`scratch\`, on distroless, and on alpine with equal ease. That freedom is why lessons 9 and 12 pair small bases with this flag.

> **Gotcha:** The failure looks like a broken image, but the message comes from the kernel, not from Docker. Check how the binary was built before you debug the Dockerfile. A static check table, like the one in the exercise, settles it in seconds.

## When you may still need cgo

A few Go packages use cgo for a reason. Some database drivers call C libraries. The \`net\` package can use the system resolver when cgo is on, which matters in odd DNS setups. The \`os/user\` package can ask the system for user records.

If your code imports such a package, a \`CGO_ENABLED=0\` build either fails or falls back to pure Go paths with different behavior. Read the package docs for that case. Most plain HTTP services, JSON APIs, and database clients written in pure Go never notice the difference.

## The rule for Go services

Default to \`CGO_ENABLED=0\` in your Dockerfile build line. Treat cgo as an opt in for a named package that needs it. When you opt in, pick a base image that ships the matching C library, such as alpine with musl or a glibc base.

Static by default, dynamic only for a named need, and matched to a base image that carries the loader.`,
    exercise: `A scratch based image fails with a loader error even though the same binary runs on your laptop. Print a check table for both build modes.

1. Model two builds: cgo \`0\` static with no loader, and cgo \`1\` dynamic with the loader path.
2. Print \`build check:\` first, then one line per build with static, loader, and scratch result.
3. Print the rule line last.

\`\`\`
Expected output:
build check:
CGO_ENABLED=0 static=true loader=none runs on scratch=yes
CGO_ENABLED=1 static=false loader=/lib64/ld-linux-x86-64.so.2 runs on scratch=no
rule: use 0 unless you need cgo packages like net or os/user with plugins
\`\`\``,
    hints: [
      "A struct per build row works: CGO string, Static bool, Loader string, Scratch string.",
      "Print a bool with %t and the loader with %s: `fmt.Printf(\"CGO_ENABLED=%s static=%t loader=%s runs on scratch=%s\\n\", ...)`.",
      "The cgo on row carries the loader path `/lib64/ld-linux-x86-64.so.2` and scratch=no.",
    ],
    keyTakeaway:
      "CGO_ENABLED=0 makes a static binary that runs on scratch, while a dynamic binary needs its loader present.",
    starterCode: `package main

import "fmt"

type Build struct {
	CGO     string
	Static  bool
	Loader  string
	Scratch string
}

func main() {
	builds := []Build{
		{"0", true, "none", "yes"},
		// TODO: add the CGO_ENABLED=1 dynamic row
	}

	fmt.Println("build check:")
	for _, b := range builds {
		fmt.Printf("CGO_ENABLED=%s static=%t loader=%s runs on scratch=%s\\n", b.CGO, b.Static, b.Loader, b.Scratch)
	}
	// TODO: print the rule line
}
`,
    solutionCode: `package main

import "fmt"

type Build struct {
	CGO     string
	Static  bool
	Loader  string
	Scratch string
}

func main() {
	builds := []Build{
		{"0", true, "none", "yes"},
		{"1", false, "/lib64/ld-linux-x86-64.so.2", "no"},
	}

	fmt.Println("build check:")
	for _, b := range builds {
		fmt.Printf("CGO_ENABLED=%s static=%t loader=%s runs on scratch=%s\\n", b.CGO, b.Static, b.Loader, b.Scratch)
	}
	fmt.Println("rule: use 0 unless you need cgo packages like net or os/user with plugins")
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the static build running on scratch",
        type: "stdout_contains",
        expected: "CGO_ENABLED=0 static=true loader=none runs on scratch=yes",
      },
      {
        id: "t2",
        description: "Shows the dynamic build needing its loader",
        type: "stdout_contains",
        expected: "loader=/lib64/ld-linux-x86-64.so.2 runs on scratch=no",
      },
    ],
  },
  {
    id: "38-11",
    moduleId: "38-docker-for-go-developers",
    title: "Running as a Non-Root User",
    slug: "running-as-a-non-root-user",
    explanationMarkdown: `# Running as a Non-Root User

Your container starts as root by default. A bug in a file upload then writes anywhere in the container file system. It reads config files it should never see. The bind between the container and the host is thin. Root inside makes a small bug into a wide opening.

Root is the superuser account. It can read, write, and change anything the kernel allows. A normal user, such as \`appuser\`, holds only the rights you grant. Containers share the host kernel, so root in a container sits closer to the host than root on a bare server.

| Line | Job |
| :--- | :--- |
| \`RUN adduser -D appuser\` | create the user in the image (alpine) |
| \`USER appuser\` | run later steps and the app as that user |
| \`USER 10001\` | same idea, by number instead of name |

## Creating the user inside the image

The user must exist before \`USER\` can name it. On alpine, \`adduser -D appuser\` creates the account with no extra prompt steps. On a Debian base, the matching line is \`useradd -m appuser\`. Either way the account is baked into the image layers.

Put the \`USER\` line near the end of the Dockerfile. Steps before it, such as installs and builds, may still run as root. Steps after it, and the running app, follow the new identity. A \`USER\` line placed too early can break a build step that needs to write outside the app folder.

## Owning the folders the app writes

A non-root user cannot write to folders owned by root. If your app writes uploads or cache files, create those folders in the image and give them to the user. The \`chown\` command changes file ownership. A common pair is \`mkdir /app/data\` then \`chown appuser /app/data\`.

Do that work before the \`USER\` line, while you still act as root. After the switch, the app sees the folder as its own and writes without complaint. Forget the step and the app fails at start with a permission error. The log will say so plainly.

> **Why it matters:** A non-root app with a read only file system can do very little damage after a bug. Root removes that floor. The cost of the switch is two lines in the Dockerfile.

## Numbers work too

\`USER 10001\` names the account by its UID. A UID is the numeric user id the kernel checks. Numbers help in strict setups where a name lookup is awkward. Names read better in a Dockerfile review. Both set the same identity.

Run the app as a named non-root user, own the writable folders before the switch, and let root keep only the build steps.`,
    exercise: `A security review flags containers that start as root. Print the Dockerfile lines that create and switch to a normal user.

1. Print the three setup lines: create the user, switch with \`USER\`, and state the uid limit.
2. Print the risk line about root last.
3. Keep \`USER appuser\` as its own line so a reader sees the switch point.

\`\`\`
Expected output:
RUN adduser -D appuser
USER appuser
uid=10001 appuser cannot write outside /app/data by default
root in container: a bug in app is a bug as root
\`\`\``,
    hints: [
      "Each output line is one string in a slice. The USER line must match exactly, with no extra spaces.",
      "A range loop prints the slice: `for _, line := range lines { fmt.Println(line) }`.",
      "The risk line starts with `root in container:` and names the bug as a bug as root.",
    ],
    keyTakeaway:
      "Create a normal user in the image and switch to it with USER before the app starts.",
    starterCode: `package main

import "fmt"

func main() {
	lines := []string{
		"RUN adduser -D appuser",
		// TODO: add the USER line, the uid line, and the root risk line
	}

	for _, line := range lines {
		fmt.Println(line)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	lines := []string{
		"RUN adduser -D appuser",
		"USER appuser",
		"uid=10001 appuser cannot write outside /app/data by default",
		"root in container: a bug in app is a bug as root",
	}

	for _, line := range lines {
		fmt.Println(line)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the USER switch line",
        type: "stdout_contains",
        expected: "USER appuser",
      },
      {
        id: "t2",
        description: "Explains the root risk in one line",
        type: "stdout_contains",
        expected: "root in container: a bug in app is a bug as root",
      },
    ],
  },
  {
    id: "38-12",
    moduleId: "38-docker-for-go-developers",
    title: "Scratch and Distroless Base Images",
    slug: "scratch-and-distroless-base-images",
    explanationMarkdown: `# Scratch and Distroless Base Images

Your final image still carries a shell, a package manager, and a C library your static binary never calls. Each extra file is download weight and a tool an intruder can reuse. The smallest bases strip the image down to what the binary truly needs.

A base image is the starting pack of files under your app layers. \`scratch\` is the emptiest base that exists. Distroless bases keep a few runtime files and nothing else. Alpine keeps a small full system. All three run the same Go binary. They differ in what surrounds it.

| Base | Size with app | Shell | C library |
| :--- | :--- | :--- | :--- |
| scratch | 12 MB | no | none |
| distroless | 20 MB | no | none for static builds |
| alpine | 17 MB | yes | musl libc |

## Scratch holds nothing but your binary

Scratch has no files, no shell, and no certificate store. Your static binary lands in an empty room. Twelve megabytes of app is the whole image.

The emptiness cuts both ways. Outbound HTTPS calls need CA certificates to verify servers. A CA is a certificate authority, a trusted signer of other certificates. A scratch image has none, so TLS calls fail unless you copy certificates in. Debugging a scratch container is also blind. There is no shell to \`exec\` into.

## Distroless keeps a runtime floor

Distroless images, from bases such as \`gcr.io/distroless/static\`, add the bare files a program needs at run time. A static distroless image still has no shell. It can carry certificates and a non-root user account ready to use.

That floor removes the two scratch traps. Certificates arrive with the base, and a \`USER nonroot\` line works without you creating the account. The image grows a few megabytes for the convenience.

> **Gotcha:** "No shell" surprises people during incidents. You cannot \`docker exec\` a shell into scratch or distroless. Debug with logs, a copy of the binary with a healthcheck mode, or a temporary alpine variant of the same image. Lesson 16 covers the debug commands.

## Alpine trades size for a system

Alpine ships a real small system: a shell, musl libc, and the \`apk\` package manager. Musl is a compact C library. A cgo binary built for glibc will not run on musl without a rebuild. A static binary runs fine.

Choose alpine when you need a shell during incidents or a cgo package against musl. Choose distroless when you want certificates and a user account with no shell. Choose scratch when the binary is static, self contained, and you accept blind debugging.

Pick the smallest base your binary and your debug habits can live with, and no bigger.`,
    exercise: `A team must choose a final base image for a static Go binary. Print a comparison computed from size, shell, and library data.

1. Model three bases with name, size in MB, shell yes or no, and C library: scratch, distroless, and alpine.
2. Print the header, then one line per base.
3. Compute the smallest base by size and print it. Print the shell note last.

\`\`\`
Expected output:
base image comparison:
scratch size=12MB shell=no libc=none
distroless size=20MB shell=no libc=none
alpine size=17MB shell=yes libc=musl
smallest: scratch
only alpine has a shell for debugging
\`\`\``,
    hints: [
      "A struct with Name, SizeMB, Shell, and Libc holds one row. A yesNo helper turns the bool into yes or no text.",
      "Track the smallest while looping: keep a best index and compare `b.SizeMB < bases[best].SizeMB`.",
      "Print rows with `fmt.Printf(\"%s size=%dMB shell=%s libc=%s\\n\", b.Name, b.SizeMB, yesNo(b.Shell), b.Libc)`.",
    ],
    keyTakeaway:
      "Scratch is empty, distroless adds a runtime floor with no shell, and alpine adds a small system with a shell.",
    starterCode: `package main

import "fmt"

type Base struct {
	Name   string
	SizeMB int
	Shell  bool
	Libc   string
}

func yesNo(b bool) string {
	if b {
		return "yes"
	}
	return "no"
}

func main() {
	bases := []Base{
		{"scratch", 12, false, "none"},
		// TODO: add the distroless and alpine rows
	}

	fmt.Println("base image comparison:")
	for _, b := range bases {
		fmt.Printf("%s size=%dMB shell=%s libc=%s\\n", b.Name, b.SizeMB, yesNo(b.Shell), b.Libc)
	}
	// TODO: compute and print the smallest base, then the shell note
}
`,
    solutionCode: `package main

import "fmt"

type Base struct {
	Name   string
	SizeMB int
	Shell  bool
	Libc   string
}

func yesNo(b bool) string {
	if b {
		return "yes"
	}
	return "no"
}

func main() {
	bases := []Base{
		{"scratch", 12, false, "none"},
		{"distroless", 20, false, "none"},
		{"alpine", 17, true, "musl"},
	}

	fmt.Println("base image comparison:")
	best := 0
	for i, b := range bases {
		fmt.Printf("%s size=%dMB shell=%s libc=%s\\n", b.Name, b.SizeMB, yesNo(b.Shell), b.Libc)
		if b.SizeMB < bases[best].SizeMB {
			best = i
		}
	}
	fmt.Printf("smallest: %s\\n", bases[best].Name)
	fmt.Println("only alpine has a shell for debugging")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the alpine row with shell and musl",
        type: "stdout_contains",
        expected: "alpine size=17MB shell=yes libc=musl",
      },
      {
        id: "t2",
        description: "Computes scratch as the smallest base",
        type: "stdout_contains",
        expected: "smallest: scratch",
      },
    ],
  },
  {
    id: "38-13",
    moduleId: "38-docker-for-go-developers",
    title: "Health Checks in the Image",
    slug: "health-checks-in-the-image",
    explanationMarkdown: `# Health Checks in the Image

Your container runs a process, so Docker calls it alive. The process stopped answering requests twenty minutes ago. Traffic still routes to a dead service because nobody told Docker the difference between running and healthy. A health check closes that gap.

A health check is a timed command Docker runs inside the container. It asks a question: can the app answer right now? A pass marks the container healthy. Repeated failures mark it unhealthy. \`docker ps\` shows the status next to the container name.

| Probe tool | Command shape | Needs in image |
| :--- | :--- | :--- |
| \`wget\` | \`wget -q -O /dev/null http://127.0.0.1:8080/healthz\` | wget present |
| \`curl\` | \`curl -f http://127.0.0.1:8080/healthz\` | curl present |
| Go binary | \`["/app/app", "healthcheck"]\` | nothing extra |

## The line and its four numbers

\`\`\`dockerfile
HEALTHCHECK --interval=10s --timeout=3s --retries=3 --start-period=5s CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz
\`\`\`

The interval is how often Docker runs the probe. The timeout is how long one probe may take before it counts as a failure. Retries is how many failures in a row flip the status to unhealthy. The start period is a grace window after start, while the app loads caches and opens connections.

The math stacks up fast. With a 5 second start period, a 10 second interval, and 3 retries, a dead app turns unhealthy after 5s + 3\*10s = 35s. Watchers then stop sending it traffic.

## Choosing the probe tool

The probe runs inside your image, so the image must carry the tool. Scratch and distroless carry no \`wget\` and no \`curl\`. A health check that names a missing tool fails every time, and the container sits unhealthy forever.

The Go binary mode avoids the problem. Add a \`healthcheck\` argument to your \`main\`. With that argument, the program makes one HTTP call to its own \`/healthz\` path and exits with code 0 or 1. Exit code 0 means pass. Any other code means fail. Docker reads the code and nothing else.

> **Gotcha:** A health check that only proves the process exists tells you nothing. Your probe must exercise the real path: an HTTP answer from the server, a database ping, or both. A green check on a hollow probe silences alarms.

## What unhealthy does and does not do

Unhealthy is a status, not an action. Plain Docker shows it and leaves the container alone. Compose can gate a \`depends_on\` on it, which lesson 14 uses. An orchestrator, a server manager that runs many containers, can restart or drain an unhealthy container on its own policy.

Keep the probe cheap and read only. It runs every few seconds for life. A probe that writes or hammers the database is a load source, not a safety net.

Probes on a timer, failures counted to a threshold, and a tool your image actually carries.`,
    exercise: `A container looks alive in \`docker ps\` while serving nothing. Print a health check line, two probe variants, and the timing math.

1. Set interval 10, timeout 3, retries 3, and start period 5 as variables.
2. Print the \`HEALTHCHECK\` line built from those numbers, with the wget probe.
3. Print the curl variant and the Go binary variant.
4. Compute unhealthy time as start period plus retries times interval, and print the probe math line.

\`\`\`
Expected output:
HEALTHCHECK --interval=10s --timeout=3s --retries=3 --start-period=5s CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz
variant curl: curl -f http://127.0.0.1:8080/healthz
variant go binary: ["/app/app", "healthcheck"]
probe math: first check after 5s, unhealthy after 5s + 3*10s = 35s
\`\`\``,
    hints: [
      "The HEALTHCHECK line is one long Printf with four %ds placeholders for the timing numbers.",
      "Unhealthy time computes as start plus retries times interval: `bad := startPeriod + retries*interval`.",
      "The Go binary variant avoids extra tools in the image: `[\"/app/app\", \"healthcheck\"]` with escaped quotes in the Go string.",
    ],
    keyTakeaway:
      "A health check probes the real service on a timer, and the probe tool must exist inside the image.",
    starterCode: `package main

import "fmt"

func main() {
	interval, timeout, retries, startPeriod := 10, 3, 3, 5

	fmt.Printf("HEALTHCHECK --interval=%ds --timeout=%ds --retries=%d --start-period=%ds CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz\\n", interval, timeout, retries, startPeriod)
	// TODO: print the curl and go binary variants
	// TODO: compute unhealthy seconds and print the probe math line
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	interval, timeout, retries, startPeriod := 10, 3, 3, 5
	unhealthy := startPeriod + retries*interval

	fmt.Printf("HEALTHCHECK --interval=%ds --timeout=%ds --retries=%d --start-period=%ds CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz\\n", interval, timeout, retries, startPeriod)
	fmt.Println("variant curl: curl -f http://127.0.0.1:8080/healthz")
	fmt.Println("variant go binary: [\\"/app/app\\", \\"healthcheck\\"]")
	fmt.Printf("probe math: first check after %ds, unhealthy after %ds + %d*%ds = %ds\\n", startPeriod, startPeriod, retries, interval, unhealthy)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the Go binary probe variant",
        type: "stdout_contains",
        expected: "variant go binary: [\"/app/app\", \"healthcheck\"]",
      },
      {
        id: "t2",
        description: "Prints the computed unhealthy timing",
        type: "stdout_contains",
        expected: "unhealthy after 5s + 3*10s = 35s",
      },
    ],
  },
  {
    id: "38-14",
    moduleId: "38-docker-for-go-developers",
    title: "Docker Compose for a Go Service and Postgres",
    slug: "docker-compose-for-a-go-service-and-postgres",
    explanationMarkdown: `# Docker Compose for a Go Service and Postgres

Your app needs Postgres, a port, config, and a data folder on every machine you test on. You type a long \`docker run\` command with five flags, lose one flag, and debug a setup that worked yesterday. Compose stores that whole setup in one file you can read and share.

Compose is a tool that reads a \`compose.yaml\` file and runs several containers as one app. Each entry under \`services\` is one container. Services share a network where each service name resolves as a host name. Your app reaches the database at \`db:5432\`, not at \`localhost\`.

\`\`\`yaml
services:
  app:
    build: .
    ports:
      - 8080:8080
    environment:
      - DATABASE_URL=postgres://db:5432/app
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: pg_isready -U app
volumes:
  db-data:
\`\`\`

## Service names are host names

Compose puts every service on one network. DNS on that network maps each service name to its container. The app dials \`db\`, and the database answers. Rename the service to \`postgres\` and the address changes to \`postgres:5432\`. The name in the file is the name on the network.

Config follows the same rule. \`DATABASE_URL\` points at \`db\` because the service beside it is named \`db\`. Lesson 6 showed the same value coming from the environment in a single container run.

## depends_on with a health condition

Plain \`depends_on\` starts \`db\` before \`app\`. Starting is not ready. Postgres needs a moment to open its port and accept logins. An app that starts in that gap crashes on its first query, then a human restarts it by hand.

The health condition fixes the ordering. The \`db\` service carries a healthcheck, here \`pg_isready\`. Compose waits until that probe passes. Only then does the app container start. Order becomes: database healthy first, app second.

> **Why it matters:** Start order bugs hide until a slow machine or a cold cache widens the gap. A health gated start removes a whole class of first run failures with three lines.

## Ports, env, and volumes in one place

The \`ports\` line maps \`8080:8080\` on the host, exactly as in lesson 7. The \`environment\` list sets run time config per lesson 6. The \`volumes\` mount keeps database files in the named volume \`db-data\`, per lesson 8, so \`docker compose down\` followed by \`up\` keeps your rows.

One file now holds the full shape of the app. A new teammate clones the repo, runs one command, and gets the same setup you run. That repeatability is the real product of Compose.

Declare services, gate the start on health, and put ports, env, and volumes in the file where everyone can see them.`,
    exercise: `A two container app takes a five flag run command that nobody can reproduce. Print the compose file lines and the start order.

1. Store the compose lines in a slice: services \`app\` and \`db\`, ports, environment, depends_on with the health condition, image, volume, and healthcheck.
2. Print each line in order with a range loop.
3. Print the service order line last.

\`\`\`
Expected output:
services:
  app:
    build: .
    ports:
      - 8080:8080
    environment:
      - DATABASE_URL=postgres://db:5432/app
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16
    environment:
      - POSTGRES_DB=app
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: pg_isready -U app
volumes:
  db-data:
service order: db first (healthy), then app
\`\`\``,
    hints: [
      "Every compose line is one string with its leading spaces kept. `  app:` has two spaces, keys under it have four.",
      "Print the slice in order, then the order line: `fmt.Println(\"service order: db first (healthy), then app\")`.",
      "The health gate line is `condition: service_healthy` indented under the db depends_on block.",
    ],
    keyTakeaway:
      "Compose declares services, config, ports, and volumes in one file, and can wait for database health before starting the app.",
    starterCode: `package main

import "fmt"

func main() {
	lines := []string{
		"services:",
		"  app:",
		"    build: .",
		// TODO: add ports, environment, depends_on, db service, and volumes
	}

	for _, line := range lines {
		fmt.Println(line)
	}
	// TODO: print the service order line
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	lines := []string{
		"services:",
		"  app:",
		"    build: .",
		"    ports:",
		"      - 8080:8080",
		"    environment:",
		"      - DATABASE_URL=postgres://db:5432/app",
		"    depends_on:",
		"      db:",
		"        condition: service_healthy",
		"  db:",
		"    image: postgres:16",
		"    environment:",
		"      - POSTGRES_DB=app",
		"    volumes:",
		"      - db-data:/var/lib/postgresql/data",
		"    healthcheck:",
		"      test: pg_isready -U app",
		"volumes:",
		"  db-data:",
	}

	for _, line := range lines {
		fmt.Println(line)
	}
	fmt.Println("service order: db first (healthy), then app")
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the health gated depends_on",
        type: "stdout_contains",
        expected: "condition: service_healthy",
      },
      {
        id: "t2",
        description: "Prints the service start order",
        type: "stdout_contains",
        expected: "service order: db first (healthy), then app",
      },
    ],
  },
  {
    id: "38-15",
    moduleId: "38-docker-for-go-developers",
    title: "Image Tags, Registries, and Pushing",
    slug: "image-tags-registries-and-pushing",
    explanationMarkdown: `# Image Tags, Registries, and Pushing

Your image builds fine on your laptop. The server still runs last month's version because nobody pushed the new one. Or the push went up as \`latest\` and now nobody can say which build the server actually runs. Tags and registries exist to make both mistakes hard.

A tag is the version label on an image, written after a colon. A registry is a server that stores images. You push an image to a registry, and other machines pull it from there by name and tag.

| Part | Example | Job |
| :--- | :--- | :--- |
| Registry host | \`registry.example.com\` | the store that holds the image |
| Image | \`myapp\` | the app name inside the store |
| Tag | \`1.4.0\` | the exact build you mean |

## How a full image name reads

Put the parts together and you get \`registry.example.com/myapp:1.4.0\`. The host comes first, then the image name, then the tag. Docker treats the first segment as a registry host when it contains a dot or a port.

The build command names the image at build time. Give \`-t\` the full name and the fresh image carries it from the start.

\`\`\`bash
docker build -t registry.example.com/myapp:1.4.0 .
docker push registry.example.com/myapp:1.4.0
\`\`\`

The push uploads the layers the server lacks. Layers the registry already holds, such as a shared base, skip the trip.

## Why latest alone is a trap

\`latest\` is the default tag when you give none. It moves. Every build you tag \`latest\` overwrites the meaning of the word. A server that pulls \`latest\` today and fails tomorrow leaves you guessing which build broke.

Pin a real version instead: \`1.4.0\`, a commit hash, or both. The tag then names one exact build forever. Rollback becomes a pull of the old tag. A bug report becomes a sentence with a version in it.

> **Gotcha:** Reusing a version tag for a rebuilt image is the mirror trap. If \`1.4.0\` already exists in the registry, a new build with the same tag confuses every machine that cached the old one by digest. A digest is the content hash of the image. Bump the tag for every distinct build.

## Build, tag, push, pull

The flow is short. Build with the full name and version. Push to the registry. Servers pull that exact name. Your laptop cache, the registry, and the server then agree on what \`1.4.0\` means. That agreement is what makes a deploy boring, and boring deploys are the goal.

Name every image with its registry, app, and pinned version, and never ship on \`latest\` alone.`,
    exercise: `A server runs last month's build because the new image only exists on a laptop. Print the build and push commands with a pinned version.

1. Set registry \`registry.example.com\`, image \`myapp\`, and version \`1.4.0\` as variables.
2. Print the build line with the full name and tag, then the push line.
3. Print the tag rule line and the latest warning line.

\`\`\`
Expected output:
docker build -t registry.example.com/myapp:1.4.0 .
docker push registry.example.com/myapp:1.4.0
tag rule: never ship only latest, pin 1.4.0
latest alone: cannot tell which build is running
\`\`\``,
    hints: [
      "Build the full image name once: `name := registry + \"/\" + image + \":\" + version`.",
      "Print both commands with %s for the name: `fmt.Printf(\"docker build -t %s .\\n\", name)`.",
      "The rule line names the pinned value 1.4.0, not the word latest.",
    ],
    keyTakeaway:
      "Push images to a registry under host, name, and a pinned version tag, never under latest alone.",
    starterCode: `package main

import "fmt"

func main() {
	registry := "registry.example.com"
	image := "myapp"
	version := "1.4.0"
	name := registry + "/" + image + ":" + version

	fmt.Printf("docker build -t %s .\\n", name)
	// TODO: print the push line, the tag rule, and the latest warning
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	registry := "registry.example.com"
	image := "myapp"
	version := "1.4.0"
	name := registry + "/" + image + ":" + version

	fmt.Printf("docker build -t %s .\\n", name)
	fmt.Printf("docker push %s\\n", name)
	fmt.Printf("tag rule: never ship only latest, pin %s\\n", version)
	fmt.Println("latest alone: cannot tell which build is running")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the push command with the full image name",
        type: "stdout_contains",
        expected: "docker push registry.example.com/myapp:1.4.0",
      },
      {
        id: "t2",
        description: "States the pinned tag rule",
        type: "stdout_contains",
        expected: "tag rule: never ship only latest, pin 1.4.0",
      },
    ],
  },
  {
    id: "38-16",
    moduleId: "38-docker-for-go-developers",
    title: "Debugging a Container: Logs, Exec, and Inspect",
    slug: "debugging-a-container-logs-exec-and-inspect",
    explanationMarkdown: `# Debugging a Container: Logs, Exec, and Inspect

The container exited two minutes ago and the code is fine on your laptop. You have three questions: what did it print, what is still true inside it, and how did it die. Three commands answer those three questions. Guessing from the outside answers none of them.

Logs are the text your program writes to standard output and standard error. Standard output is the normal text stream. Standard error is the stream for error messages. Docker captures both streams and serves them back on demand.

| Command | Shows you |
| :--- | :--- |
| \`docker logs app\` | everything the process printed, oldest first |
| \`docker exec -it app sh\` | a new shell inside the running container |
| \`docker inspect app\` | state, network address, mounts, and exit code |

## Logs first, always

\`\`\`bash
docker logs app
2026-01-01T10:00:00Z starting server on :8080
2026-01-01T10:00:05Z listening ready
\`\`\`

Log lines carry timestamps, so order and gaps mean something. A five second gap between start and ready tells a story about a slow dependency. A missing ready line plus a panic trace tells another. Read logs for a dead container and a live one the same way: from the last lines backward.

Your program should print structured lines with times, levels, and ids. Lesson 6 set the log level from the environment. A debug level at run time turns a vague failure into a readable trail.

## Exec opens a second door

\`docker exec\` runs a new process inside a running container. A flag pair \`-it\` gives it a terminal you can type in. From that shell you can check the file system, test a port with a local request, and look at environment variables. You inspect the crime scene without restarting anything.

Exec has limits. It needs a shell binary in the image. Scratch and distroless have none, per lesson 12. It also needs a running container. An exited container takes no exec. For dead processes, logs and inspect carry the evidence.

> **Gotcha:** \`docker exec\` runs as the container user by default. Lesson 11 set that user to \`appuser\`, so your shell cannot write root owned folders. That friction is correct behavior, not a bug. Use \`-u root\` only when you mean it.

## Inspect explains the death

\`docker inspect\` prints the full JSON state of a container. The useful fields: the exit code, the run state, the network IP address, and the mounts. An exit code of 137 means the kernel killed the process, often for running out of memory. A code of 2 with a panic in the logs closes the case the other way.

Read all three in order: logs for the story, inspect for the facts, exec for live questions. Most container mysteries end at the logs. The other two commands cover the rest.

Start with logs, confirm the facts with inspect, and exec in only while the container still runs.`,
    exercise: `A service dies on the server but runs on your laptop. Print the three debug commands and what each one shows, with sample log lines.

1. Print \`docker logs app\`, then the two fixed timestamp log lines.
2. Print \`docker exec -it app sh\`, then one line on what exec does.
3. Print the inspect sentence last.

\`\`\`
Expected output:
docker logs app
2026-01-01T10:00:00Z starting server on :8080
2026-01-01T10:00:05Z listening ready
docker exec -it app sh
exec runs a new process inside the running container
docker inspect app shows state, IP, mounts, exit code
\`\`\``,
    hints: [
      "Keep the log lines as fixed strings in a slice. Timestamps are plain text here, no clock call needed.",
      "Print the logs command, loop the slice, then print the exec command and its note.",
      "The inspect line packs four facts: state, IP, mounts, exit code.",
    ],
    keyTakeaway:
      "Read logs for the story, inspect for the facts, and exec in only while the container still runs.",
    starterCode: `package main

import "fmt"

func main() {
	logs := []string{
		"2026-01-01T10:00:00Z starting server on :8080",
		// TODO: add the listening ready line with its timestamp
	}

	fmt.Println("docker logs app")
	for _, line := range logs {
		fmt.Println(line)
	}
	// TODO: print the exec command, its note, and the inspect line
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	logs := []string{
		"2026-01-01T10:00:00Z starting server on :8080",
		"2026-01-01T10:00:05Z listening ready",
	}

	fmt.Println("docker logs app")
	for _, line := range logs {
		fmt.Println(line)
	}
	fmt.Println("docker exec -it app sh")
	fmt.Println("exec runs a new process inside the running container")
	fmt.Println("docker inspect app shows state, IP, mounts, exit code")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints a timestamped log line",
        type: "stdout_contains",
        expected: "2026-01-01T10:00:05Z listening ready",
      },
      {
        id: "t2",
        description: "Prints what inspect shows",
        type: "stdout_contains",
        expected: "docker inspect app shows state, IP, mounts, exit code",
      },
    ],
  },
];
