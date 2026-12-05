import type { Lesson } from "@/types/curriculum";

export const MODULE_11_LESSONS: Lesson[] = [
  {
    id: "11-01",
    moduleId: "11-error-handling",
    title: "Error Handling Philosophy in Go",
    slug: "error-handling-philosophy-in-go",
    explanationMarkdown: `# Error Handling Philosophy in Go

Go returns errors as normal values. A function returns its result and an \`error\` value together. Go does not use exceptions.

In many other languages, a function throws an exception when something goes wrong. The failure jumps up the call stack until some code catches it. When you read the function call, you cannot tell if it can fail. You also cannot tell where the failure gets handled. Go does not do this. Go returns the error at the call site.

\`\`\`go
val, err := parsePort("8080")
if err != nil {
    return 0, err
}
// val is safe to use here
\`\`\`

## How Go returns an error

Every function that can fail returns \`error\` as its last return value. If the call succeeded, \`err\` is \`nil\`. \`nil\` means no value. If the call failed, \`err\` holds a value that describes what went wrong. The other return values are usually zero values. A zero value is the default value for a type, for example \`0\` for an \`int\`.

| Return value | Meaning | What you do next |
| :--- | :--- | :--- |
| \`err == nil\` | The call succeeded | Use the result |
| \`err != nil\` | The call failed | Handle \`err\`, or return \`err\` |

\`err\` is a normal variable. You check it with a normal \`if\` statement. Go has no \`try\`, \`catch\`, or \`finally\` syntax for this. Control flow does not jump to hidden code.

## Why Go does not use exceptions

With exceptions, you can ignore failure cases. The program then crashes in production. Returning \`(T, error)\` forces you to handle failure at the exact line where it happens.

\`\`\`go
func divide(a, b int) (int, error) {
    if b == 0 {
        return 0, errors.New("cannot divide by zero")
    }
    return a / b, nil
}
\`\`\`

> **Why it matters:** Failure is a return value that you can see. A reviewer can read the code from top to bottom and see every error path. Nothing fails in hidden code.

## Common mistake: ignoring an error

Go lets you discard a return value with the blank identifier \`_\`. For example, \`v, _ := parsePositive(10)\` discards the error. Do this only when you know the call cannot fail, or when failure does not matter.

Ignoring an error hides a wrong assumption. If \`os.Open\` fails and you do not check \`err\`, the next line tries to read from a \`nil\` file. The program crashes.

> **Gotcha:** Checking \`err != nil\` again and again feels repetitive at first. That is intentional. The checks keep error handling visible in the code.

Check \`if err != nil\` right after any call that returns an error. Do this before you use the result value.`,
    exercise: `Write \`parsePositive(n int) (int, error)\` and use it in \`main()\`.

1. Write \`parsePositive(n int) (int, error)\` that returns \`0, errors.New("must be positive")\` when \`n <= 0\`, and \`n, nil\` otherwise.
2. In \`main()\`, call \`parsePositive(-5)\` and print \`err:\` followed by the error when \`err != nil\`.
3. Call \`parsePositive(10)\` and print \`ok:\` followed by the returned value.

\`\`\`
Expected output:
err: must be positive
ok: 10
\`\`\``,
    hints: [
      "Use `error` as the last return value. Check it with `if err != nil`.",
      "Import `\"errors\"`. Return `0, errors.New(\"must be positive\")` when `n <= 0`. Return `n, nil` otherwise.",
      "In `main()`, write `if _, err := parsePositive(-5); err != nil { fmt.Println(\"err:\", err) }`. Then print `ok:` and the value from `parsePositive(10)`.",
    ],
    keyTakeaway:
      "Check `if err != nil` right after a call that returns an error, because Go returns errors as normal values.",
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

You create an \`error\` value when a function must report a problem. For example, a function checks input, checks permission, or finds a bad state. \`error\` is a built-in interface with one method.

\`\`\`go
type error interface {
    Error() string
}
\`\`\`

Any type with an \`Error() string\` method satisfies \`error\`. Satisfying an interface means the type has the method that the interface needs. Most of the time, you do not need your own type. The standard library gives you two functions. These two functions cover almost every case.

| Function | When to use it | Example |
| :--- | :--- | :--- |
| \`errors.New\` | Use for a fixed message with no variables | \`errors.New("username required")\` |
| \`fmt.Errorf\` | Use for a message with values that change at run time | \`fmt.Errorf("user %s not found", id)\` |

## How to write a good error message

Write error strings in lowercase. Do not add punctuation at the end. An error message is rarely printed alone. A caller usually adds more context to it, or puts it in a structured log field. A structured log field is a named field in a log record, not just plain text.

\`\`\`go
// Good: reads cleanly when wrapped
return errors.New("username required")

// Bad: awkward when wrapped as "signup: Username required."
return errors.New("Username required.")
\`\`\`

> **Why it matters:** If every layer uses a capital letter and a period, a wrapped error looks like \`Create user: Validate input: Username required.\`. Lowercase messages with no period join well with colons.

## How to return success

Return \`nil\` when there is no error. Return \`nil\` when validation passes. \`nil\` tells the caller that nothing went wrong. Do not return \`errors.New("")\` with an empty message. \`err\` is not \`nil\` in that case, so \`err != nil\` is \`true\` even though the message is blank.

\`\`\`go
func validateUser(name string) error {
    if name == "" {
        return errors.New("username required")
    }
    return nil
}
\`\`\`

> **Rule of thumb:** Write error strings as short lowercase phrases with no punctuation at the end. Return \`nil\` when there is no error.`,
    exercise: `Write \`validateUser(name string) error\` and call it in \`main()\`.

1. Write \`validateUser(name string) error\` that returns \`errors.New("username required")\` when \`name == ""\`.
2. Return \`nil\` when \`name\` is non-empty.
3. In \`main()\`, call \`validateUser("")\` and print the returned error.

\`\`\`
Expected output:
username required
\`\`\``,
    hints: [
      "Use `errors.New` to make the error value.",
      "In `validateUser`, check `if name == \"\"`. Return `errors.New(\"username required\")` in that case. Return `nil` otherwise.",
      "In `main()`, write `fmt.Println(validateUser(\"\"))`.",
    ],
    keyTakeaway:
      "Use `errors.New` for a fixed message and `fmt.Errorf` for a message with values, and write error strings in lowercase with no punctuation at the end.",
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

Call \`errors.New("dup")\` two times. The two errors have the same text. \`e1 == e2\` is still \`false\`. A pointer is a value that holds the address of another value. \`errors.New\` returns a new pointer each time. This lesson explains how to check for one specific error.

\`\`\`go
e1 := errors.New("dup")
e2 := errors.New("dup")
fmt.Println(e1 == e2) // false
\`\`\`

## Why the same text is not equal

\`errors.New(text)\` makes a new \`errorString\` struct. It returns a pointer to that struct: \`&errorString{text}\`. Comparing two \`error\` values with \`==\` compares the pointers. It does not compare the strings.

| Expression | What \`==\` compares | Result |
| :--- | :--- | :--- |
| \`e1 := errors.New("dup"); e2 := errors.New("dup")\` | Two different pointers | \`e1 == e2\` is \`false\` |
| \`var ErrDup = errors.New("dup")\` | Same pointer everywhere | \`err == ErrDup\` is \`true\` |

This is intentional. Two different packages can both use the text \`"not found"\` for different reasons. Comparing pointers stops unrelated errors from matching by mistake.

> **Gotcha:** Do not compare \`err.Error() == "some text"\` to check an error. Error text is for people and logs. Program logic should not use it. A small change to the text breaks your \`if\` check with no warning.

## How to share one error value

When callers need to check for one specific failure, create the error once. Store it in a package-level variable. Return that same variable:

\`\`\`go
var ErrDup = errors.New("dup")

func insertKey(k string) error {
    return ErrDup
}
\`\`\`

Every caller that gets \`ErrDup\` gets the same pointer. \`errors.Is(err, ErrDup)\` is \`true\`. \`err == ErrDup\` is also \`true\` when the error is not wrapped.

Store shared errors in package-level variables. Do not call \`errors.New\` inline with the same string in different places.`,
    exercise: `Compare two \`errors.New\` values with the same message in \`main()\`.

1. Create \`e1 := errors.New("dup")\` and \`e2 := errors.New("dup")\`.
2. Compare \`e1 == e2\` and print the result formatted as \`same=<bool>\`.

\`\`\`
Expected output:
same=false
\`\`\``,
    hints: [
      "Use `errors.New` for each value. Each call returns a new pointer.",
      "Write `e1 := errors.New(\"dup\")` and `e2 := errors.New(\"dup\")`. Then compare them with `e1 == e2`.",
      "Write `fmt.Printf(\"same=%v\\n\", e1 == e2)`.",
    ],
    keyTakeaway:
      "`errors.New` values match by pointer, not by message text, so store shared errors in package-level variables.",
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

\`fmt.Errorf\` puts values that change at run time into an error message. For example, \`"invalid port"\` does not say which value failed. \`"port 70000 out of range"\` says the exact bad value. Use \`fmt.Errorf\` when the message needs a run-time value.

\`\`\`go
func checkPort(port int) error {
    if port < 1 || port > 65535 {
        return fmt.Errorf("port %d out of range", port)
    }
    return nil
}
\`\`\`

## How to use formatting verbs

A formatting verb is a placeholder in the format string, like \`%d\`. \`fmt.Errorf\` uses the same format string and verbs as \`fmt.Sprintf\`. \`fmt.Errorf\` returns an \`error\`. \`fmt.Sprintf\` returns a \`string\`.

| Verb | Value type | Example output |
| :--- | :--- | :--- |
| \`%d\` | Integer | \`"port 70000 out of range"\` |
| \`%s\` | String | \`"user alice not found"\` |
| \`%q\` | Quoted string | \`"bad key \\"host\\""\` |
| \`%v\` | Any value | \`"unexpected state: 3"\` |

\`%q\` puts quotes around a string. Use \`%q\` when input can be empty or can contain spaces. \`bad key ""\` is clearer than \`bad key \`.

> **Why it matters:** A good error says what failed and which input failed. Add the ID, filename, or port number. The message then tells you the exact problem.

## What to put in an error message

Error messages often go into logs, metrics, or API responses. Metrics are numbers that a program records over time. Be careful about the values that you put in an error message.

- Include identifiers like user IDs, filenames, or port numbers.
- Never format passwords, API tokens, or credit card numbers into an error.

> **Gotcha:** Do not use \`fmt.Errorf("failed")\` with no formatting verbs. Use \`errors.New("failed")\` when there are no values to format.

Use \`fmt.Errorf\` when a run-time value helps show why a call failed.`,
    exercise: `Write \`checkPort(port int) error\` and call it in \`main()\`.

1. Write \`checkPort(port int) error\` that returns \`fmt.Errorf("port %d out of range", port)\` when \`port < 1 || port > 65535\`.
2. Return \`nil\` for valid ports.
3. In \`main()\`, call \`checkPort(70000)\` and print the returned error.

\`\`\`
Expected output:
port 70000 out of range
\`\`\``,
    hints: [
      "Use the range `1` through `65535` for valid TCP ports.",
      "If `port < 1 || port > 65535`, return `fmt.Errorf(\"port %d out of range\", port)`. Return `nil` for a valid port.",
      "In `main()`, write `fmt.Println(checkPort(70000))`.",
    ],
    keyTakeaway:
      "Use `fmt.Errorf` to put the failing input value in the error message.",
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

Wrapping adds context to an error. It keeps the original error inside the new error. For example, \`"missing file"\` alone does not say what the program was doing. It may have been loading a config, reading a user avatar, or opening a TLS certificate.

\`\`\`go
base := errors.New("missing file")
wrapped := fmt.Errorf("load config: %w", base)
fmt.Println(wrapped)               // load config: missing file
fmt.Println(errors.Unwrap(wrapped)) // missing file
\`\`\`

## How wrapping works

Each wrap makes a new error. The new error points to the error inside it. You get a clear message at the top. You also keep the first error, which is the root cause.

| Layer | Error value | Message |
| :--- | :--- | :--- |
| Disk read | \`base\` | \`"missing file"\` |
| Config loader | \`wrapped\` | \`"load config: missing file"\` |
| App startup | \`fmt.Errorf("boot: %w", wrapped)\` | \`"boot: load config: missing file"\` |

When you print \`wrapped\`, Go joins the outer message and the inner message into one string. \`errors.Unwrap(wrapped)\` returns the inner error one step down. In the example, it returns \`base\`.

## How to use errors.Unwrap

An error type takes part in wrapping if it has an \`Unwrap() error\` method. The error from \`fmt.Errorf\` with \`%w\` has this method for you.

If an error does not wrap another error, \`errors.Unwrap\` returns \`nil\`.

> **Why it matters:** Without wrapping, you must choose between two bad options. You return \`"missing file"\` with no context. Or you make a new error from text and lose the original error.

## Where to put the context

Put your new context on the left of \`%w\`. Put a colon and a space after it: \`fmt.Errorf("load config: %w", err)\`. You can then read from left to right, from the outer operation to the first failure.

> **Rule of thumb:** Use \`%w\` when you add context and return an error to a caller. Use \`errors.Unwrap\` when you need the error one layer down.`,
    exercise: `Wrap an error with \`%w\` and print the wrapped error and its cause.

1. Create \`base := errors.New("missing file")\`.
2. Wrap it using \`wrapped := fmt.Errorf("load config: %w", base)\`.
3. Print \`wrapped\` on the first line, then print \`cause:\` followed by \`errors.Unwrap(wrapped)\` on the second line.

\`\`\`
Expected output:
load config: missing file
cause: missing file
\`\`\``,
    hints: [
      "Use `fmt.Errorf` with `%w` to wrap an error.",
      "Write `errors.Unwrap(wrapped)` to get the inner `base` error.",
      "Write `fmt.Println(wrapped)`, then `fmt.Println(\"cause:\", errors.Unwrap(wrapped))`.",
    ],
    keyTakeaway:
      "Wrap with `%w` to add context and keep the original error inside the new error.",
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

\`%w\` and \`%v\` are two verbs for putting an error in a \`fmt.Errorf\` message. They print the same text. They do not do the same thing. With \`%w\`, callers can still find the original error. With \`%v\`, callers cannot.

\`\`\`go
errAuth := errors.New("unauthorized")

withW := fmt.Errorf("api: %w", errAuth)
withV := fmt.Errorf("api: %v", errAuth)

fmt.Println(errors.Is(withW, errAuth)) // true
fmt.Println(errors.Is(withV, errAuth)) // false
\`\`\`

## Difference between %w and %v

\`withW.Error()\` and \`withV.Error()\` both return \`"api: unauthorized"\`. The difference is in what each value keeps inside:

| Verb | Printed text | Preserves original error? | \`errors.Is\` / \`errors.As\` |
| :--- | :--- | :--- | :--- |
| \`%w\` | Identical | Yes (wraps it) | Matches inner error |
| \`%v\` | Identical | No (string only) | Returns \`false\` |

With \`%v\`, \`fmt.Errorf\` calls \`errAuth.Error()\` at once. It formats the string. It drops the original \`errAuth\` value. With \`%w\`, \`fmt.Errorf\` stores \`errAuth\` inside the returned error. \`errors.Is\` and \`errors.As\` can then find it later.

> **Why it matters:** If you use \`%v\` by mistake, a caller that checks for \`errAuth\` or \`os.ErrNotExist\` does not find it. The caller takes the general error case instead of the specific case.

## When to use %v

\`%w\` makes your internal error types visible to callers. Callers can then depend on those types. For example, a database driver returns its own error type. If you wrap that error with \`%w\`, callers may depend on the driver error.

Use \`%v\` in outer functions that other people call. Use it when you want to hide how the error was made inside. \`%v\` keeps the message text. It breaks the link to the inner error type.

> **Gotcha:** \`%w\` works only in \`fmt.Errorf\`. \`fmt.Printf\` and \`fmt.Sprintf\` print \`%!w(...)\` for \`%w\`. That text shows a formatting error.

Use \`%w\` when callers need to find the cause. Use \`%v\` when you want to hide the cause.`,
    exercise: `Wrap an auth error with \`%w\` and check it with \`errors.Is\`.

1. Define \`errAuth := errors.New("unauthorized")\`.
2. Wrap it with \`wrapped := fmt.Errorf("api: %w", errAuth)\`.
3. Print \`matched:\` followed by the result of \`errors.Is(wrapped, errAuth)\`.

\`\`\`
Expected output:
matched: true
\`\`\``,
    hints: [
      "Use `%w`, not `%v`. `%w` keeps the wrapped error for `errors.Is`.",
      "Write `wrapped := fmt.Errorf(\"api: %w\", errAuth)`.",
      "Write `fmt.Println(\"matched:\", errors.Is(wrapped, errAuth))`.",
    ],
    keyTakeaway:
      "Use `%w` when callers should find the wrapped cause, and use `%v` when you want to hide the inner error type.",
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

\`errors.Is(err, target)\` checks if an error is a specific error or wraps it. A plain check \`err == ErrNotFound\` fails for a wrapped error. \`ErrNotFound\` can be inside the error, but the outer value from \`fmt.Errorf\` is a different pointer. \`==\` compares pointers, so it is \`false\`. \`errors.Is\` checks each layer inside.

\`\`\`go
var ErrNotFound = errors.New("not found")

err := fmt.Errorf("service: %w", fmt.Errorf("repo: %w", ErrNotFound))

fmt.Println(err == ErrNotFound)           // false
fmt.Println(errors.Is(err, ErrNotFound)) // true
\`\`\`

## How errors.Is works

\`errors.Is(err, target)\` starts with the outer error. It checks if that error equals \`target\`. If not, it calls \`Unwrap()\` and checks the next error. It repeats this step. It stops when it finds a match or when there are no more layers.

| Check | Behavior on wrapped errors |
| :--- | :--- |
| \`err == ErrNotFound\` | Checks outer wrapper only (fails) |
| \`errors.Is(err, ErrNotFound)\` | Unwraps every layer until it matches |

If \`err\` is \`nil\`, \`errors.Is(nil, target)\` returns \`false\`. It returns \`true\` only if \`target\` is also \`nil\`.

> **Why it matters:** Your check should not break if other code adds \`fmt.Errorf("repo: %w", err)\` two layers down. \`errors.Is\` works no matter how many times an error is wrapped.

## How to customize matching

A custom error type can have an \`Is(target error) bool\` method. Use it when the type needs its own matching rules. \`errors.Is\` calls this method at each step. It uses \`==\` only if the method does not match.

> **Gotcha:** \`errors.Is\` finds only errors wrapped with \`%w\` or a custom \`Unwrap()\` method. If one layer uses \`%v\`, the layers stop there. \`errors.Is\` returns \`false\`.

Do not write \`err == ErrSomeError\` in production code. Use \`errors.Is(err, ErrSomeError)\`.`,
    exercise: `Wrap \`ErrNotFound\` two layers deep and check it with \`errors.Is\`.

1. Define a package-level sentinel \`var ErrNotFound = errors.New("not found")\`.
2. Wrap \`ErrNotFound\` two layers deep using \`%w\` (\`repo:\` inside \`service:\`).
3. Print \`isNotFound:\` followed by \`errors.Is(err, ErrNotFound)\`.

\`\`\`
Expected output:
isNotFound: true
\`\`\``,
    hints: [
      "Use `errors.Is`. It checks each `%w` layer.",
      "Write `var ErrNotFound = errors.New(\"not found\")`. Wrap it twice with `fmt.Errorf` and `%w`.",
      "Write `fmt.Println(\"isNotFound:\", errors.Is(err, ErrNotFound))`.",
    ],
    keyTakeaway:
      "Use `errors.Is`, not `==`, so a wrapped sentinel error still matches.",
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

\`errors.Is\` checks if an error equals a known error value. Sometimes you need more. You may need to read a field on the error, like an HTTP status code or a retry delay. A type assertion \`err.(*HTTPError)\` fails for a wrapped error. A type assertion is code that treats a value as a specific type. The outer value is a wrapper, not your struct.

\`errors.As(err, &target)\` checks each layer. It stops at the layer with the type of \`target\`. It assigns that value to \`target\` for you.

\`\`\`go
var httpErr *HTTPError
if errors.As(err, &httpErr) {
    fmt.Println("status:", httpErr.Code)
}
\`\`\`

## How to use errors.As

Note the \`&\` in \`errors.As(err, &httpErr)\`. Declare a variable of the error type that you want. Pass a pointer to that variable. \`errors.As\` then fills the variable when it finds a match.

| Step | Code | Purpose |
| :--- | :--- | :--- |
| 1 | \`var httpErr *HTTPError\` | Declare a variable of the target type |
| 2 | \`errors.As(err, &httpErr)\` | Unwrap and assign if types match |
| 3 | \`httpErr.Code\` | Read the structured field safely |

If no layer matches \`*HTTPError\`, \`errors.As\` returns \`false\`. It leaves \`httpErr\` unchanged.

> **Gotcha:** Pass \`&httpErr\`, not \`httpErr\`. A non-pointer or \`nil\` value makes \`errors.As\` panic at run time.

## Common mistake: pointer and value receivers

A receiver is the type that a method belongs to. \`func (e *HTTPError) Error() string\` has a pointer receiver. Only \`*HTTPError\` satisfies \`error\`. Declare the target as \`var httpErr *HTTPError\`. Wrap \`&HTTPError{Code: 429}\`, not a plain \`HTTPError\` value.

> **Why it matters:** \`errors.As\` lets an error carry fields that callers can read. Callers do not need to remove \`%w\` layers by hand.

Use \`errors.As\` to read fields or call methods on a wrapped error type. Do not use a direct type assertion for this.`,
    exercise: `Define \`HTTPError\`, wrap it, and read its \`Code\` field with \`errors.As\`.

1. Define \`type HTTPError struct{ Code int }\` with \`func (e *HTTPError) Error() string\`.
2. Wrap \`&HTTPError{Code: 429}\` with \`fmt.Errorf("fetch failed: %w", ...)\`.
3. Declare \`var httpErr *HTTPError\`, extract it with \`errors.As(err, &httpErr)\`, and print \`status:\` followed by \`httpErr.Code\`.

\`\`\`
Expected output:
status: 429
\`\`\``,
    hints: [
      "Use `errors.As` to find a custom error type inside wrapped layers.",
      "Declare `var httpErr *HTTPError`. Pass `&httpErr` as the second argument to `errors.As`.",
      "Write `if errors.As(err, &httpErr) { fmt.Println(\"status:\", httpErr.Code) }`.",
    ],
    keyTakeaway:
      "Use `errors.As(err, &target)` to get a custom error type with fields from wrapped layers.",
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

A custom error struct is an error type with fields. The fields hold data, and the message holds text for people. Programs can make decisions from the fields. For example, code can check if a worker should retry a job, or which form field failed. Do not parse the text with \`strings.Contains\` to get this data. Text changes break that code.

\`\`\`go
type RetryableError struct {
    Op       string
    AfterSec int
}

func (e RetryableError) Error() string {
    return fmt.Sprintf("op=%s retry_after=%ds", e.Op, e.AfterSec)
}
\`\`\`

## What makes a struct an error

Any struct with an \`Error() string\` method is an \`error\`. Go has no \`implements\` keyword. Assign the struct to \`var err error\`. Or return it from a function that returns \`error\`.

| Feature | Plain \`fmt.Errorf\` | Custom error struct |
| :--- | :--- | :--- |
| Human message | Yes | Yes (via \`Error()\`) |
| Typed fields | No | Yes (\`Op\`, \`AfterSec\`) |
| Safe for \`errors.As\` | No | Yes |

\`RetryableError\` stores \`Op\` and \`AfterSec\` as fields. A caller gets the struct with \`errors.As\`. The caller reads \`AfterSec\` as an \`int\`. No text parsing is needed.

## Value receivers and pointer receivers

In the example, \`Error() string\` uses a value receiver, \`(e RetryableError)\`. Both \`RetryableError{...}\` and \`&RetryableError{...}\` satisfy \`error\`.

Use a pointer receiver, \`(e *MyError)\`, for large structs. Use it for errors that wrap other errors. A pointer receiver does not copy the struct. Each value has its own pointer.

> **Gotcha:** Do not return a typed nil pointer as an \`error\`. For example, \`var err *MyError = nil; return err\` is wrong. The \`error\` value holds a type and a nil pointer, so it is not \`== nil\`. \`if err != nil\` then thinks an error occurred. Return \`nil\` directly.

Use a custom error struct when callers need field values from a failure, not only a log message.`,
    exercise: `Define \`RetryableError\` with an operation name and a retry delay, and print it in \`main()\`.

1. Define \`RetryableError\` with \`Op string\` and \`AfterSec int\`.
2. Implement \`Error() string\` returning \`op=<Op> retry_after=<AfterSec>s\`.
3. In \`main()\`, assign \`RetryableError{Op: "sync", AfterSec: 5}\` to an \`error\` variable and print it.

\`\`\`
Expected output:
op=sync retry_after=5s
\`\`\``,
    hints: [
      "Give the struct an `Error() string` method. That makes it an `error`.",
      "In `Error()`, return `fmt.Sprintf(\"op=%s retry_after=%ds\", e.Op, e.AfterSec)`.",
      "Write `var err error = RetryableError{Op: \"sync\", AfterSec: 5}`, then `fmt.Println(err)`.",
    ],
    keyTakeaway:
      "Define a custom error struct with `Error() string` when callers need field values, not parsed error text.",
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

A sentinel error is one known error value that code checks for. It is a package-level variable. Other code can use it because the name starts with a capital letter. The name starts with \`Err\`. Examples are \`io.EOF\` and \`sql.ErrNoRows\`.

## How to use a sentinel error

Create the error once at package level. Return that same value. Callers check for it with \`errors.Is\`.`,
    exercise: `Define \`ErrEmptyCart\`, return it from \`checkout\`, and check it with \`errors.Is\`.

1. Write \`var ErrEmptyCart = errors.New("cart is empty")\`.
2. In \`checkout(items int) error\`, return \`ErrEmptyCart\` when \`items == 0\`. Return \`nil\` otherwise.
3. In \`main()\`, call \`checkout(0)\` and print \`empty:\` with \`errors.Is(err, ErrEmptyCart)\`.`,
    hints: ["Use one package-level variable: `var ErrEmptyCart = errors.New(\"cart is empty\")`.", "In `checkout`, write `if items == 0 { return ErrEmptyCart }`. Return `nil` for other values.", "In `main()`, write `fmt.Println(\"empty:\", errors.Is(err, ErrEmptyCart))` after `err := checkout(0)`."],
    keyTakeaway: "Name a sentinel error `Err<Condition>` and check for it with `errors.Is`.",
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

Error propagation means a function returns an error to its caller. The function also adds short context. Use \`fmt.Errorf("step: %w", err)\`. The caller can then add more context or handle the error.

Do not log an error and return the same error in the same function. The caller may log it again. That makes duplicate log lines.`,
    exercise: `Send an error from \`readDB()\` to \`loadUser()\` with \`%w\`, then print it in \`main()\`.

1. In \`readDB()\`, return \`errors.New("connection refused")\`.
2. In \`loadUser()\`, check the error from \`readDB()\`. Return \`fmt.Errorf("loadUser: %w", err)\` when \`err != nil\`. Return \`nil\` otherwise.
3. In \`main()\`, print the result of \`loadUser()\`.`,
    hints: ["In `readDB()`, return `errors.New(\"connection refused\")`.", "In `loadUser()`, write `return fmt.Errorf(\"loadUser: %w\", err)` inside `if err != nil`.", "In `main()`, write `fmt.Println(loadUser())`."],
    keyTakeaway: "At each layer, either log an error or wrap and return it, but do not do both.",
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

\`panic(v)\` stops normal execution. Use it for a programmer error that code cannot fix. Use it when a condition that must always be true is false. For example, \`regexp.MustCompile\` panics if a fixed regex written in the code is invalid at startup. For normal run-time failures, return an \`error\`. Do not panic.`,
    exercise: `Write \`mustPositive(n int) int\` and call it with \`42\` in \`main()\`.

1. If \`n <= 0\`, call \`panic("expected positive integer")\`.
2. Return \`n\` for other values.
3. In \`main()\`, print \`mustPositive(42)\`.`,
    hints: ["Name a function that panics on bad input with `must...` or `Must...`.", "Write `if n <= 0 { panic(\"expected positive integer\") }`.", "In `main()`, write `fmt.Println(mustPositive(42))`."],
    keyTakeaway: "Use `panic` only in startup `Must...` helpers and for states that cannot happen, not for expected user or network errors.",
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

\`recover()\` stops an active panic. Call it inside a deferred function. A deferred function runs later, when the current function returns or panics. Use named return values to turn the panic into a returned \`error\`. A named return value has a name in the function signature, \`(err error)\`, and code in the function can set it.`,
    exercise: `Turn a panic in \`runTask\` into an \`error\` and print the error in \`main()\`.

1. Write \`runTask()\` with the named return \`(err error)\`.
2. Add a deferred function that calls \`recover()\`. If the recovered value is not nil, set \`err\` with \`fmt.Errorf("panic: %v", r)\`.
3. Call \`panic("nil cache")\` in \`runTask()\`.
4. In \`main()\`, print the result of \`runTask()\`.`,
    hints: ["Use the named return `(err error)` in `runTask()`.", "In the deferred function, write `if r := recover(); r != nil { err = fmt.Errorf(\"panic: %v\", r) }`.", "In `main()`, write `fmt.Println(runTask())`."],
    keyTakeaway: "Use named returns with `defer` and `recover()` so outer functions can turn a panic into a normal `error` value.",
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

Use these rules when you check, return, and combine errors.

- **Check every error.** Do not ignore \`err\` with \`_\`. Ignore an error only if it cannot matter. Write why in a comment.
- **Handle errors early.** Put \`if err != nil { return ... }\` first. Return at once so the rest of the code stays simple.
- **Add context once per layer.** Use \`%w\` one time in each function that returns the error to its caller.
- **Use \`errors.Join\`** in Go 1.20 and later. Use it to collect several validation errors into one error value.`,
    exercise: `Combine two validation errors with \`errors.Join\` and check both with \`errors.Is\`.

1. Make \`e1\` with \`errors.New("bad email")\` and \`e2\` with \`errors.New("short password")\`.
2. Write \`err := errors.Join(e1, e2)\`.
3. Print \`both=\` and the result of \`errors.Is(err, e1) && errors.Is(err, e2)\`.`,
    hints: ["Write `err := errors.Join(e1, e2)`.", "Check both errors: `errors.Is(err, e1) && errors.Is(err, e2)`.", "Write `fmt.Printf(\"both=%v\\n\", errors.Is(err, e1) && errors.Is(err, e2))`."],
    keyTakeaway: "`errors.Join` combines several errors into one error, and `errors.Is` and `errors.As` still find each cause.",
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
