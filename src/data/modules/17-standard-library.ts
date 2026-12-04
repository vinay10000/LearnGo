import type { Lesson } from "@/types/curriculum";

export const MODULE_17_LESSONS: Lesson[] = [
  {
    id: "17-01",
    moduleId: "17-standard-library",
    title: "Formatted I/O with fmt",
    slug: "fmt",
    explanationMarkdown: `# Formatted I/O with fmt

Every program needs to turn numbers, structs, and errors into readable text. You might be building a log line, an HTTP error message, or a CLI table. Go's \`fmt\` package handles all of that with a small set of verbs and functions.

The function name tells you where the text goes:

| Function | Destination | Returns |
| :--- | :--- | :--- |
| \`fmt.Println\` | Standard output (with newline) | \`(int, error)\` |
| \`fmt.Printf\` | Standard output (formatted) | \`(int, error)\` |
| \`fmt.Sprintf\` | A \`string\` in memory | \`string\` |
| \`fmt.Fprintf\` | Any \`io.Writer\` (file, buffer, HTTP) | \`(int, error)\` |
| \`fmt.Errorf\` | A new \`error\` value | \`error\` |

\`\`\`go
name := "worker-3"
latency := 12.345

msg := fmt.Sprintf("[%s] took %.2fms", name, latency)
fmt.Println(msg) // [worker-3] took 12.35ms
\`\`\`

## Pick the right format verb

Format verbs start with \`%\` and control how Go turns a value into text. \`%s\` prints a string, \`%d\` prints a base-10 integer, and \`%.2f\` prints a float rounded to two decimal places.

When you are debugging or unsure of a type, \`%v\` prints any value in its default format. Add \`+v\` (\`%+v\`) to include struct field names, or \`#v\` (\`%#v\`) to print valid Go syntax.

\`\`\`go
type Job struct{ ID int; OK bool }
j := Job{ID: 7, OK: true}

fmt.Printf("%v\\n", j)  // {7 true}
fmt.Printf("%+v\\n", j) // {ID:7 OK:true}
fmt.Printf("%T\\n", j)  // main.Job
\`\`\`

> **Gotcha:** \`fmt.Printf\` does not add a newline at the end. If you forget \`\\n\`, your next print statement lands on the same line, and some tests will fail to match.

## Write to buffers, not just stdout

Beginners often build strings with \`fmt.Sprintf\` and then write them to a file or HTTP response. You can skip the extra string allocation by calling \`fmt.Fprintf(w, ...)\` directly. It works on \`os.Stderr\`, \`bytes.Buffer\`, files, and \`http.ResponseWriter\`.

## Wrap errors with %w

\`fmt.Errorf\` builds an error message like \`Sprintf\`, but if you use \`%w\` instead of \`%v\`, it wraps the original error so \`errors.Is\` and \`errors.As\` can inspect it later.

> **Why it matters:** \`fmt\` uses reflection under the hood to inspect arguments. That is plenty fast for logs and CLI output, but inside a tight loop that runs millions of times per second, \`strconv\` is faster.

Use \`fmt.Sprintf\` for strings, \`fmt.Fprintf\` for writers, and \`fmt.Errorf\` with \`%w\` for errors.`,
    exercise: `You are formatting a version banner for a CLI tool before printing it to the terminal.

1. Format the string \`"Go"\` and the float \`1.23\` using \`fmt.Sprintf\` with the format \`"%s %.2f"\`.
2. Print the resulting string with \`fmt.Println\`.

Expected output:

\`\`\`
Go 1.23
\`\`\``,
    hints: [
      "Use `fmt.Sprintf` to build a formatted string without printing it immediately.",
      "Pass the format verbs `\"%s %.2f\"` along with `\"Go\"` and `1.23`.",
      "Run `fmt.Println(fmt.Sprintf(\"%s %.2f\", \"Go\", 1.23))`.",
    ],
    keyTakeaway:
      "Match the `fmt` function to the destination: `Sprintf` for strings, `Fprintf` for writers, and `Errorf` with `%w` for wrapped errors.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println(fmt.Sprintf("%s %.2f", "Go", 1.23))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println(fmt.Sprintf("%s %.2f", "Go", 1.23))
}
`,
    tests: [{ id: "t1", description: "Prints Go 1.23", type: "stdout_exact", expected: "Go 1.23" }],
  },
  {
    id: "17-02",
    moduleId: "17-standard-library",
    title: "Files, Env, and Processes with os",
    slug: "os",
    explanationMarkdown: `# Files, Env, and Processes with os

Your Go binary rarely lives in isolation. It needs to read config files, check environment variables, inspect command-line flags, and exit with a status code when something goes wrong. The \`os\` package gives you one portable API for all of these across Linux, macOS, and Windows.

| Task | Function | Notes |
| :--- | :--- | :--- |
| Read whole file | \`os.ReadFile(name)\` | Returns \`([]byte, error)\` |
| Write whole file | \`os.WriteFile(name, data, perm)\` | Creates or truncates |
| Read env var | \`os.Getenv("PORT")\` | Empty string if unset |
| Check env var | \`os.LookupEnv("PORT")\` | Returns \`(val, ok)\` |
| Get process ID | \`os.Getpid()\` | Positive \`int\` |
| Exit process | \`os.Exit(1)\` | Skips deferred functions |

\`\`\`go
port, ok := os.LookupEnv("PORT")
if !ok {
	port = "8080"
}
fmt.Println("listening on", port, "pid", os.Getpid())
\`\`\`

## Distinguish empty from unset

\`os.Getenv("DEBUG")\` returns \`""\` both when \`DEBUG\` is not set and when someone exported \`DEBUG=""\`. Whenever an empty value means something different from a missing key, use \`os.LookupEnv\`, which returns a boolean telling you whether the variable exists at all.

## Open files safely and close them

For small config files, \`os.ReadFile\` reads the entire file and closes it for you. For large files, open a handle with \`os.Open\` and immediately defer \`f.Close()\`.

\`\`\`go
f, err := os.Open("data.txt")
if err != nil {
	return err
}
defer f.Close()
\`\`\`

> **Gotcha:** \`os.Exit(code)\` terminates the program right away without running any \`defer\` statements. Keep \`os.Exit\` inside \`main\`, or return an error from a helper function so cleanup runs before the process exits.

## Read process metadata

\`os.Getpid()\` returns the current process ID, \`os.Args\` holds the command-line arguments starting with the program name, and \`os.Hostname()\` returns the machine name. These are handy for structured logs and lock files.

Use \`os\` whenever you interact with the host operating system, and prefer \`os.LookupEnv\` over \`os.Getenv\` when presence matters.`,
    exercise: `Your service logs a health check confirming it has a valid OS process ID on startup.

1. Call \`os.Getpid()\` to fetch the current process ID.
2. Check whether it is greater than \`0\`.
3. Print \`pid>0: true\` using \`fmt.Printf\`.

Expected output:

\`\`\`
pid>0: true
\`\`\``,
    hints: [
      "`os.Getpid()` returns the current process ID as an `int`.",
      "Compare `os.Getpid() > 0` to get a boolean.",
      "Call `fmt.Printf(\"pid>0: %v\\n\", os.Getpid() > 0)`.",
    ],
    keyTakeaway:
      "`os` gives you portable access to files, environment variables, and process metadata; prefer `os.LookupEnv` when an empty variable differs from an unset one.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Printf("pid>0: %v\\n", os.Getpid() > 0)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Printf("pid>0: %v\\n", os.Getpid() > 0)
}
`,
    tests: [{ id: "t1", description: "Prints pid>0: true", type: "stdout_exact", expected: "pid>0: true" }],
  },
  {
    id: "17-03",
    moduleId: "17-standard-library",
    title: "Readers and Writers in io",
    slug: "io",
    explanationMarkdown: `# Readers and Writers in io

