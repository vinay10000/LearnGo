import type { Lesson } from "@/types/curriculum";

export const MODULE_14_LESSONS: Lesson[] = [
  {
    id: "14-01",
    moduleId: "14-memory-management-and-gc",
    title: "Stack and Heap",
    slug: "stack-and-heap",
    explanationMarkdown: `# Stack and Heap

Every time your Go service handles a request, it creates variables: structs, slices, numbers, and strings. Where Go puts those variables decides whether your program cleans them up for free or pays the garbage collector to track them later.

Go splits memory into two regions for your values:

| Region | Who cleans it up | Cost to allocate | Typical lifetime |
| :--- | :--- | :--- | :--- |
| Stack | The function return | Almost zero | Lives only inside one call |
| Heap | The garbage collector | Higher, needs tracking | Shared or outlives the call |

\`\`\`go
func add(a, b int) int {
	sum := a + b // stays on the stack
	return sum
}
\`\`\`

## Why stack memory is practically free

Each goroutine starts with its own tiny 2 KB contiguous stack. As functions call other functions, Go pushes frames onto that stack by moving a single pointer. When a function returns, Go moves the pointer back. There is no scanning, no tracking, and no garbage collector work.

If a goroutine needs more space, Go allocates a larger stack, copies the frames over, and keeps running. You never have to tune stack sizes by hand like you might in C or Java.

## When values move to the heap

A value cannot stay on the stack if anything outside the function still needs it after the function returns. Returning a pointer to a local variable, sending a value over a channel, or storing it in a global map forces Go to place that value on the heap.

Heap memory is shared across goroutines and stays alive as long as at least one pointer reaches it. Because the runtime cannot free heap memory on a simple function return, the garbage collector must scan and reclaim it later.

> **Why it matters:** Allocating a few bytes on the stack costs a CPU instruction. Allocating millions of small objects on the heap every second keeps the garbage collector busy and drives up tail latency.

## Knowing the size of what you allocate

In Go, \`unsafe.Sizeof\` reports how many bytes a value takes in memory, not including any data behind a pointer or slice header. On a 64-bit machine, an \`int\` is 8 bytes, and a pointer is also 8 bytes.

\`\`\`go
var n int = 42
fmt.Println(unsafe.Sizeof(n)) // 8 on 64-bit systems
\`\`\`

Keep values on the stack whenever you can, and save heap allocations for data that truly needs to outlive the function call.`,
    exercise: `You are auditing a hot loop in a telemetry worker and want to confirm the in-memory size of a basic \`int\` on your runtime.

1. Import \`fmt\` and \`unsafe\`.
2. Declare an integer variable \`x := 42\`.
3. Print \`int bytes:\` followed by \`unsafe.Sizeof(x)\`.

\`\`\`
Expected output:
int bytes: 8
\`\`\``,
    hints: [
      "The `unsafe` standard library package exposes `Sizeof` to inspect a type's byte size.",
      "Pass your `int` variable directly to `unsafe.Sizeof(x)` inside `fmt.Println`.",
      "Use `fmt.Println(\"int bytes:\", unsafe.Sizeof(x))` to print `int bytes: 8` on 64-bit platforms.",
    ],
    keyTakeaway:
      "Stack values vanish for free when a function returns, while heap values stay until the garbage collector reclaims them.",
    starterCode: `package main

import (
	"fmt"
	"unsafe"
)

func main() {
	x := 42
	fmt.Println("int bytes:", unsafe.Sizeof(x))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"unsafe"
)

func main() {
	x := 42
	fmt.Println("int bytes:", unsafe.Sizeof(x))
}
`,
    tests: [{ id: "t1", description: "Prints int bytes: 8", type: "stdout_contains", expected: "int bytes:" }],
  },
  {
    id: "14-02",
    moduleId: "14-memory-management-and-gc",
    title: "Escape Analysis",
    slug: "escape-analysis",
    explanationMarkdown: `# Escape Analysis

In C, returning a pointer to a local variable is a bug because the stack frame disappears on return. In Go, that code is completely safe because the compiler moves the variable to the heap for you. That compile-time decision is called escape analysis.

You can ask the Go compiler to print every escape decision it makes:

\`\`\`bash
go build -gcflags="-m" .
\`\`\`

| Compiler message | Meaning |
| :--- | :--- |
| \`moved to heap: p\` | Variable \`p\` escapes to the heap |
| \`p does not escape\` | Variable \`p\` stays on the stack |
| \`... argument does not escape\` | Passing to a function did not force a heap copy |

## How the compiler decides

The compiler traces every pointer and reference in your function. If it can prove a value never outlives the function call, it keeps that value on the stack. If the value might be reached after the function returns, the compiler allocates it on the heap instead.

\`\`\`go
type Pair struct{ A, B int }

func sumStack(a, b int) int {
	p := Pair{A: a, B: b} // stays on the stack
	return p.A + p.B
}
\`\`\`

Here, \`p\` never leaves \`sumStack\`. Only an \`int\` copy of the sum is returned, so \`p\` stays on the stack.

## Why small changes trigger an escape

Even a tiny change can flip a stack variable to the heap. Returning \`&p\` forces \`p\` to escape. Passing \`p\` to an interface like \`any\` or \`fmt.Println(p)\` often forces an escape too, because the compiler may not know what the interface receiver will store.

> **Gotcha:** Calling \`fmt.Println(x)\` in a benchmark can cause \`x\` to escape to the heap, skewing your allocation numbers. Keep debug prints out of hot paths you are measuring.

## Inspecting escapes before optimizing

Guessing which variables escape wastes time because the compiler's rules evolve across Go releases. Instead of rewriting code by intuition, run \`go build -gcflags="-m" .\` on the package that matters and read the output. You can pass \`-m -m\` for even more detail on why a variable escaped.

Check the compiler's escape report before you refactor a hot function, and keep values local when you want zero heap pressure.`,
    exercise: `You are tuning a metrics aggregator that adds pairs of counters millions of times per minute and want to keep the \`Pair\` struct on the stack.

1. Define \`type Pair struct{ A, B int }\`.
2. Write \`sumStack(a, b int) int\` that builds a local \`Pair\` and returns \`p.A + p.B\` by value instead of returning a pointer.
3. Call \`sumStack(10, 20)\` in \`main\` and print \`sum=30\`.

\`\`\`
Expected output:
sum=30
\`\`\``,
    hints: [
      "Returning a plain `int` instead of `*Pair` lets the compiler keep the struct on the stack.",
      "Construct `p := Pair{A: a, B: b}` inside `sumStack` and return `p.A + p.B`.",
      "In `main`, call `fmt.Printf(\"sum=%d\\n\", sumStack(10, 20))`.",
    ],
    keyTakeaway:
      "Run `go build -gcflags=\"-m\"` to see which variables escape to the heap instead of guessing.",
    starterCode: `package main

import "fmt"

type Pair struct{ A, B int }

func sumStack(a, b int) int {
	p := Pair{A: a, B: b}
	return p.A + p.B
}

func main() {
	fmt.Printf("sum=%d\\n", sumStack(10, 20))
}
`,
    solutionCode: `package main

import "fmt"

type Pair struct{ A, B int }

func sumStack(a, b int) int {
	p := Pair{A: a, B: b}
	return p.A + p.B
}

func main() {
	fmt.Printf("sum=%d\\n", sumStack(10, 20))
}
`,
    tests: [{ id: "t1", description: "Prints sum=30", type: "stdout_exact", expected: "sum=30" }],
  },
  {
    id: "14-03",
    moduleId: "14-memory-management-and-gc",
    title: "Garbage Collection",
    slug: "garbage-collection",
    explanationMarkdown: `# Garbage Collection

Long-running services allocate and discard memory constantly. If unused heap objects stayed around, your server would run out of RAM and crash. Go's garbage collector (GC) finds unreachable objects and frees their memory automatically while your program keeps running.

You can inspect how many GC cycles have run and how much memory is live using \`runtime.MemStats\`:

\`\`\`go
var m runtime.MemStats
runtime.ReadMemStats(&m)
fmt.Println("NumGC:", m.NumGC)
\`\`\`

| Field | What it tells you |
| :--- | :--- |
| \`m.NumGC\` | Total completed GC cycles |
| \`m.HeapAlloc\` | Bytes currently allocated on the heap |
| \`m.PauseTotalNs\` | Cumulative stop-the-world pause time in nanoseconds |

## How tri-color mark and sweep works

Go uses a concurrent, non-generational, tri-color mark-and-sweep collector. You can picture every heap object as having one of three colors during a cycle:

- **White:** Not visited yet. Any object still white at the end is garbage and gets swept.
- **Grey:** Reachable, but its own pointers have not been scanned yet.
- **Black:** Reachable, and all of its pointers have been scanned.

The collector starts from roots like global variables and goroutine stacks, marks them grey, and walks the object graph until no grey objects remain.

## Why Go favors low pause times

Traditional collectors often stop the entire application for tens of milliseconds while they clean up. Go's collector is built for network services where a 50 ms freeze breaks latency SLAs. Most marking work runs concurrently alongside your goroutines, keeping stop-the-world pauses typically under half a millisecond.

> **Why it matters:** Even with tiny pauses, the GC still uses CPU cores to scan live objects. Fewer heap allocations mean less CPU spent collecting and more CPU left for your actual workload.

## Reading GC stats safely

Calling \`runtime.ReadMemStats\` briefly pauses the world to gather a consistent snapshot across all goroutines. That is fine in a health check or a periodic metrics reporter every few seconds, but never call it inside a tight request handler.

Watch \`NumGC\` and \`HeapAlloc\` in your metrics to spot rising GC pressure before it turns into a latency spike.`,
    exercise: `You are building a lightweight health endpoint that reports how many garbage collection cycles have completed since startup.

1. Import \`fmt\` and \`runtime\`.
2. Declare \`var m runtime.MemStats\` and populate it with \`runtime.ReadMemStats(&m)\`.
3. Print \`NumGC:\` followed by \`m.NumGC\`.

\`\`\`
Expected output:
NumGC: 0
\`\`\``,
    hints: [
      "The `runtime` package provides `MemStats` and `ReadMemStats` to inspect GC counters.",
      "Pass a pointer to your `runtime.MemStats` struct: `runtime.ReadMemStats(&m)`.",
      "Print the counter with `fmt.Println(\"NumGC:\", m.NumGC)`.",
    ],
    keyTakeaway:
      "Go's tri-color mark-and-sweep GC keeps stop-the-world pauses under a millisecond by running most work concurrently.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Println("NumGC:", m.NumGC)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Println("NumGC:", m.NumGC)
}
`,
    tests: [{ id: "t1", description: "Prints NumGC:", type: "stdout_contains", expected: "NumGC:" }],
  },
  {
    id: "14-04",
    moduleId: "14-memory-management-and-gc",
    title: "Go Garbage Collector",
    slug: "go-garbage-collector",
    explanationMarkdown: `# Go Garbage Collector

Running the garbage collector at the same time as your application creates a tricky race. What if a goroutine writes a new pointer into an already-scanned black object while the collector is still marking? Without protection, the collector could miss the new reference and free live memory.

Go solves this with a write barrier and a short, structured cycle:

| Phase | Goroutines paused? | What happens |
| :--- | :--- | :--- |
| Mark Setup | Yes (briefly) | Turns on the write barrier |
| Concurrent Marking | No | Scans object graph alongside your code |
| Mark Termination | Yes (briefly) | Flushes work and turns off the write barrier |
| Concurrent Sweeping | No | Reclaims unmarked white memory |

\`\`\`go
runtime.GC() // blocks until a full GC cycle completes
\`\`\`

## How the write barrier protects live data

During concurrent marking, the write barrier intercepts pointer writes in your goroutines. When you update a pointer field, the write barrier marks the target object grey so the collector will not overlook it. That extra check adds a small CPU cost only while a GC cycle is active.

Because of the write barrier, Go only needs two tiny stop-the-world pauses: one to turn the barrier on and scan stacks, and one to turn it off.

> **Gotcha:** Calling \`runtime.GC()\` in production code forces an immediate, synchronous collection and blocks the calling goroutine until it finishes. Doing this on every request will destroy your throughput.

## When manual GC actually makes sense

You almost never want to call \`runtime.GC()\` in a live service. The runtime pacer already schedules collections based on heap growth and CPU budgets.

Manual calls belong in two places: tests that verify memory cleanup or finalizers, and benchmarks where you want a clean heap before measuring a specific operation.

Let the runtime schedule garbage collection on its own, and reserve \`runtime.GC()\` for tests and controlled benchmarks.`,
    exercise: `You are writing a diagnostic test to confirm that a manual GC cycle runs and increments \`NumGC\`.

1. Call \`runtime.GC()\` to force a full garbage collection cycle.
2. Read the updated runtime stats into \`var m runtime.MemStats\` using \`runtime.ReadMemStats(&m)\`.
3. Print \`gc_ran=true\` when \`m.NumGC >= 1\`.

\`\`\`
Expected output:
gc_ran=true
\`\`\``,
    hints: [
      "`runtime.GC()` runs a garbage collection cycle synchronously before returning.",
      "Call `runtime.ReadMemStats(&m)` after `runtime.GC()` to read the new `NumGC` count.",
      "Use `fmt.Printf(\"gc_ran=%v\\n\", m.NumGC >= 1)` to output `gc_ran=true`.",
    ],
    keyTakeaway:
      "The write barrier lets Go mark objects concurrently with your code; leave GC scheduling to the runtime outside of tests.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	runtime.GC()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("gc_ran=%v\\n", m.NumGC >= 1)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	runtime.GC()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("gc_ran=%v\\n", m.NumGC >= 1)
}
`,
    tests: [{ id: "t1", description: "Prints gc_ran=true", type: "stdout_exact", expected: "gc_ran=true" }],
  },
  {
    id: "14-05",
    moduleId: "14-memory-management-and-gc",
    title: "Memory Allocation",
    slug: "memory-allocation-gc",
    explanationMarkdown: `# Memory Allocation

