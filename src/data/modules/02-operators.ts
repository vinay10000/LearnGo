import type { Lesson } from "@/types/curriculum";

export const MODULE_02_LESSONS: Lesson[] = [
  {
    id: "02-01",
    moduleId: "02-operators",
    title: "Arithmetic Operators",
    slug: "arithmetic-operators",
    explanationMarkdown: `# Arithmetic Operators

Arithmetic operators do math with numbers. Programs use them to count retries, average a latency, work out a percentage, and split a bill. Go is strict about types for arithmetic.

Go has five arithmetic operators for numbers. Go also uses \`+\` to join strings:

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

## How division works

If both sides are integers, Go does integer division. Go throws away everything after the decimal point. Go does not round. Go does not turn the result into 3.4.

\`\`\`go
fmt.Println(17 / 5)     // 3
fmt.Println(17.0 / 5.0) // 3.4
\`\`\`

The result type is the type of the operands. The fractional part is the part after the decimal point. If you need the fractional part, convert the values first:

\`\`\`go
a, b := 17, 5
fmt.Printf("%.2f\\n", float64(a)/float64(b)) // 3.40
\`\`\`

> **Why it matters:** \`total / count\` with two \`int\` values gives a whole number. An average of 4.7 becomes 4. You may not notice the error until the dashboard is wrong.

## What \`%\` is

\`%\` gives the remainder. The remainder is what is left after division. \`%\` works only on integers. Use \`%\` to test for even or odd, to wrap an index, and to spread work across N workers. An index is a position number in a list.

\`\`\`go
fmt.Println(10 % 3) // 1
fmt.Println(10 % 2) // 0 -> even
\`\`\`

## Common mistakes

- **Dividing an integer by zero panics at runtime.** A panic stops the program with an error. With variables, the program crashes. With two constants, the code does not compile.
- **\`%\` does not work on floats.** A float is a number with a decimal point. Use \`math.Mod(10.5, 3)\` instead.
- **Overflow wraps silently.** Overflow means the value is too large for the type. An \`int8\` holding 127 plus 1 becomes -128. Go does not warn you.

## How to use \`+\` with strings

\`\`\`go
fmt.Println("level" + "up" + "go") // levelupgo
\`\`\`

Go calls joining strings concatenation. Concatenation means putting strings end to end. Concatenation is not addition. Using \`-\` on strings is a compile error.`,
    exercise: `Write code that does these steps:

1. Compute \`+\`, \`-\`, \`*\`, \`/\`, and \`%\` on \`a = 17\` and \`b = 5\`.
2. Compute the same division in floating point.

Print two lines:

- \`sum=22 diff=12 prod=85 quot=3 rem=2\`
- \`floatDiv=3.40\`

\`\`\`
Expected output:
sum=22 diff=12 prod=85 quot=3 rem=2
floatDiv=3.40
\`\`\`

\`quot\` is \`17 / 5\`. The result is \`3\`.`,
    hints: [
      "Use integer division for `quot`. `17 / 5` is `3`.",
      "Convert both values to `float64` before dividing: `float64(a) / float64(b)`.",
      "Use `fmt.Printf(\"floatDiv=%.2f\\n\", float64(a)/float64(b))`.",
    ],
    keyTakeaway:
      "Dividing two integers gives a whole number, and you convert to `float64` first if you need the part after the decimal point.",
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

Relational operators compare two values. They give a yes or no answer. In Go every comparison produces a \`bool\`. A \`bool\` is a value that is \`true\` or \`false\`. An \`if\` statement uses a \`bool\` to choose what to do.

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

## What must match for a comparison

Both sides must be the same type. Go will not compare an \`int\` with a \`float64\`. This code does not compile:

\`\`\`go
latencyMs < 50.0 // error: mismatched types int and float64
\`\`\`

Convert one side so the types match:

\`\`\`go
fmt.Println(float64(latencyMs) < 50.0) // true
\`\`\`

This rule helps you find mistakes early. Go stops the code at compile time instead of giving a wrong answer later.

## What you can compare

- **Numbers, strings, and bools** compare with every operator in the table.
- **Pointers** compare with \`==\` and \`!=\`. A pointer holds the memory address of a value. The comparison asks if the addresses are the same. It does not ask if the values are the same.
- **Structs** compare with \`==\` only if every field is comparable. A struct is a value with named fields. A field can be compared if Go allows \`==\` for its type.
- **Slices, maps, and functions** compare only to \`nil\`. \`nil\` means no value. Any other comparison is a compile error. Go has no clear answer for "are these two slices equal?".

\`\`\`go
var a []int

fmt.Println(a == nil) // true

var b []int
fmt.Println(a == b) // compile error
\`\`\`

## How strings compare

Go compares strings byte by byte. A byte is the smallest unit of storage for a character. The comparison is case-sensitive. Case-sensitive means \`\"Z\"\` and \`\"a\"\` are different. Do not use this comparison for sorting text for people to read.

## How to compare floats

\`\`\`go
fmt.Println(0.1 + 0.2 == 0.3) // false
\`\`\`

Go stores floats approximately. Approximate means the stored value is close but may not be exact. Compare floats with a tolerance instead. A tolerance is a small allowed difference:

\`\`\`go
diff := math.Abs((0.1 + 0.2) - 0.3)
fmt.Println(diff < 1e-9) // true
\`\`\``,
    exercise: `Write code that does these steps. Use \`latencyMs = 42\` and \`slaMs = 50\`.

1. Check if the request is within the SLA. Print \`Within SLA: true\`.
2. Check if the request is an exact match to the SLA. Print \`Exact match: false\`.
3. Check if \`"go"\` sorts before \`"rust"\`. Print \`Alpha order: true\`.

\`\`\`
Expected output:
Within SLA: true
Exact match: false
Alpha order: true
\`\`\``,
    hints: [
      "Use `<=` for \"within the SLA\" and `==` for \"exact match\".",
      "Use `<` to compare the strings: `\"go\" < \"rust\"` is `true`.",
      "Print one line with `fmt.Println(\"Within SLA:\", latencyMs <= slaMs)`.",
    ],
    keyTakeaway:
      "Relational operators need the same type on both sides and return a `bool`, and slices, maps, and functions compare only to `nil`.",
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

Logical operators combine bool conditions. A condition is a statement that is \`true\` or \`false\`. Use logical operators when one condition is not enough. For example, check if someone is old enough **and** has a ticket. Or check if someone is an admin **or** the owner.

Go has three logical operators:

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

You can use more than one logical operator in one expression. Use parentheses to show the grouping. Parentheses control which part runs first:

\`\`\`go
if (age >= 18 && hasTicket) || isVIP {
    fmt.Println("You're in")
}
\`\`\`

Without parentheses, \`&&\` runs before \`||\`. People say \`&&\` binds tighter than \`||\`. Bind tighter means group first and run first. This is like \`*\` before \`+\` in math. If you are not sure about the order, add parentheses.

Go also **short-circuits**. Short-circuit means Go stops early. Go does not run the right side. For \`&&\`, Go skips the right side if the left side is \`false\`. For \`||\`, Go skips the right side if the left side is \`true\`. Use this when the right side has a function call that must not run in some cases.

\`\`\`go
// Safe: the method never runs when user is nil
if user != nil && user.IsAdmin {
    fmt.Println("admin")
}
\`\`\`

## How to use a bool variable

If you have a \`bool\` variable, do not compare it to \`true\`:

\`\`\`go
if cpuHigh == true { ... } // works, but verbose
if cpuHigh { ... }         // same thing, idiomatic
if !cpuHigh { ... }        // checks for false
\`\`\`

Extra \`== true\` checks add typing. Each check is one more place to type the variable name wrong. Use the bool variable directly.

## How the rules map to outcomes

When a rule uses several bools, write out every combination. For the exercise below, three inputs (\`cpuHigh\`, \`memoryHigh\`, \`diskFull\`) give 2 × 2 × 2 = 8 cases. The rules put these cases into three outcomes:

| cpuHigh | memoryHigh | diskFull | result |
| :--- | :--- | :--- | :--- |
| true | true | any | CRITICAL |
| true | false | any | WARNING |
| false | true | any | WARNING |
| false | false | true | WARNING |
| false | false | false | OK |

This table maps directly to \`if\`, \`else if\`, and \`else\` code. Each row is one case. Check the rows in order.`,
    exercise: `Write code in \`checkSystem\` that sets \`status\` by these rules:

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
      "Use `&&` for the critical case. Both `cpuHigh` and `memoryHigh` must be true.",
      "Use `||` for the warning case. At least one of `cpuHigh`, `memoryHigh`, or `diskFull` must be true.",
      "Write `if cpuHigh && memoryHigh {` and then `status = \"CRITICAL\"` on the next line.",
    ],
    keyTakeaway:
      "`&&` and `||` short-circuit from left to right, so `ptr != nil && ptr.Ready` is safe, and you check the most specific branch first.",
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

Assignment operators store a value in a variable. \`=\` stores a value. Compound assignment operators do the math and store the result in one step. For example, \`+=\` adds a value and stores the result.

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

## What an assignment is

An assignment is a statement. A statement does an action. An expression produces a value. An assignment does not produce a value.

In C or JavaScript, \`if (x = 5)\` compiles. The code assigns \`5\` to \`x\` instead of comparing \`x\` to \`5\`. This bug has wasted many hours. Go does not allow this code.

\`\`\`go
if x = 5 { }  // compile error
a = b = 0     // compile error
\`\`\`

An assignment does not produce a value. You cannot use an assignment where Go expects a value. This is also why you write \`x++\` on its own line instead of \`y := x++\`.

## How declaration and assignment differ

Declaration creates a new variable. Assignment stores a value in a variable that already exists. People confuse declaration and assignment easily:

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

Using \`:=\` when the variable already exists in the same scope is a compile error. Scope is the part of the code where a variable exists. The error is \`no new variables on left side of :=\`.

## How to swap two values in one line

Go calculates the right side first. Go then assigns the values. This works with no temporary variable. A temporary variable is a variable you use only to hold a value for a short time:

\`\`\`go
a, b := 1, 2
a, b = b, a
fmt.Println(a, b) // 2 1
\`\`\`

Use the same pattern to return more than one value.

## What the blank identifier is

The blank identifier is \`_\`. Use \`_\` when you need to ignore a value. Assign the value to \`_\`:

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

If your answer is different, check it one step at a time. The order of the steps matters.`,
    hints: [
      "Use each compound assignment operator on its own line, in the order given.",
      "Write `score += 25` as its own statement. Do not put `+=` inside `fmt.Println`.",
      "Print with `fmt.Println(\"Final score:\", score)`.",
    ],
    keyTakeaway:
      "Assignments are statements, not expressions, so `if x = 5` does not compile, and compound operators like `+=` do the math and the store in one step.",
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

Bitwise operators work on the individual bits of integer types. A bit is one value that is \`0\` or \`1\`. One number can hold several yes/no answers at once. Each bit can hold one answer.

Unix file permissions do this. One byte stores read, write, and execute together. Network protocols, hashing, and compression also use bits. A protocol is a set of rules that define how data is sent:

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

## How to use flags

A flag is one bit that stores one yes/no setting. The usual pattern is to give each option its own bit with \`1 << iota\`:

\`\`\`go
const (
    PermRead  = 1 << iota // 001
    PermWrite             // 010
    PermExec              // 100
)

perms := PermRead | PermWrite   // 011 -> read + write
hasWrite := perms&PermWrite != 0 // true
\`\`\`

A mask is a value that selects one or more bits. To test a flag, use \`&\` with the mask and compare the result to zero. To set a flag, use \`|\` to turn the bit on. To clear a flag, use \`&^\` to turn the bit off.

\`\`\`go
perms = perms &^ PermWrite // 001 -> write removed
\`\`\`

## What \`&^\` is

Most languages use \`x & ~y\` to clear bits. Go has one operator, \`&^\`, for this action. Go gives this common action one symbol.

\`\`\`go
perms := 0b111
perms = perms &^ 0b010 // 101
\`\`\`

## What shift operators do

\`<<\` moves bits left and multiplies by a power of two. \`>>\` moves bits right and divides by a power of two. A power of two is 1, 2, 4, 8, and so on. Division by a power of two discards the remainder.

\`\`\`go
fmt.Println(1 << 3) // 8
fmt.Println(16 >> 2) // 4
\`\`\`

A left shift can overflow silently. Overflow means the value is too large for the type. A negative shift count panics at runtime. Keep shift amounts as unsigned integers when they come from outside your code. An unsigned integer cannot be negative.

## When not to use bitwise operators

If you have only two or three separate flags, plain bools are clearer. Use bitmasks when the set of options is fixed. Use bitmasks when you need to store the options in a small space. Use bitmasks when a protocol defines the bits.`,
    exercise: `Write code that does these steps:

1. Set \`perms\` to read and write. Use the \`|\` operator.
2. Check if write is present. Print \`Has write: true\`.
3. Clear write with \`&^\`. Print \`After clear, has write: false\`.

The starter code defines the permission constants.

\`\`\`
Expected output:
Has write: true
After clear, has write: false
\`\`\``,
    hints: [
      "Use `|` to set the read and write bits.",
      "Test the write bit with `perms&PermWrite != 0`.",
      "Clear the write bit with `perms = perms &^ PermWrite`.",
    ],
    keyTakeaway:
      "Go's `&^` sets to 0 any bit that is 1 on the right side, so it clears bits in permission masks.",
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

Unary operators act on one value. You put a unary operator in front of a variable or a value. Go has exactly six unary operators:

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

## What \`^\` does

In C and Python, \`~x\` flips every bit. Go uses \`^\` for this action. Go uses \`~\` for other parts of the code rules. Go calls these rules grammar. \`^\` flips every bit in the type. The width of a type is the number of bits in the type. \`^\` flips all bits in the width, not only the bits you need.

\`\`\`go
var flags uint8 = 0b00001111
fmt.Printf("%08b\\n", ^flags) // 11110000
\`\`\`

With a signed type, the result is negative. A signed type can hold negative values:

\`\`\`go
var x int8 = 5      // 00000101
fmt.Println(^x)     // -6
\`\`\`

That result is correct. It is not a bug. Go uses two's complement to store signed values. If you want a mask, use an unsigned type. A mask is a value that selects bits. An unsigned type cannot hold negative values.

## What \`!\` works on

\`!\` works only on bools. \`!0\` does not compile in Go. Go has no "truthy" values and no "falsy" values. Truthy means a value that code treats as true even though it is not a bool. Falsy means a value that code treats as false even though it is not a bool. You do not need to remember which values count as false in Go.

\`\`\`go
count := 0
if !count { } // compile error: cannot use ! on int
if count == 0 { } // what you actually meant
\`\`\`

## What \`&\` and \`*\` do

\`&\` takes the address of a value. An address identifies a location in memory. \`*\` reads the value at an address. The pointers module covers \`&\` and \`*\` in full. For now, know that \`&\` and \`*\` are unary operators. \`&\` is not multiplication here, and \`*\` is not a type here.

## What unary plus does

\`+x\` is legal. \`+x\` returns \`x\` with no change. Go includes \`+x\` to match \`-x\`. Generated code uses \`+x\` sometimes. Generated code is code that a tool writes. You will almost never write \`+x\` by hand.`,
    exercise: `Write code that does these steps inside the \`Printf\` call:

1. Print the bitwise complement of \`flags\` instead of \`flags\`.
2. Print the negation of \`temp\` instead of \`temp\`.
3. Print the logical NOT of \`ready\` instead of \`ready\`.

Print exactly one line: \`inverted=11110000 negTemp=12 ready=true\`.

\`\`\`
Expected output:
inverted=11110000 negTemp=12 ready=true
\`\`\`

Use \`%08b\` to print all eight bits.`,
    hints: [
      "Use `^` for bitwise complement. Do not use `~`.",
      "Use `%08b` to print the inverted value as eight bits.",
      "Write `^flags`, `-temp`, and `!ready` inside the `Printf` call.",
    ],
    keyTakeaway:
      "Go has six unary operators (`+`, `-`, `!`, `^`, `*`, `&`), `^` is bitwise complement, and `!` works only on bools.",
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

Increment and decrement operators change a numeric value by one. \`++\` adds one. \`--\` subtracts one.

## What \`++\` and \`--\` are

In Go, \`i++\` is a statement. A statement does an action. An expression produces a value. \`i++\` does not produce a value. You cannot use \`i++\` inside a bigger expression. Go uses only the postfix form. Postfix means the operator comes after the value.

\`\`\`go
i := 0

i++          // fine
i--          // fine

j := i++     // compile error
a[i] = i++   // compile error
\`\`\`

Go has no prefix form. Prefix means the operator comes before the value:

\`\`\`go
++i // compile error
--i // compile error
\`\`\`

## Why Go allows only the statement form

In C, \`a[i] = i++\` has undefined behaviour. Undefined behaviour means the language does not define the result. You cannot tell if the index uses the old value or the new value. Go removes this bug. Go makes the increment its own statement.

The cost is small. When you need the old value first, write the steps clearly:

\`\`\`go
old := i
i++
fmt.Println(old, i)
\`\`\`

## How to use \`++\` in a loop

Use \`++\` most often in a counting loop. A counting loop repeats code and counts each repeat:

\`\`\`go
for i := 0; i < 3; i++ {
    fmt.Println(i)
}
\`\`\`

Go has no \`while\` loop. Use \`for\` instead. \`i++\` sits in the post statement. The post statement runs after each loop pass. One loop pass is one run of the loop body.

## What types \`++\` and \`--\` work on

\`++\` and \`--\` need a numeric value. A numeric value is a number. A \`string\` or a struct cannot use \`++\` or \`--\`.

\`\`\`go
name := "go"
name++ // compile error
\`\`\`

\`++\` and \`--\` do work on floats and on named numeric types. A named numeric type is a numeric type that you define yourself:

\`\`\`go
price := 9.99
price++ // 10.99, legal but rarely what you want

type Counter int
var c Counter
c++ // works, c is now 1
\`\`\`

For money, adding one is almost never what you mean. Use \`++\` in loops.

> **Gotcha:** \`i++\` cannot appear inside a function call. \`fmt.Println(i++)\` does not compile. An argument is a value you pass to a function. The argument list needs a value. The statement \`i++\` does not produce a value. Write the increment first. Then print.

## When to use \`i += 1\` and when to use \`i++\`

Idiomatic Go means normal Go style. Use \`i += 1\` when the add-one step is part of your main logic. Use \`i++\` for loop counters. Both forms compile. Pick the form that reads better in the code around it.

Split a line that does two actions at once. Go syntax already forces this for \`++\`. Do the same for assignments that read a value, change the value, and store the value somewhere else. The extra line costs less than the bug.`,
    exercise: `Write code that does these steps. Start with \`retries := 0\`.

1. Add one to \`retries\` two times.
2. Subtract one from \`retries\` one time.
3. Print \`Retries: 1\`.

\`\`\`
Expected output:
Retries: 1
\`\`\`

Each \`++\` and \`--\` goes on its own line.`,
    hints: [
      "Use `retries++` on its own line for each add-one step.",
      "Do not write `++retries`. Go has no prefix form.",
      "Print with `fmt.Println(\"Retries:\", retries)`.",
    ],
    keyTakeaway:
      "`++` and `--` are postfix statements, not expressions, so you cannot put them inside another expression like `a[i++]`.",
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

Operator precedence decides what runs first in an expression. An expression has more than one operator. A binary operator works on two values. Go has **five levels** for binary operators. C has fifteen levels. The smaller table helps you read Go code.

## What the five levels are

| Level | Operators | Notes |
| :--- | :--- | :--- |
| 5 | \`*\` \`/\` \`%\` \`<<\` \`>>\` \`&\` \`&^\` | multiplication and bit grouping |
| 4 | \`+\` \`-\` \`|\` \`^\` | addition and bit adding |
| 3 | \`==\` \`!=\` \`<\` \`<=\` \`>\` \`>=\` | comparisons |
| 2 | \`&&\` | logical AND |
| 1 | \`||\` | logical OR |

Go calculates operators on the same level from left to right. The table lists the highest level first:

\`\`\`go
2 + 3*4      // 14, not 20
(2 + 3) * 4  // 20
true || false && false // true
\`\`\`

## How \`&&\` and \`||\` group

\`&&\` sits one level above \`||\`. Binds tighter means groups first and runs first. \`&&\` groups first:

\`\`\`go
true || (false && false) // true || false -> true
\`\`\`

This grouping matches normal English in most cases. "A or B and C" usually means "A or (B and C)".

## How to use parentheses

Precedence tables cause bugs in every language. Go has few levels. Do not make the reader remember the levels:

\`\`\`go
// Hard to read, even if correct
if isAdmin || isOwner && !suspended { }

// Obvious
if isAdmin || (isOwner && !suspended) { }
\`\`\`

Parentheses cost nothing at runtime. Runtime is the time your code runs. The compiler removes the parentheses. A compiler turns your code into a program you can run. Use parentheses whenever two different operators meet.

## Common mistake with precedence

Comparisons sit above \`&&\`. Above means a higher level, so comparisons run first. This is what you want:

\`\`\`go
if age >= 18 && hasTicket { } // (age >= 18) && hasTicket
\`\`\`

Bitwise operators also sit above comparisons. Bitwise operators work on bits:

\`\`\`go
if flags&PermWrite != 0 { } // (flags & PermWrite) != 0, correct
\`\`\`

This works because \`&\` is level 5 and \`!=\` is level 3. Many people read this code as wrong. Add parentheses here to help the next reader.`,
    exercise: `Write code that calculates three expressions and prints the results on one line:

1. \`2 + 3*4\`
2. \`(2 + 3) * 4\`
3. \`true || false && false\`

\`\`\`
Expected output:
a=14 b=20 c=true
\`\`\`

Work out the grouping for the third expression before you run the code.`,
    hints: [
      "Use precedence: `*` runs before `+`, so calculate `3*4` first.",
      "Parentheses run first, so calculate `2 + 3` inside the parentheses first.",
      "Write `c := true || false && false`.",
    ],
    keyTakeaway:
      "Go has five levels for binary operators, `*` and `/` run before `+` and `-` and `&&` runs before `||`, and you add parentheses when two operators meet.",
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
