import type { Lesson } from "@/types/curriculum";

export const MODULE_02_LESSONS: Lesson[] = [
  {
    id: "02-01",
    moduleId: "02-operators",
    title: "Arithmetic Operators",
    slug: "arithmetic-operators",
    explanationMarkdown: `# Arithmetic Operators

Almost every program does some math. Counting retries, averaging a latency, working out a percentage, splitting a bill. Go keeps arithmetic simple, but it is strict about types, and that strictness catches people on their first day.

Go has five arithmetic operators for numbers, plus \`+\` for joining strings:

| Operator | Name | Example | Result |
| :--- | :--- | :--- | :--- |
| \`+\` | Addition | \`10 + 3\` | \`13\` |
| \`-\` | Subtraction | \`10 - 3\` | \`7\` |
| \`*\` | Multiplication | \`10 * 3\` | \`30\` |
| \`/\` | Division | \`10 / 3\` | \`3\` |
| \`%\` | Remainder (modulo) | \`10 % 3\` | \`1\` |

\`\`\`go
a, b := 17, 5

fmt.Println(a + b) // 22
fmt.Println(a - b) // 12
fmt.Println(a * b) // 85
fmt.Println(a / b) // 3
fmt.Println(a % b) // 2
\`\`\`

## Division depends on the type

If both sides are integers, Go does integer division. It throws away everything after the decimal point. It does not round, and it does not quietly turn into 3.4.

\`\`\`go
fmt.Println(17 / 5)     // 3
fmt.Println(17.0 / 5.0) // 3.4
\`\`\`

The result type follows the operands. So when you need the fractional part, convert first:

\`\`\`go
a, b := 17, 5
fmt.Printf("%.2f\\n", float64(a)/float64(b)) // 3.40
\`\`\`

> **Why it matters:** averages are the classic trap. \`total / count\` on two ints silently gives you a whole number, so an average of 4.7 becomes 4 and nobody notices until the dashboard is wrong.

## What % is actually for

\`%\` gives you what is left over after division. It only works on integers, and it is the standard way to test for even/odd, wrap an index, or spread work across N workers.

\`\`\`go
fmt.Println(10 % 3) // 1
fmt.Println(10 % 2) // 0 -> even
\`\`\`

## Three things that will bite you

- **Dividing an integer by zero panics at runtime.** With variables, the program crashes. With two constants, it does not even compile.
- **\`%\` does not work on floats.** Use \`math.Mod(10.5, 3)\` instead.
- **Overflow wraps silently.** An \`int8\` holding 127 plus 1 becomes -128. Go does not warn you.

## Strings use + too

\`\`\`go
fmt.Println("level" + "up" + "go") // levelupgo
\`\`\`

That is concatenation, not addition. Using \`-\` on strings is a compile error.`,
    exercise: `Compute \`+\`, \`-\`, \`*\`, \`/\`, and \`%\` on \`a = 17\` and \`b = 5\`, then compute the same division in floating point.

Print two lines:

- \`sum=22 diff=12 prod=85 quot=3 rem=2\`
- \`floatDiv=3.40\`

\`\`\`
Expected output:
sum=22 diff=12 prod=85 quot=3 rem=2
floatDiv=3.40
\`\`\`

Careful: \`quot\` is \`17 / 5\`, which is \`3\`.`,
    hints: [
      "Integer `/` truncates toward zero, so `17 / 5` is `3`, not `3.4`.",
      "Cast both operands before dividing: `float64(a) / float64(b)`.",
      "Use `fmt.Printf` so you can format the float with `%.2f`.",
    ],
    keyTakeaway:
      "Dividing two integers in Go always yields an integer. Convert to `float64` first when you need the fractional part.",
    starterCode: `package main

import "fmt"

func main() {
	a, b := 17, 5

	// TODO: print the integer results on one line
	// then print the float division on the next line

	fmt.Println(a + b)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a, b := 17, 5

	fmt.Printf("sum=%d diff=%d prod=%d quot=%d rem=%d\\n", a+b, a-b, a*b, a/b, a%b)
	fmt.Printf("floatDiv=%.2f\\n", float64(a)/float64(b))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the five integer arithmetic results",
        type: "stdout_contains",
        expected: "sum=22 diff=12 prod=85 quot=3 rem=2",
      },
      {
        id: "t2",
        description: "Prints the floating-point division as 3.40",
        type: "stdout_contains",
        expected: "floatDiv=3.40",
      },
    ],
  },
  {
    id: "02-02",
    moduleId: "02-operators",
    title: "Relational Operators",
    slug: "relational-operators",
    explanationMarkdown: `# Relational Operators

Comparisons turn values into yes/no answers. Is this request fast enough? Is the user old enough? Do these two strings match? In Go every comparison produces a \`bool\`, and that \`bool\` is exactly what an \`if\` expects.

| Operator | Meaning | Works on |
| :--- | :--- | :--- |
| \`==\` | equal to | numbers, strings, bools, pointers, structs |
| \`!=\` | not equal to | same list as above |
| \`<\` | less than | numbers, strings |
| \`<=\` | less than or equal | numbers, strings |
| \`>\` | greater than | numbers, strings |
| \`>=\` | greater than or equal | numbers, strings |

\`\`\`go
latencyMs := 42
slaMs := 50

fmt.Println(latencyMs <= slaMs) // true
fmt.Println(latencyMs == slaMs) // false
fmt.Println("go" < "rust")      // true
\`\`\`

## Both sides must be the same type

Go will not compare an \`int\` with a \`float64\`. This does not compile:

\`\`\`go
latencyMs < 50.0 // error: mismatched types int and float64
\`\`\`

Convert one side so the types match:

\`\`\`go
fmt.Println(float64(latencyMs) < 50.0) // true
\`\`\`

That rule feels annoying for about a week, then it saves you from a whole family of silent bugs.

## What you can and cannot compare

- **Numbers, strings, bools** compare with every operator in the table.
- **Pointers** compare with \`==\` and \`!=\`. It asks "same address?", not "same value?".
- **Structs** compare with \`==\` only if every field is comparable.
- **Slices, maps, and functions** can only be compared to \`nil\`. Anything else is a compile error, because there is no obvious answer to "are these two slices equal?".

\`\`\`go
var a []int

fmt.Println(a == nil) // true

var b []int
fmt.Println(a == b) // compile error
\`\`\`

## Strings compare alphabetically

\`"go" < "rust"\` compares byte by byte, which is why it is faster than expected. Two consequences: it is case-sensitive, so \`"Z" < "a"\`, and it is not what you want for human-facing sorting.

## Float equality is a trap

\`\`\`go
fmt.Println(0.1 + 0.2 == 0.3) // false
\`\`\`

Floats are stored approximately. Compare with a tolerance instead:

\`\`\`go
diff := math.Abs((0.1 + 0.2) - 0.3)
fmt.Println(diff < 1e-9) // true
\`\`\``,
    exercise: `A request took \`42ms\` and the SLA is \`50ms\`. Check three things and print the answer for each:

- Is the request within the SLA? → \`Within SLA: true\`
- Is it an exact match to the SLA? → \`Exact match: false\`
- Does \`"go"\` sort before \`"rust"\`? → \`Alpha order: true\`

\`\`\`
Expected output:
Within SLA: true
Exact match: false
Alpha order: true
\`\`\``,
    hints: [
      "Use `<=` for \"within the SLA\" and `==` for \"exact match\".",
      "Strings compare lexicographically with `<`, so `\"go\" < \"rust\"` is `true`.",
      "Print each boolean with `fmt.Println`.",
    ],
    keyTakeaway:
      "Relational operators require the same type on both sides and always return a `bool`. Slices, maps, and functions can only be compared to `nil`.",
    starterCode: `package main

import "fmt"

func main() {
	latencyMs := 42
	slaMs := 50

	// TODO: print the three comparisons

	fmt.Println(latencyMs)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	latencyMs := 42
	slaMs := 50

	fmt.Println("Within SLA:", latencyMs <= slaMs)
	fmt.Println("Exact match:", latencyMs == slaMs)
	fmt.Println("Alpha order:", "go" < "rust")
}
`,
    tests: [
      {
        id: "t1",
        description: "Evaluates the SLA comparison to true",
        type: "stdout_contains",
        expected: "Within SLA: true",
      },
      {
        id: "t2",
        description: "Evaluates the string comparison to true",
        type: "stdout_contains",
        expected: "Alpha order: true",
      },
    ],
  },
  {
    id: "02-03",
    moduleId: "02-operators",
    title: "Logical Operators",
    slug: "logical-operators",
    explanationMarkdown: `# Logical Operators

Sometimes one condition isn't enough. You need to check if someone is old enough **and** has a ticket, or if they're an admin **or** the owner.

Go gives you three logical operators to combine conditions:

| Operator | Meaning | Example |
| :--- | :--- | :--- |
| \`&&\` | and, both must be true | \`age >= 18 && hasTicket\` |
| \`\\|\\|\` | or, at least one true | \`isAdmin \\|\\| isOwner\` |
| \`!\` | not, flips a boolean | \`!ready\` |

\`\`\`go
if age >= 18 && hasID {
    fmt.Println("Welcome")
}

if isAdmin || isOwner || isModerator {
    fmt.Println("Access granted")
}

if !maintenance {
    fmt.Println("System is up")
}
\`\`\`

You can combine multiple operators in one expression. Use parentheses to make the grouping clear:

\`\`\`go
if (age >= 18 && hasTicket) || isVIP {
    fmt.Println("You're in")
}
\`\`\`

Without parentheses, \`&&\` binds tighter than \`||\` (just like \`*\` before \`+\` in math). But when in doubt, add parentheses to make your intent obvious.

Go also **short-circuits**: if the left side of \`&&\` is false, it skips the right side entirely. If the left side of \`||\` is true, it skips the right side. This matters when the right side has a function call you might not want to run.

\`\`\`go
// Safe: the method never runs when user is nil
if user != nil && user.IsAdmin {
    fmt.Println("admin")
}
\`\`\`

## Booleans are already booleans

If you have a \`bool\` variable, you don't need to compare it to \`true\`:

\`\`\`go
if cpuHigh == true { ... } // works, but verbose
if cpuHigh { ... }         // same thing, idiomatic
if !cpuHigh { ... }        // checks for false
\`\`\`

Extra \`== true\` checks are more typing and more places to typo a variable name. Just use the bool directly.

## Mapping conditions to outcomes

When a rule depends on several bools, it helps to lay out every combination. For the exercise below, three inputs (\`cpuHigh\`, \`memoryHigh\`, \`diskFull\`) mean 2 × 2 × 2 = 8 cases, and the rules collapse them into three outcomes:

| cpuHigh | memoryHigh | diskFull | result |
| :--- | :--- | :--- | :--- |
| true | true | any | CRITICAL |
| true | false | any | WARNING |
| false | true | any | WARNING |
| false | false | true | WARNING |
| false | false | false | OK |

A "match any row" structure like this maps directly onto \`if\` / \`else if\` / \`else\`.`,
    exercise: `You're building a server monitoring alert system. Update the \`status\` variable inside \`checkSystem\` based on these rules:

- If both \`cpuHigh\` and \`memoryHigh\` are true, set \`status\` to \`"CRITICAL"\`.
- If at least one of \`cpuHigh\`, \`memoryHigh\`, or \`diskFull\` is true, set \`status\` to \`"WARNING"\`.
- Check for \`"CRITICAL"\` before \`"WARNING"\`, since a critical situation also matches the warning condition.
- If nothing is wrong, \`status\` stays \`"OK"\` (the default).

Examples:

- \`checkSystem(true, true, false)\` → \`"CRITICAL"\` (CPU and memory both high)
- \`checkSystem(true, false, false)\` → \`"WARNING"\` (only CPU is high)
- \`checkSystem(false, false, false)\` → \`"OK"\` (nothing is wrong)

\`\`\`
Expected output:
CRITICAL
WARNING
OK
WARNING
\`\`\``,
    hints: [
      "Start with `if cpuHigh && memoryHigh` and set `status = \"CRITICAL\"`.",
      "Use `else if cpuHigh || memoryHigh || diskFull` for the warning case.",
      "The order matters: once the critical branch matches, the `else if` never runs.",
    ],
    keyTakeaway:
      "`&&` and `||` short-circuit from left to right, which makes checks like `ptr != nil && ptr.Ready` safe. Order your branches from most specific to least specific.",
    starterCode: `package main

import "fmt"

func checkSystem(cpuHigh, memoryHigh, diskFull bool) string {
	status := "OK"

	// TODO: apply the rules above

	return status
}

func main() {
	fmt.Println(checkSystem(true, true, false))
	fmt.Println(checkSystem(true, false, false))
	fmt.Println(checkSystem(false, false, false))
	fmt.Println(checkSystem(false, false, true))
}
`,
    solutionCode: `package main

import "fmt"

func checkSystem(cpuHigh, memoryHigh, diskFull bool) string {
	status := "OK"

	if cpuHigh && memoryHigh {
		status = "CRITICAL"
	} else if cpuHigh || memoryHigh || diskFull {
		status = "WARNING"
	}

	return status
}

func main() {
	fmt.Println(checkSystem(true, true, false))
	fmt.Println(checkSystem(true, false, false))
	fmt.Println(checkSystem(false, false, false))
	fmt.Println(checkSystem(false, false, true))
}
`,
    tests: [
      {
        id: "t1",
        description: "Classifies every combination into CRITICAL, WARNING, or OK",
        type: "stdout_exact",
        expected: "CRITICAL\nWARNING\nOK\nWARNING",
      },
    ],
  },
  {
    id: "02-04",
    moduleId: "02-operators",
    title: "Assignment Operators",
    slug: "assignment-operators",
    explanationMarkdown: `# Assignment Operators

\`=\` stores a value in a variable. Go also gives you compound forms that do the arithmetic and the store in one step.

| Operator | Meaning | Same as |
| :--- | :--- | :--- |
| \`=\` | assign | \`x = 10\` |
| \`+=\` | add and assign | \`x = x + 10\` |
| \`-=\` | subtract and assign | \`x = x - 10\` |
| \`*=\` | multiply and assign | \`x = x * 10\` |
| \`/=\` | divide and assign | \`x = x / 10\` |
| \`%=\` | remainder and assign | \`x = x % 10\` |
| \`&=\`, \`|=\`, \`^=\` | bitwise and assign | \`x = x & y\` |
| \`<<=\`, \`>>=\` | shift and assign | \`x = x << 2\` |

\`\`\`go
score := 100
score += 25 // 125
score -= 10 // 115
score *= 2  // 230
score /= 5  // 46
\`\`\`

## Assignments are statements, not expressions

In C or JavaScript, \`if (x = 5)\` compiles and quietly assigns instead of comparing. That bug has cost the world a lot of hours. Go removes it from the language.

\`\`\`go
if x = 5 { }  // compile error
a = b = 0     // compile error
\`\`\`

An assignment does not produce a value, so it cannot be used where a value is expected. This is also why you write \`x++\` on its own line instead of \`y := x++\`.

## The declaration operators

Two different things, easily confused:

| Syntax | Where | Meaning |
| :--- | :--- | :--- |
| \`var x int = 5\` | anywhere | explicit declaration |
| \`x := 5\` | inside a function only | declare and infer the type |
| \`x = 5\` | anywhere | assign to an existing variable |

\`\`\`go
var name string = "gopher" // package level is allowed
func main() {
    count := 3      // new variable, type int
    count = count + 1
}
\`\`\`

Using \`:=\` when the variable already exists in the same scope is a compile error: \`no new variables on left side of :=\`.

## Swap two values in one line

Go evaluates the right side before assigning, so this works with no temporary variable:

\`\`\`go
a, b := 1, 2
a, b = b, a
fmt.Println(a, b) // 2 1
\`\`\`

This is also the pattern for returning multiple values.

## Blank identifier

When you need to ignore a value, assign it to \`_\`:

\`\`\`go
_, err := fmt.Println("hi") // ignore the byte count
if err != nil { ... }
\`\`\``,
    exercise: `Start with \`score := 100\` and apply these in order:

1. \`+= 25\`
2. \`-= 10\`
3. \`*= 2\`
4. \`/= 5\`

Then print the result as \`Final score: 46\`.

\`\`\`
Expected output:
Final score: 46
\`\`\`

If your answer is different, work through it one step at a time. The order is part of the exercise.`,
    hints: [
      "Apply each compound assignment on its own line, in the order given.",
      "`+=` is a statement, not an expression, so it cannot go inside a `fmt.Println`.",
      "Print with `fmt.Println(\"Final score:\", score)`.",
    ],
    keyTakeaway:
      "Assignments are statements in Go, never expressions, so `if x = 5` is a compile error. Compound operators like `+=` do the math and the store in one step.",
    starterCode: `package main

import "fmt"

func main() {
	score := 100

	// TODO: apply +=, -=, *=, /= in order

	fmt.Println("Final score:", score)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	score := 100
	score += 25
	score -= 10
	score *= 2
	score /= 5

	fmt.Println("Final score:", score)
}
`,
    tests: [
      {
        id: "t1",
        description: "Computes the final score of 46",
        type: "stdout_exact",
        expected: "Final score: 46",
      },
    ],
  },
  {
    id: "02-05",
    moduleId: "02-operators",
    title: "Bitwise Operators",
    slug: "bitwise-operators",
    explanationMarkdown: `# Bitwise Operators

Sometimes a single number needs to hold several yes/no answers at once. Unix file permissions do this: one byte stores read, write, and execute together. Network protocols, hashing, and compression do it too.

Bitwise operators work on the individual bits of integer types:

| Operator | Name | Description |
| :--- | :--- | :--- |
| \`&\` | AND | \`1\` only if both bits are \`1\` |
| \`\\|\` | OR | \`1\` if either bit is \`1\` |
| \`^\` | XOR | \`1\` if the bits differ |
| \`&^\` | AND NOT (bit clear) | clears every bit that is \`1\` on the right |
| \`<<\` | left shift | moves bits left, filling with zeros |
| \`>>\` | right shift | moves bits right |

\`\`\`go
a := 0b1100 // 12
b := 0b1010 // 10

fmt.Printf("%04b\\n", a&b)  // 1000
fmt.Printf("%04b\\n", a|b)  // 1110
fmt.Printf("%04b\\n", a^b)  // 0110
\`\`\`

## Flags: one number, many settings

The usual pattern is to give each option its own bit with \`1 << iota\`:

\`\`\`go
const (
    PermRead  = 1 << iota // 001
    PermWrite             // 010
    PermExec              // 100
)

perms := PermRead | PermWrite   // 011 -> read + write
hasWrite := perms&PermWrite != 0 // true
\`\`\`

To test a flag, AND it with the mask and compare to zero. To set a flag, OR it in. To clear a flag, use \`&^\`.

\`\`\`go
perms = perms &^ PermWrite // 001 -> write removed
\`\`\`

## Go's odd one out: &^

Most languages make you write \`x & ~y\` to clear bits. Go folds that into a single operator, \`&^\`, because the combination is so common.

\`\`\`go
perms := 0b111
perms = perms &^ 0b010 // 101
\`\`\`

## Shifts

\`<<\` multiplies by a power of two. \`>>\` divides by a power of two, discarding the remainder.

\`\`\`go
fmt.Println(1 << 3) // 8
fmt.Println(16 >> 2) // 4
\`\`\`

A left shift can overflow silently, and a negative shift count panics at runtime. Keep shift amounts as unsigned integers when they come from outside your code.

## When not to use bitwise tricks

If you only have two or three independent flags, plain bools are clearer. Reach for bitmasks when the set of options is fixed, you need to store them compactly, or you are talking to a protocol that defines the bits.`,
    exercise: `Build a small permission set:

1. Set \`perms\` to read **and** write using the \`|\` operator.
2. Check whether write is present and print \`Has write: true\`.
3. Clear write with \`&^\` and print \`After clear, has write: false\`.

The starter code already defines the permission constants.

\`\`\`
Expected output:
Has write: true
After clear, has write: false
\`\`\``,
    hints: [
      "Set bits with `|`: `perms := PermRead | PermWrite`.",
      "Test a bit with `perms&PermWrite != 0`.",
      "Clear a bit with `perms = perms &^ PermWrite`.",
    ],
    keyTakeaway:
      "Go's `&^` (bit clear) zeroes any bit that is `1` on the right-hand side, which makes it the natural tool for permission masks.",
    starterCode: `package main

import "fmt"

const (
	PermRead  = 1 << iota // 001 (1)
	PermWrite             // 010 (2)
	PermExec              // 100 (4)
)

func main() {
	perms := PermRead

	// TODO: add write, check it, then clear it

	fmt.Printf("Has write: %v\\n", perms&PermWrite != 0)
}
`,
    solutionCode: `package main

import "fmt"

const (
	PermRead  = 1 << iota
	PermWrite
	PermExec
)

func main() {
	perms := PermRead | PermWrite
	fmt.Printf("Has write: %v\\n", perms&PermWrite != 0)

	perms = perms &^ PermWrite
	fmt.Printf("After clear, has write: %v\\n", perms&PermWrite != 0)
}
`,
    tests: [
      {
        id: "t1",
        description: "Detects the write permission before clearing it",
        type: "stdout_contains",
        expected: "Has write: true",
      },
      {
        id: "t2",
        description: "Clears the write permission using &^",
        type: "stdout_contains",
        expected: "After clear, has write: false",
      },
    ],
  },
  {
    id: "02-06",
    moduleId: "02-operators",
    title: "Unary Operators",
    slug: "unary-operators",
    explanationMarkdown: `# Unary Operators

Unary operators act on a single value. They are the small signs and symbols you put in front of a variable, and Go has exactly six of them. That is a short list, which is good news.

| Operator | Meaning | Example |
| :--- | :--- | :--- |
| \`+\` | unary plus, no-op | \`+5\` |
| \`-\` | negation | \`-delta\` |
| \`!\` | logical NOT | \`!ready\` |
| \`^\` | bitwise complement | \`^mask\` |
| \`*\` | dereference a pointer | \`*ptr\` |
| \`&\` | take an address | \`&user\` |

\`\`\`go
delta := 12
ready := false

fmt.Println(-delta) // -12
fmt.Println(!ready) // true
\`\`\`

## Go uses ^ instead of ~

In C and Python, \`~x\` flips every bit. In Go that operator is \`^\`, because \`~\` was needed elsewhere in the grammar. It flips every bit in the type's width, not just the bits you care about.

\`\`\`go
var flags uint8 = 0b00001111
fmt.Printf("%08b\\n", ^flags) // 11110000
\`\`\`

With a signed type the result is negative, which surprises people:

\`\`\`go
var x int8 = 5      // 00000101
fmt.Println(^x)     // -6
\`\`\`

That is correct two's-complement math, not a bug. If you want a mask, use an unsigned type.

## ! only works on bools

\`!0\` does not compile in Go. There is no "truthy" and "falsy". This is a feature: you never have to remember which values count as false in this language.

\`\`\`go
count := 0
if !count { } // compile error: cannot use ! on int
if count == 0 { } // what you actually meant
\`\`\`

## & and * come back later

\`&\` takes the address of a value and \`*\` reads the value behind an address. They are covered properly in the pointers module. For now just know they are unary operators, not multiplication and not a type.

## Unary plus does nothing

\`+x\` is legal and returns \`x\`. It exists for symmetry with \`-x\` and shows up occasionally in generated code. You will almost never write it by hand.`,
    exercise: `Three small jobs, one per unary operator. All three happen inside the \`Printf\` call:

1. Print the bitwise complement of \`flags\` instead of \`flags\`.
2. Print the negation of \`temp\` instead of \`temp\`.
3. Print the logical NOT of \`ready\` instead of \`ready\`.

Print exactly one line: \`inverted=11110000 negTemp=12 ready=true\`.

\`\`\`
Expected output:
inverted=11110000 negTemp=12 ready=true
\`\`\`

Use \`%08b\` for the bit pattern so you can see all eight bits.`,
    hints: [
      "Go uses `^` for bitwise NOT, not `~`.",
      "Format the inverted value with `%08b` so the full byte is visible.",
      "Negate with `-temp` and flip with `!ready`.",
    ],
    keyTakeaway:
      "Go has six unary operators: `+`, `-`, `!`, `^`, `*`, and `&`. Bitwise complement is `^`, and `!` only works on booleans.",
    starterCode: `package main

import "fmt"

func main() {
	var flags uint8 = 0b00001111
	temp := -12
	ready := false

	// TODO: apply ^, -, and ! inside the Printf call
	fmt.Printf("inverted=%08b negTemp=%d ready=%v\\n", flags, temp, ready)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var flags uint8 = 0b00001111
	temp := -12
	ready := false

	fmt.Printf("inverted=%08b negTemp=%d ready=%v\\n", ^flags, -temp, !ready)
}
`,
    tests: [
      {
        id: "t1",
        description: "Inverts the bits, negates the value, and flips the bool",
        type: "stdout_exact",
        expected: "inverted=11110000 negTemp=12 ready=true",
      },
    ],
  },
  {
    id: "02-07",
    moduleId: "02-operators",
    title: "Increment and Decrement",
    slug: "increment-and-decrement",
    explanationMarkdown: `# Increment and Decrement

\`++\` adds one. \`--\` subtracts one. That is the whole feature, and Go deliberately keeps it smaller than other languages do.

## They are statements, not expressions

In Go, \`i++\` is a statement. It does not produce a value, so it cannot be used inside a bigger expression.

\`\`\`go
i := 0

i++          // fine
i--          // fine

j := i++     // compile error
a[i] = i++   // compile error
\`\`\`

There is also no prefix form:

\`\`\`go
++i // compile error
--i // compile error
\`\`\`

## Why Go removes the clever versions

In C, \`a[i] = i++\` is undefined behaviour: nobody can tell you whether the index uses the old or new value. Go removes the whole category of bug by making the increment its own statement.

The cost is small. When you need the value first, write it clearly:

\`\`\`go
old := i
i++
fmt.Println(old, i)
\`\`\`

## The loop case

This is where you will actually use them. A classic counting loop is the only place they feel natural:

\`\`\`go
for i := 0; i < 3; i++ {
    fmt.Println(i)
}
\`\`\`

Note that Go has no \`while\` loop. \`for\` does the work, and \`i++\` lives in the post statement.

## They only work on numbers and named numeric types

\`++\` and \`--\` need something you can add one to. A \`string\` or a struct does not qualify.

\`\`\`go
name := "go"
name++ // compile error
\`\`\`

They do work on floats and on your own numeric types, which occasionally surprises people:

\`\`\`go
price := 9.99
price++ // 10.99, legal but rarely what you want

type Counter int
var c Counter
c++ // works, c is now 1
\`\`\`

For money, incrementing by one unit is almost never the operation you meant. That is a good sign the loop is the only place this operator belongs.

> **Gotcha:** \`i++\` cannot appear inside a function call either. \`fmt.Println(i++)\` does not compile, because the argument list needs a value and the statement does not produce one. Write the increment first, then print.

## You will use ++ rarely

Idiomatic Go tends to use \`i += 1\` when the increment is part of real logic, and reserves \`i++\` for loop counters. Both compile. Pick the one that reads better in context.

The deeper habit is worth keeping: when a line does two things at once, split it. Go's syntax already forces that for \`++\`. Do the same for assignments that read a value, change it, and store it somewhere else. The extra line is cheaper than the bug.`,
    exercise: `Start with \`retries := 0\`.

1. Increment it twice.
2. Decrement it once.
3. Print \`Retries: 1\`.

\`\`\`
Expected output:
Retries: 1
\`\`\`

Each \`++\` and \`--\` goes on its own line.`,
    hints: [
      "Write `retries++` as a standalone statement on each line.",
      "Prefix `++retries` does not exist in Go.",
      "Print with `fmt.Println(\"Retries:\", retries)`.",
    ],
    keyTakeaway:
      "`++` and `--` are postfix statements in Go, never expressions, so they cannot be nested inside another expression like `a[i++]`.",
    starterCode: `package main

import "fmt"

func main() {
	retries := 0

	// TODO: two increments, then one decrement

	fmt.Println("Retries:", retries)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	retries := 0
	retries++
	retries++
	retries--

	fmt.Println("Retries:", retries)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the expected retry count",
        type: "stdout_exact",
        expected: "Retries: 1",
      },
    ],
  },
  {
    id: "02-08",
    moduleId: "02-operators",
    title: "Operator Precedence",
    slug: "operator-precedence",
    explanationMarkdown: `# Operator Precedence

When an expression has more than one operator, something has to decide what runs first. Go settles this with just **five levels** for binary operators. C has fifteen. The smaller table is one of the reasons Go code stays readable.

## The five levels, highest first

| Level | Operators | Notes |
| :--- | :--- | :--- |
| 5 | \`*\` \`/\` \`%\` \`<<\` \`>>\` \`&\` \`&^\` | multiplication and bit grouping |
| 4 | \`+\` \`-\` \`|\` \`^\` | addition and bit adding |
| 3 | \`==\` \`!=\` \`<\` \`<=\` \`>\` \`>=\` | comparisons |
| 2 | \`&&\` | logical AND |
| 1 | \`||\` | logical OR |

Everything on the same level evaluates left to right.

\`\`\`go
2 + 3*4      // 14, not 20
(2 + 3) * 4  // 20
true || false && false // true
\`\`\`

## && binds tighter than ||

That last line is worth slowing down for. \`&&\` sits one level above \`||\`, so it groups first:

\`\`\`go
true || (false && false) // true || false -> true
\`\`\`

This matches normal English grouping in most cases: "A or B and C" usually means "A or (B and C)".

## Parentheses are free

Precedence tables are a source of bugs in every language. Go has few levels, but you still should not make a reader remember them.

\`\`\`go
// Hard to read, even if correct
if isAdmin || isOwner && !suspended { }

// Obvious
if isAdmin || (isOwner && !suspended) { }
\`\`\`

Parentheses cost nothing at runtime. The compiler removes them. Use them whenever two different operators meet.

## A precedence trap worth knowing

Comparisons sit above \`&&\`, which is what you want:

\`\`\`go
if age >= 18 && hasTicket { } // (age >= 18) && hasTicket
\`\`\`

But bitwise operators sit above comparisons, which occasionally bites:

\`\`\`go
if flags&PermWrite != 0 { } // (flags & PermWrite) != 0, correct
\`\`\`

That works because \`&\` is level 5 and \`!=\` is level 3. It reads wrong to many people, so adding parentheses here is a kindness to whoever reads it next.`,
    exercise: `Evaluate three expressions and print the results on one line:

1. \`2 + 3*4\`
2. \`(2 + 3) * 4\`
3. \`true || false && false\`

\`\`\`
Expected output:
a=14 b=20 c=true
\`\`\`

The third one is the interesting case. Work out the grouping before you run it.`,
    hints: [
      "`*` binds tighter than `+`, so the first expression is `2 + 12`.",
      "Parentheses override precedence, so the second is `5 * 4`.",
      "`&&` binds tighter than `||`, so the third is `true || (false && false)`.",
    ],
    keyTakeaway:
      "Go reduces binary precedence to five levels, with `*`/`/` above `+`/`-` and `&&` above `||`. When two operators meet, add parentheses.",
    starterCode: `package main

import "fmt"

func main() {
	a := 0     // TODO: 2 + 3*4
	b := 0     // TODO: (2 + 3) * 4
	c := false // TODO: true || false && false

	fmt.Printf("a=%d b=%d c=%v\\n", a, b, c)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a := 2 + 3*4
	b := (2 + 3) * 4
	c := true || false && false // && binds tighter than ||

	fmt.Printf("a=%d b=%d c=%v\\n", a, b, c)
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows how multiplication and && group first",
        type: "stdout_exact",
        expected: "a=14 b=20 c=true",
      },
    ],
  },
];