If every goroutine had to lock a global mutex to allocate 64 bytes on the heap, multi-core Go servers would crawl. Go's memory allocator, inspired by TCMalloc, avoids that bottleneck by giving each logical processor its own local cache of memory blocks.

Here is how Go organizes heap allocations by size:

| Object size | Allocator path | Lock needed? |
| :--- | :--- | :--- |
| Tiny (< 16 B, no pointers) | Packed into shared 16-byte blocks in \`mcache\` | No |
| Small (16 B to 32 KB) | Size-classed spans in per-P \`mcache\` | No (unless \`mcache\` is empty) |
| Large (> 32 KB) | Allocated directly from \`mheap\` | Yes, global heap lock |

\`\`\`go
var m1, m2 runtime.MemStats
runtime.ReadMemStats(&m1)
buf := make([]byte, 4096)
_ = buf[0]
runtime.ReadMemStats(&m2)
fmt.Printf("grew=%v\\n", m2.TotalAlloc >= m1.TotalAlloc)
\`\`\`

## How size classes prevent fragmentation

Instead of carving arbitrary byte ranges out of the heap, Go groups small objects into roughly 67 fixed size classes (such as 16, 32, 48, 64, and up to 32,768 bytes). A 20-byte struct goes into a 24-byte or 32-byte slot. That tiny bit of rounding wastes a few bytes, but it lets the allocator reuse freed slots immediately without expensive defragmentation.

Each logical processor (\`P\`) holds an \`mcache\` with one active span per size class. When your goroutine allocates a small struct, it grabs a slot from its own \`P\` without waiting on any other CPU core.

## What TotalAlloc actually measures

\`runtime.MemStats\` tracks \`TotalAlloc\`, which is the cumulative number of bytes allocated on the heap since the process started. Unlike \`HeapAlloc\`, \`TotalAlloc\` never goes down when the garbage collector frees memory.

> **Why it matters:** Watching \`TotalAlloc\` grow over time tells you your allocation rate. High allocation rates mean the GC has to run more often, even if live heap size stays small.

## Why large objects bypass the cache

Allocating a slice larger than 32 KB skips \`mcache\` and goes straight to \`mheap\`. That requires acquiring a lock and finding contiguous pages. Reusing large buffers instead of allocating them per request keeps both lock contention and GC work low.

Keep small allocations lock-free, and reuse buffers over 32 KB so you do not hit the global heap lock on hot paths.`,
    exercise: `You are verifying how \`runtime.MemStats.TotalAlloc\` responds when a worker allocates a 4 KB byte buffer.

1. Declare \`var m1, m2 runtime.MemStats\` and call \`runtime.ReadMemStats(&m1)\`.
2. Allocate \`buf := make([]byte, 4096)\` and touch \`_ = buf[0]\` so the compiler keeps the allocation.
3. Read stats again into \`m2\` and print \`grew=true\` when \`m2.TotalAlloc >= m1.TotalAlloc\`.

\`\`\`
Expected output:
grew=true
\`\`\``,
    hints: [
      "`TotalAlloc` in `runtime.MemStats` records cumulative heap bytes allocated since startup.",
      "Call `runtime.ReadMemStats(&m1)` before allocating `buf := make([]byte, 4096)` and `runtime.ReadMemStats(&m2)` after.",
      "Print the result with `fmt.Printf(\"grew=%v\\n\", m2.TotalAlloc >= m1.TotalAlloc)`.",
    ],
    keyTakeaway:
      "Go keeps small heap allocations lock-free using per-processor `mcache` size classes; reuse buffers above 32 KB.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	var m1, m2 runtime.MemStats
	runtime.ReadMemStats(&m1)
	buf := make([]byte, 4096)
	_ = buf[0]
	runtime.ReadMemStats(&m2)
	fmt.Printf("grew=%v\\n", m2.TotalAlloc >= m1.TotalAlloc)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	var m1, m2 runtime.MemStats
	runtime.ReadMemStats(&m1)
	buf := make([]byte, 4096)
	_ = buf[0]
	runtime.ReadMemStats(&m2)
	fmt.Printf("grew=%v\\n", m2.TotalAlloc >= m1.TotalAlloc)
}
`,
    tests: [{ id: "t1", description: "Prints grew=true", type: "stdout_exact", expected: "grew=true" }],
  },
  {
    id: "14-06",
    moduleId: "14-memory-management-and-gc",
    title: "Memory Leaks",
    slug: "memory-leaks",
    explanationMarkdown: `# Memory Leaks

