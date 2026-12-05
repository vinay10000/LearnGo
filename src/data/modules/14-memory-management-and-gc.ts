import type { Lesson } from "@/types/curriculum";

export const MODULE_14_LESSONS: Lesson[] = [
  {
    id: "14-01",
    moduleId: "14-memory-management-and-gc",
    title: "Stack and Heap",
    slug: "stack-and-heap",
    explanationMarkdown: `# Stack and Heap

Stack and heap are two areas of memory. Go puts values in one area or the other. The stack costs almost nothing to use. The heap costs more, because the garbage collector must track heap values.

A goroutine is a Go function that runs on its own. A channel is a way to send a value from one goroutine to another.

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

## What the stack is

Each goroutine starts with its own small stack. The starting size is 2 KB. The stack holds frames in one flat block. A frame holds the local values of one function call.

When a function calls another function, Go pushes a frame. Go moves one pointer to do this. When the function returns, Go moves the pointer back. Go does no scanning. Go does no tracking. The garbage collector does no work for stack values.

If a goroutine needs more space, Go makes a larger stack. Go copies the frames to the new stack. The goroutine keeps running. You do not tune stack sizes by hand. You do not do this in C or Java either. Go does it for you.

## When a value moves to the heap

A value must move to the heap if something still needs it after the function returns. These actions force a value to the heap:

- Return a pointer to a local variable.
- Send a value over a channel.
- Store a value in a global map.

Heap memory is shared by all goroutines. A heap value stays alive as long as at least one pointer can reach it. Go cannot free heap memory when a function returns. The garbage collector must scan the heap and free the memory later.

> **Why it matters:** One stack allocation costs about one CPU instruction. Millions of small heap allocations each second keep the garbage collector busy. They also increase tail latency. Tail latency is the time the slowest requests take.

## How to check the size of a value

\`unsafe.Sizeof\` tells you how many bytes a value takes in memory. It does not count data behind a pointer. It does not count data behind a slice header. On a 64-bit machine, an \`int\` is 8 bytes. A pointer is also 8 bytes.

\`\`\`go
var n int = 42
fmt.Println(unsafe.Sizeof(n)) // 8 on 64-bit systems
\`\`\`

Keep values on the stack when you can. Use the heap only for data that must live after the function returns.`,
    exercise: `Write code that prints the size in bytes of an \`int\`.

1. Import \`fmt\` and \`unsafe\`.
2. Declare an integer variable \`x := 42\`.
3. Print \`int bytes:\` followed by \`unsafe.Sizeof(x)\`.

\`\`\`
Expected output:
int bytes: 8
\`\`\``,
    hints: [
      "Use the `unsafe` package. It has the `Sizeof` function.",
      "Pass `x` to `unsafe.Sizeof(x)` inside `fmt.Println`.",
      "Write this line: `fmt.Println(\"int bytes:\", unsafe.Sizeof(x))`. On 64-bit platforms it prints `int bytes: 8`.",
    ],
    keyTakeaway:
      "Stack values are freed for free when a function returns. Heap values stay until the garbage collector frees them.",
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

Escape analysis is the decision the Go compiler makes at compile time. The compiler decides if a value stays on the stack or moves to the heap. Compile time means the time when you build the code, before it runs.

In C, returning a pointer to a local variable is a bug. The stack frame goes away when the function returns, so the pointer points to dead memory. In Go, that code is safe. The compiler moves the variable to the heap if needed.

You can ask the compiler to print its escape decisions. Run this command:

\`\`\`bash
go build -gcflags="-m" .
\`\`\`

| Compiler message | Meaning |
| :--- | :--- |
| \`moved to heap: p\` | Variable \`p\` escapes to the heap |
| \`p does not escape\` | Variable \`p\` stays on the stack |
| \`... argument does not escape\` | Passing to a function did not force a heap copy |

## How the compiler decides

The compiler checks every pointer and reference in your function. If the compiler can prove a value is never used after the function returns, it keeps the value on the stack. If the value might be used after the function returns, the compiler puts the value on the heap.

\`\`\`go
type Pair struct{ A, B int }

func sumStack(a, b int) int {
	p := Pair{A: a, B: b} // stays on the stack
	return p.A + p.B
}
\`\`\`

In this code, \`p\` never leaves \`sumStack\`. The function returns only an \`int\` copy of the sum. So \`p\` stays on the stack.

## What makes a value escape to the heap

A small change can move a value from the stack to the heap. Return \`&p\` and \`p\` must escape. Pass \`p\` to an interface, like \`any\` or \`fmt.Println(p)\`, and \`p\` often escapes too. An interface is a value that can hold many types. The compiler may not know what the interface will store.

> **Gotcha:** \`fmt.Println(x)\` in a benchmark can make \`x\` escape to the heap. This changes your allocation numbers. Do not put debug prints in hot code that you are measuring.

## How to check escapes

Do not guess which variables escape. The compiler rules change across Go releases. Run \`go build -gcflags="-m" .\` on the package that matters. Read the output. Pass \`-m -m\` to get more detail on why a variable escaped.

Check the escape report before you change a hot function. Keep values local when you want no heap allocations.`,
    exercise: `Write a function that adds two \`int\` values with a local \`Pair\` struct, so the struct stays on the stack.

1. Define \`type Pair struct{ A, B int }\`.
2. Write \`sumStack(a, b int) int\`. Build a local \`Pair\`. Return \`p.A + p.B\` by value. Do not return a pointer.
3. Call \`sumStack(10, 20)\` in \`main\` and print \`sum=30\`.

\`\`\`
Expected output:
sum=30
\`\`\``,
    hints: [
      "Return a plain `int`, not `*Pair`. The compiler keeps the struct on the stack.",
      "Write `p := Pair{A: a, B: b}` inside `sumStack`. Return `p.A + p.B`.",
      "In `main`, write: `fmt.Printf(\"sum=%d\\n\", sumStack(10, 20))`.",
    ],
    keyTakeaway:
      "Run `go build -gcflags=\"-m\"` to see which variables move to the heap. Do not guess.",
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

Garbage collection is the automatic freeing of heap memory that your program no longer uses. The garbage collector is often called the GC. A GC cycle is one full round of finding and freeing unused heap objects.

Programs allocate heap memory and discard it all the time. If unused heap objects stayed in memory, the program would run out of RAM and crash. The GC finds objects that no pointer can reach. It frees their memory while your program keeps running.

Use \`runtime.MemStats\` to see how many GC cycles have run. Use it to see how much memory is in use:

\`\`\`go
var m runtime.MemStats
runtime.ReadMemStats(&m)
fmt.Println("NumGC:", m.NumGC)
\`\`\`

| Field | What it tells you |
| :--- | :--- |
| \`m.NumGC\` | Total completed GC cycles |
| \`m.HeapAlloc\` | Bytes currently allocated on the heap |
| \`m.PauseTotalNs\` | Total stop-the-world pause time in nanoseconds |

## What tri-color mark and sweep is

Go uses a concurrent, non-generational, tri-color mark-and-sweep collector. Concurrent means the GC work runs at the same time as your code. Non-generational means the GC treats all objects the same way. It does not split objects by age.

During a cycle, each heap object has one of three colors:

- **White:** Not visited yet. Any object still white at the end is garbage. The GC frees it.
- **Grey:** Reachable, but the GC has not scanned its pointers yet.
- **Black:** Reachable, and the GC has scanned all of its pointers.

A root is a starting point the GC trusts, like a global variable or a goroutine stack. The GC marks roots grey. It then follows pointers from object to object. It stops when no grey objects remain.

## Why Go keeps pauses short

Many collectors stop the whole program for tens of milliseconds while they clean up. Go is built for network services. A 50 ms freeze breaks latency SLAs. An SLA is a promise about response time. Most marking work runs at the same time as your goroutines. Stop-the-world pauses are usually under half a millisecond. Stop-the-world means all goroutines pause.

> **Why it matters:** Tiny pauses still cost CPU time. The GC uses CPU cores to scan live objects. Fewer heap allocations mean less CPU for GC work. More CPU stays free for your own work.

## How to read GC stats safely

\`runtime.ReadMemStats\` pauses all goroutines briefly. This gives a consistent snapshot across all goroutines. You can call it in a health check. You can call it in a metrics reporter that runs every few seconds. Do not call it inside a tight request handler.

Watch \`NumGC\` and \`HeapAlloc\` in your metrics. Rising values warn you about GC pressure before latency spikes.`,
    exercise: `Write code that prints how many garbage collection cycles have run.

1. Import \`fmt\` and \`runtime\`.
2. Declare \`var m runtime.MemStats\`. Fill it with \`runtime.ReadMemStats(&m)\`.
3. Print \`NumGC:\` followed by \`m.NumGC\`.

\`\`\`
Expected output:
NumGC: 0
\`\`\``,
    hints: [
      "Use the `runtime` package. It has `MemStats` and `ReadMemStats`.",
      "Pass a pointer to the struct: `runtime.ReadMemStats(&m)`.",
      "Print the count with this line: `fmt.Println(\"NumGC:\", m.NumGC)`.",
    ],
    keyTakeaway:
      "Go's tri-color mark-and-sweep GC runs most work at the same time as your code. Stop-the-world pauses stay under one millisecond.",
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

The Go garbage collector runs at the same time as your code in most phases. This creates a risk. A goroutine may write a new pointer into an object the GC has already scanned. The GC may miss the new pointer. It may then free memory that your code still uses. Go prevents this with a write barrier.

A write barrier is a check on each pointer write. During marking, each write tells the GC about the new pointer. The GC then marks the target object grey.

| Phase | Goroutines paused? | What happens |
| :--- | :--- | :--- |
| Mark Setup | Yes (briefly) | Turns on the write barrier |
| Concurrent Marking | No | Scans object graph alongside your code |
| Mark Termination | Yes (briefly) | Flushes work and turns off the write barrier |
| Concurrent Sweeping | No | Reclaims unmarked white memory |

\`\`\`go
runtime.GC() // blocks until a full GC cycle completes
\`\`\`

## What the write barrier does

The write barrier watches pointer writes in your goroutines during concurrent marking. When you update a pointer field, the write barrier marks the target object grey. The GC will not miss the new pointer. This check adds a small CPU cost. The cost applies only while a GC cycle is active.

With the write barrier, Go needs only two tiny stop-the-world pauses. One pause turns the barrier on and scans the stacks. One pause turns the barrier off.

> **Gotcha:** \`runtime.GC()\` in production code forces a collection at once. It blocks the calling goroutine until the collection ends. Do not call it on every request. It destroys throughput.

## When to call runtime.GC() yourself

Do not call \`runtime.GC()\` in a live service. The runtime pacer schedules collections for you. The pacer uses heap growth and CPU budgets to decide when to collect.

Call \`runtime.GC()\` manually in two cases only:

1. In tests that check memory cleanup or finalizers.
2. In benchmarks when you want a clean heap before you measure one operation.

Let the runtime schedule garbage collection. Use \`runtime.GC()\` only in tests and controlled benchmarks.`,
    exercise: `Write code that runs a garbage collection cycle and prints whether the cycle count went up.

1. Call \`runtime.GC()\` to run a full garbage collection cycle.
2. Read the updated stats into \`var m runtime.MemStats\` with \`runtime.ReadMemStats(&m)\`.
3. Print \`gc_ran=true\` when \`m.NumGC >= 1\`.

\`\`\`
Expected output:
gc_ran=true
\`\`\``,
    hints: [
      "`runtime.GC()` runs a full garbage collection cycle before it returns.",
      "Call `runtime.GC()` first. Then call `runtime.ReadMemStats(&m)` to read the new `NumGC` count.",
      "Write this line: `fmt.Printf(\"gc_ran=%v\\n\", m.NumGC >= 1)`.",
    ],
    keyTakeaway:
      "The write barrier lets Go mark objects at the same time as your code runs. Let the runtime schedule GC work outside tests.",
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

Memory allocation is how Go gives heap memory to your values. Each logical processor has its own local cache of memory blocks. This avoids one global lock for every allocation. A logical processor is one P. The Go runtime uses P to run goroutines. A mutex is a lock that lets only one goroutine use a resource at a time.

Go's memory allocator comes from TCMalloc. It gives each P its own cache. A goroutine can allocate from its own P cache. It does not wait for other cores.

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

## What size classes are

Go groups small objects into about 67 fixed size classes. Size classes are fixed slot sizes, like 16, 32, 48, and 64 bytes, up to 32,768 bytes. A 20-byte struct goes into a 24-byte or 32-byte slot. This wastes a few bytes. In return, the allocator can reuse a freed slot at once. It needs no costly defragmentation. Defragmentation means joining many small free areas into one large free area.

Each P holds an \`mcache\`. An \`mcache\` is the per-P cache. It holds one active span per size class. A span is a group of slots of one size. When a goroutine allocates a small struct, it takes a slot from its own P. It waits for no other core.

## What TotalAlloc measures

\`TotalAlloc\` is the total number of bytes allocated on the heap since the process started. The count only goes up. \`HeapAlloc\` is different. \`HeapAlloc\` is the bytes in use now. It goes down when the garbage collector frees memory.

> **Why it matters:** Watch \`TotalAlloc\` grow over time. The growth rate is your allocation rate. A high allocation rate means the GC runs more often. The live heap size may still stay small.

## Why large objects skip the cache

A slice larger than 32 KB skips \`mcache\`. It goes straight to \`mheap\`. The \`mheap\` is the main heap. This path needs a lock. It also needs contiguous pages. Contiguous pages are memory pages next to each other.

Reuse large buffers. Do not allocate a large buffer for every request. Reuse keeps lock contention low. Lock contention means goroutines waiting for the same lock. Reuse also keeps GC work low.

Small allocations need no lock. Reuse buffers over 32 KB. This avoids the global heap lock in hot code.`,
    exercise: `Write code that checks whether \`TotalAlloc\` grows after you allocate a 4 KB buffer.

1. Declare \`var m1, m2 runtime.MemStats\`. Call \`runtime.ReadMemStats(&m1)\`.
2. Allocate \`buf := make([]byte, 4096)\`. Write \`_ = buf[0]\` so the compiler keeps the allocation.
3. Read the stats again into \`m2\`. Print \`grew=true\` when \`m2.TotalAlloc >= m1.TotalAlloc\`.

\`\`\`
Expected output:
grew=true
\`\`\``,
    hints: [
      "Use `TotalAlloc` from `runtime.MemStats`. It counts all heap bytes allocated since startup.",
      "Call `runtime.ReadMemStats(&m1)` before you allocate `buf := make([]byte, 4096)`. Call `runtime.ReadMemStats(&m2)` after.",
      "Print the result with this line: `fmt.Printf(\"grew=%v\\n\", m2.TotalAlloc >= m1.TotalAlloc)`.",
    ],
    keyTakeaway:
      "Small heap allocations use per-processor `mcache` size classes and need no lock. Reuse buffers over 32 KB.",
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

A memory leak is memory that stays in use after your program no longer needs it. A garbage collector does not prevent all leaks. The GC frees only memory that no pointer can reach. If your code still holds a reference to data you do not need, the GC keeps that memory. The process can run out of memory and crash.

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

\`s = s[:len(s)-1]\` removes one element from the end of a slice. This is called popping. Go only reduces the length field. The backing array still holds the pointer at the old last index. The GC sees that pointer while \`s\` is alive. It keeps the object the pointer points to.

Set \`s[len(s)-1] = nil\` before you pop. This removes the pointer. The GC can then free the object.

The same rule applies to a sub-slice. A sub-slice is a slice that shares a backing array with a larger slice. If you take a few bytes from a 10 MB file buffer, the small slice keeps the whole 10 MB array alive. Copy the bytes you need into a new slice. The GC can then free the 10 MB array.

## Maps and blocked goroutines

A map stores keys in bucket arrays. The bucket arrays grow as you add keys. \`delete(m, key)\` removes a key. It does not shrink the bucket arrays. If a cache map grows to one million entries and then drops to ten entries, the empty buckets stay allocated. For a long-lived cache that shrinks, rebuild the map from time to time.

> **Gotcha:** A goroutine blocked forever on an unbuffered channel send or receive leaks its whole stack. It also leaks every variable it references. Always give background goroutines a \`ctx.Done()\` exit path. \`ctx.Done()\` is a channel that closes when the context ends.

Set popped pointer slots to \`nil\` when you shrink a slice. Copy small sub-slices out of large buffers. Make sure every goroutine can exit.`,
    exercise: `Write code that removes the last element from a slice of pointers without keeping the pointer in the backing array.

1. Create \`s := []*int{new(int), new(int)}\`.
2. Set the last element to \`nil\` with \`s[len(s)-1] = nil\`. Then shrink the slice to \`s[:len(s)-1]\`.
3. Print \`len:\` followed by \`len(s)\`.

\`\`\`
Expected output:
len: 1
\`\`\``,
    hints: [
      "Shrinking with `s[:len(s)-1]` leaves the old pointer in the backing array. Clear it first.",
      "Write `s[len(s)-1] = nil` before you write `s = s[:len(s)-1]`.",
      "Print the new length with this line: `fmt.Println(\"len:\", len(s))`.",
    ],
    keyTakeaway:
      "The GC cannot free memory you still reference. Set popped pointer elements to `nil`, and give every goroutine an exit path.",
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

Pointer escape is when a value moves to the heap because a pointer to it escapes. Escape means the value lives longer than the function that created it. Many developers use pointers by default. They assume copying a struct is slow. In Go, this habit often hurts. Return a pointer and Go may move the value to the heap. A free stack operation becomes a heap allocation. The garbage collector must track that allocation.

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

## Why a value return can be faster than a pointer return

When \`makeVal\` returns \`v\`, Go copies 8 bytes in a CPU register or on the stack. Nothing uses the heap. Nothing needs garbage collection. When \`makePtr\` returns \`&v\`, \`v\` lives longer than \`makePtr\`. Go puts \`v\` on the heap. It returns an 8-byte pointer.

Both functions return 8 bytes. But \`makePtr\` creates heap garbage. Garbage here means unused heap memory the GC must free later. For small structs, a few words wide, return by value. It is almost always faster than return by pointer.

## When to use a pointer

Use a pointer when a method must change the receiver. Use a pointer when a struct is so large that copying it costs too much time. Use a pointer when you need \`nil\` for a missing value.

> **Rule of thumb:** Do not use a pointer for speed unless a benchmark proves copying is slower. Return by value to keep data on the stack. This avoids GC overhead.

Return small structs by value by default. Use pointers only for shared mutation, for optional \`nil\`, or for a proven speedup.`,
    exercise: `Write two functions. One returns a value. One returns a pointer to the same value. Print both results.

1. Define \`makeVal() int\`. Set \`v := 7\`. Return \`v\` by value.
2. Define \`makePtr() *int\`. Set \`v := 7\`. Return \`&v\`.
3. In \`main\`, print \`makeVal()\` and \`*makePtr()\` on one line.

\`\`\`
Expected output:
7 7
\`\`\``,
    hints: [
      "Return `&v` to force `v` to the heap. Return `v` to keep `v` on the stack.",
      "`makePtr()` returns a pointer. Use `*makePtr()` to get the value it points to.",
      "Write this line in `main`: `fmt.Println(makeVal(), *makePtr())`.",
    ],
    keyTakeaway:
      "Return small structs by value to avoid heap escapes. Return by value is often faster than return by pointer.",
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

Memory profiling is measuring where your program uses heap memory. Do not guess where the memory goes. Guesses often lead you to optimize the wrong function. Go includes \`pprof\` in the standard library. You can measure live heap objects and total allocations in production or in benchmarks.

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

## What inuse space and alloc space are

When you open a heap profile with \`go tool pprof\`, you see two views of memory:

- **inuse_space / inuse_objects:** Memory and objects alive on the heap right now. Use this view to find memory leaks and high baseline RAM use.
- **alloc_space / alloc_objects:** Every byte and object allocated since startup, even if the GC already freed it. Use this view to cut GC CPU use and allocation churn. Churn means many allocations and frees over time.

A function that allocates and frees 100 MB per second may show almost nothing in \`inuse_space\`. It can still dominate \`alloc_space\`. It keeps the GC running all the time.

> **Why it matters:** Fix \`inuse_space\` to fix out-of-memory crashes. Fix \`alloc_space\` to cut CPU use and tail latency.

## How to capture profiles safely

Importing \`_ "net/http/pprof"\` registers profiling handlers on \`http.DefaultServeMux\`. A handler is a function that serves an HTTP request. Do not expose these endpoints on a public internet port. They reveal internal function names. They can also pause the process briefly while sampling. Bind them to \`localhost\` or to an internal admin port.

Capture a heap profile first. Or run \`-benchmem\` first. Optimize only the functions at the top of the report.`,
    exercise: `Write code that prints whether your process has any live heap objects.

1. Import \`fmt\` and \`runtime\`.
2. Declare \`var m runtime.MemStats\`. Fill it with \`runtime.ReadMemStats(&m)\`.
3. Print \`HeapObjects>0: true\` by checking \`m.HeapObjects > 0\`.

\`\`\`
Expected output:
HeapObjects>0: true
\`\`\``,
    hints: [
      "Use `HeapObjects` from `runtime.MemStats`. It counts heap objects in use now.",
      "Call `runtime.ReadMemStats(&m)` before you read `m.HeapObjects`.",
      "Write this line: `fmt.Printf(\"HeapObjects>0: %v\\n\", m.HeapObjects > 0)`.",
    ],
    keyTakeaway:
      "Measure with `pprof` or `-benchmem` before you optimize. Check `inuse_space` for leaks and `alloc_space` for GC churn.",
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

Object allocation is creating a new object in memory each time you need one. An HTTP handler makes an HTTP request run. A JSON parser turns JSON text into Go values. If a handler or parser allocates a fresh temporary buffer for every request, the garbage collector gets steady work. At 50,000 requests per second, even small buffers add up to gigabytes of allocation churn per minute. Churn means many allocations and frees over time.

\`sync.Pool\` lets you reuse temporary objects across requests. You do not need to build your own thread-safe free list. A free list is a list of unused objects kept for reuse.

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

## How sync.Pool stays fast

A \`sync.Pool\` keeps local slots per processor. A slot holds one pooled object. Goroutines on different CPU cores rarely fight for the same lock. When a goroutine calls \`Get\`, it checks its own local slot first. Only if that slot is empty does it look elsewhere. Or it calls \`New\` to make a new object.

## Two rules for sync.Pool

Rule one: **always reset an object before or right after you get it**. A pooled buffer still holds the bytes the last caller wrote. If you skip \`buf.Reset()\`, data leaks from one request to the next.

Rule two: **do not put huge buffers back into the pool**. If one request grows a buffer to 32 MB and you put it back, that 32 MB buffer can stay in memory across requests. Standard library packages like \`fmt\` do not pool buffers larger than 64 KB.

> **Gotcha:** The garbage collector can clear a \`sync.Pool\` at any GC cycle. Do not use \`sync.Pool\` as a permanent cache. Do not use it for database connections that need explicit closing.

Use \`sync.Pool\` for short-lived temporary buffers of the same size in hot code. Always call \`Reset()\` before reuse.`,
    exercise: `Write code that reuses a \`*bytes.Buffer\` from a \`sync.Pool\`, writes a short line, and prints it.

1. Create \`pool := sync.Pool{New: func() any { return new(bytes.Buffer) }}\`.
2. Get a buffer with \`buf := pool.Get().(*bytes.Buffer)\`. Call \`buf.Reset()\`. Write \`"pooled-ok"\`.
3. Print \`buf.String()\`. Return the buffer to the pool with \`pool.Put(buf)\`.

\`\`\`
Expected output:
pooled-ok
\`\`\``,
    hints: [
      "Set the `New` field of `sync.Pool`. `New` returns `any` and runs when the pool has no idle items.",
      "Convert the result of `pool.Get()` to `*bytes.Buffer`. Call `buf.Reset()` before you write.",
      "Write `buf.WriteString(\"pooled-ok\")`. Print `buf.String()`. End with `pool.Put(buf)`.",
    ],
    keyTakeaway:
      "`sync.Pool` reuses temporary buffers across requests and cuts GC churn. Reset each buffer, and expect the GC to clear the pool.",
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

\`GOGC\` is a setting that controls when the garbage collector runs. The default value is \`100\`. With \`GOGC=100\`, the GC runs a cycle when the live heap doubles. Live heap means heap memory your program still uses. Doubling is +100% growth. With \`GOGC=200\`, the GC runs half as often. The heap can grow to 2x before the GC runs. You use more RAM and less CPU.

## How to change GOGC

Call \`debug.SetGCPercent\` with a new value. The function returns the previous value.`,
    exercise: `Write code that reads the previous \`GOGC\` value and prints it.

1. Import \`fmt\` and \`"runtime/debug"\`.
2. Call \`prev := debug.SetGCPercent(100)\`.
3. Print \`GOGC:\` followed by \`prev\`.`,
    hints: ["Import `\"runtime/debug\"` and `\"fmt\"`.", "Call `prev := debug.SetGCPercent(100)`. The function returns the previous setting.", "Print the result with this line: `fmt.Println(\"GOGC:\", prev)`."],
    keyTakeaway: "A higher `GOGC` uses more RAM and less CPU. A lower `GOGC` uses less RAM and runs the GC more often.",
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

\`GOMEMLIMIT\` sets a soft memory limit for your program. Go added it in Go 1.19. A soft limit means Go tries to stay under the limit. It does not kill the program at the limit. An OOM kill means the operating system kills your program because it used too much RAM.

Set \`GOMEMLIMIT\` to about 80% of your Kubernetes container RAM limit, for example. Kubernetes runs and limits containers. With this limit, Go prevents OOM kills. You can keep \`GOGC\` relaxed during normal traffic. Relaxed means a higher \`GOGC\` value, so the GC runs less often.

## How to set the limit in code

Call \`debug.SetMemoryLimit\` with the limit in bytes. For 64 MiB, write \`64 << 20\`. One MiB is 1,048,576 bytes, which is 1 shifted left by 20 bits.`,
    exercise: `Write code that sets a soft memory limit of 64 MiB and prints \`limit_mb=64\`.

1. Import \`fmt\` and \`"runtime/debug"\`.
2. Call \`debug.SetMemoryLimit(64 << 20)\`.
3. Print \`limit_mb=64\`.`,
    hints: ["Import `\"runtime/debug\"` and `\"fmt\"`.", "Call `debug.SetMemoryLimit(64 << 20)` to set a 64 MiB limit.", "Print the result with this line: `fmt.Println(\"limit_mb=64\")`."],
    keyTakeaway: "Set `GOMEMLIMIT` below your container RAM limit to prevent OOM kills. You do not need to tune `GOGC` as much.",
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

Reducing allocations means creating fewer heap values. Fewer heap values mean less work for the garbage collector. Use these three ways:

1. Pre-size slices and maps with \`make(..., 0, n)\`. The value \`n\` is the capacity you set at the start. The slice or map does not need to grow later.
2. Use \`strings.Builder\` instead of \`+\` in loops. \`strings.Builder\` builds one string without many intermediate strings.
3. Use \`strconv.AppendInt\` on a stack \`[]byte\` buffer instead of \`fmt.Sprintf\`. \`fmt.Sprintf\` often allocates a new string. \`AppendInt\` writes into the buffer you give it.`,
    exercise: `Write code that builds \`"id-42"\` in a pre-allocated buffer.

1. Import \`fmt\` and \`"strconv"\`.
2. Create \`buf := make([]byte, 0, 16)\`.
3. Append \`"id-"\` to \`buf\`. Then append the number 42 with \`strconv.AppendInt\`.
4. Print \`string(buf)\`.`,
    hints: ["Import `\"strconv\"` and `\"fmt\"`.", "Write `buf = append(buf, \"id-\"...)`. Then write `buf = strconv.AppendInt(buf, 42, 10)`.", "Print the result with this line: `fmt.Println(string(buf))`."],
    keyTakeaway: "Pre-size slices and maps. Use `strconv.Append*` to avoid intermediate heap allocations.",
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

Memory optimization means using less memory for the same data. Struct field alignment is one way to save memory. Alignment is the byte boundary a value must start on. For example, an \`int64\` must start on an 8-byte boundary.

Go may add padding to meet alignment rules. Padding is unused bytes between fields. Order struct fields from largest alignment to smallest alignment. Large alignment is 8 bytes: \`int64\`, \`string\`, and pointers. Small alignment is 1 byte: \`bool\` and \`uint8\`. This order removes padding waste.`,
    exercise: `Write code that compares the size of two structs.

1. Define \`Bad\` with fields \`{bool, int64, bool}\`. Its size is 24 bytes.
2. Define \`Good\` with fields \`{int64, bool, bool}\`. Its size is 16 bytes.
3. Print \`unsafe.Sizeof(Bad{})\` and \`unsafe.Sizeof(Good{})\`.`,
    hints: ["Define `Bad` with its `bool` fields around the `int64` field. Define `Good` with the `int64` field first.", "Print `unsafe.Sizeof(Bad{})` and `unsafe.Sizeof(Good{})` on one line.", "Write this line: `fmt.Println(unsafe.Sizeof(Bad{}), unsafe.Sizeof(Good{}))`. It prints `24 16`."],
    keyTakeaway: "Order struct fields from largest alignment to smallest alignment. This removes padding and uses less memory.",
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
