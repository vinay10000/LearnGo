import type { Lesson } from "@/types/curriculum";

export const MODULE_25_LESSONS: Lesson[] = [
  {
    id: "25-01",
    moduleId: "25-go-performance-optimization",
    title: "CPU Profiling",
    slug: "cpu-profiling",
    explanationMarkdown: `# CPU Profiling

CPU profiling measures where your program spends CPU time. It shows which functions use the most CPU time.

Guessing is often wrong. You might change a sorting helper while 80% of the CPU time goes to parsing JSON or compiling regular expressions. CPU profiling takes samples from your running goroutines. A goroutine is code that runs at the same time as other code. The profile shows the exact functions that use the most CPU time.

Go has a built-in CPU profiler in \`runtime/pprof\`. You start recording into an \`io.Writer\`. An \`io.Writer\` is a value that accepts bytes. You run your work. You stop the profiler when you are done:

\`\`\`go
var buf bytes.Buffer
if err := pprof.StartCPUProfile(&buf); err != nil {
	log.Fatal(err)
}
// Run the slow work here
pprof.StopCPUProfile()
\`\`\`

## How sampling works

The CPU profiler does not check every function call. Checking every call would slow your program and change the timings you measure. Instead, the Go runtime stops the process about 100 times per second (100 Hz). Each time, it records the call stack of every active goroutine. The call stack is the list of functions that are currently running inside each other.

Because the profiler takes samples, a run that lasts a few milliseconds may collect very few samples. You need enough work for a reliable picture. Use a few seconds of load or a tight benchmark loop. A benchmark loop runs the same code many times to measure its time.

> **Gotcha:** Only one CPU profile can run at a time in one process. If you call \`pprof.StartCPUProfile\` while another profile is active, it returns an error.

## How to read a CPU profile

You write the profile bytes to a file, for example \`cpu.prof\`. You inspect the file with \`go tool pprof cpu.prof\`. Two numbers matter most:

| Metric | Meaning | When to look at it |
| :--- | :--- | :--- |
| \`flat\` | Time spent inside the function itself | A tight math loop or hash function runs often |
| \`cum\` | Time spent in the function and in everything it calls | A top-level handler calls slow helper functions |

If a function has high \`cum\` time and low \`flat\` time, that function only calls other functions. Follow the \`cum\` chain down. Find the function with high \`flat\` time. That function is the code you need to make faster.

## When to profile in a test or in production

For one piece of code, run \`go test -cpuprofile=cpu.prof -bench=.\`. This profiles one benchmark. You do not change production code.

For live traffic, use \`net/http/pprof\`. It can capture a 30-second profile while real requests run.

Capture a profile before you change code. Capture another profile after the change. Without before-and-after numbers, you cannot know if the change helped.`,
    exercise: `Write code that records a CPU profile while a loop runs.

1. Create a \`bytes.Buffer\` named \`buf\`. Pass \`&buf\` to \`pprof.StartCPUProfile\`.
2. Run a loop that sums the numbers from \`0\` to \`9999\` into \`sum\`.
3. Call \`pprof.StopCPUProfile()\` after the loop finishes.
4. Print \`profile_bytes>0:<bool> sum=<value>\`. This confirms that the profile buffer is not empty.

\`\`\`
Expected output:
profile_bytes>0:true sum=49995000
\`\`\``,
    hints: [
      "Use the `runtime/pprof` package to record CPU samples into an `io.Writer`.",
      "Call `pprof.StartCPUProfile(&buf)` before the loop. Call `pprof.StopCPUProfile()` right after the loop.",
      "Print `fmt.Printf(\"profile_bytes>0:%v sum=%d\\n\", buf.Len() > 0, sum)` to match the expected output.",
    ],
    keyTakeaway:
      "Record a CPU profile before you make code faster because guesses about where CPU time goes are often wrong.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"runtime/pprof"
)

func main() {
	var buf bytes.Buffer
	_ = pprof.StartCPUProfile(&buf)
	sum := 0
	for i := 0; i < 10000; i++ {
		sum += i
	}
	pprof.StopCPUProfile()
	fmt.Printf("profile_bytes>0:%v sum=%d\\n", buf.Len() > 0, sum)
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"runtime/pprof"
)

func main() {
	var buf bytes.Buffer
	_ = pprof.StartCPUProfile(&buf)
	sum := 0
	for i := 0; i < 10000; i++ {
		sum += i
	}
	pprof.StopCPUProfile()
	fmt.Printf("profile_bytes>0:%v sum=%d\\n", buf.Len() > 0, sum)
}
`,
    tests: [{ id: "t1", description: "Prints profile_bytes>0:true", type: "stdout_contains", expected: "profile_bytes>0:true" }],
  },
  {
    id: "25-02",
    moduleId: "25-go-performance-optimization",
    title: "Memory Profiling",
    slug: "perf-memory-profiling",
    explanationMarkdown: `# Memory Profiling

Memory profiling shows which lines of code create objects on the heap and which lines keep those objects alive. The heap is the memory where objects live while your program uses them.

A Go service can show low CPU use and still crash with an out-of-memory error. It can also use 40% of its CPU just to run the garbage collector. The garbage collector (GC) frees heap memory that your program no longer uses.

You capture a heap snapshot in code with \`pprof.WriteHeapProfile\`:

\`\`\`go
var buf bytes.Buffer
if err := pprof.WriteHeapProfile(&buf); err != nil {
	log.Fatal(err)
}
\`\`\`

## Sample views in a heap profile

When you open a heap profile in \`go tool pprof\`, you can switch between four sample views. Each view answers a different question:

| Sample view | What it measures | Problem it helps you find |
| :--- | :--- | :--- |
| \`inuse_space\` | Bytes that are alive on the heap now | Memory leaks and out-of-memory crashes |
| \`inuse_objects\` | Number of objects that are alive now | Millions of small structs that stay alive |
| \`alloc_space\` | Total bytes allocated since the start | High GC CPU use |
| \`alloc_objects\` | Total objects allocated since the start | Many short-lived allocations |

If the memory use of your service (RSS) keeps rising until Kubernetes kills it, inspect \`inuse_space\`. RSS is the memory the operating system reports for the process. If memory stays level but GC pauses add delay, inspect \`alloc_space\`. A pause is time when the program waits while GC runs.

> **Why it matters:** \`alloc_space\` includes memory that GC has already freed. A function that creates and drops a 10 MB slice on every request barely shows in \`inuse_space\`. It dominates \`alloc_space\` and keeps the garbage collector busy.

## Why small allocations can be missing from a profile

The memory profiler also takes samples. By default, it records one sample for each 512 KB of allocations. You control this with \`runtime.MemProfileRate\`. One tiny allocation may not trigger a sample. Repeated allocations in a loop cross the limit fast and show correctly.

## How to get an accurate inuse_space snapshot

A heap profile reports what was alive at the last finished GC cycle. It also includes recent allocations. If you chase a memory leak in a test or an admin endpoint, call \`runtime.GC()\` right before \`pprof.WriteHeapProfile(&buf)\`.

Pick the view first. Use \`inuse_space\` for leaks. Use \`alloc_space\` for GC pressure.`,
    exercise: `Write code that captures a heap profile and reports if any profile bytes were written.

1. Declare a \`bytes.Buffer\` named \`buf\`.
2. Call \`pprof.WriteHeapProfile(&buf)\`. This writes the current heap profile into \`buf\`.
3. Print \`heap_profile=<bool>\`. Check whether \`buf.Len() > 0\`.

\`\`\`
Expected output:
heap_profile=true
\`\`\``,
    hints: [
      "Use the `runtime/pprof` package to capture a heap snapshot into a buffer.",
      "Call `pprof.WriteHeapProfile(&buf)`. Check `buf.Len() > 0`.",
      "Print the result with `fmt.Printf(\"heap_profile=%v\\n\", buf.Len() > 0)`.",
    ],
    keyTakeaway:
      "Use `inuse_space` to find memory leaks and `alloc_space` to reduce garbage collector CPU use.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"runtime/pprof"
)