Having a garbage collector does not make your program immune to memory leaks. The GC only frees memory that is unreachable. If your code accidentally keeps a hidden reference to data you no longer care about, that memory stays pinned in RAM until the process crashes with an out-of-memory error.

Three patterns cause most memory leaks in Go services:

| Leak source | Why it stays alive | How to fix it |
| :--- | :--- | :--- |
| Blocked goroutine | Goroutine stack and locals stay rooted | Pass \`context.Context\` and close channels |
| Sub-slice of large array | Small slice keeps full backing array alive | \`copy\` into a new right-sized slice |
| Popping pointer slices | Shrunk slice still holds pointer in unused tail | Set \`s[i] = nil\` before reslicing |

\`\`\`go
s := []*int{new(int), new(int)}
s[len(s)-1] = nil   // clear pointer so GC can collect it
s = s[:len(s)-1]
\`\`\`

## Why shrinking a slice is not enough

When you pop an element with \`s = s[:len(s)-1]\`, Go only reduces the slice's length field. The underlying array still holds the pointer at the old last index. As long as \`s\` is alive, the GC sees that pointer in the backing array and refuses to collect the object it points to.

Setting \`s[len(s)-1] = nil\` breaks that hidden reference. The same rule applies when you take a small sub-slice of a 10 MB file buffer: copy the few bytes you need into a fresh slice so the 10 MB array can be freed.

## Maps and forgotten goroutines

Maps in Go grow their bucket arrays as you add keys, but calling \`delete(m, key)\` never shrinks the bucket array back down. If a cache map spikes to a million entries once and then drops to ten, those empty buckets stay allocated. For long-lived caches that shrink, periodically rebuild the map.

> **Gotcha:** A goroutine blocked forever on an unbuffered channel send or receive leaks its entire stack and every variable it references. Always give background goroutines a \`ctx.Done()\` exit path.

Zero out pointer slots when shrinking slices, copy small sub-slices out of large buffers, and ensure every goroutine can exit.`,
    exercise: `You are maintaining an in-memory job queue backed by a slice of pointers and want to avoid pinning completed jobs in the backing array.

1. Create \`s := []*int{new(int), new(int)}\`.
2. Zero out the last element with \`s[len(s)-1] = nil\` before shrinking the slice to \`s[:len(s)-1]\`.
3. Print \`len:\` followed by \`len(s)\`.

\`\`\`
Expected output:
len: 1
\`\`\``,
    hints: [
      "Reslicing `s[:len(s)-1]` leaves the old pointer in the backing array unless you clear it first.",
      "Assign `s[len(s)-1] = nil` before you reassign `s = s[:len(s)-1]`.",
      "Print the new length with `fmt.Println(\"len:\", len(s))`.",
    ],
    keyTakeaway:
      "The GC cannot free memory you still reference: nil out popped pointer slice elements and give every goroutine an exit path.",
    starterCode: `package main

import "fmt"

func main() {
	s := []*int{new(int), new(int)}
	s[len(s)-1] = nil
	s = s[:len(s)-1]
	fmt.Println("len:", len(s))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := []*int{new(int), new(int)}
	s[len(s)-1] = nil
	s = s[:len(s)-1]
	fmt.Println("len:", len(s))
}
`,
    tests: [{ id: "t1", description: "Prints len: 1", type: "stdout_exact", expected: "len: 1" }],
  },
  {
    id: "14-07",
    moduleId: "14-memory-management-and-gc",
    title: "Pointer Escape",
    slug: "pointer-escape",
    explanationMarkdown: `# Pointer Escape

Many developers reach for pointers by default because they assume copying a struct is slow. In Go, that habit often backfires. Returning or passing a pointer can force a value onto the heap, turning a free stack operation into a heap allocation that the garbage collector must track.

Here are the most common triggers that force a pointer or value to escape:

| Trigger | Example | Result |
| :--- | :--- | :--- |
| Returning \`&local\` | \`return &v\` | \`v\` escapes to the heap |
| Interface boxing | \`var x any = v\` or \`fmt.Println(v)\` | Often forces a heap allocation |
| Closure capture | \`go func() { use(v) }()\` | \`v\` escapes if mutated or shared |
| Dynamic slice size | \`make([]byte, n)\` where \`n\` is unknown | Backing array allocated on heap |

\`\`\`go
func makeVal() int  { v := 7; return v }  // stays on stack
func makePtr() *int { v := 7; return &v } // v escapes to heap
\`\`\`

## Why returning a value can be faster than a pointer

When \`makeVal\` returns \`v\`, Go copies 8 bytes in a CPU register or on the stack. Nothing touches the heap, and nothing needs garbage collection. When \`makePtr\` returns \`&v\`, \`v\` outlives \`makePtr\`, so Go allocates \`v\` on the heap and returns an 8-byte pointer.

In both cases, 8 bytes are returned, but \`makePtr\` creates heap garbage. For small structs (a few words wide), returning by value is almost always faster than returning a pointer.

## When pointers are the right choice

You still need pointers when a method must mutate the receiver, when a struct is large enough that copying it hurts, or when you need \`nil\` to represent a missing value.

> **Rule of thumb:** Do not use pointers for performance unless a benchmark proves copying is slower. Sharing by value keeps data on the stack and avoids GC overhead.

Default to returning small structs by value, and reach for pointers only when you need shared mutation, optional \`nil\`, or a proven speedup.`,
    exercise: `You are comparing two helper functions to see how returning a value behaves identically at runtime to returning a pointer, without the heap escape.

1. Define \`makeVal() int\` returning \`v := 7\` by value.
2. Define \`makePtr() *int\` returning \`&v\` where \`v := 7\`.
3. In \`main\`, print \`makeVal()\` and \`*makePtr()\` on one line.

\`\`\`
Expected output:
7 7
\`\`\``,
    hints: [
      "Returning `&v` forces `v` to escape to the heap, while returning `v` keeps it on the stack.",
      "Dereference the pointer returned by `makePtr()` with `*makePtr()` when printing.",
      "Call `fmt.Println(makeVal(), *makePtr())` in `main` to print `7 7`.",
    ],
    keyTakeaway:
      "Returning small structs by value avoids heap escapes and is often faster than returning pointers.",
    starterCode: `package main

import "fmt"

func makeVal() int  { v := 7; return v }
func makePtr() *int { v := 7; return &v }

func main() {
	fmt.Println(makeVal(), *makePtr())
}
`,
    solutionCode: `package main

import "fmt"

func makeVal() int  { v := 7; return v }
func makePtr() *int { v := 7; return &v }

func main() {
	fmt.Println(makeVal(), *makePtr())
}
`,
    tests: [{ id: "t1", description: "Prints 7 7", type: "stdout_exact", expected: "7 7" }],
  },
  {
    id: "14-08",
    moduleId: "14-memory-management-and-gc",
    title: "Memory Profiling",
    slug: "memory-profiling",
    explanationMarkdown: `# Memory Profiling

Guessing where your Go service spends memory almost always leads you to optimize the wrong function. Go ships with \`pprof\` built into the standard library so you can measure live heap objects and total allocations in production or in benchmarks.

You have three main ways to inspect heap memory:

| Tool | Best for | Command or package |
| :--- | :--- | :--- |
| \`runtime.MemStats\` | Quick counters in code or metrics | \`runtime.ReadMemStats(&m)\` |
| \`net/http/pprof\` | Live HTTP services | \`/debug/pprof/heap\` |
| \`go test -benchmem\` | Microbenchmarks before shipping | \`go test -bench=. -benchmem\` |

\`\`\`go
var m runtime.MemStats
runtime.ReadMemStats(&m)
fmt.Printf("HeapObjects>0: %v\\n", m.HeapObjects > 0)
\`\`\`

## Inuse space vs alloc space

When you open a heap profile with \`go tool pprof\`, it shows two different views of memory:

- **inuse_space / inuse_objects:** What is alive on the heap right now. Use this to hunt down memory leaks and high baseline RAM usage.
- **alloc_space / alloc_objects:** Every byte or object allocated since startup, even if it was already freed. Use this to cut GC CPU usage and allocation churn.

A function that allocates and frees 100 MB per second might show almost nothing in \`inuse_space\`, yet dominate \`alloc_space\` and keep the GC running nonstop.

> **Why it matters:** Optimizing \`inuse_space\` fixes out-of-memory crashes. Optimizing \`alloc_space\` cuts CPU usage and tail latency.

## Capturing profiles safely in production

Importing \`_ "net/http/pprof"\` registers profiling handlers on \`http.DefaultServeMux\`. Never expose those endpoints on a public internet port, because they reveal internal symbols and can pause the process briefly while sampling. Bind them to \`localhost\` or an internal admin port instead.

Always capture a heap profile or run \`-benchmem\` first, and only optimize the functions that appear at the top of the report.`,
    exercise: `You are adding a basic startup check to confirm that \`runtime.MemStats\` reports live heap objects in your process.

1. Import \`fmt\` and \`runtime\`.
2. Declare \`var m runtime.MemStats\` and populate it with \`runtime.ReadMemStats(&m)\`.
3. Print \`HeapObjects>0: true\` by checking \`m.HeapObjects > 0\`.

\`\`\`
Expected output:
HeapObjects>0: true
\`\`\``,
    hints: [
      "`runtime.MemStats` exposes `HeapObjects`, the count of currently allocated heap objects.",
      "Call `runtime.ReadMemStats(&m)` before reading `m.HeapObjects`.",
      "Use `fmt.Printf(\"HeapObjects>0: %v\\n\", m.HeapObjects > 0)`.",
    ],
    keyTakeaway:
      "Profile with `pprof` or `-benchmem` before optimizing, and check both `inuse_space` (leaks) and `alloc_space` (GC churn).",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("HeapObjects>0: %v\\n", m.HeapObjects > 0)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("HeapObjects>0: %v\\n", m.HeapObjects > 0)
}
`,
    tests: [{ id: "t1", description: "Prints HeapObjects>0: true", type: "stdout_exact", expected: "HeapObjects>0: true" }],
  },
  {
    id: "14-09",
    moduleId: "14-memory-management-and-gc",
    title: "Object Allocation",
    slug: "object-allocation",
    explanationMarkdown: `# Object Allocation