Think about how many places bytes come from in a Go program: a file on disk, an HTTP request body, a TCP socket, a compressed archive, or a plain string in a unit test. Without a shared abstraction, you would need separate parsing code for each source. The \`io\` package solves this with two tiny interfaces that connect almost the entire standard library.

\`\`\`go
type Reader interface {
	Read(p []byte) (n int, err error)
}

type Writer interface {
	Write(p []byte) (n int, err error)
}
\`\`\`

Because files (\`*os.File\`), buffers (\`*bytes.Buffer\`), network connections (\`net.Conn\`), and \`strings.NewReader\` all implement \`io.Reader\`, any function that accepts an \`io.Reader\` works on all of them.

| Helper | Purpose | Memory profile |
| :--- | :--- | :--- |
| \`io.ReadAll(r)\` | Read everything into a \`[]byte\` | Loads full input in RAM |
| \`io.Copy(dst, src)\` | Stream from \`Reader\` to \`Writer\` | Fixed 32 KB buffer |
| \`io.LimitReader(r, n)\` | Stop reading after \`n\` bytes | Protects against huge payloads |
| \`io.MultiWriter(w1, w2)\` | Write to multiple targets at once | Streams to all writers |

## Stream with io.Copy, buffer with io.ReadAll

\`io.ReadAll(r)\` is convenient for small payloads like a JSON config or short test input. It reads until \`io.EOF\` and returns the full byte slice.

\`\`\`go
r := strings.NewReader("hello")
data, err := io.ReadAll(r)
if err != nil {
	log.Fatal(err)
}
fmt.Println(string(data)) // hello
\`\`\`

> **Why it matters:** calling \`io.ReadAll\` on an untrusted HTTP upload or a 2 GB file can exhaust your server's memory. When you only need to forward bytes from one place to another, use \`io.Copy(dst, src)\` so memory stays flat.

## Combine readers and writers

Because \`io.Reader\` and \`io.Writer\` are single-method interfaces, you can compose them cleanly. Wrap an untrusted body with \`io.LimitReader(r, 1<<20)\` to cap reads at 1 MB, or pass \`io.MultiWriter(file, os.Stdout)\` to tee logs to disk and the terminal at the same time.

Accept \`io.Reader\` and \`io.Writer\` in your own functions instead of \`*os.File\` or \`[]byte\`; your code becomes reusable and trivial to test.`,
    exercise: `You are writing a helper that reads all bytes from an \`io.Reader\` backed by an in-memory string.

1. Create a reader with \`strings.NewReader("io-ok")\`.
2. Read all bytes from it using \`io.ReadAll\`.
3. Convert the returned byte slice to a \`string\` and print it.

Expected output:

\`\`\`
io-ok
\`\`\``,
    hints: [
      "`io.ReadAll` takes any `io.Reader` and returns `([]byte, error)`.",
      "Pass `strings.NewReader(\"io-ok\")` into `io.ReadAll`.",
      "Write `b, _ := io.ReadAll(strings.NewReader(\"io-ok\"))` and `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "Accept `io.Reader` and `io.Writer` in your functions so the same code works with files, network streams, and in-memory test data.",
    starterCode: `package main

import (
	"fmt"
	"io"
	"strings"
)

func main() {
	b, _ := io.ReadAll(strings.NewReader("io-ok"))
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"io"
	"strings"
)

func main() {
	b, _ := io.ReadAll(strings.NewReader("io-ok"))
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints io-ok", type: "stdout_exact", expected: "io-ok" }],
  },
  {
    id: "17-04",
    moduleId: "17-standard-library",
    title: "Buffered I/O with bufio",
    slug: "bufio",
    explanationMarkdown: `# Buffered I/O with bufio

Reading a file one byte at a time or writing thousands of tiny lines directly to disk triggers a system call on every operation. System calls are slow. The \`bufio\` package wraps any \`io.Reader\` or \`io.Writer\` with an in-memory buffer, turning thousands of tiny calls into a few large ones, and adds a \`Scanner\` for reading line by line or word by word.

\`\`\`go
sc := bufio.NewScanner(strings.NewReader("alpha\\nbeta\\ngamma"))
for sc.Scan() {
	fmt.Println(sc.Text())
}
if err := sc.Err(); err != nil {
	log.Fatal(err)
}
\`\`\`

| Type / Function | Purpose |
| :--- | :--- |
| \`bufio.NewScanner(r)\` | Read tokens (lines by default) in a loop |
| \`sc.Split(bufio.ScanWords)\` | Switch scanner to split on whitespace |
| \`bufio.NewReader(r)\` | Buffered reading with \`ReadString\`, \`Peek\` |
| \`bufio.NewWriter(w)\` | Buffered writing; call \`Flush()\` when done |

## Tokenize streams with bufio.Scanner

By default, \`Scanner\` splits input on newlines (\`bufio.ScanLines\`). Calling \`sc.Split(bufio.ScanWords)\` switches it to whitespace-delimited words, which is great for counting words or parsing space-separated data in constant memory.

Each call to \`sc.Scan()\` advances to the next token and returns \`true\` until the input ends or an error occurs. Always check \`sc.Err()\` after the loop finishes so silent I/O errors do not go unnoticed.

> **Gotcha:** \`bufio.Scanner\` has a default maximum token size of 64 KB. If a single line in a log file is longer than 64 KB, \`sc.Scan()\` stops with \`bufio.ErrTooLong\`. Raise the limit with \`sc.Buffer(buf, maxSize)\` or use \`bufio.Reader.ReadString('\\n')\`.

## Always flush a bufio.Writer

When you wrap an \`io.Writer\` with \`bufio.NewWriter(w)\`, your writes sit in memory until the buffer fills up. If your program exits without calling \`w.Flush()\`, the last chunk of data never reaches the file or socket.

Use \`bufio.Scanner\` to stream text in constant memory, and remember to check \`sc.Err()\` or call \`w.Flush()\` when writing.`,
    exercise: `You need to count how many words appear in a short input string without loading a slice of substrings into memory.

1. Create a \`bufio.Scanner\` over \`strings.NewReader("go is fast")\`.
2. Set the split function to \`bufio.ScanWords\`.
3. Loop with \`for sc.Scan()\` to count the tokens and print \`words=3\`.

Expected output:

\`\`\`
words=3
\`\`\``,
    hints: [
      "`bufio.NewScanner` defaults to line splitting; use `sc.Split` to change how tokens are delimited.",
      "Pass `bufio.ScanWords` to `sc.Split` and increment a counter inside `for sc.Scan()`.",
      "Print the count with `fmt.Printf(\"words=%d\\n\", n)`.",
    ],
    keyTakeaway:
      "Use `bufio.Scanner` to stream lines or words in constant memory, and always call `sc.Err()` after scanning or `w.Flush()` after buffered writes.",
    starterCode: `package main

import (
	"bufio"
	"fmt"
	"strings"
)

func main() {
	sc := bufio.NewScanner(strings.NewReader("go is fast"))
	sc.Split(bufio.ScanWords)
	n := 0
	for sc.Scan() {
		n++
	}
	fmt.Printf("words=%d\\n", n)
}
`,
    solutionCode: `package main

import (
	"bufio"
	"fmt"
	"strings"
)

func main() {
	sc := bufio.NewScanner(strings.NewReader("go is fast"))
	sc.Split(bufio.ScanWords)
	n := 0
	for sc.Scan() {
		n++
	}
	fmt.Printf("words=%d\\n", n)
}
`,
    tests: [{ id: "t1", description: "Prints words=3", type: "stdout_exact", expected: "words=3" }],
  },
  {
    id: "17-05",
    moduleId: "17-standard-library",
    title: "strings",
    slug: "strings",
    explanationMarkdown: `# strings\n\n\`strings\` provides UTF-8-aware string utilities including \`strings.Cut\`, \`Split\`, \`Join\`, \`HasPrefix\`, and \`Builder\`.`,
    exercise: `Split \`"key=value"\` on \`"=\` using \`strings.Cut\` and print \`k=key v=value\`.`,
    hints: ["Call `k, v, ok := strings.Cut(\"key=value\", \"=\")`.", "Print `k` and `v`."],
    keyTakeaway: "`strings.Cut(s, sep)` (Go 1.18+) replaces clumsy `strings.Index` + slicing in one clean call.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	k, v, _ := strings.Cut("key=value", "=")
	fmt.Printf("k=%s v=%s\\n", k, v)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	k, v, _ := strings.Cut("key=value", "=")
	fmt.Printf("k=%s v=%s\\n", k, v)
}
`,
    tests: [{ id: "t1", description: "Prints k=key v=value", type: "stdout_exact", expected: "k=key v=value" }],
  },
  {
    id: "17-06",
    moduleId: "17-standard-library",
    title: "strconv",
    slug: "strconv",
    explanationMarkdown: `# strconv\n\n\`strconv\` parses and formats integers, floats, booleans, and quoted strings with zero reflection overhead.`,
    exercise: `Format \`255\` in hexadecimal using \`strconv.FormatInt(255, 16)\` and print \`ff\`.`,
    hints: ["Call `strconv.FormatInt(255, 16)`.", "Print the result."],
    keyTakeaway: "`strconv` is the fastest standard way to convert between strings and primitives.",
    starterCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	fmt.Println(strconv.FormatInt(255, 16))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	fmt.Println(strconv.FormatInt(255, 16))
}
`,
    tests: [{ id: "t1", description: "Prints ff", type: "stdout_exact", expected: "ff" }],
  },
  {
    id: "17-07",
    moduleId: "17-standard-library",
    title: "math",
    slug: "math",
    explanationMarkdown: `# math\n\n\`math\` provides IEEE-754 floating-point constants and functions (\`Max\`, \`Min\`, \`Abs\`, \`Pow\`, \`Sqrt\`, \`Ceil\`, \`Floor\`, \`Round\`).`,
    exercise: `Print \`math.Ceil(2.1)\`, \`math.Floor(2.9)\`, and \`math.Pow(2, 5)\`.`,
    hints: ["Import `\"math\"`.", "Print `math.Ceil(2.1), math.Floor(2.9), math.Pow(2, 5)`."],
    keyTakeaway: "In Go 1.21+, prefer built-in `min`/`max` for integers and `math` for floating-point math.",
    starterCode: `package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Println(math.Ceil(2.1), math.Floor(2.9), math.Pow(2, 5))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Println(math.Ceil(2.1), math.Floor(2.9), math.Pow(2, 5))
}
`,
    tests: [{ id: "t1", description: "Prints 3 2 32", type: "stdout_exact", expected: "3 2 32" }],
  },
  {
    id: "17-08",
    moduleId: "17-standard-library",
    title: "math/rand",
    slug: "math-rand",
    explanationMarkdown: `# math/rand\n\n\`math/rand/v2\` (Go 1.22+) and \`math/rand\` provide fast pseudo-random numbers for jitter, shuffling, and simulations. For security tokens, always use \`crypto/rand\`.`,
    exercise: `Generate a deterministic number \`rand.New(rand.NewSource(42)).Intn(100)\` and verify it is in range.`,
    hints: ["Create `r := rand.New(rand.NewSource(42))`.", "Call `r.Intn(100)`."],
    keyTakeaway: "Use `math/rand` for simulations/jitter and `crypto/rand` for keys, nonces, and session IDs.",
    starterCode: `package main

import (
	"fmt"
	"math/rand"
)

func main() {
	r := rand.New(rand.NewSource(42))
	n := r.Intn(100)
	fmt.Printf("in_range=%v\\n", n >= 0 && n < 100)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"math/rand"
)

func main() {
	r := rand.New(rand.NewSource(42))
	n := r.Intn(100)
	fmt.Printf("in_range=%v\\n", n >= 0 && n < 100)
}
`,
    tests: [{ id: "t1", description: "Prints in_range=true", type: "stdout_exact", expected: "in_range=true" }],
  },
  {
    id: "17-09",
    moduleId: "17-standard-library",
    title: "time",
    slug: "time",
    explanationMarkdown: `# time\n\nGo's \`time.Format\` uses a memorable reference timestamp instead of \`YYYY-MM-DD\`: **\`Mon Jan 2 15:04:05 MST 2006\`** (\`01/02 03:04:05PM '06 -0700\`).`,
    exercise: `Parse \`"2026-12-02"\` with \`time.Parse("2006-01-02", ...)\` and print its year \`2026\`.`,
    hints: ["Use layout `\"2006-01-02\"`.", "Call `t, _ := time.Parse(\"2006-01-02\", \"2026-12-02\")`.", "Print `t.Year()`."],
    keyTakeaway: "Memorize Go's reference date `2006-01-02 15:04:05` (or use `time.RFC3339` / `time.DateOnly`).",
    starterCode: `package main

import (
	"fmt"
	"time"
)

func main() {
	t, _ := time.Parse("2006-01-02", "2026-12-02")
	fmt.Println(t.Year())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

func main() {
	t, _ := time.Parse("2006-01-02", "2026-12-02")
	fmt.Println(t.Year())
}
`,
    tests: [{ id: "t1", description: "Prints 2026", type: "stdout_exact", expected: "2026" }],
  },
  {
    id: "17-10",
    moduleId: "17-standard-library",
    title: "sort",
    slug: "sort",
    explanationMarkdown: `# sort\n\n\`sort.Ints\`, \`sort.Strings\`, and \`sort.Slice\` sort slices in place. \`sort.Search\` performs binary search on sorted data.`,
    exercise: `Sort \`nums := []int{30, 10, 20}\` in descending order using \`sort.Slice\`.`,
    hints: ["Call `sort.Slice(nums, func(i, j int) bool { return nums[i] > nums[j] })`.", "Print `nums`."],
    keyTakeaway: "`sort.Slice` sorts any slice with a custom comparator; in Go 1.21+, `slices.Sort` is even faster via generics.",
    starterCode: `package main

import (
	"fmt"
	"sort"
)

func main() {
	nums := []int{30, 10, 20}
	sort.Slice(nums, func(i, j int) bool { return nums[i] > nums[j] })
	fmt.Println(nums)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
)

func main() {
	nums := []int{30, 10, 20}
	sort.Slice(nums, func(i, j int) bool { return nums[i] > nums[j] })
	fmt.Println(nums)
}
`,
    tests: [{ id: "t1", description: "Prints [30 20 10]", type: "stdout_exact", expected: "[30 20 10]" }],
  },
  {
    id: "17-11",
    moduleId: "17-standard-library",
    title: "slices",
    slug: "slices",
    explanationMarkdown: `# slices\n\nAdded in Go 1.21, the generic \`slices\` package provides \`Contains\`, \`Sort\`, \`Index\`, \`Clone\`, \`Equal\`, and \`Reverse\` without \`interface{}\` boxing.`,
    exercise: `Sort \`[]string{"z", "a", "m"}\` with \`slices.Sort\` and check \`slices.Contains(..., "m")\`.`,
    hints: ["Import `\"slices\"`.", "Call `slices.Sort(s)` and `slices.Contains(s, \"m\")`."],
    keyTakeaway: "Prefer the generic `slices` package over `sort.Strings` / manual membership loops.",
    starterCode: `package main

import (
	"fmt"
	"slices"
)

func main() {
	s := []string{"z", "a", "m"}
	slices.Sort(s)
	fmt.Println(s, slices.Contains(s, "m"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"slices"
)

func main() {
	s := []string{"z", "a", "m"}
	slices.Sort(s)
	fmt.Println(s, slices.Contains(s, "m"))
}
`,
    tests: [{ id: "t1", description: "Prints [a m z] true", type: "stdout_exact", expected: "[a m z] true" }],
  },
  {
    id: "17-12",
    moduleId: "17-standard-library",
    title: "maps",
    slug: "maps",
    explanationMarkdown: `# maps\n\nAdded in Go 1.21, the generic \`maps\` package gives you \`maps.Clone\`, \`maps.Equal\`, \`maps.Copy\`, and \`maps.DeleteFunc\`.`,
    exercise: `Clone \`a := map[string]int{"x": 1}\` with \`maps.Clone\` and verify \`maps.Equal(a, b)\` is \`true\`.`,
    hints: ["Import `\"maps\"`.", "Call `b := maps.Clone(a)`.", "Print `maps.Equal(a, b)`."],
    keyTakeaway: "Use `maps.Clone` and `maps.Equal` instead of hand-rolled map copy/comparison loops.",
    starterCode: `package main

import (
	"fmt"
	"maps"
)

func main() {
	a := map[string]int{"x": 1}
	b := maps.Clone(a)
	fmt.Println("equal:", maps.Equal(a, b))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"maps"
)

func main() {
	a := map[string]int{"x": 1}
	b := maps.Clone(a)
	fmt.Println("equal:", maps.Equal(a, b))
}
`,
    tests: [{ id: "t1", description: "Prints equal: true", type: "stdout_exact", expected: "equal: true" }],
  },
  {
    id: "17-13",
    moduleId: "17-standard-library",
    title: "reflect",
    slug: "reflect",
    explanationMarkdown: `# reflect\n\n\`reflect\` inspects types, struct fields, and struct tags at runtime—powering \`encoding/json\` and \`fmt\`. Avoid it on hot paths where generics or interfaces work.`,
    exercise: `Read the \`json\` struct tag of field \`Name\` using \`reflect.TypeOf\`.`,
    hints: ["Call `t := reflect.TypeOf(User{})`.", "Get `f, _ := t.FieldByName(\"Name\")`.", "Print `f.Tag.Get(\"json\")`."],
    keyTakeaway: "Use `reflect` for serializers, ORMs, and validators; keep domain logic statically typed.",
    starterCode: `package main

import (
	"fmt"
	"reflect"
)

type User struct {
	Name string \`json:"user_name"\`
}

func main() {
	f, _ := reflect.TypeOf(User{}).FieldByName("Name")
	fmt.Println(f.Tag.Get("json"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"reflect"
)

type User struct {
	Name string \`json:"user_name"\`
}

func main() {
	f, _ := reflect.TypeOf(User{}).FieldByName("Name")
	fmt.Println(f.Tag.Get("json"))
}
`,
    tests: [{ id: "t1", description: "Prints user_name", type: "stdout_exact", expected: "user_name" }],
  },
  {
    id: "17-14",
    moduleId: "17-standard-library",
    title: "regexp",
    slug: "regexp",
    explanationMarkdown: `# regexp\n\n\`regexp\` implements linear-time RE2 regular expressions (immune to catastrophic backtracking!). Always compile regexes once at package level with \`regexp.MustCompile\`.`,
    exercise: `Compile \`^v\\d+\\.\\d+$\` and match \`"v1.23"\`.`,
    hints: ["Use `var verRe = regexp.MustCompile(\"^v\\\\d+\\\\.\\\\d+$\")`.", "Call `verRe.MatchString(\"v1.23\")`."],
    keyTakeaway: "Compile regexes once with `regexp.MustCompile` at package scope—never inside request handlers or loops.",
    starterCode: `package main

import (
	"fmt"
	"regexp"
)

var verRe = regexp.MustCompile(\`^v\d+\.\d+$\`)

func main() {
	fmt.Println(verRe.MatchString("v1.23"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"regexp"
)

var verRe = regexp.MustCompile(\`^v\d+\.\d+$\`)

func main() {
	fmt.Println(verRe.MatchString("v1.23"))
}
`,
    tests: [{ id: "t1", description: "Prints true", type: "stdout_exact", expected: "true" }],
  },
  {
    id: "17-15",
    moduleId: "17-standard-library",
    title: "encoding/json",
    slug: "encoding-json",
    explanationMarkdown: `# encoding/json\n\n\`encoding/json\` handles JSON marshaling, unmarshaling, and streaming via \`Encoder\` / \`Decoder\`.`,
    exercise: `Marshal \`struct{ OK bool }{true}\` and print \`{"OK":true}\`.`,
    hints: ["Call `json.Marshal`.", "Print `string(b)`."],
    keyTakeaway: "Use `encoding/json` with explicit `json:\"snake_case\"` tags for clean API contracts.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	b, _ := json.Marshal(struct{ OK bool }{true})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	b, _ := json.Marshal(struct{ OK bool }{true})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints {\"OK\":true}", type: "stdout_exact", expected: '{"OK":true}' }],
  },
  {
    id: "17-16",
    moduleId: "17-standard-library",
    title: "encoding/csv",
    slug: "encoding-csv",
    explanationMarkdown: `# encoding/csv\n\n\`encoding/csv\` reads and writes comma-separated (or custom-delimiter) records cleanly.`,
    exercise: `Write two CSV rows into a \`bytes.Buffer\` using \`csv.NewWriter\`, call \`Flush()\`, and print the buffer.`,
    hints: ["Call `w := csv.NewWriter(&buf)`.", "Write rows with `w.Write([]string{...})` and `w.Flush()`."],
    keyTakeaway: "Always call `w.Flush()` and check `w.Error()` when using `csv.Writer`.",
    starterCode: `package main

import (
	"bytes"
	"encoding/csv"
	"fmt"
	"strings"
)

func main() {
	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	_ = w.Write([]string{"id", "role"})
	_ = w.Write([]string{"1", "admin"})
	w.Flush()
	fmt.Println(strings.TrimSpace(buf.String()))
}
`,
    solutionCode: `package main

import (
	"bytes"
	"encoding/csv"
	"fmt"
	"strings"
)

func main() {
	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	_ = w.Write([]string{"id", "role"})
	_ = w.Write([]string{"1", "admin"})
	w.Flush()
	fmt.Println(strings.TrimSpace(buf.String()))
}
`,
    tests: [{ id: "t1", description: "Prints CSV rows", type: "stdout_contains", expected: "1,admin" }],
  },
  {
    id: "17-17",
    moduleId: "17-standard-library",
    title: "net",
    slug: "net",
    explanationMarkdown: `# net\n\n\`net\` provides portable TCP/UDP sockets, IP parsing (\`net/netip\`), and \`net.JoinHostPort\`, which safely brackets IPv6 addresses (\`[::1]:8080\`).`,
    exercise: `Join host \`"::1"\` and port \`"8080"\` with \`net.JoinHostPort\` and print \`[::1]:8080\`.`,
    hints: ["Import `\"net\"`.", "Call `net.JoinHostPort(\"::1\", \"8080\")`."],
    keyTakeaway: "Always use `net.JoinHostPort` instead of `host + \":\" + port` so IPv6 addresses work.",
    starterCode: `package main

import (
	"fmt"
	"net"
)

func main() {
	fmt.Println(net.JoinHostPort("::1", "8080"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net"
)

func main() {
	fmt.Println(net.JoinHostPort("::1", "8080"))
}
`,
    tests: [{ id: "t1", description: "Prints [::1]:8080", type: "stdout_exact", expected: "[::1]:8080" }],
  },
  {
    id: "17-18",
    moduleId: "17-standard-library",
    title: "net/http",
    slug: "net-http",
    explanationMarkdown: `# net/http\n\nGo's \`net/http\` is production-ready out of the box (HTTP/1.1, HTTP/2, TLS, connection pooling, and Go 1.22+ method+path routing in \`http.ServeMux\`).`,
    exercise: `Test an \`http.ServeMux\` route \`"/ping"\` with \`httptest.NewRecorder\` and print \`pong\`.`,
    hints: ["Create `mux := http.NewServeMux()`.", "Register `mux.HandleFunc(\"/ping\", ...)`.", "Serve a test request with `httptest.NewRecorder()`."],
    keyTakeaway: "`net/http` gives you a production-grade HTTP server and client with zero third-party dependencies.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/ping", func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("pong"))
	})
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest("GET", "/ping", nil))
	fmt.Println(rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/ping", func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("pong"))
	})
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest("GET", "/ping", nil))
	fmt.Println(rec.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints pong", type: "stdout_exact", expected: "pong" }],
  },
  {
    id: "17-19",
    moduleId: "17-standard-library",
    title: "context",
    slug: "context-stdlib",
    explanationMarkdown: `# context\n\n\`context\` carries deadlines, cancellation, and request-scoped metadata across goroutine and network boundaries.`,
    exercise: `Derive a child context with \`context.WithCancel\`, cancel it, and print \`context canceled\`.`,
    hints: ["Call `ctx, cancel := context.WithCancel(context.Background())`.", "Call `cancel()` and print `ctx.Err()`."],
    keyTakeaway: "Every blocking I/O or RPC function in Go should accept `ctx context.Context` as its first argument.",
    starterCode: `package main

import (
	"context"
	"fmt"
)

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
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
	fmt.Println(ctx.Err())
}
`,
    tests: [{ id: "t1", description: "Prints context canceled", type: "stdout_exact", expected: "context canceled" }],
  },
  {
    id: "17-20",
    moduleId: "17-standard-library",
    title: "sync",
    slug: "sync-stdlib",
    explanationMarkdown: `# sync\n\n\`sync\` provides \`Mutex\`, \`RWMutex\`, \`WaitGroup\`, \`Once\`, \`Pool\`, \`Cond\`, and \`Map\`.`,
    exercise: `Use \`sync.Once\` to print \`init\` exactly once.`,
    hints: ["Declare `var once sync.Once`.", "Call `once.Do(func() { fmt.Println(\"init\") })` twice."],
    keyTakeaway: "`sync` primitives are your building blocks for thread-safe in-memory state.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var once sync.Once
	once.Do(func() { fmt.Println("init") })
	once.Do(func() { fmt.Println("init") })
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

func main() {
	var once sync.Once
	once.Do(func() { fmt.Println("init") })
	once.Do(func() { fmt.Println("init") })
}
`,
    tests: [{ id: "t1", description: "Prints init once", type: "stdout_exact", expected: "init" }],
  },
  {
    id: "17-21",
    moduleId: "17-standard-library",
    title: "sync/atomic",
    slug: "sync-atomic",
    explanationMarkdown: `# sync/atomic\n\n\`sync/atomic\` provides lock-free atomic types (\`atomic.Bool\`, \`atomic.Int64\`, \`atomic.Pointer[T]\`).`,
    exercise: `Swap \`atomic.Bool\` from \`false\` to \`true\` using \`CompareAndSwap\` and print \`swapped=true\`.`,
    hints: ["Declare `var ready atomic.Bool`.", "Call `ready.CompareAndSwap(false, true)`."],
    keyTakeaway: "`atomic.Bool` and `atomic.Int64` prevent torn reads/writes without mutex overhead.",
    starterCode: `package main

import (
	"fmt"
	"sync/atomic"
)

func main() {
	var ready atomic.Bool
	swapped := ready.CompareAndSwap(false, true)
	fmt.Printf("swapped=%v\\n", swapped)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync/atomic"
)

func main() {
	var ready atomic.Bool
	swapped := ready.CompareAndSwap(false, true)
	fmt.Printf("swapped=%v\\n", swapped)
}
`,
    tests: [{ id: "t1", description: "Prints swapped=true", type: "stdout_exact", expected: "swapped=true" }],
  },
  {
    id: "17-22",
    moduleId: "17-standard-library",
    title: "errors",
    slug: "errors-stdlib",
    explanationMarkdown: `# errors\n\n\`errors\` provides \`New\`, \`Is\`, \`As\`, \`Unwrap\`, and \`Join\` for idiomatic error inspection.`,
    exercise: `Check \`errors.Is\` on a wrapped \`ErrTimeout\` and print \`true\`.`,
    hints: ["Wrap `ErrTimeout` with `%w`.", "Test `errors.Is(err, ErrTimeout)`."],
    keyTakeaway: "Always inspect errors with `errors.Is` and `errors.As`.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrTimeout = errors.New("timeout")

func main() {
	err := fmt.Errorf("rpc: %w", ErrTimeout)
	fmt.Println(errors.Is(err, ErrTimeout))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrTimeout = errors.New("timeout")

func main() {
	err := fmt.Errorf("rpc: %w", ErrTimeout)
	fmt.Println(errors.Is(err, ErrTimeout))
}
`,
    tests: [{ id: "t1", description: "Prints true", type: "stdout_exact", expected: "true" }],
  },
  {
    id: "17-23",
    moduleId: "17-standard-library",
    title: "log",
    slug: "log",
    explanationMarkdown: `# log\n\nThe classic \`log\` package writes timestamped messages to \`os.Stderr\` safely across goroutines. Avoid \`log.Fatal\` in library code because it calls \`os.Exit(1)\` without running \`defer\`s.`,
    exercise: `Write a custom-prefixed log line into a \`bytes.Buffer\` using \`log.New(&buf, "[APP] ", 0)\` and print it.`,
    hints: ["Import `\"log\"`.", "Create `l := log.New(&buf, \"[APP] \", 0)`.", "Call `l.Println(\"ready\")`."],
    keyTakeaway: "Prefer returning errors over `log.Fatal` so `defer` cleanup still executes.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"log"
	"strings"
)

func main() {
	var buf bytes.Buffer
	l := log.New(&buf, "[APP] ", 0)
	l.Println("ready")
	fmt.Println(strings.TrimSpace(buf.String()))
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"log"
	"strings"
)

func main() {
	var buf bytes.Buffer
	l := log.New(&buf, "[APP] ", 0)
	l.Println("ready")
	fmt.Println(strings.TrimSpace(buf.String()))
}
`,
    tests: [{ id: "t1", description: "Prints [APP] ready", type: "stdout_exact", expected: "[APP] ready" }],
  },
  {
    id: "17-24",
    moduleId: "17-standard-library",
    title: "log/slog",
    slug: "log-slog",
    explanationMarkdown: `# log/slog\n\nIntroduced in Go 1.21, \`log/slog\` is Go's official **structured logging** package supporting key-value pairs, log levels, and JSON output (\`slog.NewJSONHandler\`).`,
    exercise: `Create a \`slog.NewJSONHandler\` writing to a \`bytes.Buffer\` and log \`"started"\` with \`"port", 8080\`.`,
    hints: ["Import `\"log/slog\"`.", "Create `logger := slog.New(slog.NewJSONHandler(&buf, nil))`.", "Call `logger.Info(\"started\", \"port\", 8080)`."],
    keyTakeaway: "`log/slog` gives you zero-dependency, high-performance structured JSON logging in the standard library.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"log/slog"
)

