import type { Lesson } from "@/types/curriculum";

export const MODULE_03_LESSONS: Lesson[] = [
  {
    id: "03-01",
    moduleId: "03-control-flow-statements",
    title: "If Statements",
    slug: "if",
    explanationMarkdown: `# If Statements

A program that runs every line in order cannot make a decision. Real code has to choose: is the cart empty, did the request fail, is the account locked. \`if\` is how Go asks a question and runs a block only when the answer is yes.

\`\`\`go
if temperature > 30 {
    fmt.Println("hot")
}
\`\`\`

## The condition must already be a bool

Go has no truthiness. \`if 1\` and \`if name\` do not compile. You write the comparison yourself: \`if count > 0\`, \`if ready\`, \`if err != nil\`.

This is a feature, not a restriction. In C or JavaScript you have to remember which values count as false: zero, empty string, null, undefined, NaN. Go removes that list from your head. The condition in the source is exactly the condition the machine checks.

Parentheses around the condition are allowed but not needed. \`gofmt\` removes them. Braces are required, even for one line. \`if x > 0 return\` is a syntax error.

## The init statement keeps a value close

You can run one short statement before the condition, separated by a semicolon:

\`\`\`go
if n := len(items); n > 0 {
    fmt.Println("Count:", n)
}
\`\`\`

\`n\` exists only inside this \`if\` and its \`else\` branches. After the block it is gone. That is useful because the value you just computed usually only matters to this one check. Scoping it stops it leaking down the function, where a later line can read a stale copy by accident.

The same shape handles errors:

\`\`\`go
if err := save(user); err != nil {
    return err
}
\`\`\`

> **Why it matters:** a leaked \`err\` from an earlier call is one of the most common Go bugs. The init statement makes the variable die at the end of the branch, so nobody can reuse the wrong one.

## The else line is part of the syntax

\`else\` must sit on the same line as the closing brace: \`} else {\`. Go inserts a semicolon at the end of a line that ends in \`}\`, so a newline before \`else\` produces a syntax error. This trips up almost everyone coming from another language once, and then never again.

## Write the question you can answer

Keep conditions small and positive. \`if !disabled && !expired\` takes a second read. \`if active && valid\` reads in one pass. If a condition needs three \`&&\` terms, name it in a bool first.

The next lesson adds \`else\` and \`else if\` for the cases where one answer is not enough.`,
    exercise: `The admin panel prints how many languages are in a collection, but only when the collection is worth showing. An empty or nearly empty list should stay quiet.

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
      "`if` can run one statement before the condition, separated by a semicolon.",
      "Declare the value there: `if count := len(items); count > 2 {`.",
      "Print with `fmt.Printf(\"Collection has %d items\\n\", count)`.",
    ],
    keyTakeaway:
      "An `if` init statement scopes a value to the branch that uses it, so temporary `err` and `count` values cannot leak into the rest of the function.",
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

One \`if\` answers one question. Real rules tend to have three or four answers. A status code can be fine, the client's fault, or the server's fault. You test the conditions in order and run the first one that matches.

\`\`\`go
if code >= 500 {
    tier = "server"
} else if code >= 400 {
    tier = "client"
} else {
    tier = "ok"
}
\`\`\`

## Only the first match runs

Branches are checked top to bottom. Once one runs, the rest of the chain is skipped, even if a later condition is also true. That makes order part of the logic, not formatting.

Here is the same idea written in the wrong order:

\`\`\`go
if code >= 400 {
    return "Client Error"
} else if code >= 500 {
    return "Server Error"
}
\`\`\`

Every 5xx code is also at or above 400, so the server branch never runs. The compiler accepts it. Only a test with a 503 catches it. Put the narrow condition first and the broad one after it.

## Early return removes the else

When a branch returns, you do not need \`else\` at all:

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

Each check is flat. The last line is the default. A branch that returns cannot fall through, so \`else\` adds a keyword and an indent level for nothing. This is the shape Go readers expect: the common path at the top, the failures handled and gone.

> **Why it matters:** deep nesting pushes the real work to the right side of the screen. A reader has to hold every outer condition in their head while reading the inner one. Early returns let each condition be true once and then leave.

## What the else actually covers

\`else\` catches every value you did not name. That includes zero, negative numbers, and codes above 599. If those should be an error rather than a normal outcome, say so with a comment or a real check. A silent catch-all hides bad input for months.

The other trap is a missing final \`return\`. If the function returns a string, every path must return one. The compiler checks this for you, which is a good reason to keep the default case at the bottom as a plain \`return\`.

## Keep one condition per branch

A branch that tests two unrelated facts is hard to name. Split it, or move the second fact into a nested check with its own comment. The branch that runs should be obvious from its condition alone.`,
    exercise: `A gateway log prints a label for each HTTP status code. Write the classifier that turns the code into a label.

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
      "`else if` is checked only when every branch above it was false.",
      "Put `else` on the closing brace line: `} else if code >= 400 && code < 500 {`.",
      "Return `\"Other\"` in the final `else`, so codes outside both ranges still get a value.",
    ],
    keyTakeaway:
      "A branch chain runs the first true case and skips the rest, so put narrow checks above broad ones and let early returns replace `else`.",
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

Access often depends on more than one fact. The account must be active, and the role must be admin. You can put one \`if\` inside another and it works. The real question is whether it still reads well when the function grows.

\`\`\`go
if active {
    if role == "admin" {
        return "full-access"
    }
    return "read-only"
}
return "denied"
\`\`\`

## The inner check only runs when the outer passes

When \`active\` is false, the inner block is never reached. Not evaluated and skipped: never reached at all. That means the inner test can safely assume the outer fact is true. It does not need to repeat \`active &&\` in its condition.

This is the useful part of nesting. It encodes a dependency: this question only makes sense after that one. Keep the dependency visible by keeping the levels few.

## Every level adds a condition to hold

A reader at the inner line has to remember the conditions from every line above it. Two levels is fine. Four levels and the actual work is pressed against the right margin while the conditions are scattered up and to the left. People scroll up to reconstruct what must be true, and that is where mistakes come from.

Count the indent levels before you add another one. If the answer is three or more, the function is asking for a rewrite.

## Flatten with guard clauses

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

All three outcomes are unchanged. Each condition is tested once, at the top. The reader never carries state between lines, and the success case is the last line instead of the deepest one.

The inverted conditions take a moment to get used to. \`if !active\` reads as "if the account is not active, get out". Once you are used to it, a stack of guards is faster to scan than a tree of nests.

> **Why it matters:** a guard clause is a fact you can forget immediately. A nest is a fact you have to remember until the block closes. Fewer things to remember means fewer bugs.

## When nesting is honest

Sometimes the second check really does belong inside the first, and splitting it would duplicate work or hide the relationship. Checking that a slice is non-empty before reading its first element is a fair example. Even then, consider an early return for the empty case. It usually reads better and costs nothing.

The rule is not "never nest". It is "nest once, and know why".`,
    exercise: `An internal tool decides what a signed-in user can do. Active accounts get access, inactive accounts get nothing, and only admins get write access.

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
      "Test `active` first; an inactive account is denied whatever the role.",
      "Inside that branch, compare `role == \"admin\"`.",
      "Return `\"denied\"` after the outer block, so inactive accounts fall through to it.",
    ],
    keyTakeaway:
      "Nesting works, but one guard clause per condition keeps every check at the same level and removes the outer state a reader would have to remember.",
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

Comparing one variable against a list of fixed values with \`else if\` is noisy. Every line repeats the variable name. \`switch\` says "pick one of these" in one place, and Go's version is safer than the C one you may remember.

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

## Cases end on their own

In C you write \`break\` after every case, or execution falls into the next one. Go reverses that rule: each case ends automatically. You never write \`break\` at the end of a Go case, and the accidental fallthrough bug cannot happen.

\`fallthrough\` still exists as a keyword. It is rare, it must be the last statement in a case, and it is unconditional: it runs the next case body without testing that case's value. If you see it in a review, ask what it is for. Most of the time the answer is "nothing good".

## One case can hold several values

\`case "sat", "sun":\` matches either value and runs the body once. This is the clean way to group values that share behaviour. It beats a chain of \`||\` comparisons because each value stays a separate literal, so a missing quote is a compile error instead of a logic bug.

The compiler also rejects duplicate cases. Copy-paste mistakes that would be invisible in an if chain are caught before the program runs.

## Default handles the rest

\`default\` runs when no case matches. It is optional. Without it, a non-matching value does nothing at all, and nothing tells you. If the value comes from a request, a file, or a user, add a default that logs or returns an error. Silent no-ops are the hardest bugs to find because the program looks fine.

> **Gotcha:** \`break\` inside a \`switch\` that sits inside a \`for\` breaks the switch, not the loop. The loop keeps going. Use a label on the loop, or move the switch into its own function and \`return\`.

## Switch on the value you actually have

The cases must match the type of the switched value. \`switch code {\` with an \`int\` and \`case "200":\` is a compile error, which is good. Convert first, then switch, and the compiler will keep the cases honest.`,
    exercise: `A scheduling tool needs to label each day for a weekly report. Weekends get different handling from workdays.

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
      "`switch day {` compares `day` against each case value.",
      "Group values with a comma: `case \"sat\", \"sun\":`.",
      "Return `\"weekend\"` there, and `\"weekday\"` from `default`.",
    ],
    keyTakeaway:
      "Go switch cases stop on their own, so you never add `break`, and one case can list several comma-separated values.",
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

Not every decision is about one value. A request count becomes a tier, a score becomes a grade, an age becomes a bracket. Those are range checks. Writing them as \`else if\` works until there are four, and then the column of repeated \`else\` starts to hide the actual conditions.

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

## It is switch true

\`switch {\` is shorthand for \`switch true {\`. Each case is a full boolean expression. The first true one runs and the rest are skipped. \`default\` catches the case where nothing was true.

Compared with an if chain, you drop the repeated \`else\` and the conditions line up in one column. That column is the whole reason to use this form. A reader can scan the thresholds without hunting for the keyword between them.

## Order decides what is reachable

Because the first true case wins, a broad case above a narrow one makes the narrow one dead:

\`\`\`go
case requests >= 1000:   // catches everything at or above 1000
    return "Pro"
case requests >= 10000:  // never runs
    return "Enterprise"
\`\`\`

There is no compiler error. The small and mid customers get the right answer, and only the biggest account is wrong. That is the kind of bug that survives a demo and fails in production.

Sort range cases from the highest threshold down, or write the most specific condition first. Then read the list again and check that no later case is already covered by an earlier one.

> **Why it matters:** in an expression switch, order is the logic. Reordering the cases changes behaviour, so treat the case order as part of the rule, not as style.

## Cases can be unrelated

Nothing forces the cases to test the same variable:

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

A comma here means OR: the case runs if any expression is true. That makes an expression switch a compact permission table. It stays readable as long as each case is short. Long boolean expressions belong in a named bool before the switch.

## When an if chain is still right

If there are only two branches, an \`if\` is shorter and clearer. Reach for the expression switch at three or more branches, or when the cases form a list a reader should compare in one glance.`,
    exercise: `A billing dashboard groups customers by monthly request count. Build the tier label.

Implement \`tier\` with a conditionless \`switch\`:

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
      "`switch {` with nothing after it switches on `true`.",
      "Write each case as a comparison: `case requests >= 1000:`.",
      "Put `case requests >= 10000:` above `case requests >= 1000:`.",
    ],
    keyTakeaway:
      "A switch with no expression is an if chain with better alignment, and the first true case wins, so order cases from specific to general.",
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

A JSON body, a logger argument, an error value. All three arrive typed as \`any\`, which tells you nothing about what is inside. Before you can format or use the value, you need to know its real type. A type switch asks that question safely, with no panic if you guess wrong.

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

## .(type) only works inside a switch

The syntax \`x.(type)\` is legal only in a type switch. Anywhere else the compiler rejects it. That is deliberate. Outside a switch you use a type assertion, which has its own two-value form.

The thing being switched on must be an interface value. \`any\` is an alias for \`interface{}\`, so a variable declared as \`any\` carries a dynamic type at runtime. The switch reads that dynamic type, not the static one.

## Each case binds a typed variable

\`switch v := x.(type)\` declares a new \`v\` per case, with that case's type. In \`case int\`, \`v\` is an \`int\`, so arithmetic and \`%d\` work. In \`case string\`, \`v\` is a \`string\`, so \`%q\` works.

This is not a conversion. It is a checked unpack: the runtime confirms the type before the body runs, and the compiler treats \`v\` as that type inside the body. That is why the format verb can change from case to case without a cast.

If a case lists several types, \`case int, int64:\`, the variable keeps the interface type. You get \`any\`, not \`int\`, and using it as a number fails to compile. Split the cases when you need the concrete value.

> **Gotcha:** a multi-type case quietly gives you back an \`any\`. The code compiles up to the point where you do math on it, and then the error message points at the wrong line.

## The two-value assertion is the single-check cousin

For one type and no branches, a type assertion is shorter:

\`\`\`go
s, ok := value.(string)
if !ok {
    return "not a string"
}
\`\`\`

The two-value form never panics. The one-value form, \`value.(string)\`, panics when the type is wrong. Use the one-value form only when a wrong type means the program is broken and should stop loudly.

## Put the most likely case first

Cases are checked in order, so the common type should be at the top. The order does not change correctness, but it changes how quickly the common path runs and how quickly a reader finds it.`,
    exercise: `A debug logger accepts values of any type and prints a short tag for each one. Build the formatter.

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
      "`switch val := v.(type)` gives `val` the concrete type inside each case.",
      "Format inside the case with `fmt.Sprintf`, using `%d` for int and `%q` for a quoted string.",
      "Return `fmt.Sprintf(\"string(%q)\", val)` in the string case.",
    ],
    keyTakeaway:
      "A type switch binds a differently typed variable in each case, and `.(type)` is legal nowhere else.",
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

Other languages give you \`for\`, \`while\`, \`do while\`, and \`foreach\`. Go gives you \`for\`. One keyword, four shapes, and no decision about which word to type. The three-part form is the one you will write most, so learn it first and the rest follow.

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

## The three parts have fixed jobs

Init runs once before the first pass. The condition is checked before every pass, including the first. The post statement runs after the body, before the next condition check. Any of the three can be left out, but the two semicolons stay: \`for ; i < n; i++\`.

The condition must be a bool, same rule as \`if\`. No parentheses needed. The loop stops the moment the condition is false, so a condition that never changes gives you an infinite loop.

## Off by one is the classic bug

\`i < 5\` gives 1, 2, 3, 4. \`i <= 5\` gives 1, 2, 3, 4, 5. Both compile. Both look reasonable. One is wrong for your sum, and the difference is a single character that is easy to miss in review.

Decide the boundary before you write the loop, then test it with the smallest input that still proves the rule. For a sum from 1 to 5, the answer 15 tells you whether you stopped at 4 or at 5.

## Range is the loop for collections

\`for i, v := range items\` gives the index and a copy of the value. Use \`_\` for the part you do not need: \`for _, v := range items\`. If you only want the index, write \`for i := range items\`.

Range over a map has no defined order. If the output has to be stable, sort the keys first. Range over a string gives byte offsets, not rune counts, which matters once non-ASCII text shows up.

> **Why it matters:** the three-part loop is the only place where \`i++\` feels natural in Go. Keep the counter in the post statement and the loop stays easy to read and easy to stop.

## A condition-only loop is still a for loop

\`for n < 100 { n *= 2 }\` is the \`while\` you were looking for. There is no separate keyword. Change the condition and you change the loop, which is one less concept to remember.`,
    exercise: `A report needs the total of the numbers from 1 through 5. Use a three-part loop, not a formula, so the counting logic is visible.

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
      "Start `sum` at 0 and add each number as the loop produces it.",
      "`for i := 1; i <= 5; i++ {` visits 1 through 5.",
      "Add with `sum += i`, then print `fmt.Println(\"Sum 1..5:\", sum)`.",
    ],
    keyTakeaway:
      "Go has one loop keyword. The three-part form is `for init; condition; post`, and the condition is checked before every pass.",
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

A table has rows and columns. A calendar has weeks and days. A board game has coordinates. Any of them needs a loop inside a loop: the outer one picks a row, the inner one walks across it.

\`\`\`go
for r := 1; r <= 3; r++ {
    for c := 1; c <= 3; c++ {
        fmt.Print(r*c, " ")
    }
    fmt.Println()
}
\`\`\`

## The inner loop restarts every time

This is the mental model that makes nested loops easy. The outer loop runs three times. On each pass, the inner loop starts from its init value and runs to completion. The body runs nine times, not six.

If the inner loop uses a value from the outer loop, each row differs. If it does not, every row prints the same thing, which is usually a bug. The multiplication table works because \`r\` changes between rows.

## Break leaves one level only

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

The label sits directly above the \`for\` it names, at column zero. \`continue outer\` also works and jumps to the next outer pass. A label that is never referenced is a compile error, so you cannot leave one behind by accident.

> **Gotcha:** a bare \`break\` in a nested loop looks like it stops everything. It only stops the inner loop, and the outer one keeps going. This is the most common nested-loop bug.

## Cost multiplies

Two loops of 1000 is a million iterations. Three loops of 1000 is a billion. The code looks the same size on screen, so the runtime cost is easy to miss. If you need three levels, look for a map or a precomputed index instead.

## Keep the row work after the inner loop

Anything that should happen once per row goes after the inner loop, inside the outer body. Starting a new line is the classic example. Put it inside the inner loop by mistake and every cell lands on its own line.`,
    exercise: `Print a 3 by 3 multiplication grid for a times-table handout.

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
      "The outer loop picks the row, and the inner loop prints each cell in it.",
      "Print a cell with `fmt.Printf(\"%d \", r*c)` so the values stay on one line.",
      "Call `fmt.Println()` after the inner loop, once per row.",
    ],
    keyTakeaway:
      "The inner loop restarts on every outer pass, and `break` only leaves one level, so use a label when you need to leave both.",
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

A server accepts connections until the process is stopped. A worker polls a queue forever. A game loop runs until the window closes. These loops have no natural end, so Go lets you write one with no condition at all.

\`\`\`go
for {
    job, ok := queue.Next()
    if !ok {
        break
    }
    process(job)
}
\`\`\`

## for with no condition means forever

\`for { }\` is the same as \`for true { }\`. Nothing ends it on its own. Only \`break\`, \`return\`, \`goto\`, or a panic gets out. There is no \`while true\` in Go, and \`for {\` is shorter anyway.

This is not a special case in the grammar. The three-part loop already allows you to omit the condition, and omitting all three parts leaves \`for {\`. One form, one rule.

## Every path out should be visible

Because the condition is gone, the exit lives in the body. Put it near the top when you can:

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

The reader can see how the loop ends without scrolling. If the exit is buried under sixty lines, the loop is doing too much and should be split.

> **Gotcha:** an infinite loop with no reachable exit hangs the program and any test that runs it. The compiler will not warn you. If a test times out, check the loop exits first.

## The shape shows up in real Go

Server accept loops, worker pools, and \`select\` event loops all use \`for {\`. This is the shape you will meet in production code:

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

Without the cancellation case, the loop keeps running after the caller has gone away. That leak is the classic bug in event loops, and it is easy to spot once you know the shape.

## Prefer a condition when you have one

If the loop ends when a value changes, write that value into the condition: \`for attempts < 3\`. It is shorter and the exit is visible at the top. Use \`for {\` when the exit depends on something computed inside the body, such as a value received from a channel.`,
    exercise: `A client retries a connection until it succeeds on the third attempt, then reports the result.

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
      "`for {` opens a loop with no condition; you must leave it from inside.",
      "Increment `attempts` at the top of the body, then test it with `if`.",
      "When `attempts == 3`, print the message and call `break`.",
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

You scan a list for the first match. Once you find it, the remaining items cannot change the answer, so walking them is wasted work. \`break\` stops the loop at that point and moves on to the next statement after it.

\`\`\`go
nums := []int{4, 9, 15, 22, 30}
for _, n := range nums {
    if n > 10 {
        fmt.Println("First > 10:", n)
        break
    }
}
\`\`\`

## Break exits one statement

\`break\` works inside \`for\`, \`switch\`, and \`select\`. It leaves the nearest enclosing one. That is why a \`break\` inside a \`switch\` inside a loop ends the switch, not the loop. If you wanted the loop, use a label or restructure the code.

The keyword takes no argument and needs no parentheses. It is a statement, so it goes on its own line. \`x := break\` is a syntax error.

## break or return?

Both stop the loop. \`return\` also leaves the function and hands back a value. \`break\` only leaves the loop, so the code after the loop still runs.

If the loop is the last thing in the function, \`return\` is usually simpler: one step instead of two. Use \`break\` when there is work left afterwards, such as logging the result or writing the value you found.

## The found value must live outside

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

Trying to print \`n\` after the loop is a compile error, which is the good version of this bug. The compiler stops you before the program runs.

> **Why it matters:** \`break\` skips work you do not need. On a large list, stopping at the first match can be millions of operations cheaper. It also states the intent: the first match is the answer.

## Break is not an error handler

If a loop breaks because something went wrong, the code after it has to know that. A bool flag or an error variable declared outside the loop keeps that information visible. A bare break with no flag leaves the next line guessing why the loop stopped.`,
    exercise: `A monitoring job needs the first value above a threshold, then it can stop reading.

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
      "Walk the numbers with `range` and stop at the first one above 10.",
      "`if n > 10 { ... }` holds both the print and the `break`.",
      "Print before breaking: `fmt.Println(\"First > 10:\", n)`.",
    ],
    keyTakeaway:
      "`break` leaves the nearest loop or switch, so put the exit check where it reads clearly and declare anything you need afterwards outside the loop.",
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

Not every item needs the same work. A log line without a level can be skipped. A user without an email can be skipped. You want to ignore that one item and keep the loop running. \`continue\` does exactly that.

\`\`\`go
for i := 1; i <= 6; i++ {
    if i%2 == 0 {
        continue
    }
    fmt.Print(i, " ")
}
\`\`\`

## It ends the pass, not the loop

\`continue\` jumps to the post statement, then the condition is checked again. The loop keeps going. Only the rest of the current body is skipped. Compare with \`break\`, which leaves the loop entirely.

That difference is the whole feature. One keyword skips an item, the other stops the list. Swapping them by accident produces output that looks plausible for small data and wrong for real data.

A \`switch\` does not consume \`continue\`. So \`continue\` inside a \`switch\` inside a \`for\` moves to the next loop pass, while \`break\` in the same spot leaves the switch. Those two keywords doing different things in the same body is a reliable way to confuse a reviewer. Add a comment if you must mix them.

## Put the skip first

A guard at the top of the body is easier to read than a big \`if\` around everything else:

\`\`\`go
for _, user := range users {
    if user.Email == "" {
        continue
    }
    send(user)
}
\`\`\`

The main work stays at one indent level. The filter rule is visible before the work. This is the same idea as an early return, applied once per iteration, and it composes well when there are two or three skip rules in a row.

> **Why it matters:** a guard clause at the top says "this item is not our problem" in one line. Wrapping the body in a condition makes the reader hold that condition for every line below it.

## Keep the counter in the post statement

\`continue\` runs the post statement, so a three-part loop keeps counting correctly. If the counter is incremented inside the body instead, \`continue\` skips the increment and the loop never ends. That is a hang, not a wrong number, so it is loud if you test it. Keep the counter where it belongs and the problem cannot happen.

## Sometimes the condition is enough

If the only thing in the body is an \`if\`, the condition can often go into the loop header. \`for i := 1; i <= 6; i += 2\` prints the odds with no \`continue\` at all. Fewer branches is usually better.`,
    exercise: `A report prints only odd numbers from 1 to 6. Even numbers are skipped, not turned into zero.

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
      "An even number leaves no remainder when divided by 2: `i%2 == 0`.",
      "Skip it with `continue` before the print line.",
      "Print with `fmt.Print(i, \" \")` and add `fmt.Println()` after the loop.",
    ],
    keyTakeaway:
      "`continue` skips the rest of one pass and keeps the loop alive, which makes it the right tool for filtering items out of a loop body.",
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

Go kept \`goto\`, which surprises people coming from languages that removed it. It is not for daily control flow. It survives for the narrow case where a jump says something a loop cannot, and where the alternative is duplicated code.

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

## A label is a name and a colon

\`retry:\` marks a line. \`goto retry\` jumps to it, backwards or forwards, as long as both are in the same function. Labels sit at column zero; \`gofmt\` does not indent them, and neither should you.

The jump happens after the increment, so this prints 1, jumps back, prints 2, then falls through to Done. The label is not a loop and has no special scoping. It is a named position in the function.

## The compiler blocks the dangerous jumps

In C, a goto can jump over a declaration and leave a variable uninitialized. Go makes that a compile error:

\`\`\`go
goto skip
x := 10
skip:
fmt.Println(x) // compile error: jump over declaration
\`\`\`

You also cannot jump into another function, or into a block from outside it. Go keeps enough of goto to be useful and removes the parts that produce undefined behaviour.

Unused labels are a compile error too. You cannot park one for later.

> **Rule of thumb:** if you can name the loop, use the loop. \`for\` gives you a condition, a scope, and a shape a reader already knows.

## Prefer the loop

The retry above is clearer as a \`for\`:

\`\`\`go
for step := 1; step <= 2; step++ {
    fmt.Println("Step:", step)
}
fmt.Println("Done")
\`\`\`

Same output, no label, nothing to jump over. Use \`goto\` when it replaces repeated cleanup at the end of a long function, and even then check whether \`defer\` does the job better. In most reviews, the answer is yes.

## Where it still earns a place

Generated code and hand-written state machines sometimes use \`goto\` to move between named states without a dispatch table. That code is rare in application work. If you are writing it, you probably know why. If you are not, reach for a loop.`,
    exercise: `A state machine demo runs two steps and then finishes. Use a label and \`goto\` to repeat the step line once.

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
      "A label is a name plus a colon on its own line, directly above the target.",
      "Jump back with `goto retry` inside the `if`.",
      "Increment `step` before the jump, and only jump while `step < 2`.",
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

You open a file, then an error halfway down the function makes you return early. The \`Close\` call is at the bottom, and it never runs. \`defer\` moves the cleanup next to the open, so every return path runs it, including a panic.

\`\`\`go
f, err := os.Open("data.txt")
if err != nil {
    return err
}
defer f.Close()

// work with f, any number of returns
\`\`\`

## It runs when the function returns

\`defer\` schedules a call. It does not run at the end of the block, and it does not run where it is written. It runs when the surrounding function returns, after the return value is set and before the caller continues.

That distinction matters inside loops and inside \`if\` blocks. A defer written inside an \`if\` is still tied to the function, not the branch.

The usual shape is: acquire, check the error, defer the release, then use the value. Doing the defer before the error check is a nil panic waiting to happen. Check first, then schedule.

## Arguments are fixed at the defer line

\`\`\`go
n := 1
defer fmt.Println(n) // n is 1 here
n = 2
\`\`\`

This prints 1, not 2. The arguments are evaluated immediately. Only the call is delayed. That is usually what you want, because the values you passed described the state at scheduling time.

If you need the value at return time, defer a closure that reads the variable. That is a different tool with a different cost, so use it on purpose.

## Last in, first out

Defers run in reverse order. The last one scheduled runs first, so they unwind like a stack:

\`\`\`go
defer fmt.Println("close resource")
defer fmt.Println("flush buffer")
\`\`\`

This prints \`flush buffer\`, then \`close resource\`. Each cleanup runs in the opposite order of setup, which is exactly what you want when one resource depends on another.

> **Why it matters:** cleanup written next to the open is hard to forget. Every early return, every panic, every branch gets the same treatment without a single duplicated line.

## The loop trap

A \`defer\` inside a loop does not run per iteration. It piles up until the function returns, holding every file handle or lock along the way. If you see \`defer\` inside a loop body, either move the body into its own function or close the resource explicitly at the end of the iteration.

The compiler will not warn you. A long-running loop with a defer inside eventually runs out of handles, and the error points at the open call, not the defer.`,
    exercise: `A small pipeline logs when it opens, does its work, then cleans up in reverse order.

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
      "`defer` delays the call until the function returns, not until the end of the block.",
      "Defers run in reverse order, so the last one scheduled runs first.",
      "Schedule `close resource` first and `flush buffer` second.",
    ],
    keyTakeaway:
      "`defer` runs on every return path and unwinds last in, first out, which is why cleanup belongs right after the resource is opened.",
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
