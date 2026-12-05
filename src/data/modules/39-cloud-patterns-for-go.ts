import type { Lesson } from "@/types/curriculum";

export const MODULE_39_LESSONS: Lesson[] = [
  {
    id: "39-01",
    moduleId: "39-cloud-patterns-for-go",
    title: "Twelve-Factor Rules, in Plain Terms",
    slug: "twelve-factor-rules-in-plain-terms",
    explanationMarkdown: `# Twelve-Factor Rules, in Plain Terms

Your service runs on your laptop. Then you deploy it, and it breaks. The port was hard-coded. A file path existed only on your disk. The session data sat in memory on one machine. The code is fine. The match to the platform is wrong.

The Twelve-Factor rules are a short list of habits for programs that run on cloud platforms. A cloud platform is a service that runs your program for you, stops it, starts it again, and runs copies of it. The rules were written down in 2011. They still describe how those platforms expect your program to behave.

| Number | Factor | The rule in one line |
| :--- | :--- | :--- |
| 1 | Codebase | One codebase in version control, many deploys |
| 2 | Dependencies | Declare dependencies. Do not trust what is installed |
| 3 | Config | Store config in the environment, not in code |
| 4 | Backing services | Treat a database as a service you can swap |
| 5 | Build, release, run | Keep build, release, and run as separate stages |
| 6 | Processes | Run the app as stateless processes |
| 7 | Port binding | Export the service through a port it binds itself |
| 8 | Concurrency | Scale out by running more processes |
| 9 | Disposability | Start fast, stop fast, redo work safely |
| 10 | Dev/prod parity | Keep dev, staging, and production alike |
| 11 | Logs | Treat logs as a stream of events |
| 12 | Admin processes | Run admin tasks as one-off processes |

\`\`\`go
for i, f := range factors {
	fmt.Printf("%d. %s: %s\\n", i+1, f.Name, f.Rule)
}
\`\`\`

## Config is not code

Config is the set of values that change between runs. The port is config. The database address is config. The log level is config. When config lives in the environment, the same built program runs in staging and in production. Only the environment values change. Environment values come from environment variables. An environment variable is a name and a value the platform sets before your program starts.

A backing service is a resource your program uses from outside itself. A database is the common one. The rule says: reach it through an address from config. Then you can point the same program at a local database today and a hosted one tomorrow.

> **Why it matters:** if a password sits in your source code, anyone who can read the repo has it. If the password comes from the environment, the repo holds no secret at all.

## Processes hold nothing sticky

Stateless means a process keeps no data that it needs later. Each request reads what it needs from a store. Then any copy of your program can answer any request. A sticky process breaks when the platform starts a second copy. The second copy has an empty memory.

Disposability means the platform can stop and start your process at any time. Startup must be fast. Shutdown must be clean. Work that was in progress must finish or be safe to redo.

## Logs and admin work follow the same shape

Logs are a stream of events. Your program writes lines to standard output. The platform collects them, stores them, and shows them. Your program never opens a log file of its own.

Admin work, such as a one-off database fix, runs as a short process with the same code and the same config. You never log into the running process to fix it by hand.

> **Rule of thumb:** if you must edit code to move the program to a new server, you broke one of the twelve rules. Find which one, and fix that instead.

The good news is that Go programs fit these rules with little effort. Standard output is a print. Environment variables are one standard library call. Ports are yours to bind. The next lessons take the rules one by one.`,
    exercise: `Your team prints a checklist before the first deploy. The checklist is the twelve factors, in order.

1. Define a \`Factor\` struct with \`Name\` and \`Rule\` string fields.
2. Fill a slice with all twelve factors, in the order from the lesson table.
3. Print each factor as a numbered line: number, name, colon, rule.

\`\`\`
Expected output:
1. Codebase: One codebase in version control, many deploys
2. Dependencies: Declare dependencies, do not rely on what is installed
3. Config: Store config in the environment, not in code
4. Backing services: Treat a database as an attached service you can swap
5. Build, release, run: Keep build, release, and run as separate stages
6. Processes: Run the app as stateless processes
7. Port binding: Export the service through a port, with no server to install
8. Concurrency: Scale out by running more processes
9. Disposability: Start fast, stop fast, and finish or redo work safely
10. Dev/prod parity: Keep dev, staging, and production as alike as you can
11. Logs: Treat logs as a stream of events
12. Admin processes: Run admin tasks as one-off processes with the same code
\`\`\``,
    hints: [
      "Each factor is a name plus a one-line rule. Hold both in one struct.",
      "Put the twelve values in a `[]Factor` slice literal and print with a `range` loop.",
      "Print with `fmt.Printf(\"%d. %s: %s\\n\", i+1, f.Name, f.Rule)`.",
    ],
    keyTakeaway:
      "Keep config in the environment, keep processes stateless, and write logs to standard output, so the platform can run any copy of your program anywhere.",
    starterCode: `package main

import "fmt"

type Factor struct {
	Name string
	Rule string
}

func main() {
	factors := []Factor{
		{"Codebase", "One codebase in version control, many deploys"},
		{"Dependencies", "Declare dependencies, do not rely on what is installed"},
		{"Config", "Store config in the environment, not in code"},
		// TODO: add the remaining nine factors, in order.
	}

	for i, f := range factors {
		fmt.Printf("%d. %s: %s\\n", i+1, f.Name, f.Rule)
	}
}
`,
    solutionCode: `package main

import "fmt"

type Factor struct {
	Name string
	Rule string
}

func factors() []Factor {
	return []Factor{
		{"Codebase", "One codebase in version control, many deploys"},
		{"Dependencies", "Declare dependencies, do not rely on what is installed"},
		{"Config", "Store config in the environment, not in code"},
		{"Backing services", "Treat a database as an attached service you can swap"},
		{"Build, release, run", "Keep build, release, and run as separate stages"},
		{"Processes", "Run the app as stateless processes"},
		{"Port binding", "Export the service through a port, with no server to install"},
		{"Concurrency", "Scale out by running more processes"},
		{"Disposability", "Start fast, stop fast, and finish or redo work safely"},
		{"Dev/prod parity", "Keep dev, staging, and production as alike as you can"},
		{"Logs", "Treat logs as a stream of events"},
		{"Admin processes", "Run admin tasks as one-off processes with the same code"},
	}
}

func main() {
	for i, f := range factors() {
		fmt.Printf("%d. %s: %s\\n", i+1, f.Name, f.Rule)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the first factor as a numbered line",
        type: "stdout_contains",
        expected: "1. Codebase: One codebase in version control, many deploys",
      },
      {
        id: "t2",
        description: "Prints the twelfth factor last",
        type: "stdout_contains",
        expected: "12. Admin processes: Run admin tasks as one-off processes with the same code",
      },
    ],
  },
  {
    id: "39-02",
    moduleId: "39-cloud-patterns-for-go",
    title: "Config from Environment Variables",
    slug: "config-from-environment-variables",
    explanationMarkdown: `# Config from Environment Variables

You hard-code port 8080 and a database address into the program. It passes every test on your machine. On the platform it fails at once. The platform already picked a port for you. The database lives at a different address. Worse, your database password is now in the source code for anyone to read.

Environment variables solve all three problems. An environment variable is a named value the operating system hands to your program when it starts. The platform sets values such as \`PORT\` and \`DATABASE_URL\`. Your program reads them. The same built program then runs anywhere. Only the values change.

\`\`\`go
func lookup(env map[string]string, key, fallback string) string {
	if v, ok := env[key]; ok && v != "" {
		return v
	}
	return fallback
}
\`\`\`

| Variable | Meaning | Default when unset |
| :--- | :--- | :--- |
| \`PORT\` | The port the service binds | \`8080\` |
| \`DATABASE_URL\` | Where the database is | none. It is required |
| \`LOG_LEVEL\` | How much the program logs | \`info\` |

## One lookup function, one place for defaults

Read every setting through one small function. The function takes the map of values, a key, and a fallback. If the key is present and not empty, it returns the value. Otherwise it returns the fallback.

Defaults keep a local run working. You can run the program on your laptop with no setup at all. The port falls back to 8080. The log level falls back to info. A required value gets no fallback. \`DATABASE_URL\` should fail loudly when it is missing. A made-up database address would fail later, in a harder place.

> **Why it matters:** in real Go code you read \`os.Getenv("PORT")\`. That works the same way. The lookup takes a map here so the program is deterministic. Deterministic means the same input always gives the same output. No machine state can change the result.

## Secrets stay out of the repo

A secret is a value that must stay private. A database password is a secret. An API token is a secret. Secrets belong in environment variables set by the platform. They never belong in source code. Source code gets copied, backed up, and shared. Every copy of a hard-coded secret is a leak waiting to happen.

Harmless values can still have defaults in code. A port number is not a secret. A log level is not a secret. The line is simple. If leaking the value would hurt you, it comes from the environment with no default.

> **Gotcha:** an empty value is not a missing value, but treat them the same. Platforms sometimes set a variable to an empty string when you clear it. The \`v != ""\` check in \`lookup\` catches that case.

## Print the resolved config at startup

Resolved config is the final set of values after defaults are applied. Print it once at startup. One line per value is enough. When the service misbehaves on the platform, the log shows exactly which port and which database it used. You stop guessing.

Keep the print small. Do not print secret values. Print \`DATABASE_URL\` with its host, or print that it is set. The point is to confirm the source was the environment, not to copy secrets into logs.

> **Rule of thumb:** every value that differs between your laptop and production comes from the environment. Every value that is the same everywhere can live in code.`,
    exercise: `A small service resolves its config from a fixed set of environment values, given as a map in the starter code. \`LOG_LEVEL\` is not set, so the default must win.

1. Write \`lookup(env, key, fallback)\`. Return the stored value when the key exists and is not empty. Otherwise return the fallback.
2. Resolve \`PORT\` with fallback \`8080\`, \`DATABASE_URL\` with fallback \`unset\`, and \`LOG_LEVEL\` with fallback \`info\`.
3. Print the three resolved values, one per line, then print \`config_source=environment\`.

\`\`\`
Expected output:
PORT=9090
DATABASE_URL=postgres://localhost:5432/app
LOG_LEVEL=info
config_source=environment
\`\`\``,
    hints: [
      "The map lookup returns two values: the stored string and an `ok` bool. Check both.",
      "A comma-ok lookup looks like `v, ok := env[key]`. Return `v` only when `ok` is true and `v` is not empty.",
      "Use `fmt.Printf(\"PORT=%s\\n\", lookup(env, \"PORT\", \"8080\"))` for each line.",
    ],
    keyTakeaway:
      "Read config from environment variables through one lookup function, give harmless values safe defaults, and give required secrets no default at all.",
    starterCode: `package main

import "fmt"

func lookup(env map[string]string, key, fallback string) string {
	// TODO: return the stored value when the key exists and is not
	// empty. Otherwise return the fallback.
	return env[key]
}

func main() {
	env := map[string]string{
		"PORT":         "9090",
		"DATABASE_URL": "postgres://localhost:5432/app",
		// LOG_LEVEL is not set on purpose.
	}

	fmt.Printf("PORT=%s\\n", lookup(env, "PORT", "8080"))
	// TODO: print DATABASE_URL and LOG_LEVEL the same way.
	// TODO: print config_source=environment.
}
`,
    solutionCode: `package main

import "fmt"

func lookup(env map[string]string, key, fallback string) string {
	if v, ok := env[key]; ok && v != "" {
		return v
	}
	return fallback
}

func main() {
	env := map[string]string{
		"PORT":         "9090",
		"DATABASE_URL": "postgres://localhost:5432/app",
	}

	port := lookup(env, "PORT", "8080")
	databaseURL := lookup(env, "DATABASE_URL", "unset")
	logLevel := lookup(env, "LOG_LEVEL", "info")

	fmt.Printf("PORT=%s\\n", port)
	fmt.Printf("DATABASE_URL=%s\\n", databaseURL)
	fmt.Printf("LOG_LEVEL=%s\\n", logLevel)
	fmt.Println("config_source=environment")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the port taken from the environment map",
        type: "stdout_contains",
        expected: "PORT=9090",
      },
      {
        id: "t2",
        description: "Prints the default log level when the variable is unset",
        type: "stdout_contains",
        expected: "LOG_LEVEL=info",
      },
    ],
  },
  {
    id: "39-03",
    moduleId: "39-cloud-patterns-for-go",
    title: "Validate Config at Startup and Fail Fast",
    slug: "validate-config-at-startup-and-fail-fast",
    explanationMarkdown: `# Validate Config at Startup and Fail Fast

Your service starts cleanly on the platform. It binds no port. It connects to no database. Then every request fails, one by one, for the next hour. The cause turns out to be a typo. \`PORT\` was set to \`90999\`, a number no port can hold. The program knew nothing about the error. It found out the slow way, in front of users.

Fail fast means checking config at startup and stopping at once when something is wrong. Startup is the moment your program begins. A program that cannot possibly work should exit before it accepts a single request. A clear error message in the log beats an hour of broken replies.

\`\`\`go
port, err := strconv.Atoi(cfg.Port)
if err != nil {
	problems = append(problems, "PORT is not a number: "+cfg.Port)
} else if port < 1 || port > 65535 {
	problems = append(problems, fmt.Sprintf("PORT out of range 1-65535: %d", port))
}
\`\`\`

| Check | What goes wrong | Why it must fail now |
| :--- | :--- | :--- |
| \`DATABASE_URL\` present | The program has no database to use | Every request needs the database |
| \`PORT\` is a number | \`Atoi\` returns an error | The service cannot bind a word |
| \`PORT\` between 1 and 65535 | The port does not exist | The platform can never reach it |

## Collect every problem, then exit once

Validate returns a list of problems. A list lets you report all faults in one run. The operator fixes the port and the missing database address in one visit. With one error at a time, the operator visits five times and the service stays down each time.

The order of checks is simple. First, required values must be present. Then each value must parse. A parse means turning text into a number, as \`strconv.Atoi\` does. Last, the number must sit in its valid range. A port fits in the range 1 to 65535. Zero and 99999 are both outside it.

> **Why it matters:** the platform restarts a crashed program and tries again. A missing variable restarts forever. The log from a fast failure tells the operator exactly which setting to fix. A crash loop with no message tells them nothing.

## What a verdict line looks like

Print one verdict per case. A verdict is the pass or fail result for a whole config. The good case prints \`verdict=pass\` and \`problems=0\`. The bad case prints \`verdict=fail\`, the problem count, and one line per problem. Then it prints the action it takes: exit before listening.

In a real program the action is \`os.Exit(1)\`. Exit code 1 tells the platform the start failed. This lesson only prints the action. Printing keeps the check easy to test and safe to run anywhere.

> **Gotcha:** validate the resolved config, after defaults. Checking the raw environment misses the case where a default itself is wrong. Check the final values your program will actually use.

## Keep the checks next to the reads

Put validation in one function that takes the config struct. Call it from \`main\` before anything else. Nothing behind it needs to defend itself against a bad port. That keeps the rest of the program simple and honest.

> **Rule of thumb:** if a bad value can be known before the first request, the program must refuse to start. Silence at startup becomes noise later.`,
    exercise: `A service validates its config before it listens. It checks two things: \`DATABASE_URL\` must be present, and \`PORT\` must be a number from 1 to 65535. The starter code prints the verdict lines. The checks are yours to add.

1. Write \`validate(cfg)\` returning problem lines. Add \`DATABASE_URL is required\` when the database address is empty.
2. Parse \`PORT\` with \`strconv.Atoi\`. Add a problem line when the parse fails, and another when the number is outside 1 to 65535.
3. Keep the printed verdict format: \`case=NAME verdict=pass problems=0\` for a good config, and a fail line plus one \`problem:\` line per fault, then \`action=exit-before-listening\`, for a bad one.

\`\`\`
Expected output:
case=good verdict=pass problems=0
case=bad verdict=fail problems=2
problem: DATABASE_URL is required
problem: PORT out of range 1-65535: 99999
action=exit-before-listening
\`\`\``,
    hints: [
      "Collect problems in a `[]string`. Return the slice and let the caller decide the verdict.",
      "Parse the port with `strconv.Atoi`. An error means the text is not a number.",
      "Add problems with `append(problems, fmt.Sprintf(\"PORT out of range 1-65535: %d\", port))` when `port < 1 || port > 65535`.",
    ],
    keyTakeaway:
      "Check the resolved config once at startup, report every problem in one list, and exit before listening when the list is not empty.",
    starterCode: `package main

import "fmt"

type Config struct {
	Port        string
	DatabaseURL string
}

func validate(cfg Config) []string {
	// TODO: add a problem when DatabaseURL is empty.
	// TODO: parse Port and check the range 1 to 65535.
	return nil
}

func printCase(name string, cfg Config) {
	problems := validate(cfg)
	if len(problems) == 0 {
		fmt.Printf("case=%s verdict=pass problems=0\\n", name)
		return
	}
	fmt.Printf("case=%s verdict=fail problems=%d\\n", name, len(problems))
	for _, p := range problems {
		fmt.Printf("problem: %s\\n", p)
	}
	fmt.Println("action=exit-before-listening")
}

func main() {
	printCase("good", Config{Port: "8080", DatabaseURL: "postgres://localhost:5432/app"})
	printCase("bad", Config{Port: "99999", DatabaseURL: ""})
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strconv"
)

type Config struct {
	Port        string
	DatabaseURL string
}

func validate(cfg Config) []string {
	var problems []string
	if cfg.DatabaseURL == "" {
		problems = append(problems, "DATABASE_URL is required")
	}
	port, err := strconv.Atoi(cfg.Port)
	if err != nil {
		problems = append(problems, "PORT is not a number: "+cfg.Port)
	} else if port < 1 || port > 65535 {
		problems = append(problems, fmt.Sprintf("PORT out of range 1-65535: %d", port))
	}
	return problems
}

func printCase(name string, cfg Config) {
	problems := validate(cfg)
	if len(problems) == 0 {
		fmt.Printf("case=%s verdict=pass problems=0\\n", name)
		return
	}
	fmt.Printf("case=%s verdict=fail problems=%d\\n", name, len(problems))
	for _, p := range problems {
		fmt.Printf("problem: %s\\n", p)
	}
	fmt.Println("action=exit-before-listening")
}

func main() {
	printCase("good", Config{Port: "8080", DatabaseURL: "postgres://localhost:5432/app"})
	printCase("bad", Config{Port: "99999", DatabaseURL: ""})
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints a pass verdict for the good config",
        type: "stdout_contains",
        expected: "case=good verdict=pass problems=0",
      },
      {
        id: "t2",
        description: "Prints the out-of-range port problem for the bad config",
        type: "stdout_contains",
        expected: "problem: PORT out of range 1-65535: 99999",
      },
    ],
  },
  {
    id: "39-04",
    moduleId: "39-cloud-patterns-for-go",
    title: "Stateless First: Keep State in the Store",
    slug: "stateless-first-keep-state-in-the-store",
    explanationMarkdown: `# Stateless First: Keep State in the Store

A user logs in. The platform routes the next request to a second copy of your program. The login is gone. The user sees a logged-out page in the middle of their work. Nothing crashed. Your program simply kept the session in its own memory, and the second copy never had it.

State is data your program must remember between requests. A session is state. A cart is state. The fix is to keep that state in a store, not in the process. A store is a separate service, such as a database or a cache, that every copy can reach.

\`\`\`go
memA := map[string]string{"session-1": "alice"}
memB := map[string]string{}
store := map[string]string{"session-1": "alice"}
\`\`\`

| Where the session lives | Replica A finds it | Replica B finds it |
| :--- | :--- | :--- |
| In process memory | yes | no |
| In the shared store | yes | yes |

## A replica is a copy with its own memory

A replica is one running copy of your program. The platform may run two replicas, or two hundred. Each replica is a separate process. Each process starts with empty memory. A map in replica A is invisible to replica B. There is no shared variable between them, and no setting can create one.

That is why in-memory sessions break in production and work on your laptop. On your laptop there is one process. Every request hits the same memory. The bug hides until the platform adds a second copy.

> **Why it matters:** the platform stops and starts replicas without asking you. A session saved only in memory dies with the process. Users lose their work at the worst moment: mid-task, with no warning.

## The store answers the same on every replica

A store-backed session works the other way. Login writes the session to the store. Every later request reads it from the store. Replica A, replica B, and a fresh replica next week all read the same answer. The process itself holds nothing between requests.

This is what stateless means in practice. It does not mean your program keeps no data anywhere. It means the data lives outside the process, in a place built to share it. The process stays interchangeable. Lose one replica and the next one picks up where it left off.

> **Gotcha:** a small in-memory cache is fine. A cache is a copy kept for speed, and it can be rebuilt at any time. The rule is about the only copy. If losing the memory loses the data, the data is in the wrong place.

## Costs you accept on purpose

A store lookup costs a little time on each request. That is the price of the second replica working at all. In exchange you get scaling, restarts that lose nothing, and deploys that swap processes freely. For most services the trade is clearly worth it. Keep the process light. Let the store do the remembering.

> **Rule of thumb:** if a process died right now, what would users lose? If the answer is anything they care about, that data belongs in the store.`,
    exercise: `Two replicas of a service share one session id, \`session-1\`, for user \`alice\`. Replica A saved the session in its own memory. The shared store holds the same session for both replicas. Simulate the lookups and print the outcomes.

1. Write \`find(m, id)\` returning the user and a found flag from a \`map[string]string\`.
2. Print the memory lookup on replica A, then on replica B. A missing user prints as \`-\`.
3. Print the store lookup on replica B.

\`\`\`
Expected output:
memory replica=A session=found user=alice
memory replica=B session=missing user=-
store replica=B session=found user=alice
\`\`\``,
    hints: [
      "Each replica has its own map. The store is one more map, shared by all replicas in the simulation.",
      "Look up with the comma-ok form: `user, ok := m[id]`.",
      "Print `missing` with user `-` when `ok` is false, and `found` with the user when it is true.",
    ],
    keyTakeaway:
      "Keep sessions and carts in a shared store, not in process memory, so any replica can answer any request.",
    starterCode: `package main

import "fmt"

func find(m map[string]string, id string) (string, bool) {
	// TODO: look id up in m and return the user and the ok flag.
	return "", false
}

func main() {
	memA := map[string]string{"session-1": "alice"}
	memB := map[string]string{}
	store := map[string]string{"session-1": "alice"}

	// TODO: print the lookup on replica A from memA.
	// TODO: print the lookup on replica B from memB.
	// TODO: print the store lookup on replica B from store.
	_, _, _ = memA, memB, store
	fmt.Println("replicas=2")
}
`,
    solutionCode: `package main

import "fmt"

func find(m map[string]string, id string) (string, bool) {
	user, ok := m[id]
	return user, ok
}

func printOutcome(source, replica string, m map[string]string) {
	user, ok := find(m, "session-1")
	if !ok {
		fmt.Printf("%s replica=%s session=missing user=-\\n", source, replica)
		return
	}
	fmt.Printf("%s replica=%s session=found user=%s\\n", source, replica, user)
}

func main() {
	memA := map[string]string{"session-1": "alice"}
	memB := map[string]string{}
	store := map[string]string{"session-1": "alice"}

	printOutcome("memory", "A", memA)
	printOutcome("memory", "B", memB)
	printOutcome("store", "B", store)
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the in-memory session missing on replica B",
        type: "stdout_contains",
        expected: "memory replica=B session=missing user=-",
      },
      {
        id: "t2",
        description: "Shows the store-backed session found on replica B",
        type: "stdout_contains",
        expected: "store replica=B session=found user=alice",
      },
    ],
  },
  {
    id: "39-05",
    moduleId: "39-cloud-patterns-for-go",
    title: "Concurrency by Running More Processes",
    slug: "concurrency-by-running-more-processes",
    explanationMarkdown: `# Concurrency by Running More Processes

Traffic grows tenfold on launch day. Your one process is saturated. The obvious fix cools on contact with the platform: you cannot tell the platform to give your single process ten times the machine. You can only ask for more copies.

Concurrency means handling many requests at the same time. The Twelve-Factor answer is to run more processes. A process is one running copy of your program with its own memory. Ten copies handle roughly ten times the work of one copy.

\`\`\`go
const (
	units             = 3
	processesPerUnit  = 2
	workersPerProcess = 5
)
totalProcesses := units * processesPerUnit
totalWorkers := totalProcesses * workersPerProcess
\`\`\`

| Term | Meaning | Value here |
| :--- | :--- | :--- |
| Unit | One deployable copy on the platform | 3 |
| Process | One running program inside a unit | 2 per unit |
| Worker | One goroutine handling a task | 5 per process |

## Units, processes, and workers are not the same

A unit is what the platform runs. A unit holds one or more processes. In Go you usually run one main process per unit. Inside that process, goroutines do the parallel work. A goroutine is a lightweight task that Go schedules inside the process. Goroutines are cheap, so a process can hold thousands.

Workers in this lesson are your goroutines counted flatly. Five workers per process times six processes is a capacity number you can plan with. The notice on the right is the point: capacity on a platform comes from multiplication, not from tuning one process forever.

> **Why it matters:** a single process has a ceiling. Memory, file handles, and one machine all cap it. More processes spread the load across machines. Each new process is a fresh copy with fresh memory.

## Processes share nothing

Shared nothing is the rule that makes scaling work. Processes share no memory. They share no files opened by the other copy. They share no variables. Each process reads the same config from the environment and reads the same store. That is all they share, and it is enough.

Shared nothing is also why lesson 4 comes first. Sessions in memory break the rule. The moment two processes must agree, you put the agreed data in the store. Then processes stay interchangeable again.

> **Gotcha:** threads inside one process share memory. That sharing is fine inside a process. It does not cross process boundaries. Code that passes data through a global variable works in tests and breaks when the platform runs two copies.

## Do the math before the platform does it for you

Start from the load. Say each process handles 5 workers well. Three units with two processes each give six processes. Six processes times five workers is thirty workers of capacity. If that is not enough, raise the unit count. The process code does not change at all.

> **Rule of thumb:** scale out by adding processes, scale in by removing them. If adding a copy requires a code change, the copies are not interchangeable yet. Fix that first.`,
    exercise: `A service runs on a platform with 3 units. Each unit runs 2 processes. Each process runs 5 workers. Compute the totals in Go and print them.

1. Set constants for units, processes per unit, and workers per process: 3, 2, and 5.
2. Multiply to get total processes, then total workers.
3. Print the three input values, the two totals, and the shared-nothing rule line.

\`\`\`
Expected output:
units=3 processes_per_unit=2 workers_per_process=5
total_processes=6
total_workers=30
rule=processes share nothing
\`\`\``,
    hints: [
      "Capacity is a multiplication. Processes come first, then workers per process.",
      "Use constants with `const`. Constants are values fixed at compile time.",
      "Print with `fmt.Printf(\"total_workers=%d\\n\", units*processesPerUnit*workersPerProcess)`.",
    ],
    keyTakeaway:
      "On a platform, concurrency grows by running more processes, because processes share nothing and each copy adds full capacity.",
    starterCode: `package main

import "fmt"

const (
	units             = 3
	processesPerUnit  = 2
	workersPerProcess = 5
)

func main() {
	fmt.Printf("units=%d processes_per_unit=%d workers_per_process=%d\\n", units, processesPerUnit, workersPerProcess)
	// TODO: compute total processes and total workers.
	// TODO: print both totals and the shared-nothing rule.
}
`,
    solutionCode: `package main

import "fmt"

const (
	units             = 3
	processesPerUnit  = 2
	workersPerProcess = 5
)

func main() {
	totalProcesses := units * processesPerUnit
	totalWorkers := totalProcesses * workersPerProcess

	fmt.Printf("units=%d processes_per_unit=%d workers_per_process=%d\\n", units, processesPerUnit, workersPerProcess)
	fmt.Printf("total_processes=%d\\n", totalProcesses)
	fmt.Printf("total_workers=%d\\n", totalWorkers)
	fmt.Println("rule=processes share nothing")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the total process count from units times processes per unit",
        type: "stdout_contains",
        expected: "total_processes=6",
      },
      {
        id: "t2",
        description: "Prints the total worker count across all processes",
        type: "stdout_contains",
        expected: "total_workers=30",
      },
    ],
  },
  {
    id: "39-06",
    moduleId: "39-cloud-patterns-for-go",
    title: "Disposability: Stop and Start Cleanly",
    slug: "disposability-stop-and-start-cleanly",
    explanationMarkdown: `# Disposability: Stop and Start Cleanly

The platform decides your process ends today. It may deploy a new version. It may move you to a bigger machine. It may kill a process that looks stuck. No warning is given, and no second process waits politely for your current task to finish.

Disposability means your program treats every process as throwaway. A disposable process starts fast, stops clean, and loses nothing that matters when it dies. The platform gets freedom. Your users get a service that survives restarts they never notice.

| Moment | Steps that must be fast or clean |
| :--- | :--- |
| Startup | Load config, open the store, bind the port, start workers |
| Shutdown | Stop new work, finish or abandon current work, close the store |

## Startup must be seconds, not minutes

Fast startup matters because the platform waits for the new process to work. A readiness check asks whether the process can serve traffic. If startup takes ten minutes, the platform may kill the new process as unhealthy before it ever answers. Slow startup also slows every deploy and every recovery from a crash.

Keep startup in order and keep it small. Load config first, so a bad config fails before other work begins. Open the store next. Bind the port. Start workers last. Each step is quick on its own. Together they still finish in seconds.

> **Why it matters:** the platform restarts crashed processes on its own schedule. If startup is slow, recovery is slow. Every minute of startup is a minute with one fewer copy serving users.

## Work in progress must finish or be redoable

Long tasks are the hard case. A task is a unit of work, such as sending one email or charging one card. A task may be half done when the process dies. Define half done clearly. Two designs cover most cases.

The first design makes the task idempotent. Idempotent means running it twice gives the same result as running it once. A safe redo then costs nothing. The second design saves progress as it goes. A checkpoint is a saved marker of how far the task got. The next process resumes from the checkpoint instead of starting over.

> **Gotcha:** retrying a payment without idempotency can charge a customer twice. Interruption is normal on a platform. Any task that cannot survive a redo must save progress or refuse to start without a guarantee it cannot get.

## Shutdown runs the startup steps in reverse

Clean shutdown mirrors startup. Stop accepting new work. Let current requests finish, or abandon them safely. Close the store. Release the port. The next lesson builds this sequence in code, driven by the platform signal \`SIGTERM\`.

> **Rule of thumb:** design every task so a fresh process can redo it or resume it. If a task only works when the same process runs it start to finish, the platform will eventually prove that wrong.`,
    exercise: `A service follows the disposal rules. It starts in a few quick steps, runs one task that is interrupted and safely redone, then shuts down cleanly. Print the step log.

1. Print each startup step as \`startup step=NAME done\`, for load-config, open-store, bind-port, and start-workers. Then print \`startup=fast\`.
2. Print the task log: attempt 1 interrupted, attempt 2 done, both for \`job-7\`.
3. Print each shutdown step as \`shutdown step=NAME done\`, for drain, close-store, and release-port.

\`\`\`
Expected output:
startup step=load-config done
startup step=open-store done
startup step=bind-port done
startup step=start-workers done
startup=fast
task id=job-7 attempt=1 result=interrupted
task id=job-7 attempt=2 result=done
shutdown step=drain done
shutdown step=close-store done
shutdown step=release-port done
\`\`\``,
    hints: [
      "Hold the step names in slices. One loop prints every startup step, and one loop prints the shutdown steps.",
      "Print with `fmt.Printf(\"startup step=%s done\\n\", step)` inside the loop.",
      "The task log is two fixed lines: attempt 1 interrupted, attempt 2 done.",
    ],
    keyTakeaway:
      "Start in seconds, stop in order, and make every task idempotent or checkpointed, so the platform can kill and replace any process at any time.",
    starterCode: `package main

import "fmt"

func printSteps(prefix string, steps []string) {
	for _, s := range steps {
		fmt.Printf("%s step=%s done\\n", prefix, s)
	}
}

func main() {
	printSteps("startup", []string{"load-config"})
	// TODO: add open-store, bind-port, and start-workers.
	// TODO: print startup=fast.
	// TODO: print the two task lines for job-7.
	// TODO: print the shutdown steps: drain, close-store, release-port.
}
`,
    solutionCode: `package main

import "fmt"

func printSteps(prefix string, steps []string) {
	for _, s := range steps {
		fmt.Printf("%s step=%s done\\n", prefix, s)
	}
}

func main() {
	startup := []string{"load-config", "open-store", "bind-port", "start-workers"}
	printSteps("startup", startup)
	fmt.Println("startup=fast")

	fmt.Println("task id=job-7 attempt=1 result=interrupted")
	fmt.Println("task id=job-7 attempt=2 result=done")

	shutdown := []string{"drain", "close-store", "release-port"}
	printSteps("shutdown", shutdown)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the fast startup verdict after the startup steps",
        type: "stdout_contains",
        expected: "startup=fast",
      },
      {
        id: "t2",
        description: "Prints the interrupted task being safely redone to done",
        type: "stdout_contains",
        expected: "task id=job-7 attempt=2 result=done",
      },
    ],
  },
  {
    id: "39-07",
    moduleId: "39-cloud-patterns-for-go",
    title: "Graceful Shutdown on SIGTERM",
    slug: "graceful-shutdown-on-sigterm",
    explanationMarkdown: `# Graceful Shutdown on SIGTERM

The platform decides to deploy a new version. It sends your process a signal that the end is coming. Your process dies in the middle of a request. The user sees a cut connection, and the half-finished write lands wrong in the database. The deploy itself was routine. The shutdown was not.

A signal is a message the operating system sends to a process. \`SIGTERM\` means terminate, politely. It asks the process to stop. After a grace period the platform sends \`SIGKILL\`, which cannot be refused. Graceful shutdown is what you do with the polite warning: stop taking new work, finish what is running, then exit.

\`\`\`go
ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM)
defer stop()
\`\`\`

| Step | What happens | Why this order |
| :--- | :--- | :--- |
| 1 | Stop accepting new requests | No new work starts during the drain |
| 2 | Drain in-flight requests | Running requests finish cleanly |
| 3 | Close the store | Nothing writes after the close |
| 4 | Exit with code 0 | The platform sees a planned stop |

## The signal gives you a short, real window

\`signal.NotifyContext\` turns \`SIGTERM\` into a context. A context carries cancellation through your program. When the signal arrives, the context is cancelled. Your code watches for that and begins the shutdown sequence. The window is short. The platform allows a grace period, often tens of seconds, then forces the kill.

This lesson models the sequence instead of waiting for a real signal. The drain function takes fixed numbers: how many requests finish in each round. It prints each round and the remaining count. The model is deterministic, so the output is the same on every run.

> **Why it matters:** deploys happen constantly on a platform. Every deploy stops old processes. If shutdown corrupts work, normal deploys become incidents. Graceful shutdown turns a stop into a non-event for users.

## Drain first, close second

Order protects data. Draining means letting in-flight requests finish. In-flight means started but not yet answered. First stop accepting. New requests go to other replicas or wait for the new process. Then drain the requests already running. Only when the count reaches zero do you close the store.

Closing the store early is the classic bug. A request still in progress tries to write to a closed database. It fails. The user loses the action, and the error looks like a database problem instead of a shutdown problem.

> **Gotcha:** \`os.Exit(0)\` right after the signal skips deferred cleanup. Deferred functions run only when \`main\` returns normally. Exit at once and connections, files, and locks stay open. Shut down in order, then exit.

## The deadline still applies

Draining must end by the grace deadline. A request that hangs forever cannot block shutdown past the forced kill. Real code puts a timeout on the drain. Requests still running at the deadline are abandoned, and their tasks must be safe to redo, as lesson 6 covered.

> **Rule of thumb:** on \`SIGTERM\`, stop accepting, drain to zero or to the deadline, close in dependency order, and exit 0. Never close anything that in-flight work still needs.`,
    exercise: `A service receives \`SIGTERM\`. It stops accepting work, drains in-flight requests in two rounds (3 finish, then 2), closes the store, and exits 0. Model the drain with a function over fixed counts. Do not wait for a real signal.

1. Write \`drain(finishing)\` returning the total completed. Print \`drain round=N finished=F remaining=R\` after each round.
2. Print the signal line first: \`signal=SIGTERM action=stop-accepting\`.
3. After the rounds print \`drain done completed=T\`, then \`close store=done\`, then \`exit code=0\`.

\`\`\`
Expected output:
signal=SIGTERM action=stop-accepting
drain round=1 finished=3 remaining=2
drain round=2 finished=2 remaining=0
drain done completed=5
close store=done
exit code=0
\`\`\``,
    hints: [
      "The total in flight is the sum of the rounds. Subtract each round from a running remaining count.",
      "Loop with `for i, finished := range finishing`. Round numbers start at 1, so print `i+1`.",
      "Return the completed total from `drain` and print it after the loop in `main`.",
    ],
    keyTakeaway:
      "On SIGTERM, stop accepting new work, drain in-flight requests to zero, close the store, and only then exit.",
    starterCode: `package main

import "fmt"

func drain(finishing []int) int {
	// TODO: track remaining and completed.
	// TODO: print one drain round line per entry.
	return 0
}

func main() {
	fmt.Println("signal=SIGTERM action=stop-accepting")
	// TODO: call drain with []int{3, 2}.
	// TODO: print drain done, close store=done, and exit code=0.
}
`,
    solutionCode: `package main

import "fmt"

func drain(finishing []int) int {
	remaining := 0
	for _, n := range finishing {
		remaining += n
	}
	completed := 0
	for i, finished := range finishing {
		remaining -= finished
		completed += finished
		fmt.Printf("drain round=%d finished=%d remaining=%d\\n", i+1, finished, remaining)
	}
	return completed
}

func main() {
	fmt.Println("signal=SIGTERM action=stop-accepting")
	completed := drain([]int{3, 2})
	fmt.Printf("drain done completed=%d\\n", completed)
	fmt.Println("close store=done")
	fmt.Println("exit code=0")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the first drain round with the remaining count",
        type: "stdout_contains",
        expected: "drain round=1 finished=3 remaining=2",
      },
      {
        id: "t2",
        description: "Prints the completed total after draining",
        type: "stdout_contains",
        expected: "drain done completed=5",
      },
    ],
  },
  {
    id: "39-08",
    moduleId: "39-cloud-patterns-for-go",
    title: "Liveness and Readiness Endpoints",
    slug: "liveness-and-readiness-endpoints",
    explanationMarkdown: `# Liveness and Readiness Endpoints

Your process is running. It answers nothing correctly because the database is down. The platform keeps sending it requests. Users fail at the same rate. A second replica with a working database sits idle. The platform never knew to shift traffic, because nobody told it which replica was fit to serve.

Health endpoints tell the platform two different things. Liveness asks: is the process alive? Readiness asks: can this process serve traffic right now? An endpoint is a URL your program answers. The platform calls these URLs on a timer and acts on the status code.

\`\`\`go
func healthz() (int, string) {
	return 200, "ok"
}

func readyz(dbUp, draining bool) (int, string) {
	if draining {
		return 503, "draining"
	}
	if !dbUp {
		return 503, "not ready"
	}
	return 200, "ready"
}
\`\`\`

| Endpoint | Answers 200 when | A failure means | Platform action |
| :--- | :--- | :--- | :--- |
| \`/healthz\` | The process is alive | The process is stuck or dead | Restart the process |
| \`/readyz\` | Dependencies are up and work is accepted | This copy cannot serve now | Stop routing traffic to it |

## Liveness checks almost nothing, on purpose

\`/healthz\` should return 200 as long as the process runs. It must not check the database. It must not check the network. The point of a liveness failure is a restart, so liveness may only fail when a restart would help: a deadlocked process, a wedged event loop, a frozen handler.

If liveness checks the database, a database outage makes every process fail liveness. The platform restarts every process. Every restarted process fails again. The outage gains a restart loop on top of itself, and recovery waits behind useless restarts.

> **Why it matters:** the platform trusts these endpoints completely. It restarts on your word and routes traffic on your word. A lazy check in the wrong endpoint turns a small outage into a large one.

## Readiness checks everything traffic needs

\`/readyz\` is the traffic gate. It returns 200 only when the database is reachable, required stores are connected, and the process is not shutting down. During graceful shutdown the process sets readiness to false first. Traffic drains away before the drain of in-flight work even begins.

A 503 status means the service is unavailable. That is the correct answer for not ready. The platform reads 503 as: alive, but send traffic elsewhere. A 200 with body \`ready\` means: send it here.

> **Gotcha:** readiness that checks too little routes traffic to a copy that cannot serve. Readiness that flaps on every slow database call makes traffic bounce between replicas. Check the dependency is reachable. Do not run a full query suite inside the check.

## Two answers, two fixes

Keep the split strict. A liveness failure says the process itself is broken. A platform restart is the fix. A readiness failure says this copy cannot serve now. Waiting, or routing elsewhere, is the fix. Mixing the two sends the platform the wrong remedy every time.

> **Rule of thumb:** \`/healthz\` proves the process lives and checks nothing else. \`/readyz\` proves the copy can serve, with dependencies up and shutdown not started.`,
    exercise: `A service exposes two health answers. Liveness always passes while the process runs. Readiness passes only when the database is up and the process is not draining. Print the answers for four fixed cases.

1. Write \`healthz()\` returning code 200 and body \`ok\`, whatever the database state.
2. Write \`readyz(dbUp, draining)\`. Return 503 \`draining\` when draining, 503 \`not ready\` when the database is down, otherwise 200 \`ready\`.
3. Print one line per case in the order shown in the expected output.

\`\`\`
Expected output:
healthz db=down code=200 body=ok
readyz db=up draining=false code=200 body=ready
readyz db=down draining=false code=503 body=not ready
readyz db=up draining=true code=503 body=draining
\`\`\``,
    hints: [
      "Liveness ignores its inputs. It returns `200, \"ok\"` always.",
      "Check draining before the database in `readyz`. A draining copy must refuse traffic even with the database up.",
      "Print the code and body from the returned pair: `fmt.Printf(\"readyz db=%s draining=%t code=%d body=%s\\n\", ...)`.",
    ],
    keyTakeaway:
      "Liveness proves only that the process is alive, so a restart can fix it. Readiness proves this copy can serve now, so the platform should route traffic to it.",
    starterCode: `package main

import "fmt"

func healthz() (int, string) {
	return 200, "ok"
}

func readyz(dbUp, draining bool) (int, string) {
	// TODO: return 503 draining when draining is true.
	// TODO: return 503 not ready when dbUp is false.
	return 200, "ready"
}

func main() {
	code, body := healthz()
	fmt.Printf("healthz db=down code=%d body=%s\\n", code, body)
	// TODO: print the three readyz cases.
}
`,
    solutionCode: `package main

import "fmt"

func healthz() (int, string) {
	return 200, "ok"
}

func readyz(dbUp, draining bool) (int, string) {
	if draining {
		return 503, "draining"
	}
	if !dbUp {
		return 503, "not ready"
	}
	return 200, "ready"
}

func printReadyz(dbLabel string, dbUp, draining bool) {
	code, body := readyz(dbUp, draining)
	fmt.Printf("readyz db=%s draining=%t code=%d body=%s\\n", dbLabel, draining, code, body)
}

func main() {
	code, body := healthz()
	fmt.Printf("healthz db=down code=%d body=%s\\n", code, body)

	printReadyz("up", true, false)
	printReadyz("down", false, false)
	printReadyz("up", true, true)
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows liveness passing even while the database is down",
        type: "stdout_contains",
        expected: "healthz db=down code=200 body=ok",
      },
      {
        id: "t2",
        description: "Shows readiness refusing traffic while draining",
        type: "stdout_contains",
        expected: "readyz db=up draining=true code=503 body=draining",
      },
    ],
  },
  {
    id: "39-09",
    moduleId: "39-cloud-patterns-for-go",
    title: "Timeouts on Every Outbound Call",
    slug: "timeouts-on-every-outbound-call",
    explanationMarkdown: `# Timeouts on Every Outbound Call

One downstream service slows down. Your program waits for it with no limit. The waiting goroutine holds its connection open. The next request waits too. Within a minute every goroutine is parked on the same slow service, and your healthy service looks dead. The slow service was only ever slow.

A timeout is a deadline on a call. An outbound call leaves your program and waits on something else: a database, another service, an HTTP endpoint. The timeout says: wait at most this long, then give up and report an error. Giving up on time keeps one slow dependency from consuming all of you.

\`\`\`go
ctx, cancel := context.WithTimeout(context.Background(), 250*time.Millisecond)
defer cancel()
\`\`\`

| Call | Duration | Timeout | Verdict |
| :--- | :--- | :--- | :--- |
| fast | 40 ms | 250 ms | ok |
| slow | 900 ms | 250 ms | timeout |
| edge | 250 ms | 250 ms | ok |

## A context carries the deadline

\`context.WithTimeout\` makes a child context with a deadline. A context is a value that carries cancellation and deadlines through your calls. Pass the context to the HTTP client, the database driver, or any function that accepts one. When the deadline passes, the context is cancelled. Well-behaved code stops waiting at once.

This lesson compares fixed durations instead of sleeping. Deterministic means the output is the same every run. A duration of 900 against a timeout of 250 exceeds the deadline. A duration of 40 does not. The edge case matters: a call that takes exactly the timeout is within it. Only a duration greater than the timeout fails.

> **Why it matters:** without a deadline, wait time is set by the slowest failure you own. With a deadline, wait time is a number you chose. That number is the difference between a degraded service and a dead one.

## Every call needs one, not just the slow ones

Set a timeout on every outbound call. HTTP calls, database queries, cache lookups, queue publishes: all of them. The call that hangs is rarely the call you expected to hang. A timeout you set later, after an outage, is a timeout the outage had to teach you.

Pick the value from your budget. A budget is the total time a request may take. If the whole request may take one second, no single call inside it may take the full second. Nested timeouts must fit inside outer ones. A timeout longer than the caller's own deadline never fires, because the caller gives up first.

> **Gotcha:** a timeout only works if the called code respects the context. A function that ignores its context keeps working after the deadline. Your goroutine is freed, but the stray work still runs. Pass the context everywhere, and check it in long loops.

## Errors should say they timed out

Return a distinct timeout error. Distinct means the caller can tell a timeout apart from a refused connection. Lesson 10 uses that distinction: timeouts are retryable, refusals often are not. A vague error forces the caller to guess, and guesses retry the wrong failures.

> **Rule of thumb:** no outbound call waits without a deadline. Set each deadline from the request budget, make nested deadlines shorter than their parents, and report timeouts as their own error.`,
    exercise: `A service calls slow dependencies with a 250 ms timeout. Three fixed calls take 40 ms, 900 ms, and exactly 250 ms. Compare each duration to the timeout and print the verdict. A duration greater than the timeout is a timeout. Equal is still ok.

1. Add a \`context.WithTimeout\` of 250 ms in \`main\` to show the real pattern. The verdicts come from comparing the fixed numbers, not from sleeping.
2. Write \`verdict(durationMS)\` returning \`timeout\` when the duration is greater than 250, otherwise \`ok\`.
3. Print \`timeout_ms=250\`, then one \`call=NAME duration_ms=N verdict=V\` line per call: fast, slow, edge.

\`\`\`
Expected output:
timeout_ms=250
call=fast duration_ms=40 verdict=ok
call=slow duration_ms=900 verdict=timeout
call=edge duration_ms=250 verdict=ok
\`\`\``,
    hints: [
      "The comparison is the whole verdict. Greater than the timeout fails. Equal still passes.",
      "A call is a struct with a name and a duration. Range over a slice of the three calls.",
      "Use `if durationMS > timeoutMS { return \"timeout\" }` inside `verdict`.",
    ],
    keyTakeaway:
      "Every outbound call gets a deadline shorter than its caller budget, and a duration past that deadline is a timeout error, every time.",
    starterCode: `package main

import "fmt"

const timeoutMS = 250

type Call struct {
	Name       string
	DurationMS int
}

func verdict(durationMS int) string {
	// TODO: return timeout when durationMS is greater than timeoutMS.
	return "ok"
}

func main() {
	calls := []Call{
		{"fast", 40},
		{"slow", 900},
		{"edge", 250},
	}
	fmt.Printf("timeout_ms=%d\\n", timeoutMS)
	for _, c := range calls {
		fmt.Printf("call=%s duration_ms=%d verdict=%s\\n", c.Name, c.DurationMS, verdict(c.DurationMS))
	}
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"time"
)

const timeoutMS = 250

type Call struct {
	Name       string
	DurationMS int
}

func verdict(durationMS int) string {
	if durationMS > timeoutMS {
		return "timeout"
	}
	return "ok"
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), time.Duration(timeoutMS)*time.Millisecond)
	defer cancel()
	_ = ctx

	calls := []Call{
		{"fast", 40},
		{"slow", 900},
		{"edge", 250},
	}
	fmt.Printf("timeout_ms=%d\\n", timeoutMS)
	for _, c := range calls {
		fmt.Printf("call=%s duration_ms=%d verdict=%s\\n", c.Name, c.DurationMS, verdict(c.DurationMS))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the slow call exceeding the timeout",
        type: "stdout_contains",
        expected: "call=slow duration_ms=900 verdict=timeout",
      },
      {
        id: "t2",
        description: "Shows a call exactly at the timeout still passing",
        type: "stdout_contains",
        expected: "call=edge duration_ms=250 verdict=ok",
      },
    ],
  },
  {
    id: "39-10",
    moduleId: "39-cloud-patterns-for-go",
    title: "Retries with Backoff, and When Not to Retry",
    slug: "retries-with-backoff-and-when-not-to-retry",
    explanationMarkdown: `# Retries with Backoff, and When Not to Retry

A database blips for half a second. Ten thousand requests fail at once. Every client retries instantly, all together. The blip becomes a flood, and the recovering database drowns under the retry wave. The fix for the blip made the outage longer.

A retry tries a failed call again. Backoff means waiting longer after each failure. The waits grow: 100 ms, then 200 ms, then 400 ms. Waiting gives the other side time to recover. Growing waits spread the retries out, so they stop arriving as one wave.

\`\`\`go
delay := 100
for attempt := 1; attempt <= 3; attempt++ {
	fmt.Printf("attempt=%d delay_ms=%d\\n", attempt, delay)
	delay *= 2
}
\`\`\`

| Failure | Retry? | Reason |
| :--- | :--- | :--- |
| Status 400, bad request | no | The same call fails the same way |
| Status 503, unavailable | yes | The service may recover shortly |
| Timeout | yes | The call may succeed with time to recover |

## Backoff turns a wave into a trickle

Start small and double. Attempt one waits 100 ms. Attempt two waits 200 ms. Attempt three waits 400 ms. The doubling is the backoff schedule. By attempt three the caller has waited 700 ms in total. That wait is still cheap. The recovery it buys is not.

Real systems also add jitter. Jitter is a small random extra wait per caller. Deterministic output forbids random waits here, so this lesson prints the plain schedule. The schedule alone is the idea to keep: each retry waits longer than the last.

> **Why it matters:** retries without waits punish a struggling dependency. Retries with growing waits give it room and still recover fast from a one-second blip. The wait is the polite part of the retry.

## Classify before you retry

Not every failure deserves a second try. A 400 status means the request itself is wrong. Retrying a wrong request returns the same 400. A 503 status means the service is temporarily unavailable. A timeout often means the other side is overloaded or briefly unreachable. Those two are worth a retry inside a small attempt limit.

Also respect the deadline from lesson 9. Retries spend time. Three attempts plus waits must fit inside the caller's budget. A retry loop with no overall deadline turns a 250 ms timeout into an unbounded wait.

> **Gotcha:** never retry a non-idempotent call blindly. Idempotent means running it twice has the same effect as once. Retrying a charge that actually succeeded, but whose reply was lost, charges the customer twice. Make the call idempotent first, or do not retry it.

## Stop early and stop altogether

Cap the attempts. Three retries is a common ceiling. Report the original error when the cap is hit. Report it distinctly from a timeout if it was one. A caller that cannot tell why the call failed cannot choose the next move.

> **Rule of thumb:** retry only transient failures, only idempotent calls, only a few times, with doubling waits, inside the deadline. If any condition fails, return the error at once.`,
    exercise: `A client retries failed calls with backoff. It waits 100 ms, doubles after each attempt, and stops after attempt 3. It also classifies three failures as retryable or not. Print the schedule and the classifications.

1. Write \`backoffMS(attempt)\` by doubling from 100 for each attempt past the first. Attempts 1, 2, and 3 give 100, 200, and 400.
2. Write \`retryable(status)\`. Status 503 is retryable. Status 0 stands for a timeout and is retryable. Status 400 is not.
3. Print the three attempt lines, then one classification line per failure.

\`\`\`
Expected output:
attempt=1 delay_ms=100
attempt=2 delay_ms=200
attempt=3 delay_ms=400
error=bad-request status=400 retry=no
error=unavailable status=503 retry=yes
error=timeout retry=yes
\`\`\``,
    hints: [
      "Backoff is doubling. Start at 100 and multiply by 2 for each step past attempt 1.",
      "Use status 0 to mean timeout in the classification. Timeouts retry. A 400 does not.",
      "Print yes or no from the bool with a small if, or map the bool to a word before printing.",
    ],
    keyTakeaway:
      "Retry transient failures of idempotent calls a few times with doubling waits inside the deadline, and return every other error at once.",
    starterCode: `package main

import "fmt"

func backoffMS(attempt int) int {
	// TODO: start at 100 and double for each attempt past the first.
	return 100
}

func retryable(status int) bool {
	// TODO: 503 and 0 (timeout) retry. 400 does not.
	return false
}

func main() {
	for attempt := 1; attempt <= 3; attempt++ {
		fmt.Printf("attempt=%d delay_ms=%d\\n", attempt, backoffMS(attempt))
	}
	// TODO: print the three classification lines.
}
`,
    solutionCode: `package main

import "fmt"

func backoffMS(attempt int) int {
	delay := 100
	for i := 1; i < attempt; i++ {
		delay *= 2
	}
	return delay
}

func retryable(status int) bool {
	return status == 503 || status == 0
}

func yesNo(b bool) string {
	if b {
		return "yes"
	}
	return "no"
}

type Failure struct {
	Label  string
	Status int
}

func main() {
	for attempt := 1; attempt <= 3; attempt++ {
		fmt.Printf("attempt=%d delay_ms=%d\\n", attempt, backoffMS(attempt))
	}
	failures := []Failure{
		{"bad-request", 400},
		{"unavailable", 503},
		{"timeout", 0},
	}
	for _, f := range failures {
		fmt.Printf("error=%s status=%d retry=%s\\n", f.Label, f.Status, yesNo(retryable(f.Status)))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the third backoff wait at 400 ms",
        type: "stdout_contains",
        expected: "attempt=3 delay_ms=400",
      },
      {
        id: "t2",
        description: "Shows a 400 bad request is not retryable",
        type: "stdout_contains",
        expected: "error=bad-request status=400 retry=no",
      },
    ],
  },
  {
    id: "39-11",
    moduleId: "39-cloud-patterns-for-go",
    title: "Circuit Breaker Basics",
    slug: "circuit-breaker-basics",
    explanationMarkdown: `# Circuit Breaker Basics

A downstream service is down. Your program keeps calling it. Every call waits for a timeout, fills a goroutine, and ties up a connection. Users wait behind calls that cannot succeed. The downstream service, still recovering, gets no breathing room because your retries keep hitting it.

A circuit breaker stops calls to a failing dependency for a while. The name comes from a house fuse, which cuts power under overload. Here the cut is deliberate. Fail fast, give the dependency quiet time to recover, then test it with one careful call.

\`\`\`go
type Breaker struct {
	State     string
	Failures  int
	Threshold int
}
\`\`\`

| State | Calls do this | Meaning |
| :--- | :--- | :--- |
| closed | Go through normally | The dependency is healthy |
| open | Fail at once, no call made | The dependency is given quiet time |
| half-open | One trial call is allowed | Test whether recovery happened |

## Closed counts failures until the threshold

Closed is the normal state. Calls pass through. Each failure adds one to the failure count. Each success resets the count to zero. When the count reaches the threshold, here 3, the breaker opens. The third failure in a row trips it.

Tripping is the decision point. From now on the breaker refuses calls itself. The refusal is instant. It costs no network round trip and no timeout wait. Callers get a clear error at once instead of a slow failure.

> **Why it matters:** fail-fast protects two things at once. Your goroutines stop parking on a dead dependency. The dependency stops receiving load while it recovers. Both sides heal faster because neither is busy wasting effort.

## Open to half-open needs one careful test

Open is not forever. After a cooldown, the breaker lets one trial call through. That moment is the half-open state. Half-open is a test, not a reopening of the floodgates. One call decides.

If the trial succeeds, the breaker closes. The failure count resets. Traffic returns gradually as callers resume. If the trial fails, the breaker opens again and the cooldown restarts. In this lesson the trial arrives as a fixed event in the sequence, so the state changes are exact and repeatable.

> **Gotcha:** count consecutive failures, and reset on success. Lifetime totals trip the breaker on old news. A service that failed last month and works perfectly now should not open on its first small error today.

## What the breaker does not fix

A breaker does not repair the dependency. It only stops adding load and stops your users waiting. Pair it with the timeout from lesson 9 and the retry rules from lesson 10. Retries hit a closed breaker. An open breaker refuses even retries, which is the point.

> **Rule of thumb:** after the threshold of failures in a row, open the breaker and fail fast. After a cooldown, admit one trial call. Close on its success. Open again on its failure.`,
    exercise: `A circuit breaker watches one dependency. The threshold is 3 failures in a row. A fixed event sequence drives it: fail, fail, fail, one call while open, then a successful trial. Print the state after every event.

1. Write a \`Breaker\` struct holding state, consecutive failures, and threshold.
2. Write \`attempt(event)\`. In closed state, \`fail\` counts up and opens at the threshold, and a success resets the count. In open state, ordinary calls return \`rejected\`, and a \`trial-ok\` event closes the breaker.
3. Print \`call=N result=R state=S failures=F\` for each event in the sequence fail, fail, fail, call, trial-ok.

\`\`\`
Expected output:
call=1 result=fail state=closed failures=1
call=2 result=fail state=closed failures=2
call=3 result=fail state=open failures=3
call=4 result=rejected state=open failures=3
call=5 result=trial-ok state=closed failures=0
\`\`\``,
    hints: [
      "The breaker is a small struct. Its state string and failure count carry everything between calls.",
      "In closed state, increment failures on fail and open when the count reaches the threshold. Reset the count on any success.",
      "In open state, only a trial-ok event changes anything: close the breaker, reset failures, and return trial-ok.",
    ],
    keyTakeaway:
      "A circuit breaker fails fast while open, lets one trial call test recovery in half-open state, and closes again only when that trial succeeds.",
    starterCode: `package main

import "fmt"

type Breaker struct {
	State     string
	Failures  int
	Threshold int
}

func (b *Breaker) attempt(event string) string {
	// TODO: in closed state, count failures and open at the threshold.
	// TODO: in open state, reject calls. On trial-ok, close and reset.
	return "ok"
}

func main() {
	b := &Breaker{State: "closed", Threshold: 3}
	events := []string{"fail", "fail", "fail", "call", "trial-ok"}
	for i, e := range events {
		result := b.attempt(e)
		fmt.Printf("call=%d result=%s state=%s failures=%d\\n", i+1, result, b.State, b.Failures)
	}
}
`,
    solutionCode: `package main

import "fmt"

type Breaker struct {
	State     string
	Failures  int
	Threshold int
}

func (b *Breaker) attempt(event string) string {
	if b.State == "open" {
		if event == "trial-ok" {
			b.State = "closed"
			b.Failures = 0
			return "trial-ok"
		}
		return "rejected"
	}
	if event == "fail" {
		b.Failures++
		if b.Failures >= b.Threshold {
			b.State = "open"
		}
		return "fail"
	}
	b.Failures = 0
	return "ok"
}

func main() {
	b := &Breaker{State: "closed", Threshold: 3}
	events := []string{"fail", "fail", "fail", "call", "trial-ok"}
	for i, e := range events {
		result := b.attempt(e)
		fmt.Printf("call=%d result=%s state=%s failures=%d\\n", i+1, result, b.State, b.Failures)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the breaker tripping open at the third failure",
        type: "stdout_contains",
        expected: "call=3 result=fail state=open failures=3",
      },
      {
        id: "t2",
        description: "Shows the successful trial closing the breaker",
        type: "stdout_contains",
        expected: "call=5 result=trial-ok state=closed failures=0",
      },
    ],
  },
  {
    id: "39-12",
    moduleId: "39-cloud-patterns-for-go",
    title: "Metrics a Cloud Platform Can Scrape",
    slug: "metrics-a-cloud-platform-can-scrape",
    explanationMarkdown: `# Metrics a Cloud Platform Can Scrape

The service is slow. Is it slow because requests increased, or because each request got slower? The logs show errors, but not the shape of the traffic. You are guessing from symptoms, and every guess sends you to a different fix.

Metrics are numbers your program counts about itself. A platform scrapes metrics. To scrape means to poll: the platform sends a request to your \`/metrics\` endpoint on a timer and reads the reply. Your program never pushes anything. It just answers with fresh numbers whenever asked.

\`\`\`go
# HELP http_requests_total Total HTTP requests by status.
# TYPE http_requests_total counter
http_requests_total{status="200"} 3
\`\`\`

| Line kind | Starts with | Says what |
| :--- | :--- | :--- |
| Help | \`# HELP\` | What the metric means, in words |
| Type | \`# TYPE\` | How the number behaves |
| Value | the metric name | The current number, with labels |

## Counters go up. Gauges go up and down.

A counter is a number that only increases. Requests served is a counter. Errors seen is a counter. A counter never resets inside a running process, so the platform can compute rates from the differences between scrapes. Requests per second is a rate built from two counter readings.

A gauge is a number that moves both ways. Requests currently in flight is a gauge. Queue depth is a gauge. Memory in use is a gauge. The current value is the whole story, so the platform reads it directly.

> **Why it matters:** rates answer the slow-service question. If the request counter climbs faster, traffic grew. If it stays flat while a latency gauge climbs, each request got slower. One graph tells you which fix to make.

## Labels split one metric into kinds

A label is a name and value pair attached to a metric. \`status="200"\` splits request counts by outcome. The same counter name with different labels gives one series per kind. Series is one metric with one exact set of labels. Successes and failures become separate lines the platform can chart and alert on.

Labels are powerful and costly. Each distinct label value creates a new series. A label per user id creates a series per user, forever. That growth has a name: cardinality. High cardinality means too many distinct label combinations. Keep labels to small fixed sets, like status codes. Never put user ids, request ids, or raw error text in a label.

> **Gotcha:** never count with a label you do not control. If an attacker can mint new label values by sending odd requests, your metrics endpoint grows without bound. Small enums only: status codes, known routes, fixed kinds.

## The exposition format is plain text

The reply format is called exposition. It is plain text lines. Help and type lines come first for each metric. Value lines follow. The platform parses the text, stores the numbers, and draws the graphs. Your whole job is to keep accurate counters and print them in this shape.

> **Rule of thumb:** count events with counters, report current levels with gauges, split by small fixed labels, and answer every scrape with the same text shape. Let the platform do the storing and the charting.`,
    exercise: `A service counts its HTTP results. Four calls arrive: status 200, 200, 503, and 200. Seven requests are currently in flight. Print the Prometheus exposition lines.

1. Write a \`Metrics\` struct with counters for 200s and 503s, plus an in-flight gauge.
2. Write \`record(status)\` to bump the matching counter, then record the four statuses.
3. Print the HELP and TYPE lines and the value lines, using \`%q\` for the quoted status label.

\`\`\`
Expected output:
# HELP http_requests_total Total HTTP requests by status.
# TYPE http_requests_total counter
http_requests_total{status="200"} 3
http_requests_total{status="503"} 1
# HELP http_in_flight_requests Requests currently being handled.
# TYPE http_in_flight_requests gauge
http_in_flight_requests 7
\`\`\``,
    hints: [
      "A counter only increases. `record` adds one to the bucket matching the status.",
      "Print the status label with `%q`. For a string, `%q` adds the double quotes for you.",
      "Print HELP and TYPE lines as plain text before the value lines for each metric.",
    ],
    keyTakeaway:
      "Expose counters and gauges as Prometheus text at a scrape endpoint, split by small fixed labels, and let the platform poll, store, and chart them.",
    starterCode: `package main

import "fmt"

type Metrics struct {
	OK            int
	ServerErrors  int
	InFlight      int
}

func (m *Metrics) record(status int) {
	// TODO: add one to the counter matching the status.
}

func main() {
	m := &Metrics{InFlight: 7}
	for _, status := range []int{200, 200, 503, 200} {
		m.record(status)
	}
	fmt.Println("# HELP http_requests_total Total HTTP requests by status.")
	fmt.Println("# TYPE http_requests_total counter")
	fmt.Printf("http_requests_total{status=%q} %d\\n", "200", m.OK)
	fmt.Printf("http_requests_total{status=%q} %d\\n", "503", m.ServerErrors)
	// TODO: print the in-flight HELP, TYPE, and value lines.
}
`,
    solutionCode: `package main

import "fmt"

type Metrics struct {
	OK           int
	ServerErrors int
	InFlight     int
}

func (m *Metrics) record(status int) {
	switch status {
	case 200:
		m.OK++
	case 503:
		m.ServerErrors++
	}
}

func main() {
	m := &Metrics{InFlight: 7}
	for _, status := range []int{200, 200, 503, 200} {
		m.record(status)
	}

	fmt.Println("# HELP http_requests_total Total HTTP requests by status.")
	fmt.Println("# TYPE http_requests_total counter")
	fmt.Printf("http_requests_total{status=%q} %d\\n", "200", m.OK)
	fmt.Printf("http_requests_total{status=%q} %d\\n", "503", m.ServerErrors)

	fmt.Println("# HELP http_in_flight_requests Requests currently being handled.")
	fmt.Println("# TYPE http_in_flight_requests gauge")
	fmt.Printf("http_in_flight_requests %d\\n", m.InFlight)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the counter type line for total requests",
        type: "stdout_contains",
        expected: "# TYPE http_requests_total counter",
      },
      {
        id: "t2",
        description: "Prints the in-flight gauge value",
        type: "stdout_contains",
        expected: "http_in_flight_requests 7",
      },
    ],
  },
  {
    id: "39-13",
    moduleId: "39-cloud-patterns-for-go",
    title: "Tracing One Request Across Services",
    slug: "tracing-one-request-across-services",
    explanationMarkdown: `# Tracing One Request Across Services

A request fails after 900 ms. The gateway log says the API took 900 ms. The API log says the database took 900 ms in its own view. Was the time spent in the network, in the API, or in the database? Each service logged its own slice of the same request, and the slices do not line up.

A trace is the story of one request as it crosses services. A span is one step of that story, with a start time and a duration. Spans link into a tree. The root span is the whole request. Child spans are the hops inside it. Together they show where the time went, hop by hop.

\`\`\`go
type Span struct {
	Name       string
	Parent     string
	StartMS    int
	DurationMS int
}
\`\`\`

| Span | Parent | Start | Duration | Ends at |
| :--- | :--- | :--- | :--- | :--- |
| gateway | none | 0 ms | 120 ms | 120 ms |
| api | gateway | 10 ms | 90 ms | 100 ms |
| db | api | 30 ms | 50 ms | 80 ms |

## One trace id ties the spans together

Every span carries the same trace id. A trace id is one identifier for the whole journey. The gateway mints it, meaning the gateway creates it at the edge. Edge means the first point where outside traffic enters. Every service copies the id into every span it records. Logs from four services now share one key. Search by trace id and the whole journey appears in order.

\`trace-7\` stands in for a real id here. Real ids are long random strings. Random in this fixed lesson would break deterministic output, so the id is a constant. The shape is what matters: same id on every span of one request, different id on the next request.

> **Why it matters:** without a shared id, debugging across services means matching timestamps by hand. Timestamps drift between machines. A shared id matches exactly, every time.

## Parent spans make the tree

Each span names its parent. The api span starts 10 ms after the gateway span starts. That 10 ms is the hop from gateway to api. The db span starts 20 ms into the api span. Its 50 ms sits inside the api duration of 90 ms. Child spans fit inside their parents like nested boxes.

Reading the nesting tells you where time hides. If the api span lasts 90 ms but the db span lasts 50 ms, then 40 ms went to api work and hops besides the database. That gap is often the real finding. The slowest single span is not always the problem. The gaps between spans are the problem just as often.

> **Gotcha:** a child that ends after its parent is a broken trace. It usually means clocks disagree or spans were linked wrong. Sanity-check nesting before you trust the timings.

## The header carries the id across the wire

Services are separate processes on separate machines. The trace id crosses between them in a header. A header is metadata attached to an HTTP request. The gateway sets \`X-Trace-Id: trace-7\` on the outgoing call. The api reads it, records its span under the same id, and sets the same header on its own call to the database.

Mint the id once at the edge. Never mint a fresh one per service. A fresh id per hop breaks the request into disconnected pieces, and you are back to matching logs by hand.

> **Rule of thumb:** create the trace id once where traffic enters, pass it in a header on every hop, and record one span per hop with its parent named. One request, one id, one tree.`,
    exercise: `One request crosses a gateway, an api, and a database. All three spans share trace id \`trace-7\`. Durations are fixed: gateway 120 ms from 0, api 90 ms from 10, db 50 ms from 30. Print the propagation line and the three spans.

1. Define a \`Span\` struct with name, parent, start, and duration.
2. Fill a slice with the three spans, each parent being the previous span. The gateway parent is \`none\`.
3. Print \`propagate header=X-Trace-Id value=trace-7\`, then one line per span with trace, name, parent, start, and duration.

\`\`\`
Expected output:
propagate header=X-Trace-Id value=trace-7
trace=trace-7 span=gateway parent=none start_ms=0 duration_ms=120
trace=trace-7 span=api parent=gateway start_ms=10 duration_ms=90
trace=trace-7 span=db parent=api start_ms=30 duration_ms=50
\`\`\``,
    hints: [
      "Each span names its parent. The parent of api is gateway. The parent of db is api.",
      "Starts are offsets from the trace start. Gateway starts at 0, api at 10, db at 30.",
      "Print each span with `fmt.Printf(\"trace=%s span=%s parent=%s start_ms=%d duration_ms=%d\\n\", ...)`.",
    ],
    keyTakeaway:
      "Mint one trace id at the edge, carry it in a header on every hop, and record a parented span per hop so one request reads as one tree.",
    starterCode: `package main

import "fmt"

const traceID = "trace-7"

type Span struct {
	Name       string
	Parent     string
	StartMS    int
	DurationMS int
}

func main() {
	spans := []Span{
		{"gateway", "none", 0, 120},
		// TODO: add the api span, parent gateway, start 10, duration 90.
		// TODO: add the db span, parent api, start 30, duration 50.
	}
	fmt.Printf("propagate header=X-Trace-Id value=%s\\n", traceID)
	for _, s := range spans {
		fmt.Printf("trace=%s span=%s parent=%s start_ms=%d duration_ms=%d\\n", traceID, s.Name, s.Parent, s.StartMS, s.DurationMS)
	}
}
`,
    solutionCode: `package main

import "fmt"

const traceID = "trace-7"

type Span struct {
	Name       string
	Parent     string
	StartMS    int
	DurationMS int
}

func spans() []Span {
	return []Span{
		{"gateway", "none", 0, 120},
		{"api", "gateway", 10, 90},
		{"db", "api", 30, 50},
	}
}

func main() {
	fmt.Printf("propagate header=X-Trace-Id value=%s\\n", traceID)
	for _, s := range spans() {
		fmt.Printf("trace=%s span=%s parent=%s start_ms=%d duration_ms=%d\\n", traceID, s.Name, s.Parent, s.StartMS, s.DurationMS)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the root gateway span with no parent",
        type: "stdout_contains",
        expected: "trace=trace-7 span=gateway parent=none start_ms=0 duration_ms=120",
      },
      {
        id: "t2",
        description: "Prints the database span nested under the api span",
        type: "stdout_contains",
        expected: "trace=trace-7 span=db parent=api start_ms=30 duration_ms=50",
      },
    ],
  },
];