An HTTP handler or JSON parser that allocates a fresh temporary buffer on every request creates steady work for the garbage collector. At 50,000 requests per second, even small temporary buffers add up to gigabytes of allocation churn per minute.

\`sync.Pool\` lets you recycle temporary objects across requests without building your own thread-safe free list:

\`\`\`go
pool := sync.Pool{
	New: func() any { return new(bytes.Buffer) },
}

buf := pool.Get().(*bytes.Buffer)
buf.Reset()
// use buf...
pool.Put(buf)
\`\`\`

| Method | What it does |
| :--- | :--- |
| \`pool.Get()\` | Returns a pooled item, or calls \`New\` if the pool is empty |
| \`pool.Put(x)\` | Returns an item to the pool for future reuse |
| \`buf.Reset()\` | Clears old contents before reusing the buffer |

## How sync.Pool stays fast under contention

A \`sync.Pool\` keeps per-processor local slots, so goroutines on different CPU cores rarely contend for locks. When a goroutine calls \`Get\`, it checks its own local slot first. Only if that slot is empty does it look elsewhere or call \`New\`.

## Two rules you must follow with sync.Pool

First, **always reset an object before or right after getting it**. Pooled buffers still hold whatever bytes the previous caller wrote. Skipping \`buf.Reset()\` leaks data between requests.

Second, **do not put huge buffers back into the pool**. If one request grows a buffer to 32 MB and you put it back, that 32 MB buffer can stay pinned in memory across requests. Standard library packages like \`fmt\` skip pooling buffers larger than 64 KB.

> **Gotcha:** The garbage collector can clear a \`sync.Pool\` at any GC cycle. Never use \`sync.Pool\` as a permanent cache or for database connections that need explicit closing.

Use \`sync.Pool\` for short-lived, uniform temporary buffers on hot paths, and always call \`Reset()\` before reuse.`,
    exercise: `You are optimizing a log formatter that builds short lines per request and want to reuse \`*bytes.Buffer\` instances with \`sync.Pool\`.

1. Create \`pool := sync.Pool{New: func() any { return new(bytes.Buffer) }}\`.
2. Get a buffer with \`buf := pool.Get().(*bytes.Buffer)\`, call \`buf.Reset()\`, and write \`"pooled-ok"\`.
3. Print \`buf.String()\` and return the buffer to the pool with \`pool.Put(buf)\`.

\`\`\`
Expected output:
pooled-ok
\`\`\``,
    hints: [
      "`sync.Pool` takes a `New` function that returns `any` when the pool has no idle items.",
      "Type-assert `pool.Get().(*bytes.Buffer)` and call `buf.Reset()` before writing.",
      "Write `buf.WriteString(\"pooled-ok\")`, print `buf.String()`, and finish with `pool.Put(buf)`.",
    ],
    keyTakeaway:
      "`sync.Pool` cuts GC churn by recycling temporary buffers across requests, as long as you reset them and expect the GC to clear the pool.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"sync"
)

