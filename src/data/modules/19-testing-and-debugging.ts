import type { Lesson } from "@/types/curriculum";

export const MODULE_19_LESSONS: Lesson[] = [
  {
    id: "19-01",
    moduleId: "19-testing-and-debugging",
    title: "Unit Testing",
    slug: "unit-testing",
    explanationMarkdown: `# Unit Testing

A unit test is a small test for one function. It checks one result. It does not run your whole program.
Go includes a test runner in the \`go\` command. You do not install or configure a separate framework.

Test files sit next to the code that they test. Test file names end in \`_test.go\`:

\`\`\`go
// math_test.go
package mathutil

import "testing"

func TestAdd(t *testing.T) {
	got := add(2, 3)
	if got != 5 {
		t.Errorf("add(2, 3) = %d, want 5", got)
	}
}
\`\`\`

Run \`go test ./...\` from your module root. This compiles your code and runs every test.

## Naming rules for test files and functions

Go finds tests by name. You do not use annotations or config files.

- **File name:** The file name must end in \`_test.go\`. The \`go build\` command ignores these files when it builds your production binary.
- **Function name:** The function name must start with \`Test\`. The next letter must be uppercase, or a digit. Examples: \`TestAdd\` and \`TestParseV2\`.
- **Signature:** A signature is the function's parameters and return values. The function must take one \`*testing.T\` parameter. It must return nothing. \`*testing.T\` is the type for a test.

> **Gotcha:** If you name a function \`Testadd\` with a lowercase \`a\`, \`go test\` skips it. It shows no warning. Always use an uppercase letter after \`Test\`.

## How to report a failure with Errorf and Fatalf

\`t\` is the test value. You use it to report a failure.

- \`t.Errorf(format, args...)\` marks the test as failed. It keeps running the rest of the function. Use this when you want to see all failed checks in one run.
- \`t.Fatalf(format, args...)\` marks the test as failed. It stops that test function at once. Use this when continuing would panic. This happens after a failed setup step or a non-nil \`err\`.

Write failure messages in \`got X, want Y\` order. CI is the system that runs tests automatically. That one line tells you what failed. You do not need to open the file.

## How to use t.Helper() in a helper

A helper is a small function that you reuse in tests.
When you move a repeated check into a helper function, the failure reports the line inside the helper. It does not report the test line that called the helper.
Call \`t.Helper()\` as the first line of any test helper. Go then reports the caller's line number.

Keep unit tests fast. Keep them deterministic. Deterministic means the test gives the same result every run. Test one function or one behavior at a time.`,
    exercise: `Write a check for the \`add(a, b int) int\` function.

1. Keep the \`add(a, b int) int\` function. It returns \`a + b\`.
2. In \`main\`, check that \`add(2, 3)\` equals \`5\`. If it does not equal \`5\`, panic with a \`got %d, want 5\` message.
3. Print \`PASS: TestAdd\` when the check succeeds.

\`\`\`
Expected output:
PASS: TestAdd
\`\`\``,
    hints: [
      "Use `add(2, 3)` to get the actual result. Compare it to the expected value `5`.",
      "Compare `add(2, 3)` to `5` inside an `if` statement. If they differ, panic with `panic(fmt.Sprintf(\"got %d, want 5\", got))`.",
      "Print `PASS: TestAdd` with `fmt.Println(\"PASS: TestAdd\")` after the check passes.",
    ],
    keyTakeaway:
      "Put tests in `_test.go` files with `func TestXxx(t *testing.T)`, run `go test ./...`, use `t.Fatalf` when the test cannot continue, and use `t.Errorf` for separate checks.",
    starterCode: `package main

import "fmt"

func add(a, b int) int { return a + b }

func main() {
	if got := add(2, 3); got != 5 {
		panic(fmt.Sprintf("got %d, want 5", got))
	}
	fmt.Println("PASS: TestAdd")
}
`,
    solutionCode: `package main

import "fmt"

func add(a, b int) int { return a + b }

func main() {
	if got := add(2, 3); got != 5 {
		panic(fmt.Sprintf("got %d, want 5", got))
	}
	fmt.Println("PASS: TestAdd")
}
`,
    tests: [{ id: "t1", description: "Prints PASS: TestAdd", type: "stdout_exact", expected: "PASS: TestAdd" }],
  },
  {
    id: "19-02",
    moduleId: "19-testing-and-debugging",
    title: "Integration Testing",
    slug: "integration-testing",
    explanationMarkdown: `# Integration Testing

An integration test checks that real parts of your program work together. A unit test checks one function alone. An integration test can find a bug between parts. For example, a handler might pass the wrong ID format to a service. A SQL query might fail with a real database schema. SQL is the language you use to ask a database for data. A schema is the set of tables and columns in a database.

Go gives you two built-in ways to keep slow integration tests separate from fast unit tests:

| Mechanism | How you run it | Best for |
| :--- | :--- | :--- |
| \`testing.Short()\` | \`go test -short ./...\` | Skip tests quickly in the same file |
| \`//go:build integration\` | \`go test -tags=integration ./...\` | Test suites that need external services |

## Why to separate slow tests from fast tests

If \`go test ./...\` takes 45 seconds, people stop running it before every commit. Booting a database container can cause the 45 seconds. Keep your normal \`go test ./...\` under one second. Put network, disk, and database tests behind a flag or a build tag. A flag is an option you pass to the command. A build tag is a line in a file that says when to include the file.

## How to skip heavy tests with testing.Short()

Call \`testing.Short()\` at the top of any slow test. \`-short\` is a flag for \`go test\`. When someone passes \`-short\`, the test stops and shows as skipped. It does not show as failed:

\`\`\`go
func TestUserStoreIntegration(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test in short mode")
	}
	// connect to real store and run checks
}
\`\`\`

## How to separate test suites with build tags

A suite is a group of related tests. Use build tags when a test needs a service outside your code. Examples: Docker or a staging database. Docker runs containers, which are small isolated programs. Put \`//go:build integration\` on line 1 of the file. Put a blank line after it:

\`\`\`go
//go:build integration

package user_test
\`\`\`

Normal \`go test ./...\` ignores that file. CI is the system that runs tests automatically. CI can run unit tests on every push. CI can run \`go test -tags=integration ./...\` in a separate stage. A stage is one step in CI.

> **Rule of thumb:** Use \`testing.Short()\` when a test needs only local resources and takes a few hundred milliseconds. Use \`//go:build integration\` when a test needs a service outside your code.`,
    exercise: `Write an integration check for \`Store\`. The check confirms that \`Store\` returns the expected user record.

1. Keep the \`Store\` type as \`map[int]string\`.
2. Create \`s := Store{1: "alice"}\`. Check that \`s[1]\` equals \`"alice"\`. Panic if it does not equal \`"alice"\`.
3. Print \`PASS: Integration\` when the check passes.

\`\`\`
Expected output:
PASS: Integration
\`\`\``,
    hints: [
      "Use the `Store` value `s`. Look up key `1` in `s`.",
      "Compare `s[1]` to `\"alice\"`. Panic if they differ.",
      "Print the result with `fmt.Println(\"PASS: Integration\")` after the `if s[1] != \"alice\"` check.",
    ],
    keyTakeaway:
      "Put slow tests and tests that need external services behind `testing.Short()` or `//go:build integration` so `go test ./...` stays fast.",
    starterCode: `package main

import "fmt"

type Store map[int]string

func main() {
	s := Store{1: "alice"}
	if s[1] != "alice" {
		panic("integration mismatch")
	}
	fmt.Println("PASS: Integration")
}
`,
    solutionCode: `package main

import "fmt"

type Store map[int]string

func main() {
	s := Store{1: "alice"}
	if s[1] != "alice" {
		panic("integration mismatch")
	}
	fmt.Println("PASS: Integration")
}
`,
    tests: [{ id: "t1", description: "Prints PASS: Integration", type: "stdout_exact", expected: "PASS: Integration" }],
  },
  {
    id: "19-03",
    moduleId: "19-testing-and-debugging",
    title: "End-to-End Testing",
    slug: "end-to-end-testing",
    explanationMarkdown: `# End-to-End Testing

An end-to-end test checks a whole flow, from request to response. For HTTP, it tests your handler with a real request and checks the response.
A handler is a function that handles an HTTP request. It expects an \`http.ResponseWriter\` and an \`*http.Request\`. \`http.ResponseWriter\` writes the response. \`*http.Request\` holds the request.
Starting a real server on port 8080 in every test causes a problem. Parallel tests use the same port and collide. Go's \`net/http/httptest\` package runs your full HTTP stack in memory. Memory means it stays inside the test process. It does not use a network port.

\`\`\`go
rec := httptest.NewRecorder()
req := httptest.NewRequest("GET", "/health", nil)

handler.ServeHTTP(rec, req)
// Inspect rec.Code, rec.Header(), and rec.Body.String()
\`\`\`

## How to call handlers in memory with NewRecorder

\`httptest.NewRecorder()\` implements \`http.ResponseWriter\`. To implement means to provide the required methods. A socket is a network connection point. NewRecorder does not write bytes to a socket. It saves the status code, headers, and body in memory. Headers are extra information sent with the response.
Use \`httptest.NewRequest\` with NewRecorder. It builds a valid \`*http.Request\` for a server. It returns no error.

Call \`handler.ServeHTTP(rec, req)\` on your router or \`http.HandlerFunc\`. That one call runs routing, middleware, JSON encoding, and status codes. Routing picks the handler for a path. Middleware runs code before or after the handler. JSON encoding turns data into JSON text.

> **Why it matters:** In-memory \`httptest\` checks do not fail with "address already in use" when CI runs packages in parallel. Each request finishes in microseconds. A microsecond is one millionth of a second.

## When to use httptest.NewServer

\`NewRecorder\` does not open a TCP socket. TCP is the protocol for network connections. Use \`httptest.NewServer(handler)\` when you test an HTTP client, redirect behavior, or timeouts over a real network connection:

\`\`\`go
srv := httptest.NewServer(handler)
defer srv.Close()

resp, err := srv.Client().Get(srv.URL + "/health")
\`\`\`

\`NewServer\` uses an unused ephemeral port on \`127.0.0.1\`. Ephemeral means the system picks a free port. It gives you \`srv.URL\`. Always call \`defer srv.Close()\`. This shuts down the background server when the test ends.

## What to check in the response

Check \`rec.Code\` first. Then check headers like \`Content-Type\`. Then check \`rec.Body.String()\` or decode the JSON. Decoding means turning JSON text back into data.
Check the status code before you decode the body. If a route returns \`404\` or \`500\`, you get a clear error. You do not get a confusing JSON parse error.

Use \`httptest.NewRecorder\` to test your own handlers. Use \`httptest.NewServer\` to test an HTTP client.`,
    exercise: `Write an end-to-end check for a \`/health\` endpoint.

1. Create an \`http.HandlerFunc\`. It writes \`http.StatusOK\` and the body \`"ok"\`.
2. Create a recorder with \`httptest.NewRecorder()\`. Create a \`GET /health\` request with \`httptest.NewRequest\`.
3. Call \`h.ServeHTTP(rec, ...)\`. Print \`status=200 body=ok\` using \`rec.Code\` and \`rec.Body.String()\`.

\`\`\`
Expected output:
status=200 body=ok
\`\`\``,
    hints: [
      "Use `net/http/httptest`. It calls an `http.Handler` in memory. It uses no port.",
      "Create `rec := httptest.NewRecorder()`. Create the request with `httptest.NewRequest(\"GET\", \"/health\", nil)`. Pass both to `h.ServeHTTP`.",
      "Print the result with `fmt.Printf(\"status=%d body=%s\\n\", rec.Code, rec.Body.String())`.",
    ],
    keyTakeaway:
      "`net/http/httptest` runs your real HTTP router, middleware, and serialization in memory, so tests have no port conflicts.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/health", nil))
	fmt.Printf("status=%d body=%s\\n", rec.Code, rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/health", nil))
	fmt.Printf("status=%d body=%s\\n", rec.Code, rec.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints status=200 body=ok", type: "stdout_exact", expected: "status=200 body=ok" }],
  },
  {
    id: "19-04",
    moduleId: "19-testing-and-debugging",
    title: "Table-Driven Tests",
    slug: "table-driven-tests",
    explanationMarkdown: `# Table-Driven Tests

A table-driven test is one test that checks many inputs. Each input has one expected output. You store the inputs and expected outputs in a slice of structs. A slice is a list of values. A struct is a type that groups named fields. You run one loop over the slice.
If you copy the same test body five times, you must edit five similar blocks when the function signature changes. A signature is the function's parameters and return values.

\`\`\`go
cases := []struct {
	name     string
	in, want int
}{
	{"neg", -5, 5},
	{"zero", 0, 0},
	{"pos", 3, 3},
}

for _, tc := range cases {
	if got := abs(tc.in); got != tc.want {
		t.Errorf("%s: abs(%d) = %d, want %d", tc.name, tc.in, got, tc.want)
	}
}
\`\`\`

## Why copied test functions cause problems

Copied test functions hide missing cases. An edge case is an input at a limit, like zero or an empty string. When all cases sit in one slice, you can scan the table in two seconds. You can see if zero, negative numbers, or empty strings are missing. Adding a new edge case takes one line. You do not write a whole new function.

## How to name every row in the table

Always put a \`name string\` field first in your struct. The name describes the case. When row 7 fails in CI, \`"empty input: got 0, want 1"\` explains the failure. It is faster to read than \`"case 7 failed"\`.

You can also use a \`map[string]struct{ ... }\`. The map key is the test name. A map is a collection of key and value pairs. Maps run in random order. Random order helps you find tests that depend on running in sequence.

## How to keep the loop body simple

Put all values that change between cases in the struct fields. Use fields for inputs, expected output, and \`wantErr bool\`. Do not write \`if tc.name == "special"\` inside the loop.

> **Gotcha:** If your loop needs branches for specific test names, that case does not belong in the table. Put it in its own test function. Both tests stay easy to read.

Use a table when two or more test cases use the same setup and the same check.`,
    exercise: `Write a table-driven test for \`abs(n int) int\`. Test negative, zero, and positive inputs.

1. Keep \`abs(n int) int\`. It returns \`-n\` for negative numbers. It returns \`n\` for other numbers.
2. Define a slice \`cases\` with rows \`{"neg", -5, 5}\`, \`{"zero", 0, 0}\`, and \`{"pos", 3, 3}\`.
3. Loop over \`cases\`. Panic with \`tc.name\` when a result does not match. Print \`3/3 cases passed\` at the end.

\`\`\`
Expected output:
3/3 cases passed
\`\`\``,
    hints: [
      "Use a slice of anonymous structs. Put the test inputs and expected outputs in the slice.",
      "Range over `cases`. Call `abs(tc.in)`. Compare the result with `tc.want`.",
      "Print the summary with `fmt.Printf(\"%d/%d cases passed\\n\", len(cases), len(cases))`.",
    ],
    keyTakeaway:
      "A table-driven test stores inputs and expected results in a `[]struct` slice, so you add a new case with one line.",
    starterCode: `package main

import "fmt"

func abs(n int) int {
	if n < 0 {
		return -n
	}
	return n
}

func main() {
	cases := []struct {
		name     string
		in, want int
	}{
		{"neg", -5, 5},
		{"zero", 0, 0},
		{"pos", 3, 3},
	}
	for _, tc := range cases {
		if got := abs(tc.in); got != tc.want {
			panic(tc.name)
		}
	}
	fmt.Printf("%d/%d cases passed\\n", len(cases), len(cases))
}
`,
    solutionCode: `package main

import "fmt"

func abs(n int) int {
	if n < 0 {
		return -n
	}
	return n
}

func main() {
	cases := []struct {
		name     string
		in, want int
	}{
		{"neg", -5, 5},
		{"zero", 0, 0},
		{"pos", 3, 3},
	}
	for _, tc := range cases {
		if got := abs(tc.in); got != tc.want {
			panic(tc.name)
		}
	}
	fmt.Printf("%d/%d cases passed\\n", len(cases), len(cases))
}
`,
    tests: [{ id: "t1", description: "Prints 3/3 cases passed", type: "stdout_exact", expected: "3/3 cases passed" }],
  },
  {
    id: "19-05",
    moduleId: "19-testing-and-debugging",
    title: "Subtests",
    slug: "subtests",
    explanationMarkdown: `# Subtests

A subtest is a test inside a test. It checks one case.
\`t.Run(tc.name, func(t *testing.T) { ... })\` creates a subtest for one table row. Each subtest runs alone. A failure in one subtest does not stop the others.
You can run one subtest with \`go test -run TestFoo/neg\`. \`TestFoo\` is the parent test. \`neg\` is the subtest name.
Call \`t.Parallel()\` inside a subtest to run subtests at the same time. Parallel means at the same time.`,
    exercise: `Write subtest output for two named subtests, \`"valid"\` and \`"empty"\`.

1. Write a helper \`runSubtest(name string, fn func())\`.
2. Call the helper for \`"valid"\` and for \`"empty"\`.
3. In the helper, run \`fn()\`. Then print \`--- PASS: <name>\` for each subtest.`,
    hints: ["Use a helper function named `runSubtest`. It takes a name and a function.", "In the helper, call `fn()` first. Then print the pass line.", "Print the result with `fmt.Println(\"--- PASS:\", name)`."],
    keyTakeaway: "`t.Run` gives each table row its own subtest, so you can run one case with `-run` or run cases in parallel with `t.Parallel()`.",
    starterCode: `package main

import "fmt"

func runSubtest(name string, fn func()) {
	fn()
	fmt.Println("--- PASS:", name)
}

func main() {
	runSubtest("valid", func() {})
	runSubtest("empty", func() {})
}
`,
    solutionCode: `package main

import "fmt"

func runSubtest(name string, fn func()) {
	fn()
	fmt.Println("--- PASS:", name)
}

func main() {
	runSubtest("valid", func() {})
	runSubtest("empty", func() {})
}
`,
    tests: [{ id: "t1", description: "Prints subtest pass lines", type: "stdout_contains", expected: "--- PASS: valid" }],
  },
  {
    id: "19-06",
    moduleId: "19-testing-and-debugging",
    title: "Test fixtures",
    slug: "test-fixtures",
    explanationMarkdown: `# Test fixtures

A test fixture is sample data or a sample file that a test uses.
Store sample JSON files and golden files in a \`testdata/\` directory. A golden file is a file with the expected output. \`go build\` ignores the \`testdata/\` directory.
Use \`t.TempDir()\` for a temporary directory that one test can write to. Use \`t.Cleanup()\` to remove the directory when the test ends. Cleanup runs automatically.`,
    exercise: `Create a temporary test directory and remove it when the program ends.

1. Create a directory with \`os.MkdirTemp\`.
2. Remove the directory with \`defer os.RemoveAll\`. Defer runs the removal when \`main\` ends.
3. Print \`cleaned\`.`,
    hints: ["Use `os.MkdirTemp(\"\", \"fixture-*\")` to create the directory.", "Remove it with `defer os.RemoveAll(dir)`.", "Print the result with `fmt.Println(\"cleaned\")`."],
    keyTakeaway: "Use `testdata/` for fixed sample files and `t.TempDir()` for a writable temporary directory for one test.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	dir, _ := os.MkdirTemp("", "fixture-*")
	defer os.RemoveAll(dir)
	fmt.Println("cleaned")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	dir, _ := os.MkdirTemp("", "fixture-*")
	defer os.RemoveAll(dir)
	fmt.Println("cleaned")
}
`,
    tests: [{ id: "t1", description: "Prints cleaned", type: "stdout_exact", expected: "cleaned" }],
  },
  {
    id: "19-07",
    moduleId: "19-testing-and-debugging",
    title: "Test coverage",
    slug: "test-coverage",
    explanationMarkdown: `# Test coverage

Test coverage is the share of your code that tests run. It is usually a percent.
Run \`go test -cover ./...\` to print line coverage. Line coverage means the percent of lines that tests run.
Run \`go test -coverprofile=cov.out && go tool cover -html=cov.out\` to view the result in HTML. HTML is the language of web pages. You can see uncovered branches in the report. A branch is a different path in code, like an \`if\` or \`else\` path.`,
    exercise: `Print the two commands for a Go coverage report in HTML.

1. Print \`go test -coverprofile=cov.out ./...\`.
2. Print \`go tool cover -html=cov.out\`.`,
    hints: ["Use `fmt.Println` for each command.", "Print `go test -coverprofile=cov.out ./...` on one line. Print `go tool cover -html=cov.out` on the next line.", "Use `fmt.Println(\"go tool cover -html=cov.out\")` for the second line."],
    keyTakeaway: "Use `-coverprofile` and `go tool cover -html` to find code that tests do not run, such as error paths.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go test -coverprofile=cov.out ./...")
	fmt.Println("go tool cover -html=cov.out")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go test -coverprofile=cov.out ./...")
	fmt.Println("go tool cover -html=cov.out")
}
`,
    tests: [{ id: "t1", description: "Prints coverprofile command", type: "stdout_contains", expected: "coverprofile=cov.out" }],
  },
  {
    id: "19-08",
    moduleId: "19-testing-and-debugging",
    title: "Benchmarks",
    slug: "benchmarks",
    explanationMarkdown: `# Benchmarks