func main() {
	var buf bytes.Buffer
	_ = pprof.WriteHeapProfile(&buf)
	fmt.Printf("heap_profile=%v\\n", buf.Len() > 0)
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"runtime/pprof"
)

func main() {
	var buf bytes.Buffer
	_ = pprof.WriteHeapProfile(&buf)
	fmt.Printf("heap_profile=%v\\n", buf.Len() > 0)
}
`,
    tests: [{ id: "t1", description: "Prints heap_profile=true", type: "stdout_exact", expected: "heap_profile=true" }],
  },
  {
    id: "25-03",
    moduleId: "25-go-performance-optimization",
    title: "Live Profiling with net/http/pprof",
    slug: "pprof",
    explanationMarkdown: `# Live Profiling with net/http/pprof

Live profiling lets you inspect a running service. You can view its CPU use, heap use, and goroutines. You do not need to restart the process.

Benchmarks on your laptop rarely reproduce production traffic spikes. A spike is a short period with much more traffic than normal. When a live service slows down, you need this live view.

Import \`net/http/pprof\` with a blank identifier (\`_\`). A blank import runs the package code but does not give you names to call. The package registers profiling endpoints on the default HTTP mux. The mux is the router that sends each URL to a handler.

\`\`\`go
import (
	"net/http"
	_ "net/http/pprof"
)

func main() {
	go func() {
		// Bind only to localhost or an internal admin port
		log.Println(http.ListenAndServe("127.0.0.1:6060", nil))
	}()
	// Start your public server on a separate mux
}
\`\`\`

## Endpoints you get with net/http/pprof

When the server runs, \`go tool pprof\` can fetch live profiles over HTTP:

| Endpoint | What it returns | Common CLI command |
| :--- | :--- | :--- |
| \`/debug/pprof/heap\` | Live heap allocations | \`go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap\` |
| \`/debug/pprof/profile?seconds=30\` | CPU profile for 30 seconds | \`go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/profile?seconds=30\` |
| \`/debug/pprof/goroutine?debug=2\` | Full stack dump of all goroutines | \`curl http://127.0.0.1:6060/debug/pprof/goroutine?debug=2\` |
| \`/debug/pprof/allocs\` | All past memory allocations | \`go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/allocs\` |

## How to keep pprof off the public port

The import \`_ "net/http/pprof"\` attaches the handlers to \`http.DefaultServeMux\`. You use \`http.DefaultServeMux\` when you pass \`nil\` to \`http.ListenAndServe\`. If your public API also uses \`http.DefaultServeMux\`, anyone on the internet can request \`/debug/pprof/\`.

> **Gotcha:** A public \`/debug/pprof/\` endpoint leaks internal symbol names, stack traces, and memory contents. It also lets attackers start expensive 30-second CPU profiles on demand.

Serve your public API on an explicit \`http.NewServeMux()\`. Bind \`pprof\` to \`127.0.0.1:6060\` or to a private admin network. In production, use port-forwarding when you need to inspect a pod. For example, use \`kubectl port-forward\`. A pod is one running copy of your application in Kubernetes.

Never attach \`net/http/pprof\` to a public-facing router.`,
    exercise: `Write code that prints the command for a live heap profile on an internal admin port.

1. Use \`fmt.Println\` to print the command that opens the \`pprof\` web UI on port \`:8081\`.
2. Point the command at \`http://127.0.0.1:6060/debug/pprof/heap\`.

\`\`\`
Expected output:
go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap
\`\`\``,
    hints: [
      "Use the `-http` flag with `go tool pprof`. It opens an interactive browser UI. Add the URL that returns the profile.",
      "Pass `-http=:8081`. Then pass the URL `http://127.0.0.1:6060/debug/pprof/heap`.",
      "Call `fmt.Println(\"go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap\")`.",
    ],
    keyTakeaway:
      "Bind `net/http/pprof` to `127.0.0.1` or an internal admin port and keep your public API on its own `http.ServeMux`.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap")
}
`,
    tests: [{ id: "t1", description: "Prints pprof command", type: "stdout_contains", expected: "go tool pprof" }],
  },
  {
    id: "25-04",
    moduleId: "25-go-performance-optimization",
    title: "Benchmarking",
    slug: "benchmarking",
    explanationMarkdown: `# Benchmarking

A benchmark measures how long an operation takes. It runs the operation many times and reports the average time.

