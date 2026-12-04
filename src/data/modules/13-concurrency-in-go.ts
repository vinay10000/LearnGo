import type { Lesson } from "@/types/curriculum";

export const MODULE_13_LESSONS: Lesson[] = [
  {
    id: "13-01",
    moduleId: "13-concurrency-in-go",
    title: "Introduction to Concurrency",
    slug: "introduction-to-concurrency",
    explanationMarkdown: `# Introduction to Concurrency

A product page that loads inventory, pricing, and reviews one after another spends most of its time waiting on three networks. The total is the sum of three timeouts, and a slow inventory service drags the page down even when pricing is healthy.

Go gives you two ideas for this: a goroutine, which runs a function independently, and a channel, which carries values between goroutines. The launch is a \`go\` keyword. The join is a receive.

| Piece | What it does |
| :--- | :--- |
| \`go f()\` | starts \`f\` on a new goroutine and returns at once |
| \`make(chan T)\` | creates a pipe that carries values of type \`T\` |
| \`ch <- v\` | send, blocks until a receiver can take \`v\` |
| \`<-ch\` | receive, blocks until a value arrives |

\`\`\`go
result := make(chan int)
go func() {
    result <- fetchCount()
}()
fmt.Println(<-result)
\`\`\`

## The call returns before the work does

\`go f()\` does not wait for \`f\`. It schedules \`f\` and moves on to the next line. That is the point, and it is also the trap. Code after the \`go\` statement runs immediately, often before \`f\` has reached its first line.

If you need an answer, you need a channel. The receive in the snippet blocks until the goroutine sends. That single line is your join point.

## Channels are typed handoffs

A channel is not a shared queue you can abuse. It is a value with a type, and send and receive must agree. \`chan string\` carries strings; you cannot slip an int in.

The slogan is short: do not communicate by sharing memory, share memory by communicating. Put the result on the channel and let the sender forget it. You now have one owner at a time instead of two goroutines agreeing on a lock.

> **Gotcha:** a goroutine that blocks on a send with no receiver keeps its stack and everything it captured alive. The compiler does not warn you. The work simply never happens.

## main does not wait

When \`main\` returns, the program exits. Every goroutine stops where it is, and \`defer\` calls in those goroutines do not run. A \`fmt.Println\` inside a goroutine is not guaranteed to appear unless something in \`main\` waits for a signal that the print is done.

For the ping exercise, that wait is the receive itself. The goroutine sends, \`main\` receives, and the handoff forces the send to happen before the print. You get \`ping\`, not an empty line.

> **Rule of thumb:** for every \`go\` you write, name the line that waits for the result or for a completion signal. If you cannot name it, the goroutine is a leak.

The practical rule: start with the handoff. Choose what value leaves the goroutine and who receives it, then write the \`go\` statement. A channel you can point at is cheaper than a lock you have to remember.`,
    exercise: `You are building a health-check probe that runs a quick check in the background and reports back to the main routine.

1. Create an unbuffered string channel \`ch\`.
2. Launch a goroutine that sends \`"ping"\` into \`ch\`.
3. Receive from \`ch\` in \`main()\` and print the result.

\`\`\`
Expected output:
ping
\`\`\``,
    hints: [
      "Think about how two goroutines hand off a single value without sharing a variable.",
      "Create `ch := make(chan string)` and send with `ch <- \"ping\"` inside `go func() { ... }()`.",
      "In `main()`, receive and print with `fmt.Println(<-ch)`.",
    ],
    keyTakeaway: "For every goroutine you launch, name the line that waits for its result or completion signal.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan string)
	go func() {
		ch <- "ping"
	}()
	fmt.Println(<-ch)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan string)
	go func() {
		ch <- "ping"
	}()
	fmt.Println(<-ch)
}
`,
    tests: [{ id: "t1", description: "Prints ping", type: "stdout_exact", expected: "ping" }],
  },
  {
    id: "13-02",
    moduleId: "13-concurrency-in-go",
    title: "Concurrency vs Parallelism",
    slug: "concurrency-vs-parallelism",
    explanationMarkdown: `# Concurrency vs Parallelism

Your laptop has 8 CPU cores, yet your web server handles 5,000 open connections at once. Those numbers do not match if you think one task equals one core. Knowing the difference between concurrency and parallelism explains how Go pulls this off.

| Term | Meaning | What it looks like |
| :--- | :--- | :--- |
| Concurrency | Structuring work as independent tasks | Dealing with many things at once |
| Parallelism | Running tasks at the exact same instant | Doing many things at once |
| \`GOMAXPROCS\` | OS threads executing Go code simultaneously | Defaults to \`runtime.NumCPU()\` |

\`\`\`go
p := runtime.GOMAXPROCS(0) // queries current limit without changing it
fmt.Println(p)
\`\`\`

## Structure is not execution

Concurrency is about how you design your code. You split a server into a listener, request handlers, and a metrics flusher. Even on a single-core machine, that program is concurrent because those parts can make progress independently while one waits on disk or network I/O.

Parallelism is about hardware. Two goroutines only run at the same physical instant if two CPU cores are executing them simultaneously. You can have concurrency without parallelism, and you can have parallelism without good concurrent structure.

## How Go maps goroutines to CPU cores

Go's runtime scheduler multiplexes thousands of goroutines onto a smaller pool of OS threads. The \`GOMAXPROCS\` setting controls how many OS threads can execute Go code at the same time.

Passing \`0\` to \`runtime.GOMAXPROCS(0)\` reads the current value without changing it. Passing a positive integer sets a new cap, which is occasionally useful in containers where CPU quotas are smaller than the host's core count.

> **Why it matters:** spinning up more goroutines than CPU cores does not make CPU-bound math faster. It only helps when goroutines spend time waiting on I/O, or when you have idle cores to fill.

## Waiting vs computing

When a goroutine blocks on a network read, the scheduler parks it and puts another runnable goroutine on that OS thread. One thread stays busy serving many concurrent connections. When all goroutines are crunching numbers, adding more goroutines beyond \`GOMAXPROCS\` just adds scheduling overhead.

The practical rule: design your program concurrently with independent tasks, and let \`GOMAXPROCS\` handle how many cores run them in parallel.`,
    exercise: `Before tuning a worker pool in production, your startup script needs to verify that Go has at least one OS thread slot available for parallel execution.

1. Call \`runtime.GOMAXPROCS(0)\` to inspect the current thread limit.
2. Check that the returned value is at least \`1\`.
3. Print \`procs>=1:true\` using \`fmt.Printf\`.

\`\`\`
Expected output:
procs>=1:true
\`\`\``,
    hints: [
      "The `runtime` package exposes Go's scheduler settings, including the active thread limit.",
      "Call `runtime.GOMAXPROCS(0)` to query the current setting without modifying it.",
      "Store `p := runtime.GOMAXPROCS(0)` and print `fmt.Printf(\"procs>=1:%v\\n\", p >= 1)`.",
    ],
    keyTakeaway: "Concurrency is how you structure independent tasks; parallelism is running them simultaneously across `GOMAXPROCS` OS threads.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	p := runtime.GOMAXPROCS(0)
	fmt.Printf("procs>=1:%v\\n", p >= 1)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	p := runtime.GOMAXPROCS(0)
	fmt.Printf("procs>=1:%v\\n", p >= 1)
}
`,
    tests: [{ id: "t1", description: "Prints procs>=1:true", type: "stdout_exact", expected: "procs>=1:true" }],
  },
  {
    id: "13-03",
    moduleId: "13-concurrency-in-go",
    title: "Goroutines",
    slug: "goroutines",
    explanationMarkdown: `# Goroutines