A benchmark is a test that measures speed and memory use.
Name benchmark functions \`func BenchmarkXxx(b *testing.B)\`. \`b\` is a \`*testing.B\` value. Run them with \`go test -bench=. -benchmem\`.
The report shows \`ns/op\`, \`B/op\`, and \`allocs/op\`. \`ns/op\` is nanoseconds per operation. \`B/op\` is bytes allocated per operation. \`allocs/op\` is allocations per operation.`,
    exercise: `Measure how long 1,000 loop iterations take.

1. Record the start time with \`time.Now()\`.
2. Loop 1000 times.
3. Call \`time.Since(start)\`.
4. Print \`bench_done=true\`.`,
    hints: ["Use `time.Now()` to record the start time.", "Run the loop 1000 times. Then call `time.Since(start)`.", "Use `fmt.Println(\"bench_done=true\", sum > 0)` to print the result."],
    keyTakeaway: "Pass `-benchmem` when you benchmark so you measure both speed in `ns/op` and memory use in `B/op`.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

func main() {
	start := time.Now()
	sum := 0
	for i := 0; i < 1000; i++ {
		sum += i
	}
	_ = time.Since(start)
	fmt.Println("bench_done=true", sum > 0)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

func main() {
	start := time.Now()
	sum := 0
	for i := 0; i < 1000; i++ {
		sum += i
	}
	_ = time.Since(start)
	fmt.Println("bench_done=true", sum > 0)
}
`,
    tests: [{ id: "t1", description: "Prints bench_done=true true", type: "stdout_exact", expected: "bench_done=true true" }],
  },
  {
    id: "19-09",
    moduleId: "19-testing-and-debugging",
    title: "Fuzz testing",
    slug: "fuzz-testing",
    explanationMarkdown: `# Fuzz testing

Fuzz testing feeds many inputs to your code. It finds inputs that cause panics. It is built into Go since 1.18.
Write \`func FuzzParse(f *testing.F)\`. Seed it with \`f.Add(...)\`. A seed is a starting input.
Run \`go test -fuzz=FuzzParse\`. Go then creates new inputs and tests them. It finds edge-case panics. An edge case is an input at a limit, like an empty string.`,
    exercise: `Write a property check for \`reverse(s string) string\`. Reversing a string twice must give the original string.

1. Write \`reverse\` over \`[]rune\`. A rune is one character.
2. Check each seed input in the list.
3. Verify \`reverse(reverse(s)) == s\` for each input.
4. Print \`fuzz_property=ok\`.`,
    hints: ["Use `[]rune(s)` in `reverse` so you handle all characters.", "Compare `reverse(reverse(s))` to `s` for each seed input.", "Print the result with `fmt.Println(\"fuzz_property=ok\")`."],
    keyTakeaway: "Fuzz testing finds panics with UTF-8 text, empty slices, and boundary inputs that hand-written unit tests often miss.",
    starterCode: `package main

import "fmt"

func reverse(s string) string {
	r := []rune(s)
	for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
		r[i], r[j] = r[j], r[i]
	}
	return string(r)
}

func main() {
	for _, s := range []string{"", "go", "世界"} {
		if reverse(reverse(s)) != s {
			panic(s)
		}
	}
	fmt.Println("fuzz_property=ok")
}
`,
    solutionCode: `package main

import "fmt"

func reverse(s string) string {
	r := []rune(s)
	for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
		r[i], r[j] = r[j], r[i]
	}
	return string(r)
}

func main() {
	for _, s := range []string{"", "go", "世界"} {
		if reverse(reverse(s)) != s {
			panic(s)
		}
	}
	fmt.Println("fuzz_property=ok")
}
`,
    tests: [{ id: "t1", description: "Prints fuzz_property=ok", type: "stdout_exact", expected: "fuzz_property=ok" }],
  },
  {
    id: "19-10",
    moduleId: "19-testing-and-debugging",
    title: "Mocking",
    slug: "mocking",
    explanationMarkdown: `# Mocking

Mocking means you use a fake object in a test. The fake replaces a real dependency.
Go interfaces are implicit and small. Implicit means a type meets an interface when it has the required methods. You do not declare that it implements the interface.
For this reason, **hand-written struct fakes and stubs** often work well. A fake records what code calls on it. A stub returns fixed values. They are easier to maintain than mocking frameworks that use reflection. Reflection means code that inspects types at run time.`,
    exercise: `Write a \`FakeMailer\` that records sent recipients.

1. Define \`type Mailer interface { Send(to string) error }\`.
2. Define \`FakeMailer\` with a \`Sent []string\` field.
3. In \`FakeMailer.Send\`, append \`to\` to \`f.Sent\` and return \`nil\`.
4. Call \`Send("ada@go.dev")\` through \`Mailer\`. Print \`sent=1\`.`,
    hints: ["Define `type Mailer interface { Send(to string) error }`.", "In `FakeMailer.Send`, append `to` to `f.Sent` with `f.Sent = append(f.Sent, to)`.", "Print the count with `fmt.Printf(\"sent=%d\\n\", len(fm.Sent))`."],
    keyTakeaway: "Small Go interfaces let you write a simple in-memory fake in about 5 lines, with no mocking framework.",
    starterCode: `package main

import "fmt"

type Mailer interface{ Send(to string) error }

type FakeMailer struct{ Sent []string }

func (f *FakeMailer) Send(to string) error {
	f.Sent = append(f.Sent, to)
	return nil
}

func main() {
	fm := &FakeMailer{}
	var m Mailer = fm
	_ = m.Send("ada@go.dev")
	fmt.Printf("sent=%d\\n", len(fm.Sent))
}
`,
    solutionCode: `package main

import "fmt"

type Mailer interface{ Send(to string) error }

type FakeMailer struct{ Sent []string }

func (f *FakeMailer) Send(to string) error {
	f.Sent = append(f.Sent, to)
	return nil
}

func main() {
	fm := &FakeMailer{}
	var m Mailer = fm
	_ = m.Send("ada@go.dev")
	fmt.Printf("sent=%d\\n", len(fm.Sent))
}
`,
    tests: [{ id: "t1", description: "Prints sent=1", type: "stdout_exact", expected: "sent=1" }],
  },
  {
    id: "19-11",
    moduleId: "19-testing-and-debugging",
    title: "Testify",
    slug: "testify",
    explanationMarkdown: `# Testify

Testify is a test library. Its import path is \`github.com/stretchr/testify\`.
It provides \`assert\` and \`require\` helpers. Examples: \`require.NoError\` and \`assert.Equal\`.
\`require\` stops the test at once when a check fails. This is like \`t.Fatal\`.
\`assert\` records the failure and continues the test. This is like \`t.Error\`.`,
    exercise: `Write a small \`requireEqual(got, want int)\` helper. It must fail fast, like Testify's \`require\`.

1. Compare \`got\` with \`want\`.
2. Panic if \`got != want\`.
3. Call \`requireEqual(42, 42)\`. Print \`requireEqual: pass\`.`,
    hints: ["Use an `if` statement. Check `got != want`.", "Panic with `panic(fmt.Sprintf(\"got %d, want %d\", got, want))` if the values differ.", "Print the result with `fmt.Println(\"requireEqual: pass\")`."],
    keyTakeaway: "Use `require` for checks that must pass before the test continues, such as `err == nil`, and use `assert` to check several fields at once.",
    starterCode: `package main

import "fmt"

func requireEqual(got, want int) {
	if got != want {
		panic(fmt.Sprintf("got %d, want %d", got, want))
	}
}

func main() {
	requireEqual(42, 42)
	fmt.Println("requireEqual: pass")
}
`,
    solutionCode: `package main

import "fmt"

func requireEqual(got, want int) {
	if got != want {
		panic(fmt.Sprintf("got %d, want %d", got, want))
	}
}

func main() {
	requireEqual(42, 42)
	fmt.Println("requireEqual: pass")
}
`,
    tests: [{ id: "t1", description: "Prints requireEqual: pass", type: "stdout_exact", expected: "requireEqual: pass" }],
  },
  {
    id: "19-12",
    moduleId: "19-testing-and-debugging",
    title: "GoMock",
    slug: "gomock",
    explanationMarkdown: `# GoMock

GoMock creates mock implementations from Go interfaces. A mock is a fake object that a test controls. A mock implementation is code that acts like the real type.
\`go.uber.org/mock\` is the library. \`mockgen\` is its code generator. Type-safe means Go checks the types at compile time.
Run \`mockgen\` with a \`//go:generate mockgen ...\` line in your code. Use it for large external interfaces that you do not own.`,
    exercise: `Print the \`//go:generate\` directive for \`mockgen\`.

1. Print \`//go:generate mockgen -source=repo.go -destination=mock_repo.go\`.`,
    hints: ["Use `fmt.Println` to print one line.", "Print the directive as plain text.", "Use `fmt.Println(\"//go:generate mockgen -source=repo.go -destination=mock_repo.go\")`."],
    keyTakeaway: "Use `mockgen` for large third-party interfaces, and use simple hand-written fakes for interfaces with 1 to 3 methods.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:generate mockgen -source=repo.go -destination=mock_repo.go")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:generate mockgen -source=repo.go -destination=mock_repo.go")
}
`,
    tests: [{ id: "t1", description: "Prints mockgen directive", type: "stdout_contains", expected: "mockgen" }],
  },
  {
    id: "19-13",
    moduleId: "19-testing-and-debugging",
    title: "Debugging with Delve",
    slug: "debugging-with-delve",
    explanationMarkdown: `# Debugging with Delve