Checking speed with \`time.Now()\` inside \`main\` once or twice gives noisy results. CPU frequency scaling, background operating system tasks, and garbage collection can change one run by 50%. CPU frequency scaling means the CPU changes its speed to save power. The \`testing\` package has a benchmark runner. It repeats your function until the timing is stable.

A benchmark function lives in a \`_test.go\` file. Its name starts with \`Benchmark\`. It takes \`*testing.B\`:

\`\`\`go
func BenchmarkJoin(b *testing.B) {
	for i := 0; i < b.N; i++ {
		var sb strings.Builder
		sb.Grow(100)
		for j := 0; j < 100; j++ {
			sb.WriteByte('a')
		}
		_ = sb.String()
	}
}
\`\`\`

## What the benchmark output columns mean

Run benchmarks with \`go test -bench=. -benchmem\`. The \`-benchmem\` flag adds allocation counts. An allocation is heap memory created for new data. Allocation counts often matter more than raw nanoseconds.

| Column | Meaning | Why you care |
| :--- | :--- | :--- |
| \`ns/op\` | Nanoseconds per iteration | Raw CPU speed |
| \`B/op\` | Bytes allocated per iteration | Memory use per run |
| \`allocs/op\` | Heap allocations per iteration | Work for the garbage collector |

One iteration is one run of the benchmark loop body.

## Common mistakes in benchmarks

Two mistakes ruin most Go benchmarks:

- **Measuring setup code.** If you build test data inside the benchmark, call \`b.ResetTimer()\` right before the \`for i := 0; i < b.N; i++\` loop. This excludes setup time.
- **Dead-code elimination.** If the compiler sees that you never use a return value, it may remove the whole call. Dead-code elimination means the compiler deletes code that has no effect. Assign the result to a package-level variable. In simple cases, \`_ = result\` works. A package-level variable is safer.

> **Rule of thumb:** Run benchmarks at least 5 times with \`-count=5\`. Compare the before and after files with \`benchstat old.txt new.txt\`. One run cannot separate a real speedup from noise. Noise is a change caused by random factors.

Measure allocations with time. Never trust one benchmark run.`,
    exercise: `Write code that uses a fast \`strings.Builder\` implementation with a pre-sized buffer.

1. Create a \`strings.Builder\` named \`b\`. Call \`b.Grow(100)\` to pre-allocate capacity.
2. Loop 100 times. Write \`'a'\` on each iteration with \`b.WriteByte('a')\`.
3. Print \`len: <value>\` with \`b.Len()\`.

\`\`\`
Expected output:
len: 100
\`\`\``,
    hints: [
      "Use the `Grow(n)` method on `strings.Builder`. It pre-allocates the internal buffer.",
      "Write `b.WriteByte('a')` inside a loop that runs 100 times. Then read `b.Len()`.",
      "Call `fmt.Println(\"len:\", b.Len())` to print `len: 100`.",
    ],
    keyTakeaway:
      "Run benchmarks with `-benchmem` and `-count=5`, and compare them with `benchstat` so noise does not fool you.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	var b strings.Builder
	b.Grow(100)
	for i := 0; i < 100; i++ {
		b.WriteByte('a')
	}
	fmt.Println("len:", b.Len())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	var b strings.Builder
	b.Grow(100)
	for i := 0; i < 100; i++ {
		b.WriteByte('a')
	}
	fmt.Println("len:", b.Len())
}
`,
    tests: [{ id: "t1", description: "Prints len: 100", type: "stdout_exact", expected: "len: 100" }],
  },
  {
    id: "25-05",
    moduleId: "25-go-performance-optimization",
    title: "Flame Graphs",
    slug: "flame-graphs",
    explanationMarkdown: `# Flame Graphs

A flame graph is a chart that shows where your program spends time. It turns thousands of stack samples into one chart. You can spot the biggest cost in seconds.

Text tables in \`pprof\` tell you which functions run often. They do not show the full picture. A function may be fast on its own. Twelve different places may still call it. The flame graph shows all callers together.

Go's \`pprof\` tool has a built-in web UI. The web UI has an interactive flame graph view. Launch it against any saved profile file:

\`\`\`bash
go tool pprof -http=:8081 cpu.prof
\`\`\`

When your browser opens, select **View > Flame Graph** from the top menu.

## How to read a flame graph

Each horizontal bar is one function on the call stack. The call stack is the list of functions that run inside each other at one moment.

| Visual feature | What it means | How to act |
| :--- | :--- | :--- |
| **Vertical axis** | Depth in the call stack | Top boxes are leaf functions. A leaf function calls no other measured function. Bottom boxes are callers |
| **Horizontal width** | Share of total CPU or memory | Wider boxes cost more. Narrow boxes are noise |
| **Flat top** | Time spent inside that function itself | Make this function faster or call it less often |
| **Left-to-right order** | Alphabetical grouping | Do not read left to right as a timeline |

## What to optimize first

Look for wide flat tops near the top of the stacks. Those are the leaf functions where the program spends its time. If \`runtime.mallocgc\` forms a wide flat top, allocation is the main cost. Allocation means creating heap memory for new data. If \`encoding/json.Unmarshal\` forms a wide flat top, JSON decoding is the main cost. Decoding means turning JSON text into Go values.

> **Why it matters:** A tall, narrow tower may look dramatic. If it is only 2% wide, faster code there barely changes your latency. Latency is the delay before a response. Chase width, not height.

Click any bar in the \`pprof\` flame graph to zoom in. You see the exact percentage of samples under that call path.

Follow the widest bars first. Ignore anything under a few percent.`,
    exercise: `Write code that prints the command that opens the \`pprof\` web UI for a saved profile.

1. Use \`fmt.Println\` to print the \`go tool pprof\` command.
2. Pass \`-http=:8081\` and the local file \`cpu.prof\`.

\`\`\`
Expected output:
go tool pprof -http=:8081 cpu.prof
\`\`\``,
    hints: [
      "Give `go tool pprof` the `-http` flag. It serves a web UI with flame graphs.",
      "Use `-http=:8081`. Then pass the profile filename `cpu.prof`.",
      "Call `fmt.Println(\"go tool pprof -http=:8081 cpu.prof\")`.",
    ],
    keyTakeaway:
      "In a flame graph, chase horizontal width, not stack height, because wide flat tops at the top are the best places to optimize.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go tool pprof -http=:8081 cpu.prof")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go tool pprof -http=:8081 cpu.prof")
}
`,
    tests: [{ id: "t1", description: "Prints pprof http command", type: "stdout_contains", expected: "-http=:8081" }],
  },
  {
    id: "25-06",
    moduleId: "25-go-performance-optimization",
    title: "Allocation Optimization",
    slug: "allocation-optimization",
    explanationMarkdown: `# Allocation Optimization

Allocation optimization means you reduce the heap memory your code creates. The heap is where objects live while your program uses them.

Every heap allocation costs you twice. First, the runtime finds memory and sets it to zero. Then, the garbage collector scans the memory and frees it. Cutting allocations in code that runs often lowers CPU use and the delay of the slowest requests.

When you append to a slice without a set capacity, Go starts small. It repeatedly allocates a bigger backing array. It copies the old elements. It discards the old array. The backing array is the memory that stores the slice elements.