In many languages, spawning 10,000 threads eats gigabytes of RAM and stalls the OS kernel. Go solves this by giving you goroutines instead of raw OS threads. You can launch one for every incoming request without thinking twice about memory.

| Property | OS Thread | Goroutine |
| :--- | :--- | :--- |
| Initial stack | ~1 to 8 MB | ~2 KB (grows as needed) |
| Managed by | OS kernel | Go runtime scheduler |
| Switch cost | High (kernel trap) | Low (user-space switch) |

\`\`\`go
done := make(chan struct{})
go func() {
    // do work
    close(done)
}()
<-done
\`\`\`

## Why 2 KB changes how you design

Because a goroutine starts at roughly 2 KB and grows or shrinks its stack on demand, you do not need to ration them like OS threads. Every HTTP request in Go's standard \`net/http\` server gets its own goroutine. That lets you write straightforward blocking code inside each handler while the runtime juggles thousands of them.

## Why main needs a signal

Launching a goroutine with \`go\` does not tell \`main()\` to wait for it. The moment \`main()\` hits its closing brace, the entire process exits and kills every running goroutine mid-flight.

To prevent that, you pass a completion channel like \`done := make(chan struct{})\`. An empty struct \`struct{}\` takes zero bytes of memory. The goroutine calls \`close(done)\` when it finishes, and \`main()\` blocks on \`<-done\` until that close happens.

> **Gotcha:** if your goroutine returns early on an error without closing \`done\`, \`main()\` will hang forever waiting on \`<-done\`. Put \`defer close(done)\` at the top of the goroutine so every exit path signals completion.

## The cost of forgetting to wait

If you omit \`<-done\` and rely on \`time.Sleep\`, your program becomes flaky. On a busy CI machine, the sleep finishes before the goroutine runs, and your output disappears.

The practical rule: never use \`time.Sleep\` to wait for a goroutine. Always pair a background goroutine with an explicit completion signal like \`close(done)\`.`,
    exercise: `You want to run a greeting function in the background and guarantee \`main()\` does not exit before the message is printed.

1. Create a zero-byte signaling channel \`done := make(chan struct{})\`.
2. Call \`go say("hello from goroutine", done)\`.
3. Inside \`say\`, print the message and call \`close(done)\`.
4. Wait in \`main()\` with \`<-done\`.

\`\`\`
Expected output:
hello from goroutine
\`\`\``,
    hints: [
      "A `chan struct{}` lets a goroutine signal completion without sending any data payload.",
      "Call `close(done)` at the end of `say` so any receiver unblocks.",
      "Block `main()` from exiting with `<-done` right after the `go say(...)` call.",
    ],
    keyTakeaway: "Goroutines cost about 2 KB to start, but `main()` will kill them on exit unless you wait on an explicit signal.",
    starterCode: `package main

import "fmt"

func say(msg string, done chan struct{}) {
	fmt.Println(msg)
	close(done)
}

func main() {
	done := make(chan struct{})
	go say("hello from goroutine", done)
	<-done
}
`,
    solutionCode: `package main

import "fmt"

func say(msg string, done chan struct{}) {
	fmt.Println(msg)
	close(done)
}

func main() {
	done := make(chan struct{})
	go say("hello from goroutine", done)
	<-done
}
`,
    tests: [{ id: "t1", description: "Prints hello from goroutine", type: "stdout_exact", expected: "hello from goroutine" }],
  },
  {
    id: "13-04",
    moduleId: "13-concurrency-in-go",
    title: "Creating Goroutines",
    slug: "creating-goroutines",
    explanationMarkdown: `# Creating Goroutines

Any function or method call can become concurrent with a two-letter prefix: \`go\`. There is no special \`Thread\` class or \`async\` keyword to declare on the function itself. You decide at the call site whether the call runs synchronously or in the background.

\`\`\`go
func sendVal(ch chan int, v int) {
    ch <- v
}

ch := make(chan int, 2)
go sendVal(ch, 10)
go sendVal(ch, 20)
\`\`\`

## Arguments are evaluated before the launch

When Go executes \`go sendVal(ch, getValue())\`, it evaluates \`ch\` and \`getValue()\` immediately in the caller's goroutine. Only the body of \`sendVal\` runs in the new goroutine.

This matters when you pass loop variables or pointers. Evaluating arguments eagerly means each goroutine receives its own copy of the argument values at the moment the \`go\` statement runs.

## Return values are discarded

If a function returns a value, like \`func add(a, b int) int\`, writing \`go add(1, 2)\` compiles, but the return value is thrown away. There is nowhere for it to go because the caller has already moved on to the next line.

To get data back from a goroutine, pass a channel into the function as an argument, or wrap the call in a closure that sends the return value onto a channel.

> **Gotcha:** writing \`go ch <- 10\` is a syntax error. The \`go\` keyword only works on a function or method call, never on a channel send or an assignment statement.

## Ordering is never guaranteed

If you launch two goroutines, \`go sendVal(ch, 10)\` and \`go sendVal(ch, 20)\`, either one can finish first. The scheduler decides which runs first. Your code must work regardless of whether \`10\` or \`20\` arrives first on \`ch\`.

The practical rule: pass channels to functions you run with \`go\` when you need their results, and never assume two goroutines will finish in the order you started them.`,
    exercise: `You are aggregating partial scores from two independent microservices and adding them together.

1. Create a buffered channel \`ch := make(chan int, 2)\`.
2. Launch two goroutines calling \`sendVal(ch, 10)\` and \`sendVal(ch, 20)\`.
3. Receive both values from \`ch\`, add them, and print the total.

\`\`\`
Expected output:
30
\`\`\``,
    hints: [
      "A goroutine cannot return a value directly, so pass a channel into the helper function.",
      "Use `ch := make(chan int, 2)` and launch `go sendVal(ch, 10)` and `go sendVal(ch, 20)`.",
      "Receive twice and add in one line: `fmt.Println(<-ch + <-ch)`.",
    ],
    keyTakeaway: "Prefix any function call with `go` to run it concurrently; arguments evaluate immediately and return values are discarded.",
    starterCode: `package main

import "fmt"

func sendVal(ch chan int, v int) {
	ch <- v
}

func main() {
	ch := make(chan int, 2)
	go sendVal(ch, 10)
	go sendVal(ch, 20)
	fmt.Println(<-ch + <-ch)
}
`,
    solutionCode: `package main

import "fmt"

func sendVal(ch chan int, v int) {
	ch <- v
}

func main() {
	ch := make(chan int, 2)
	go sendVal(ch, 10)
	go sendVal(ch, 20)
	fmt.Println(<-ch + <-ch)
}
`,
    tests: [{ id: "t1", description: "Prints 30", type: "stdout_exact", expected: "30" }],
  },
  {
    id: "13-05",
    moduleId: "13-concurrency-in-go",
    title: "Anonymous Goroutines",
    slug: "anonymous-goroutines",
    explanationMarkdown: `# Anonymous Goroutines

Writing a named helper function for every tiny background task clutters your file. When a goroutine only needs to run in one place, you can define and invoke an anonymous function inline right after \`go\`.

\`\`\`go
ch := make(chan int)
go func() {
    ch <- 6 * 7
}()
fmt.Println(<-ch)
\`\`\`

## Don't forget the trailing parentheses

Notice the \`()\` at the end of \`go func() { ... }()\`. That pair of parentheses calls the function. Without it, you only wrote a function literal, not a function call, and Go will refuse to compile because \`go\` requires a call.

## Capturing variables vs passing parameters

An anonymous goroutine can read variables from the surrounding function, like \`ch\` in the snippet above. That is convenient, but it creates a subtle trap when you launch goroutines inside a loop or mutate a variable after launching.

If the outer function modifies a variable while the goroutine reads it, you have a data race. Passing the variable as a parameter fixes this:

\`\`\`go
for i := 0; i < 3; i++ {
    go func(id int) {
        fmt.Println(id)
    }(i)
}
\`\`\`

> **Why it matters:** passing \`i\` as \`func(id int)\` copies the value at launch time. Even though Go 1.22 fixed loop-variable sharing across iterations, passing parameters explicitly still protects you from accidental mutations in the outer scope.

## Keep inline goroutines short

Anonymous goroutines shine when wrapping a 3-line call, such as sending a metric or calling \`defer wg.Done()\` around a worker function. Once an inline closure grows past a dozen lines, extracting a named function makes stack traces and tests much easier to read.

The practical rule: use \`go func() { ... }()\` for short inline tasks, and pass any changing outer values as explicit parameters.`,
    exercise: `You want to offload a quick calculation to a background goroutine without creating a separate named function.

1. Create an unbuffered channel \`ch := make(chan int)\`.
2. Launch an anonymous goroutine that computes \`6 * 7\` and sends the result to \`ch\`.
3. Receive from \`ch\` in \`main()\` and print the value.

\`\`\`
Expected output:
42
\`\`\``,
    hints: [
      "An anonymous goroutine is an inline function literal invoked immediately with `()`.",
      "Write `go func() { ch <- 6 * 7 }()` after creating `ch`.",
      "Print the result in `main()` with `fmt.Println(<-ch)`.",
    ],
    keyTakeaway: "Anonymous goroutines run inline closures concurrently; always end them with `()` and pass mutable outer values as arguments.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() {
		ch <- 6 * 7
	}()
	fmt.Println(<-ch)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() {
		ch <- 6 * 7
	}()
	fmt.Println(<-ch)
}
`,
    tests: [{ id: "t1", description: "Prints 42", type: "stdout_exact", expected: "42" }],
  },
  {
    id: "13-06",
    moduleId: "13-concurrency-in-go",
    title: "WaitGroups",
    slug: "waitgroups",
    explanationMarkdown: `# WaitGroups

