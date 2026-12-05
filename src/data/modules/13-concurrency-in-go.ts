import type { Lesson } from "@/types/curriculum";

export const MODULE_13_LESSONS: Lesson[] = [
  {
    id: "13-01",
    moduleId: "13-concurrency-in-go",
    title: "Introduction to Concurrency",
    slug: "introduction-to-concurrency",
    explanationMarkdown: `# Introduction to Concurrency

Concurrency is work that can make progress in independent parts. A goroutine is a function Go runs in the background while other code continues. A channel carries values between goroutines.

If you load inventory, pricing, and reviews one after another, you wait for each service in turn. The total time is the sum of the three timeouts, and a slow inventory service slows the page even when pricing is fast.

You start a goroutine with the \`go\` keyword. You wait for its result with a receive from a channel.

| Piece | What it does |
| :--- | :--- |
| \`go f()\` | starts \`f\` on a new goroutine and returns at once |
| \`make(chan T)\` | creates a channel that carries values of type \`T\` |
| \`ch <- v\` | sends \`v\`. It blocks until a receiver can take \`v\` |
| \`<-ch\` | receives a value. It blocks until a value arrives |

\`\`\`go
result := make(chan int)
go func() {
    result <- fetchCount()
}()
fmt.Println(<-result)
\`\`\`

## How \`go f()\` works

\`go f()\` does not wait for \`f\`. It starts \`f\` and moves on to the next line. Code after the \`go\` statement runs at once, often before \`f\` reaches its first line.

If you need an answer, use a channel. The receive in the code above blocks until the goroutine sends. That receive is the line that waits.

## What a channel is

A channel has a type. Send and receive must use the same type. \`chan string\` carries strings. You cannot send an \`int\` on it.

Go rule: do not communicate by sharing memory. Share memory by communicating. Send the result on the channel. The sender owns the result until a receiver takes it. You do not need two goroutines to agree on a lock.

> **Gotcha:** a goroutine can block on a send when no receiver takes the value. It keeps its stack and everything it captured in memory. The compiler does not warn you. The work never happens.

## What happens when \`main\` returns

When \`main\` returns, the program exits. Every goroutine stops where it is. \`defer\` calls in those goroutines do not run. A \`defer\` call runs when its function returns, but the program has already exited.

A \`fmt.Println\` inside a goroutine is not guaranteed to appear unless \`main\` waits for a signal that the print is done.

In the exercise, that wait is the receive. The goroutine sends, \`main\` receives, and the send must happen before the print. You get \`ping\`, not an empty line.

> **Rule of thumb:** for every \`go\` you write, name the line that waits for the result or for a completion signal. If you cannot name it, the goroutine has no wait line.

Start with the channel. Choose what value leaves the goroutine and who receives it. Then write the \`go\` statement. A channel is simpler to check than a lock you must remember to use at every access.`,
    exercise: `Write a program that sends \`"ping"\` from a goroutine to \`main()\` and prints it.

1. Create an unbuffered string channel \`ch\`.
2. Start a goroutine that sends \`"ping"\` into \`ch\`.
3. Receive from \`ch\` in \`main()\` and print the result.

\`\`\`
Expected output:
ping
\`\`\``,
    hints: [
      "Use an unbuffered string channel named `ch`.",
      "Create it with `ch := make(chan string)`. Send `\"ping\"` on it inside `go func() { ... }()`.",
      "Receive and print with `fmt.Println(<-ch)`.",
    ],
    keyTakeaway: "For every goroutine you start, name the line that waits for its result or for a completion signal.",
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

Concurrency is how you structure work as independent tasks. Parallelism is running tasks at the exact same instant on separate CPU cores.

A computer can have 8 CPU cores and a web server can handle 5,000 open connections at once. That works because one concurrent connection does not need one whole core.

| Term | Meaning | What it looks like |
| :--- | :--- | :--- |
| Concurrency | Structuring work as independent tasks | Dealing with many things at once |
| Parallelism | Running tasks at the exact same instant | Doing many things at once |
| \`GOMAXPROCS\` | OS threads executing Go code at the same time | Defaults to \`runtime.NumCPU()\` |

\`\`\`go
p := runtime.GOMAXPROCS(0) // queries current limit without changing it
fmt.Println(p)
\`\`\`

## What concurrency is

Concurrency is about how you design your code. You split a server into a listener, request handlers, and a metrics flusher. Even on a single-core machine, that program is concurrent. Those parts can make progress independently while one part waits on disk or network I/O. I/O means input and output, such as reads and writes.

## What parallelism is

Parallelism is about hardware. Two goroutines run at the same physical instant only if two CPU cores execute them at the same time. You can have concurrency without parallelism. You can also have parallelism without a good concurrent structure.

## How Go assigns goroutines to CPU cores

Go runtime scheduler puts thousands of goroutines onto a smaller pool of OS threads. An OS thread is a unit of execution the operating system can schedule on a CPU core. The \`GOMAXPROCS\` setting controls how many OS threads can execute Go code at the same time.

Passing \`0\` to \`runtime.GOMAXPROCS(0)\` reads the current value without changing it. Passing a positive integer sets a new limit. That limit is sometimes useful in containers. In a container, the CPU quota can be smaller than the host core count.

> **Why it matters:** more goroutines than CPU cores does not make CPU-bound math faster. CPU-bound means the work uses CPU time. Extra goroutines help when goroutines wait on I/O, or when idle cores are available.

## When more goroutines help

When a goroutine blocks on a network read, the scheduler parks it. It puts another runnable goroutine on that OS thread. One thread can serve many concurrent connections.

When all goroutines do CPU work, extra goroutines beyond \`GOMAXPROCS\` only add scheduling overhead. Scheduling overhead is time the scheduler spends choosing which goroutine runs next.

Design the program with independent tasks. Let \`GOMAXPROCS\` control how many cores run those tasks in parallel.`,
    exercise: `Write code that checks the current \`GOMAXPROCS\` limit and prints whether it is at least 1.

1. Call \`runtime.GOMAXPROCS(0)\` to read the current thread limit.
2. Check that the returned value is at least \`1\`.
3. Print \`procs>=1:true\` using \`fmt.Printf\`.

\`\`\`
Expected output:
procs>=1:true
\`\`\``,
    hints: [
      "Use the `runtime` package. It exposes the scheduler settings, including the thread limit.",
      "Call `runtime.GOMAXPROCS(0)` to read the current setting without changing it.",
      "Store `p := runtime.GOMAXPROCS(0)` and print `fmt.Printf(\"procs>=1:%v\\n\", p >= 1)`.",
    ],
    keyTakeaway: "Concurrency structures independent tasks, and parallelism runs them at the same time on `GOMAXPROCS` OS threads.",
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

A goroutine is a function Go runs in the background. It starts with a small stack of about 2 KB. Go uses goroutines instead of raw OS threads. An OS thread is a thread managed by the operating system kernel. The kernel is the core of the operating system.

In many languages, 10,000 threads use gigabytes of RAM and slow the OS kernel. Go goroutines use much less memory. You can start one goroutine for every incoming request.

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

## What the 2 KB stack means

A goroutine starts at roughly 2 KB. Its stack grows or shrinks as needed. A stack is memory for local values and function calls. You do not need to limit goroutines like OS threads.

Every HTTP request in Go \`net/http\` server gets its own goroutine. HTTP is the protocol browsers use to request pages. A handler is the function that responds to one request. You can write blocking code in each handler. Blocking code waits until its work finishes. The runtime runs thousands of goroutines.

## How \`main\` waits for a goroutine

Starting a goroutine with \`go\` does not make \`main()\` wait for it. When \`main()\` reaches its closing brace, the program exits. All running goroutines stop at once.

Use a completion channel to wait. Example: \`done := make(chan struct{})\`. An empty struct \`struct{}\` takes zero bytes. That means it holds no data. The goroutine calls \`close(done)\` when it finishes. \`main()\` blocks on \`<-done\` until that close happens.

> **Gotcha:** if a goroutine returns early on an error and does not close \`done\`, \`main()\` waits forever on \`<-done\`. Put \`defer close(done)\` at the top of the goroutine. Then every exit path signals completion.

## Common mistake: using \`time.Sleep\` to wait

If you omit \`<-done\` and use \`time.Sleep\` instead, the program is unreliable. On a busy CI machine, the sleep can finish before the goroutine runs. The output then disappears. CI means continuous integration, a system that builds and tests code automatically.

Never use \`time.Sleep\` to wait for a goroutine. Pair each background goroutine with a clear completion signal such as \`close(done)\`.`,
    exercise: `Write code that runs a greeting in a goroutine and waits before \`main()\` exits.

1. Create a zero-byte signaling channel \`done := make(chan struct{})\`. Zero-byte means the channel holds an empty struct with no data.
2. Call \`go say("hello from goroutine", done)\`.
3. Inside \`say\`, print the message and call \`close(done)\`.
4. Wait in \`main()\` with \`<-done\`.

\`\`\`
Expected output:
hello from goroutine
\`\`\``,
    hints: [
      "Use a `chan struct{}`. It signals completion and sends no data value.",
      "Call `close(done)` at the end of `say`. A receiver on `done` then continues.",
      "Wait in `main()` with `<-done` right after the `go say(...)` call.",
    ],
    keyTakeaway: "A goroutine starts at about 2 KB, and `main()` stops it on exit unless you wait for a completion signal.",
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

A goroutine is a function or method call that Go runs in the background. You create one by putting \`go\` before the call. You decide at the call site how the call runs. There is no special \`Thread\` class or \`async\` keyword to add to the function.

\`\`\`go
func sendVal(ch chan int, v int) {
    ch <- v
}

ch := make(chan int, 2)
go sendVal(ch, 10)
go sendVal(ch, 20)
\`\`\`

## How arguments work

When Go runs \`go sendVal(ch, getValue())\`, it evaluates \`ch\` and \`getValue()\` at once. It evaluates them in the caller goroutine. Only the body of \`sendVal\` runs in the new goroutine.

This matters with loop variables and pointers. Each goroutine gets its own copy of the argument values when the \`go\` statement runs.

## What happens to return values

A function can return a value. Example: \`func add(a, b int) int\`. If you write \`go add(1, 2)\`, the code compiles. The return value is discarded. Discarded means Go throws it away. The caller has already moved to the next line, so there is no place for the value to go.

To get data back from a goroutine, pass a channel as an argument. The function sends the value on the channel. Or wrap the call in a closure. A closure is a function literal that captures variables from its surroundings. That closure sends the return value on a channel.

> **Gotcha:** \`go ch <- 10\` is a syntax error. \`go\` works only on a function or method call. It does not work on a channel send or an assignment statement.

## What order goroutines finish in

If you start \`go sendVal(ch, 10)\` and \`go sendVal(ch, 20)\`, either one can finish first. The scheduler decides which runs first. Your code must work if \`10\` arrives first or if \`20\` arrives first on \`ch\`.

Pass a channel to a function you run with \`go\` when you need its result. Never assume two goroutines finish in the order you started them.`,
    exercise: `Write code that starts two goroutines, receives both values, adds them, and prints the total.

1. Create a buffered channel \`ch := make(chan int, 2)\`.
2. Start two goroutines: \`go sendVal(ch, 10)\` and \`go sendVal(ch, 20)\`.
3. Receive both values from \`ch\`, add them, and print the total.

\`\`\`
Expected output:
30
\`\`\``,
    hints: [
      "Use a channel as a parameter. A goroutine cannot return a value to the caller.",
      "Create `ch := make(chan int, 2)`. Start `go sendVal(ch, 10)` and `go sendVal(ch, 20)`.",
      "Receive twice and add in one line: `fmt.Println(<-ch + <-ch)`.",
    ],
    keyTakeaway: "Put `go` before a function call to run it in the background, and send its result on a channel because return values are discarded.",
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

An anonymous goroutine is a function literal that Go runs in the background. A function literal is a function written in place, with no name. Use one when the goroutine runs in only one place. You do not need a named helper function for a small background task.

\`\`\`go
ch := make(chan int)
go func() {
    ch <- 6 * 7
}()
fmt.Println(<-ch)
\`\`\`

## How to call an anonymous goroutine

The \`()\` at the end of \`go func() { ... }()\` calls the function. Without \`()\`, you wrote only a function literal. You did not write a function call. Go will not compile it, because \`go\` requires a call.

## Capturing variables vs passing parameters

An anonymous goroutine can read variables from the surrounding function. Example: it can read \`ch\` in the code above. This is convenient. It is risky when you start goroutines in a loop, or when you change a variable after you start a goroutine.

If the outer function changes a variable while the goroutine reads it, you have a data race. A data race is two goroutines accessing the same memory at the same time, and at least one access is a write. Pass the variable as a parameter to fix this:

\`\`\`go
for i := 0; i < 3; i++ {
    go func(id int) {
        fmt.Println(id)
    }(i)
}
\`\`\`

> **Why it matters:** passing \`i\` to \`func(id int)\` copies the value when the goroutine starts. Go 1.22 fixed loop-variable sharing across iterations. Pass parameters in full anyway. That protects the goroutine from accidental changes in the outer scope.

## When to use an anonymous goroutine

Use an anonymous goroutine for a short call, such as 3 lines. Examples: sending a metric, or calling \`defer wg.Done()\` around a worker function. If the inline function grows past a dozen lines, write a named function instead. Named functions make stack traces and tests easier to read.

Use \`go func() { ... }()\` for short inline tasks. Pass changing outer values as parameters.`,
    exercise: `Write code that computes \`6 * 7\` in an anonymous goroutine, sends the result on a channel, and prints it. Do not write a separate named function.

1. Create an unbuffered channel \`ch := make(chan int)\`.
2. Start an anonymous goroutine that computes \`6 * 7\` and sends the result to \`ch\`.
3. Receive from \`ch\` in \`main()\` and print the value.

\`\`\`
Expected output:
42
\`\`\``,
    hints: [
      "Use an anonymous goroutine. It is a function literal called at once with `()`.",
      "Write `go func() { ch <- 6 * 7 }()` after you create `ch`.",
      "Print the result in `main()` with `fmt.Println(<-ch)`.",
    ],
    keyTakeaway: "An anonymous goroutine runs an inline function in the background, and you must end it with `()` and pass changing outer values as parameters.",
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

\`sync.WaitGroup\` waits for a group of goroutines to finish. A WaitGroup counts unfinished goroutines. \`wg.Wait()\` blocks until that count reaches zero.

## How to use \`sync.WaitGroup\`

1. Call \`wg.Add(1)\` **before** \`go ...\`. This adds one unfinished goroutine to the count.
2. Call \`defer wg.Done()\` inside the goroutine. \`Done\` subtracts one from the count when the goroutine returns.
3. Call \`wg.Wait()\` in the code that coordinates the group. This blocks until the count reaches zero.

Call \`wg.Add(1)\` before you start the goroutine. Do not call it inside the goroutine. Inside would race with \`wg.Wait()\`. A race is two goroutines accessing the same memory at the same time, with at least one write.`,
    exercise: `Write code that starts 3 worker goroutines with \`sync.WaitGroup\` and prints \`all 3 done\` after \`wg.Wait()\`.

1. Declare \`var wg sync.WaitGroup\`.
2. For each worker, call \`wg.Add(1)\` before \`go ...\`.
3. Inside each goroutine, call \`defer wg.Done()\`.
4. Call \`wg.Wait()\`, then print \`all 3 done\`.`,
    hints: ["Use `sync.WaitGroup` to count the 3 workers.", "Declare `var wg sync.WaitGroup`. Call `wg.Add(1)` before each `go`.", "Use `defer wg.Done()` inside each goroutine and `wg.Wait()` at the end."],
    keyTakeaway: "Call `wg.Add(1)` before you start each goroutine, never inside it, so it cannot race with `wg.Wait()`.",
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

A mutex is a lock that lets only one goroutine use shared data at a time. \`sync.Mutex\` gives you that lock. Use it to protect shared state, such as a map or a counter, from concurrent access. Concurrent access means two or more goroutines use the same data at the same time.

## How to use \`sync.Mutex\`

Call \`mu.Lock()\` before you change the shared data. Call \`mu.Unlock()\` when you finish. Always pair \`mu.Lock()\` with \`defer mu.Unlock()\`. \`defer\` runs the unlock when the function returns, even if the function returns early.

## Common mistake with a mutex

Never copy a \`sync.Mutex\` after first use. A copy is a second lock. It does not protect the first lock. Pass a struct that contains a mutex by pointer, not by value.`,
    exercise: `Write code that adds 1 to a shared counter 100 times across 10 goroutines. Protect the counter with \`sync.Mutex\` and print \`100\`.

1. Declare \`var mu sync.Mutex\`, \`var wg sync.WaitGroup\`, and \`count := 0\`.
2. Start the goroutines. Each one locks \`mu\`, does \`count++\`, and unlocks \`mu\`.
3. Wait with \`wg.Wait()\`.
4. Print \`count\`.`,
    hints: ["Use `sync.Mutex` to protect `count`.", "Call `mu.Lock()` before `count++` and `mu.Unlock()` after it. Wait for all goroutines with `sync.WaitGroup`.", "Print the final value with `fmt.Println(count)`."],
    keyTakeaway: "A mutex lets one goroutine use shared data at a time, and you must not copy a `sync.Mutex` after first use.",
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

\`sync.RWMutex\` is a read-write mutex. A mutex is a lock that controls access to shared data. \`sync.RWMutex\` allows **multiple readers at the same time** when no writer holds the lock. Use \`RLock\` and \`RUnlock\` to read. Use \`Lock\` and \`Unlock\` to write. Only one writer can hold the lock at a time. Readers cannot read while a writer holds it.

## When to use \`sync.RWMutex\`

Use \`sync.RWMutex\` for read-heavy data in memory, such as a cache. Read-heavy means reads happen far more often than writes. For example, an in-memory cache is read on most requests and written less often.

## Common mistake with \`RWMutex\`

Never change a read lock into a write lock directly. Do not upgrade an \`RLock\` to a \`Lock\`. Release the read lock first, then take the write lock.`,
    exercise: `Write a thread-safe \`SafeMap\` with \`sync.RWMutex\`. Thread-safe means concurrent goroutines can call its methods safely.

1. Store \`mu sync.RWMutex\` in \`SafeMap\`, with a \`map[string]int\`.
2. In \`Set\`, take \`mu.Lock()\` and write the value.
3. In \`Get\`, take \`mu.RLock()\` and return the value.
4. In \`main()\`, call \`sm.Set("k", 99)\` and print \`sm.Get("k")\`.`,
    hints: ["Store `mu sync.RWMutex` inside `SafeMap`.", "Use `mu.Lock()` in `Set` and `mu.RLock()` in `Get`.", "Print the result with `fmt.Println(sm.Get(\"k\"))`."],
    keyTakeaway: "`sync.RWMutex` lets many readers run at once when reads far outnumber writes, and you must never upgrade an `RLock` to a `Lock` directly.",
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

A **data race** is two goroutines accessing the same memory at the same time, and at least one access is a write. A write changes the value in memory. A data race can corrupt data without an error, or it can crash the program.

## How to prevent a data race

- The goroutines must not access the same memory without synchronization. Synchronization means the goroutines agree on order and timing with a lock or a channel.
- Even a read is unsafe if another goroutine writes at the same time. This includes reading a slice with \`append\` or a map while another goroutine writes to it.
- Always synchronize shared data that goroutines can change. Mutable means the value can change.`,
    exercise: `Write code that appends 10 items from concurrent goroutines. Protect each append with a \`sync.Mutex\` so all 10 items are recorded.

1. Declare \`var mu sync.Mutex\`, \`var wg sync.WaitGroup\`, and \`var items []int\`.
2. In each goroutine, lock \`mu\`, do \`items = append(items, v)\`, and unlock \`mu\`.
3. Wait with \`wg.Wait()\`.
4. Print \`len(items)\`.`,
    hints: ["Use `sync.Mutex` to protect the slice.", "Lock `mu` around `items = append(items, v)`. Wait with `wg.Wait()`.", "Print the length with `fmt.Println(\"len:\", len(items))`."],
    keyTakeaway: "A data race is concurrent access to the same memory with at least one write, so always synchronize shared data that can change.",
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

The race detector is a tool built into Go. It finds data races while your program runs. A data race is two goroutines accessing the same memory at the same time, with at least one write.

## How to run the race detector

Run \`go test -race ./...\` in CI. CI means continuous integration, a system that builds and tests code automatically. Run \`go run -race .\` on your own machine during development. Both commands report unsynchronized memory accesses. Unsynchronized means goroutines access shared memory without a lock or a channel to agree on order.`,
    exercise: `Write code that prints the race-detector test command \`go test -race ./...\`.

1. Import \`fmt\`.
2. Print the exact text \`go test -race ./...\`.`,
    hints: ["Use `fmt.Println` to print one line of text.", "Print the exact command string.", "Write `fmt.Println(\"go test -race ./...\")`."],
    keyTakeaway: "Run `go test -race ./...` in CI to find data races before they reach production.",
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

A channel is a typed pipe between goroutines. One goroutine sends a value into the pipe. Another goroutine receives that value from the pipe. The type says which values the channel can carry. For example, \`chan string\` carries strings only.

You create a channel with \`make(chan T)\`. You send a value with \`ch <- v\`. You receive a value with \`<-ch\`.

Channels let goroutines hand values to each other safely. You do not need to write your own lock for this. The send and the receive meet at the channel.`,
    exercise: `Write this program:

1. Create a string channel with \`ch := make(chan string)\`.
2. Start a goroutine that sends \`"ready"\` into \`ch\`.
3. Receive from \`ch\` in \`main\` and print the value.

The program prints \`ready\`.`,
    hints: ["Create the channel with `ch := make(chan string)`.", "Send from the goroutine with `ch <- \"ready\"`.", "Receive and print with `fmt.Println(<-ch)`."],
    keyTakeaway: "A channel is a typed pipe. Goroutines use it to send and receive values safely, with no lock of your own.",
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

A buffered channel has space inside it for values. You make one with \`make(chan T, capacity)\`. The capacity is the number of values the channel can hold.

A send on a buffered channel does not wait if the channel still has free space. A send waits only when the channel is full. A receive does not wait if the channel holds a value. A receive waits only when the channel is empty.

A buffered channel is useful when the sender sends in bursts. The sender can put values into the buffer and continue. The receiver takes the values later, up to the buffer size.`,
    exercise: `Write this program:

1. Create a buffered channel with capacity 2: \`ch := make(chan string, 2)\`.
2. Send \`"a"\` and then \`"b"\` into the channel. You do not need a goroutine for this, because the buffer holds both values.
3. Receive both values and print them.

The program prints \`a b\`.`,
    hints: ["Create the channel with `ch := make(chan string, 2)`.", "Send `\"a\"` and then `\"b\"`. Both fit in the buffer.", "Receive and print both values with `fmt.Println(<-ch, <-ch)`."],
    keyTakeaway: "A buffered channel holds up to `cap(ch)` values. Sends wait only when the buffer is full, and receives wait only when it is empty.",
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

An unbuffered channel has no space inside it. You make one with \`make(chan T)\`. Its capacity is 0.

A send on an unbuffered channel waits. It waits until another goroutine receives the value. A receive on an unbuffered channel also waits. It waits until another goroutine sends a value.

This wait is exact. The send finishes at the moment the receive takes the value, and the receive finishes at the moment the send gives the value. You can use this to know that a goroutine has reached a certain point in its work.`,
    exercise: `Write this program:

1. Create an unbuffered bool channel with \`ack := make(chan bool)\`.
2. Start a goroutine. In the goroutine, send \`true\` into \`ack\`.
3. In \`main\`, receive from \`ack\`. This line waits until the goroutine sends.
4. After the receive, print \`synced\`.

The program prints \`synced\`.`,
    hints: ["Create the channel with `ack := make(chan bool)`.", "In the goroutine, send with `ack <- true`.", "In `main`, receive with `<-ack`, then print `synced`."],
    keyTakeaway: "An unbuffered channel has capacity 0. A send and a receive meet at the channel and finish together.",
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

You send a value with \`ch <- v\`.

You receive a value with \`v := <-ch\`. This gives you the value only.

You can also receive with two values: \`v, ok := <-ch\`. The first value is the value from the channel. The second value, \`ok\`, tells you if the value is a real sent value.

\`ok\` is \`false\` when the channel is closed and empty. A closed channel has no more values. After a closed channel is empty, every receive gives the zero value for the type and \`ok\` set to \`false\`. For an \`int\` channel, the zero value is \`0\`.

Receiving from a closed, empty channel does not wait. The receive finishes at once.`,
    exercise: `Write this program:

1. Create an int channel with \`ch := make(chan int)\`.
2. Close the channel with \`close(ch)\`.
3. Receive with \`v, ok := <-ch\`.
4. Print \`v\` and \`ok\` in this form: \`v=0 ok=false\`.

The program prints \`v=0 ok=false\`.`,
    hints: ["Create and close the channel: `ch := make(chan int)`, then `close(ch)`.", "Receive with two values: `v, ok := <-ch`.", "Print with `fmt.Printf(\"v=%d ok=%v\\n\", v, ok)`."],
    keyTakeaway: "Receive with `v, ok := <-ch` to also learn if the channel is closed and empty. Then `ok` is `false` and `v` is the zero value.",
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

\`close(ch)\` closes a channel. Closing a channel means: no more values will be sent on this channel.

Only the sender should close a channel. Never close a channel from the receiver side.

Two mistakes cause a panic. A panic is a runtime error that stops the program. The first mistake is sending a value on a closed channel. The second mistake is closing a channel that is already closed.

Receiving from a closed channel is safe. After the channel is empty, receives give the zero value and \`ok\` set to \`false\`.`,
    exercise: `Write this program:

1. Create a buffered int channel with capacity 2: \`ch := make(chan int, 2)\`.
2. Send \`1\` and \`2\` into the channel.
3. Close the channel with \`close(ch)\`.
4. Receive values in a \`for range ch\` loop and count them in a variable called \`n\`.
5. Print the count as \`2 items\`.

The program prints \`2 items\`.`,
    hints: ["Send `1` and `2`, then close the channel with `close(ch)`.", "Count the values with `for range ch { n++ }`.", "Print the count with `fmt.Printf(\"%d items\\n\", n)`."],
    keyTakeaway: "Only the sender closes a channel. Closing means no more values will be sent. Sending on a closed channel, or closing it twice, causes a panic.",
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

\`for v := range ch\` receives values from a channel in a loop.

The loop takes one value from the channel on each step. The loop ends when the channel is closed and empty. You do not need to check \`ok\` yourself in this loop.

The sender must close the channel. If the sender never closes the channel, the loop never ends.`,
    exercise: `Write this program:

1. Create an int channel with \`ch := make(chan int)\`.
2. Start a goroutine. In the goroutine, send \`1\`, \`2\`, and \`3\` into the channel. Then close the channel.
3. In \`main\`, add every value from the channel in a \`for v := range ch\` loop.
4. Print the sum.

The program prints \`6\`.`,
    hints: ["In the goroutine, send `1`, `2`, `3`, then call `close(ch)`. Use `defer close(ch)` so the channel closes when the goroutine ends.", "Add each value in the loop: `for v := range ch { sum += v }`.", "Print the sum with `fmt.Println(sum)`. It prints `6`."],
    keyTakeaway: "`for v := range ch` receives values until the channel is closed and empty. The sender must close the channel, or the loop never ends.",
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

A \`select\` statement waits on more than one channel operation at the same time.

Each case in the \`select\` is one channel operation. A case can send or receive. The \`select\` waits until one of the cases can complete. It then runs that case. If more than one case can complete at the same time, Go picks one of them at random.

You can add a \`default\` case. The \`default\` case runs when no other case is ready. With \`default\`, the \`select\` does not wait. It checks the channels once and continues.

A \`select\` with \`default\` is a non-blocking check. A \`select\` without \`default\` waits.`,
    exercise: `Write this program:

1. Create a buffered string channel with capacity 1: \`ch := make(chan string, 1)\`.
2. Send \`"fast"\` into the channel.
3. Use a \`select\` statement. In the receive case, print the value as \`got: fast\`. In the \`default\` case, print \`empty\`.

The program prints \`got: fast\`.`,
    hints: ["Create the channel with `ch := make(chan string, 1)` and send `\"fast\"` into it.", "Use `select { case msg := <-ch: fmt.Println(\"got:\", msg); default: fmt.Println(\"empty\") }`.", "The receive case runs, so the program prints `got: fast`."],
    keyTakeaway: "`select` waits on several channel operations at once and runs the first one that is ready. A `default` case makes the check non-blocking.",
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

A channel type can limit what code may do with the channel.

\`chan<- T\` is a send-only channel. Code with this type can send values. Code with this type cannot receive values.

\`<-chan T\` is a receive-only channel. Code with this type can receive values. Code with this type cannot send values.

You write these types mostly in function parameters. A function that sends values takes \`chan<- T\`. A function that receives values takes \`<-chan T\`.

The compiler checks the direction. If code tries to send on a receive-only channel, the build fails. A normal channel, \`chan T\`, can be passed to both kinds of functions.`,
    exercise: `Write this program:

1. Write a function \`produce(out chan<- int)\`. In the function, send \`7\` into \`out\`.
2. Write a function \`consume(in <-chan int)\`. In the function, receive a value from \`in\` and print it after \`received:\`.
3. In \`main\`, create a channel with capacity 1. Call \`produce\` with the channel, then call \`consume\` with the channel.

The program prints \`received: 7\`.`,
    hints: ["`out chan<- int` allows sends only. Write `out <- 7`.", "`in <-chan int` allows receives only. Write `<-in`.", "In `main`, pass the same channel to both: `ch := make(chan int, 1)`, then `produce(ch)` and `consume(ch)`."],
    keyTakeaway: "`chan<- T` is send-only and `<-chan T` is receive-only. Go checks the direction at build time.",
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

You can use a channel to tell many goroutines the same signal at the same time.

Make a channel of \`struct{}\`. The \`struct{}\` type is an empty struct. It holds no data. A send on this channel carries no value. It only carries the signal itself.

Goroutines wait by receiving from the channel. When you close the channel, every receive from it finishes. All waiting goroutines continue at that moment.

This works for any number of goroutines. One \`close\` sends the signal to all of them.`,
    exercise: `Write this program:

1. Create a channel with \`start := make(chan struct{})\`.
2. Start 2 goroutines. In each goroutine, wait by receiving from \`start\`. Use a \`sync.WaitGroup\` to know when both goroutines are done.
3. In \`main\`, close \`start\` with \`close(start)\`. This sends the signal to both goroutines.
4. Wait for the goroutines with \`wg.Wait()\`, then print \`broadcast complete\`.

The program prints \`broadcast complete\`.`,
    hints: ["In each goroutine, wait with `<-start`.", "In `main`, send the signal by closing the channel: `close(start)`.", "Wait for both goroutines with `wg.Wait()`, then print `broadcast complete`."],
    keyTakeaway: "Close a `chan struct{}` to send one signal to many waiting goroutines at the same time.",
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

A deadlock is a stop with no way forward. Every goroutine is waiting. No goroutine can continue.

This happens often with an unbuffered channel. A send on an unbuffered channel waits for a receive. A receive on an unbuffered channel waits for a send. If no goroutine is left to do the other half, all goroutines wait for ever.

Go detects one case of this. If every goroutine is asleep and waiting, Go stops the program. It prints \`fatal error: all goroutines are asleep - deadlock!\`.

One common cause: one goroutine sends on an unbuffered channel and then receives from the same channel. The send waits for a receive. But the only goroutine that can receive is this one, and it is stuck on the send.`,
    exercise: `Write this program without a deadlock:

1. Create an unbuffered int channel with \`ch := make(chan int)\`.
2. Send \`1\` into the channel from a new goroutine. Run the send with \`go func() { ch <- 1 }()\`.
3. In \`main\`, receive the value and print it after \`no deadlock:\`.

The program prints \`no deadlock: 1\`.`,
    hints: ["Do not send and then receive in the same goroutine. The send waits for a receive that never comes.", "Send from a new goroutine: `go func() { ch <- 1 }()`.", "Receive in `main` and print with `fmt.Println(\"no deadlock:\", <-ch)`."],
    keyTakeaway: "A deadlock means every goroutine waits and none can run. Do not send and receive on an unbuffered channel in the same goroutine.",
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

A worker pool is a fixed number of worker goroutines that do jobs from one shared channel.

You start \`N\` workers. Each worker loops over the \`jobs\` channel. Each worker takes a job, does the work, and sends the result to the \`results\` channel. When \`jobs\` is closed and empty, the workers end.`,
    exercise: `Write this program:

1. Create a \`jobs\` channel and a \`results\` channel. Each one holds 3 int values.
2. Start 2 worker goroutines. Each worker reads jobs from \`jobs\`, doubles each job with \`j * 2\`, and sends the result to \`results\`.
3. Send the jobs \`1\`, \`2\`, and \`3\` into \`jobs\`. Then close \`jobs\` with \`close(jobs)\`.
4. Receive 3 results. Add them to get the sum.
5. Print the sum after \`sum:\`.

The program prints \`sum: 12\`.`,
    hints: ["Send the jobs `1`, `2`, `3` into `jobs`, then close it with `close(jobs)`.", "Start 2 workers. Each one ranges over `jobs` and sends `j * 2` to `results`.", "Receive 3 results, add them, and print with `fmt.Println(\"sum:\", sum)`."],
    keyTakeaway: "A worker pool caps the number of goroutines doing work. Many jobs go into one channel, and only `N` workers take them.",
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

Fan-in takes values from many input channels and sends them all into one output channel.

For each input channel, start one goroutine. The goroutine receives values from its input channel. It sends each value into the one output channel.

Use a \`sync.WaitGroup\` to count the forwarding goroutines. A \`WaitGroup\` is a counter. When all forwarding goroutines are done, close the output channel. The receiver then knows that no more values will come.`,
    exercise: `Write this program:

1. Write a function \`merge\` that takes input channels and returns one output channel.
2. In \`merge\`, start one goroutine per input channel. Each goroutine sends every value from its input into the output channel.
3. When all inputs are done, close the output channel. Use \`wg.Wait()\` before the close.
4. In \`main\`, make two channels. Put \`1\` in the first and \`2\` in the second. Close both channels. Add every value from \`merge\`.
5. Print the sum.

The program prints \`3\`.`,
    hints: ["Start one forwarding goroutine per input channel. Each one sends its values to `out`.", "In a separate goroutine, call `wg.Wait()` and then `close(out)`.", "Add the values with `for v := range merge(c1, c2) { sum += v }`, then print `sum`."],
    keyTakeaway: "Fan-in merges many input channels into one output channel. One goroutine forwards each input, and the output closes when all inputs are done.",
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

Fan-out takes values from one input channel and gives the work to many workers.

You start several worker goroutines. All workers read from the same input channel. Each value from the input goes to one worker. That worker does the work and sends the result on.

Fan-out spreads one stream of work over several goroutines. The workers run at the same time. This helps when the work is slow, for example heavy calculation or slow input and output.`,
    exercise: `Write this program:

1. Create an \`in\` channel and an \`out\` channel. Each one holds 4 int values.
2. Send \`1\`, \`2\`, \`3\`, and \`4\` into \`in\`. Then close \`in\` with \`close(in)\`.
3. Start 2 worker goroutines. Each worker reads values from \`in\`, squares each value with \`n * n\`, and sends the result to \`out\`.
4. Receive 4 results. Add them to get the total.
5. Print the total.

The program prints \`30\`.`,
    hints: ["Send `1` to `4` into `in`, then close it with `close(in)`.", "Start 2 workers that range over `in` and send `n * n` to `out`.", "Receive 4 results, add them, and print the sum with `fmt.Println(sum)`."],
    keyTakeaway: "Fan-out gives the values from one input channel to many workers. The workers do the work at the same time.",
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

A pipeline is a chain of stages linked by channels.

Each stage reads values from the channel before it. The stage changes each value in some way. The stage sends the changed value to the channel after it.

A stage is often a function. The function takes a receive-only channel for its input. The function returns a receive-only channel for its output. Each stage runs in its own goroutine, so the stages work at the same time.

\`Backpressure\` is the effect when a later stage is slow. The earlier stage waits on its send. Values do not overflow, because a send waits until the next stage receives.`,
    exercise: `Write this program:

1. Write a function \`gen\`. It sends each number it gets into a new channel, then closes the channel. It returns the channel.
2. Write a function \`double\`. It reads values from its input channel, sends each value times 2 to a new channel, then closes the new channel. It returns the new channel.
3. In \`main\`, pass \`gen(2, 3)\` into \`double\`. Print each value from the result, with a space after it.

The program prints \`4 6\`.`,
    hints: ["`gen` sends each number to its channel and closes the channel with `defer close(out)`.", "`double` ranges over `in`, sends `v * 2` to its output channel, and closes that channel with `defer close(out)`.", "In `main`, range over the final channel: `for v := range double(gen(2, 3))`."],
    keyTakeaway: "A pipeline chains stages with channels. Each stage reads, changes the value, and sends it on. Stages run at the same time.",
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

The \`context\` package carries three things through your code: a stop signal, a deadline, and values for one request.

A stop signal tells goroutines to stop work. A deadline is a time by which work must finish. A request value is data that belongs to one request only, such as a request ID.

A \`context.Context\` value holds these things. Functions pass the context to other functions and to goroutines. Each function can check the context and stop if it is cancelled.

Rule: pass \`ctx\` as the first parameter of a function. Do not store a context inside a struct.`,
    exercise: `Write this program:

1. Make a key type for the context: \`type ctxKey string\`.
2. Make a key constant with the type \`ctxKey\`.
3. Put the value \`"req-1"\` into a context with \`context.WithValue\`. Start from \`context.Background()\`.
4. Read the value back with \`ctx.Value(key)\` and print it.

The program prints \`req-1\`.`,
    hints: ["Make the key type first: `type ctxKey string`. A custom type stops key collisions with other packages.", "Create the context with `ctx := context.WithValue(context.Background(), reqIDKey, \"req-1\")`.", "Read and print the value with `fmt.Println(ctx.Value(reqIDKey))`."],
    keyTakeaway: "Pass `ctx context.Context` as the first parameter of a function. Never store a context inside a struct.",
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

\`context.WithCancel(parent)\` makes a new context from a parent context. It returns two values: the new context, and a \`cancel\` function.

Call \`cancel()\` to stop the new context. When you call \`cancel()\`, the channel from \`ctx.Done()\` closes. Goroutines that wait on \`ctx.Done()\` then continue. Each such goroutine knows the work is cancelled and can stop cleanly.

After cancellation, \`ctx.Err()\` returns \`context.Canceled\`.

Rule: when you make a cancellable context, call \`defer cancel()\` in the same function. This frees the context even if you forget to cancel it later.`,
    exercise: `Write this program:

1. Make a cancellable context with \`ctx, cancel := context.WithCancel(context.Background())\`.
2. Call \`cancel()\`.
3. Receive from \`ctx.Done()\`. This line finishes at once, because the context is already cancelled.
4. Print \`ctx.Err()\`.

The program prints \`context canceled\`.`,
    hints: ["Create the context with `ctx, cancel := context.WithCancel(context.Background())`.", "Cancel it with `cancel()`.", "Read `<-ctx.Done()`, then print `ctx.Err()` with `fmt.Println(ctx.Err())`."],
    keyTakeaway: "Call `defer cancel()` for every context you create with `WithCancel`. This stops timer and goroutine leaks.",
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

\`context.WithTimeout(parent, duration)\` makes a context that cancels itself after a duration.

When the duration ends, the channel from \`ctx.Done()\` closes. After that, \`ctx.Err()\` returns \`context.DeadlineExceeded\`.

Use a timeout for calls that can wait too long. Two examples are HTTP calls and database calls. The timeout stops the call from waiting for ever.

Still call \`defer cancel()\`. This frees the context at once when your function ends.`,
    exercise: `Write this program:

1. Import \`time\`.
2. Make a context with a timeout of 10 milliseconds: \`ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)\`. Add \`defer cancel()\`.
3. Wait on \`<-ctx.Done()\`. This line waits about 10 milliseconds, until the timeout ends.
4. Print \`ctx.Err()\`.

The program prints \`context deadline exceeded\`.`,
    hints: ["Import `\"time\"` for `time.Millisecond`.", "Create the context with `ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)`, then add `defer cancel()`.", "Wait with `<-ctx.Done()`, then print `ctx.Err()` with `fmt.Println(ctx.Err())`."],
    keyTakeaway: "Give network calls a `context.WithTimeout`. The call cancels itself when the time runs out.",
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

\`context.WithDeadline(parent, time.Time)\` makes a context that cancels at one exact time. The time is a wall-clock time, for example \`time.Now().Add(20 * time.Millisecond)\`.

\`ctx.Deadline()\` returns that time and a bool. The bool is \`true\` if the context has a deadline. The bool is \`false\` if the context has no deadline.

Other code can call \`ctx.Deadline()\` to see how much time is left. Database drivers and RPC clients can use this time to limit their own work.`,
    exercise: `Write this program:

1. Make a context with a deadline 20 milliseconds in the future with \`context.WithDeadline\`. Add \`defer cancel()\`.
2. Call \`ctx.Deadline()\`. Keep the bool in a variable called \`ok\`. Ignore the time value.
3. Print \`ok\` after \`hasDeadline=\`.

The program prints \`hasDeadline=true\`.`,
    hints: ["Create the context with `context.WithDeadline(context.Background(), time.Now().Add(20*time.Millisecond))`.", "Check the deadline with `_, ok := ctx.Deadline()`.", "Print with `fmt.Printf(\"hasDeadline=%v\\n\", ok)`."],
    keyTakeaway: "`ctx.Deadline()` returns the deadline time and a bool. Other code can use it to see how much time is left.",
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

An atomic operation is one step that other goroutines cannot interrupt. The CPU does the whole step at once.

The \`sync/atomic\` package gives you atomic types and functions. Examples are \`atomic.Int64\`, \`atomic.Bool\`, \`Add\`, \`Load\`, and \`Store\`.

- \`Add\` adds a number to the value.
- \`Load\` reads the value.
- \`Store\` writes the value.

Atomic operations need no lock. For simple counters and flags, they are much faster than a lock. A \`sync.Mutex\` is a lock that only one goroutine can hold at a time.`,
    exercise: `Write this program:

1. Import \`sync/atomic\`.
2. Declare a counter with \`var counter atomic.Int64\`.
3. Start 50 goroutines. In each goroutine, call \`counter.Add(1)\`. Use a \`sync.WaitGroup\` to wait for all goroutines.
4. After all goroutines finish, print \`counter.Load()\`.

The program prints \`50\`.`,
    hints: ["Import `\"sync/atomic\"` next to `\"sync\"` and `\"fmt\"`.", "Declare the counter with `var counter atomic.Int64`.", "Each goroutine calls `counter.Add(1)`. After `wg.Wait()`, print `counter.Load()`."],
    keyTakeaway: "Use `atomic.Int64` and `atomic.Bool` for simple counters and flags. They need no lock.",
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

The \`sync\` package holds tools for goroutines that share data.

- \`Mutex\`: a lock. One goroutine holds it at a time. Other goroutines wait.
- \`RWMutex\`: a lock with two modes. Many goroutines can read at once. One goroutine can write alone.
- \`WaitGroup\`: a counter. \`Wait\` blocks until the counter reaches zero.
- \`Once\`: runs a function one time only. See the next lesson.
- \`Cond\`: a wait-and-wake tool. See lesson 13-32.
- \`Map\`: a map that many goroutines can use safely. See lesson 13-33.
- \`Pool\`: holds reusable objects. Code takes an object from the pool and puts it back later.

Use channels to move data flow and to hand ownership from one goroutine to another. Use \`sync\` tools to guard shared data inside one place.`,
    exercise: `Write this program:

1. Make a \`sync.Mutex\`, a \`sync.WaitGroup\`, and an empty \`[]string\` list.
2. For each string in \`[]string{"a", "b", "c"}\`, start a goroutine. Call \`wg.Add(1)\` before each goroutine.
3. In the goroutine, lock the mutex, append the string to the list, and unlock the mutex.
4. After the loop, call \`wg.Wait()\`. Then print the length of the list after \`count:\`.

The program prints \`count: 3\`.`,
    hints: ["Guard the append with the lock: `mu.Lock()`, then `list = append(list, v)`, then `mu.Unlock()`.", "Each goroutine calls `defer wg.Done()`. In `main`, wait with `wg.Wait()`.", "Print the length with `fmt.Println(\"count:\", len(list))`."],
    keyTakeaway: "Use channels to move data between goroutines. Use `sync` tools, such as a mutex, to guard shared data.",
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

\`sync.Once\` runs a function at most one time.

Call \`once.Do(f)\` to run \`f\`. The first call runs \`f\`. Every later call does nothing. This is true even if many goroutines call \`Do\` at the same time.

Use \`sync.Once\` for one-time setup work. Examples are loading a config file, or opening a shared database client. A lazy singleton is a value that code creates on first use and then shares. Code must create it one time only, even under concurrent use. \`sync.Once\` gives you that guarantee.`,
    exercise: `Write this program:

1. Declare \`var once sync.Once\` and a counter \`runs\` that starts at 0.
2. Start 5 goroutines. In each goroutine, call \`once.Do\` with a function that does \`runs++\`. Use a \`sync.WaitGroup\` to wait for all goroutines.
3. After all goroutines finish, print \`runs\` as \`runs=1\`.

The program prints \`runs=1\`.`,
    hints: ["Declare the once value with `var once sync.Once`.", "Increment the counter inside the once function: `once.Do(func() { runs++ })`.", "After `wg.Wait()`, print with `fmt.Printf(\"runs=%d\\n\", runs)`."],
    keyTakeaway: "`once.Do(f)` runs `f` at most one time, even if many goroutines call it at the same time.",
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

A \`sync.Cond\` is a wait-and-wake tool for goroutines.

A goroutine calls \`cond.Wait()\` to sleep. \`Wait\` unlocks the lock, sleeps, and locks the lock again when it wakes. Another goroutine calls \`cond.Signal()\` to wake one sleeping goroutine. \`cond.Broadcast()\` wakes all sleeping goroutines.

Always check the condition in a loop around \`Wait\`:

\`for !ready { cond.Wait() }\`

\`Wait\` can wake up for no reason. This is called a spurious wakeup. The loop checks the condition again after each wakeup, so a spurious wakeup does no harm.`,
    exercise: `Write this program:

1. Create the condition with \`cond := sync.NewCond(&sync.Mutex{})\`. Make a bool \`ready\` that starts as \`false\`.
2. Start a goroutine. In the goroutine, lock \`cond.L\`. Loop with \`for !ready { cond.Wait() }\`. Unlock \`cond.L\`, then close a \`done\` channel.
3. In \`main\`, lock \`cond.L\`. Set \`ready = true\`. Call \`cond.Signal()\`. Unlock \`cond.L\`.
4. Receive from \`done\`, then print \`woken up\`.

The program prints \`woken up\`.`,
    hints: ["Create the condition with `cond := sync.NewCond(&sync.Mutex{})`.", "In the waiting goroutine: `cond.L.Lock()`, then `for !ready { cond.Wait() }`, then `cond.L.Unlock()`.", "In `main`: set `ready = true` under the lock, call `cond.Signal()`, then unlock."],
    keyTakeaway: "Always put `cond.Wait()` inside a `for` loop that checks the condition. `Wait` can wake up for no reason.",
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

\`sync.Map\` is a map that many goroutines can use at the same time. You do not lock it yourself.

\`sync.Map\` works best for two cases:

1. Each key is written one time, then read many times. A cache is an example.
2. Different goroutines use different keys. Goroutine A uses key 1. Goroutine B uses key 2. They never touch the same key.

For other cases, a normal map with a \`sync.RWMutex\` is usually faster. A normal map also checks key and value types at build time. \`sync.Map\` takes keys and values as \`any\`, so it cannot check the types.`,
    exercise: `Write this program:

1. Declare a map with \`var m sync.Map\`.
2. Store a value with \`m.Store("role", "admin")\`.
3. Load the value back with \`v, ok := m.Load("role")\`.
4. Print \`v\` and \`ok\`.

The program prints \`admin true\`.`,
    hints: ["Declare the map with `var m sync.Map`.", "Store the value with `m.Store(\"role\", \"admin\")`.", "Load and print with `v, ok := m.Load(\"role\")`, then `fmt.Println(v, ok)`."],
    keyTakeaway: "Use `sync.Map` for caches where keys are written once and read many times. Use a normal map with a mutex for other cases.",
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

A semaphore limits how many goroutines do a piece of work at the same time.

In Go, a buffered \`chan struct{}\` works as a semaphore. Make the channel with capacity \`N\`. \`N\` is the limit.

To start the work, send a value into the channel: \`sem <- struct{}{}\`. This is called acquiring the semaphore. If the channel is full, the send waits. The goroutine cannot start until a place is free.

To end the work, receive a value from the channel. Receiving frees one place, so one waiting goroutine can start.

The empty struct value holds no data. The channel sends only the signal to take or free a place.`,
    exercise: `Write this program:

1. Make a semaphore with \`sem := make(chan struct{}, 2)\`. At most 2 goroutines can do the work at the same time.
2. Start 5 goroutines. In each goroutine, acquire the semaphore with \`sem <- struct{}{}\` before the work. Release it when the work ends, with \`defer func() { <-sem }()\`. Use a \`sync.WaitGroup\` to wait for all goroutines.
3. After all goroutines finish, print \`bounded 5 tasks\`.

The program prints \`bounded 5 tasks\`.`,
    hints: ["Acquire a place before the work with `sem <- struct{}{}`.", "Release the place when the work ends with `defer func() { <-sem }()`.", "Wait for all goroutines with `wg.Wait()`, then print `bounded 5 tasks`."],
    keyTakeaway: "A buffered `chan struct{}` is a semaphore. Sending takes a place. Receiving frees a place. The capacity sets the limit.",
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