\`\`\`go
// Bad: reallocates and copies multiple times as it grows to 100
var s []int
for i := 0; i < 100; i++ {
	s = append(s, i)
}

// Good: one allocation, zero copies
s := make([]int, 0, 100)
for i := 0; i < 100; i++ {
	s = append(s, i)
}
\`\`\`

## Three ways to cut allocations

| Technique | When to use it | What it saves |
| :--- | :--- | :--- |
| \`make([]T, 0, n)\` / \`make(map[K]V, n)\` | You know the final size at the start | Repeated growth of the array or map buckets, and the copies that growth needs |
| \`strings.Builder\` with \`Grow(n)\` | You build strings in a loop | Intermediate string copies |
| \`sync.Pool\` | You reuse temporary buffers across requests | Heap churn for large \`bytes.Buffer\` values |

Heap churn means you repeatedly create and free large amounts of heap memory.

> **Gotcha:** \`make([]int, 100)\` is not the same as \`make([]int, 0, 100)\`. The first form sets the length to 100 and fills it with zeroes. Then \`append\` adds elements at index 100 and forces a new allocation. For appending, use length 0 and capacity 100.

## Allocations that are easy to miss

Clean-looking Go code can still allocate:

- **Converting \`string\` to \`[]byte\` and back.** This copies the bytes. The copy does not happen only if the compiler proves that the result never escapes. Escaping means the value lives after the function returns.
- **Formatting with \`fmt.Sprintf\`.** It puts arguments into \`any\` values and allocates a new string every time. An \`any\` value can hold a value of any type.
- **Using \`sync.Pool\` without a reset.** Old data can leak. Huge buffers can stay in memory forever. Always call \`buf.Reset()\` before you return a buffer to the pool. Drop oversized buffers. Do not put them in the pool.

Pre-size slices and maps when you know the size. Reuse buffers in code that runs often.`,
    exercise: `Write code that collects 100 items in a slice with no reallocation.

1. Create a slice \`s\` of \`int\` with length \`0\` and capacity \`100\`. Use \`make([]int, 0, 100)\`.
2. Append the integers from \`0\` to \`99\` in a loop.
3. Print \`len=<len> cap=<cap>\`. This confirms that the capacity never grew.

\`\`\`
Expected output:
len=100 cap=100
\`\`\``,
    hints: [
      "For a slice, `make` takes three arguments: the type, the initial length, and the initial capacity.",
      "Initialize the slice before the loop with `s := make([]int, 0, 100)`.",
      "Print the final length and capacity with `fmt.Printf(\"len=%d cap=%d\\n\", len(s), cap(s))`.",
    ],
    keyTakeaway:
      "Pre-size slices and maps with `make(..., 0, n)` to stop repeated reallocations and copies.",
    starterCode: `package main

import "fmt"

func main() {
	s := make([]int, 0, 100)
	for i := 0; i < 100; i++ {
		s = append(s, i)
	}
	fmt.Printf("len=%d cap=%d\\n", len(s), cap(s))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := make([]int, 0, 100)
	for i := 0; i < 100; i++ {
		s = append(s, i)
	}
	fmt.Printf("len=%d cap=%d\\n", len(s), cap(s))
}
`,
    tests: [{ id: "t1", description: "Prints len=100 cap=100", type: "stdout_exact", expected: "len=100 cap=100" }],
  },
  {
    id: "25-07",
    moduleId: "25-go-performance-optimization",
    title: "Garbage Collector Tuning",
    slug: "garbage-collector-tuning",
    explanationMarkdown: `# Garbage Collector Tuning

Garbage collector tuning means you set how much CPU time and memory the garbage collector (GC) uses. The garbage collector frees heap memory that your program no longer uses.

Go's garbage collector runs on its own. It trades a little CPU time to keep memory use bounded. By default, it lets the live heap double before it starts the next collection cycle. Live heap memory is memory that holds data your program still uses. This default works for most apps. It fails when a container hits its memory limit and is killed. It also fails when GC runs so often that it uses too much CPU.

You control the CPU-versus-RAM tradeoff with two environment variables. You can also use their \`runtime/debug\` functions:

| Setting | Default | What it controls |
| :--- | :--- | :--- |
| \`GOGC\` / \`debug.SetGCPercent\` | \`100\` | Heap growth percentage before the next GC |
| \`GOMEMLIMIT\` / \`debug.SetMemoryLimit\` | Off (unlimited) | Soft total memory limit for the Go runtime |

## How GOGC trades RAM for CPU

With \`GOGC=100\`, a live heap of 100 MB after GC reaches 200 MB before the next GC starts. With \`GOGC=200\`, the heap can grow to 300 MB. GC CPU work falls by about half. You pay with extra RAM. With \`GOGC=50\`, you save RAM. The collector runs twice as often. With \`GOGC=off\`, automatic GC is off.

## How GOMEMLIMIT works with containers

Before Go 1.19, a higher \`GOGC\` in a 512 MB container was risky. A traffic spike could push the heap past the container limit. The kernel then kills the process with an out-of-memory (OOM) kill. \`GOMEMLIMIT\` sets a soft memory limit. For example, set \`GOMEMLIMIT=450MiB\` in a 512 MiB container.

When memory nears \`GOMEMLIMIT\`, the runtime runs GC more aggressively to stay under the limit. You can pair a higher \`GOGC\` (such as \`200\` or \`off\`) with \`GOMEMLIMIT\`. You use the available RAM during normal load. You do not crash during spikes.

> **Gotcha:** \`GOMEMLIMIT\` is a soft limit, not a hard wall. If your live data truly exceeds \`GOMEMLIMIT\`, the runtime can spend most of its time running GC. Leave 10% to 20% below your container's hard cgroup limit. The cgroup limit is the hard memory limit the container system enforces.

Fix allocations you do not need first. Then use \`GOMEMLIMIT\` and \`GOGC\` to match the RAM budget of your container.`,
    exercise: `Write code that reads the current \`GOGC\` percentage with the \`runtime/debug\` package.

1. Call \`debug.SetGCPercent(100)\`. This sets \`GOGC\` to \`100\` and returns the previous value.
2. Store the returned integer in \`prev\`.
3. Print \`gogc=<value>\`.

\`\`\`
Expected output:
gogc=100
\`\`\``,
    hints: [
      "Use the `runtime/debug` package. Its `SetGCPercent` function reads and updates `GOGC` at runtime.",
      "Call `debug.SetGCPercent(100)`. It returns the previous GC target percentage. The default is `100`.",
      "Capture the result with `prev := debug.SetGCPercent(100)`. Print it with `fmt.Printf(\"gogc=%d\\n\", prev)`.",
    ],
    keyTakeaway:
      "Cut allocations first, then pair `GOMEMLIMIT` with `GOGC` to trade spare RAM for less GC CPU without risking OOM kills.",
    starterCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	prev := debug.SetGCPercent(100)
	fmt.Printf("gogc=%d\\n", prev)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime/debug"
)

func main() {
	prev := debug.SetGCPercent(100)
	fmt.Printf("gogc=%d\\n", prev)
}
`,
    tests: [{ id: "t1", description: "Prints gogc=100", type: "stdout_exact", expected: "gogc=100" }],
  },
  {
    id: "25-08",
    moduleId: "25-go-performance-optimization",
    title: "Goroutine leak detection",
    slug: "goroutine-leak-detection",
    explanationMarkdown: `# Goroutine leak detection

A goroutine leak is a goroutine that never exits. A goroutine is code that runs at the same time as other code. A blocked goroutine stays alive and keeps memory in use.