\`sync.WaitGroup\` waits for a collection of goroutines to finish:
1. Call \`wg.Add(1)\` **before** \`go ...\`
2. Call \`defer wg.Done()\` inside the goroutine
3. Call \`wg.Wait()\` in the coordinator`,
    exercise: `Spawn 3 worker goroutines coordinated by \`sync.WaitGroup\` and print \`all 3 done\` after \`wg.Wait()\`.`,
    hints: ["Declare `var wg sync.WaitGroup`.", "Call `wg.Add(1)` before each `go`.", "Call `defer wg.Done()` inside each goroutine and `wg.Wait()` at the end."],
    keyTakeaway: "Always call `wg.Add(1)` *before* launching the goroutine—never inside it—to avoid a race with `wg.Wait()`.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	for i := 0; i < 3; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
		}()
	}
	wg.Wait()
	fmt.Println("all 3 done")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	for i := 0; i < 3; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
		}()
	}
	wg.Wait()
	fmt.Println("all 3 done")
}
`,
    tests: [{ id: "t1", description: "Prints all 3 done", type: "stdout_exact", expected: "all 3 done" }],
  },
  {
    id: "13-07",
    moduleId: "13-concurrency-in-go",
    title: "Mutex",
    slug: "mutex",
    explanationMarkdown: `# Mutex

\`sync.Mutex\` provides mutual exclusion to protect shared state (like maps or counters) from concurrent access. Always pair \`mu.Lock()\` with \`defer mu.Unlock()\`.`,
    exercise: `Increment a shared counter 100 times across 10 goroutines safely using \`sync.Mutex\` and print \`100\`.`,
    hints: ["Protect `count++` with `mu.Lock()` and `mu.Unlock()`.", "Wait for all goroutines with `sync.WaitGroup`.", "Print `count`."],
    keyTakeaway: "Never copy a `sync.Mutex` after first use—pass structs containing a mutex by pointer.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	var wg sync.WaitGroup
	count := 0
	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			mu.Lock()
			count++
			mu.Unlock()
		}()
	}
	wg.Wait()
	fmt.Println(count)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	var wg sync.WaitGroup
	count := 0
	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			mu.Lock()
			count++
			mu.Unlock()
		}()
	}
	wg.Wait()
	fmt.Println(count)
}
`,
    tests: [{ id: "t1", description: "Prints 100", type: "stdout_exact", expected: "100" }],
  },
  {
    id: "13-08",
    moduleId: "13-concurrency-in-go",
    title: "RWMutex",
    slug: "rwmutex",
    explanationMarkdown: `# RWMutex

\`sync.RWMutex\` allows **multiple concurrent readers** (\`RLock\` / \`RUnlock\`) when no writer holds the exclusive \`Lock()\`—great for read-heavy in-memory caches.`,
    exercise: `Implement a thread-safe \`SafeMap\` using \`sync.RWMutex\` with \`Set\` (\`Lock\`) and \`Get\` (\`RLock\`).`,
    hints: ["Embed or store `mu sync.RWMutex` in `SafeMap`.", "Use `mu.Lock()` in `Set` and `mu.RLock()` in `Get`.", "Print `Get(\"k\")`."],
    keyTakeaway: "`sync.RWMutex` boosts read concurrency when reads vastly outnumber writes, but never upgrade an `RLock` to a `Lock` directly.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

type SafeMap struct {
	mu sync.RWMutex
	m  map[string]int
}

func (s *SafeMap) Set(k string, v int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.m[k] = v
}

func (s *SafeMap) Get(k string) int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.m[k]
}

