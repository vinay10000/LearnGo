import type { Lesson } from "@/types/curriculum";

export const MODULE_19_LESSONS: Lesson[] = [
  {
    id: "19-01",
    moduleId: "19-testing-and-debugging",
    title: "Unit Testing",
    slug: "unit-testing",
    explanationMarkdown: `# Unit Testing

Shipping a change without tests means you only find out a helper broke when a user hits it. Go builds a test runner right into the \`go\` command, so you do not need to install or configure a separate framework.

Test files live next to the code they test and end in \`_test.go\`:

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

Run \`go test ./...\` from your module root to compile and run every test in the repository.

## Naming rules that go test looks for

Go's test runner relies on strict naming conventions instead of annotations or config files:

- **File name:** must end in \`_test.go\`. The \`go build\` command ignores these files when building your production binary.
- **Function name:** must start with \`Test\` followed by an uppercase letter or digit, like \`TestAdd\` or \`TestParseV2\`.
- **Signature:** must take a single \`*testing.T\` parameter and return nothing.

> **Gotcha:** if you name a function \`Testadd\` with a lowercase \`a\`, \`go test\` silently skips it without warning. Always capitalize the next letter.

## Reporting failures with Errorf and Fatalf

You have two main ways to fail a test on \`t\`:

- \`t.Errorf(format, args...)\` marks the test as failed and keeps running the rest of the function. Use this when you want to see all broken assertions in one run.
- \`t.Fatalf(format, args...)\` marks the test as failed and stops that test function immediately. Use this when continuing would panic, such as after a failed setup step or a non-nil \`err\`.

Write failure messages in \`got X, want Y\` order. When a test fails in CI, that single line tells you what happened without opening the file.

## Making helpers point to the real line

When you extract a repeated check into a helper function, failures report the line inside the helper instead of the test line that called it. Call \`t.Helper()\` as the first line of any test helper so Go reports the caller's line number instead.

Keep unit tests fast, deterministic, and focused on one function or behavior at a time.`,
    exercise: `You are adding a basic \`add(a, b int) int\` helper to a billing package and want a quick sanity check before opening a pull request.

1. Keep the \`add(a, b int) int\` function that returns \`a + b\`.
2. In \`main\`, verify that \`add(2, 3)\` equals \`5\`, panicking with a \`got %d, want 5\` message if it does not.
3. Print \`PASS: TestAdd\` when the check succeeds.

\`\`\`
Expected output:
PASS: TestAdd
\`\`\``,
    hints: [
      "Think about how a unit test checks an actual result against an expected value and fails loudly on mismatch.",
      "Compare `add(2, 3)` to `5` inside an `if` statement and call `panic` if they differ.",
      "Print `PASS: TestAdd` with `fmt.Println(\"PASS: TestAdd\")` after the check passes.",
    ],
    keyTakeaway:
      "Put tests in `_test.go` files with `func TestXxx(t *testing.T)` and run `go test ./...`. Use `t.Fatalf` for preconditions and `t.Errorf` for independent checks.",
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

Unit tests prove your functions work in isolation, but bugs often hide in the glue between layers. A handler might pass the wrong ID format to a service, or a SQL query might fail against a real database schema. Integration tests wire those real pieces together and verify they cooperate.

Go gives you two built-in ways to keep slow integration tests separate from fast unit tests:

| Mechanism | How you run it | Best for |
| :--- | :--- | :--- |
| \`testing.Short()\` | \`go test -short ./...\` | Quick skips in the same file |
| \`//go:build integration\` | \`go test -tags=integration ./...\` | Suites needing external services |

## Why you should separate slow tests from fast ones

If \`go test ./...\` takes 45 seconds because it boots a database container, developers stop running it before every commit. Keep your default \`go test ./...\` under a second by gating network, disk, and database tests behind a flag or build tag.

## Skipping heavy tests with testing.Short()

Call \`testing.Short()\` at the top of any slow test. When someone passes \`-short\`, the test exits cleanly and shows up as skipped rather than failed:

\`\`\`go
func TestUserStoreIntegration(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test in short mode")
	}
	// connect to real store and run checks
}
\`\`\`

## Isolating suites with build tags

When integration tests need external dependencies like Docker or a staging database, put \`//go:build integration\` on line 1 of the file, followed by a blank line:

\`\`\`go
//go:build integration

package user_test
\`\`\`

Normal \`go test ./...\` ignores that file completely. Your CI pipeline can then run unit tests on every push and run \`go test -tags=integration ./...\` in a dedicated stage.

> **Rule of thumb:** use \`testing.Short()\` when a test only needs local resources and takes a few hundred milliseconds; use \`//go:build integration\` when a test requires external infrastructure.`,
    exercise: `You are verifying that an in-memory \`Store\` returns the expected user record during an integration check.

1. Keep the \`Store\` type as \`map[int]string\`.
2. Initialize \`s := Store{1: "alice"}\` and verify that \`s[1]\` equals \`"alice"\`, panicking if it does not.
3. Print \`PASS: Integration\` once the check passes.

\`\`\`
Expected output:
PASS: Integration
\`\`\``,
    hints: [
      "An integration check wires a store and its caller together and verifies the stored data comes back intact.",
      "Look up key `1` in `s` and compare it to `\"alice\"`.",
      "Call `fmt.Println(\"PASS: Integration\")` after the `if s[1] != \"alice\"` check.",
    ],
    keyTakeaway:
      "Gate slow or external-service tests behind `testing.Short()` or `//go:build integration` so `go test ./...` stays fast enough to run on every save.",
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

Testing a handler function directly is hard when it expects an \`http.ResponseWriter\` and an \`*http.Request\`. Spinning up a real server on port 8080 inside every test is worse, because parallel tests collide on the same port. Go's \`net/http/httptest\` package solves both problems by running your full HTTP stack in memory.

\`\`\`go
rec := httptest.NewRecorder()
req := httptest.NewRequest("GET", "/health", nil)

handler.ServeHTTP(rec, req)
// Inspect rec.Code, rec.Header(), and rec.Body.String()
\`\`\`

## Calling handlers in memory with NewRecorder

\`httptest.NewRecorder()\` implements \`http.ResponseWriter\`. Instead of writing bytes to a network socket, it captures the status code, headers, and body in memory. Pair it with \`httptest.NewRequest\`, which builds a valid server-side \`*http.Request\` without returning an error.

Call \`handler.ServeHTTP(rec, req)\` on your router or \`http.HandlerFunc\`. That single call exercises your routing, middleware, JSON encoding, and status codes in one pass.

> **Why it matters:** in-memory \`httptest\` checks never fail with "address already in use" when CI runs packages in parallel, and each request finishes in microseconds.

## When you actually need httptest.NewServer

\`NewRecorder\` does not open a TCP socket. If you are testing an HTTP client, redirect behavior, or timeouts over a real network connection, use \`httptest.NewServer(handler)\` instead:

\`\`\`go
srv := httptest.NewServer(handler)
defer srv.Close()

resp, err := srv.Client().Get(srv.URL + "/health")
\`\`\`

\`NewServer\` binds to an unused ephemeral port on \`127.0.0.1\` and gives you \`srv.URL\`. Always call \`defer srv.Close()\` so the background server shuts down when the test ends.

## What to check on the response

Check \`rec.Code\` first, then headers like \`Content-Type\`, and finally \`rec.Body.String()\` or JSON decoding. Checking status codes before decoding the body prevents confusing JSON parse errors when a route returns \`404\` or \`500\`.

Prefer \`httptest.NewRecorder\` for testing your own handlers, and reach for \`httptest.NewServer\` when testing an HTTP client.`,
    exercise: `You need an end-to-end check for a \`/health\` endpoint before deploying a service.

1. Create an \`http.HandlerFunc\` that writes \`http.StatusOK\` and the body \`"ok"\`.
2. Create a recorder with \`httptest.NewRecorder()\` and send a \`GET /health\` request with \`httptest.NewRequest\`.
3. Call \`h.ServeHTTP(rec, ...)\` and print \`status=200 body=ok\` using \`rec.Code\` and \`rec.Body.String()\`.

\`\`\`
Expected output:
status=200 body=ok
\`\`\``,
    hints: [
      "Use `net/http/httptest` to invoke an `http.Handler` in memory without binding a port.",
      "Pass `rec := httptest.NewRecorder()` and `httptest.NewRequest(\"GET\", \"/health\", nil)` to `h.ServeHTTP`.",
      "Format the result with `fmt.Printf(\"status=%d body=%s\\n\", rec.Code, rec.Body.String())`.",
    ],
    keyTakeaway:
      "`net/http/httptest` lets you exercise your real HTTP router, middleware, and serialization in memory with zero port conflicts.",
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

When you test a function against five or ten inputs, copying the same test body five times creates a mess. Every time the function signature changes, you have to edit five nearly identical blocks. Go's answer is the table-driven test: a slice of structs holding inputs and expected outputs, paired with one loop.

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

## Why copy-pasting test functions breaks down

Duplicate test functions hide missing edge cases. When all cases sit together in a slice, you can scan the table in two seconds and spot that zero, negative numbers, or empty strings are missing. Adding a new edge case takes one line instead of a whole new function.

## Naming every row in the table

Always include a \`name string\` field as the first field in your struct. When row 7 fails in CI, \`"empty input: got 0, want 1"\` tells you why it failed far faster than \`"case 7 failed"\`.

You can also use a \`map[string]struct{ ... }\` where the map key is the test name. Maps iterate in random order, which helps catch tests that accidentally depend on running in sequence.

## Keeping the loop body simple

Put everything that varies between cases into the struct fields: inputs, expected output, and \`wantErr bool\`. Avoid writing \`if tc.name == "special"\` inside the loop.

> **Gotcha:** if your loop body needs branches for specific test names, that case does not belong in the table. Split it into its own test function so both stay easy to read.

Use a table whenever two or more test cases share the same setup and assertion shape.`,
    exercise: `You are testing an \`abs(n int) int\` math helper across negative, zero, and positive inputs.

1. Keep \`abs(n int) int\` returning \`-n\` for negative numbers and \`n\` otherwise.
2. Define a slice \`cases\` with rows \`{"neg", -5, 5}\`, \`{"zero", 0, 0}\`, and \`{"pos", 3, 3}\`.
3. Loop over \`cases\`, panic with \`tc.name\` on mismatch, and print \`3/3 cases passed\` at the end.

\`\`\`
Expected output:
3/3 cases passed
\`\`\``,
    hints: [
      "Group the test inputs and expected outputs into a slice of anonymous structs.",
      "Range over `cases`, call `abs(tc.in)`, and compare it with `tc.want`.",
      "Print the summary with `fmt.Printf(\"%d/%d cases passed\\n\", len(cases), len(cases))`.",
    ],
    keyTakeaway:
      "Table-driven tests store inputs and expected results in a `[]struct` slice so adding new edge cases takes one line.",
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

\`t.Run(tc.name, func(t *testing.T) { ... })\` creates isolated subtests so you can run a single case with \`go test -run TestFoo/neg\` and parallelize with \`t.Parallel()\`.`,
    exercise: `Simulate subtest runner output for two named subtests \`"valid"\` and \`"empty"\`.`,
    hints: ["Write a helper `runSubtest(name string, fn func())`.", "Print `--- PASS: <name>`."],
    keyTakeaway: "`t.Run` gives every table row its own isolated test lifecycle and `-run` filterability.",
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

Store sample JSON/golden files in a \`testdata/\` directory (ignored by \`go build\`), and use \`t.TempDir()\` + \`t.Cleanup()\` for automatic per-test cleanup.`,
    exercise: `Create a temporary test directory with \`os.MkdirTemp\`, clean it up with \`defer os.RemoveAll\`, and print \`cleaned\`.`,
    hints: ["Use `os.MkdirTemp(\"\", \"fixture-*\")`.", "Defer `os.RemoveAll(dir)`.", "Print `cleaned`."],
    keyTakeaway: "Use `testdata/` for static fixtures and `t.TempDir()` for writable per-test directories.",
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

Run \`go test -cover ./...\` to print line coverage, or \`go test -coverprofile=cov.out && go tool cover -html=cov.out\` to inspect uncovered branches visually.`,
    exercise: `Print the two commands to generate and view an HTML Go coverage report.`,
    hints: ["Print `go test -coverprofile=cov.out ./...` and `go tool cover -html=cov.out`."],
    keyTakeaway: "Use `-coverprofile` + `go tool cover -html` to spot untested error paths, not just chase 100% vanity metrics.",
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

Benchmark functions are named \`func BenchmarkXxx(b *testing.B)\` and run with \`go test -bench=. -benchmem\`, reporting ns/op, B/op, and allocs/op.`,
    exercise: `Time 1,000 iterations of a function using \`time.Since(start)\` and print \`bench_done=true\`.`,
    hints: ["Record `start := time.Now()`.", "Loop 1000 times.", "Print `bench_done=true`."],
    keyTakeaway: "Always pass `-benchmem` when benchmarking so you optimize both latency (ns/op) and allocations (B/op).",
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

Built into Go since 1.18! Write \`func FuzzParse(f *testing.F)\`, seed with \`f.Add(...)\`, and run \`go test -fuzz=FuzzParse\` to automatically discover edge-case panics.`,
    exercise: `Test a \`reverse(s string) string\` property check (reversing twice equals original) across multiple seed inputs.`,
    hints: ["Write `reverse` over `[]rune`.", "Verify `reverse(reverse(s)) == s`.", "Print `fuzz_property=ok`."],
    keyTakeaway: "Fuzzing discovers unexpected UTF-8, empty-slice, and boundary panics that hand-written unit tests miss.",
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

Because Go interfaces are implicit and small, **hand-written struct fakes/stubs** are often cleaner and easier to maintain than reflection-based mocking frameworks.`,
    exercise: `Create a \`FakeMailer\` implementing \`Mailer\` (\`Send(to string) error\`) that records sent recipients.`,
    hints: ["Define `type Mailer interface { Send(to string) error }`.", "Append `to` to `f.Sent` inside `FakeMailer.Send`.", "Print `sent=1`."],
    keyTakeaway: "Small interfaces let you write simple 5-line in-memory fakes in tests with zero framework magic.",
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

\`github.com/stretchr/testify\` provides \`assert\` / \`require\` helpers (\`require.NoError\`, \`assert.Equal\`). \`require\` stops the test immediately on failure (like \`t.Fatal\`); \`assert\` records failure and continues (like \`t.Error\`).`,
    exercise: `Write tiny \`requireEqual(got, want int)\` helper mirroring Testify's fail-fast behavior.`,
    hints: ["Panic or fail if `got != want`.", "Test `requireEqual(42, 42)`.", "Print `requireEqual: pass`."],
    keyTakeaway: "Use `require` for preconditions (like `err == nil`) and `assert` for checking multiple fields at once.",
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

\`go.uber.org/mock\` (\`mockgen\`) generates type-safe mock implementations from Go interfaces using \`//go:generate mockgen ...\`—useful when mocking large external interfaces you don't own.`,
    exercise: `Print the standard \`//go:generate\` directive used with \`mockgen\`.`,
    hints: ["Print `//go:generate mockgen -source=repo.go -destination=mock_repo.go`."],
    keyTakeaway: "Use `mockgen` for large third-party interfaces; prefer simple hand-written fakes for small 1–3 method interfaces.",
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

**Delve** (\`dlv\`) is Go's dedicated debugger. Unlike \`gdb\`, Delve understands goroutines, channels, slices, and Go interfaces natively (\`dlv debug\`, \`dlv test\`, \`b main.go:12\`, \`grs\`).`,
    exercise: `Print the three core Delve commands: \`dlv debug\`, \`dlv test\`, and \`dlv attach\`.`,
    hints: ["Print each command on its own line."],
    keyTakeaway: "Delve (`dlv`) is Go-aware—use `grs` to inspect all active goroutines at any breakpoint.",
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

VS Code's Go extension uses Delve under the hood. You can click **debug test** right above any \`TestXxx\` function or configure \`.vscode/launch.json\` to attach to running binaries.`,
    exercise: `Print a minimal VS Code \`launch.json\` mode (\`"debug"\`) and program path (\`"\${workspaceFolder}"\`).`,
    hints: ["Print `mode=debug program=${workspaceFolder}`."],
    keyTakeaway: "Click \"debug test\" CodeLens directly above any `func TestXxx` in VS Code to step through failing tests.",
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

Running \`go test -race ./...\` instruments every memory read and write at compile time, catching concurrent map writes, unsynchronized shared counters, and WaitGroup races.`,
    exercise: `Run a race-free concurrent calculation using a \`chan int\` and print \`race_free=true\`.`,
    hints: ["Send result over a channel instead of mutating a shared var without a lock.", "Print `race_free=true`."],
    keyTakeaway: "Make `go test -race ./...` mandatory in your CI pipeline.",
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

Capture CPU and memory profiles directly from benchmarks:
\`\`\`bash
go test -bench=. -cpuprofile=cpu.prof -memprofile=mem.prof
go tool pprof -http=:8081 cpu.prof
\`\`\``,
    exercise: `Print the \`go test\` command that captures both CPU and memory profiles.`,
    hints: ["Print `go test -bench=. -cpuprofile=cpu.prof -memprofile=mem.prof`."],
    keyTakeaway: "Combine `-bench=.` with `-cpuprofile` and `-memprofile` to pinpoint hotspots with `go tool pprof`.",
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