func main() {
	pool := sync.Pool{New: func() any { return new(bytes.Buffer) }}
	buf := pool.Get().(*bytes.Buffer)
	buf.Reset()
	buf.WriteString("pooled-ok")
	fmt.Println(buf.String())
	pool.Put(buf)
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"sync"
)

func main() {
	pool := sync.Pool{New: func() any { return new(bytes.Buffer) }}
	buf := pool.Get().(*bytes.Buffer)
	buf.Reset()
	buf.WriteString("pooled-ok")
	fmt.Println(buf.String())
	pool.Put(buf)
}
`,
    tests: [{ id: "t1", description: "Prints pooled-ok", type: "stdout_exact", expected: "pooled-ok" }],
  },
  {
    id: "14-10",
    moduleId: "14-memory-management-and-gc",
    title: "GOGC",
    slug: "gogc",
    explanationMarkdown: `# GOGC

\`GOGC\` (default \`100\`) controls the trade-off between CPU and memory: \`GOGC=100\` triggers a GC cycle whenever live heap doubles (+100% growth). Setting \`GOGC=200\` halves GC frequency at the cost of 2x heap growth.`,
    exercise: `Use \`debug.SetGCPercent(100)\` to read the previous \`GOGC\` setting and print it.`,
    hints: ["Import `\"runtime/debug\"`.", "Call `prev := debug.SetGCPercent(100)`.", "Print `prev`."],
    keyTakeaway: "Higher `GOGC` trades extra RAM for lower CPU overhead; lower `GOGC` runs GC more often to save memory.",
    starterCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	prev := debug.SetGCPercent(100)
	fmt.Println("GOGC:", prev)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	prev := debug.SetGCPercent(100)
	fmt.Println("GOGC:", prev)
}
`,
    tests: [{ id: "t1", description: "Prints GOGC: 100", type: "stdout_exact", expected: "GOGC: 100" }],
  },
  {
    id: "14-11",
    moduleId: "14-memory-management-and-gc",
    title: "GOMEMLIMIT",
    slug: "gomemlimit",
    explanationMarkdown: `# GOMEMLIMIT