func main() {
	sm := &SafeMap{m: make(map[string]int)}
	sm.Set("k", 99)
	fmt.Println(sm.Get("k"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

type SafeMap struct {
	mu sync.RWMutex
	m  map[string]int
}

func (s *SafeMap) Set(k string, v int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.m[k] = v
}

func (s *SafeMap) Get(k string) int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.m[k]
}

func main() {
	sm := &SafeMap{m: make(map[string]int)}
	sm.Set("k", 99)
	fmt.Println(sm.Get("k"))
}
`,
    tests: [{ id: "t1", description: "Prints 99", type: "stdout_exact", expected: "99" }],
  },
  {
    id: "13-09",
    moduleId: "13-concurrency-in-go",
    title: "Race conditions",
    slug: "race-conditions",
    explanationMarkdown: `# Race conditions

A **data race** occurs when two goroutines access the same memory concurrently and at least one access is a write. Data races cause silent corruption or crashes.`,
    exercise: `Fix a concurrent slice append by protecting it with a \`sync.Mutex\` so all 10 items are recorded cleanly.`,
    hints: ["Lock `mu` around `items = append(items, i)`.", "Wait with `wg.Wait()`.", "Print `len(items)`."],
    keyTakeaway: "Even `append` or `map` reads concurrent with writes are data races—always synchronize shared mutable state.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	var wg sync.WaitGroup
	var items []int
	for i := 0; i < 10; i++ {
		wg.Add(1)
		go func(v int) {
			defer wg.Done()
			mu.Lock()
			items = append(items, v)
			mu.Unlock()
		}(i)
	}
	wg.Wait()
	fmt.Println("len:", len(items))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	var wg sync.WaitGroup
	var items []int
	for i := 0; i < 10; i++ {
		wg.Add(1)
		go func(v int) {
			defer wg.Done()
			mu.Lock()
			items = append(items, v)
			mu.Unlock()
		}(i)
	}
	wg.Wait()
	fmt.Println("len:", len(items))
}
`,
    tests: [{ id: "t1", description: "Prints len: 10", type: "stdout_exact", expected: "len: 10" }],
  },
  {
    id: "13-10",
    moduleId: "13-concurrency-in-go",
    title: "Race detector",
    slug: "race-detector",
    explanationMarkdown: `# Race detector

Go ships a built-in dynamic race detector! Run \`go test -race ./...\` in CI and \`go run -race .\` during local development to catch unsynchronized memory accesses immediately.`,
    exercise: `Print the canonical race-detector test command \`go test -race ./...\`.`,
    hints: ["Print `go test -race ./...`."],
    keyTakeaway: "Always run `go test -race ./...` in CI—it catches subtle concurrency bugs before they hit production.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go test -race ./...")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go test -race ./...")
}
`,
    tests: [{ id: "t1", description: "Prints go test -race ./...", type: "stdout_exact", expected: "go test -race ./..." }],
  },
  {
    id: "13-11",
    moduleId: "13-concurrency-in-go",
    title: "Channels",
    slug: "channels",
    explanationMarkdown: `# Channels

Channels (\`chan T\`) are typed conduits for sending and receiving values between goroutines safely without explicit locks.`,
    exercise: `Create \`ch := make(chan string)\`, send \`"ready"\` from a goroutine, and print \`<-ch\`.`,
    hints: ["Initialize with `make(chan string)`.", "Send with `ch <- \"ready\"`.", "Receive with `<-ch`."],
    keyTakeaway: "Channels synchronize goroutines and transfer ownership of values cleanly.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan string)
	go func() { ch <- "ready" }()
	fmt.Println(<-ch)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan string)
	go func() { ch <- "ready" }()
	fmt.Println(<-ch)
}
`,
    tests: [{ id: "t1", description: "Prints ready", type: "stdout_exact", expected: "ready" }],
  },
  {
    id: "13-12",
    moduleId: "13-concurrency-in-go",
    title: "Buffered channels",
    slug: "buffered-channels",
    explanationMarkdown: `# Buffered channels

\`make(chan T, capacity)\` creates a **buffered channel**. Sends block only when the buffer is full; receives block only when the buffer is empty.`,
    exercise: `Send \`"a"\` and \`"b"\` into a buffered channel of capacity 2 without spawning a goroutine, and print both.`,
    hints: ["Use `ch := make(chan string, 2)`.", "Send `\"a\"` and `\"b\"`.", "Receive and print both."],
    keyTakeaway: "Buffered channels decouple producer and consumer bursts up to `cap(ch)` items.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan string, 2)
	ch <- "a"
	ch <- "b"
	fmt.Println(<-ch, <-ch)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan string, 2)
	ch <- "a"
	ch <- "b"
	fmt.Println(<-ch, <-ch)
}
`,
    tests: [{ id: "t1", description: "Prints a b", type: "stdout_exact", expected: "a b" }],
  },
  {
    id: "13-13",
    moduleId: "13-concurrency-in-go",
    title: "Unbuffered channels",
    slug: "unbuffered-channels",
    explanationMarkdown: `# Unbuffered channels

An **unbuffered channel** (\`make(chan T)\`) has capacity 0: every send blocks until another goroutine executes a matching receive—providing an exact **synchronization point**.`,
    exercise: `Use an unbuffered channel to synchronize a worker goroutine before printing \`synced\`.`,
    hints: ["Create `ack := make(chan bool)`.", "Send `ack <- true` from the goroutine.", "Receive `<-ack` in `main()`."],
    keyTakeaway: "Unbuffered channels guarantee that the sender and receiver rendezvous at the exact moment of handoff.",
    starterCode: `package main

import "fmt"

func main() {
	ack := make(chan bool)
	go func() {
		ack <- true
	}()
	<-ack
	fmt.Println("synced")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ack := make(chan bool)
	go func() {
		ack <- true
	}()
	<-ack
	fmt.Println("synced")
}
`,
    tests: [{ id: "t1", description: "Prints synced", type: "stdout_exact", expected: "synced" }],
  },
  {
    id: "13-14",
    moduleId: "13-concurrency-in-go",
    title: "Sending and receiving data",
    slug: "sending-and-receiving-data",
    explanationMarkdown: `# Sending and receiving data

Use \`ch <- v\` to send and \`v, ok := <-ch\` to receive. When \`ok\` is \`false\`, the channel has been closed and drained.`,
    exercise: `Receive from a closed channel using \`v, ok := <-ch\` and print \`v=0 ok=false\`.`,
    hints: ["Close `ch := make(chan int)`.", "Receive `v, ok := <-ch`.", "Print `v` and `ok`."],
    keyTakeaway: "Receiving from a closed, empty channel never blocks—it immediately returns `(zeroValue, false)`.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	close(ch)
	v, ok := <-ch
	fmt.Printf("v=%d ok=%v\\n", v, ok)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	close(ch)
	v, ok := <-ch
	fmt.Printf("v=%d ok=%v\\n", v, ok)
}
`,
    tests: [{ id: "t1", description: "Prints v=0 ok=false", type: "stdout_exact", expected: "v=0 ok=false" }],
  },
  {
    id: "13-15",
    moduleId: "13-concurrency-in-go",
    title: "Closing channels",
    slug: "closing-channels",
    explanationMarkdown: `# Closing channels