Delve is the debugger for Go. The command is \`dlv\`. A debugger is a tool that lets you pause a program and inspect it.
Unlike \`gdb\`, Delve understands Go types directly. It understands goroutines, channels, slices, and Go interfaces. A goroutine is a function that runs at the same time as other code. A channel sends values between goroutines.
Commands: \`dlv debug\` runs a program in the debugger. \`dlv test\` runs tests in the debugger. \`b main.go:12\` sets a breakpoint at line 12 in \`main.go\`. A breakpoint pauses the program. \`grs\` lists all goroutines.`,
    exercise: `Print three Delve commands.

1. Print \`dlv debug\`.
2. Print \`dlv test\`.
3. Print \`dlv attach\`.`,
    hints: ["Use `fmt.Println` for each command.", "Print each command on its own line.", "Use `fmt.Println(\"dlv debug\")`, `fmt.Println(\"dlv test\")`, and `fmt.Println(\"dlv attach\")`."],
    keyTakeaway: "Delve (`dlv`) understands Go types, and `grs` lists all active goroutines at a breakpoint.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("dlv debug")
	fmt.Println("dlv test")
	fmt.Println("dlv attach")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("dlv debug")
	fmt.Println("dlv test")
	fmt.Println("dlv attach")
}
`,
    tests: [{ id: "t1", description: "Prints dlv debug", type: "stdout_contains", expected: "dlv debug" }],
  },
  {
    id: "19-14",
    moduleId: "19-testing-and-debugging",
    title: "Debugging in VS Code",
    slug: "debugging-in-vs-code",
    explanationMarkdown: `# Debugging in VS Code

