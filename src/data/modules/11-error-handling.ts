import type { Lesson } from "@/types/curriculum";

export const MODULE_11_LESSONS: Lesson[] = [
  {
    id: "11-01",
    moduleId: "11-error-handling",
    title: "Error Handling Philosophy in Go",
    slug: "error-handling-philosophy-in-go",
    explanationMarkdown: `# Error Handling Philosophy in Go

In many languages, a function throws an exception when something goes wrong, and the failure jumps up the call stack until something catches it. When you read a function call, you cannot tell by looking at it whether it might fail or where that failure gets handled. Go takes the opposite approach: functions return errors as ordinary values right alongside their results.

\`\`\`go
val, err := parsePort("8080")
if err != nil {
    return 0, err
}
// val is safe to use here
\`\`\`

## Errors sit right next to the happy path

Every function that can fail returns \`error\` as its last return value. If the call succeeded, \`err\` is \`nil\`. If it failed, \`err\` holds a value describing what went wrong, and the other return values are usually their zero values.

| Return value | Meaning | What you do next |
| :--- | :--- | :--- |
| \`err == nil\` | Call succeeded | Use the result |
| \`err != nil\` | Call failed | Handle or return \`err\` |

Because \`err\` is just a variable, you check it with a normal \`if\` statement. There is no special \`try\`, \`catch\`, or \`finally\` syntax to learn, and no hidden jump in control flow.

## Why Go avoids exceptions

Exceptions make it easy to ignore failure paths until they crash your service in production. Returning \`(T, error)\` forces you to look at the failure case at the exact line where it happens.

\`\`\`go
func divide(a, b int) (int, error) {
    if b == 0 {
        return 0, errors.New("cannot divide by zero")
    }
    return a / b, nil
}
\`\`\`

> **Why it matters:** When failure is an explicit return value, a code reviewer can trace every error path just by reading top to bottom. Nothing fails silently behind a hidden jump.

## Do not throw away errors with _

Go lets you discard a return value with the blank identifier \`_\`, like \`v, _ := parsePositive(10)\`. Only do that when you have proven the call cannot fail or when failure truly does not matter.

In real code, ignoring an error hides broken assumptions. If \`os.Open\` fails and you skip checking \`err\`, the next line tries to read from a \`nil\` file and crashes.

> **Gotcha:** Checking \`err != nil\` feels repetitive at first, and that is intentional. The repetition keeps failure handling visible instead of sweeping it under a \`try\` block.

Make it a habit to check \`if err != nil\` immediately after any call that returns an error, before touching the result value.`,
    exercise: `Your API accepts numeric parameters from query strings, and negative numbers should be rejected early with a clear error.

1. Write \`parsePositive(n int) (int, error)\` that returns \`0, errors.New("must be positive")\` when \`n <= 0\`, and \`n, nil\` otherwise.
2. In \`main()\`, call \`parsePositive(-5)\` and print \`err:\` followed by the error when \`err != nil\`.
3. Call \`parsePositive(10)\` and print \`ok:\` followed by the returned value.

\`\`\`
Expected output:
err: must be positive
ok: 10
\`\`\``,
    hints: [
      "Errors in Go are returned as the last value from a function and checked with `if err != nil`.",
      "Import `\"errors\"` and return `0, errors.New(\"must be positive\")` when `n <= 0`.",
      "In `main()`, use `if _, err := parsePositive(-5); err != nil { fmt.Println(\"err:\", err) }` and then print `ok: 10`.",
    ],
    keyTakeaway:
      "Errors are ordinary return values in Go. Check `if err != nil` right where the call happens instead of relying on hidden control flow.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func parsePositive(n int) (int, error) {
	if n <= 0 {
		return 0, errors.New("must be positive")
	}
	return n, nil
}

func main() {
	if _, err := parsePositive(-5); err != nil {
		fmt.Println("err:", err)
	}
	v, _ := parsePositive(10)
	fmt.Println("ok:", v)
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func parsePositive(n int) (int, error) {
	if n <= 0 {
		return 0, errors.New("must be positive")
	}
	return n, nil
}

func main() {
	if _, err := parsePositive(-5); err != nil {
		fmt.Println("err:", err)
	}
	v, _ := parsePositive(10)
	fmt.Println("ok:", v)
}
`,
    tests: [{ id: "t1", description: "Prints err and ok: 10", type: "stdout_contains", expected: "err: must be positive\nok: 10" }],
  },
  {
    id: "11-02",
    moduleId: "11-error-handling",
    title: "Creating Errors",
    slug: "creating-errors",
    explanationMarkdown: `# Creating Errors

Whenever a function validates input, checks permissions, or hits a bad state, you need to build an \`error\` value to return. Go makes this lightweight because \`error\` is a built-in interface with a single method.

\`\`\`go
type error interface {
    Error() string
}
\`\`\`

Any type with an \`Error() string\` method satisfies \`error\`. Most of the time, you do not need to write your own type at all. The standard library gives you two functions that cover almost every case.

| Function | When to use it | Example |
| :--- | :--- | :--- |
| \`errors.New\` | Fixed message with no variables | \`errors.New("username required")\` |
| \`fmt.Errorf\` | Message with runtime values | \`fmt.Errorf("user %s not found", id)\` |

## What makes a good error message

Go has a strong convention for error strings: keep them lowercase and leave off trailing punctuation. An error message is rarely printed by itself. Usually a caller wraps it with more context or puts it inside a structured log field.

\`\`\`go
// Good: reads cleanly when wrapped
return errors.New("username required")

// Bad: awkward when wrapped as "signup: Username required."
return errors.New("Username required.")
\`\`\`

> **Why it matters:** If every layer capitalizes and adds a period, a wrapped error ends up looking like \`Create user: Validate input: Username required.\`. Lowercase messages without periods join together naturally with colons.

## Returning nil means success

When validation passes, return \`nil\`. A \`nil\` interface value is how Go signals that nothing went wrong. Never return an empty string error like \`errors.New("")\`, because \`err != nil\` would still be \`true\` even though the message is blank.

\`\`\`go
func validateUser(name string) error {
    if name == "" {
        return errors.New("username required")
    }
    return nil
}
\`\`\`

> **Rule of thumb:** Write error strings as short phrases in lowercase with no ending punctuation, and always return \`nil\` on the success path.`,
    exercise: `A signup handler needs to reject requests that arrive with an empty username before touching the database.

1. Write \`validateUser(name string) error\` that returns \`errors.New("username required")\` when \`name == ""\`.
2. Return \`nil\` when \`name\` is non-empty.
3. In \`main()\`, call \`validateUser("")\` and print the returned error.

\`\`\`
Expected output:
username required
\`\`\``,
    hints: [
      "The built-in `error` interface is satisfied by values returned from `errors.New`.",
      "Check `if name == \"\"` inside `validateUser` and return `errors.New(\"username required\")`.",
      "Call `fmt.Println(validateUser(\"\"))` in `main()`.",
    ],
    keyTakeaway:
      "Use `errors.New` for static messages and `fmt.Errorf` for dynamic ones, keeping error strings lowercase with no trailing punctuation.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func validateUser(name string) error {
	if name == "" {
		return errors.New("username required")
	}
	return nil
}

func main() {
	fmt.Println(validateUser(""))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func validateUser(name string) error {
	if name == "" {
		return errors.New("username required")
	}
	return nil
}

func main() {
	fmt.Println(validateUser(""))
}
`,
    tests: [{ id: "t1", description: "Prints username required", type: "stdout_exact", expected: "username required" }],
  },
  {
    id: "11-03",
    moduleId: "11-error-handling",
    title: "errors.New()",
    slug: "errors-new",
    explanationMarkdown: `# errors.New()

Suppose two parts of your codebase both return \`errors.New("dup")\`. You might expect \`err1 == err2\` to be \`true\` because their messages are identical. In Go, that comparison evaluates to \`false\`, and that surprise breaks naive error checks.

\`\`\`go
e1 := errors.New("dup")
e2 := errors.New("dup")
fmt.Println(e1 == e2) // false
\`\`\`

## Why identical text is not equal

Under the hood, \`errors.New(text)\` allocates a new \`errorString\` struct on the heap and returns a pointer to it: \`&errorString{text}\`. Because it returns a pointer, comparing two \`error\` interfaces with \`==\` compares their memory addresses, not their strings.

| Expression | What \`==\` compares | Result |
| :--- | :--- | :--- |
| \`e1 := errors.New("dup"); e2 := errors.New("dup")\` | Two different pointers | \`e1 == e2\` is \`false\` |
| \`var ErrDup = errors.New("dup")\` | Same pointer everywhere | \`err == ErrDup\` is \`true\` |

This design is intentional. Two different packages might both use the text \`"not found"\` for completely different reasons. Comparing by pointer identity prevents accidental collisions between unrelated errors.

> **Gotcha:** Never compare an error by checking \`err.Error() == "some text"\` either. Error text is for humans and logs, not for program logic, and a small wording change will silently break your \`if\` branch.

## How to make errors comparable

When callers need to check for a specific failure, create the error once in a package-level variable and return that same variable:

\`\`\`go
var ErrDup = errors.New("dup")

func insertKey(k string) error {
    return ErrDup
}
\`\`\`

Now every caller that receives \`ErrDup\` holds the exact same pointer, so \`errors.Is(err, ErrDup)\` (and even \`err == ErrDup\` when unwrapped) evaluates to \`true\`.

Always store shared errors in package-level variables instead of calling \`errors.New\` inline with the same string.`,
    exercise: `You want to verify how Go compares two separate \`errors.New\` values that hold the exact same message.

1. Create \`e1 := errors.New("dup")\` and \`e2 := errors.New("dup")\`.
2. Compare \`e1 == e2\` and print the result formatted as \`same=<bool>\`.

\`\`\`
Expected output:
same=false
\`\`\``,
    hints: [
      "`errors.New` returns a pointer to a newly allocated struct each time it is called.",
      "Assign `e1 := errors.New(\"dup\")` and `e2 := errors.New(\"dup\")`, then compare them with `==`.",
      "Use `fmt.Printf(\"same=%v\\n\", e1 == e2)` to print `same=false`.",
    ],
    keyTakeaway:
      "`errors.New` compares by pointer identity rather than message text, so shared errors must be stored in package-level variables.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	e1 := errors.New("dup")
	e2 := errors.New("dup")
	fmt.Printf("same=%v\\n", e1 == e2)
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	e1 := errors.New("dup")
	e2 := errors.New("dup")
	fmt.Printf("same=%v\\n", e1 == e2)
}
`,
    tests: [{ id: "t1", description: "Prints same=false", type: "stdout_exact", expected: "same=false" }],
  },
  {
    id: "11-04",
    moduleId: "11-error-handling",
    title: "fmt.Errorf()",
    slug: "fmt-errorf",
    explanationMarkdown: `# fmt.Errorf()

A log line that says \`"invalid port"\` forces you to guess which config value broke the startup script. A log line that says \`"port 70000 out of range"\` tells you the exact bad input right away. When an error needs runtime values, \`fmt.Errorf\` builds the message for you.

\`\`\`go
func checkPort(port int) error {
    if port < 1 || port > 65535 {
        return fmt.Errorf("port %d out of range", port)
    }
    return nil
}
\`\`\`

## Formatting verbs work just like Printf

\`fmt.Errorf\` takes the same format string and verbs as \`fmt.Sprintf\`, but returns an \`error\` instead of a \`string\`.

| Verb | Value type | Example output |
| :--- | :--- | :--- |
| \`%d\` | Integer | \`"port 70000 out of range"\` |
| \`%s\` | String | \`"user alice not found"\` |
| \`%q\` | Quoted string | \`"bad key \\"host\\""\` |
| \`%v\` | Any value | \`"unexpected state: 3"\` |

Notice how \`%q\` wraps strings in quotes. That is especially useful when an input might be empty or contain spaces, because \`bad key ""\` is much clearer than \`bad key \`.

> **Why it matters:** Good errors answer two questions: what failed, and with what input. Adding the failing ID, filename, or port number turns a vague alert into an actionable bug report.

## Keep sensitive data out of errors

Because error messages often end up in logs, metrics, or API responses, be careful about what you format into them.

- Include identifiers like user IDs, filenames, or port numbers.
- Never format passwords, API tokens, or credit card numbers into an error.

> **Gotcha:** Do not wrap \`fmt.Errorf\` around a plain string with no formatting verbs like \`fmt.Errorf("failed")\`. Use \`errors.New("failed")\` when there are no variables to format.

Use \`fmt.Errorf\` whenever runtime context helps pinpoint why a call failed.`,
    exercise: `A server config loader needs to reject invalid TCP port numbers and report the exact port that failed validation.

1. Write \`checkPort(port int) error\` that returns \`fmt.Errorf("port %d out of range", port)\` when \`port < 1 || port > 65535\`.
2. Return \`nil\` for valid ports.
3. In \`main()\`, call \`checkPort(70000)\` and print the returned error.

\`\`\`
Expected output:
port 70000 out of range
\`\`\``,
    hints: [
      "Valid TCP ports range from `1` through `65535`.",
      "Use `fmt.Errorf(\"port %d out of range\", port)` inside the invalid-port branch.",
      "Call `fmt.Println(checkPort(70000))` in `main()`.",
    ],
    keyTakeaway:
      "Use `fmt.Errorf` to include the failing input in your error message so logs tell you what broke and why.",
    starterCode: `package main

import "fmt"

func checkPort(port int) error {
	if port < 1 || port > 65535 {
		return fmt.Errorf("port %d out of range", port)
	}
	return nil
}

func main() {
	fmt.Println(checkPort(70000))
}
`,
    solutionCode: `package main

import "fmt"

func checkPort(port int) error {
	if port < 1 || port > 65535 {
		return fmt.Errorf("port %d out of range", port)
	}
	return nil
}

func main() {
	fmt.Println(checkPort(70000))
}
`,
    tests: [{ id: "t1", description: "Prints port 70000 out of range", type: "stdout_exact", expected: "port 70000 out of range" }],
  },
  {
    id: "11-05",
    moduleId: "11-error-handling",
    title: "Error Wrapping",
    slug: "error-wrapping",
    explanationMarkdown: `# Error Wrapping

When a low-level function fails with \`"missing file"\`, that message alone rarely tells you what the program was trying to do. Was it loading a config, reading a user avatar, or opening a TLS certificate? Wrapping lets you add that higher-level context without throwing away the original error.

\`\`\`go
base := errors.New("missing file")
wrapped := fmt.Errorf("load config: %w", base)
fmt.Println(wrapped)               // load config: missing file
fmt.Println(errors.Unwrap(wrapped)) // missing file
\`\`\`

## Wrapping builds a chain of causes

Every layer that wraps an error creates a new error that points back to the one inside it. You get the best of both worlds: a clear human message at the top, and the original root cause preserved underneath.

| Layer | Error value | Message |
| :--- | :--- | :--- |
| Disk read | \`base\` | \`"missing file"\` |
| Config loader | \`wrapped\` | \`"load config: missing file"\` |
| App startup | \`fmt.Errorf("boot: %w", wrapped)\` | \`"boot: load config: missing file"\` |

When you print \`wrapped\`, Go joins the outer message and the inner message into one readable string. When you need the inner error back, \`errors.Unwrap(wrapped)\` steps one level down the chain and returns \`base\`.

## How errors.Unwrap works

Any error type can participate in wrapping by implementing an \`Unwrap() error\` method. The error returned by \`fmt.Errorf\` with \`%w\` implements \`Unwrap() error\` for you automatically.

If an error does not wrap another error, \`errors.Unwrap\` returns \`nil\`.

> **Why it matters:** Without wrapping, you face a bad choice: return the raw \`"missing file"\` error with no context, or build a brand-new string error and lose the ability to check what caused it.

## Put the context before the colon

Always place your new context on the left of \`%w\`, separated by a colon and a space: \`fmt.Errorf("load config: %w", err)\`. Reading from left to right then traces the call stack from the outer operation down to the root failure.

> **Rule of thumb:** Use \`errors.Unwrap\` when you want to inspect one layer down, and use \`%w\` whenever you add context on the way up.`,
    exercise: `A config loader hits a missing file error and needs to add context while keeping the original cause inspectable.

1. Create \`base := errors.New("missing file")\`.
2. Wrap it using \`wrapped := fmt.Errorf("load config: %w", base)\`.
3. Print \`wrapped\` on the first line, then print \`cause:\` followed by \`errors.Unwrap(wrapped)\` on the second line.

\`\`\`
Expected output:
load config: missing file
cause: missing file
\`\`\``,
    hints: [
      "Use `fmt.Errorf` with the `%w` verb to wrap an existing error.",
      "Call `errors.Unwrap(wrapped)` to retrieve the underlying `base` error.",
      "Print `wrapped` and then `fmt.Println(\"cause:\", errors.Unwrap(wrapped))`.",
    ],
    keyTakeaway:
      "Wrapping with `%w` adds context for humans while keeping the original error intact inside a chain.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	base := errors.New("missing file")
	wrapped := fmt.Errorf("load config: %w", base)
	fmt.Println(wrapped)
	fmt.Println("cause:", errors.Unwrap(wrapped))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	base := errors.New("missing file")
	wrapped := fmt.Errorf("load config: %w", base)
	fmt.Println(wrapped)
	fmt.Println("cause:", errors.Unwrap(wrapped))
}
`,
    tests: [{ id: "t1", description: "Prints wrapped error and cause", type: "stdout_contains", expected: "load config: missing file\ncause: missing file" }],
  },
  {
    id: "11-06",
    moduleId: "11-error-handling",
    title: "%w Formatting",
    slug: "w-formatting",
    explanationMarkdown: `# %w Formatting

