import type { Lesson } from "@/types/curriculum";

export const MODULE_03_LESSONS: Lesson[] = [
  {
    id: "03-01",
    moduleId: "03-control-flow-statements",
    title: "If Statements",
    slug: "if",
    explanationMarkdown: `# If Statements

\`if\` runs a block only when a condition is true. A condition is a test that gives true or false. You write the test yourself.

\`\`\`go
if temperature > 30 {
    fmt.Println("hot")
}
\`\`\`

## What the condition is

Go has no truthiness. Truthiness means a value counts as true or false without a test. Go does not do that. \`if 1\` and \`if name\` do not compile. You write a test: \`if count > 0\`, \`if ready\`, \`if err != nil\`.

In C or JavaScript you must remember which values count as false: zero, empty string, null, undefined, NaN. Go does not use that list. The test you write is the test Go checks.

You may put parentheses around the condition. You do not need them. \`gofmt\` removes them. Braces are required, even for one line. \`if x > 0 return\` is a syntax error. A syntax error means the code does not follow the rules of the language.

## How to use the init statement

An init statement is one short statement you run before the condition. You separate it from the condition with a semicolon.

\`\`\`go
if n := len(items); n > 0 {
    fmt.Println("Count:", n)
}
\`\`\`

\`n\` exists only inside this \`if\` and its \`else\` branches. After the block, \`n\` is gone. This helps when a value matters only for this one test. Later lines cannot read an old value by mistake.

The same shape handles errors:

\`\`\`go
if err := save(user); err != nil {
    return err
}
\`\`\`

> **Why it matters:** an old \`err\` from an earlier call is a common Go bug. The init statement ends the variable at the end of the branch. Later code cannot reuse the wrong \`err\`.

## How to write else

\`else\` must be on the same line as the closing brace: \`} else {\`. Go adds a semicolon at the end of a line that ends in \`}\`. A newline before \`else\` is a syntax error.

## When to name a condition

Keep conditions short. \`if active && valid\` is clear. \`if !disabled && !expired\` is harder to read. If a condition has three \`&&\` terms, put the result in a bool variable first. A bool is a value that is true or false.

The next lesson covers \`else\` and \`else if\`.`,
    exercise: `Write code inside \`main\` to print the number of items only when the count is above 2.

Inside \`main\`:

1. Keep the \`items\` slice as it is.
2. Open an \`if\` with an init statement that declares \`count\` from \`len(items)\`.
3. Test \`count > 2\` and print the sentence below using \`Printf\`.

\`\`\`
Expected output:
Collection has 3 items
\`\`\`

The count comes from the slice, not from a hardcoded 3.`,
    hints: [
      "Use an `if` init statement. It runs one statement before the condition.",
      "Declare the value there: `if count := len(items); count > 2 {`.",
      "Print with `fmt.Printf(\"Collection has %d items\\n\", count)`.",
    ],
    keyTakeaway:
      "Put a temporary value in an `if` init statement so the value ends when the branch ends and later lines cannot use an old `err` or `count`.",
    starterCode: `package main

import "fmt"

func main() {
	items := []string{"go", "rust", "zig"}
	_ = items // TODO: use len(items) in an if init statement

	fmt.Println("TODO")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	items := []string{"go", "rust", "zig"}
	if count := len(items); count > 2 {
		fmt.Printf("Collection has %d items\\n", count)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints item count using if init statement",
        type: "stdout_exact",
        expected: "Collection has 3 items",
      },
    ],
  },
  {
    id: "03-02",
    moduleId: "03-control-flow-statements",
    title: "If, Else, Else If",
    slug: "if-else",
    explanationMarkdown: `# If, Else, Else If

\`if\`, \`else if\`, and \`else\` test conditions in order. Go runs the first branch with a true condition. It skips the rest.

\`\`\`go
if code >= 500 {
    tier = "server"
} else if code >= 400 {
    tier = "client"
} else {
    tier = "ok"
}
\`\`\`

## What runs first

Go checks branches from top to bottom. Once one branch runs, Go skips the rest. This is true even if a later condition is also true. Order is part of the logic.

This order is wrong:

\`\`\`go
if code >= 400 {
    return "Client Error"
} else if code >= 500 {
    return "Server Error"
}
\`\`\`

Every 5xx code is also at or above 400. So the server branch never runs. The compiler accepts this code. Only a test with a 503 shows the bug. Put the narrow condition first. Put the broad condition after it. A narrow condition matches fewer values. A broad condition matches more values.

## How to use early return

When a branch returns, you do not need \`else\`:

\`\`\`go
func classify(code int) string {
    if code >= 500 {
        return "Server Error"
    }
    if code >= 400 {
        return "Client Error"
    }
    return "OK"
}
\`\`\`

Each check is at the same level. The last line is the default. A branch that returns cannot fall through to the next line. So \`else\` adds a keyword and one more indent level for no reason. Indent means the blank space at the start of a line.

> **Why it matters:** deep nesting moves the real work to the right side of the screen. The reader must remember every outer condition while reading the inner one. With early returns, each condition runs once, then the code returns.

## What else covers

\`else\` runs for every value you did not name. That includes zero, negative numbers, and codes above 599. If those values should be an error, write that rule in a comment or a real check. Without a check, bad input passes as a normal result.

## Common mistake: a missing final return

If a function returns a string, every path must return a string. The compiler checks this for you. Keep the default case at the bottom as a plain \`return\`.

## How many conditions per branch

Use one condition per branch when you can. A branch that tests two unrelated facts is hard to name. Split it into two branches. Or put the second fact in a nested check with its own comment. The reader should know why the branch runs from its condition alone.`,
    exercise: `Write the \`classifyStatus\` function to return a label for an HTTP status code.

Inside \`classifyStatus\`:

1. Return \`"OK"\` when the code is from 200 to 299.
2. Return \`"Client Error"\` when the code is from 400 to 499.
3. Return \`"Other"\` for everything else, including 3xx and 5xx.

The calls in \`main\` stay as they are.

\`\`\`
Expected output:
200 -> OK
404 -> Client Error
\`\`\``,
    hints: [
      "Use `if` and `else if`. Go checks `else if` only when every branch above it was false.",
      "Put `else` on the closing brace line: `} else if code >= 400 && code < 500 {`.",
      "Return `\"Other\"` in the final `else`: `return \"Other\"`.",
    ],
    keyTakeaway:
      "Go runs the first true branch and skips the rest, so put narrow checks first and use early returns instead of `else` when a branch returns.",
    starterCode: `package main

import "fmt"

func classifyStatus(code int) string {
	// TODO: 2xx -> "OK", 4xx -> "Client Error", everything else -> "Other"
	return ""
}

func main() {
	fmt.Println(200, "->", classifyStatus(200))
	fmt.Println(404, "->", classifyStatus(404))
}
`,
    solutionCode: `package main

import "fmt"

func classifyStatus(code int) string {
	if code >= 200 && code < 300 {
		return "OK"
	} else if code >= 400 && code < 500 {
		return "Client Error"
	} else {
		return "Other"
	}
}

func main() {
	fmt.Println(200, "->", classifyStatus(200))
	fmt.Println(404, "->", classifyStatus(404))
}
`,
    tests: [
      {
        id: "t1",
        description: "Classifies 200 as OK",
        type: "stdout_contains",
        expected: "200 -> OK",
      },
      {
        id: "t2",
        description: "Classifies 404 as Client Error",
        type: "stdout_contains",
        expected: "404 -> Client Error",
      },
    ],
  },
  {
    id: "03-03",
    moduleId: "03-control-flow-statements",
    title: "Nested If",
    slug: "nested-if",
    explanationMarkdown: `# Nested If

A nested \`if\` is an \`if\` inside another \`if\`. The inner \`if\` runs only when the outer \`if\` is true. Use it when one test depends on another test.

\`\`\`go
if active {
    if role == "admin" {
        return "full-access"
    }
    return "read-only"
}
return "denied"
\`\`\`

## How the inner check runs

When \`active\` is false, Go never reaches the inner block. It does not test the inner condition at all. So the inner test can assume the outer test was true. It does not need \`active &&\` in its condition.

This shows a dependency. A dependency means one test needs another test first. Keep the number of levels small so the tests stay clear.

## Common mistake: too many levels

At the inner line, the reader must remember the conditions from every line above it. Two levels is fine. Four levels makes the work hard to read. The reader must scroll up to check what must be true. That is where mistakes happen.

Count the indent levels before you add one more. If you already have three levels, rewrite the code with guard clauses. A guard clause is a test at the top that returns early when the test fails.

## How to use guard clauses

Here is the same function with no nesting:

\`\`\`go
if !active {
    return "denied"
}
if role != "admin" {
    return "read-only"
}
return "full-access"
\`\`\`

All three outcomes are the same. Each condition is tested once, at the top. The reader does not need to remember outer conditions while reading later lines. The success case is the last line, not the deepest line.

\`if !active\` means: if the account is not active, return now. A list of guards takes less time to read than nested \`if\` statements.

> **Why it matters:** with a guard clause, you can forget the condition after the test. With nesting, you must remember the condition until the block ends. Fewer things to remember means fewer bugs.

## When to use nesting

Sometimes the second test belongs inside the first test. Splitting it would repeat work or hide the link between the tests. Checking that a slice is non-empty before you read its first element is one case. A slice is a list of values. Non-empty means it has at least one value.

Even then, you can use an early return for the empty case. It usually reads better.

Do not avoid all nesting. Nest once, and know why.`,
    exercise: `Write the \`checkAccess\` function. It returns what an account can do.

Implement \`checkAccess\`:

1. If the account is not active, return \`"denied"\`.
2. If the account is active and the role is \`"admin"\`, return \`"full-access"\`.
3. Any other active account returns \`"read-only"\`.

The three calls in \`main\` cover all three outcomes.

\`\`\`
Expected output:
full-access
read-only
denied
\`\`\``,
    hints: [
      "Test `active` first: `if active {`. An inactive account is denied for every role.",
      "Inside that branch, compare `role`: `if role == \"admin\" {`.",
      "Return `\"read-only\"` inside the outer block, and `\"denied\"` after it: `return \"denied\"`.",
    ],
    keyTakeaway:
      "A nested `if` works, but one guard clause per condition keeps each test at the same level so the reader does not need to remember outer conditions.",
    starterCode: `package main

import "fmt"

func checkAccess(active bool, role string) string {
	// TODO: nest a role check inside the active check
	return ""
}

func main() {
	fmt.Println(checkAccess(true, "admin"))
	fmt.Println(checkAccess(true, "viewer"))
	fmt.Println(checkAccess(false, "admin"))
}
`,
    solutionCode: `package main

import "fmt"

func checkAccess(active bool, role string) string {
	if active {
		if role == "admin" {
			return "full-access"
		}
		return "read-only"
	}
	return "denied"
}

func main() {
	fmt.Println(checkAccess(true, "admin"))
	fmt.Println(checkAccess(true, "viewer"))
	fmt.Println(checkAccess(false, "admin"))
}
`,
    tests: [
      {
        id: "t1",
        description: "Returns full-access, read-only, and denied",
        type: "stdout_contains",
        expected: "full-access",
      },
      {
        id: "t2",
        description: "Denies inactive accounts",
        type: "stdout_contains",
        expected: "denied",
      },
    ],
  },
  {
    id: "03-04",
    moduleId: "03-control-flow-statements",
    title: "Switch Statements",
    slug: "switch",
    explanationMarkdown: `# Switch Statements

A \`switch\` tests one value against a list of fixed values. It is shorter than a chain of \`else if\` statements because you write the value once. Go \`switch\` cases stop on their own. You do not need \`break\`.

| Form | Looks like | Use when |
| :--- | :--- | :--- |
| Value switch | \`switch day {\` | one value against fixed cases |
| Multi-value case | \`case "sat", "sun":\` | several values share a body |
| Expression switch | \`switch {\` | unrelated bool conditions |
| Type switch | \`switch v := x.(type)\` | the concrete type matters |

\`\`\`go
switch day {
case "sat", "sun":
    fmt.Println("weekend")
default:
    fmt.Println("weekday")
}
\`\`\`

## How cases end

In C you write \`break\` after every case. Without it, execution falls into the next case. In Go, each case ends on its own. You never write \`break\` at the end of a Go case. So the bug where execution falls into the next case cannot happen.

\`fallthrough\` is a keyword in Go. It is rare. It must be the last statement in a case. It runs the next case body without testing that case value. Do not use it unless you have a clear reason.

## How to list several values in one case

\`case "sat", "sun":\` matches either value. It runs the body once. Use one case like this when several values need the same code.

This is better than \`||\` comparisons because each value stays separate. A missing quote is a compile error. The compiler also rejects duplicate cases. It catches copy and paste mistakes before the program runs.

## What default does

\`default\` runs when no case matches. It is optional. Without it, a value that matches nothing does nothing, and nothing tells you. If the value comes from a request, a file, or a user, add a \`default\` that logs or returns an error. A silent no-op is code that does nothing and shows no error. It is hard to find because the program looks fine.

> **Gotcha:** \`break\` inside a \`switch\` inside a \`for\` loop ends the switch, not the loop. The loop keeps going. Use a label on the loop, or move the switch into its own function and \`return\`.

## Common mistake: wrong case type

The cases must have the same type as the switched value. \`switch code {\` with an \`int\` and \`case "200":\` is a compile error. Convert the value first, then use \`switch\`.`,
    exercise: `Write the \`dayType\` function. It returns \`"weekend"\` or \`"weekday"\` for a day.

Implement \`dayType\`:

1. Use a \`switch\` on the \`day\` string.
2. Put \`"sat"\` and \`"sun"\` in the same case and return \`"weekend"\`.
3. Send every other value to \`default\` and return \`"weekday"\`.

\`main\` prints one workday and one weekend day.

\`\`\`
Expected output:
mon: weekday
sat: weekend
\`\`\``,
    hints: [
      "Use `switch day {`. It compares `day` against each case value.",
      "Group values with a comma: `case \"sat\", \"sun\":`.",
      "Return `\"weekend\"` there, and `\"weekday\"` from `default`: `return \"weekday\"`.",
    ],
    keyTakeaway:
      "Go `switch` cases stop on their own, so you do not add `break`, and one case can list several values separated by commas.",
    starterCode: `package main

import "fmt"

func dayType(day string) string {
	// TODO: switch on day. "sat" and "sun" are the weekend.
	return ""
}

func main() {
	fmt.Println("mon:", dayType("mon"))
	fmt.Println("sat:", dayType("sat"))
}
`,
    solutionCode: `package main

import "fmt"

func dayType(day string) string {
	switch day {
	case "sat", "sun":
		return "weekend"
	default:
		return "weekday"
	}
}

func main() {
	fmt.Println("mon:", dayType("mon"))
	fmt.Println("sat:", dayType("sat"))
}
`,
    tests: [
      {
        id: "t1",
        description: "Identifies mon as weekday and sat as weekend",
        type: "stdout_contains",
        expected: "sat: weekend",
      },
    ],
  },
  {
    id: "03-05",
    moduleId: "03-control-flow-statements",
    title: "Expression Switch",
    slug: "expression-switch",
    explanationMarkdown: `# Expression Switch

An expression switch tests conditions, not one fixed value. Use it for range checks. A range check tests if a number is above or below a limit. For example, a request count can decide a customer tier.

\`\`\`go
switch {
case requests >= 10000:
    return "Enterprise"
case requests >= 1000:
    return "Pro"
default:
    return "Free"
}
\`\`\`

## What switch with no value means

\`switch {\` is short for \`switch true {\`. Each case is a full bool test. The first true case runs. Go skips the rest. \`default\` runs when no case is true.

Compared with an \`if\` chain, you do not repeat \`else\`. The conditions line up in one column. The reader can see all the limits at once.

## Why case order matters

Because the first true case wins, a broad case above a narrow one makes the narrow one dead:

\`\`\`go
case requests >= 1000:   // catches everything at or above 1000
    return "Pro"
case requests >= 10000:  // never runs
    return "Enterprise"
\`\`\`

The compiler gives no error. Small and mid customers get the right answer. Only the biggest account is wrong. This bug can pass a short test and fail with real users.

Put range cases from the highest limit down. Or put the most specific condition first. Then read the list again. Check that no earlier case already covers a later case.

> **Why it matters:** in an expression switch, order is the logic. If you reorder the cases, the result changes. Case order is part of the rule, not style.

## How cases can test different values

The cases do not need to test the same variable:

\`\`\`go
switch {
case isAdmin, isOwner:
    return "edit"
case readOnly:
    return "view"
default:
    return "denied"
}
\`\`\`

A comma means OR. The case runs if any test is true. Keep each case short. If a test is long, put its result in a named bool before the \`switch\`.

## When to use an if chain

If there are only two branches, an \`if\` is shorter and clearer. Use an expression switch for three or more branches. Use it when the reader should compare all cases at once.`,
    exercise: `Write the \`tier\` function. It returns a tier label for a monthly request count.

Implement \`tier\` with a \`switch\` that has no value after it:

1. \`10000\` requests or more is \`"Enterprise"\`.
2. \`1000\` requests or more is \`"Pro"\`.
3. Anything lower is \`"Free"\`.

The three calls in \`main\` print a small, a mid, and a large account.

\`\`\`
Expected output:
500 -> Free
2500 -> Pro
50000 -> Enterprise
\`\`\``,
    hints: [
      "Use `switch {` with nothing after it. It tests each case against `true`.",
      "Write each case as a test: `case requests >= 1000:`.",
      "Put the high limit first: `case requests >= 10000:`.",
    ],
    keyTakeaway:
      "A `switch` with no value works like an `if` chain, and the first true case wins, so order cases from specific to general.",
    starterCode: `package main

import "fmt"

func tier(requests int) string {
	// TODO: switch with no expression. >=10000 -> Enterprise, >=1000 -> Pro, else Free
	return ""
}

func main() {
	fmt.Println(500, "->", tier(500))
	fmt.Println(2500, "->", tier(2500))
	fmt.Println(50000, "->", tier(50000))
}
`,
    solutionCode: `package main

import "fmt"

func tier(requests int) string {
	switch {
	case requests >= 10000:
		return "Enterprise"
	case requests >= 1000:
		return "Pro"
	default:
		return "Free"
	}
}

func main() {
	fmt.Println(500, "->", tier(500))
	fmt.Println(2500, "->", tier(2500))
	fmt.Println(50000, "->", tier(50000))
}
`,
    tests: [
      {
        id: "t1",
        description: "Classifies 2500 as Pro",
        type: "stdout_contains",
        expected: "2500 -> Pro",
      },
      {
        id: "t2",
        description: "Classifies 50000 as Enterprise",
        type: "stdout_contains",
        expected: "50000 -> Enterprise",
      },
    ],
  },
  {
    id: "03-06",
    moduleId: "03-control-flow-statements",
    title: "Type Switch",
    slug: "type-switch",
    explanationMarkdown: `# Type Switch

A type switch finds the real type of a value stored as \`any\`. \`any\` means any type. It does not tell you the type inside. A type switch checks the type safely. It does not panic if you guess wrong. To panic means the program stops with an error.

\`\`\`go
switch v := payload.(type) {
case string:
    return "text: " + v
case int:
    return "number: " + strconv.Itoa(v)
default:
    return "other"
}
\`\`\`

## Where .(type) works

The syntax \`x.(type)\` works only in a type switch. The compiler rejects it anywhere else. Outside a switch, use a type assertion. A type assertion checks and reads a value of a known type.

The value you switch on must be an interface value. An interface is a type that can hold values of different concrete types. \`any\` is another name for \`interface{}\`. A variable of type \`any\` holds a real type at runtime. That real type is the dynamic type. The switch reads the dynamic type, not the type written in your code.

## How each case types the variable

\`switch v := x.(type)\` gives you a new \`v\` in each case. \`v\` has that case type. In \`case int\`, \`v\` is an \`int\`, so math and \`%d\` work. In \`case string\`, \`v\` is a \`string\`, so \`%q\` works.

This is not a conversion. A conversion changes one type to another. Here, the runtime checks the type before the body runs. The compiler then treats \`v\` as that type inside the body. So the format verb can change from case to case with no cast. A cast is code that forces a value to another type.

If a case lists several types, \`case int, int64:\`, \`v\` stays type \`any\`. You do not get \`int\`. Using \`v\` as a number fails to compile. Split the cases when you need the real value.

> **Gotcha:** a case with several types gives you \`v\` as \`any\`. You can do math on it only after you split the case. The compile error points to the math line, not to the case line.

## When to use a type assertion instead

For one type and no branches, a type assertion is shorter:

\`\`\`go
s, ok := value.(string)
if !ok {
    return "not a string"
}
\`\`\`

The two-value form never panics. The one-value form, \`value.(string)\`, panics when the type is wrong. Use the one-value form only when a wrong type means the program is broken and must stop.

## When to put a case first

Go checks cases in order. Put the most common type first. The order does not change correctness. It changes how fast the common case runs and how fast a reader finds it.`,
    exercise: `Write the \`describe\` function. It returns a short tag for a value of any type.

Implement \`describe\` with a type switch:

1. An \`int\` becomes \`int(42)\` style output, using \`%d\`.
2. A \`string\` becomes \`string("gopher")\` style output, using \`%q\`.
3. A \`bool\` becomes \`bool(true)\` style output, using \`%v\`.

\`main\` sends one value of each type.

\`\`\`
Expected output:
int(42)
string("gopher")
bool(true)
\`\`\``,
    hints: [
      "Use `switch val := v.(type)`. It gives `val` the real type inside each case.",
      "Format inside the case with `fmt.Sprintf`. Use `%d` for int and `%q` for a quoted string.",
      "Return `fmt.Sprintf(\"string(%q)\", val)` in the string case.",
    ],
    keyTakeaway:
      "A type switch gives each case a variable with that case type, and `.(type)` works only inside a type switch.",
    starterCode: `package main

import "fmt"

func describe(v any) string {
	// TODO: type switch on v and format each case
	return ""
}

func main() {
	fmt.Println(describe(42))
	fmt.Println(describe("gopher"))
	fmt.Println(describe(true))
}
`,
    solutionCode: `package main

import "fmt"

func describe(v any) string {
	switch val := v.(type) {
	case int:
		return fmt.Sprintf("int(%d)", val)
	case string:
		return fmt.Sprintf("string(%q)", val)
	case bool:
		return fmt.Sprintf("bool(%v)", val)
	default:
		return "unknown"
	}
}

func main() {
	fmt.Println(describe(42))
	fmt.Println(describe("gopher"))
	fmt.Println(describe(true))
}
`,
    tests: [
      {
        id: "t1",
        description: "Formats int, string, and bool dynamically",
        type: "stdout_contains",
        expected: 'string("gopher")',
      },
    ],
  },
  {
    id: "03-07",
    moduleId: "03-control-flow-statements",
    title: "For Loops",
    slug: "for-loop",
    explanationMarkdown: `# For Loops

Go has one loop keyword: \`for\`. A loop repeats code. The \`for\` keyword has four shapes. You will use the three-part shape most often.

| Shape | Syntax | Replaces |
| :--- | :--- | :--- |
| Three-part | \`for i := 0; i < n; i++ { }\` | C style \`for\` |
| Condition only | \`for n < 100 { }\` | \`while\` |
| Range | \`for i, v := range items { }\` | \`foreach\` |
| Forever | \`for { }\` | \`while (true)\` |

\`\`\`go
sum := 0
for i := 1; i <= 5; i++ {
    sum += i
}
fmt.Println(sum) // 15
\`\`\`

## What the three parts do

The init statement runs once before the first pass. A pass is one run of the loop body. The condition is checked before every pass, including the first. The post statement runs after the body, before the next condition check. You can leave out any of the three parts. The two semicolons stay: \`for ; i < n; i++\`.

The condition must be a bool. This is the same rule as \`if\`. You do not need parentheses. The loop stops when the condition is false. A condition that never changes gives you an infinite loop. An infinite loop never stops.

## Common mistake: off by one

\`i < 5\` gives 1, 2, 3, 4. \`i <= 5\` gives 1, 2, 3, 4, 5. Both compile. One is wrong for your sum. The difference is one character.

Decide the boundary before you write the loop. Test it with the smallest input that proves the rule. For a sum from 1 to 5, the answer 15 shows whether you stopped at 4 or at 5.

## How to use range

A collection is a group of values, such as a slice, a map, or a string. \`for i, v := range items\` gives you the index and a copy of the value. Use \`_\` for a part you do not need: \`for _, v := range items\`. If you only want the index, write \`for i := range items\`.

Range over a map has no set order. If the output must be stable, sort the keys first. Range over a string gives byte offsets, not rune counts. A rune is one character. This matters with non-ASCII text.

> **Why it matters:** keep the counter in the post statement. The loop stays easy to read and easy to stop.

## What a condition-only loop is

\`for n < 100 { n *= 2 }\` is the loop other languages call \`while\`. Go has no separate keyword for it. You write the condition, and the loop runs while the condition is true.`,
    exercise: `Write code to add the numbers from 1 through 5. Use a three-part loop, not a formula.

Inside \`main\`:

1. Start \`sum\` at 0.
2. Loop from 1 to 5 with a three-part \`for\`.
3. Add each number to \`sum\`, then print the total.

\`\`\`
Expected output:
Sum 1..5: 15
\`\`\`

Check your boundary: stopping at 4 gives 10, which is the usual mistake.`,
    hints: [
      "Start `sum` at 0: `sum := 0`. Add each number in the loop.",
      "Use a three-part loop: `for i := 1; i <= 5; i++ {`.",
      "Add with `sum += i`, then print `fmt.Println(\"Sum 1..5:\", sum)`.",
    ],
    keyTakeaway:
      "Go has one loop keyword, `for`. The three-part form is `for init; condition; post`, and Go checks the condition before every pass.",
    starterCode: `package main

import "fmt"

func main() {
	sum := 0

	// TODO: loop from 1 to 5 and add each number to sum

	fmt.Println("Sum 1..5:", sum)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	sum := 0
	for i := 1; i <= 5; i++ {
		sum += i
	}
	fmt.Println("Sum 1..5:", sum)
}
`,
    tests: [
      {
        id: "t1",
        description: "Sums 1 through 5 to 15",
        type: "stdout_exact",
        expected: "Sum 1..5: 15",
      },
    ],
  },
  {
    id: "03-08",
    moduleId: "03-control-flow-statements",
    title: "Nested Loops",
    slug: "nested-loops",
    explanationMarkdown: `# Nested Loops

Nested loops are a loop inside a loop. The outer loop picks a row. The inner loop walks across that row. Use nested loops for data in rows and columns, such as a table.

\`\`\`go
for r := 1; r <= 3; r++ {
    for c := 1; c <= 3; c++ {
        fmt.Print(r*c, " ")
    }
    fmt.Println()
}
\`\`\`

## How the inner loop restarts

The outer loop runs three times. On each pass, the inner loop starts from its init value. It runs to the end. The inner body runs nine times, not six.

If the inner loop uses a value from the outer loop, each row is different. If it does not, every row prints the same thing. That is usually a bug. The multiplication table works because \`r\` changes between rows.

## How break works in nested loops

\`break\` inside the inner loop ends the inner loop. The outer loop then continues with its next row. To leave both at once, label the outer loop:

\`\`\`go
outer:
for r := 1; r <= 3; r++ {
    for c := 1; c <= 3; c++ {
        if r*c > 6 {
            break outer
        }
    }
}
\`\`\`

The label sits directly above the \`for\` it names, at column zero. \`continue outer\` also works. It jumps to the next outer pass. A label that you never use is a compile error. So you cannot leave an old label in the code by accident.

> **Gotcha:** a plain \`break\` in a nested loop stops only the inner loop. The outer loop keeps going. This is the most common nested-loop bug.

## How cost grows

Two loops of 1000 give a million iterations. Three loops of 1000 give a billion. The code looks the same size on screen. So the runtime cost is easy to miss. Runtime means the time the program takes to run. If you need three levels, look for a map or a precomputed index instead.

## Where row work goes

Code that runs once per row goes after the inner loop, inside the outer body. Starting a new line is one case. If you put that code inside the inner loop, every cell gets its own line.`,
    exercise: `Write code to print a 3 by 3 multiplication grid.

1. Use an outer loop for the rows, 1 to 3.
2. Use an inner loop for the columns, 1 to 3.
3. Print \`r*c\` followed by a space, then start a new line after each row.

\`\`\`
Expected output:
1 2 3
2 4 6
3 6 9
\`\`\`

Each row is printed by one pass of the outer loop.`,
    hints: [
      "Use two loops. The outer loop picks the row. The inner loop prints each cell in it.",
      "Print a cell with `fmt.Printf(\"%d \", r*c)` so the values stay on one line.",
      "Call `fmt.Println()` after the inner loop, once per row.",
    ],
    keyTakeaway:
      "The inner loop restarts on every outer pass, and `break` leaves only one level, so use a label when you need to leave both loops.",
    starterCode: `package main

import "fmt"

func main() {
	// TODO: nested loops. Row r, column c, print r*c separated by spaces,
	// then a newline at the end of each row.

	fmt.Println("TODO")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	for r := 1; r <= 3; r++ {
		for c := 1; c <= 3; c++ {
			fmt.Printf("%d ", r*c)
		}
		fmt.Println()
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints 3x3 multiplication grid",
        type: "stdout_contains",
        expected: "3 6 9",
      },
    ],
  },
  {
    id: "03-09",
    moduleId: "03-control-flow-statements",
    title: "Infinite Loops",
    slug: "infinite-loops",
    explanationMarkdown: `# Infinite Loops

An infinite loop has no condition. It runs until code inside it stops it. Use it when the loop must run until an event happens, not until a count ends. For example, a server accepts connections until the process stops.

\`\`\`go
for {
    job, ok := queue.Next()
    if !ok {
        break
    }
    process(job)
}
\`\`\`

## What for with no condition means

\`for { }\` is the same as \`for true { }\`. Nothing ends it on its own. Only \`break\`, \`return\`, \`goto\`, or a panic gets out. Go has no \`while true\`.

This is not a special case. The three-part loop lets you omit the condition. Omit all three parts and you get \`for {\`.

## Where the exit goes

Because there is no condition, the exit code is inside the body. Put it near the top when you can:

\`\`\`go
attempts := 0
for {
    attempts++
    if attempts == 3 {
        fmt.Println("Connected on attempt", attempts)
        break
    }
}
\`\`\`

The reader can see how the loop ends without scrolling. If the exit is under sixty lines of code, the loop does too much. Split it into smaller parts.

> **Gotcha:** an infinite loop with no reachable exit hangs the program. It also hangs any test that runs it. The compiler will not warn you. If a test times out, check the loop exits first.

## Where for { } is used

Server accept loops, worker pools, and \`select\` event loops use \`for {\`:

\`\`\`go
for {
    select {
    case <-ctx.Done():
        return
    case msg := <-ch:
        handle(msg)
    }
}
\`\`\`

Without the cancellation case, the loop keeps running after the caller has gone. Fix: add a case that returns when the context is done.

## When to use a condition instead

If the loop ends when a value changes, write that value in the condition: \`for attempts < 3\`. It is shorter. The exit is visible at the top. Use \`for {\` when the exit depends on something computed inside the body, such as a value received from a channel.`,
    exercise: `Write code to count connection attempts. Stop on the third attempt and print the result.

Inside \`main\`:

1. Start \`attempts\` at 0.
2. Open a \`for\` loop with no condition.
3. Increment \`attempts\`, then break when it reaches 3.
4. Print \`Connected on attempt 3\` before the break.

\`\`\`
Expected output:
Connected on attempt 3
\`\`\`

The loop must stop by itself. A run that never ends is the failure mode here.`,
    hints: [
      "Use `for {`. It opens a loop with no condition. You must leave it from inside the body.",
      "Increment `attempts` at the top of the body: `attempts++`. Then test it with `if attempts == 3 {`.",
      "When `attempts == 3`, print the message and call `break`: `fmt.Println(\"Connected on attempt\", attempts)`.",
    ],
    keyTakeaway:
      "`for { }` runs until something inside it breaks or returns, so every such loop needs a reachable exit.",
    starterCode: `package main

import "fmt"

func main() {
	attempts := 0

	// TODO: use an infinite for loop, count attempts, break at 3,
	// then print the connection message

	fmt.Println("Connected on attempt", attempts)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	attempts := 0
	for {
		attempts++
		if attempts == 3 {
			fmt.Println("Connected on attempt", attempts)
			break
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Breaks out on attempt 3",
        type: "stdout_exact",
        expected: "Connected on attempt 3",
      },
    ],
  },
  {
    id: "03-10",
    moduleId: "03-control-flow-statements",
    title: "Break",
    slug: "break",
    explanationMarkdown: `# Break

\`break\` stops a loop or a \`switch\` at once. Code then runs the next statement after the loop or switch. Use \`break\` when you have the answer and do not need to test the rest.

\`\`\`go
nums := []int{4, 9, 15, 22, 30}
for _, n := range nums {
    if n > 10 {
        fmt.Println("First > 10:", n)
        break
    }
}
\`\`\`

## How break works

\`break\` works inside \`for\`, \`switch\`, and \`select\`. It leaves the nearest one. So a \`break\` inside a \`switch\` inside a loop ends the switch, not the loop. If you need to end the loop, use a label or change the code structure.

\`break\` takes no argument. It needs no parentheses. It is a statement, so it goes on its own line. \`x := break\` is a syntax error.

## When to use break or return

Both stop the loop. \`return\` also leaves the function and gives back a value. \`break\` leaves only the loop. Code after the loop still runs.

If the loop is the last thing in the function, \`return\` is usually simpler. Use \`break\` when code after the loop must run, such as logging the result.

## Common mistake: value declared inside the loop

Variables declared in the \`for\` init disappear when the loop ends. The range variable too. If you need the value after the loop, declare it before:

\`\`\`go
var found int
for _, n := range nums {
    if n > 10 {
        found = n
        break
    }
}
fmt.Println(found)
\`\`\`

If you try to print \`n\` after the loop, the compiler gives an error. It stops you before the program runs.

> **Why it matters:** \`break\` skips work you do not need. On a large list, stopping at the first match can save millions of operations.

## Common mistake: no record of why the loop stopped

If a loop breaks because something went wrong, code after it must know that. Declare a bool flag or an error variable outside the loop. Set it before you break. Without a flag, the next line cannot tell why the loop stopped.`,
    exercise: `Write code to find the first value above 10. Print it, then stop the loop.

Inside \`main\`:

1. Walk \`nums\` with \`range\`.
2. Test each value against 10.
3. Print the first value above 10, then break out of the loop.

\`\`\`
Expected output:
First > 10: 15
\`\`\`

The values 22 and 30 must never be printed.`,
    hints: [
      "Use `range` to walk the numbers. Stop at the first one above 10.",
      "Put the print and the `break` inside `if n > 10 {`.",
      "Print before you break: `fmt.Println(\"First > 10:\", n)`.",
    ],
    keyTakeaway:
      "`break` leaves the nearest loop or switch, so declare values you need after the loop outside the loop.",
    starterCode: `package main

import "fmt"

func main() {
	nums := []int{4, 9, 15, 22, 30}

	for _, n := range nums {
		// TODO: print the first number greater than 10 and break
		fmt.Println(n)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	nums := []int{4, 9, 15, 22, 30}
	for _, n := range nums {
		if n > 10 {
			fmt.Println("First > 10:", n)
			break
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Stops at 15",
        type: "stdout_exact",
        expected: "First > 10: 15",
      },
    ],
  },
  {
    id: "03-11",
    moduleId: "03-control-flow-statements",
    title: "Continue",
    slug: "continue",
    explanationMarkdown: `# Continue

\`continue\` skips the rest of the current pass and starts the next pass. Use it to skip one item and keep the loop running.

\`\`\`go
for i := 1; i <= 6; i++ {
    if i%2 == 0 {
        continue
    }
    fmt.Print(i, " ")
}
\`\`\`

## How continue works

\`continue\` jumps to the post statement. Then Go checks the condition again. The loop keeps going. Only the rest of the current body is skipped. \`break\` is different. \`break\` leaves the loop.

Do not swap them. \`continue\` skips one item. \`break\` stops the loop. Swapping them by mistake gives wrong output.

A \`switch\` does not stop \`continue\`. So \`continue\` inside a \`switch\` inside a \`for\` starts the next loop pass. \`break\` in the same spot leaves the switch. Add a comment if you use both in one body.

## How to place the skip test

A guard at the top of the body is easier to read than a big \`if\` around everything else:

\`\`\`go
for _, user := range users {
    if user.Email == "" {
        continue
    }
    send(user)
}
\`\`\`

The main work stays at one indent level. The skip rule is visible before the work. This is the same idea as an early return, but for one pass. It works well with two or three skip rules in a row.

> **Why it matters:** a guard at the top says this item must be skipped in one line. If you wrap the body in a condition, the reader must remember that condition for every line below it.

## Common mistake: counter in the body

\`continue\` runs the post statement. So a three-part loop keeps counting correctly. If you increment the counter inside the body, \`continue\` skips the increment. The loop never ends. Keep the counter in the post statement.

## When the loop condition is enough

If the body holds only an \`if\`, you can often put the test in the loop condition. \`for i := 1; i <= 6; i += 2\` prints the odd numbers with no \`continue\`. Fewer branches is usually better.`,
    exercise: `Write code to print only the odd numbers from 1 to 6. Skip the even numbers.

Inside \`main\`:

1. Loop \`i\` from 1 to 6.
2. Skip the even values with \`continue\`.
3. Print each remaining value followed by a space, then end the line.

\`\`\`
Expected output:
1 3 5
\`\`\`

The trailing space after 5 is fine. The values must stay on one line.`,
    hints: [
      "Test for an even number: `if i%2 == 0 {`. An even number leaves no remainder when divided by 2.",
      "Skip it with `continue` before the print line.",
      "Print with `fmt.Print(i, \" \")` and add `fmt.Println()` after the loop.",
    ],
    keyTakeaway:
      "`continue` skips the rest of one pass and keeps the loop running, so use it to filter out items you do not need.",
    starterCode: `package main

import "fmt"

func main() {
	for i := 1; i <= 6; i++ {
		// TODO: skip even numbers with continue
		fmt.Print(i, " ")
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	for i := 1; i <= 6; i++ {
		if i%2 == 0 {
			continue
		}
		fmt.Print(i, " ")
	}
	fmt.Println()
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints only odd numbers 1 3 5",
        type: "stdout_contains",
        expected: "1 3 5",
      },
    ],
  },
  {
    id: "03-12",
    moduleId: "03-control-flow-statements",
    title: "Goto",
    slug: "goto",
    explanationMarkdown: `# Goto

\`goto\` jumps to a named line in the same function. Use it rarely. A loop is almost always clearer. Use \`goto\` only when it removes repeated code that a loop cannot remove.

\`\`\`go
step := 1
retry:
fmt.Println("Step:", step)
if step < 2 {
    step++
    goto retry
}
fmt.Println("Done")
\`\`\`

## What a label is

A label is a name and a colon. \`retry:\` marks a line. \`goto retry\` jumps to that line. You can jump backwards or forwards. Both lines must be in the same function. Labels sit at column zero. \`gofmt\` does not indent them, and you should not indent them.

The jump happens after the increment. So this prints 1, jumps back, prints 2, then prints Done. A label is not a loop. It is a named position in the function.

## What the compiler blocks

In C, a goto can jump over a declaration and leave a variable uninitialized. Go makes that a compile error:

\`\`\`go
goto skip
x := 10
skip:
fmt.Println(x) // compile error: jump over declaration
\`\`\`

You also cannot jump into another function. You cannot jump into a block from outside it. Go keeps the useful part of \`goto\` and blocks the parts that cause undefined behaviour. Undefined behaviour means the program can do anything, with no clear result.

An unused label is a compile error too. You cannot leave one in the code for later.

> **Rule of thumb:** if you can use a loop, use the loop. \`for\` gives you a condition and a clear scope. A scope is the part of the code where a value exists.

## When to use a loop instead

The retry above is clearer as a \`for\`:

\`\`\`go
for step := 1; step <= 2; step++ {
    fmt.Println("Step:", step)
}
fmt.Println("Done")
\`\`\`

The output is the same. There is no label and nothing to jump over. Use \`goto\` when it replaces repeated cleanup at the end of a long function. Even then, check if \`defer\` does the job better. Usually it does.

## When goto is still used

Generated code and hand-written state machines sometimes use \`goto\` to move between named states. A state machine is code that moves between a set of named states. This code is rare in normal application work. If you are not writing that kind of code, use a loop.`,
    exercise: `Write code to print two steps, then print Done. Use a label and \`goto\` to repeat the step line once.

Inside \`main\`:

1. Start \`step\` at 1.
2. Put a \`retry:\` label above the print line.
3. Print the step, increment it, and jump back while \`step < 2\`.
4. Print \`Done\` after the loop.

\`\`\`
Expected output:
Step: 1
Step: 2
Done
\`\`\`

The second pass is what the jump adds. Without it you see only \`Step: 1\`.`,
    hints: [
      "Put a label on its own line above the print: `retry:`.",
      "Jump back with `goto retry` inside the `if`.",
      "Increment `step` before the jump, and jump only while `step < 2`: `step++`.",
    ],
    keyTakeaway:
      "`goto` can jump backwards to a label but never over a declaration or into a block, and a loop is almost always clearer.",
    starterCode: `package main

import "fmt"

func main() {
	step := 1

	// TODO: add a label and use goto to print each step until step reaches 2

	fmt.Println("Step:", step)
	fmt.Println("Done")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	step := 1
retry:
	fmt.Println("Step:", step)
	if step < 2 {
		step++
		goto retry
	}
	fmt.Println("Done")
}
`,
    tests: [
      {
        id: "t1",
        description: "Loops once via goto and finishes",
        type: "stdout_contains",
        expected: "Step: 2",
      },
    ],
  },
  {
    id: "03-13",
    moduleId: "03-control-flow-statements",
    title: "Defer",
    slug: "defer",
    explanationMarkdown: `# Defer

\`defer\` schedules a call to run when the function returns. Put \`defer\` right after you open a resource. Then every return path runs the cleanup call, even when the function panics. A resource is something the program must close, such as a file.

\`\`\`go
f, err := os.Open("data.txt")
if err != nil {
    return err
}
defer f.Close()

// work with f, any number of returns
\`\`\`

## When a deferred call runs

\`defer\` schedules a call. It does not run at the end of the block. It does not run where you write it. It runs when the function returns. It runs after the return value is set and before the caller continues.

This matters in loops and in \`if\` blocks. A \`defer\` inside an \`if\` is tied to the function, not to the branch.

Use this order: open the resource, check the error, defer the close, then use the value. If you write \`defer\` before the error check, you can defer a nil value. A nil panic then stops the program. Check the error first, then schedule the defer.

## How arguments work with defer

\`\`\`go
n := 1
defer fmt.Println(n) // n is 1 here
n = 2
\`\`\`

This prints 1, not 2. Go reads the arguments at once. Only the call is delayed. That is usually what you want. The values show the state when you wrote the \`defer\`.

If you need the value at return time, defer a closure. A closure is a function written in place that reads variables from the code around it. Use a closure on purpose. It costs more than a plain deferred call.

## What order deferred calls run in

Defers run in reverse order. The last one scheduled runs first, so they unwind like a stack:

\`\`\`go
defer fmt.Println("close resource")
defer fmt.Println("flush buffer")
\`\`\`

This prints \`flush buffer\`, then \`close resource\`. Each cleanup runs in the opposite order of setup. That is what you want when one resource depends on another.

> **Why it matters:** cleanup written next to the open is hard to forget. Every early return, every panic, and every branch runs the same cleanup. You write the cleanup once.

## Common mistake: defer inside a loop

A \`defer\` inside a loop does not run per pass. A pass is one run of the loop body. Deferred calls build up until the function returns. Each one holds a file handle or a lock. If you see \`defer\` inside a loop body, move the body into its own function. Or close the resource at the end of the pass.

The compiler will not warn you. A long-running loop with a defer inside eventually runs out of handles, and the error points at the open call, not the defer.`,
    exercise: `Write code that opens a resource, prints the work, then cleans up in reverse order with \`defer\`.

Inside \`main\`:

1. Keep the two setup prints as they are.
2. Schedule \`close resource\` with \`defer\`.
3. Schedule \`flush buffer\` with \`defer\`, after the close.
4. Print \`process work\` between setup and return.

\`\`\`
Expected output:
open resource
process work
flush buffer
close resource
\`\`\`

The two deferred lines come out in reverse order. That is the point of the exercise.`,
    hints: [
      "Use `defer`. It delays the call until the function returns, not until the end of the block.",
      "Deferred calls run in reverse order. The last one scheduled runs first.",
      "Schedule `close resource` first and `flush buffer` second: `defer fmt.Println(\"close resource\")`.",
    ],
    keyTakeaway:
      "`defer` runs on every return path, last in first out, so put cleanup right after you open the resource.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("open resource")
	fmt.Println("process work")
	fmt.Println("close resource")
	fmt.Println("flush buffer")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("open resource")
	defer fmt.Println("close resource")
	defer fmt.Println("flush buffer")

	fmt.Println("process work")
}
`,
    tests: [
      {
        id: "t1",
        description: "Runs deferred calls in LIFO order",
        type: "stdout_contains",
        expected: "flush buffer\nclose resource",
      },
    ],
  },
];