VS Code is a code editor. Its Go extension uses Delve to debug Go code.
Click **debug test** above any \`TestXxx\` function. VS Code runs that test in Delve. CodeLens is the small text above a function that you can click.
Or configure \`.vscode/launch.json\`. This file sets how VS Code starts the debugger. You can attach to a running binary. Attach means the debugger connects to a program that is already running.`,
    exercise: `Print a minimal VS Code \`launch.json\` setting.

1. Print the mode \`"debug"\`.
2. Print the program path \`"\${workspaceFolder}"\`. \`\${workspaceFolder}\` is the folder you opened in VS Code.
3. Print the result as \`mode=debug program=\${workspaceFolder}\`.`,
    hints: ["Use `fmt.Println` to print one line.", "Print `mode=debug` and `program=${workspaceFolder}`.", "Use `fmt.Println(\"mode=debug program=${workspaceFolder}\")`."],
    keyTakeaway: "Click the \"debug test\" CodeLens above any `func TestXxx` in VS Code to step through a failing test.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("mode=debug program=\${workspaceFolder}")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("mode=debug program=\${workspaceFolder}")
}
`,
    tests: [{ id: "t1", description: "Prints launch config", type: "stdout_contains", expected: "mode=debug" }],
  },
  {
    id: "19-15",
    moduleId: "19-testing-and-debugging",
    title: "Race detection",
    slug: "race-detection",
    explanationMarkdown: `# Race detection