\`fmt.Errorf\` gives you two different verbs for including an existing error in a message: \`%w\` and \`%v\`. They print the exact same text, so it is easy to assume they do the same thing. They do not, and picking the wrong one changes what your callers can inspect.

\`\`\`go
errAuth := errors.New("unauthorized")

withW := fmt.Errorf("api: %w", errAuth)
withV := fmt.Errorf("api: %v", errAuth)

fmt.Println(errors.Is(withW, errAuth)) // true
fmt.Println(errors.Is(withV, errAuth)) // false
\`\`\`

## What %w does that %v does not

Both \`withW.Error()\` and \`withV.Error()\` return \`"api: unauthorized"\`. The difference is underneath:

| Verb | Printed text | Preserves original error? | \`errors.Is\` / \`errors.As\` |
| :--- | :--- | :--- | :--- |
| \`%w\` | Identical | Yes (wraps it) | Matches inner error |
| \`%v\` | Identical | No (string only) | Returns \`false\` |

With \`%v\`, \`fmt.Errorf\` calls \`errAuth.Error()\` immediately, formats the string, and drops the original \`errAuth\` value. With \`%w\`, \`fmt.Errorf\` stores \`errAuth\` inside the returned error so \`errors.Is\` and \`errors.As\` can still find it later.

> **Why it matters:** If you use \`%v\` by mistake, callers trying to detect \`errAuth\` or \`os.ErrNotExist\` will silently fall into the generic error branch instead of handling the specific case.

## When %v is actually the right choice

Wrapping with \`%w\` exposes your internal error types as part of your function's contract. If your database layer returns a driver-specific error and you wrap it with \`%w\`, callers might start depending on that driver error.

At a public API or package boundary where you want to hide implementation details, use \`%v\` to keep the message while breaking the dependency on the inner type.

> **Gotcha:** \`%w\` only works inside \`fmt.Errorf\`. If you pass \`%w\` to \`fmt.Printf\` or \`fmt.Sprintf\`, Go prints \`%!w(...)\` as a formatting error.

Use \`%w\` when callers need to inspect the cause, and use \`%v\` when you intentionally want to hide it.`,
    exercise: `An API gateway wraps an authentication failure so the caller gets context while still being able to detect the underlying auth error.

1. Define \`errAuth := errors.New("unauthorized")\`.
2. Wrap it with \`wrapped := fmt.Errorf("api: %w", errAuth)\`.
3. Print \`matched:\` followed by the result of \`errors.Is(wrapped, errAuth)\`.

\`\`\`
Expected output:
matched: true
\`\`\``,
    hints: [
      "`%w` preserves the wrapped error so `errors.Is` can find it later, unlike `%v`.",
      "Wrap `errAuth` using `fmt.Errorf(\"api: %w\", errAuth)`.",
      "Print `fmt.Println(\"matched:\", errors.Is(wrapped, errAuth))`.",
    ],
    keyTakeaway:
      "Use `%w` in `fmt.Errorf` when callers should inspect the wrapped cause, and `%v` when you want to hide the internal error type.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	errAuth := errors.New("unauthorized")
	wrapped := fmt.Errorf("api: %w", errAuth)
	fmt.Println("matched:", errors.Is(wrapped, errAuth))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	errAuth := errors.New("unauthorized")
	wrapped := fmt.Errorf("api: %w", errAuth)
	fmt.Println("matched:", errors.Is(wrapped, errAuth))
}
`,
    tests: [{ id: "t1", description: "Prints matched: true", type: "stdout_exact", expected: "matched: true" }],
  },
  {
    id: "11-07",
    moduleId: "11-error-handling",
    title: "errors.Is()",
    slug: "errors-is",
    explanationMarkdown: `# errors.Is()