Introduced in Go 1.19, \`GOMEMLIMIT\` (or \`debug.SetMemoryLimit\`) sets a **soft memory ceiling** (e.g. 80% of a Kubernetes container's RAM limit) so Go prevents OOM kills while keeping \`GOGC\` relaxed during normal traffic.`,
    exercise: `Set a soft memory limit of 64 MiB with \`debug.SetMemoryLimit(64 << 20)\` and print \`limit_mb=64\`.`,
    hints: ["Import `\"runtime/debug\"`.", "Call `debug.SetMemoryLimit(64 << 20)`.", "Print `limit_mb=64`."],
    keyTakeaway: "Pair `GOMEMLIMIT` with container memory limits in Kubernetes to prevent OOM kills without over-tuning `GOGC`.",
    starterCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	_ = debug.SetMemoryLimit(64 << 20)
	fmt.Println("limit_mb=64")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	_ = debug.SetMemoryLimit(64 << 20)
	fmt.Println("limit_mb=64")
}
`,
    tests: [{ id: "t1", description: "Prints limit_mb=64", type: "stdout_exact", expected: "limit_mb=64" }],
  },
  {
    id: "14-12",
    moduleId: "14-memory-management-and-gc",
    title: "Reducing allocations",
    slug: "reducing-allocations",
    explanationMarkdown: `# Reducing allocations