A goroutine that blocks forever on an unbuffered channel never exits. An unbuffered channel has no space to hold values, so a send waits until a receive happens. The stack of the goroutine starts at 2 KB and stays live. Every object it references also stays on the heap. If a hundred blocked goroutines build up over time, memory use grows slowly. Kubernetes eventually kills the service.

The simplest way to spot leaks is \`runtime.NumGoroutine()\`. It returns the number of goroutines that run now. Capture the count before an operation. Run the operation. Check if the count returned to the first value.

\`\`\`go
before := runtime.NumGoroutine()
// ... run the operation
after := runtime.NumGoroutine()
fmt.Println("delta:", after-before)
\`\`\`

## Why a goroutine can block forever

The two most common causes are these:

- An unbuffered channel send with nobody to receive.
- A goroutine that waits on \`context.Done()\` that never fires. This happens when nobody cancels the parent context.

\`\`\`go
// Classic leak: goroutine sends to ch, but nobody receives
ch := make(chan int)
go func() {
    ch <- 1 // blocks forever if nobody reads
}()
\`\`\`

The goroutine in the code above never exits. Each request that runs this code adds one more blocked goroutine.

## Ways to stop goroutine leaks

| Habit | How it helps |
| :--- | :--- |
| Pass a \`context.Context\` to every goroutine | Cancel it and the loop in the goroutine exits |
| Use \`select\` with \`ctx.Done()\` | A cancelled context unblocks a waiting goroutine |
| Close the channel when producers are done | Goroutines that range over the channel exit when the channel closes |

A producer is code that sends values. To range over a channel means to read values from it in a loop.

> **Why it matters:** A goroutine leak usually starts with no visible effect. The count grows by one or two per request. Nobody notices until the service has run for days. A test that catches leaks costs little.

## Use goleak to find leaks in tests

The \`uber-go/goleak\` package wraps every test function. It records goroutine stacks before the test and after the test. It fails the test if a goroutine from the test body still runs at the end. Add it in one line. A leak becomes a failing test instead of a production incident.

Every goroutine you start must have a clear exit. Use a cancelled context, a closed channel, or a timeout.`,
    exercise: `Write code that checks the goroutine count before and after a short-lived goroutine finishes.

1. Record the count with \`before := runtime.NumGoroutine()\`.
2. Create a done channel. Start a goroutine that closes the channel.
3. Receive from the channel. This waits until the goroutine finishes.
4. Record the count again with \`after := runtime.NumGoroutine()\`.
5. Print \`baseline_ok=<bool>\`. It is true when the count returns to the first value.`,
    hints: [
      "Use `runtime.NumGoroutine()` to read the goroutine count before and after the goroutine runs.",
      "Use a channel named `done` to wait. The goroutine closes it, and `main` receives from it.",
      "Print the check with `fmt.Printf(\"baseline_ok=%v\\n\", after <= before+1)`.",
    ],
    keyTakeaway:
      "Every goroutine you start must have a clear exit, such as a cancelled context or a closed channel.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	before := runtime.NumGoroutine()
	done := make(chan struct{})
	go func() { close(done) }()
	<-done
	after := runtime.NumGoroutine()
	fmt.Printf("baseline_ok=%v\\n", after <= before+1)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	before := runtime.NumGoroutine()
	done := make(chan struct{})
	go func() { close(done) }()
	<-done
	after := runtime.NumGoroutine()
	fmt.Printf("baseline_ok=%v\\n", after <= before+1)
}
`,
    tests: [{ id: "t1", description: "Prints baseline_ok=true", type: "stdout_exact", expected: "baseline_ok=true" }],
  },
  {
    id: "25-09",
    moduleId: "25-go-performance-optimization",
    title: "Lock contention",
    slug: "lock-contention",
    explanationMarkdown: `# Lock contention

Lock contention means goroutines spend time waiting for the same lock instead of doing work. A mutex is a lock. Only one goroutine can hold it at a time.

When every goroutine in your service shares one global mutex, all cores run in serial. Serial means one after another, not at the same time. On a multi-core machine, this lock is the limit on throughput. Throughput is the amount of work the program finishes per second.

You can confirm contention with \`go test -bench=. -cpuprofile=cpu.prof\`. If \`sync.(*Mutex).Lock\` appears near the top of the \`cum\` column, the program spends much time waiting to get the lock. The \`cum\` column shows time in a function and in everything it calls.

| Technique | When to use it | Contention reduction |
| :--- | :--- | :--- |
| **Sharded mutexes** | State that uses keys, such as a cache or a rate limiter | About 1/N of the first value |
| **\`sync/atomic\`** | Simple counters and flag values | Zero lock overhead |
| **\`sync.RWMutex\`** | State that is read often and changes rarely | Writers wait. Readers run at the same time |
| **Channels** | Producer-consumer pipelines | No mutex needed |

A rate limiter limits how often a key can act. A pipeline passes work from one stage to the next.

## How sharding works

Sharding splits one lock into N separate locks. N is the number of shards. Use a hash of the key to pick one shard. A hash is a number made from the key. Each shard has its own mutex:

\`\`\`go
type Shard struct {
    mu sync.Mutex
    n  int
}

shards := make([]Shard, 4)
key := 7
s := &shards[key%4] // goroutines with different keys go to different shards
s.mu.Lock()
s.n++
s.mu.Unlock()
\`\`\`

With 4 shards, four goroutines that use different shards never wait for the same lock.

## When to use sync/atomic

\`sync/atomic\` operations are hardware instructions. The CPU runs them without software-level locking:

\`\`\`go
var count int64
atomic.AddInt64(&count, 1) // no mutex, no context switch
\`\`\`

> **Rule of thumb:** Use \`sync/atomic\` for a counter or a single flag. Use a sharded mutex for a map of counters or a rate limiter with state for each key. Use an \`RWMutex\` for config that is read thousands of times per second but changes once a minute.

Contention is easy to miss on a laptop with one or two cores. Always benchmark on a machine with the same core count as your production target.`,
    exercise: `Write code that uses a 4-shard counter. Each shard has its own \`sync.Mutex\`.

1. Create a slice of 4 shards with \`shards := make([]Shard, 4)\`.
2. For each key from \`0\` to \`7\`, pick shard \`k % 4\`. Lock only that shard. Add 1 to its count. Unlock it.
3. Add the counts from all shards into \`total\`.
4. Print \`total: <value>\`.`,
    hints: [
      "Use a slice of 4 `Shard` values. Each `Shard` has its own `sync.Mutex` and its own count.",
      "Pick the shard with `idx := key % 4`. Lock only `shards[idx].mu`.",
      "Get the shard with `s := &shards[k%4]`. Then lock `s.mu`, add 1 to `s.n`, and unlock `s.mu`.",
    ],
    keyTakeaway:
      "Use `hash(key) % N` sharded locks or `sync/atomic` to remove the one-mutex slowdown on multi-core CPUs.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

