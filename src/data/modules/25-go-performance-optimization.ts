import type { Lesson } from "@/types/curriculum";

export const MODULE_25_LESSONS: Lesson[] = [
  {
    id: "25-01",
    moduleId: "25-go-performance-optimization",
    title: "CPU Profiling",
    slug: "cpu-profiling",
    explanationMarkdown: `# CPU Profiling

When an API endpoint gets slow, guessing where the CPU time goes is almost always wrong. You might rewrite a sorting helper while 80% of the CPU is actually spent parsing JSON or compiling regexes. CPU profiling samples your running goroutines and shows you the exact functions burning your cores.

Go includes a built-in CPU profiler in \`runtime/pprof\`. You start recording into an \`io.Writer\`, run your workload, and stop the profiler when you are done:

\`\`\`go
var buf bytes.Buffer
if err := pprof.StartCPUProfile(&buf); err != nil {
	log.Fatal(err)
}
// Run the slow work here
pprof.StopCPUProfile()
\`\`\`

## How sampling works under the hood

Go's CPU profiler does not instrument every function call. Instrumentation would slow your program down and distort the timings you are trying to measure. Instead, the runtime interrupts the process roughly 100 times per second (100 Hz) and records the call stack of every active goroutine.

Because it is statistical sampling, short runs of a few milliseconds may collect very few samples. You need enough work for the profiler to build a reliable picture, usually a few seconds of load or a tight benchmark loop.

> **Gotcha:** Only one CPU profile can run at a time in a single process. Calling \`pprof.StartCPUProfile\` while another profile is already active returns an error.

## Reading what the profile tells you

Once you write the profile bytes to a file (like \`cpu.prof\`), you inspect it with \`go tool pprof cpu.prof\`. Two numbers matter most:

| Metric | Meaning | When to look at it |
| :--- | :--- | :--- |
| \`flat\` | Time spent inside the function itself | A tight math loop or hash function is hot |
| \`cum\` | Time spent in the function and everything it calls | A high-level handler is calling slow helpers |

A function with high \`cum\` and low \`flat\` is just the caller. Follow the \`cum\` chain down until you find the function with high \`flat\` time. That is the code you actually need to speed up.

## When to profile in tests vs production

For isolated code, run \`go test -cpuprofile=cpu.prof -bench=.\` to profile a single benchmark without touching production code. For live traffic, use \`net/http/pprof\` to capture a 30-second window while real requests hit your server.

Always capture a profile before changing code, and capture another one after. Without before-and-after numbers, you are just hoping your change helped.`,
    exercise: `Your team suspects a tight summation loop is taking measurable work, and you want to verify that \`runtime/pprof\` captures CPU profile bytes during execution.

1. Create a \`bytes.Buffer\` named \`buf\` and pass \`&buf\` to \`pprof.StartCPUProfile\`.
2. Run the loop summing \`0\` through \`9999\` into \`sum\`.
3. Call \`pprof.StopCPUProfile()\` after the loop finishes.
4. Print \`profile_bytes>0:<bool> sum=<value>\` so you can confirm the profile buffer is non-empty.

\`\`\`
Expected output:
profile_bytes>0:true sum=49995000
\`\`\``,
    hints: [
      "You need the `runtime/pprof` package to record CPU samples into an `io.Writer`.",
      "Call `pprof.StartCPUProfile(&buf)` before the loop and `pprof.StopCPUProfile()` right after it.",
      "Print `fmt.Printf(\"profile_bytes>0:%v sum=%d\\n\", buf.Len() > 0, sum)` to match the expected output.",
    ],
    keyTakeaway:
      "Always record a CPU profile before optimizing. Intuition about where CPU time goes is wrong more often than not.",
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

A Go service can look idle on CPU graphs and still crash with an out-of-memory error, or burn 40% of its CPU just running the garbage collector. Memory profiling shows you which lines of code are allocating objects on the heap and which ones are holding onto them.

You capture a heap snapshot in code with \`pprof.WriteHeapProfile\`:

\`\`\`go
var buf bytes.Buffer
if err := pprof.WriteHeapProfile(&buf); err != nil {
	log.Fatal(err)
}
\`\`\`

## In-use memory vs total allocations

When you open a heap profile in \`go tool pprof\`, you can switch between four sample views. Mixing them up leads you to fix the wrong problem:

| Sample view | What it measures | Problem it solves |
| :--- | :--- | :--- |
| \`inuse_space\` | Bytes currently alive on the heap | Memory leaks and OOM crashes |
| \`inuse_objects\` | Count of live objects | Millions of tiny retained structs |
| \`alloc_space\` | Total bytes allocated since start | High GC CPU usage and churn |
| \`alloc_objects\` | Total objects allocated since start | Excessive short-lived allocations |

If your service's RSS keeps climbing until Kubernetes kills it, inspect \`inuse_space\`. If memory stays flat but GC pauses spike latency, inspect \`alloc_space\`.

> **Why it matters:** \`alloc_space\` includes memory that has already been freed. A function that allocates and drops a 10 MB slice on every request will barely show up in \`inuse_space\`, yet it will dominate \`alloc_space\` and keep the garbage collector busy.

## Why small allocations sometimes disappear

The Go memory profiler is also sample-based. By default, it records one sample per 512 KB of allocations (controlled by \`runtime.MemProfileRate\`). A single tiny allocation might not trigger a sample on its own, though repeated allocations in a loop will quickly cross the threshold and show up accurately.

## Call GC before hunting a leak

Heap profiles report what was alive at the last completed garbage collection cycle, plus recent allocations. If you want an accurate \`inuse_space\` snapshot when chasing a leak in a test or admin endpoint, call \`runtime.GC()\` right before \`pprof.WriteHeapProfile(&buf)\`.

Pick your view first: \`inuse_space\` for leaks, \`alloc_space\` for GC pressure.`,
    exercise: `You are adding a diagnostic check to verify that your service can capture a heap profile snapshot in memory before writing it to disk.

1. Declare a \`bytes.Buffer\` named \`buf\`.
2. Call \`pprof.WriteHeapProfile(&buf)\` to write the current heap profile into \`buf\`.
3. Print \`heap_profile=<bool>\` checking whether \`buf.Len() > 0\`.

\`\`\`
Expected output:
heap_profile=true
\`\`\``,
    hints: [
      "Use the `runtime/pprof` package to capture a heap snapshot into a buffer.",
      "Call `pprof.WriteHeapProfile(&buf)` and check `buf.Len() > 0`.",
      "Print the result with `fmt.Printf(\"heap_profile=%v\\n\", buf.Len() > 0)`.",
    ],
    keyTakeaway:
      "Use `inuse_space` to hunt memory leaks and `alloc_space` to cut garbage-collection CPU usage.",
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

Benchmarks on your laptop rarely reproduce production traffic spikes. When a live service slows down, you need a way to inspect its CPU, heap, and goroutines without restarting the process.

Importing \`net/http/pprof\` with a blank identifier registers profiling endpoints on Go's default HTTP mux:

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

## Endpoints you get out of the box

Once that server is running, \`go tool pprof\` can fetch live profiles directly over HTTP:

| Endpoint | What it returns | Common CLI command |
| :--- | :--- | :--- |
| \`/debug/pprof/heap\` | Live heap allocations | \`go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap\` |
| \`/debug/pprof/profile?seconds=30\` | 30-second CPU profile | \`go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/profile?seconds=30\` |
| \`/debug/pprof/goroutine?debug=2\` | Full stack dump of all goroutines | \`curl http://127.0.0.1:6060/debug/pprof/goroutine?debug=2\` |
| \`/debug/pprof/allocs\` | All past memory allocations | \`go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/allocs\` |

## Why you must isolate the pprof port

Importing \`_ "net/http/pprof"\` attaches those handlers to \`http.DefaultServeMux\`. If your public API also uses \`http.DefaultServeMux\` (by passing \`nil\` to \`http.ListenAndServe\`), anyone on the internet can hit \`/debug/pprof/\`.

> **Gotcha:** Exposing \`/debug/pprof/\` on a public port leaks internal symbol names, stack traces, and memory contents, and lets attackers trigger expensive 30-second CPU profiles on demand.

Always serve your public API on an explicit \`http.NewServeMux()\` and bind \`pprof\` to \`127.0.0.1:6060\` or a private admin network. In production, use port-forwarding (like \`kubectl port-forward\`) when you need to inspect a pod.

Never attach \`net/http/pprof\` to a public-facing router.`,
    exercise: `You are writing a quick runbook helper that prints the exact \`go tool pprof\` command for inspecting a live heap profile on an internal admin port.

1. Use \`fmt.Println\` to print the command that launches the \`pprof\` web UI on port \`:8081\`.
2. Point it at \`http://127.0.0.1:6060/debug/pprof/heap\`.

\`\`\`
Expected output:
go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap
\`\`\``,
    hints: [
      "`go tool pprof` accepts a `-http` flag to open an interactive browser UI and a URL to fetch the profile.",
      "Pass `-http=:8081` followed by the `127.0.0.1:6060/debug/pprof/heap` URL.",
      "Call `fmt.Println(\"go tool pprof -http=:8081 http://127.0.0.1:6060/debug/pprof/heap\")`.",
    ],
    keyTakeaway:
      "Bind `net/http/pprof` to `127.0.0.1` or an internal admin port, and keep your public API on its own `http.ServeMux`.",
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

Checking speed with \`time.Now()\` inside \`main\` once or twice is noisy. CPU frequency scaling, background OS tasks, and garbage collection can swing a single run by 50%. Go's \`testing\` package includes a benchmark runner that repeats your function until the timing stabilizes.

A benchmark function lives in a \`_test.go\` file, starts with \`Benchmark\`, and takes \`*testing.B\`:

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

## Reading the output columns

Run benchmarks with \`go test -bench=. -benchmem\`. The \`-benchmem\` flag adds allocation counts, which often matter more than raw nanoseconds:

| Column | Meaning | Why you care |
| :--- | :--- | :--- |
| \`ns/op\` | Nanoseconds per iteration | Raw CPU speed |
| \`B/op\` | Bytes allocated per iteration | Memory churn |
| \`allocs/op\` | Heap allocations per iteration | Garbage collector workload |

## Avoiding common benchmark traps

Two mistakes ruin most Go benchmarks:

- **Measuring setup code.** If you build test data inside the benchmark, call \`b.ResetTimer()\` right before the \`for i := 0; i < b.N; i++\` loop so setup time is excluded.
- **Dead-code elimination.** If the compiler sees you never use a function's return value, it may optimize the whole call away. Assign the result to a package-level variable (or \`_ = result\` in simple cases, though package-level sinks are safer).

> **Rule of thumb:** Always run benchmarks at least 5 times with \`-count=5\` and compare before/after files using \`benchstat old.txt new.txt\`. A single run cannot tell real speedups apart from noise.

Measure allocations alongside time, and never trust a single benchmark run.`,
    exercise: `Before writing a \`Benchmark\` test for string assembly, you want to verify a fast \`strings.Builder\` implementation that pre-sizes its internal buffer.

1. Create a \`strings.Builder\` named \`b\` and call \`b.Grow(100)\` to pre-allocate capacity.
2. Loop \`100\` times and write \`'a'\` on each iteration with \`b.WriteByte('a')\`.
3. Print \`len: <value>\` using \`b.Len()\`.

\`\`\`
Expected output:
len: 100
\`\`\``,
    hints: [
      "`strings.Builder` has a `Grow(n)` method that pre-allocates internal buffer capacity.",
      "Use `b.WriteByte('a')` inside a 100-iteration loop, then read `b.Len()`.",
      "Call `fmt.Println(\"len:\", b.Len())` to print `len: 100`.",
    ],
    keyTakeaway:
      "Run benchmarks with `-benchmem -count=5` and compare results with `benchstat` so noise never fools you.",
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

Text tables in \`pprof\` tell you which functions are hot, but they hide the big picture. A function might be fast on its own yet get called from twelve different places. A flame graph turns thousands of stack samples into a single chart where you can spot the biggest cost in seconds.

Go's \`pprof\` tool includes a built-in web UI with an interactive flame graph view. Launch it against any saved profile file:

\`\`\`bash
go tool pprof -http=:8081 cpu.prof
\`\`\`

Once your browser opens, select **View > Flame Graph** from the top menu.

## How to read a flame graph

Every horizontal bar in a flame graph represents a function on the call stack:

| Visual feature | What it means | How to act |
| :--- | :--- | :--- |
| **Vertical axis** | Call stack depth | Top boxes are leaf functions; bottom boxes are callers |
| **Horizontal width** | Share of total CPU or memory | Wider boxes cost more; narrow slivers are noise |
| **Flat top (plateau)** | Time spent inside that function itself | Optimize this function or call it less often |
| **Left-to-right order** | Alphabetical grouping (not time) | Do not read left-to-right as a timeline |

## Spotting your real target

Look for wide plateaus near the top of the stacks. Those are the leaf functions where your program actually spends its time. If \`runtime.mallocgc\` or \`encoding/json.Unmarshal\` forms a wide plateau, you know right away whether your bottleneck is allocation churn or serialization.

> **Why it matters:** A tall, narrow tower looks dramatic, but if it is only 2% wide, optimizing it will barely move your latency. Always chase width, not height.

Click any bar in the \`pprof\` flame graph to zoom in and see the exact percentage of samples under that call path.

Follow the widest bars first, and ignore anything under a few percent.`,
    exercise: `You saved a CPU profile to \`cpu.prof\` and want to document the exact command that opens \`pprof\`'s interactive web UI (where the Flame Graph view lives).

1. Use \`fmt.Println\` to print the \`go tool pprof\` command.
2. Pass \`-http=:8081\` and the local file \`cpu.prof\`.

\`\`\`
Expected output:
go tool pprof -http=:8081 cpu.prof
\`\`\``,
    hints: [
      "`go tool pprof` serves a web UI with flame graphs when given the `-http` flag.",
      "Use `-http=:8081` followed by the profile filename `cpu.prof`.",
      "Call `fmt.Println(\"go tool pprof -http=:8081 cpu.prof\")`.",
    ],
    keyTakeaway:
      "In a flame graph, chase horizontal width, not stack height. Wide flat plateaus at the top are your best optimization targets.",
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

Every heap allocation in Go costs you twice: once when the runtime finds and zeroes the memory, and again when the garbage collector has to scan and free it. Cutting allocations on hot paths is often the fastest way to lower both CPU usage and tail latency.

When you append to a slice without setting capacity, Go starts small and repeatedly allocates a bigger backing array, copies old elements, and discards the old array:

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

## Three high-impact ways to cut allocations

| Technique | When to use it | What it saves |
| :--- | :--- | :--- |
| \`make([]T, 0, n)\` / \`make(map[K]V, n)\` | You know the final size up front | Repeated array/bucket growth and copies |
| \`strings.Builder\` with \`Grow(n)\` | Building strings in a loop | Intermediate string copies |
| \`sync.Pool\` | Reusing temporary buffers across requests | Heap churn for large \`bytes.Buffer\`s |

> **Gotcha:** Be careful with \`make([]int, 100)\` vs \`make([]int, 0, 100)\`. The first sets \`len\` to 100 (filled with zeroes), so \`append\` adds elements at index 100 and forces a reallocation. Use length \`0\` and capacity \`100\` when appending.

## Hidden allocations to watch out for

Even clean-looking Go code can allocate behind your back:

- **Converting \`string\` to \`[]byte\` and back** copies the bytes unless the compiler proves the result never escapes.
- **Formatting with \`fmt.Sprintf\`** boxes arguments into \`any\` interfaces and allocates a new string every time.
- **Using \`sync.Pool\` without resetting** can leak old data or keep huge buffers pinned forever. Always \`buf.Reset()\` before returning a buffer to the pool, and drop oversized buffers instead of pooling them.

Pre-size slices and maps whenever you know the size, and reuse buffers on hot paths.`,
    exercise: `A data-processing loop collects 100 IDs per request. You want to pre-allocate the slice so appending all 100 items causes zero reallocations.

1. Create a slice \`s\` of \`int\` with length \`0\` and capacity \`100\` using \`make([]int, 0, 100)\`.
2. Append the integers \`0\` through \`99\` in a loop.
3. Print \`len=<len> cap=<cap>\` to confirm the capacity never grew.

\`\`\`
Expected output:
len=100 cap=100
\`\`\``,
    hints: [
      "`make` takes three arguments for slices: type, initial length, and initial capacity.",
      "Initialize the slice with `s := make([]int, 0, 100)` before the loop.",
      "Print the final length and capacity with `fmt.Printf(\"len=%d cap=%d\\n\", len(s), cap(s))`.",
    ],
    keyTakeaway:
      "Pre-sizing slices and maps with `make(..., 0, n)` eliminates repeated reallocations and copies in a single line.",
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

Go's garbage collector runs automatically, trading a bit of CPU time to keep memory bounded. By default, it lets the live heap double before triggering the next collection cycle. That works well for most apps, until a container hits its memory limit and gets killed, or GC runs so often it burns your CPU budget.

You control that CPU-vs-RAM tradeoff with two environment variables (and their \`runtime/debug\` equivalents):

| Knob | Default | What it controls |
| :--- | :--- | :--- |
| \`GOGC\` / \`debug.SetGCPercent\` | \`100\` | Heap growth percentage before next GC |
| \`GOMEMLIMIT\` / \`debug.SetMemoryLimit\` | Off (unlimited) | Soft total memory ceiling for the Go runtime |

## How GOGC trades RAM for CPU

With \`GOGC=100\`, if your live heap after GC is 100 MB, the next GC starts when the heap reaches 200 MB. Raising \`GOGC=200\` lets the heap grow to 300 MB, which cuts GC CPU work roughly in half at the cost of extra RAM. Lowering \`GOGC=50\` saves RAM but runs the collector twice as often. Setting \`GOGC=off\` disables automatic GC entirely.

## Why GOMEMLIMIT changed container tuning

Before Go 1.19, raising \`GOGC\` in a 512 MB container was risky: a traffic spike could push the heap past the container limit and trigger an OOM kill. \`GOMEMLIMIT\` solves this by setting a soft memory ceiling (for example, \`GOMEMLIMIT=450MiB\` inside a 512 MiB container).

When memory approaches \`GOMEMLIMIT\`, the runtime runs GC more aggressively to stay under the cap. This lets you pair a higher \`GOGC\` (like \`200\` or \`off\`) with \`GOMEMLIMIT\` so you use available RAM during normal load without crashing during spikes.

> **Gotcha:** \`GOMEMLIMIT\` is a soft limit, not a hard wall. If your live data genuinely exceeds \`GOMEMLIMIT\`, the runtime can thrash by running GC nonstop. Leave 10% to 20% headroom below your container's hard cgroup limit.

Fix unnecessary allocations first; then use \`GOMEMLIMIT\` and \`GOGC\` to match your container's RAM budget.`,
    exercise: `You want to inspect and confirm the default \`GOGC\` percentage in code using the \`runtime/debug\` package.

1. Call \`debug.SetGCPercent(100)\`, which sets \`GOGC\` to \`100\` and returns the previous value.
2. Store the returned integer in \`prev\`.
3. Print \`gogc=<value>\` to stdout.

\`\`\`
Expected output:
gogc=100
\`\`\``,
    hints: [
      "The `runtime/debug` package exposes `SetGCPercent` to read and update `GOGC` at runtime.",
      "`debug.SetGCPercent(100)` returns the previous GC target percentage (which defaults to `100`).",
      "Capture `prev := debug.SetGCPercent(100)` and print `fmt.Printf(\"gogc=%d\\n\", prev)`.",
    ],
    keyTakeaway:
      "Cut allocations first, then pair `GOMEMLIMIT` with `GOGC` to trade spare RAM for lower GC CPU without risking OOM kills.",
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

A goroutine that blocks forever on an unbuffered channel never exits. Its stack (starting at 2 KB) stays live, and every object it holds a reference to stays on the heap too. Add a hundred of those over time and your service slowly balloons in memory until Kubernetes kills it.

The simplest way to spot leaks is \`runtime.NumGoroutine()\`. Capture the count before an operation, run the operation, then check whether the count returned to its baseline.

\`\`\`go
before := runtime.NumGoroutine()
// ... run the operation
after := runtime.NumGoroutine()
fmt.Println("delta:", after-before)
\`\`\`

## Why goroutines block forever

The two most common causes are an unbuffered channel send with nobody receiving, and a goroutine that waits on a \`context.Done()\` that never fires because the parent context was never cancelled.

\`\`\`go
// Classic leak: goroutine sends to ch, but nobody receives
ch := make(chan int)
go func() {
    ch <- 1 // blocks forever if nobody reads
}()
\`\`\`

The goroutine above never exits. Each request that triggers this code adds one more blocked goroutine to the pile.

## Three habits that prevent leaks

| Habit | How it helps |
| :--- | :--- |
| Pass a \`context.Context\` to every goroutine | Cancel it and the goroutine's loop exits |
| Use \`select\` with \`ctx.Done()\` | A cancelled context unblocks any waiting goroutine |
| Close the channel when producers are done | Ranging goroutines exit when the channel is closed |

> **Why it matters:** A goroutine leak usually starts invisible. The count grows by one or two per request and nobody notices until the service has been running for days. Catching leaks in tests costs nothing.

## goleak for automatic test detection

The \`uber-go/goleak\` package wraps every test function. It records goroutine stacks before the test and after, then fails the test if any goroutine it found during the test body is still running when the test ends. Add it in one line and leaks become a failing test instead of a production incident.

Every goroutine you start must have a clear exit: a cancel context, a closed channel, or a timeout.`,
    exercise: `Check \`runtime.NumGoroutine()\` before and after a short-lived goroutine finishes.`,
    hints: ["Wait for the goroutine via a channel.", "Print `leaked=false` when count returns to baseline."],
    keyTakeaway: "Every goroutine you spawn must have a clear exit path via `ctx.Done()` or channel close.",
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

A mutex lets one goroutine in at a time and makes everyone else wait. When every goroutine in your service shares a single global mutex, all cores effectively run in serial. Lock contention is the hidden ceiling on throughput on multi-core machines.

You can confirm contention is the bottleneck with \`go test -bench=. -cpuprofile=cpu.prof\`. If \`sync.(*Mutex).Lock\` appears near the top of the \`cum\` column, your program is spending a significant portion of its time waiting to acquire a lock rather than doing real work.

| Technique | When to use it | Contention reduction |
| :--- | :--- | :--- |
| **Sharded mutexes** | Keyed state like a cache or rate-limiter | Roughly 1/N of original |
| **\`sync/atomic\`** | Simple numeric counters or flag variables | Zero lock overhead |
| **\`sync.RWMutex\`** | Read-heavy state that changes infrequently | Writers wait; readers run in parallel |
| **Channels** | Producer-consumer pipelines | No mutex needed at all |

## Sharding splits the hot path into N independent paths

The idea is to use a hash of the key to pick one of N buckets, each guarded by its own mutex:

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

With 4 shards, four goroutines that hash to different buckets never contend with each other.

## atomic is faster than a mutex for single values

\`sync/atomic\` operations are hardware instructions that the CPU executes without software-level locking:

\`\`\`go
var count int64
atomic.AddInt64(&count, 1) // no mutex, no context switch
\`\`\`

> **Rule of thumb:** Use \`sync/atomic\` for a counter or a single flag. Use a sharded mutex for a map of counters or a rate-limiter with per-key state. Use an \`RWMutex\` for config that is read thousands of times per second but changed once a minute.

Contention is easy to miss on a laptop with one or two cores. Always benchmark on a machine with the same core count as your production target.`,
    exercise: `Implement a 4-shard counter map where each shard has its own \`sync.Mutex\`.`,
    hints: ["Pick shard `idx := key % 4`.", "Lock only `shards[idx].mu`."],
    keyTakeaway: "Sharded locks (`hash(key) % N`) and `sync/atomic` eliminate single-mutex bottlenecks on multi-core CPUs.",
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

The Go standard library gives you slices, maps, channels, and a handful of containers in \`container/*\`. Before reaching for a linked list or a tree, consider that modern CPUs are designed around the assumption that code accesses memory sequentially. A contiguous block of values in a slice is often faster than a pointer-chasing structure, even when the theoretical complexity is worse.

The reason is the CPU cache. When you access \`s[0]\`, the CPU fetches a cache line of 64 bytes from main memory, which also loads \`s[1]\` through \`s[7]\` (for 8-byte values). Accessing those next elements costs almost nothing. A linked list node stores a pointer to the next node. Following that pointer to find the next value triggers another trip to main memory and another cache miss.

| Structure | Access pattern | Good fit | Poor fit |
| :--- | :--- | :--- | :--- |
| \`[]T\` (slice) | Sequential, random by index | Most problems with up to tens of thousands of elements | Very large sorted sets that need log-N insert |
| \`map[K]V\` | Random by key | Lookup and deduplication | Ordered iteration (no guaranteed order) |
| \`container/heap\` | Priority queue | Scheduling, top-N problems | General iteration |
| \`container/list\` | Doubly linked list | Rarely faster than a slice in practice | Most use cases |

## Slices of values, not slices of pointers

A \`[]Point\` where \`Point\` is a small struct stores all the data inline in one block of memory. A \`[]*Point\` stores pointers, and each point lives at a separate heap location. Following N pointers costs N cache misses.

If your struct is small (under 32-64 bytes), pass and store it by value. The copy cost is usually far less than the pointer-indirection cost.

> **Why it matters:** A benchmark on a laptop may hide the real bottleneck. Add \`-benchmem\` to see allocation counts, and profile on a machine with many cores and realistic load before concluding a data structure is fast enough.

## Maps do not preserve insertion order

If your program relies on iterating a map in a specific order, sort the keys first. That is not a limitation to work around but a design choice: it removes per-operation ordering overhead for the common case where you just want fast key lookups.

Pick the simplest structure that fits the access pattern. Add complexity only when a benchmark with realistic data shows a meaningful improvement.`,
    exercise: `Sum 1,000 contiguous \`int\`s in a slice and print \`sum=499500\`.`,
    hints: ["Allocate `make([]int, 1000)`.", "Populate and sum in a range loop."],
    keyTakeaway: "Cache locality matters: contiguous slices of value structs outperform pointer-chasing graphs and maps for small/medium data.",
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

Every time you run \`go build\`, the compiler does more than translate Go to machine code. It quietly removes redundant work, eliminates dead code, and restructures loops to run faster. Understanding what the compiler does for free lets you write clear code and avoid patterns that accidentally prevent those wins.

Four optimizations matter most for Go performance:

| Optimization | What it does | How to verify |
| :--- | :--- | :--- |
| Bounds Check Elimination (BCE) | Removes redundant slice index checks | \`go build -gcflags="-d=ssa/check_bce/debug=1"\` |
| Escape analysis | Keeps values on the stack instead of the heap | \`go build -gcflags="-m"\` |
| Inlining | Copies small function bodies to call sites | \`go build -gcflags="-m"\` shows "inlining call to" |
| Profile-Guided Optimization (PGO) | Uses a CPU profile to specialize hot paths | \`go build -pgo=default.pgo\` |

## Bounds Check Elimination removes invisible safety checks

Every \`s[i]\` access in Go includes a runtime bounds check that panics if \`i\` is out of range. Those checks protect you from memory corruption, but they cost a comparison and a branch on every access.

The compiler removes redundant checks when it can prove the index is always valid. A hint like \`_ = s[len(s)-1]\` before a loop tells the compiler you already know the slice has the required length, eliminating the checks inside the loop body.

\`\`\`go
func sumFirst2(s []int) int {
    _ = s[1]       // BCE hint: proves s has at least 2 elements
    return s[0] + s[1] // both checks eliminated
}
\`\`\`

## Profile-Guided Optimization gives 2-7% free speedup

Go 1.21 added PGO support. The idea is simple: collect a CPU profile from your production binary, then feed that profile back to the compiler on the next build. The compiler uses it to inline functions that are hot in real traffic (not just in benchmarks), specialize interface calls it sees being dispatched to the same concrete type repeatedly, and optimize code paths that actually run.

\`\`\`bash
# 1. Collect a 30-second profile from production
curl -o default.pgo http://localhost:6060/debug/pprof/profile?seconds=30

# 2. Build with PGO (the compiler reads default.pgo automatically)
go build -pgo=default.pgo ./cmd/api
\`\`\`

The \`default.pgo\` name is special: when a file with that name exists in the main package directory, \`go build\` picks it up without the flag.

> **Why it matters:** Unlike other languages where PGO requires complex toolchain changes, Go makes it a single flag. A real production profile captures actual call patterns that no synthetic benchmark can replicate.

## What the -gcflags="-m" output tells you

Lines saying \`moved to heap\` mean an allocation you might not have expected. Lines saying \`inlining call to\` confirm a function was inlined. Lines saying \`does not escape\` confirm a value stayed on the stack. These are the three outcomes to watch.

Run \`go build -gcflags="-m=2"\` for the full picture, or focus with \`-gcflags="-m" ./path/to/package\` to avoid drowning in output from dependencies.

Write clear code, check escape analysis before assuming something allocates, and add a production CPU profile as \`default.pgo\` once your service is running.`,
    exercise: `Demonstrate a bounds-check-friendly hint \`_ = s[len(s)-1]\` before indexing \`s[0]\` and \`s[1]\`.`,
    hints: ["Check `if len(s) >= 2` and print `s[0]+s[1]`."],
    keyTakeaway: "Enable Profile-Guided Optimization (`default.pgo`) in Go 1.21+ for 2–7% free CPU wins in production.",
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

A function call in Go is not free. The compiler has to save the current function's state on the stack, jump to the callee's code, copy arguments and return values, then jump back and restore state. For tiny helpers that run millions of times per second, this overhead adds up.

Go's compiler automatically eliminates that overhead for small functions through **inlining**: it copies the function body directly into every call site, removing the call entirely.

\`\`\`go
// Before inlining: a function call
result := add(a, b)

// After inlining: the call is gone
result := a + b
\`\`\`

The program behaves identically. The function still exists in the source code, and the compiler still type-checks it. But in the generated machine code, there is no call instruction.

## The inlining budget

The compiler assigns an "inlining cost" to each function based on the number of AST nodes it contains. Functions with a cost of 80 or below are candidates for inlining. The exact threshold can change between Go versions; you can check with \`go build -gcflags="-m" ./...\`.

What prevents inlining:

| Reason | Example |
| :--- | :--- |
| Function is too large | A 100-line function that does multiple things |
| Contains a \`defer\` statement | Deferred cleanup adds runtime bookkeeping |
| Calls a function through an interface | The concrete type is not known at compile time |
| Uses \`//go:noinline\` directive | Explicitly disabled by the author |

## Why inlining unlocks further optimizations

When a function body is inlined into its call site, the compiler can see both the caller's variables and the callee's logic together. This lets it run additional passes like escape analysis (can the local variable stay on the stack?) and constant folding (can this expression be computed at compile time?). These secondary optimizations are often larger than the call-overhead saving.

> **Rule of thumb:** Keep helper functions that are called on hot paths small and self-contained. A function that returns one expression or performs one comparison is a perfect inlining candidate. Split large functions that mix concerns into focused pieces regardless of inlining, since the code clarity wins either way.

Inlining is automatic. Write clear, focused functions and let the compiler decide.`,
    exercise: `Write a tiny leaf helper \`fastMin(a, b int) int\` that the Go compiler can inline and print \`fastMin(9, 4)\`.`,
    hints: ["Keep `fastMin` to a single `if a < b { return a }; return b`."],
    keyTakeaway: "Keep hot-path helper functions small and simple so the compiler inlines them automatically.",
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

Every local variable in a Go function has two possible homes: the stack of the current goroutine, or the shared heap. Stack memory is essentially free: the compiler adjusts the stack pointer once at function entry and that is it. Heap memory requires the allocator to find a free block, initialize it, and later let the garbage collector reclaim it.

The compiler runs **escape analysis** to decide where each value lives. If a variable never outlives its function, it can stay on the stack. If something outside the function might read or write it after the function returns, it escapes to the heap.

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

## What causes values to escape

| Cause | Example |
| :--- | :--- |
| Returning a pointer to a local variable | \`return &p\` |
| Storing a local value into an interface | \`var r io.Reader = myBuf\` |
| Sending a local value to a goroutine or channel | \`ch <- &p\` |
| Passing a local variable to a function that stores it | Any function that holds the pointer past the call |

## Reading escape analysis output

Run \`go build -gcflags="-m" ./...\` to see every allocation decision the compiler made. Lines that say \`moved to heap\` are heap allocations. Lines that say \`inlining call to\` show successful inlining.

\`\`\`bash
go build -gcflags="-m=2" main.go 2>&1 | head -20
\`\`\`

> **Why it matters:** A function that creates thousands of small objects per second might be doing thousands of heap allocations, keeping the GC constantly busy. Returning a value instead of a pointer often converts a heap allocation into a stack allocation with zero GC overhead.

## Small value types stay on the stack naturally

Returning a \`Point\` by value copies 16 bytes. That copy is cheaper than a heap allocation, an indirection on every access, and a GC scan cycle later. Reach for pointers when the struct is large (say, over 100 bytes and copied often), when you need mutation to be visible at the call site, or when nil is a valid state. For small data-only types, returning by value is both faster and simpler.`,
    exercise: `Return a small \`Point{X, Y int}\` by value so it stays stack-allocated and print \`(3,4)\`.`,
    hints: ["Return `Point` (value), not `*Point`."],
    keyTakeaway: "Return small structs by value—it keeps them on the stack and avoids GC overhead.",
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

A micro-benchmark measures one isolated operation, like how long it takes to parse a UUID string. A load test measures your whole service under realistic concurrency: a stream of real HTTP requests at a realistic mix of endpoints, with think time, concurrent connections, and backend latency all present.

You need both. A micro-benchmark can tell you that \`strings.Builder\` is faster than string concatenation for your specific case. Only a load test can tell you whether that improvement matters once the network, database, and GC are all running at the same time.

## Picking the right percentile

Averages hide outliers. If 99 out of 100 requests take 5 ms and one takes 2000 ms, the average is 25 ms. That looks fine in a dashboard while your 1% of users experience a two-second wait. Report percentiles instead:

| Metric | What it tells you |
| :--- | :--- |
| p50 (median) | The experience of a typical user |
| p95 | The experience of your top 5% of slow requests |
| p99 | The experience of your most affected users |
| p99.9 (p999) | Tail-latency budget for SLA agreements |

## Running a Go benchmark correctly

A single benchmark run is unreliable. Use \`-count=5\` to run five independent measurements and compare with \`benchstat\`:

\`\`\`bash
go test -bench=BenchmarkJoin -benchmem -count=5 > before.txt
# make your change
go test -bench=BenchmarkJoin -benchmem -count=5 > after.txt
benchstat before.txt after.txt
\`\`\`

\`benchstat\` reports whether the difference is statistically significant and what the confidence interval is.

> **Gotcha:** \`b.ResetTimer()\` excludes setup time from the benchmark. Without it, building a large test fixture inside the benchmark loop inflates the timing and masks the real cost of the operation.

## Load testing tools for Go services

\`vegeta\` and \`k6\` are both written in Go and can generate thousands of requests per second from a single machine. Point them at your running service, set a request rate and duration, and read the percentile report.

Always profile first to find the bottleneck, benchmark to verify the fix, then load test to confirm the improvement survives production traffic.`,
    exercise: `Compute p95 latency from a sorted slice of 20 request latencies in milliseconds.`,
    hints: ["Index `latencies[int(0.95*float64(len(latencies)))-1]` or `latencies[18]`."],
    keyTakeaway: "Always track tail latencies (p95 / p99) under load—averages hide garbage-collection or lock-contention spikes.",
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