Once functions start wrapping errors with \`%w\`, a plain \`err == ErrNotFound\` check stops working. Even though \`ErrNotFound\` is inside the error, the outer value returned by \`fmt.Errorf\` is a different pointer, so \`==\` evaluates to \`false\`. \`errors.Is\` fixes this by walking the entire chain for you.

\`\`\`go
var ErrNotFound = errors.New("not found")

err := fmt.Errorf("service: %w", fmt.Errorf("repo: %w", ErrNotFound))

fmt.Println(err == ErrNotFound)           // false
fmt.Println(errors.Is(err, ErrNotFound)) // true
\`\`\`

## How errors.Is walks the chain

\`errors.Is(err, target)\` starts at the outermost error and checks if it equals \`target\`. If not, it calls \`Unwrap()\` and checks the next error, repeating until it either finds a match or reaches the end of the chain.

| Check | Behavior on wrapped errors |
| :--- | :--- |
| \`err == ErrNotFound\` | Checks outer wrapper only (fails) |
| \`errors.Is(err, ErrNotFound)\` | Unwraps every layer until it matches |

If \`err\` itself is \`nil\`, \`errors.Is(nil, target)\` safely returns \`false\` (unless \`target\` is also \`nil\`).

> **Why it matters:** Your code should not break just because a teammate added \`fmt.Errorf("repo: %w", err)\` two layers down. \`errors.Is\` keeps error checks working no matter how many times an error is wrapped.

## Customizing match behavior

A custom error type can also implement an \`Is(target error) bool\` method if it needs custom equality logic. \`errors.Is\` checks that method at each step before falling back to \`==\`.

> **Gotcha:** \`errors.Is\` only finds errors wrapped with \`%w\` (or a custom \`Unwrap()\` method). If any layer used \`%v\`, the chain stops there and \`errors.Is\` returns \`false\`.

Never write \`err == ErrSomeError\` in production code. Always reach for \`errors.Is(err, ErrSomeError)\`.`,
    exercise: `A service layer wraps a repository error that itself wrapped \`ErrNotFound\`. You need to detect \`ErrNotFound\` at the top level.

1. Define a package-level sentinel \`var ErrNotFound = errors.New("not found")\`.
2. Wrap \`ErrNotFound\` two layers deep using \`%w\` (\`repo:\` inside \`service:\`).
3. Print \`isNotFound:\` followed by \`errors.Is(err, ErrNotFound)\`.

\`\`\`
Expected output:
isNotFound: true
\`\`\``,
    hints: [
      "`errors.Is` walks through every `%w` wrapper in the error chain.",
      "Declare `var ErrNotFound = errors.New(\"not found\")` and wrap it twice with `fmt.Errorf` and `%w`.",
      "Print `fmt.Println(\"isNotFound:\", errors.Is(err, ErrNotFound))`.",
    ],
    keyTakeaway:
      "Always use `errors.Is` instead of `==` so wrapped sentinel errors still match regardless of how many layers sit on top.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")