Top 3 ways to cut allocations in Go:
1. Pre-size slices/maps with \`make(..., 0, n)\`
2. Use \`strings.Builder\` instead of \`+\` in loops
3. Use \`strconv.AppendInt\` onto a stack \`[]byte\` buffer instead of \`fmt.Sprintf\``,
    exercise: `Format \`"id-42"\` into a pre-allocated \`buf := make([]byte, 0, 16)\` using \`strconv.AppendInt\`.`,
    hints: ["Import `\"strconv\"`.", "Append `\"id-\"...` then `strconv.AppendInt(buf, 42, 10)`.", "Print `string(buf)`."],
    keyTakeaway: "Pre-sizing slices and using `strconv.Append*` eliminates intermediate heap allocations.",
    starterCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	buf := make([]byte, 0, 16)
	buf = append(buf, "id-"...)
	buf = strconv.AppendInt(buf, 42, 10)
	fmt.Println(string(buf))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	buf := make([]byte, 0, 16)
	buf = append(buf, "id-"...)
	buf = strconv.AppendInt(buf, 42, 10)
	fmt.Println(string(buf))
}
`,
    tests: [{ id: "t1", description: "Prints id-42", type: "stdout_exact", expected: "id-42" }],
  },
  {
    id: "14-13",
    moduleId: "14-memory-management-and-gc",
    title: "Memory optimization",
    slug: "memory-optimization",
    explanationMarkdown: `# Memory optimization