Only the **sender** should ever call \`close(ch)\`—never the receiver. Sending on a closed channel or closing an already-closed channel causes a **panic**.`,
    exercise: `Close a buffered channel after sending 2 items, drain them, and print \`2 items\`.`,
    hints: ["Send 2 items then `close(ch)`.", "Count items received with `for range ch`.", "Print `2 items`."],
    keyTakeaway: "Only senders close channels; closing signals \"no more values will ever be sent\".",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan int, 2)
	ch <- 1
	ch <- 2
	close(ch)
	n := 0
	for range ch {
		n++
	}
	fmt.Printf("%d items\\n", n)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan int, 2)
	ch <- 1
	ch <- 2
	close(ch)
	n := 0
	for range ch {
		n++
	}
	fmt.Printf("%d items\\n", n)
}
`,
    tests: [{ id: "t1", description: "Prints 2 items", type: "stdout_exact", expected: "2 items" }],
  },
  {
    id: "13-16",
    moduleId: "13-concurrency-in-go",
    title: "Range over channels",
    slug: "range-over-channels",
    explanationMarkdown: `# Range over channels

\`for v := range ch\` loops cleanly until \`ch\` is closed and drained—eliminating manual \`ok\` checks.`,
    exercise: `Produce \`1, 2, 3\` into a channel, close it, and sum them using \`for v := range ch\`.`,
    hints: ["Spawn a producer goroutine that sends `1, 2, 3` and calls `close(ch)`.", "Sum in `for v := range ch`.", "Print `6`."],
    keyTakeaway: "`for v := range ch` terminates automatically once the sender closes the channel.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() {
		defer close(ch)
		for i := 1; i <= 3; i++ {
			ch <- i
		}
	}()
	sum := 0
	for v := range ch {
		sum += v
	}
	fmt.Println(sum)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() {
		defer close(ch)
		for i := 1; i <= 3; i++ {
			ch <- i
		}
	}()
	sum := 0
	for v := range ch {
		sum += v
	}
	fmt.Println(sum)
}
`,
    tests: [{ id: "t1", description: "Prints 6", type: "stdout_exact", expected: "6" }],
  },
  {
    id: "13-17",
    moduleId: "13-concurrency-in-go",
    title: "Select statement",
    slug: "select-statement",
    explanationMarkdown: `# Select statement

\`select\` lets a goroutine wait on **multiple channel operations simultaneously**, picking whichever case is ready (or choosing randomly if multiple are ready). Add \`default:\` for non-blocking checks.`,
    exercise: `Use \`select\` to receive from whichever channel responds first (or \`default\` when empty) and print \`got: fast\`.`,
    hints: ["Create `ch := make(chan string, 1)` and send `\"fast\"`.", "Use `select { case msg := <-ch: ... default: ... }`.", "Print `got: fast`."],
    keyTakeaway: "`select` is the multiplexing engine of Go concurrency—powering timeouts, cancellation, and non-blocking channel ops.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan string, 1)
	ch <- "fast"
	select {
	case msg := <-ch:
		fmt.Println("got:", msg)
	default:
		fmt.Println("empty")
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan string, 1)
	ch <- "fast"
	select {
	case msg := <-ch:
		fmt.Println("got:", msg)
	default:
		fmt.Println("empty")
	}
}
`,
    tests: [{ id: "t1", description: "Prints got: fast", type: "stdout_exact", expected: "got: fast" }],
  },
  {
    id: "13-18",
    moduleId: "13-concurrency-in-go",
    title: "Channel direction",
    slug: "channel-direction",
    explanationMarkdown: `# Channel direction

Function parameters can restrict channels to **send-only** (\`chan<- T\`) or **receive-only** (\`<-chan T\`), catching accidental misuse at compile time.`,
    exercise: `Write \`produce(out chan<- int)\` and \`consume(in <-chan int)\` and print \`received: 7\`.`,
    hints: ["`out chan<- int` only allows `out <- 7`.", "`in <-chan int` only allows `<-in`.", "Pass a bidirectional `ch := make(chan int)` to both."],
    keyTakeaway: "Directional channel types (`chan<- T`, `<-chan T`) document producer/consumer roles and enforce them at compile time.",
    starterCode: `package main

import "fmt"

func produce(out chan<- int) {
	out <- 7
}

func consume(in <-chan int) {
	fmt.Println("received:", <-in)
}

func main() {
	ch := make(chan int, 1)
	produce(ch)
	consume(ch)
}
`,
    solutionCode: `package main

import "fmt"

func produce(out chan<- int) {
	out <- 7
}

func consume(in <-chan int) {
	fmt.Println("received:", <-in)
}

func main() {
	ch := make(chan int, 1)
	produce(ch)
	consume(ch)
}
`,
    tests: [{ id: "t1", description: "Prints received: 7", type: "stdout_exact", expected: "received: 7" }],
  },
  {
    id: "13-19",
    moduleId: "13-concurrency-in-go",
    title: "Channel synchronization",
    slug: "channel-synchronization",
    explanationMarkdown: `# Channel synchronization

Closing a \`chan struct{}\` broadcasts completion to **any number** of waiting goroutines simultaneously with zero memory allocation per signal.`,
    exercise: `Broadcast a \`start := make(chan struct{})\` signal to 2 goroutines by calling \`close(start)\`.`,
    hints: ["Wait on `<-start` inside both goroutines.", "Call `close(start)` in `main()`.", "Use `sync.WaitGroup` to wait for both."],
    keyTakeaway: "`close(done)` on a `chan struct{}` is Go's idiomatic 1-to-N broadcast signal.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	start := make(chan struct{})
	var wg sync.WaitGroup
	for i := 0; i < 2; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-start
		}()
	}
	close(start)
	wg.Wait()
	fmt.Println("broadcast complete")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	start := make(chan struct{})
	var wg sync.WaitGroup
	for i := 0; i < 2; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-start
		}()
	}
	close(start)
	wg.Wait()
	fmt.Println("broadcast complete")
}
`,
    tests: [{ id: "t1", description: "Prints broadcast complete", type: "stdout_exact", expected: "broadcast complete" }],
  },
  {
    id: "13-20",
    moduleId: "13-concurrency-in-go",
    title: "Deadlocks",
    slug: "deadlocks",
    explanationMarkdown: `# Deadlocks

A **deadlock** happens when all goroutines are blocked waiting on each other (or an unbuffered channel with no receiver). Go's runtime panics with \`fatal error: all goroutines are asleep - deadlock!\` when *every* goroutine is stuck.`,
    exercise: `Avoid a single-goroutine deadlock on \`ch := make(chan int)\` by moving the send into a goroutine (or buffering).`,
    hints: ["Sending `ch <- 1` and receiving `<-ch` on the same goroutine without a buffer deadlocks!", "Use `go func() { ch <- 1 }()`."],
    keyTakeaway: "Never send and receive on an unbuffered channel from the same goroutine—use a goroutine or buffered channel.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() { ch <- 1 }()
	fmt.Println("no deadlock:", <-ch)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() { ch <- 1 }()
	fmt.Println("no deadlock:", <-ch)
}
`,
    tests: [{ id: "t1", description: "Prints no deadlock: 1", type: "stdout_exact", expected: "no deadlock: 1" }],
  },
  {
    id: "13-21",
    moduleId: "13-concurrency-in-go",
    title: "Worker pools",
    slug: "worker-pools",
    explanationMarkdown: `# Worker pools

