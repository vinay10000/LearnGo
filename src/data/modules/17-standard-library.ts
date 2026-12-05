import type { Lesson } from "@/types/curriculum";

export const MODULE_17_LESSONS: Lesson[] = [
  {
    id: "17-01",
    moduleId: "17-standard-library",
    title: "Formatted I/O with fmt",
    slug: "fmt",
    explanationMarkdown: `# Formatted I/O with fmt

\`fmt\` is a Go package that converts values to text. You use it to make log lines, HTTP error messages, and CLI tables. A struct is a group of named fields. A verb is a placeholder such as \`%s\` that controls how one value is converted.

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

## How to use format verbs

A format verb starts with \`%\`. It controls how Go turns a value into text. \`%s\` prints a string. \`%d\` prints a base-10 integer. \`%.2f\` prints a float rounded to two decimal places.

Use \`%v\` when you debug or you do not know the type. \`%v\` prints any value in its default format. Use \`%+v\` to include struct field names. Use \`%#v\` to print valid Go syntax.

\`\`\`go
type Job struct{ ID int; OK bool }
j := Job{ID: 7, OK: true}

fmt.Printf("%v\\n", j)  // {7 true}
fmt.Printf("%+v\\n", j) // {ID:7 OK:true}
fmt.Printf("%T\\n", j)  // main.Job
\`\`\`

> **Gotcha:** \`fmt.Printf\` does not add a newline at the end. Add \`\\n\` at the end. If you do not add it, the next print statement writes on the same line. Some tests will fail to match.

## How to write to a writer with Fprintf

A writer is a value that accepts bytes. \`io.Writer\` is the writer interface. Many people build a string with \`fmt.Sprintf\` first. Then they write that string to a file or an HTTP response. You can call \`fmt.Fprintf(w, ...)\` directly on the writer. This avoids making an extra string. \`Fprintf\` works on \`os.Stderr\`, \`bytes.Buffer\`, files, and \`http.ResponseWriter\`.

## How to wrap an error with %w

\`fmt.Errorf\` builds an error message like \`Sprintf\`. Use \`%w\` instead of \`%v\` to wrap the original error. A wrapped error keeps a link to the original error. \`errors.Is\` and \`errors.As\` can inspect the original error later.

> **Why it matters:** \`fmt\` uses reflection to inspect each argument. Reflection means Go checks the type of a value when the program runs. \`fmt\` is fast enough for logs and CLI output. \`strconv\` is faster in a loop that runs millions of times per second. Use \`strconv\` in that loop.

Use \`fmt.Sprintf\` for strings. Use \`fmt.Fprintf\` for writers. Use \`fmt.Errorf\` with \`%w\` for errors.`,
    exercise: `Write code that formats and prints a version string.

1. Use \`fmt.Sprintf\` with the format \`"%s %.2f"\`, the string \`"Go"\`, and the float \`1.23\`.
2. Use \`fmt.Println\` to print the string that \`Sprintf\` returns.

Expected output:

\`\`\`
Go 1.23
\`\`\``,
    hints: [
      "Use `fmt.Sprintf` to build a formatted string. It returns a string and does not print.",
      "Pass `\"%s %.2f\"`, `\"Go\"`, and `1.23` to `fmt.Sprintf`.",
      "Write `fmt.Println(fmt.Sprintf(\"%s %.2f\", \"Go\", 1.23))`.",
    ],
    keyTakeaway:
      "Use `Sprintf` for strings, `Fprintf` for writers, and `Errorf` with `%w` for wrapped errors.",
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

The \`os\` package gives you access to the host operating system. You use it to read files, read environment variables, read command-line arguments, and exit the process with a status code. One environment variable is a named value that the operating system passes to the program. The \`os\` functions work the same way on Linux, macOS, and Windows.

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

## How to tell an empty value from an unset variable

\`os.Getenv("DEBUG")\` returns \`""\` in two cases. The variable is not set. Or someone set it to \`DEBUG=""\`. Use \`os.LookupEnv\` when these two cases mean different things. \`LookupEnv\` returns a boolean. The boolean is \`true\` if the variable exists. The boolean is \`false\` if the variable does not exist.

## How to open and close a file

For a small config file, use \`os.ReadFile\`. It reads the whole file. It closes the file for you. For a large file, use \`os.Open\` to get a file handle. A file handle is the value that represents the open file. Write \`defer f.Close()\` at once after the open. \`defer\` runs \`f.Close()\` when the function returns.

\`\`\`go
f, err := os.Open("data.txt")
if err != nil {
	return err
}
defer f.Close()
\`\`\`

> **Gotcha:** \`os.Exit(code)\` stops the program at once. It does not run any \`defer\` statements. Use \`os.Exit\` only in \`main\`. In a helper function, return an error. The caller can run cleanup and then exit.

## What process values os gives you

\`os.Getpid()\` returns the current process ID. A process ID is the number the operating system gives to the running program. \`os.Args\` holds the command-line arguments. The first item is the program name. \`os.Hostname()\` returns the machine name. Use these values in structured logs and lock files. A structured log is a log line with named fields. A lock file is a file that marks that a process is running.

Use \`os\` when your program works with the host operating system. Use \`os.LookupEnv\` instead of \`os.Getenv\` when it matters if the variable exists.`,
    exercise: `Write code that prints whether the process ID is greater than 0.

1. Call \`os.Getpid()\` to get the current process ID.
2. Check if the result is greater than \`0\`.
3. Use \`fmt.Printf\` to print \`pid>0: true\`.

Expected output:

\`\`\`
pid>0: true
\`\`\``,
    hints: [
      "Use `os.Getpid()`. It returns the process ID as an `int`.",
      "Write `os.Getpid() > 0`. This gives a boolean.",
      "Write `fmt.Printf(\"pid>0: %v\\n\", os.Getpid() > 0)`.",
    ],
    keyTakeaway:
      "Use `os.LookupEnv` instead of `os.Getenv` when you need to tell an empty variable from an unset variable.",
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

The \`io\` package defines two interfaces: \`io.Reader\` and \`io.Writer\`. An interface is a list of methods that a type must have. \`Reader\` has one method, \`Read\`. \`Read\` reads bytes into a byte slice. \`Writer\` has one method, \`Write\`. \`Write\` writes bytes from a byte slice. Bytes can come from a file on disk, an HTTP request body, a TCP socket, a compressed archive, or a string in a unit test. One function that accepts \`io.Reader\` can read from any of these sources.

\`\`\`go
type Reader interface {
	Read(p []byte) (n int, err error)
}

type Writer interface {
	Write(p []byte) (n int, err error)
}
\`\`\`

Files (\`*os.File\`), buffers (\`*bytes.Buffer\`), network connections (\`net.Conn\`), and \`strings.NewReader\` all have a \`Read\` method. They all implement \`io.Reader\`. A function that accepts an \`io.Reader\` works with all of them.

| Helper | Purpose | Memory profile |
| :--- | :--- | :--- |
| \`io.ReadAll(r)\` | Read everything into a \`[]byte\` | Loads full input in RAM |
| \`io.Copy(dst, src)\` | Stream from \`Reader\` to \`Writer\` | Fixed 32 KB buffer |
| \`io.LimitReader(r, n)\` | Stop reading after \`n\` bytes | Protects against huge payloads |
| \`io.MultiWriter(w1, w2)\` | Write to multiple targets at once | Streams to all writers |

## When to use io.Copy and when to use io.ReadAll

Use \`io.ReadAll(r)\` for a small payload, such as a JSON config or short test input. \`io.EOF\` means "end of file". \`ReadAll\` reads until it gets \`io.EOF\`. It returns the full byte slice. Use \`io.Copy(dst, src)\` to stream bytes from a \`Reader\` to a \`Writer\`. Streaming means you move the bytes a piece at a time. You do not load all bytes into memory first.

\`\`\`go
r := strings.NewReader("hello")
data, err := io.ReadAll(r)
if err != nil {
	log.Fatal(err)
}
fmt.Println(string(data)) // hello
\`\`\`

> **Why it matters:** \`io.ReadAll\` on an untrusted HTTP upload or a 2 GB file can use all the memory on your server. When you only need to move bytes from one place to another, use \`io.Copy(dst, src)\`. \`Copy\` uses a fixed 32 KB buffer. Memory use stays flat.

## How to combine readers and writers

\`io.Reader\` and \`io.Writer\` each have one method. You can wrap one reader or writer with another. Wrap an untrusted body with \`io.LimitReader(r, 1<<20)\`. This stops reading after 1 MB. Pass \`io.MultiWriter(file, os.Stdout)\` to write the same bytes to a file and to the terminal at the same time.

Write your own functions to accept \`io.Reader\` and \`io.Writer\`. Do not accept \`*os.File\` or \`[]byte\` unless you need those exact types. Code that accepts the interfaces works with more sources. It is also easy to test.`,
    exercise: `Write code that reads all bytes from a string backed reader and prints them.

1. Create a reader with \`strings.NewReader("io-ok")\`.
2. Use \`io.ReadAll\` to read all bytes from the reader.
3. Convert the byte slice to a \`string\` and print it.

Expected output:

\`\`\`
io-ok
\`\`\``,
    hints: [
      "Use `io.ReadAll`. It takes an `io.Reader` and returns `([]byte, error)`.",
      "Pass `strings.NewReader(\"io-ok\")` to `io.ReadAll`.",
      "Write `b, _ := io.ReadAll(strings.NewReader(\"io-ok\"))`. Then write `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "Accept `io.Reader` and `io.Writer` in your functions. The same code then works with files, network streams, and test data in memory.",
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

The \`bufio\` package adds buffering to readers and writers. A buffer is memory that holds data in transit. A system call is a request from your program to the operating system. Each system call is slow. If you read one byte at a time, you make a system call for each byte. If you write thousands of tiny lines to disk, you make a system call for each line. \`bufio\` collects the data in memory first. It then makes a few large system calls. \`bufio\` also gives you a \`Scanner\`. A Scanner reads input one token at a time. A token is one line or one word, based on the split function you set.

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

## How to use bufio.Scanner

By default, Scanner splits input at newlines. The split function is \`bufio.ScanLines\`. Call \`sc.Split(bufio.ScanWords)\` to split on whitespace instead. Whitespace-delimited means words separated by spaces. This works well for counting words and for parsing space-separated data. Memory use stays constant. Constant memory means the program uses the same amount of memory for any input size.

Each call to \`sc.Scan()\` moves to the next token. It returns \`true\` until the input ends or an error occurs. Check \`sc.Err()\` after the loop. \`Err()\` returns the first error the Scanner met. Without this check, an I/O error goes unnoticed.

> **Gotcha:** Scanner has a default maximum token size of 64 KB. If one line in a log file is longer than 64 KB, \`sc.Scan()\` stops and \`sc.Err()\` returns \`bufio.ErrTooLong\`. Raise the limit with \`sc.Buffer(buf, maxSize)\`. Or use \`bufio.Reader.ReadString('\\n')\` to read a line.

## When to call Flush on a bufio.Writer

When you wrap an \`io.Writer\` with \`bufio.NewWriter(w)\`, writes stay in memory until the buffer fills up. \`Flush()\` writes the data in the buffer to the writer. If your program exits without calling \`w.Flush()\`, the last chunk of data never reaches the file or socket.

Use Scanner to read text with constant memory use. Check \`sc.Err()\` after scanning. Call \`w.Flush()\` after buffered writes.`,
    exercise: `Write code that counts the words in a short string. Use a Scanner. Do not load a slice of substrings into memory.

1. Create a \`bufio.Scanner\` over \`strings.NewReader("go is fast")\`.
2. Call \`sc.Split(bufio.ScanWords)\` to set the split function.
3. Loop with \`for sc.Scan()\` and count the tokens.
4. Print \`words=3\` with the count.

Expected output:

\`\`\`
words=3
\`\`\``,
    hints: [
      "Use `bufio.NewScanner`. By default it splits on lines. Use `sc.Split` to change how it splits tokens.",
      "Pass `bufio.ScanWords` to `sc.Split`. Add 1 to a counter inside `for sc.Scan()`.",
      "Write `fmt.Printf(\"words=%d\\n\", n)`.",
    ],
    keyTakeaway:
      "Use `bufio.Scanner` to read lines or words with constant memory use. Check `sc.Err()` after scanning and call `w.Flush()` after buffered writes.",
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
    explanationMarkdown: `# strings

The \`strings\` package gives you functions to work with text. Text in Go uses UTF-8 encoding. UTF-8 is a way to store text as bytes so that characters from many languages can be stored. The functions include \`strings.Cut\`, \`Split\`, \`Join\`, \`HasPrefix\`, and \`Builder\`. \`Cut\` splits a string at the first match of a separator and returns the parts before and after it. \`Builder\` builds a string from many pieces.`,
    exercise: `Write code that splits a string at \`=\` and prints both parts.

1. Use \`strings.Cut\` on \`"key=value"\` with separator \`"="\`.
2. Print \`k=key v=value\`.

Expected output:

\`\`\`
k=key v=value
\`\`\``,
    hints: ["Use `strings.Cut`. It returns the part before the separator, the part after it, and a boolean `ok`.", "Pass `\"key=value\"` and `\"=\"` to `strings.Cut`.", "Write `k, v, _ := strings.Cut(\"key=value\", \"=\")`. Then write `fmt.Printf(\"k=%s v=%s\\n\", k, v)`." ],
    keyTakeaway: "`strings.Cut(s, sep)` (Go 1.18+) splits a string in one call. You do not need `strings.Index` and slicing.",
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
    explanationMarkdown: `# strconv

The \`strconv\` package converts between strings and basic values. Basic values are integers, floats, booleans, and quoted strings. To parse means to read a string and turn it into that value. To format means to turn a value into a string. \`strconv\` does this work directly. It does not use reflection. Reflection means Go checks the type of a value when the program runs. Because \`strconv\` does not use reflection, it has no reflection cost.`,
    exercise: `Write code that formats 255 in hexadecimal and prints the result.

1. Use \`strconv.FormatInt(255, 16)\`. The base 16 means hexadecimal.
2. Print the result. The result is \`ff\`.

Expected output:

\`\`\`
ff
\`\`\``,
    hints: ["Use `strconv.FormatInt`. It turns an integer into a string in a given base.", "Pass `255` as the integer and `16` as the base.", "Write `fmt.Println(strconv.FormatInt(255, 16))`."],
    keyTakeaway: "Use `strconv` to convert between strings and basic values. It is the fastest standard package for this work.",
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
    explanationMarkdown: `# math

The \`math\` package gives you constants and functions for floating-point numbers. A floating-point number is a number with a fractional part, such as \`2.1\`. IEEE-754 is the standard that defines how computers store these numbers. The functions include \`Max\`, \`Min\`, \`Abs\`, \`Pow\`, \`Sqrt\`, \`Ceil\`, \`Floor\`, and \`Round\`. \`Ceil\` rounds up to the next whole number. \`Floor\` rounds down to the whole number below. \`Pow\` raises a number to a power.`,
    exercise: `Write code that prints three math results.

1. Use \`math.Ceil(2.1)\` to round up.
2. Use \`math.Floor(2.9)\` to round down.
3. Use \`math.Pow(2, 5)\` to raise 2 to the power 5.
4. Print all three results.

Expected output:

\`\`\`
3 2 32
\`\`\``,
    hints: ["Import `\"math\"`.", "Use `math.Ceil(2.1)`, `math.Floor(2.9)`, and `math.Pow(2, 5)`.", "Write `fmt.Println(math.Ceil(2.1), math.Floor(2.9), math.Pow(2, 5))`."],
    keyTakeaway: "In Go 1.21+, use the built-in `min` and `max` for integers and use `math` for floating-point math.",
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
    explanationMarkdown: `# math/rand

The \`math/rand/v2\` package (Go 1.22+) and the \`math/rand\` package give you fast pseudo-random numbers. Pseudo-random means the numbers look random but a starting value controls them. Jitter is a small random delay. You use these numbers for jitter, shuffling, and simulations. Do not use them as security tokens. A security token is a secret value that proves identity. For security tokens, always use \`crypto/rand\`.`,
    exercise: `Write code that makes one number from a fixed starting value and checks its range.

1. Create a source with \`rand.NewSource(42)\` and a reader with \`rand.New\`.
2. Call \`Intn(100)\` to get a number from 0 to 99.
3. Print \`in_range=true\` if the number is from 0 to 99.

Expected output:

\`\`\`
in_range=true
\`\`\``,
    hints: ["Use `rand.New(rand.NewSource(42))` to create a source. The number 42 is the fixed starting value.", "Call `r.Intn(100)` to get a number from 0 to 99.", "Write `r := rand.New(rand.NewSource(42))`. Then write `n := r.Intn(100)`. Then write `fmt.Printf(\"in_range=%v\\n\", n >= 0 && n < 100)`."],
    keyTakeaway: "Use `math/rand` for simulations and jitter. Use `crypto/rand` for keys, nonces, and session IDs.",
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
    explanationMarkdown: `# time

The \`time\` package formats and parses dates and times. To format means to turn a time value into a string. To parse means to read a string and turn it into a time value. Go does not use \`YYYY-MM-DD\` as the layout. A layout is a string that shows where each part of the date goes. Go uses one fixed reference time: **\`Mon Jan 2 15:04:05 MST 2006\`**. You write your layout in the same form. For example, \`01/02 03:04:05PM '06 -0700\` is a layout.`,
    exercise: `Write code that parses a date string and prints its year.

1. Use the layout \`"2006-01-02"\` with \`time.Parse\`.
2. Parse the string \`"2026-12-02"\`.
3. Print the year from the result. The year is \`2026\`.

Expected output:

\`\`\`
2026
\`\`\``,
    hints: ["Use the layout `\"2006-01-02\"`. It means year, month, day.", "Write `t, _ := time.Parse(\"2006-01-02\", \"2026-12-02\")`.", "Write `fmt.Println(t.Year())`."],
    keyTakeaway: "Write layouts from the reference date `2006-01-02 15:04:05`, or use `time.RFC3339` or `time.DateOnly`.",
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
    explanationMarkdown: `# sort

The \`sort\` package sorts a slice in place. In place means the function changes the slice you pass in. It is a slice in Go, not a new copy. \`sort.Ints\` sorts integers. \`sort.Strings\` sorts strings. \`sort.Slice\` sorts any slice. You give \`Slice\` a less function. A less function says if the item at one index must go before the item at another index. \`sort.Search\` does a binary search. Binary search finds a value in sorted data by repeatedly cutting the search range in half.`,
    exercise: `Write code that sorts three numbers in descending order.

1. Set \`nums := []int{30, 10, 20}\`.
2. Use \`sort.Slice\` to sort in descending order. Descending means largest first.
3. Print \`nums\`.

Expected output:

\`\`\`
[30 20 10]
\`\`\``,
    hints: ["Use `sort.Slice`. Pass the slice and a function that returns true when the first item is greater.", "Write `sort.Slice(nums, func(i, j int) bool { return nums[i] > nums[j] })`.", "Write `fmt.Println(nums)`."],
    keyTakeaway: "Use `sort.Slice` to sort any slice with your own ordering rule. In Go 1.21+, `slices.Sort` is faster because it uses generics.",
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
    explanationMarkdown: `# slices

The \`slices\` package was added in Go 1.21. It works for any slice type. A generic function works with many types. The package provides \`Contains\`, \`Sort\`, \`Index\`, \`Clone\`, \`Equal\`, and \`Reverse\`. \`Contains\` checks if a value is in the slice. \`Clone\` makes a copy of the slice. \`Reverse\` puts the items in the opposite order. These functions do not use \`interface{}\` boxing. Boxing means a value is packed into a generic container so the type is lost. Generics keep the type.`,
    exercise: `Write code that sorts strings and checks for one value.

1. Set \`s := []string{"z", "a", "m"}\`.
2. Use \`slices.Sort(s)\` to sort the slice.
3. Use \`slices.Contains(s, "m")\` to check for \`"m"\`.
4. Print the slice and the check result.

Expected output:

\`\`\`
[a m z] true
\`\`\``,
    hints: ["Import `\"slices\"`.", "Write `slices.Sort(s)` to sort. Write `slices.Contains(s, \"m\")` to check.", "Write `fmt.Println(s, slices.Contains(s, \"m\"))`."],
    keyTakeaway: "Use the generic `slices` package instead of `sort.Strings` or a hand-written loop that checks each item.",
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
    explanationMarkdown: `# maps

The \`maps\` package was added in Go 1.21. It is a generic package. A generic function works with many types. The package gives you \`maps.Clone\`, \`maps.Equal\`, \`maps.Copy\`, and \`maps.DeleteFunc\`. \`Clone\` makes a copy of a map. \`Equal\` checks if two maps have the same keys and values. \`Copy\` copies items from one map into another. \`DeleteFunc\` deletes items where a function returns true.`,
    exercise: `Write code that copies a map and checks that the copy is equal.

1. Set \`a := map[string]int{"x": 1}\`.
2. Use \`maps.Clone(a)\` to make the copy \`b\`.
3. Use \`maps.Equal(a, b)\` to check. The result is \`true\`.
4. Print the result.

Expected output:

\`\`\`
equal: true
\`\`\``,
    hints: ["Import `\"maps\"`.", "Write `b := maps.Clone(a)`.", "Write `fmt.Println(\"equal:\", maps.Equal(a, b))`."],
    keyTakeaway: "Use `maps.Clone` and `maps.Equal` to copy and compare maps. You do not need to write your own loop.",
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
    explanationMarkdown: `# reflect

The \`reflect\` package lets your code inspect types while the program runs. Runtime means while the program is running, not when you compile it. You can inspect a type, a struct field, and a struct tag. A struct tag is text after a field that gives extra facts about the field, such as its JSON name. \`encoding/json\` and \`fmt\` use \`reflect\` to do their work. Do not use \`reflect\` in code that runs very often and must be fast if generics or interfaces can do the same job. A generic function works with many types. An interface is a list of methods that a type must have. A serializer turns values into a stored form such as JSON and back. An ORM maps struct values to database rows and back.`,
    exercise: `Write code that reads a struct tag with reflect.

1. Use \`reflect.TypeOf(User{})\` to get the type.
2. Use \`FieldByName("Name")\` to get the field \`Name\`.
3. Use \`Tag.Get("json")\` on the field to read the \`json\` tag.
4. Print the tag value.

Expected output:

\`\`\`
user_name
\`\`\``,
    hints: ["Use `reflect.TypeOf(User{})` to get the type of `User`.", "Write `f, _ := reflect.TypeOf(User{}).FieldByName(\"Name\")` to get the field.", "Write `fmt.Println(f.Tag.Get(\"json\"))`."],
    keyTakeaway: "Use `reflect` in serializers, ORMs, and validators. Keep your main domain logic statically typed, so the compiler checks the types.",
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
    explanationMarkdown: `# regexp

The \`regexp\` package matches text with regular expressions. A regular expression is a pattern that describes text. RE2 is the pattern language Go uses. RE2 works in linear time. Linear time means the work grows in direct proportion to the size of the input. RE2 does not have catastrophic backtracking. Backtracking means the matcher tries choices again and again. Catastrophic backtracking can make matching take a very long time on some inputs. Always compile each pattern once with \`regexp.MustCompile\`. Store it at package level, not inside a loop or a handler.`,
    exercise: `Write code that compiles a version pattern and tests a string against it.

1. Compile the pattern \`^v\\d+\\.\\d+$\` with \`regexp.MustCompile\`. The ^ means start of the string. The $ means end of the string.
2. Test \`"v1.23"\` with \`MatchString\`.
3. Print the result.

Expected output:

\`\`\`
true
\`\`\``,
    hints: ["Compile the pattern once at package level with `regexp.MustCompile`.", "Write `var verRe = regexp.MustCompile(\"^v\\\\d+\\\\.\\\\d+$\")`.", "Write `fmt.Println(verRe.MatchString(\"v1.23\"))`."],
    keyTakeaway: "Compile each regular expression once with `regexp.MustCompile` at package level. Do not compile it inside a request handler or a loop.",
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
    explanationMarkdown: `# encoding/json

The \`encoding/json\` package works with JSON. JSON is a text format for data, written with braces, brackets, commas, and colons. To marshal means to turn a Go value into JSON bytes. To unmarshal means to turn JSON bytes into a Go value. You can also stream JSON. Streaming means you read or write it a piece at a time. Use an \`Encoder\` to write JSON to a writer. Use a \`Decoder\` to read JSON from a reader. A tag such as \`json:"snake_case"\` sets the field name in JSON. Snake case means lower-case words joined by underscores, such as \`user_name\`.`,
    exercise: `Write code that turns a struct into JSON and prints it.

1. Marshal \`struct{ OK bool }{true}\` with \`json.Marshal\`.
2. Convert the bytes to a \`string\` and print it.

Expected output:

\`\`\`
{"OK":true}
\`\`\``,
    hints: ["Use `json.Marshal`. It returns JSON bytes and an error.", "Write `b, _ := json.Marshal(struct{ OK bool }{true})`.", "Write `fmt.Println(string(b))`."],
    keyTakeaway: "Use `encoding/json` with explicit `json:\"snake_case\"` tags. The tags set the field names in the JSON.",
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
    explanationMarkdown: `# encoding/csv

The \`encoding/csv\` package reads and writes CSV records. A CSV record is one row of fields. Fields are values separated by commas. You can use a different separator. A separator is the character between fields. A custom delimiter is a separator you choose yourself, not a comma.`,
    exercise: `Write code that writes two CSV rows to a buffer and prints the buffer.

1. Create a writer with \`csv.NewWriter\` on a \`bytes.Buffer\`.
2. Write the row \`"id"\`, \`"role"\` with \`w.Write\`.
3. Write the row \`"1"\`, \`"admin"\` with \`w.Write\`.
4. Call \`w.Flush()\`.
5. Print the buffer contents with no extra spaces at the ends.

Expected output:

\`\`\`
id,role
1,admin
\`\`\``,
    hints: ["Use `csv.NewWriter`. Pass a pointer to a `bytes.Buffer`.", "Write `w := csv.NewWriter(&buf)`. Then write each row with `w.Write`.", "Write `w.Flush()`. Then write `fmt.Println(strings.TrimSpace(buf.String()))`."],
    keyTakeaway: "Always call `w.Flush()` after writing with `csv.Writer`, and check `w.Error()`.",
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
    explanationMarkdown: `# net

The \`net\` package gives you network sockets that work on all platforms. A socket is an endpoint for sending and receiving data over a network. TCP and UDP are two protocols for sending that data. An IP address is the number that identifies a machine on a network. IPv6 is a newer form of IP address. It uses colons, such as \`::1\`. The \`net/netip\` subpackage parses IP addresses. \`net.JoinHostPort\` joins a host and a port into one string. It puts brackets around an IPv6 address, such as \`[::1]:8080\`.`,
    exercise: `Write code that joins a host and a port into one address string.

1. Use \`net.JoinHostPort\` with host \`"::1"\` and port \`"8080"\`.
2. Print the result.

Expected output:

\`\`\`
[::1]:8080
\`\`\``,
    hints: ["Import `\"net\"`.", "Pass `\"::1\"` and `\"8080\"` to `net.JoinHostPort`.", "Write `fmt.Println(net.JoinHostPort(\"::1\", \"8080\"))`."],
    keyTakeaway: "Use `net.JoinHostPort` instead of `host + \":\" + port`. Then IPv6 addresses work.",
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
    explanationMarkdown: `# net/http

Go's \`net/http\` package is a full HTTP server and client. HTTP is the protocol browsers and servers use to exchange pages and data. The package supports HTTP/1.1 and HTTP/2. It supports TLS, which encrypts the connection. It pools connections. Pooling means it keeps connections open and reuses them. In Go 1.22 and later, \`http.ServeMux\` can route by method and path together. A mux routes each request to a handler. A handler is a function that writes the response.`,
    exercise: `Write code that tests one route in your own mux and prints the response body.

1. Create a mux with \`http.NewServeMux()\`.
2. Register \`/ping\` with \`mux.HandleFunc\`. The handler writes \`pong\`.
3. Serve a test request with \`httptest.NewRecorder()\` and \`httptest.NewRequest\`.
4. Print the response body.

Expected output:

\`\`\`
pong
\`\`\``,
    hints: ["Create the mux with `mux := http.NewServeMux()`.", "Write `mux.HandleFunc(\"/ping\", ...)` to register the route.", "Write `rec := httptest.NewRecorder()`. Then write `mux.ServeHTTP(rec, httptest.NewRequest(\"GET\", \"/ping\", nil))`. Then write `fmt.Println(rec.Body.String())`."],
    keyTakeaway: "`net/http` gives you an HTTP server and client that work well in production. You need no extra packages.",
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
    explanationMarkdown: `# context

The \`context\` package carries three things between functions. A deadline is a time by which work must stop. Cancellation means telling running work to stop. Request-scoped metadata is data that belongs to one request, such as a request ID. You pass a context to a goroutine and to network calls. A goroutine is a function that runs at the same time as other functions. A child context comes from a parent context. If the parent is canceled, the child is canceled too. I/O means reading and writing data, such as files or a network. An RPC is a function call to code on another machine.`,
    exercise: `Write code that makes a child context, cancels it, and prints the error.

1. Use \`context.WithCancel(context.Background())\` to make the child context and a cancel function.
2. Call the cancel function.
3. Print \`ctx.Err()\`.

Expected output:

\`\`\`
context canceled
\`\`\``,
    hints: ["Use `context.WithCancel`. It takes a parent context and returns a child context and a cancel function.", "Write `ctx, cancel := context.WithCancel(context.Background())`.", "Write `cancel()`. Then write `fmt.Println(ctx.Err())`."],
    keyTakeaway: "Make every function that waits on I/O or an RPC call accept `ctx context.Context` as its first argument.",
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
    explanationMarkdown: `# sync

The \`sync\` package helps goroutines work together without data races. A data race is when two goroutines read and write the same memory at the same time and the result is wrong. A goroutine is a function that runs at the same time as other functions. The package provides \`Mutex\`, \`RWMutex\`, \`WaitGroup\`, \`Once\`, \`Pool\`, \`Cond\`, and \`Map\`. A \`Mutex\` locks a section of code so only one goroutine runs it at a time. \`Once\` runs a function one time only.`,
    exercise: `Write code that prints \`init\` one time only.

1. Declare \`var once sync.Once\`.
2. Call \`once.Do\` with a function that prints \`init\`.
3. Call \`once.Do\` again with the same function.

Expected output:

\`\`\`
init
\`\`\``,
    hints: ["Declare `var once sync.Once`.", "Pass a function that prints `\"init\"` to `once.Do`.", "Write `once.Do(func() { fmt.Println(\"init\") })` two times."],
    keyTakeaway: "Use `sync` types to share memory between goroutines safely.",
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
    explanationMarkdown: `# sync/atomic

The \`sync/atomic\` package gives you atomic types. An atomic operation reads or writes a value in one step that no other goroutine can interrupt. These types are lock-free. Lock-free means they work without a mutex lock. The package provides \`atomic.Bool\`, \`atomic.Int64\`, and \`atomic.Pointer[T]\`. The \`T\` is a type parameter. A type parameter means you choose the element type when you use it. A torn read is a read that gets part old value and part new value.`,
    exercise: `Write code that changes a bool from false to true in one atomic step.

1. Declare \`var ready atomic.Bool\`.
2. Use \`ready.CompareAndSwap(false, true)\`. It changes the value only if it is still \`false\`.
3. Print \`swapped=true\` with the result.

Expected output:

\`\`\`
swapped=true
\`\`\``,
    hints: ["Declare `var ready atomic.Bool`.", "Write `swapped := ready.CompareAndSwap(false, true)`.", "Write `fmt.Printf(\"swapped=%v\\n\", swapped)`."],
    keyTakeaway: "`atomic.Bool` and `atomic.Int64` prevent torn reads and writes without the cost of a mutex.",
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
    explanationMarkdown: `# errors

The \`errors\` package helps you check and inspect errors. To inspect an error means to look at what caused it. \`errors.New\` makes a new error from a string. \`errors.Is\` checks if an error is or wraps a target error. \`errors.As\` finds a specific error type in a chain. \`errors.Unwrap\` gets the error wrapped inside another error. \`errors.Join\` joins several errors into one.`,
    exercise: `Write code that wraps a timeout error and checks for it.

1. Make the wrapped error with \`fmt.Errorf\` and \`%w\` around \`ErrTimeout\`.
2. Use \`errors.Is(err, ErrTimeout)\` to test.
3. Print the result.

Expected output:

\`\`\`
true
\`\`\``,
    hints: ["Wrap `ErrTimeout` with `%w` in `fmt.Errorf`.", "Write `err := fmt.Errorf(\"rpc: %w\", ErrTimeout)`.", "Write `fmt.Println(errors.Is(err, ErrTimeout))`."],
    keyTakeaway: "Always check errors with `errors.Is` and `errors.As`.",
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
    explanationMarkdown: `# log

The \`log\` package writes log messages with a timestamp. A timestamp is the date and time in the message. By default, \`log\` writes to \`os.Stderr\`. You can call it safely from many goroutines at once. A goroutine is a function that runs at the same time as other functions. Do not use \`log.Fatal\` in library code. Library code is code other programs import and reuse. \`log.Fatal\` calls \`os.Exit(1)\` after it logs. \`os.Exit\` does not run \`defer\` statements. Work that defers cleanup will not run.`,
    exercise: `Write code that writes one log line into a buffer and prints it.

1. Create a buffer.
2. Use \`log.New(&buf, "[APP] ", 0)\` to make a logger with the prefix \`[APP] \`.
3. Call \`Println("ready")\` on the logger.
4. Print the buffer contents with no extra spaces at the ends.

Expected output:

\`\`\`
[APP] ready
\`\`\``,
    hints: ["Import `\"log\"`.", "Write `l := log.New(&buf, \"[APP] \", 0)`. The 0 turns off timestamp flags.", "Write `l.Println(\"ready\")`. Then write `fmt.Println(strings.TrimSpace(buf.String()))`."],
    keyTakeaway: "Return an error instead of calling `log.Fatal`. Then `defer` cleanup still runs.",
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
    explanationMarkdown: `# log/slog

The \`log/slog\` package was introduced in Go 1.21. It is Go's standard package for structured logging. Structured logging means each log line has named fields, not only plain text. A field is a key-value pair. A key-value pair is a name and its value, such as \`"port", 8080\`. A log level says how serious a message is, such as info or error. \`slog.NewJSONHandler\` writes log lines as JSON. JSON is a text format for data, written with braces, brackets, commas, and colons.`,
    exercise: `Write code that logs one JSON line into a buffer and prints it.

1. Create a buffer.
2. Use \`slog.NewJSONHandler\` on the buffer and \`slog.New\` to make a logger.
3. Call \`logger.Info("started", "port", 8080)\`.
4. Print the buffer contents. The output is one JSON line with \`"port":8080\`.`,
    hints: ["Import `\"log/slog\"`.", "Write `logger := slog.New(slog.NewJSONHandler(&buf, nil))`.", "Write `logger.Info(\"started\", \"port\", 8080)`. Then write `fmt.Print(buf.String())`."],
    keyTakeaway: "`log/slog` gives you fast structured JSON logging in the standard library. You need no extra packages.",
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
    explanationMarkdown: `# testing

The \`testing\` package runs tests when you use \`go test\`. A unit test checks one small piece of code. The \`T\` type is passed to a test function. A benchmark measures how fast code runs, and it uses \`B\`. A fuzz test sends many generated inputs to code to find crashes, and it uses \`F\`.`,
    exercise: `Write code that calls \`testing.Short()\` and prints a fixed line.

1. Import \`"testing"\`.
2. Call \`testing.Short()\` and ignore the result with \`_ =\`.
3. Print \`testing_ready=true\`.

Expected output:

\`\`\`
testing_ready=true
\`\`\``,
    hints: ["Import `\"testing\"`.", "Write `_ = testing.Short()`.", "Write `fmt.Println(\"testing_ready=true\")`."],
    keyTakeaway: "Use `testing.Short()` to skip slow integration tests when you run `go test -short`.",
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
    explanationMarkdown: `# database/sql

The \`database/sql\` package gives you one SQL interface for many databases. SQL is the language used to query databases. A driver is code that connects this package to one database, such as \`pgx\` or \`sqlite3\`. Register a driver with a blank import. A blank import is \`import _ "name"\`. It runs the driver's setup code but does not bind a name you can use. \`sql.DB\` pools connections. Pooling means it keeps database connections open and reuses them. Many goroutines can share one \`*sql.DB\` safely. A goroutine is a function that runs at the same time as other functions. Always use parameterized queries, such as \`$1\` or \`?\`. A parameterized query passes values apart from the query text. This stops SQL injection. SQL injection is when user input changes the meaning of a query.`,
    exercise: `Write code that counts the registered drivers and prints the count.

1. Import \`"database/sql"\`.
2. Call \`len(sql.Drivers())\`. With no driver imported, the list is empty.
3. Print \`drivers=0\`.

Expected output:

\`\`\`
drivers=0
\`\`\``,
    hints: ["Import `\"database/sql\"`.", "Write `len(sql.Drivers())` to count the drivers.", "Write `fmt.Printf(\"drivers=%d\\n\", len(sql.Drivers()))`."],
    keyTakeaway: "Open one `*sql.DB` at startup and reuse it in all handlers. It is safe to share between goroutines.",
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
    explanationMarkdown: `# path/filepath

The \`path/filepath\` package works with file paths for the current operating system. A file path is the text that names a file or folder. \`Clean\` makes a path shorter and simpler. It removes parts such as \`..\` where it can. \`Join\` joins path parts with the correct separator. A separator is the character between parts, such as \`/\` or \`\\\` on Windows. \`Split\` cuts a path into folder and file parts. Walking a path means visiting each file in a folder tree. To normalize a path means to put it in one standard form. Directory traversal is when \`..\` parts move a path above the folder you meant to stay in.`,
    exercise: `Write code that cleans a path and prints it with slashes.

1. Use \`filepath.Clean\` on \`"a/b/../c/file.go"\`.
2. Use \`filepath.ToSlash\` on the result so separators are \`/\`.
3. Print the result.

Expected output:

\`\`\`
a/c/file.go
\`\`\``,
    hints: ["Use `filepath.Clean` to clean the path.", "Wrap the result in `filepath.ToSlash`.", "Write `fmt.Println(filepath.ToSlash(filepath.Clean(\"a/b/../c/file.go\")))`."],
    keyTakeaway: "Use `filepath.Clean` and `filepath.Join` to normalize paths. This prevents directory traversal bugs.",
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
    explanationMarkdown: `# crypto

Go's \`crypto/*\` packages do cryptographic work. Cryptographic means relating to codes and secrets used to protect data. The packages include \`crypto/sha256\`, \`crypto/hmac\`, \`crypto/rand\`, and \`crypto/tls\`. They are memory-safe. Memory-safe means the code does not read or write memory by mistake in a way that harms the program. They have been audited. Audited means outside experts checked the code. Where a secret is involved, parts of the code run in constant time. Constant time means the time taken does not depend on the secret value. \`crypto/subtle\` provides that timing behavior.`,
    exercise: `Write code that makes 16 random bytes and prints the hex length.

1. Import \`"crypto/rand"\` and \`"encoding/hex"\`.
2. Make a buffer with \`make([]byte, 16)\` and fill it with \`rand.Read(buf)\`.
3. Print the length of the hex string. Sixteen bytes make 32 hex characters.

Expected output:

\`\`\`
hex_len=32
\`\`\``,
    hints: ["Import `\"crypto/rand\"` and `\"encoding/hex\"`.", "Write `b := make([]byte, 16)`. Then write `_, _ = rand.Read(b)`.", "Write `fmt.Printf(\"hex_len=%d\\n\", len(hex.EncodeToString(b)))`."],
    keyTakeaway: "Use `crypto/rand` for secrets, tokens, and IDs. Never use `math/rand` for these values.",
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