A race condition is a bug where two goroutines access the same data at the same time and the result depends on timing.
Run \`go test -race ./...\` to find race conditions. At compile time, Go adds checks to every memory read and write. Compile time is when Go builds your code.
The race detector finds concurrent map writes, unsynchronized shared counters, and WaitGroup races. Concurrent means at the same time. Unsynchronized means code has no lock or channel to control access. A lock is a tool that permits only one goroutine at a time. A WaitGroup waits for a group of goroutines to finish.`,
    exercise: `Write a concurrent calculation with no race. Use a \`chan int\`.

1. Create \`ch := make(chan int, 1)\`. A channel sends values between goroutines.
2. In a goroutine, send \`100\` on \`ch\`.
3. Receive the value from \`ch\`.
4. Print \`race_free=true\`.`,
    hints: ["Send the result over a channel. Do not change a shared variable without a lock.", "Receive the value with `_ = <-ch`.", "Print the result with `fmt.Println(\"race_free=true\")`."],
    keyTakeaway: "Run `go test -race ./...` in CI on every change to find race conditions.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	go func() { ch <- 100 }()
	_ = <-ch
	fmt.Println("race_free=true")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	go func() { ch <- 100 }()
	_ = <-ch
	fmt.Println("race_free=true")
}
`,
    tests: [{ id: "t1", description: "Prints race_free=true", type: "stdout_exact", expected: "race_free=true" }],
  },
  {
    id: "19-16",
    moduleId: "19-testing-and-debugging",
    title: "Profiling tests",
    slug: "profiling-tests",
    explanationMarkdown: `# Profiling tests