A **worker pool** spawns a fixed number \`N\` of worker goroutines reading from a shared \`jobs\` channel and writing to \`results\`—bounding concurrency and memory under heavy load.`,
    exercise: `Run a 2-worker pool that doubles jobs \`1, 2, 3\` and prints the sum of results (\`12\`).`,
    hints: ["Send 3 jobs to `jobs` and `close(jobs)`.", "Spawn 2 workers reading from `jobs` and sending `j * 2` to `results`.", "Sum 3 results."],
    keyTakeaway: "Worker pools cap concurrent goroutines so downstream databases or APIs aren't overwhelmed.",
    starterCode: `package main

import "fmt"

func main() {
	jobs := make(chan int, 3)
	results := make(chan int, 3)

	for w := 0; w < 2; w++ {
		go func() {
			for j := range jobs {
				results <- j * 2
			}
		}()
	}

	for j := 1; j <= 3; j++ {
		jobs <- j
	}
	close(jobs)

	sum := 0
	for i := 0; i < 3; i++ {
		sum += <-results
	}
	fmt.Println("sum:", sum)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	jobs := make(chan int, 3)
	results := make(chan int, 3)

	for w := 0; w < 2; w++ {
		go func() {
			for j := range jobs {
				results <- j * 2
			}
		}()
	}

	for j := 1; j <= 3; j++ {
		jobs <- j
	}
	close(jobs)

	sum := 0
	for i := 0; i < 3; i++ {
		sum += <-results
	}
	fmt.Println("sum:", sum)
}
`,
    tests: [{ id: "t1", description: "Prints sum: 12", type: "stdout_exact", expected: "sum: 12" }],
  },
  {
    id: "13-22",
    moduleId: "13-concurrency-in-go",
    title: "Fan-in",
    slug: "fan-in",
    explanationMarkdown: `# Fan-in

**Fan-in** merges multiple input channels into a single output channel using one forwarding goroutine per input and a \`sync.WaitGroup\` to close the merged channel once all inputs finish.`,
    exercise: `Merge two single-item channels \`c1\` (\`1\`) and \`c2\` (\`2\`) into \`out\` and print their sum \`3\`.`,
    hints: ["Spawn a goroutine per channel forwarding values to `out`.", "Close `out` after `wg.Wait()`.", "Sum values from `range out`."],
    keyTakeaway: "Fan-in multiplexes independent concurrent streams into a single consumer channel.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func merge(cs ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	for _, c := range cs {
		wg.Add(1)
		go func(ch <-chan int) {
			defer wg.Done()
			for v := range ch {
				out <- v
			}
		}(c)
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}