type Shard struct {
	mu sync.Mutex
	n  int
}

func main() {
	shards := make([]Shard, 4)
	for k := 0; k < 8; k++ {
		s := &shards[k%4]
		s.mu.Lock()
		s.n++
		s.mu.Unlock()
	}
	total := 0
	for i := range shards {
		total += shards[i].n
	}
	fmt.Println("total:", total)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

type Shard struct {
	mu sync.Mutex
	n  int
}

func main() {
	shards := make([]Shard, 4)
	for k := 0; k < 8; k++ {
		s := &shards[k%4]
		s.mu.Lock()
		s.n++
		s.mu.Unlock()
	}
	total := 0
	for i := range shards {
		total += shards[i].n
	}
	fmt.Println("total:", total)
}
`,
    tests: [{ id: "t1", description: "Prints total: 8", type: "stdout_exact", expected: "total: 8" }],
  },
  {
    id: "25-10",
    moduleId: "25-go-performance-optimization",
    title: "Efficient data structures",
    slug: "efficient-data-structures",
    explanationMarkdown: `# Efficient data structures

An efficient data structure stores and finds data with little time and memory use. The Go standard library has slices, maps, channels, and containers in \`container/*\`.

Before you use a linked list or a tree, consider how the CPU accesses memory. Modern CPUs expect code to access memory in order. A slice stores values next to each other in one block. This is called contiguous storage. A contiguous slice is often faster than a pointer-chasing structure. Pointer-chasing means you follow a pointer to the next value in another place. A slice can be faster even when its theoretical complexity is worse. Complexity describes how work grows as the data grows.

The reason is the CPU cache. The cache is fast memory inside the CPU. When you access \`s[0]\`, the CPU fetches a cache line of 64 bytes from main memory. A cache line is one block of memory the CPU loads at a time. The same load also brings \`s[1]\` through \`s[7]\` for 8-byte values. The next accesses cost almost nothing. A linked list node stores a pointer to the next node. Follow that pointer and you trigger another trip to main memory. This is a cache miss: the CPU does not find the data in its fast cache.

| Structure | Access pattern | Good fit | Poor fit |
| :--- | :--- | :--- | :--- |
| \`[]T\` (slice) | In order, or random by index | Most problems with up to tens of thousands of elements | Very large sorted sets that need log-N insert |
| \`map[K]V\` | Random by key | Lookup and deduplication | Ordered iteration. A map gives no guaranteed order |
| \`container/heap\` | Priority queue | Scheduling and top-N problems | General iteration |
| \`container/list\` | Doubly linked list | Rarely faster than a slice in practice | Most use cases |

Deduplication means you remove duplicate values. A priority queue returns the most important item first.

## Use slices of values, not slices of pointers

A \`[]Point\` stores a small struct by value. By value means the slice stores a copy of each struct. All the data sits inline in one block of memory. A \`[]*Point\` stores pointers. Each point lives at a separate heap location. Follow N pointers and you pay N cache misses.

If your struct is small (under 32-64 bytes), pass and store it by value. The copy cost is usually far less than the cost of following a pointer.

> **Why it matters:** A benchmark on a laptop may hide the real bottleneck. Add \`-benchmem\` to see allocation counts. Profile on a machine with many cores and realistic load before you conclude that a data structure is fast enough.

## Maps do not keep insertion order

If your program relies on iteration of a map in a specific order, sort the keys first. This is a design choice, not a limit to work around. It removes per-operation ordering overhead. Per-operation overhead is extra work added to each lookup. Most code only needs fast key lookups.

Pick the simplest structure that fits the access pattern. Add complexity only when a benchmark with realistic data shows a clear improvement.`,
    exercise: `Write code that fills a slice with 1,000 contiguous \`int\` values and sums them.

1. Allocate the slice with \`make([]int, 1000)\`.
2. Fill each index with its own index value.
3. Sum all values in a loop.
4. Print \`sum=499500\`.`,
    hints: [
      "Allocate the slice with `make([]int, 1000)`.",
      "Fill the slice and sum it in range loops over the indices and values.",
      "Print the result with `fmt.Printf(\"sum=%d\\n\", sum)`.",
    ],
    keyTakeaway:
      "Contiguous slices of value structs are often faster than pointer-chasing structures and maps for small and medium data because the CPU cache holds nearby values.",
    starterCode: `package main

import "fmt"

func main() {
	s := make([]int, 1000)
	for i := range s {
		s[i] = i
	}
	sum := 0
	for _, v := range s {
		sum += v
	}
	fmt.Printf("sum=%d\\n", sum)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := make([]int, 1000)
	for i := range s {
		s[i] = i
	}
	sum := 0
	for _, v := range s {
		sum += v
	}
	fmt.Printf("sum=%d\\n", sum)
}
`,
    tests: [{ id: "t1", description: "Prints sum=499500", type: "stdout_exact", expected: "sum=499500" }],
  },
  {
    id: "25-11",
    moduleId: "25-go-performance-optimization",
    title: "Compiler optimizations",
    slug: "compiler-optimizations",
    explanationMarkdown: `# Compiler optimizations

Compiler optimizations are improvements the compiler makes when it builds your code. With \`go build\`, the compiler does more than translate Go to machine code. It removes redundant work. It deletes dead code. It restructures loops to run faster. If you know what the compiler does for free, you can write clear code and avoid patterns that block these improvements.

Four optimizations matter most for Go performance:

| Optimization | What it does | How to verify |
| :--- | :--- | :--- |
| Bounds Check Elimination (BCE) | Removes redundant slice index checks | \`go build -gcflags="-d=ssa/check_bce/debug=1"\` |
| Escape analysis | Keeps values on the stack instead of the heap | \`go build -gcflags="-m"\` |
| Inlining | Copies small function bodies to each call site | \`go build -gcflags="-m"\` shows "inlining call to" |
| Profile-Guided Optimization (PGO) | Uses a CPU profile to specialize code that runs often | \`go build -pgo=default.pgo\` |

The stack is memory for the current function. A call site is the place in code that calls a function.

## What Bounds Check Elimination does

Every \`s[i]\` access in Go includes a runtime bounds check. The check panics if \`i\` is out of range. These checks protect you from memory corruption. They also cost a comparison and a branch on every access.

The compiler removes redundant checks when it can prove the index is always valid. A hint like \`_ = s[len(s)-1]\` before a loop tells the compiler that the slice has the required length. The checks inside the loop body are then removed:

\`\`\`go
func sumFirst2(s []int) int {
    _ = s[1]       // BCE hint: proves s has at least 2 elements
    return s[0] + s[1] // both checks eliminated
}
\`\`\`

## What Profile-Guided Optimization does

Go 1.21 added PGO support. You collect a CPU profile from your production binary. You feed that profile back to the compiler on the next build. The compiler uses the profile to inline functions that run often in real traffic, not only in benchmarks. It specializes interface calls that go to the same concrete type again and again. It optimizes code paths that actually run.

\`\`\`bash
# 1. Collect a 30-second profile from production
curl -o default.pgo http://localhost:6060/debug/pprof/profile?seconds=30

# 2. Build with PGO (the compiler reads default.pgo automatically)
go build -pgo=default.pgo ./cmd/api
\`\`\`

The name \`default.pgo\` is special. When a file with that name exists in the main package directory, \`go build\` uses it without the flag.

> **Why it matters:** In other languages, PGO needs complex toolchain changes. In Go, PGO needs one flag. A real production profile captures actual call patterns. A synthetic benchmark cannot replicate those patterns. Synthetic means made for a test, not from real traffic.

## What the -m flag output tells you

Lines that say \`moved to heap\` mean an allocation you may not have expected. Lines that say \`inlining call to\` confirm that a function was inlined. Lines that say \`does not escape\` confirm that a value stayed on the stack. These are the three outcomes to watch.

Run \`go build -gcflags="-m=2"\` for the full picture. Or use \`-gcflags="-m" ./path/to/package\` to focus on one package. This stops output from dependencies from hiding your code.

Write clear code. Check escape analysis before you assume something allocates. Add a production CPU profile as \`default.pgo\` once your service runs.`,
    exercise: `Write code that sums the first two slice elements with a bounds check hint.

1. Write a function that returns \`0\` if the slice has fewer than 2 elements.
2. Add the hint \`_ = s[1]\` before you index \`s[0]\` and \`s[1]\`.
3. Return \`s[0] + s[1]\`.
4. Print the result for the slice \`[]int{10, 20}\`.`,
    hints: [
      "Check `if len(s) < 2` first. Return `0` in that case.",
      "Add the hint `_ = s[1]` after the check. Then index `s[0]` and `s[1]`.",
      "Return the sum with `return s[0] + s[1]`.",
    ],
    keyTakeaway:
      "In Go 1.21 and later, add a production CPU profile as `default.pgo` for a 2 to 7% CPU improvement.",
    starterCode: `package main

import "fmt"

func sumFirstTwo(s []int) int {
	if len(s) < 2 {
		return 0
	}
	_ = s[1] // BCE hint
	return s[0] + s[1]
}

func main() {
	fmt.Println(sumFirstTwo([]int{10, 20}))
}
`,
    solutionCode: `package main

import "fmt"

func sumFirstTwo(s []int) int {
	if len(s) < 2 {
		return 0
	}
	_ = s[1]
	return s[0] + s[1]
}

func main() {
	fmt.Println(sumFirstTwo([]int{10, 20}))
}
`,
    tests: [{ id: "t1", description: "Prints 30", type: "stdout_exact", expected: "30" }],
  },
  {
    id: "25-12",
    moduleId: "25-go-performance-optimization",
    title: "Inlining",
    slug: "inlining",
    explanationMarkdown: `# Inlining

Inlining means the compiler copies a function body into each call site. A call site is the place in code that calls the function. The call itself is removed.

A function call in Go is not free. The compiler saves the current function state on the stack. It jumps to the callee code. It copies arguments and return values. It jumps back and restores state. For tiny helper functions that run millions of times per second, this overhead adds up.

Go's compiler removes this overhead for small functions. It copies the function body directly into every call site:

\`\`\`go
// Before inlining: a function call
result := add(a, b)

// After inlining: the call is gone
result := a + b
\`\`\`

The program behaves the same. The function still exists in the source code. The compiler still type-checks it. In the generated machine code, there is no call instruction.

## Which functions can be inlined

The compiler assigns an inlining cost to each function. The cost is based on the number of AST nodes in the function. AST nodes are the pieces of the parsed code. Functions with a cost of 80 or below can be inlined. The exact threshold can change between Go versions. Check it with \`go build -gcflags="-m" ./...\`.

These things stop inlining:

| Reason | Example |
| :--- | :--- |
| Function is too large | A 100-line function that does multiple things |
| Function contains a \`defer\` statement | Deferred cleanup adds runtime bookkeeping |
| Function calls through an interface | The concrete type is not known at compile time |
| Function uses the \`//go:noinline\` directive | The author disabled inlining |

## Why inlining helps other optimizations

When a function body is inlined into its call site, the compiler sees the caller variables and the callee logic together. It can then run more passes. Escape analysis decides if a local variable can stay on the stack. Constant folding computes an expression at compile time if it can. These added optimizations are often larger than the call overhead saving.

> **Rule of thumb:** Keep helper functions small and self-contained if they run often. A function that returns one expression or does one comparison is a good candidate for inlining. Split large functions that mix concerns into focused pieces. The code is clearer either way.

Inlining is automatic. Write clear, focused functions. Let the compiler decide.`,
    exercise: `Write a tiny helper function \`fastMin(a, b int) int\` that the compiler can inline.

1. Keep the function body to one comparison. Return \`a\` if \`a < b\`. Otherwise return \`b\`.
2. Print \`fastMin(9, 4)\`.`,
    hints: [
      "Keep `fastMin` small. Use one `if a < b` check and return the smaller value.",
      "Return `a` when `a < b`. Return `b` in all other cases.",
      "Use the exact body `if a < b { return a }` followed by `return b`.",
    ],
    keyTakeaway:
      "Keep helper functions on often-run code small and simple so the compiler inlines them on its own.",
    starterCode: `package main

import "fmt"

func fastMin(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func main() {
	fmt.Println(fastMin(9, 4))
}
`,
    solutionCode: `package main

import "fmt"

func fastMin(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func main() {
	fmt.Println(fastMin(9, 4))
}
`,
    tests: [{ id: "t1", description: "Prints 4", type: "stdout_exact", expected: "4" }],
  },
  {
    id: "25-13",
    moduleId: "25-go-performance-optimization",
    title: "Escape analysis",
    slug: "perf-escape-analysis",
    explanationMarkdown: `# Escape analysis

Escape analysis is a compiler pass that decides where each value lives. A value has two possible homes. It can live on the stack of the current goroutine. It can live on the heap. The stack is memory for the current function. The heap is shared memory for objects that live longer.

Stack memory is almost free. The compiler adjusts the stack pointer once at function entry. Heap memory costs more. The allocator must find a free block and initialize it. The garbage collector must later reclaim it.

If a variable never outlives its function, it can stay on the stack. If code outside the function might read or write it after the function returns, it escapes to the heap. Escape means the value moves to the heap because it may be used after the function ends.

\`\`\`go
func stackOnly() Point {
    p := Point{X: 3, Y: 4}
    return p // copy is returned, p itself stays on the stack
}

func heapAlloc() *Point {
    p := Point{X: 3, Y: 4}
    return &p // address returned: p escapes to heap
}
\`\`\`

## What makes a value move to the heap

| Cause | Example |
| :--- | :--- |
| You return a pointer to a local variable | \`return &p\` |
| You store a local value into an interface | \`var r io.Reader = myBuf\` |
| You send a local value to a goroutine or channel | \`ch <- &p\` |
| You pass a local variable to a function that stores it | Any function that holds the pointer past the call |

## How to read escape analysis output

Run \`go build -gcflags="-m" ./...\` to see every allocation decision the compiler made. Lines that say \`moved to heap\` are heap allocations. Lines that say \`inlining call to\` show successful inlining.

\`\`\`bash
go build -gcflags="-m=2" main.go 2>&1 | head -20
\`\`\`

> **Why it matters:** A function that creates thousands of small objects per second may do thousands of heap allocations. The GC then stays busy. Returning a value instead of a pointer often turns a heap allocation into a stack allocation. GC overhead is then zero.

## When to return a value and when to return a pointer

Returning a \`Point\` by value copies 16 bytes. That copy is cheaper than a heap allocation, a pointer follow on every access, and a GC scan later. Use a pointer when the struct is large (over 100 bytes, for example) and you copy it often. Use a pointer when the caller must change the original value. Use a pointer when \`nil\` is a valid state. For small data-only types, return by value. It is faster and simpler.`,
    exercise: `Write code that returns a small \`Point{X, Y int}\` by value and prints it.

1. Define the struct \`Point\` with fields \`X\` and \`Y\`.
2. Write a function that returns a \`Point\` value, not a \`*Point\` pointer.
3. Call the function with \`3\` and \`4\`.
4. Print the result as \`(3,4)\`.`,
    hints: [
      "Return a `Point` value, not a `*Point` pointer.",
      "Build the value with `Point{X: x, Y: y}` and return it.",
      "Print the fields with `fmt.Printf(\"(%d,%d)\\n\", p.X, p.Y)`.",
    ],
    keyTakeaway:
      "Return small structs by value to keep them on the stack and avoid garbage collector work.",
    starterCode: `package main

import "fmt"

type Point struct{ X, Y int }

func makePoint(x, y int) Point { return Point{X: x, Y: y} }

func main() {
	p := makePoint(3, 4)
	fmt.Printf("(%d,%d)\\n", p.X, p.Y)
}
`,
    solutionCode: `package main

import "fmt"

type Point struct{ X, Y int }

func makePoint(x, y int) Point { return Point{X: x, Y: y} }

func main() {
	p := makePoint(3, 4)
	fmt.Printf("(%d,%d)\\n", p.X, p.Y)
}
`,
    tests: [{ id: "t1", description: "Prints (3,4)", type: "stdout_exact", expected: "(3,4)" }],
  },
  {
    id: "25-14",
    moduleId: "25-go-performance-optimization",
    title: "Performance testing",
    slug: "performance-testing",
    explanationMarkdown: `# Performance testing

Performance testing measures how fast your code and your service run. You use two kinds of tests. A micro-benchmark measures one isolated operation, such as how long it takes to parse a UUID string. A load test measures your whole service under realistic concurrency. Concurrency means many requests at the same time. A load test uses real HTTP requests, a realistic mix of endpoints, think time, concurrent connections, and backend latency. Think time is the pause between requests. Backend latency is the delay from databases and other services.

You need both tests. A micro-benchmark can tell you that \`strings.Builder\` is faster than string concatenation in your case. Only a load test can tell you if that improvement matters when the network, database, and GC all run at the same time.

## Which percentile to report

A percentile shows the value at or below which a given percent of requests fall. Averages hide outliers. An outlier is a result far from the rest. If 99 of 100 requests take 5 ms and one takes 2000 ms, the average is 25 ms. The dashboard looks fine. The 1% of users with the slow request wait two seconds. Report percentiles instead:

| Metric | What it tells you |
| :--- | :--- |
| p50 (median) | The experience of a typical user |
| p95 | The experience of your top 5% of slow requests |
| p99 | The experience of your most affected users |
| p99.9 (p999) | Tail-latency budget for SLA agreements |

Tail latency is the delay of the slowest requests. An SLA is a service level agreement. It is the performance promise you make to users.

## How to run a Go benchmark

One benchmark run is not reliable. Use \`-count=5\` to run five separate measurements. Compare them with \`benchstat\`:

\`\`\`bash
go test -bench=BenchmarkJoin -benchmem -count=5 > before.txt
# make your change
go test -bench=BenchmarkJoin -benchmem -count=5 > after.txt
benchstat before.txt after.txt
\`\`\`

\`benchstat\` reports if the difference is statistically significant. Significant means the difference is likely real and not caused by chance. It also reports the confidence interval. The confidence interval is the range in which the true difference most likely falls.

> **Gotcha:** \`b.ResetTimer()\` excludes setup time from the benchmark. Without it, a large test fixture built inside the benchmark loop inflates the timing. It also hides the real cost of the operation. A test fixture is the test data and setup code.

## Load test tools for Go services

\`vegeta\` and \`k6\` are both written in Go. Each can generate thousands of requests per second from one machine. Point the tool at your running service. Set a request rate and a duration. Read the percentile report.

Profile first to find the bottleneck. Benchmark to verify the fix. Load test to confirm the improvement survives production traffic.`,
    exercise: `Write code that computes p95 latency from a sorted slice of 20 latencies in milliseconds.

1. Put the 20 latencies in a sorted slice.
2. Compute the index with \`int(0.95*float64(len(latencies))) - 1\`. That index holds the p95 value.
3. Print the result as \`p95=<value>ms\`.`,
    hints: [
      "The slice is already sorted. Use the index formula `latencies[int(0.95*float64(len(latencies)))-1]`.",
      "For 20 values, that index is 18. The value there is `latencies[18]`.",
      "Print the result with `fmt.Printf(\"p95=%dms\\n\", p95)`.",
    ],
    keyTakeaway:
      "Use p95 and p99 latency under load to see spikes that averages hide, such as spikes from garbage collection or lock contention.",
    starterCode: `package main

import "fmt"

func main() {
	lat := []int{5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 25, 40, 85}
	p95 := lat[int(0.95*float64(len(lat)))-1]
	fmt.Printf("p95=%dms\\n", p95)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	lat := []int{5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 25, 40, 85}
	p95 := lat[int(0.95*float64(len(lat)))-1]
	fmt.Printf("p95=%dms\\n", p95)
}
`,
    tests: [{ id: "t1", description: "Prints p95=40ms", type: "stdout_exact", expected: "p95=40ms" }],
  },
];