func main() {
	err := fmt.Errorf("service: %w", fmt.Errorf("repo: %w", ErrNotFound))
	fmt.Println("isNotFound:", errors.Is(err, ErrNotFound))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")

func main() {
	err := fmt.Errorf("service: %w", fmt.Errorf("repo: %w", ErrNotFound))
	fmt.Println("isNotFound:", errors.Is(err, ErrNotFound))
}
`,
    tests: [{ id: "t1", description: "Prints isNotFound: true", type: "stdout_exact", expected: "isNotFound: true" }],
  },
  {
    id: "11-08",
    moduleId: "11-error-handling",
    title: "errors.As()",
    slug: "errors-as",
    explanationMarkdown: `# errors.As()

\`errors.Is\` answers "is this error equal to a known value?" Sometimes that is not enough. You might want to inspect a field on the error, such as an HTTP status code or a retry delay. When the error is wrapped, a regular type assertion \`err.(*HTTPError)\` fails because the outer value is a wrapper, not your struct.

\`errors.As(err, &target)\` solves this by unwrapping the chain until it finds a value matching the type of \`target\`, then assigning it for you.

\`\`\`go
var httpErr *HTTPError
if errors.As(err, &httpErr) {
    fmt.Println("status:", httpErr.Code)
}
\`\`\`

## Passing a pointer to your target variable

Notice the \`&\` in \`errors.As(err, &httpErr)\`. You declare a variable of the error type you want, and pass a pointer to it so \`errors.As\` can populate it when a match is found.

| Step | Code | Purpose |
| :--- | :--- | :--- |
| 1 | \`var httpErr *HTTPError\` | Declare a variable of the target type |
| 2 | \`errors.As(err, &httpErr)\` | Unwrap and assign if types match |
| 3 | \`httpErr.Code\` | Read the structured field safely |

If no error in the chain matches \`*HTTPError\`, \`errors.As\` returns \`false\` and leaves \`httpErr\` untouched.

> **Gotcha:** Always pass a pointer to the target variable (\`&httpErr\`), not \`httpErr\` itself. Passing a non-pointer or \`nil\` to \`errors.As\` panics at runtime.

## Match pointer vs value receivers carefully

Because \`func (e *HTTPError) Error() string\` has a pointer receiver, only \`*HTTPError\` implements \`error\`. That is why \`target\` is declared as \`var httpErr *HTTPError\`, and why \`&HTTPError{Code: 429}\` is what gets wrapped.

> **Why it matters:** \`errors.As\` lets you add structured fields to errors without forcing callers to strip away \`%w\` wrappers manually.

Whenever you need to read fields or call methods on a wrapped error type, use \`errors.As\` instead of a direct type assertion.`,
    exercise: `An HTTP client wraps a rate-limit error inside a higher-level failure message, and the caller needs to read the numeric status code.

1. Define \`type HTTPError struct{ Code int }\` with \`func (e *HTTPError) Error() string\`.
2. Wrap \`&HTTPError{Code: 429}\` with \`fmt.Errorf("fetch failed: %w", ...)\`.
3. Declare \`var httpErr *HTTPError\`, extract it with \`errors.As(err, &httpErr)\`, and print \`status:\` followed by \`httpErr.Code\`.

\`\`\`
Expected output:
status: 429
\`\`\``,
    hints: [
      "`errors.As` unwraps an error chain to find a matching custom error type.",
      "Declare `var httpErr *HTTPError` and pass `&httpErr` as the second argument to `errors.As`.",
      "Inside `if errors.As(err, &httpErr)`, call `fmt.Println(\"status:\", httpErr.Code)`.",
    ],
    keyTakeaway:
      "Use `errors.As(err, &target)` to extract structured custom error types from wrapped error chains.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

type HTTPError struct{ Code int }

func (e *HTTPError) Error() string { return fmt.Sprintf("http %d", e.Code) }

func main() {
	err := fmt.Errorf("fetch failed: %w", &HTTPError{Code: 429})
	var httpErr *HTTPError
	if errors.As(err, &httpErr) {
		fmt.Println("status:", httpErr.Code)
	}
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

type HTTPError struct{ Code int }

func (e *HTTPError) Error() string { return fmt.Sprintf("http %d", e.Code) }

func main() {
	err := fmt.Errorf("fetch failed: %w", &HTTPError{Code: 429})
	var httpErr *HTTPError
	if errors.As(err, &httpErr) {
		fmt.Println("status:", httpErr.Code)
	}
}
`,
    tests: [{ id: "t1", description: "Prints status: 429", type: "stdout_exact", expected: "status: 429" }],
  },
  {
    id: "11-09",
    moduleId: "11-error-handling",
    title: "Custom Errors",
    slug: "custom-errors",
    explanationMarkdown: `# Custom Errors

Plain error strings are fine for logs, but programs often need to make decisions based on an error. Should a worker retry this job? Which form field failed validation? Parsing a text message with \`strings.Contains\` is fragile. A custom error struct solves this by carrying typed fields alongside the human-readable message.

\`\`\`go
type RetryableError struct {
    Op       string
    AfterSec int
}

func (e RetryableError) Error() string {
    return fmt.Sprintf("op=%s retry_after=%ds", e.Op, e.AfterSec)
}
\`\`\`

## Satisfying the error interface

Any struct that defines \`Error() string\` is automatically an \`error\`. You do not need an \`implements\` keyword. You can assign it to a \`var err error\` or return it from any function returning \`error\`.

| Feature | Plain \`fmt.Errorf\` | Custom error struct |
| :--- | :--- | :--- |
| Human message | Yes | Yes (via \`Error()\`) |
| Typed fields | No | Yes (\`Op\`, \`AfterSec\`) |
| Safe for \`errors.As\` | No | Yes |

Because \`RetryableError\` stores \`Op\` and \`AfterSec\` as struct fields, a caller can extract the struct with \`errors.As\` and read \`AfterSec\` as an \`int\` without string parsing.

## Value vs pointer receivers

In the example above, \`Error() string\` uses a value receiver \`(e RetryableError)\`. Both \`RetryableError{...}\` and \`&RetryableError{...}\` satisfy \`error\`.

For larger structs or errors that wrap other errors, a pointer receiver \`(e *MyError)\` is more common because it avoids copying the struct and ensures each instance has a unique pointer.

> **Gotcha:** Never return a typed \`nil\` pointer (like \`var err *MyError = nil; return err\`) as an \`error\` interface. An interface holding a typed \`nil\` pointer is NOT \`== nil\`, which tricks \`if err != nil\` into thinking an error occurred. Always return \`nil\` directly.

Use a custom error struct whenever callers need structured data from a failure, not just a log string.`,
    exercise: `A background sync worker needs a custom error type that records both the failing operation name and how many seconds to wait before retrying.

1. Define \`RetryableError\` with \`Op string\` and \`AfterSec int\`.
2. Implement \`Error() string\` returning \`op=<Op> retry_after=<AfterSec>s\`.
3. In \`main()\`, assign \`RetryableError{Op: "sync", AfterSec: 5}\` to an \`error\` variable and print it.

\`\`\`
Expected output:
op=sync retry_after=5s
\`\`\``,
    hints: [
      "Any type with an `Error() string` method satisfies Go's built-in `error` interface.",
      "Format the string in `Error()` using `fmt.Sprintf(\"op=%s retry_after=%ds\", e.Op, e.AfterSec)`.",
      "Assign `var err error = RetryableError{Op: \"sync\", AfterSec: 5}` and pass `err` to `fmt.Println`.",
    ],
    keyTakeaway:
      "Define a custom error struct with `Error() string` when callers need structured fields instead of parsing error text.",
    starterCode: `package main

import "fmt"

type RetryableError struct {
	Op       string
	AfterSec int
}

func (e RetryableError) Error() string {
	return fmt.Sprintf("op=%s retry_after=%ds", e.Op, e.AfterSec)
}

func main() {
	var err error = RetryableError{Op: "sync", AfterSec: 5}
	fmt.Println(err)
}
`,
    solutionCode: `package main

import "fmt"

type RetryableError struct {
	Op       string
	AfterSec int
}

func (e RetryableError) Error() string {
	return fmt.Sprintf("op=%s retry_after=%ds", e.Op, e.AfterSec)
}

func main() {
	var err error = RetryableError{Op: "sync", AfterSec: 5}
	fmt.Println(err)
}
`,
    tests: [{ id: "t1", description: "Prints op=sync retry_after=5s", type: "stdout_exact", expected: "op=sync retry_after=5s" }],
  },
  {
    id: "11-10",
    moduleId: "11-error-handling",
    title: "Sentinel errors",
    slug: "sentinel-errors",
    explanationMarkdown: `# Sentinel errors

A **sentinel error** is an exported package-level error variable prefixed with \`Err\` (like \`io.EOF\` or \`sql.ErrNoRows\`) representing a well-known condition.`,
    exercise: `Define \`var ErrEmptyCart = errors.New("cart is empty")\` and match it with \`errors.Is\`.`,
    hints: ["Declare `var ErrEmptyCart = errors.New(\"cart is empty\")`.", "Return it from `checkout(0)`.", "Match with `errors.Is(err, ErrEmptyCart)`."],
    keyTakeaway: "Name sentinel errors `Err<Condition>` and match them with `errors.Is`.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

var ErrEmptyCart = errors.New("cart is empty")

func checkout(items int) error {
	if items == 0 {
		return ErrEmptyCart
	}
	return nil
}

func main() {
	err := checkout(0)
	fmt.Println("empty:", errors.Is(err, ErrEmptyCart))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

var ErrEmptyCart = errors.New("cart is empty")

func checkout(items int) error {
	if items == 0 {
		return ErrEmptyCart
	}
	return nil
}

func main() {
	err := checkout(0)
	fmt.Println("empty:", errors.Is(err, ErrEmptyCart))
}
`,
    tests: [{ id: "t1", description: "Prints empty: true", type: "stdout_exact", expected: "empty: true" }],
  },
  {
    id: "11-11",
    moduleId: "11-error-handling",
    title: "Error propagation",
    slug: "error-propagation",
    explanationMarkdown: `# Error propagation

When a helper fails, propagate the error upward by adding concise context with \`fmt.Errorf("step: %w", err)\`—never log *and* return the same error (that causes duplicate log spam).`,
    exercise: `Propagate an error from \`readDB()\` through \`loadUser()\` with \`%w\` and print the full context chain.`,
    hints: ["Return `errors.New(\"connection refused\")` from `readDB()`.", "Wrap in `loadUser()` with `fmt.Errorf(\"loadUser: %w\", err)`.", "Print from `main()`."],
    keyTakeaway: "Either handle/log an error OR wrap and return it—never both at the same layer.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func readDB() error {
	return errors.New("connection refused")
}

func loadUser() error {
	if err := readDB(); err != nil {
		return fmt.Errorf("loadUser: %w", err)
	}
	return nil
}

func main() {
	fmt.Println(loadUser())
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func readDB() error {
	return errors.New("connection refused")
}

func loadUser() error {
	if err := readDB(); err != nil {
		return fmt.Errorf("loadUser: %w", err)
	}
	return nil
}

func main() {
	fmt.Println(loadUser())
}
`,
    tests: [{ id: "t1", description: "Prints loadUser: connection refused", type: "stdout_exact", expected: "loadUser: connection refused" }],
  },
  {
    id: "11-12",
    moduleId: "11-error-handling",
    title: "Panic",
    slug: "panic",
    explanationMarkdown: `# Panic

\`panic(v)\` signals an unrecoverable programmer error or impossible invariant (like \`regexp.MustCompile\` failing on a hardcoded regex at startup). Normal runtime failures should return \`error\`, not panic.`,
    exercise: `Write \`mustPositive(n int) int\` that panics on \`n <= 0\` and test it with valid input \`42\`.`,
    hints: ["Prefix functions that panic on error with `Must...`.", "Panic only if `n <= 0`.", "Print `mustPositive(42)`."],
    keyTakeaway: "Reserve `panic` for startup `Must...` helpers and unreachable states—never for expected user or network errors.",
    starterCode: `package main

import "fmt"

func mustPositive(n int) int {
	if n <= 0 {
		panic("expected positive integer")
	}
	return n
}

func main() {
	fmt.Println(mustPositive(42))
}
`,
    solutionCode: `package main

import "fmt"

func mustPositive(n int) int {
	if n <= 0 {
		panic("expected positive integer")
	}
	return n
}

func main() {
	fmt.Println(mustPositive(42))
}
`,
    tests: [{ id: "t1", description: "Prints 42", type: "stdout_exact", expected: "42" }],
  },
  {
    id: "11-13",
    moduleId: "11-error-handling",
    title: "Recover",
    slug: "recover",
    explanationMarkdown: `# Recover

\`recover()\` inside a \`defer\`red function intercepts an active panic and can convert it into a returned \`error\` using named return values.`,
    exercise: `Convert a panic inside \`runTask() (err error)\` into an \`error\` using \`defer\` + \`recover()\`.`,
    hints: ["Use named return `(err error)`.", "In `defer`, set `err = fmt.Errorf(\"panic: %v\", r)` when `r := recover(); r != nil`.", "Print `err` in `main()`."],
    keyTakeaway: "Named return values + `defer` + `recover()` let library boundaries turn unexpected panics into standard `error` values.",
    starterCode: `package main

import "fmt"

func runTask() (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("panic: %v", r)
		}
	}()
	panic("nil cache")
}

func main() {
	fmt.Println(runTask())
}
`,
    solutionCode: `package main

import "fmt"

func runTask() (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("panic: %v", r)
		}
	}()
	panic("nil cache")
}

func main() {
	fmt.Println(runTask())
}
`,
    tests: [{ id: "t1", description: "Prints panic: nil cache", type: "stdout_exact", expected: "panic: nil cache" }],
  },
  {
    id: "11-14",
    moduleId: "11-error-handling",
    title: "Error handling best practices",
    slug: "error-handling-best-practices",
    explanationMarkdown: `# Error handling best practices

- **Check every error**: never ignore \`err\` with \`_\` unless genuinely irrelevant (and document why).
- **Indent error paths, not happy paths**: handle \`if err != nil { return ... }\` early.
- **Add context once per layer** with \`%w\`.
- **Use \`errors.Join\`** (Go 1.20+) when collecting multiple validation errors.`,
    exercise: `Combine two validation errors with \`errors.Join\` and verify \`errors.Is\` matches both.`,
    hints: ["Call `err := errors.Join(e1, e2)`.", "Test `errors.Is(err, e1)` and `errors.Is(err, e2)`.", "Print `both=true`."],
    keyTakeaway: "`errors.Join` aggregates multiple errors cleanly while preserving `errors.Is` and `errors.As` inspection for every cause.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	e1 := errors.New("bad email")
	e2 := errors.New("short password")
	err := errors.Join(e1, e2)
	fmt.Printf("both=%v\\n", errors.Is(err, e1) && errors.Is(err, e2))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	e1 := errors.New("bad email")
	e2 := errors.New("short password")
	err := errors.Join(e1, e2)
	fmt.Printf("both=%v\\n", errors.Is(err, e1) && errors.Is(err, e2))
}
`,
    tests: [{ id: "t1", description: "Prints both=true", type: "stdout_exact", expected: "both=true" }],
  },
];