func main() {
	c1, c2 := make(chan int, 1), make(chan int, 1)
	c1 <- 1
	c2 <- 2
	close(c1)
	close(c2)
	sum := 0
	for v := range merge(c1, c2) {
		sum += v
	}
	fmt.Println(sum)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func merge(cs ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	for _, c := range cs {
		wg.Add(1)
		go func(ch <-chan int) {
			defer wg.Done()
			for v := range ch {
				out <- v
			}
		}(c)
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}

func main() {
	c1, c2 := make(chan int, 1), make(chan int, 1)
	c1 <- 1
	c2 <- 2
	close(c1)
	close(c2)
	sum := 0
	for v := range merge(c1, c2) {
		sum += v
	}
	fmt.Println(sum)
}
`,
    tests: [{ id: "t1", description: "Prints 3", type: "stdout_exact", expected: "3" }],
  },
  {
    id: "13-23",
    moduleId: "13-concurrency-in-go",
    title: "Fan-out",
    slug: "fan-out",
    explanationMarkdown: `# Fan-out

**Fan-out** distributes items from a single input channel across multiple concurrent worker goroutines to parallelize CPU-bound or I/O-bound stages.`,
    exercise: `Fan out \`[1, 2, 3, 4]\` across 2 workers that square each value and print the total \`30\`.`,
    hints: ["Close `in` after sending 1..4.", "Run 2 workers reading from `in`.", "Collect 4 squared results and sum them."],
    keyTakeaway: "Fan-out scales throughput by letting multiple goroutines pull from one shared input channel.",
    starterCode: `package main

import "fmt"

func main() {
	in := make(chan int, 4)
	out := make(chan int, 4)
	for i := 1; i <= 4; i++ {
		in <- i
	}
	close(in)
	for w := 0; w < 2; w++ {
		go func() {
			for n := range in {
				out <- n * n
			}
		}()
	}
	sum := 0
	for i := 0; i < 4; i++ {
		sum += <-out
	}
	fmt.Println(sum)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	in := make(chan int, 4)
	out := make(chan int, 4)
	for i := 1; i <= 4; i++ {
		in <- i
	}
	close(in)
	for w := 0; w < 2; w++ {
		go func() {
			for n := range in {
				out <- n * n
			}
		}()
	}
	sum := 0
	for i := 0; i < 4; i++ {
		sum += <-out
	}
	fmt.Println(sum)
}
`,
    tests: [{ id: "t1", description: "Prints 30", type: "stdout_exact", expected: "30" }],
  },
  {
    id: "13-24",
    moduleId: "13-concurrency-in-go",
    title: "Pipeline patterns",
    slug: "pipeline-patterns",
    explanationMarkdown: `# Pipeline patterns

A **pipeline** chains stages connected by channels, where each stage reads from an upstream \`<-chan\`, transforms values, and writes to a downstream \`chan\`.`,
    exercise: `Build a 2-stage pipeline: \`gen(2, 3)\` -> \`double(in)\` and print \`4 6\`.`,
    hints: ["`gen` sends values and closes its channel.", "`double` ranges over `in`, sends `v * 2`, and closes its output channel.", "Range over the final channel."],
    keyTakeaway: "Channel pipelines compose streaming transformations cleanly with built-in backpressure.",
    starterCode: `package main

import "fmt"

func gen(nums ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range nums {
			out <- n
		}
	}()
	return out
}

func double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for n := range in {
			out <- n * 2
		}
	}()
	return out
}

func main() {
	for v := range double(gen(2, 3)) {
		fmt.Print(v, " ")
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import "fmt"

func gen(nums ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range nums {
			out <- n
		}
	}()
	return out
}

func double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for n := range in {
			out <- n * 2
		}
	}()
	return out
}

func main() {
	for v := range double(gen(2, 3)) {
		fmt.Print(v, " ")
	}
	fmt.Println()
}
`,
    tests: [{ id: "t1", description: "Prints 4 6", type: "stdout_contains", expected: "4 6" }],
  },
  {
    id: "13-25",
    moduleId: "13-concurrency-in-go",
    title: "Context package",
    slug: "context-package",
    explanationMarkdown: `# Context package

\`context.Context\` is Go's standard way to propagate **cancellation signals, deadlines, and request-scoped values** across API boundaries and goroutines. Always pass \`ctx\` as the **first parameter** of functions.`,
    exercise: `Attach a request ID to \`context.Background()\` using \`context.WithValue\` and read it back.`,
    hints: ["Use a custom key type `type ctxKey string` to avoid collisions.", "Call `ctx := context.WithValue(context.Background(), key, \"req-1\")`.", "Print `ctx.Value(key)`."],
    keyTakeaway: "Pass `ctx context.Context` as the first parameter—never store it inside a struct.",
    starterCode: `package main

import (
	"context"
	"fmt"
)

type ctxKey string

func main() {
	const reqIDKey ctxKey = "reqID"
	ctx := context.WithValue(context.Background(), reqIDKey, "req-1")
	fmt.Println(ctx.Value(reqIDKey))
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
)

type ctxKey string

func main() {
	const reqIDKey ctxKey = "reqID"
	ctx := context.WithValue(context.Background(), reqIDKey, "req-1")
	fmt.Println(ctx.Value(reqIDKey))
}
`,
    tests: [{ id: "t1", description: "Prints req-1", type: "stdout_exact", expected: "req-1" }],
  },
  {
    id: "13-26",
    moduleId: "13-concurrency-in-go",
    title: "Context cancellation",
    slug: "context-cancellation",
    explanationMarkdown: `# Context cancellation

\`context.WithCancel(parent)\` returns a derived \`ctx\` and a \`cancel()\` function. Calling \`cancel()\` closes \`ctx.Done()\`, signaling all listening goroutines to abort cleanly.`,
    exercise: `Create a cancellable context, call \`cancel()\`, and verify \`<-ctx.Done()\` unblocks immediately.`,
    hints: ["Call `ctx, cancel := context.WithCancel(context.Background())`.", "Call `cancel()`.", "Read `<-ctx.Done()` and print `ctx.Err()`."],
    keyTakeaway: "Always `defer cancel()` on derived contexts to prevent timer/goroutine leaks.",
    starterCode: `package main

import (
	"context"
	"fmt"
)

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	<-ctx.Done()
	fmt.Println(ctx.Err())
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
)

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	<-ctx.Done()
	fmt.Println(ctx.Err())
}
`,
    tests: [{ id: "t1", description: "Prints context canceled", type: "stdout_exact", expected: "context canceled" }],
  },
  {
    id: "13-27",
    moduleId: "13-concurrency-in-go",
    title: "Context timeout",
    slug: "context-timeout",
    explanationMarkdown: `# Context timeout

\`context.WithTimeout(parent, duration)\` automatically cancels the context after \`duration\` elapses—essential for bounding outbound HTTP and database calls.`,
    exercise: `Create a 10ms timeout context, wait on \`<-ctx.Done()\`, and print \`context deadline exceeded\`.`,
    hints: ["Import `\"time\"`.", "Call `ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)` and `defer cancel()`.", "Wait `<-ctx.Done()` and print `ctx.Err()`."],
    keyTakeaway: "Every network call in production Go should carry a `context.WithTimeout`.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)
	defer cancel()
	<-ctx.Done()
	fmt.Println(ctx.Err())
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)
	defer cancel()
	<-ctx.Done()
	fmt.Println(ctx.Err())
}
`,
    tests: [{ id: "t1", description: "Prints context deadline exceeded", type: "stdout_exact", expected: "context deadline exceeded" }],
  },
  {
    id: "13-28",
    moduleId: "13-concurrency-in-go",
    title: "Context deadlines",
    slug: "context-deadlines",
    explanationMarkdown: `# Context deadlines

\`context.WithDeadline(parent, time.Time)\` cancels at an absolute wall-clock timestamp. \`ctx.Deadline()\` lets downstream libraries inspect how much time remains.`,
    exercise: `Create a context with a deadline 20ms in the future and verify \`_, hasDeadline := ctx.Deadline()\` is \`true\`.`,
    hints: ["Call `context.WithDeadline(context.Background(), time.Now().Add(20*time.Millisecond))`.", "Check `_, ok := ctx.Deadline()`.", "Print `hasDeadline=true`."],
    keyTakeaway: "`ctx.Deadline()` lets downstream RPCs and SQL drivers enforce remaining request budgets automatically.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithDeadline(context.Background(), time.Now().Add(20*time.Millisecond))
	defer cancel()
	_, ok := ctx.Deadline()
	fmt.Printf("hasDeadline=%v\\n", ok)
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithDeadline(context.Background(), time.Now().Add(20*time.Millisecond))
	defer cancel()
	_, ok := ctx.Deadline()
	fmt.Printf("hasDeadline=%v\\n", ok)
}
`,
    tests: [{ id: "t1", description: "Prints hasDeadline=true", type: "stdout_exact", expected: "hasDeadline=true" }],
  },
  {
    id: "13-29",
    moduleId: "13-concurrency-in-go",
    title: "Atomic operations",
    slug: "atomic-operations",
    explanationMarkdown: `# Atomic operations

\`sync/atomic\` provides lock-free CPU-level atomic primitives (\`atomic.Int64\`, \`atomic.Bool\`, \`Add\`, \`Load\`, \`Store\`)—significantly faster than a \`Mutex\` for simple counters and flags.`,
    exercise: `Use \`atomic.Int64\` across 50 goroutines calling \`counter.Add(1)\` and print \`50\`.`,
    hints: ["Import `\"sync/atomic\"`.", "Declare `var counter atomic.Int64`.", "Call `counter.Add(1)` and print `counter.Load()`."],
    keyTakeaway: "Use `atomic.Int64` / `atomic.Bool` (Go 1.19+) for lock-free counters and feature flags.",
    starterCode: `package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	var counter atomic.Int64
	var wg sync.WaitGroup
	for i := 0; i < 50; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			counter.Add(1)
		}()
	}
	wg.Wait()
	fmt.Println(counter.Load())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	var counter atomic.Int64
	var wg sync.WaitGroup
	for i := 0; i < 50; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			counter.Add(1)
		}()
	}
	wg.Wait()
	fmt.Println(counter.Load())
}
`,
    tests: [{ id: "t1", description: "Prints 50", type: "stdout_exact", expected: "50" }],
  },
  {
    id: "13-30",
    moduleId: "13-concurrency-in-go",
    title: "sync package",
    slug: "sync-package",
    explanationMarkdown: `# sync package

The \`sync\` package provides low-level synchronization primitives: \`Mutex\`, \`RWMutex\`, \`WaitGroup\`, \`Once\`, \`Cond\`, \`Map\`, and \`Pool\`. Prefer channels for orchestrating data flow, and \`sync\` for guarding state.`,
    exercise: `Use \`sync.WaitGroup\` and \`sync.Mutex\` together to safely collect 3 strings into a slice.`,
    hints: ["Guard `append` with `mu.Lock()` / `mu.Unlock()`.", "Wait with `wg.Wait()`.", "Print `len(list)`."],
    keyTakeaway: "Channels orchestrate ownership and pipelines; `sync` primitives guard shared in-memory state.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	var wg sync.WaitGroup
	var list []string
	for _, s := range []string{"a", "b", "c"} {
		wg.Add(1)
		go func(v string) {
			defer wg.Done()
			mu.Lock()
			list = append(list, v)
			mu.Unlock()
		}(s)
	}
	wg.Wait()
	fmt.Println("count:", len(list))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	var wg sync.WaitGroup
	var list []string
	for _, s := range []string{"a", "b", "c"} {
		wg.Add(1)
		go func(v string) {
			defer wg.Done()
			mu.Lock()
			list = append(list, v)
			mu.Unlock()
		}(s)
	}
	wg.Wait()
	fmt.Println("count:", len(list))
}
`,
    tests: [{ id: "t1", description: "Prints count: 3", type: "stdout_exact", expected: "count: 3" }],
  },
  {
    id: "13-31",
    moduleId: "13-concurrency-in-go",
    title: "sync.Once",
    slug: "sync-once",
    explanationMarkdown: `# sync.Once