Profiling measures where a program spends time and memory. A profile is data that shows this use.
Capture CPU and memory profiles directly from benchmarks:
\`\`\`bash
go test -bench=. -cpuprofile=cpu.prof -memprofile=mem.prof
go tool pprof -http=:8081 cpu.prof
\`\`\`
\`-cpuprofile=cpu.prof\` saves CPU use to \`cpu.prof\`. \`-memprofile=mem.prof\` saves memory use to \`mem.prof\`. \`go tool pprof\` reads a profile. A hotspot is code that uses the most time or memory.`,
    exercise: `Print the \`go test\` command that captures CPU and memory profiles.

1. Print \`go test -bench=. -cpuprofile=cpu.prof -memprofile=mem.prof\`.`,
    hints: ["Use `fmt.Println` to print one line.", "Print the full `go test` command as plain text.", "Use `fmt.Println(\"go test -bench=. -cpuprofile=cpu.prof -memprofile=mem.prof\")`."],
    keyTakeaway: "Combine `-bench=.` with `-cpuprofile` and `-memprofile`, then use `go tool pprof` to find hotspots.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go test -bench=. -cpuprofile=cpu.prof -memprofile=mem.prof")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go test -bench=. -cpuprofile=cpu.prof -memprofile=mem.prof")
}
`,
    tests: [{ id: "t1", description: "Prints profiling command", type: "stdout_contains", expected: "-cpuprofile=cpu.prof" }],
  },
];
