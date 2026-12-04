import type { Lesson } from "@/types/curriculum";

export const MODULE_04_LESSONS: Lesson[] = [
  {
    id: "04-01",
    moduleId: "04-functions",
    title: "Function Declaration",
    slug: "function-declaration",
    explanationMarkdown: `# Function Declaration

You have typed the same three lines in two places, and a third copy is coming. That is when a function earns its name. In Go, \`func\` is the only way to package a block of work, and the signature tells the reader what goes in and what comes back.

\`\`\`go
func square(n int) int {
    return n * n
}

fmt.Println(square(6)) // 36
\`\`\`

Read it left to right: \`func\`, the name, the parameters, the return type, then the body.

## The signature reads like a sentence

\`n int\` means "n is an int". The name comes first because Go reads every declaration as name-then-type, the same as \`var count int\`. Once that clicks, the standard library signatures stop looking like noise.

\`\`\`go
func greet(name string) string {
    return "Hello, " + name
}
\`\`\`

A function with no result simply stops after the parameter list: \`func log(msg string)\`.

## One name, one function

Go has no overloading. You cannot declare two \`square\` functions and let the compiler pick one by argument type.

\`\`\`go
func square(n int) int         { return n * n }
func square(n float64) float64 { return n * n } // compile error
\`\`\`

The error is \`square redeclared in this block\`. This is a deliberate trade. With overloading, a call like \`square(x)\` can hide a conversion, and you have to read three signatures to know which one runs. Go makes you pick a different name. If you truly need both, write \`squareInt\` and \`squareFloat\`.

## main is a function too

\`main\` takes no parameters and returns nothing. The runtime calls it. Nothing else in your package runs unless something calls it.

Go does not care about order within a package. \`main\` can sit at the top of the file and call helpers declared below it. Put the code a reader wants first at the top of the file.

> **Gotcha:** a named function can only be declared at package level. You cannot nest one inside another function. When you need a helper that uses local variables, you need a function literal, which comes later in this module.

## A function should do one thing

If the body needs three levels of indentation, the reader is already lost. Split it. A function that needs a comment to explain what it returns should probably be two functions.

**The practical rule:** name the function with a verb, keep the parameter list short, and return early instead of nesting. The signature is the contract, so make it readable on its own.`,
    exercise: `A teammate wrote a small helper that squares a number. Before it goes into the shared package, you need to prove it runs and that you can write it yourself.

1. Run the file. It prints \`36\`.
2. Delete the body of \`square\` and retype it as one line: \`return n * n\`.
3. Change the call in \`main\` to \`square(7)\` and run it. The output becomes \`49\`.
4. Change the call back to \`square(6)\` so the file ends in a passing state.

\`\`\`
Expected output:
36
\`\`\``,
    hints: [
      "The name goes first and the type goes after it, so the parameter is `n int`, not `int n`.",
      "The return type sits between the closing parenthesis and the opening brace.",
      "`main` calls it with `fmt.Println(square(6))`, and `square` returns `n * n`.",
    ],
    keyTakeaway:
      "A Go signature puts the name first and the type second, and a package can only hold one function per name. Overloading does not exist.",
    starterCode: `package main

import "fmt"

func square(n int) int {
	return n * n
}

func main() {
	fmt.Println(square(6))
}
`,
    solutionCode: `package main

import "fmt"

func square(n int) int {
	return n * n
}

func main() {
	fmt.Println(square(6))
}
`,
    tests: [
      { id: "t1", description: "Prints 36", type: "stdout_exact", expected: "36" },
    ],
  },
  {
    id: "04-02",
    moduleId: "04-functions",
    title: "Function Parameters",
    slug: "function-parameters",
    explanationMarkdown: `# Function Parameters

Every call crosses a boundary. The caller has values, the function has names, and Go copies the values across that boundary. Knowing the copy happens explains a whole family of "why did my change disappear" bugs.

\`\`\`go
func add(a, b int) int {
    return a + b
}

func formatPort(host string, port int, tls bool) string {
    scheme := "http"
    if tls {
        scheme = "https"
    }
    return fmt.Sprintf("%s://%s:%d", scheme, host, port)
}
\`\`\`

Two shapes to notice: \`a, b int\` shares one type annotation, and a mixed list names every type.

## Arguments are copies

\`\`\`go
func bump(n int) {
    n++
}

x := 1
bump(x)
fmt.Println(x) // 1
\`\`\`

\`n\` is a copy. Changing it changes nothing the caller can see. The same holds for structs and arrays. Slices and maps feel different because they hold a pointer to shared data inside, and that is a later module.

The copy is why a Go call site has no hidden action. A function cannot quietly rewrite your variable unless you hand it an address.

## Shared types are grouped

\`func add(a, b int)\` is not a special rule. It is the same grammar as \`var a, b int\`. Grouping only works for consecutive parameters of the same type.

\`\`\`go
func f(a int, b string, c int) // two separate int parameters
\`\`\`

> **Gotcha:** you cannot write \`func f(a, c int, b string)\` to mean "a and c are ints". Once a type appears, that group closes. Non-adjacent parameters each need their own annotation.

## The parameter list is documentation

\`formatPort(host string, port int, tls bool) string\` tells you the order at a glance, and the call \`formatPort("api.internal", 443, true)\` reads like a sentence.

Go has no default arguments and no named arguments at the call site. That means a long boolean list gets unreadable fast: \`connect(host, 30, true, false, true)\` says nothing to the next reader. When you reach three booleans, group them into a small config struct instead.

## Fewer parameters is better

Each parameter is one more thing the caller has to get right. Three is comfortable. Five is a warning. Eight means the function is doing too much and should be split.

**The practical rule:** pass values, keep the list short, and order the parameters the way a sentence would say them. If a call site needs a comment to explain the third argument, the signature is the problem.`,
    exercise: `The config printer below builds a URL from a host, a port, and a TLS flag. You are about to copy it into a real service, so you need to be sure you understand the parameter list.

1. Run the file. Note that the scheme comes from the \`tls\` bool, not from the host string.
2. Change the call to \`formatPort("api.internal", 443, false)\` and run it. The output becomes \`http://api.internal:443\`.
3. Change the call back to \`true\` so the file ends on the https case.

\`\`\`
Expected output:
https://api.internal:443
\`\`\``,
    hints: [
      "`tls` is a bool, so `if tls` is the whole test. No comparison against `true` is needed.",
      "Build the string with `fmt.Sprintf(\"%s://%s:%d\", scheme, host, port)`.",
      "Call it with `formatPort(\"api.internal\", 443, true)` to get the https line.",
    ],
    keyTakeaway:
      "Every argument is copied into the function, and consecutive parameters can share one type annotation. The parameter list is the contract the caller reads first.",
    starterCode: `package main

import "fmt"

func formatPort(host string, port int, tls bool) string {
	scheme := "http"
	if tls {
		scheme = "https"
	}
	return fmt.Sprintf("%s://%s:%d", scheme, host, port)
}

func main() {
	fmt.Println(formatPort("api.internal", 443, true))
}
`,
    solutionCode: `package main

import "fmt"

func formatPort(host string, port int, tls bool) string {
	scheme := "http"
	if tls {
		scheme = "https"
	}
	return fmt.Sprintf("%s://%s:%d", scheme, host, port)
}

func main() {
	fmt.Println(formatPort("api.internal", 443, true))
}
`,
    tests: [
      {
        id: "t1",
        description: "Formats https://api.internal:443",
        type: "stdout_exact",
        expected: "https://api.internal:443",
      },
    ],
  },
  {
    id: "04-03",
    moduleId: "04-functions",
    title: "Return Values",
    slug: "return-values",
    explanationMarkdown: `# Return Values

A function that computes something has to hand the answer back. \`return\` does two jobs at once: it sends the value to the caller, and it ends the function right there.

\`\`\`go
func clamp(val, min, max int) int {
    if val < min {
        return min
    }
    if val > max {
        return max
    }
    return val
}
\`\`\`

Three exits, one for each case. Only one of them runs.

## Every path needs a return

If a function declares a result type, the compiler checks that every path reaches a \`return\`. Miss one and the build fails with \`missing return\`.

\`\`\`go
func abs(n int) int {
    if n < 0 {
        return -n
    }
    // compile error: missing return
}
\`\`\`

Go does not quietly return a zero value. That is on purpose. A silent \`0\` from a forgotten branch is much harder to find than a compile error.

## return ends the function immediately

Nothing after a \`return\` in the same block runs. That is what makes guard clauses work:

\`\`\`go
func price(user User, item Item) int {
    if !user.Active {
        return 0
    }
    if item.Stock == 0 {
        return 0
    }
    return item.Cost
}
\`\`\`

The alternative is a nest of \`if\` blocks with the real work pushed four tabs to the right. Guards keep the happy path at the left margin, where the eye can find it.

> **Why it matters:** the final \`return val\` in \`clamp\` is the one people forget. The two \`if\` statements cover the edges, and the fall-through covers everything in between. Delete it and the function stops compiling.

## A function with no result returns nothing

\`func log(msg string)\` has no result type. You can still write a bare \`return\` inside it to leave early, and that is legal.

A function with no result cannot be used as a value. \`x := log("hi")\` is a compile error, because there is nothing to assign.

## Return one value or several

One result needs no parentheses. Two or more need them, and that is the next lesson.

**The practical rule:** handle the bad cases at the top with guards, and leave the real answer on the last line. A reader should find the result without reading the whole body.`,
    exercise: `A dashboard gauge must never read past 100 or below 0. \`clamp\` is the guard that keeps it in range, so you need to be sure every branch does its job.

1. Trace \`clamp(150, 0, 100)\` by hand. Which \`if\` fires, and which \`return\` runs?
2. Run the file. It prints \`100\`, not \`150\`.
3. Change the call to \`clamp(50, 0, 100)\` and run it. It prints \`50\`.
4. Change the call to \`clamp(-5, 0, 100)\` and run it. It prints \`0\`.
5. Set the call back to \`clamp(150, 0, 100)\`.

\`\`\`
Expected output:
100
\`\`\``,
    hints: [
      "The first branch compares against the minimum, the second against the maximum, and the last line handles everything in between.",
      "Each branch returns a value on the spot, so no `else` is needed.",
      "`clamp(150, 0, 100)` hits `if val > max` and returns `max`, which is `100`.",
    ],
    keyTakeaway:
      "A function with a result type must return on every path. Guard clauses let the edge cases exit early so the normal answer stays on the last line.",
    starterCode: `package main

import "fmt"

func clamp(val, min, max int) int {
	if val < min {
		return min
	}
	if val > max {
		return max
	}
	return val
}

func main() {
	fmt.Println(clamp(150, 0, 100))
}
`,
    solutionCode: `package main

import "fmt"

func clamp(val, min, max int) int {
	if val < min {
		return min
	}
	if val > max {
		return max
	}
	return val
}

func main() {
	fmt.Println(clamp(150, 0, 100))
}
`,
    tests: [
      { id: "t1", description: "Clamps 150 to 100", type: "stdout_exact", expected: "100" },
    ],
  },
  {
    id: "04-04",
    moduleId: "04-functions",
    title: "Multiple Return Values",
    slug: "multiple-return-values",
    explanationMarkdown: `# Multiple Return Values

You wrote a function to parse a number, and now the caller needs two things: the number, and whether the text was valid. In many languages you build a small class or pass an out parameter. Go returns both values directly.

\`\`\`go
func divMod(a, b int) (int, int) {
    return a / b, a % b
}

q, r := divMod(17, 5)
fmt.Printf("q=%d r=%d\\n", q, r) // q=3 r=2
\`\`\`

## The signature lists the results in order

\`(int, int)\` means two ints: first the quotient, then the remainder. Parentheses are required as soon as there is more than one result.

The \`return\` statement must supply the same number of values in the same order. \`return a / b\` on its own is a compile error: \`not enough return values\`.

## The caller decides what to keep

\`\`\`go
q, _ := divMod(17, 5) // keep the quotient, drop the remainder
\`\`\`

\`_\` is the blank identifier. It says "I know a value is here and I am choosing to drop it". You cannot drop it by writing \`q := divMod(17, 5)\`; that is a compile error: \`assignment mismatch: 1 variable but divMod returns 2 values\`.

> **Gotcha:** \`fmt.Println(divMod(17, 5))\` works because both results expand into the variadic parameter, and prints \`3 2\`. But \`fmt.Printf("%d %d\\n", divMod(17, 5))\` does not compile, because the first result would have to be the format string. Assign first, then print.

## (value, error) is the same feature

This is the pattern you will see in almost every package:

\`\`\`go
func parseAge(s string) (int, error) {
    n, err := strconv.Atoi(s)
    if err != nil {
        return 0, fmt.Errorf("age %q: %w", s, err)
    }
    return n, nil
}
\`\`\`

The error goes last by convention. The caller checks it first. Nothing in the language forces the check, but every reviewer and linter will.

The zero value is part of the pattern too. When parsing fails you return \`0, err\`, not a half-built number. A caller that ignores the error must not be able to use a value that looks valid.

**The practical rule:** return the answer and the reason it failed. Put the error last, and never return a bare \`bool\` when the caller will need to know why it failed.`,
    exercise: `You are splitting a bill and need both the per-person amount and the leftover cents. \`divMod\` gives you both in one call.

1. Run the file. It prints \`q=3 r=2\`.
2. Change the second argument to \`4\` and run it. It prints \`q=4 r=1\`. Change it back to \`5\`.
3. Replace the two-variable line with \`q := divMod(17, 5)\` and read the compile error. Then put the two variables back.

\`\`\`
Expected output:
q=3 r=2
\`\`\``,
    hints: [
      "Two results need parentheses in the signature: `(int, int)`.",
      "The return statement supplies both values in order: `return a / b, a % b`.",
      "Unpack at the call site with `q, r := divMod(17, 5)` and print with `fmt.Printf(\"q=%d r=%d\\\\n\", q, r)`.",
    ],
    keyTakeaway:
      "A function can return several values, and the caller must receive them all or mark the ones it drops with `_`. This feature is the base of the `(value, error)` pattern.",
    starterCode: `package main

import "fmt"

func divMod(a, b int) (int, int) {
	return a / b, a % b
}

func main() {
	q, r := divMod(17, 5)
	fmt.Printf("q=%d r=%d\\n", q, r)
}
`,
    solutionCode: `package main

import "fmt"

func divMod(a, b int) (int, int) {
	return a / b, a % b
}

func main() {
	q, r := divMod(17, 5)
	fmt.Printf("q=%d r=%d\\n", q, r)
}
`,
    tests: [
      { id: "t1", description: "Prints q=3 r=2", type: "stdout_exact", expected: "q=3 r=2" },
    ],
  },
  {
    id: "04-05",
    moduleId: "04-functions",
    title: "Named Return Values",
    slug: "named-return-values",
    explanationMarkdown: `# Named Return Values

\`func stats(nums []int) (int, float64)\` returns two numbers and says nothing about them. Which one is the sum, and which is the average? The caller has to guess or read the body. Naming the results fixes that at no cost.

\`\`\`go
func stats(nums []int) (sum int, avg float64) {
    for _, n := range nums {
        sum += n
    }
    if len(nums) > 0 {
        avg = float64(sum) / float64(len(nums))
    }
    return sum, avg
}
\`\`\`

## The names are declared variables

\`sum\` and \`avg\` exist from the first line of the function. Their types are fixed, and their values start at the zero value: \`0\` and \`0.0\`. You assign to them. You do not declare them again.

\`\`\`go
func total(nums []int) (sum int) {
    sum := 0 // compile error: no new variables on left side of :=
    return sum
}
\`\`\`

\`sum\` already exists in this scope, so \`:=\` has nothing new to declare. Write \`sum = 0\`, or let the zero value do the work and skip the line.

## A naked return saves typing and costs clarity

A bare \`return\` sends back whatever the named results hold at that moment.

\`\`\`go
func half(n int) (result int) {
    result = n / 2
    return
}
\`\`\`

In a five-line function that is fine. In a sixty-line function, a reader who hits the bare \`return\` has to scan backwards to find where \`result\` was last set. Many Go teams ban naked returns past a handful of lines for exactly that reason.

## defer can change the result

This is the real reason the feature exists:

\`\`\`go
func counted() (n int) {
    defer func() { n++ }()
    return 5
}
\`\`\`

That function returns 6. \`return 5\` stores 5 in \`n\`, then the deferred call runs, then the caller receives the value. Wrapping an error or adjusting a result during cleanup depends on this order.

> **Why it matters:** naming the results is documentation first. If \`(int, float64)\` is ambiguous at the call site, name them. The naked return is a side effect of the feature, not the reason to use it.

**The practical rule:** name the results when the types alone do not explain them, and still write the explicit \`return sum, avg\` in anything longer than a few lines.`,
    exercise: `A metrics endpoint needs the sum and the average of a list of sample values. \`stats\` returns both, and the names in the signature are doing real work for the caller.

1. Run the file. It prints \`sum=30 avg=10.0\`.
2. Replace \`return sum, avg\` with a bare \`return\` and run it. The output does not change, because the named results already hold the values.
3. Put the explicit \`return sum, avg\` back. It is the version a reader can follow.

\`\`\`
Expected output:
sum=30 avg=10.0
\`\`\``,
    hints: [
      "Named results are ordinary variables that start at the zero value, so `sum` starts at `0` and `avg` at `0.0`.",
      "A bare `return` sends back whatever the named variables hold at that point.",
      "Accumulate with `sum += n`, then set `avg = float64(sum) / float64(len(nums))` and return both names.",
    ],
    keyTakeaway:
      "Naming results documents the signature and lets `defer` change what the caller receives. Keep the explicit return anyway, because a naked return hides where the values were set.",
    starterCode: `package main

import "fmt"

func stats(nums []int) (sum int, avg float64) {
	for _, n := range nums {
		sum += n
	}
	if len(nums) > 0 {
		avg = float64(sum) / float64(len(nums))
	}
	return sum, avg
}

func main() {
	s, a := stats([]int{5, 10, 15})
	fmt.Printf("sum=%d avg=%.1f\\n", s, a)
}
`,
    solutionCode: `package main

import "fmt"

func stats(nums []int) (sum int, avg float64) {
	for _, n := range nums {
		sum += n
	}
	if len(nums) > 0 {
		avg = float64(sum) / float64(len(nums))
	}
	return sum, avg
}

func main() {
	s, a := stats([]int{5, 10, 15})
	fmt.Printf("sum=%d avg=%.1f\\n", s, a)
}
`,
    tests: [
      { id: "t1", description: "Prints sum=30 avg=10.0", type: "stdout_exact", expected: "sum=30 avg=10.0" },
    ],
  },
  {
    id: "04-06",
    moduleId: "04-functions",
    title: "Variadic Functions",
    slug: "variadic-functions",
    explanationMarkdown: `# Variadic Functions

A log helper that takes one message is too narrow. One that takes a fixed five is useless. You want "any number of values", and Go writes that with three dots.

\`\`\`go
func sumAll(nums ...int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}

sumAll(1, 2, 3) // 6
sumAll()        // 0
\`\`\`

## Inside, it is a plain slice

\`nums\` has type \`[]int\`. \`len(nums)\`, \`range\`, and indexing all work exactly as they do on any other slice.

\`\`\`go
func count(nums ...int) int {
    return len(nums)
}
\`\`\`

That is also why a variadic function can pass its slice straight to another function that wants a slice. Nothing is special about the value once it is inside.

## The spread operator

When you already have a slice, put \`...\` after it at the call site:

\`\`\`go
extra := []int{10, 20}
sumAll(extra...) // 30
\`\`\`

Without the dots the call does not compile: \`cannot use extra (variable of type []int) as int value in argument to sumAll\`. The compiler wanted one int and you handed it a slice.

> **Gotcha:** \`sumAll(extra...)\` does not copy the slice. \`nums\` inside the function shares the same backing array, so \`nums[0] = 99\` also changes \`extra[0]\`. Append to it and you may write into the caller's spare capacity.

## Only the last parameter can be variadic

\`func f(nums ...int, label string)\` does not compile, and neither does a function with two variadic parameters. The parser has no way to tell where the open list ends and the next argument begins.

Put the fixed parameters first and the variadic one last: \`func logf(level string, args ...any)\`.

## A call with no arguments is legal

\`sumAll()\` compiles and returns 0, because the loop runs zero times over a slice of length zero. That is why \`total := 0\` is the right start. Writing \`total := nums[0]\` would panic on an empty call.

**The practical rule:** use \`...T\` when the count is genuinely open. If the caller always has a collection in hand, take a \`[]T\` and the call site needs no dots.`,
    exercise: `A billing job sums line items, and the number of items changes per run. \`sumAll\` has to accept three values one day and a slice the next.

1. Run the file. It prints \`6\`, then \`30\`.
2. Add \`fmt.Println(sumAll())\` and run it. It prints \`0\` on its own line, because the loop runs zero times. Remove that line.
3. Delete the \`...\` from \`sumAll(extra...)\` and read the compile error. Put it back so the file builds.

\`\`\`
Expected output:
6
30
\`\`\``,
    hints: [
      "`...int` means zero or more ints, and inside the function the parameter is a normal `[]int`.",
      "Spread a slice at the call site by putting `...` after it: `sumAll(extra...)`.",
      "`sumAll(1, 2, 3)` returns `6`, and `sumAll([]int{10, 20}...)` returns `30`.",
    ],
    keyTakeaway:
      "A variadic parameter is a slice inside the function and an open argument list at the call site. Use `slice...` to pass an existing slice, and remember it shares the caller's data.",
    starterCode: `package main

import "fmt"

func sumAll(nums ...int) int {
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}

func main() {
	extra := []int{10, 20}
	fmt.Println(sumAll(1, 2, 3))
	fmt.Println(sumAll(extra...))
}
`,
    solutionCode: `package main

import "fmt"

func sumAll(nums ...int) int {
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}

func main() {
	extra := []int{10, 20}
	fmt.Println(sumAll(1, 2, 3))
	fmt.Println(sumAll(extra...))
}
`,
    tests: [
      { id: "t1", description: "Prints 6 and 30", type: "stdout_contains", expected: "6\n30" },
    ],
  },
  {
    id: "04-07",
    moduleId: "04-functions",
    title: "Anonymous Functions",
    slug: "anonymous-functions",
    explanationMarkdown: `# Anonymous Functions

Sometimes a function is used once, right where it is needed. Giving it a package-level name adds a jump for the reader and forces you to invent a name that says nothing.

\`\`\`go
res := func(a, b int) int {
    return a * b
}(3, 7)

fmt.Println("Result:", res) // Result: 21
\`\`\`

Notice the trailing \`(3, 7)\`. That is the call.

## The literal is a value

\`func(a, b int) int { ... }\` is an expression, not a declaration. It has the type \`func(int, int) int\`, and you can assign it, store it, pass it, or call it on the spot.

A declaration starts with \`func name(...)\`. A literal starts with \`func(...)\` and has no name after the keyword. That missing name is the whole difference.

## Why the trailing parentheses matter

That snippet has two steps: build the function, then call it. The parentheses at the end are the second step.

\`\`\`go
f := func() int { return 1 }

fmt.Println(f)   // 0x49b3c0, the function itself
fmt.Println(f()) // 1, the result of calling it

g := func() int { return 1 }()
// g is 1, because the literal was called
\`\`\`

Drop the final pair and you keep the function itself. Printing it shows an address like \`0x49b3c0\`, which is the usual sign that someone forgot to call it.

## The immediate call has a real use: scope

An immediately invoked literal keeps setup variables out of the rest of the body:

\`\`\`go
cfg := func() Config {
    c := DefaultConfig()
    c.Timeout = 30
    return c
}()
\`\`\`

Everything declared inside the literal disappears when it returns. Go's short declarations already keep scope small, so this appears less often than it does in JavaScript, but config builders use it.

> **Gotcha:** an anonymous function cannot call itself, because it has no name to call. For recursion you must declare the variable first, then assign: \`var fib func(int) int\`, then \`fib = func(n int) int { ... fib(n-1) ... }\`.

## When to give it a name

If the body runs past about ten lines, or you use it twice, move it out and name it. A package-level function is easier to test, and a failing test points at a name instead of a line number.

**The practical rule:** inline the function when it is short and used once. Name it the moment either of those stops being true.`,
    exercise: `You need a one-off calculation inside \`main\` and no other code will ever call it. A function literal is the right size for the job.

1. Run the file. It prints \`Result: 21\`.
2. Delete the trailing \`(3, 7)\` and run it. The output becomes a function address instead of a number. Put the parentheses back.
3. Change the arguments to \`(6, 7)\` and run it. It prints \`Result: 42\`. Change them back to \`(3, 7)\`.

\`\`\`
Expected output:
Result: 21
\`\`\``,
    hints: [
      "A function literal is written `func(params) result { ... }` with no name after `func`.",
      "To run it immediately, put the arguments in parentheses right after the closing brace.",
      "The call is `func(a, b int) int { return a * b }(3, 7)`, and the result prints as `Result: 21`.",
    ],
    keyTakeaway:
      "A function literal is a value, and the parentheses after the closing brace call it. Without them you are holding the function, not its result.",
    starterCode: `package main

import "fmt"

func main() {
	res := func(a, b int) int {
		return a * b
	}(3, 7)

	fmt.Println("Result:", res)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	res := func(a, b int) int {
		return a * b
	}(3, 7)

	fmt.Println("Result:", res)
}
`,
    tests: [
      { id: "t1", description: "Prints Result: 21", type: "stdout_exact", expected: "Result: 21" },
    ],
  },
  {
    id: "04-08",
    moduleId: "04-functions",
    title: "First-Class Functions",
    slug: "first-class-functions",
    explanationMarkdown: `# First-Class Functions

A request arrives with a command name, and you need to run the matching function. A \`switch\` works for three commands. At fifteen it becomes a wall of cases that everyone edits at the bottom. A map of functions stays one line per command.

\`\`\`go
ops := map[string]func(int, int) int{
    "add": func(a, b int) int { return a + b },
    "sub": func(a, b int) int { return a - b },
}

fmt.Printf("add=%d sub=%d\\n", ops["add"](7, 2), ops["sub"](7, 2))
// add=9 sub=5
\`\`\`

## The function type is the value type

\`func(int, int) int\` is a type, just like \`int\` or \`string\`. The map key is a \`string\` and the value is that type. Functions can sit anywhere a value sits: map values, slice elements, struct fields, channel messages.

## Call through the lookup

\`ops["add"](7, 2)\` reads left to right: index the map, then call the result. The syntax looks odd the first time because it has two sets of parentheses.

A missing key returns the zero value of the function type, which is \`nil\`. Calling \`nil\` panics with \`invalid memory address or nil pointer dereference\`. Check before you call:

\`\`\`go
fn, ok := ops["div"]
if !ok {
    fmt.Println("unknown command")
    return
}
fn(7, 2)
\`\`\`

## Functions only compare to nil

\`ops["add"] == ops["sub"]\` does not compile. Functions are not comparable, for the same reason slices and maps are not: there is no useful definition of equality. You can test against \`nil\`, and that is all.

> **Why it matters:** a dispatch table turns a long switch into data. Adding a command is one line, and every supported name is visible in one place instead of scattered across cases.

## The table is easy to extend

Handlers can register themselves from \`init\` functions in other files, and the map is full before \`main\` runs. That is how plugin-style registries work in Go without a framework.

**The practical rule:** use a function map when the set of operations is data you want to list and grow, and a switch when there are two or three cases and the branches read better as a short list.`,
    exercise: `You are writing a tiny calculator command dispatcher. The command name comes from the outside world, so the lookup has to be safe.

1. Run the file. It prints \`add=9 sub=5\`.
2. Add a \`"mul"\` entry to the map and print \`ops["mul"](7, 2)\` on a temporary line. It prints \`14\`. Remove that line and the entry.
3. Look up a key that does not exist: \`fn, ok := ops["div"]\`, then print \`ok\` and \`fn == nil\`. You get \`false\` and \`true\`. Remove both prints before you finish.

\`\`\`
Expected output:
add=9 sub=5
\`\`\``,
    hints: [
      "A map of functions spells the value type out: `map[string]func(int, int) int`.",
      "Index the map first, then call the result: `ops[\"add\"](7, 2)`.",
      "Check a missing key with `fn, ok := ops[\"div\"]` before calling `fn`, because a missing key gives a nil function.",
    ],
    keyTakeaway:
      "Functions are values, so you can put them in a map and dispatch by name. A missing key gives a nil function, so check it before you call.",
    starterCode: `package main

import "fmt"

func main() {
	ops := map[string]func(int, int) int{
		"add": func(a, b int) int { return a + b },
		"sub": func(a, b int) int { return a - b },
	}

	fmt.Printf("add=%d sub=%d\\n", ops["add"](7, 2), ops["sub"](7, 2))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ops := map[string]func(int, int) int{
		"add": func(a, b int) int { return a + b },
		"sub": func(a, b int) int { return a - b },
	}

	fmt.Printf("add=%d sub=%d\\n", ops["add"](7, 2), ops["sub"](7, 2))
}
`,
    tests: [
      { id: "t1", description: "Prints add=9 sub=5", type: "stdout_exact", expected: "add=9 sub=5" },
    ],
  },
  {
    id: "04-09",
    moduleId: "04-functions",
    title: "Higher-Order Functions",
    slug: "higher-order-functions",
    explanationMarkdown: `# Higher-Order Functions

You have three functions that filter a slice. One keeps even numbers, one keeps prices above 100, one keeps active users. The loop is copied three times, so a bug in the loop has to be fixed in three places. Pass the condition in instead.

\`\`\`go
func filterInts(nums []int, keep func(int) bool) []int {
    var out []int
    for _, n := range nums {
        if keep(n) {
            out = append(out, n)
        }
    }
    return out
}

evens := filterInts([]int{1, 2, 3, 4, 5, 6}, func(n int) bool {
    return n%2 == 0
})
\`\`\`

## The function is just another parameter

\`keep func(int) bool\` reads as "a function that takes an int and answers true or false". Once you can read the type out loud, the signature stops looking strange.

The loop knows nothing about even numbers. It knows how to walk a slice and ask a question. If the type still looks strange, read it as three parts: input, output, and the fact that it is a function at all.

## The caller writes the rule

\`\`\`go
ages := []int{12, 18, 30}
adults := filterInts(ages, func(age int) bool {
    return age >= 18
})
\`\`\`

The rule sits next to the data it applies to. The traversal lives in one place and is tested once.

## Higher-order does not mean clever

Go uses higher-order functions in the standard library: \`sort.Slice\`, \`strings.Map\`, and \`http.Handler\` middleware. But a chain of five of them is harder to step through than a plain loop. Many Go teams write the loop and keep the call site obvious.

> **Gotcha:** \`var out []int\` stays nil when nothing matches. It prints as \`[]\`, so a test on the printed value looks fine, but \`out == nil\` is true and \`json.Marshal\` turns it into \`null\`. Return \`[]int{}\` when the caller needs a real empty slice.

## Printing hides the nil slice

That last point catches people because \`fmt.Println\` shows \`[]\` for both a nil slice and an empty one. Use \`len(out)\` or a nil check when the difference matters.

**The practical rule:** extract the loop when the rule inside it changes more often than the loop does. If the rule is fixed, keep the loop inline and skip the indirection.`,
    exercise: `A reporting job needs the even numbers out of a batch of readings. \`filterInts\` keeps the loop in one place and takes the rule as an argument.

1. Run the file. It prints \`[2 4 6]\`.
2. Change the rule to \`n > 3\` and run it. It prints \`[4 5 6]\`. Change it back to \`n%2 == 0\`.
3. Change the rule to \`n > 100\` and run it. It prints \`[]\`, because nothing matches. Change it back.

\`\`\`
Expected output:
[2 4 6]
\`\`\``,
    hints: [
      "The second parameter has type `func(int) bool`, so the caller supplies the condition, not the loop.",
      "Write the rule as a function literal: `func(n int) bool { return n%2 == 0 }`.",
      "Pass the slice and the literal to `filterInts`, then print the result with `fmt.Println(evens)`.",
    ],
    keyTakeaway:
      "A higher-order function takes behaviour as a parameter, so the loop is written once and the rule changes at the call site.",
    starterCode: `package main

import "fmt"

func filterInts(nums []int, keep func(int) bool) []int {
	var out []int
	for _, n := range nums {
		if keep(n) {
			out = append(out, n)
		}
	}
	return out
}

func main() {
	evens := filterInts([]int{1, 2, 3, 4, 5, 6}, func(n int) bool {
		return n%2 == 0
	})
	fmt.Println(evens)
}
`,
    solutionCode: `package main

import "fmt"

func filterInts(nums []int, keep func(int) bool) []int {
	var out []int
	for _, n := range nums {
		if keep(n) {
			out = append(out, n)
		}
	}
	return out
}

func main() {
	evens := filterInts([]int{1, 2, 3, 4, 5, 6}, func(n int) bool {
		return n%2 == 0
	})
	fmt.Println(evens)
}
`,
    tests: [
      { id: "t1", description: "Prints [2 4 6]", type: "stdout_exact", expected: "[2 4 6]" },
    ],
  },
  {
    id: "04-10",
    moduleId: "04-functions",
    title: "Closures",
    slug: "closures",
    explanationMarkdown: `# Closures

A counter needs state. A package-level variable is visible to the whole program, and any code can reset it. A closure keeps the state alive and private at the same time.

\`\`\`go
func makeCounter() func() int {
    count := 0
    return func() int {
        count++
        return count
    }
}

next := makeCounter()
fmt.Println(next(), next(), next()) // 1 2 3
\`\`\`

## The variable outlives the call

\`count\` is a local of \`makeCounter\`. Normally it would die when \`makeCounter\` returns. It survives because the returned function holds a reference to it. Go moves the variable to the heap when it escapes, and you write nothing to make that happen.

## Each closure gets its own state

\`\`\`go
a := makeCounter()
b := makeCounter()
fmt.Println(a(), a(), b()) // 1 2 1
\`\`\`

Two calls to the factory produce two separate \`count\` variables. That is the difference between a closure and a global. The state belongs to the function value, and nothing outside can reach it.

## The loop variable trap

Before Go 1.22, every closure created inside a loop shared the same loop variable:

\`\`\`go
for _, v := range items {
    go func() { fmt.Println(v) }()
}
\`\`\`

On old toolchains those goroutines all print the last item. Go 1.22 gives each iteration its own \`v\`, so the snippet above is correct now. In older code you will still see \`v := v\` as the first line of the loop body. That line was the fix, and it is harmless on newer versions.

> **Why it matters:** closures are how you build stateful helpers without globals. Rate limiters, memo caches, and request-scoped loggers are all a function plus a small piece of captured state.

## Keep the captured state small

A closure that captures a database handle, a config, and three counters is a struct that refuses to admit what it is. When the captured state grows past a couple of values, write a struct with methods. It is easier to test and easier to read.

**The practical rule:** capture what the function needs and nothing more. A good closure feels like a small object with one method.`,
    exercise: `A page counter has to hand out the next number on each call, and no other code should be able to reset it. \`makeCounter\` builds that counter and hides its state.

1. Run the file. It prints \`1 2 3\` on one line, left to right.
2. Add \`other := makeCounter()\` and print \`other()\` once. It prints \`1\`, not \`4\`, because each closure has its own \`count\`. Remove both lines.
3. Confirm that the three calls in the existing line run in order, which is why the output counts up.

\`\`\`
Expected output:
1 2 3
\`\`\``,
    hints: [
      "The returned function captures `count`, so the variable lives as long as the function value does.",
      "Increment before you return, otherwise the first call prints `0`.",
      "Inside the returned literal, write `count++` and then `return count`, and call `makeCounter()` once to get `next`.",
    ],
    keyTakeaway:
      "A closure keeps a reference to a variable declared outside its body. The variable survives the outer call and stays private to that function value.",
    starterCode: `package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	next := makeCounter()
	fmt.Println(next(), next(), next())
}
`,
    solutionCode: `package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	next := makeCounter()
	fmt.Println(next(), next(), next())
}
`,
    tests: [
      { id: "t1", description: "Prints 1 2 3", type: "stdout_exact", expected: "1 2 3" },
    ],
  },
  {
    id: "04-11",
    moduleId: "04-functions",
    title: "Recursive Functions",
    slug: "recursive-functions",
    explanationMarkdown: `# Recursive Functions

Some data is defined in terms of itself. A directory contains directories. A JSON value contains JSON values. A comment has replies, and each reply has replies. A recursive function matches that shape directly.

\`\`\`go
func factorial(n int) int {
    if n <= 1 {
        return 1
    }
    return n * factorial(n-1)
}

fmt.Println(factorial(5)) // 120
\`\`\`

## The base case is the exit

Every recursive function needs a case that returns without calling itself. Without one, the calls stack up until the runtime stops the program:

\`\`\`
runtime: goroutine stack exceeds 1000000000-byte limit
fatal error: stack overflow
\`\`\`

That looks like a crash because it is one. There is no recover from a stack overflow.

## The recursive call must shrink the problem

\`factorial(n-1)\` moves one step closer to the base case. If you write \`factorial(n)\`, the program never gets there. Before you run a recursive function, ask what makes the next call smaller.

\`\`\`go
func countdown(n int) {
    if n == 0 {
        return
    }
    fmt.Println(n)
    countdown(n - 1)
}
\`\`\`

## Recursion and loops trade places

Any recursion can be rewritten as a loop with an explicit stack. Sometimes the loop is clearer, and sometimes it is much worse. Walking a tree with a loop means managing a stack yourself. The recursive version is six lines.

The cost is real. Each call takes a frame, and Go does not optimize tail calls. A function that looks tail recursive still grows the stack. Recursing a million levels deep on untrusted input can take the process down.

A directory walk is the case where recursion wins. The data is a tree, and the function follows the tree one level at a time. Rewriting that as a loop means carrying your own list of pending directories, which is more code and more places to get it wrong.

> **Gotcha:** recursion depth is limited by memory, not by a fixed counter. Code that works on your test data can still crash on a deep production tree. Cap the depth when the input comes from outside.

**The practical rule:** use recursion when the data is recursive, and a loop when you are counting. If the depth is unbounded, add a limit.`,
    exercise: `A pricing job needs factorials for a combinatorics report. This is the smallest useful recursion: one base case and one step that shrinks.

1. Run the file. It prints \`120\`.
2. Change the call to \`factorial(0)\` and run it. It prints \`1\`, which comes from the base case. Change it to \`factorial(3)\` and run it: \`6\`.
3. Delete the base case and run it. The process dies with a stack overflow. Put the base case back and restore the call to \`factorial(5)\`.

\`\`\`
Expected output:
120
\`\`\``,
    hints: [
      "Every recursive function needs a base case that returns without calling itself.",
      "The step must move toward the base case, so the call is `factorial(n-1)`.",
      "Base case: `if n <= 1 { return 1 }`. Then `return n * factorial(n-1)`.",
    ],
    keyTakeaway:
      "Recursion needs a base case and a step that always gets closer to it. Go does not optimize tail calls, so deep recursion still costs stack.",
    starterCode: `package main

import "fmt"

func factorial(n int) int {
	if n <= 1 {
		return 1
	}
	return n * factorial(n-1)
}

func main() {
	fmt.Println(factorial(5))
}
`,
    solutionCode: `package main

import "fmt"

func factorial(n int) int {
	if n <= 1 {
		return 1
	}
	return n * factorial(n-1)
}

func main() {
	fmt.Println(factorial(5))
}
`,
    tests: [
      { id: "t1", description: "Prints 120", type: "stdout_exact", expected: "120" },
    ],
  },
  {
    id: "04-12",
    moduleId: "04-functions",
    title: "Function Types",
    slug: "function-types",
    explanationMarkdown: `# Function Types

\`func(string) string\` in a signature is noise when it appears five times, and it never says what the function is for. A named type fixes both problems with one line.

\`\`\`go
type Transformer func(string) string

func apply(s string, fn Transformer) string {
    return fn(s)
}

fmt.Println(apply("go", strings.ToUpper)) // GO
\`\`\`

## A named type is still the same type

\`Transformer\` has the underlying type \`func(string) string\`. A plain function value can be passed where a \`Transformer\` is expected, and a \`Transformer\` can be passed where the raw signature is expected. You rarely need a conversion.

What you gain is a name. \`apply("go", strings.ToUpper)\` is readable, but \`func Apply(s string, fn Transformer)\` tells the next reader that the function transforms text, not just that it happens to take a string.

## The name documents intent

The standard library does this everywhere: \`http.HandlerFunc\`, \`bufio.SplitFunc\`, and the comparator types in \`sort\`. Each name says what role the function plays. When you see \`SplitFunc\` you know it splits a stream, without reading the parameters.

A reader who meets \`Transformer\` in five signatures learns the word once and then skips it. That is the whole benefit: one concept, one name, no repeated type.

## Methods on function types

A named function type can have methods:

\`\`\`go
func (t Transformer) Then(next Transformer) Transformer {
    return func(s string) string {
        return next(t(s))
    }
}
\`\`\`

\`http.HandlerFunc\` uses exactly this trick to turn a plain function into a value with a \`ServeHTTP\` method.

> **Gotcha:** two named function types with the same shape are not the same type. \`type A func()\` and \`type B func()\` cannot be assigned to each other without a conversion, even though both are "a function with no arguments".

## When the name is not worth it

A type used once, in one signature, adds a level of indirection for nothing. Define it when it appears in more than one place, or when the name carries meaning that the signature does not.

**The practical rule:** name a function type when you would otherwise repeat the signature, or when the name explains the role better than the parameters do.`,
    exercise: `A text pipeline passes transformations around by name. The named type keeps the signatures readable as the pipeline grows.

1. Run the file. It prints \`GO\`.
2. Add \`lower := Transformer(strings.ToLower)\` and print \`apply("GO", lower)\`. It prints \`go\`. Remove the two lines.
3. Change the parameter type in \`apply\` from \`Transformer\` back to the raw \`func(string) string\`. The file still compiles, which proves the name is a label on the same underlying type. Put \`Transformer\` back.

\`\`\`
Expected output:
GO
\`\`\``,
    hints: [
      "A function type is written with no parameter names: `func(string) string`.",
      "Declare it with `type Transformer func(string) string`, then use the name in the signature.",
      "`apply(\"go\", strings.ToUpper)` passes the function by name, with no parentheses after it.",
    ],
    keyTakeaway:
      "A named function type is the same value with a better name. It documents intent and lets you attach methods, which is how `http.HandlerFunc` works.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type Transformer func(string) string

func apply(s string, fn Transformer) string {
	return fn(s)
}

func main() {
	fmt.Println(apply("go", strings.ToUpper))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type Transformer func(string) string

func apply(s string, fn Transformer) string {
	return fn(s)
}

func main() {
	fmt.Println(apply("go", strings.ToUpper))
}
`,
    tests: [
      { id: "t1", description: "Prints GO", type: "stdout_exact", expected: "GO" },
    ],
  },
  {
    id: "04-13",
    moduleId: "04-functions",
    title: "Passing Functions as Arguments",
    slug: "passing-functions-as-arguments",
    explanationMarkdown: `# Passing Functions as Arguments

The algorithm is the same every time. Take two numbers, combine them, return one. The only thing that changes is which operation does the combining. Pass the operation in, and you write the algorithm once.

\`\`\`go
func multiply(x, y int) int {
    return x * y
}

func compute(a, b int, op func(int, int) int) int {
    return op(a, b)
}

fmt.Println(compute(4, 6, multiply)) // 24
\`\`\`

## No parentheses at the call site

\`multiply\` is the function value. \`multiply()\` is the result of running it with no arguments, which does not compile here. This is the most common mistake with function arguments, and the error message usually points at the wrong line.

The compiler catches this one, so it will not ship. The confusing part is the message, which complains about arguments to \`multiply\` and sends people looking in the wrong function.

\`\`\`go
compute(4, 6, multiply)   // passes the function
compute(4, 6, multiply()) // compile error: not enough arguments
\`\`\`

## The signatures must match exactly

\`op func(int, int) int\` needs two ints in and one int out. A function that returns \`(int, error)\` does not fit, and neither does one that takes \`float64\`. Go will not convert one function type into another for you.

## Comparators in the standard library

\`\`\`go
sort.Slice(people, func(i, j int) bool {
    return people[i].Age < people[j].Age
})
\`\`\`

The sort function owns the algorithm. You own the ordering. \`strings.Map\` and \`sort.SliceStable\` follow the same shape.

> **Why it matters:** this is how Go does strategy without inheritance. No interface, no subclass, no factory. One parameter that accepts a function, and the caller decides what happens inside the loop.

## When a function parameter is the wrong tool

If the operation never changes, pass the values and call the function directly. A parameter that is always \`multiply\` is indirection with no payoff. Every reader has to jump to the call site to find out what runs.

**The practical rule:** pass behaviour as a parameter when it varies per call. When it is fixed, call it by name inside the function and keep the signature simple.`,
    exercise: `A small rules engine combines two numbers in different ways, and the operation is chosen at run time. \`compute\` owns the shape of the call, \`multiply\` supplies the operation.

1. Run the file. It prints \`24\`.
2. Add \`func add(x, y int) int { return x + y }\` and print \`compute(4, 6, add)\`. It prints \`10\`. Remove the extra print and the \`add\` function.
3. Change the call to \`compute(4, 6, multiply())\` and read the compile error. Remove the parentheses so the file builds again.

\`\`\`
Expected output:
24
\`\`\``,
    hints: [
      "A function name without parentheses is a value you can pass; with parentheses you are calling it.",
      "The parameter type is written `op func(int, int) int`.",
      "Call it as `compute(4, 6, multiply)`, then print the result.",
    ],
    keyTakeaway:
      "Pass a function by name, without parentheses, when the callee should decide when to run it. Adding `()` runs it at the call site instead.",
    starterCode: `package main

import "fmt"

func multiply(x, y int) int {
	return x * y
}

func compute(a, b int, op func(int, int) int) int {
	return op(a, b)
}

func main() {
	fmt.Println(compute(4, 6, multiply))
}
`,
    solutionCode: `package main

import "fmt"

func multiply(x, y int) int {
	return x * y
}

func compute(a, b int, op func(int, int) int) int {
	return op(a, b)
}

func main() {
	fmt.Println(compute(4, 6, multiply))
}
`,
    tests: [
      { id: "t1", description: "Prints 24", type: "stdout_exact", expected: "24" },
    ],
  },
  {
    id: "04-14",
    moduleId: "04-functions",
    title: "Returning Functions",
    slug: "returning-functions",
    explanationMarkdown: `# Returning Functions

You need the same validator with three different limits. Writing three functions copies the logic three times. Returning a configured function from one factory gives you three behaviours from one body.

\`\`\`go
func multiplier(factor int) func(int) int {
    return func(x int) int {
        return x * factor
    }
}

triple := multiplier(3)
fmt.Println(triple(7)) // 21
\`\`\`

## The outer call configures, the inner call runs

\`multiplier(3)\` builds a function. Nothing is calculated yet. \`triple(7)\` runs it. Two stages, and it helps to say them out loud when you read the code.

\`multiplier(3)(7)\` does both in one expression and returns 21. That form is fine for a single quick use and hard to read once it grows.

## This is a closure with a job

\`factor\` is captured by the returned function, exactly like \`count\` in the counter lesson. The difference is intent. A factory produces a family of functions that share a setting, instead of one function with private state.

The returned function does not know or care where it was created. You can store it in a struct field, put it in a map, or pass it to another function, and it still remembers \`factor\`.

## The captured value is fixed when the function is built

\`\`\`go
factor := 2
double := multiplier(factor)
factor = 100
fmt.Println(double(5)) // 10
\`\`\`

The change to \`factor\` does nothing, because \`multiplier\` received a copy of the value 2. That is the pass-by-value rule from earlier in this module, applied to a closure.

## Middleware factories

\`\`\`go
func withLogging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        log.Println(r.Method, r.URL.Path)
        next.ServeHTTP(w, r)
    })
}
\`\`\`

Each call wraps a handler in one more layer. Three factories stacked give you logging, auth, and timing without touching the handler itself.

> **Gotcha:** building the closure inside a hot loop allocates a new function value on every iteration. Build it once before the loop and reuse it.

**The practical rule:** return a function when the configuration is decided once and used many times. If every call passes a different value, take a parameter instead.`,
    exercise: `A pricing table needs multipliers for several regions, all built from one factory. \`multiplier\` fixes the factor once and hands back a function you can reuse.

1. Run the file. It prints \`21\`.
2. Add \`quad := multiplier(4)\` and print \`quad(7)\`. It prints \`28\`. Remove those two lines.
3. Replace the two lines in \`main\` with \`fmt.Println(multiplier(3)(7))\` and run it. It also prints \`21\`. Restore the named \`triple\` version.

\`\`\`
Expected output:
21
\`\`\``,
    hints: [
      "The outer function returns a function value, so its result type is `func(int) int`.",
      "Return the literal `func(x int) int { return x * factor }` from the body of `multiplier`.",
      "Build it with `triple := multiplier(3)`, then call `triple(7)` to get `21`.",
    ],
    keyTakeaway:
      "A factory returns a closure that remembers the arguments of the factory call, so one function body can produce many pre-configured functions.",
    starterCode: `package main

import "fmt"

func multiplier(factor int) func(int) int {
	return func(x int) int {
		return x * factor
	}
}

func main() {
	triple := multiplier(3)
	fmt.Println(triple(7))
}
`,
    solutionCode: `package main

import "fmt"

func multiplier(factor int) func(int) int {
	return func(x int) int {
		return x * factor
	}
}

func main() {
	triple := multiplier(3)
	fmt.Println(triple(7))
}
`,
    tests: [
      { id: "t1", description: "Prints 21", type: "stdout_exact", expected: "21" },
    ],
  },
  {
    id: "04-15",
    moduleId: "04-functions",
    title: "Defer Execution Order",
    slug: "defer-execution-order",
    explanationMarkdown: `# Defer Execution Order

You opened a file, and the function has three early returns. Each exit has to close it. \`defer\` lets you write the cleanup once, next to the open, and trust it to run on every path out.

\`\`\`go
func main() {
    x := 10
    defer fmt.Println("deferred:", x)
    x = 20
    fmt.Println("current:", x)
}
\`\`\`

The output is:

\`\`\`
current: 20
deferred: 10
\`\`\`

## Arguments are evaluated when defer runs

\`x\` is copied at the moment the \`defer\` statement executes, so 10 is frozen into the call. Setting \`x\` to 20 afterwards does not touch it. The deferred call still prints 10.

That surprises people who expect the deferred call to read the variable later. It does not read the variable at all. It received a copy.

## Deferred calls run last in, first out

\`\`\`go
defer fmt.Println("first")
defer fmt.Println("second")
// prints second, then first
\`\`\`

That is the right order for cleanup. If you open A then B, you close B then A. Each deferred call is pushed on a stack and popped at return. The order is easy to check: put two defers in a scratch file and run it once. That is faster than reading about the stack.

## defer runs on panic too

That is the point for locks and files. \`defer mu.Unlock()\` still runs when the function panics, so the next caller is not stuck. The panic keeps unwinding afterwards unless something recovers, which is the next lesson.

> **Gotcha:** if you want the value at execution time, defer a closure: \`defer func() { fmt.Println(x) }()\`. The closure reads \`x\` when it runs, so it prints 20. Passing \`x\` as an argument freezes it instead.

## Where to put the defer

Put it on the line after the thing it cleans up.

\`\`\`go
f, err := os.Open(path)
if err != nil {
    return err
}
defer f.Close()
\`\`\`

If you move the \`defer\` above the error check, you call \`Close\` on a nil file. That is a panic in the cleanup path, which is the worst place to have one.

**The practical rule:** defer right after a successful acquire, do not pass arguments you expect to change, and remember that the last defer runs first.`,
    exercise: `A background job changes a value after registering its cleanup. You need to see which value the deferred call actually receives, because the answer is not obvious.

1. Run the file. It prints \`current: 20\` first, then \`deferred: 10\`.
2. Move the \`defer\` line below \`x = 20\` and run it. The deferred line now prints \`20\`. Move the \`defer\` back above the assignment.
3. Add \`defer fmt.Println("second")\` after the existing defer and run it. \`second\` prints before \`deferred: 10\`. Remove the extra line.

\`\`\`
Expected output:
current: 20
deferred: 10
\`\`\``,
    hints: [
      "A deferred call keeps the argument values it was given when the `defer` statement ran.",
      "`defer fmt.Println(\"deferred:\", x)` copies `x` at that point, so later assignments do not change it.",
      "Print `current: 20` with `fmt.Println(\"current:\", x)` after `x = 20`, and leave the defer above the assignment.",
    ],
    keyTakeaway:
      "Deferred calls run when the function returns, last in first out, but their arguments are evaluated the moment `defer` is reached.",
    starterCode: `package main

import "fmt"

func main() {
	x := 10
	defer fmt.Println("deferred:", x)
	x = 20
	fmt.Println("current:", x)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	x := 10
	defer fmt.Println("deferred:", x)
	x = 20
	fmt.Println("current:", x)
}
`,
    tests: [
      { id: "t1", description: "Prints current: 20 then deferred: 10", type: "stdout_contains", expected: "current: 20\ndeferred: 10" },
    ],
  },
  {
    id: "04-16",
    moduleId: "04-functions",
    title: "Panic and Recover",
    slug: "panic-and-recover",
    explanationMarkdown: `# Panic and Recover

A bug deep inside a request handler should not take down the whole server. One goroutine panics and the process exits. \`recover\` is the narrow tool that stops that at the top of a worker.

\`\`\`go
func safeRun() {
    defer func() {
        if r := recover(); r != nil {
            fmt.Println("Recovered:", r)
        }
    }()
    panic("boom")
}
\`\`\`

## panic stops normal flow

\`panic\` stops the current function and starts unwinding the stack. Deferred calls run on the way out. If nothing recovers, the program prints the panic value and the goroutine stack, then exits with status 2.

## recover only works inside a deferred function

\`recover()\` returns the panic value while the stack is unwinding. A deferred call is the only code that runs at that moment, so it is the only place where recover can do anything.

\`\`\`go
func wrong() {
    recover() // returns nil, does nothing
    panic("boom")
}
\`\`\`

By the time \`recover()\` runs here, no panic is in progress. It returns nil and the panic proceeds. A helper function that calls \`recover()\` and returns the value does not work either, because the helper is not the deferred call.

## The panic value can be any type

\`panic("boom")\` gives you a string. \`panic(errors.New("boom"))\` gives you an \`error\`. A type assertion gets you the original type back:

\`\`\`go
if err, ok := r.(error); ok {
    log.Println("recovered:", err)
}
\`\`\`

> **Why it matters:** a panic in a goroutine with no recover kills the whole program, including every other request in flight. One deferred recover at the top of a worker keeps the damage to a single job.

## Do not use panic for expected failures

A missing file, bad JSON, a failed query: those are errors, so return them. Reserve panic for broken invariants, a nil map write, an index out of range, or a missing config that should have failed at startup.

Recover belongs at the boundary of a goroutine or a server, not scattered through the call stack. A recover in the middle of the code hides the bug that caused the panic.

**The practical rule:** return errors for things that can happen, panic for things that cannot, and recover once, at the top.`,
    exercise: `A worker runs jobs from a queue, and one bad job should not kill the worker. \`safeRun\` catches the panic, reports it, and lets the caller keep going.

1. Run the file. It prints \`Recovered: boom\`, then \`Program continues\`.
2. Delete the whole \`defer func() { ... }()\` block and run it. The program stops with \`panic: boom\`. Put the block back.
3. Change the panic value to \`panic(42)\` and run it. It prints \`Recovered: 42\`. Change it back to \`panic("boom")\`.

\`\`\`
Expected output:
Recovered: boom
Program continues
\`\`\``,
    hints: [
      "`recover()` only returns a value while a panic is unwinding, so it has to run inside a deferred function.",
      "Write `defer func() { if r := recover(); r != nil { ... } }()` before the code that panics.",
      "Print `Recovered:` with `r` inside the deferred literal, then call `panic(\"boom\")` after it is scheduled.",
    ],
    keyTakeaway:
      "`recover` works only inside a deferred function, and it turns an unwinding panic into a normal return. Use it at the top of a goroutine, not around ordinary errors.",
    starterCode: `package main

import "fmt"

func safeRun() {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("Recovered:", r)
		}
	}()
	panic("boom")
}

func main() {
	safeRun()
	fmt.Println("Program continues")
}
`,
    solutionCode: `package main

import "fmt"

func safeRun() {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("Recovered:", r)
		}
	}()
	panic("boom")
}

func main() {
	safeRun()
	fmt.Println("Program continues")
}
`,
    tests: [
      { id: "t1", description: "Recovers panic and continues", type: "stdout_contains", expected: "Recovered: boom\nProgram continues" },
    ],
  },
];