\`sync.Once\` guarantees a function executes **at most once** across all goroutines—ideal for lazy singleton initialization (like loading config or opening a shared DB client).`,
    exercise: `Call \`once.Do(...)\` from 5 goroutines and verify the initializer runs exactly \`1\` time.`,
    hints: ["Declare `var once sync.Once`.", "Increment `runs++` inside `once.Do(func() { runs++ })`.", "Print `runs=1`."],
    keyTakeaway: "`sync.Once` guarantees thread-safe, one-time initialization even under concurrent contention.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var once sync.Once
	var wg sync.WaitGroup
	runs := 0
	for i := 0; i < 5; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			once.Do(func() { runs++ })
		}()
	}
	wg.Wait()
	fmt.Printf("runs=%d\\n", runs)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var once sync.Once
	var wg sync.WaitGroup
	runs := 0
	for i := 0; i < 5; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			once.Do(func() { runs++ })
		}()
	}
	wg.Wait()
	fmt.Printf("runs=%d\\n", runs)
}
`,
    tests: [{ id: "t1", description: "Prints runs=1", type: "stdout_exact", expected: "runs=1" }],
  },
  {
    id: "13-32",
    moduleId: "13-concurrency-in-go",
    title: "sync.Cond",
    slug: "sync-cond",
    explanationMarkdown: `# sync.Cond

\`sync.Cond\` implements a condition variable allowing goroutines to \`Wait()\` until another goroutine calls \`Signal()\` or \`Broadcast()\`. Always check the condition inside a \`for\` loop around \`cond.Wait()\`.`,
    exercise: `Use \`sync.NewCond(&sync.Mutex{})\` to wake a waiting goroutine with \`cond.Signal()\`.`,
    hints: ["Create `cond := sync.NewCond(&sync.Mutex{})`.", "In waiter: `cond.L.Lock(); for !ready { cond.Wait() }; cond.L.Unlock()`.", "In main: set `ready = true` under lock and call `cond.Signal()`."],
    keyTakeaway: "Always wrap `cond.Wait()` in a `for !condition` loop because `Wait()` can experience spurious wakeups.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	cond := sync.NewCond(&sync.Mutex{})
	ready := false
	done := make(chan struct{})

	go func() {
		cond.L.Lock()
		for !ready {
			cond.Wait()
		}
		cond.L.Unlock()
		close(done)
	}()

	cond.L.Lock()
	ready = true
	cond.Signal()
	cond.L.Unlock()
	<-done
	fmt.Println("woken up")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	cond := sync.NewCond(&sync.Mutex{})
	ready := false
	done := make(chan struct{})

	go func() {
		cond.L.Lock()
		for !ready {
			cond.Wait()
		}
		cond.L.Unlock()
		close(done)
	}()

	cond.L.Lock()
	ready = true
	cond.Signal()
	cond.L.Unlock()
	<-done
	fmt.Println("woken up")
}
`,
    tests: [{ id: "t1", description: "Prints woken up", type: "stdout_exact", expected: "woken up" }],
  },
  {
    id: "13-33",
    moduleId: "13-concurrency-in-go",
    title: "sync.Map",
    slug: "sync-map",
    explanationMarkdown: `# sync.Map

\`sync.Map\` is a specialized concurrent map optimized for two patterns:
1. Keys are written once and read many times (e.g., caches)
2. Disjoint goroutines read/write disjoint keys

For general workloads, a normal \`map\` + \`sync.RWMutex\` is usually faster and type-safe.`,
    exercise: `Store \`"role": "admin"\` in a \`sync.Map\`, load it back with \`Load\`, and print \`admin true\`.`,
    hints: ["Declare `var m sync.Map`.", "Call `m.Store(\"role\", \"admin\")`.", "Call `v, ok := m.Load(\"role\")`."],
    keyTakeaway: "Use `sync.Map` for append-mostly caches; prefer `map + sync.RWMutex` for general typed maps.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var m sync.Map
	m.Store("role", "admin")
	v, ok := m.Load("role")
	fmt.Println(v, ok)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var m sync.Map
	m.Store("role", "admin")
	v, ok := m.Load("role")
	fmt.Println(v, ok)
}
`,
    tests: [{ id: "t1", description: "Prints admin true", type: "stdout_exact", expected: "admin true" }],
  },
  {
    id: "13-34",
    moduleId: "13-concurrency-in-go",
    title: "Semaphore patterns",
    slug: "semaphore-patterns",
    explanationMarkdown: `# Semaphore patterns

A buffered \`chan struct{}\` of size \`N\` acts as a **counting semaphore**—limiting how many goroutines can run an expensive operation concurrently (\`sem <- struct{}{}\` to acquire, \`<-sem\` to release).`,
    exercise: `Limit 5 goroutines to at most 2 concurrent executions using \`sem := make(chan struct{}, 2)\`.`,
    hints: ["Acquire with `sem <- struct{}{}` before work.", "Release with `defer func() { <-sem }()`.", "Wait with `wg.Wait()`."],
    keyTakeaway: "A buffered `chan struct{}` is a zero-allocation semaphore that caps concurrent fan-out effortlessly.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	sem := make(chan struct{}, 2)
	var wg sync.WaitGroup
	for i := 0; i < 5; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()
		}()
	}
	wg.Wait()
	fmt.Println("bounded 5 tasks")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	sem := make(chan struct{}, 2)
	var wg sync.WaitGroup
	for i := 0; i < 5; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()
		}()
	}
	wg.Wait()
	fmt.Println("bounded 5 tasks")
}
`,
    tests: [{ id: "t1", description: "Prints bounded 5 tasks", type: "stdout_exact", expected: "bounded 5 tasks" }],
  },
];