func main() {
	var buf bytes.Buffer
	logger := slog.New(slog.NewJSONHandler(&buf, nil))
	logger.Info("started", "port", 8080)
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
	logger := slog.New(slog.NewJSONHandler(&buf, nil))
	logger.Info("started", "port", 8080)
	fmt.Print(buf.String())
}
`,
    tests: [{ id: "t1", description: "Prints structured JSON log with port 8080", type: "stdout_contains", expected: '"port":8080' }],
  },
  {
    id: "17-25",
    moduleId: "17-standard-library",
    title: "testing",
    slug: "testing-stdlib",
    explanationMarkdown: `# testing\n\n\`testing\` powers unit tests (\`T\`), benchmarks (\`B\`), and fuzz tests (\`F\`) via \`go test\`.`,
    exercise: `Check \`testing.Short()\` awareness and print \`testing_ready=true\`.`,
    hints: ["Import `\"testing\"`.", "Call `testing.Short()`.", "Print `testing_ready=true`."],
    keyTakeaway: "`testing.Short()` lets you skip slow integration tests when running `go test -short`.",
    starterCode: `package main

import (
	"fmt"
	"testing"
)

func main() {
	_ = testing.Short()
	fmt.Println("testing_ready=true")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"testing"
)

func main() {
	_ = testing.Short()
	fmt.Println("testing_ready=true")
}
`,
    tests: [{ id: "t1", description: "Prints testing_ready=true", type: "stdout_exact", expected: "testing_ready=true" }],
  },
  {
    id: "17-26",
    moduleId: "17-standard-library",
    title: "database/sql",
    slug: "database-sql",
    explanationMarkdown: `# database/sql\n\n\`database/sql\` provides a unified SQL interface with built-in **connection pooling** (\`sql.DB\`). Register a driver (like \`pgx\` or \`sqlite3\`) via blank import, and always use parameterized queries (\`$1\` / \`?\`) to prevent SQL injection.`,
    exercise: `Inspect \`sql.Drivers()\` (empty without a registered driver) and print \`drivers=0\`.`,
    hints: ["Import `\"database/sql\"`.", "Call `len(sql.Drivers())`.", "Print `drivers=0`."],
    keyTakeaway: "`*sql.DB` is a thread-safe connection pool—open it once at startup and reuse it across all handlers.",
    starterCode: `package main

import (
	"database/sql"
	"fmt"
)

func main() {
	fmt.Printf("drivers=%d\\n", len(sql.Drivers()))
}
`,
    solutionCode: `package main

import (
	"database/sql"
	"fmt"
)

func main() {
	fmt.Printf("drivers=%d\\n", len(sql.Drivers()))
}
`,
    tests: [{ id: "t1", description: "Prints drivers=0", type: "stdout_exact", expected: "drivers=0" }],
  },
  {
    id: "17-27",
    moduleId: "17-standard-library",
    title: "path/filepath",
    slug: "path-filepath",
    explanationMarkdown: `# path/filepath\n\n\`path/filepath\` cleans, joins, splits, and walks OS file paths safely across platforms.`,
    exercise: `Clean \`"a/b/../c/file.go"\` with \`filepath.Clean\` and print \`a/c/file.go\`.`,
    hints: ["Call `filepath.ToSlash(filepath.Clean(\"a/b/../c/file.go\"))`.", "Print the result."],
    keyTakeaway: "Use `filepath.Clean` and `filepath.Join` to normalize paths and prevent directory traversal bugs.",
    starterCode: `package main

import (
	"fmt"
	"path/filepath"
)

func main() {
	fmt.Println(filepath.ToSlash(filepath.Clean("a/b/../c/file.go")))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"path/filepath"
)

func main() {
	fmt.Println(filepath.ToSlash(filepath.Clean("a/b/../c/file.go")))
}
`,
    tests: [{ id: "t1", description: "Prints a/c/file.go", type: "stdout_exact", expected: "a/c/file.go" }],
  },
  {
    id: "17-28",
    moduleId: "17-standard-library",
    title: "crypto",
    slug: "crypto",
    explanationMarkdown: `# crypto\n\nGo's \`crypto/*\` packages (\`crypto/sha256\`, \`crypto/hmac\`, \`crypto/rand\`, \`crypto/tls\`) are memory-safe, audited, and constant-time where required (\`crypto/subtle\`).`,
    exercise: `Generate 16 cryptographically random bytes using \`crypto/rand.Read\` and print \`hex_len=32\`.`,
    hints: ["Import `\"crypto/rand\"` and `\"encoding/hex\"`.", "Fill `buf := make([]byte, 16)` with `rand.Read(buf)`.", "Print `len(hex.EncodeToString(buf))`."],
    keyTakeaway: "Always use `crypto/rand` for secrets, tokens, and IDs—never `math/rand`.",
    starterCode: `package main

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
)

func main() {
	b := make([]byte, 16)
	_, _ = rand.Read(b)
	fmt.Printf("hex_len=%d\\n", len(hex.EncodeToString(b)))
}
`,
    solutionCode: `package main

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
)

func main() {
	b := make([]byte, 16)
	_, _ = rand.Read(b)
	fmt.Printf("hex_len=%d\\n", len(hex.EncodeToString(b)))
}
`,
    tests: [{ id: "t1", description: "Prints hex_len=32", type: "stdout_exact", expected: "hex_len=32" }],
  },
];