**Struct field alignment**: Ordering struct fields from largest alignment (8 bytes: \`int64\`, \`string\`, pointers) to smallest (1 byte: \`bool\`, \`uint8\`) eliminates padding waste!`,
    exercise: `Compare \`unsafe.Sizeof\` of an unaligned struct \`{bool, int64, bool}\` (24 bytes) vs an aligned struct \`{int64, bool, bool}\` (16 bytes).`,
    hints: ["Define both `Bad` and `Good` structs.", "Print `unsafe.Sizeof(Bad{})` and `unsafe.Sizeof(Good{})`.", "Observe `24 16`."],
    keyTakeaway: "Ordering struct fields from largest to smallest alignment shrinks memory footprint for free.",
    starterCode: `package main

import (
	"fmt"
	"unsafe"
)

type Bad struct {
	a bool
	b int64
	c bool
}

type Good struct {
	b int64
	a bool
	c bool
}

func main() {
	fmt.Println(unsafe.Sizeof(Bad{}), unsafe.Sizeof(Good{}))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"unsafe"
)

type Bad struct {
	a bool
	b int64
	c bool
}

type Good struct {
	b int64
	a bool
	c bool
}

func main() {
	fmt.Println(unsafe.Sizeof(Bad{}), unsafe.Sizeof(Good{}))
}
`,
    tests: [{ id: "t1", description: "Prints 24 16", type: "stdout_exact", expected: "24 16" }],
  },
];
