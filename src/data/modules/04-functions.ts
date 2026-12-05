import type { Lesson } from "@/types/curriculum";

export const MODULE_04_LESSONS: Lesson[] = [
  {
    id: "04-01",
    moduleId: "04-functions",
    title: "Function Declaration",
    slug: "function-declaration",
    explanationMarkdown: `# Function Declaration

A function is a named block of code that runs when you call it. You write it with \`func\`. The signature shows what values go in and what value comes back.

\`\`\`go
func square(n int) int {
    return n * n
}

fmt.Println(square(6)) // 36
\`\`\`

Read the code left to right. You write \`func\`, then the name, then the parameters, then the return type, then the body.

## How to read the signature

\`n int\` means n is an int. The name comes first. Go writes declarations as name-then-type. \`var count int\` uses the same order.

\`\`\`go
func greet(name string) string {
    return "Hello, " + name
}
\`\`\`

A function with no result ends after the parameter list. Example: \`func log(msg string)\`.

## One name means one function

Go has no overloading. Overloading means two functions with the same name but different parameter types. Go does not allow this. You cannot declare two \`square\` functions and let the compiler choose by argument type.

\`\`\`go
func square(n int) int         { return n * n }
func square(n float64) float64 { return n * n } // compile error
\`\`\`

The error is \`square redeclared in this block\`. You must use a different name for each function. If you need both, write \`squareInt\` and \`squareFloat\`.

## What main is

\`main\` is a function with no parameters and no return value. The Go runtime calls \`main\` to start the program. Nothing else in your package runs unless something calls it.

Go does not care about order in a package. \`main\` can be at the top of the file and call functions declared below it. Put the code a reader needs first at the top.

> **Gotcha:** you can declare a named function only at package level. You cannot put one function inside another function. When you need a helper that uses local variables, you need a function literal. Function literals come later in this module.

## What a function should do

A function should do one thing. If the body needs three levels of indentation, split it into smaller functions. If a function needs a long comment to explain what it returns, it probably should be two functions.

Use a verb in the function name. Keep the parameter list short. Return early instead of nesting code deeply. Make the signature clear on its own, so a reader knows what goes in and what comes back without reading the body.`,
    exercise: `Write and run the \`square\` function. Do these steps:

1. Run the file. It prints \`36\`.
2. Delete the body of \`square\` and retype it as one line: \`return n * n\`.
3. Change the call in \`main\` to \`square(7)\` and run it. The output becomes \`49\`.
4. Change the call back to \`square(6)\` so the file passes.

\`\`\`
Expected output:
36
\`\`\``,
    hints: [
      "Use `n int` for the parameter. The name goes first and the type goes after it.",
      "Put the return type between the closing parenthesis and the opening brace: `func square(n int) int`.",
      "Write `return n * n` in the body. Call the function with `fmt.Println(square(6))`.",
    ],
    keyTakeaway:
      "A Go signature puts the name first and the type second. A package can hold only one function with each name. Go has no overloading.",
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

Parameters are the names a function uses for the values it receives. When you call a function, Go copies each value you pass into the matching parameter.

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

Notice two forms. \`a, b int\` gives both parameters the same type with one type written once. A mixed list writes the type for every parameter.

## Arguments are copies

\`\`\`go
func bump(n int) {
    n++
}

x := 1
bump(x)
fmt.Println(x) // 1
\`\`\`

\`n\` is a copy of \`x\`. The function changes \`n\`, but \`x\` in the caller does not change. The same rule holds for structs and arrays. Slices and maps act different because they hold a pointer to shared data inside. Pointers come in a later module.

A function cannot change your variable in secret. It can change your variable only if you pass its address.

## How to group parameters with the same type

\`func add(a, b int)\` uses the same form as \`var a, b int\`. You can group only parameters that sit next to each other and have the same type.

\`\`\`go
func f(a int, b string, c int) // two separate int parameters
\`\`\`

> **Gotcha:** you cannot write \`func f(a, c int, b string)\` to mean a and c are ints. Once a type appears, that group ends. Parameters that are not next to each other each need their own type.

## What the parameter list tells the reader

\`formatPort(host string, port int, tls bool) string\` shows the order of the values. The call \`formatPort("api.internal", 443, true)\` is easy to read.

Go has no default arguments. A default argument means a parameter with a value used when the caller does not pass one. Go also has no named arguments. Named arguments mean you write the parameter name at the call site. With neither feature, a long list of booleans is hard to read. Example: \`connect(host, 30, true, false, true)\` does not tell the reader what each boolean means. When you have three booleans, group them into a small config struct. A struct is a type that holds named fields together.

## How many parameters to use

Each parameter is one more thing the caller must get right. Three parameters is a good number. Five is a warning sign. Eight means the function does too much. Split it into smaller functions.

Pass values. Keep the list short. Order the parameters in a natural order. If a call needs a comment to explain the third argument, change the signature.`,
    exercise: `Run the code that builds a URL from a host, a port, and a TLS flag. Do these steps:

1. Run the file. The scheme comes from the \`tls\` bool, not from the host string.
2. Change the call to \`formatPort("api.internal", 443, false)\` and run it. The output becomes \`http://api.internal:443\`.
3. Change the call back to \`true\` so the file ends with the https case.

\`\`\`
Expected output:
https://api.internal:443
\`\`\``,
    hints: [
      "Use `tls` as the test: `if tls`. It is a bool, so you do not need to compare it to `true`.",
      "Use `fmt.Sprintf(\"%s://%s:%d\", scheme, host, port)` to build the string. Set `scheme` to `\"https\"` only when `tls` is true.",
      "Call the function with `formatPort(\"api.internal\", 443, true)`.",
    ],
    keyTakeaway:
      "Go copies every argument into the function. Parameters next to each other can share one type. The parameter list shows the caller what to pass and in what order.",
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

\`return\` sends a value back to the caller and ends the function at once.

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

This function has three \`return\` statements. Only one runs for each call.

## Every path must reach a return

If a function declares a result type, every path through the function must reach a \`return\`. If one path does not, the build fails with \`missing return\`.

\`\`\`go
func abs(n int) int {
    if n < 0 {
        return -n
    }
    // compile error: missing return
}
\`\`\`

Go does not return a zero value on a forgotten path. A compile error is easier to find than a silent \`0\` from the wrong branch. A branch is one path through an \`if\` statement.

## How return ends a function

Nothing after a \`return\` in the same block runs. This makes guard clauses work. A guard clause checks a bad case at the top and returns early:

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

Without guards, the main work sits inside nested \`if\` blocks, far to the right. Guards keep the normal case at the left, where the reader can find it.

> **Why it matters:** do not forget the final \`return val\` in \`clamp\`. The two \`if\` statements handle values below the minimum and above the maximum. The final \`return\` handles all values in between. Delete it and the function stops compiling.

## A function with no result

\`func log(msg string)\` has no result type. You can write a bare \`return\` inside it to leave early. A bare \`return\` has no value after it.

A function with no result cannot be used as a value. \`x := log("hi")\` is a compile error, because there is no value to assign to \`x\`.

## One result or several results

One result needs no parentheses in the signature. Two or more results need parentheses. The next lesson covers several results.

Handle bad cases at the top with guard clauses. Put the normal result on the last line, so a reader finds it fast.`,
    exercise: `Run \`clamp\` and check each branch. Do these steps:

1. Follow \`clamp(150, 0, 100)\` by hand. Find which \`if\` runs and which \`return\` runs.
2. Run the file. It prints \`100\`, not \`150\`.
3. Change the call to \`clamp(50, 0, 100)\` and run it. It prints \`50\`.
4. Change the call to \`clamp(-5, 0, 100)\` and run it. It prints \`0\`.
5. Set the call back to \`clamp(150, 0, 100)\`.

\`\`\`
Expected output:
100
\`\`\``,
    hints: [
      "Use three returns. The first checks `val < min`. The second checks `val > max`. The last line returns `val`.",
      "Each branch returns at once, so you do not need an `else`.",
      "Write `if val > max { return max }`. For `clamp(150, 0, 100)`, this returns `100`.",
    ],
    keyTakeaway:
      "A function with a result type must return on every path. Use guard clauses for bad cases at the top. Put the normal result on the last line.",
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

A function can return more than one value. Go writes all the values in the signature and in the \`return\` statement. The caller receives all of them.

\`\`\`go
func divMod(a, b int) (int, int) {
    return a / b, a % b
}

q, r := divMod(17, 5)
fmt.Printf("q=%d r=%d\\n", q, r) // q=3 r=2
\`\`\`

## How to write several results

\`(int, int)\` means two int results. The first result is the quotient. The quotient is the result of division with no remainder. The second result is the remainder. You must use parentheses when a function returns more than one value.

The \`return\` statement must give the same number of values, in the same order. \`return a / b\` alone is a compile error: \`not enough return values\`.

## How the caller receives the values

\`\`\`go
q, _ := divMod(17, 5) // keep the quotient, drop the remainder
\`\`\`

\`_\` is the blank identifier. It means you know a value is there and you choose not to keep it. You cannot write \`q := divMod(17, 5)\` and drop the second value that way. That is a compile error: \`assignment mismatch: 1 variable but divMod returns 2 values\`.

> **Gotcha:** \`fmt.Println(divMod(17, 5))\` works. Both results go into the variadic parameter, and it prints \`3 2\`. A variadic parameter can take zero or more values. But \`fmt.Printf("%d %d\\n", divMod(17, 5))\` does not compile, because the first result would have to be the format string. Assign the results to variables first, then print them.

## The (value, error) pattern

Many functions return a value and an error. This is the most common use of several return values:

\`\`\`go
func parseAge(s string) (int, error) {
    n, err := strconv.Atoi(s)
    if err != nil {
        return 0, fmt.Errorf("age %q: %w", s, err)
    }
    return n, nil
}
\`\`\`

Put the error last. Most Go code checks the error first. The language does not force the caller to check it, but reviewers and linters expect the check.

When parsing fails, return \`0, err\`. Do not return a value that looks valid. A caller that ignores the error must not get a wrong number that looks correct.

Return the answer and the reason for failure. Put the error last. Do not return only a \`bool\` when the caller needs to know why it failed. A \`bool\` is true or false, with no reason.`,
    exercise: `Run \`divMod\` and receive both results. Do these steps:

1. Run the file. It prints \`q=3 r=2\`.
2. Change the second argument to \`4\` and run it. It prints \`q=4 r=1\`. Change it back to \`5\`.
3. Replace the two-variable line with \`q := divMod(17, 5)\` and read the compile error. Then put the two variables back.

\`\`\`
Expected output:
q=3 r=2
\`\`\``,
    hints: [
      "Write two results in parentheses in the signature: `(int, int)`.",
      "Return both values in order: `return a / b, a % b`.",
      "Receive both values with `q, r := divMod(17, 5)`. Print them with `fmt.Printf(\"q=%d r=%d\\\\n\", q, r)`.",
    ],
    keyTakeaway:
      "A function can return several values. The caller must receive all of them or use `_` for values it drops. Functions often return `(value, error)`.",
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

Named return values give a name to each result in the signature. For example, \`(sum int, avg float64)\` tells the reader which result is the sum and which is the average. Without names, \`(int, float64)\` does not say this.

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

## Named results are variables

\`sum\` and \`avg\` exist from the first line of the function. Their types are fixed. Their values start at the zero value: \`0\` for \`sum\` and \`0.0\` for \`avg\`. You assign values to them. You do not declare them again.

\`\`\`go
func total(nums []int) (sum int) {
    sum := 0 // compile error: no new variables on left side of :=
    return sum
}
\`\`\`

\`sum\` already exists, so \`:=\` has no new variable to declare. Write \`sum = 0\`. Or skip the line and use the zero value.

## What a bare return does

A bare \`return\` sends back whatever the named results hold at that moment. A bare \`return\` has no values after it.

\`\`\`go
func half(n int) (result int) {
    result = n / 2
    return
}
\`\`\`

A bare \`return\` is fine in a short function, such as a five-line function. In a sixty-line function, the reader must search back to find where \`result\` was last set. Many Go teams do not allow bare returns in functions longer than a few lines.

## How defer can change a named result

\`defer\` runs a call when the function returns, after the \`return\` value is set:

\`\`\`go
func counted() (n int) {
    defer func() { n++ }()
    return 5
}
\`\`\`

This function returns 6. \`return 5\` stores 5 in \`n\`. Then the deferred call runs and changes \`n\` to 6. Then the caller receives 6. Code that wraps an error or adjusts a result during cleanup uses this order.

> **Why it matters:** name the results to document the signature. If \`(int, float64)\` is not clear at the call site, add names. A bare \`return\` is a side effect of named results. It is not the main reason to use names.

Name the results when the types alone do not explain them. In functions longer than a few lines, still write an explicit return, such as \`return sum, avg\`.`,
    exercise: `Run \`stats\` and check the named results. Do these steps:

1. Run the file. It prints \`sum=30 avg=10.0\`.
2. Replace \`return sum, avg\` with a bare \`return\` and run it. The output does not change, because the named results already hold the values.
3. Put the explicit \`return sum, avg\` back.

\`\`\`
Expected output:
sum=30 avg=10.0
\`\`\``,
    hints: [
      "Named results are variables. `sum` starts at `0` and `avg` starts at `0.0`. Assign to them with `=`; do not declare them again.",
      "A bare `return` sends back whatever the named variables hold at that point.",
      "Write `sum += n` in the loop. Then write `avg = float64(sum) / float64(len(nums))`. Return with `return sum, avg`.",
    ],
    keyTakeaway:
      "Names on results document the signature. A deferred call can change a named result before the caller receives it. Keep an explicit return in long functions.",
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

A variadic parameter takes zero or more values. You write it with three dots before the type, such as \`...int\`. The caller can pass any number of values.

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

## What the parameter is inside the function

Inside the function, \`nums\` is a slice. Its type is \`[]int\`. A slice is an ordered list of values. \`len(nums)\`, \`range\`, and indexing work on it as they do on any slice. Indexing means reading \`nums[0]\`, \`nums[1]\`, and so on.

\`\`\`go
func count(nums ...int) int {
    return len(nums)
}
\`\`\`

A variadic function can pass this slice to another function that takes a slice. Inside the function, the value is a normal slice.

## How to pass a slice

When you already have a slice, put \`...\` after it at the call site. This is called spreading the slice:

\`\`\`go
extra := []int{10, 20}
sumAll(extra...) // 30
\`\`\`

Without the dots, the call does not compile: \`cannot use extra (variable of type []int) as int value in argument to sumAll\`. The compiler needs one int for that argument, and you passed a slice.

> **Gotcha:** \`sumAll(extra...)\` does not copy the slice. \`nums\` inside the function shares the same backing array as \`extra\`. The backing array holds the slice values. So \`nums[0] = 99\` also changes \`extra[0]\`. If you append to \`nums\`, you may write into spare capacity in the caller's slice.

## Where a variadic parameter can go

Only the last parameter can be variadic. \`func f(nums ...int, label string)\` does not compile. A function with two variadic parameters also does not compile. The parser cannot tell where the open list ends and the next argument begins.

Put fixed parameters first and the variadic parameter last: \`func logf(level string, args ...any)\`.

## A call with no arguments

\`sumAll()\` compiles and returns 0. The loop runs zero times over a slice with length zero. Start with \`total := 0\`. If you write \`total := nums[0]\`, the call panics when no values are passed. To panic means the program stops with an error.

Use \`...T\` when the number of values is not fixed. If the caller always has a slice ready, take a \`[]T\` parameter instead. Then the call site needs no dots.`,
    exercise: `Run \`sumAll\` with separate values and with a slice. Do these steps:

1. Run the file. It prints \`6\`, then \`30\`.
2. Add \`fmt.Println(sumAll())\` and run it. It prints \`0\` on its own line, because the loop runs zero times. Remove that line.
3. Delete the \`...\` from \`sumAll(extra...)\` and read the compile error. Put it back so the file builds.

\`\`\`
Expected output:
6
30
\`\`\``,
    hints: [
      "Write `...int` to take zero or more ints. Inside the function, use the parameter as a normal `[]int`.",
      "Pass an existing slice with `...` after it: `sumAll(extra...)`.",
      "Write `sumAll(1, 2, 3)` for `6`. Write `sumAll([]int{10, 20}...)` for `30`.",
    ],
    keyTakeaway:
      "A variadic parameter is a slice inside the function and an open list of arguments at the call site. Use `slice...` to pass a slice. The function shares the caller's data.",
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

An anonymous function is a function with no name. You write it where you use it. A function literal is this kind of function. It is also called an anonymous function.

\`\`\`go
res := func(a, b int) int {
    return a * b
}(3, 7)

fmt.Println("Result:", res) // Result: 21
\`\`\`

The \`(3, 7)\` at the end calls the function with 3 and 7.

## A function literal is a value

\`func(a, b int) int { ... }\` is an expression. An expression produces a value. This expression produces a function value. Its type is \`func(int, int) int\`. You can assign it to a variable, store it, pass it to another function, or call it at once.

A declaration starts with \`func name(...)\`. A literal starts with \`func(...)\`. It has no name after \`func\`. That is the only difference.

## What the trailing parentheses do

The code above does two steps. First it builds the function. Then the parentheses at the end call it.

\`\`\`go
f := func() int { return 1 }

fmt.Println(f)   // 0x49b3c0, the function itself
fmt.Println(f()) // 1, the result of calling it

g := func() int { return 1 }()
// g is 1, because the literal was called
\`\`\`

Without the final parentheses, you keep the function itself. Printing it shows an address such as \`0x49b3c0\`. This usually means you forgot to call it.

## How an immediate call limits scope

Scope is the part of the code where a variable can be used. An immediately called literal keeps setup variables inside it:

\`\`\`go
cfg := func() Config {
    c := DefaultConfig()
    c.Timeout = 30
    return c
}()
\`\`\`

Variables declared inside the literal cannot be used after it returns. Go short declarations like \`c := ...\` already keep scope small, so this form appears less often than in JavaScript. Config builders use it.

> **Gotcha:** an anonymous function cannot call itself, because it has no name to call. Recursion means a function calls itself. For recursion, declare the variable first, then assign the function: \`var fib func(int) int\`, then \`fib = func(n int) int { ... fib(n-1) ... }\`.

## When to name the function

If the body is longer than about ten lines, give it a name. If you use it twice, give it a name. A named function at package level is easier to test. A failing test then points to a name, not to a line number inside another function.

Use a literal when the function is short and used once. Give it a name when either condition changes.`,
    exercise: `Write a function literal inside \`main\` and call it at once. Do these steps:

1. Run the file. It prints \`Result: 21\`.
2. Delete the trailing \`(3, 7)\` and run it. The output becomes a function address instead of a number. Put the parentheses back.
3. Change the arguments to \`(6, 7)\` and run it. It prints \`Result: 42\`. Change them back to \`(3, 7)\`.

\`\`\`
Expected output:
Result: 21
\`\`\``,
    hints: [
      "Write the literal as `func(params) result { ... }`. Put no name after `func`.",
      "Call it at once by putting the arguments in parentheses right after the closing brace.",
      "Write `func(a, b int) int { return a * b }(3, 7)`. The result is `21`, and the program prints `Result: 21`.",
    ],
    keyTakeaway:
      "A function literal is a value. Parentheses after the closing brace call it. Without those parentheses, you hold the function, not its result.",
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

In Go, a function is a value. You can store a function in a variable, in a map, or in a slice, as you store any other value. A map from a name to a function lets you run the function for that name.

\`\`\`go
ops := map[string]func(int, int) int{
    "add": func(a, b int) int { return a + b },
    "sub": func(a, b int) int { return a - b },
}

fmt.Printf("add=%d sub=%d\\n", ops["add"](7, 2), ops["sub"](7, 2))
// add=9 sub=5
\`\`\`

## A function type is a value type

\`func(int, int) int\` is a type, like \`int\` or \`string\`. It means a function that takes two ints and returns one int. In the map above, the key type is \`string\` and the value type is \`func(int, int) int\`. Functions can be map values, slice elements, struct fields, and channel messages. A channel sends values between parts of a program.

## How to call a function from a map

\`ops["add"](7, 2)\` works in two steps. First, \`ops["add"]\` gets the function from the map. Then \`(7, 2)\` calls it. The code has two sets of parentheses for this reason.

A missing key returns the zero value of the function type. The zero value is \`nil\`. Calling \`nil\` panics with \`invalid memory address or nil pointer dereference\`. Check the key before you call:

\`\`\`go
fn, ok := ops["div"]
if !ok {
    fmt.Println("unknown command")
    return
}
fn(7, 2)
\`\`\`

## Functions compare only to nil

\`ops["add"] == ops["sub"]\` does not compile. You cannot compare two functions for equality. Slices and maps also cannot compare for equality, because there is no useful meaning for it. You can test a function against \`nil\`, and that is all.

> **Why it matters:** a table of functions replaces a long \`switch\`. To add a command, add one line to the map. All supported names are in one place.

## How to extend the table

Functions can add themselves to the map from \`init\` functions in other files. An \`init\` function runs before \`main\`. The map is then full before \`main\` runs. This is how plugin registries work in Go without a framework.

Use a map of functions when you need to list operations and add more later. Use a \`switch\` when there are two or three cases and the short list is easy to read.`,
    exercise: `Store functions in a map and call them by name. Do these steps:

1. Run the file. It prints \`add=9 sub=5\`.
2. Add a \`"mul"\` entry to the map and print \`ops["mul"](7, 2)\` on a temporary line. It prints \`14\`. Remove that line and the entry.
3. Look up a key that does not exist: \`fn, ok := ops["div"]\`, then print \`ok\` and \`fn == nil\`. You get \`false\` and \`true\`. Remove both prints before you finish.

\`\`\`
Expected output:
add=9 sub=5
\`\`\``,
    hints: [
      "Write the value type in the map type: `map[string]func(int, int) int`.",
      "Get the function from the map, then call it: `ops[\"add\"](7, 2)`.",
      "Use `fn, ok := ops[\"div\"]` to check for a missing key. A missing key gives a nil function, so check `ok` before you call `fn`.",
    ],
    keyTakeaway:
      "Functions are values. You can store them in a map and run them by name. A missing key gives a nil function, so check it before you call it.",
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

A higher-order function takes a function as a parameter or returns a function. The function parameter holds the rule. The higher-order function holds the loop.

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

## A function as a parameter

\`keep func(int) bool\` means a function that takes an int and returns true or false. A \`bool\` is true or false.

The loop in \`filterInts\` walks the slice. For each value, it calls \`keep\`. If \`keep\` returns true, the loop adds the value to the result. The loop does not know the rule. The caller writes the rule.

## How the caller writes the rule

\`\`\`go
ages := []int{12, 18, 30}
adults := filterInts(ages, func(age int) bool {
    return age >= 18
})
\`\`\`

The rule is next to the data it uses. The loop is in one place. You test the loop one time, and each caller writes its own rule.

## When to use a plain loop

The standard library uses higher-order functions: \`sort.Slice\`, \`strings.Map\`, and \`http.Handler\` middleware. But a chain of five higher-order calls is harder to follow than a plain loop. Many Go teams write the loop and keep the call site plain.

> **Gotcha:** \`var out []int\` stays nil when nothing matches. A nil slice prints as \`[]\`, so a test on the printed value looks correct, but \`out == nil\` is true and \`json.Marshal\` turns it into \`null\`. Return \`[]int{}\` when the caller needs a real empty slice, not nil.

## Why printing hides the difference

\`fmt.Println\` prints \`[]\` for both a nil slice and an empty slice. Use \`len(out)\` or a nil check when the difference matters. \`len(out)\` gives the number of values in the slice.

Extract a loop into a higher-order function when the rule changes often and the loop stays the same. If the rule never changes, keep the loop in place. Do not add another level for no benefit.`,
    exercise: `Pass a rule to \`filterInts\` as a function. Do these steps:

1. Run the file. It prints \`[2 4 6]\`.
2. Change the rule to \`n > 3\` and run it. It prints \`[4 5 6]\`. Change it back to \`n%2 == 0\`.
3. Change the rule to \`n > 100\` and run it. It prints \`[]\`, because nothing matches. Change it back.

\`\`\`
Expected output:
[2 4 6]
\`\`\``,
    hints: [
      "The second parameter has type `func(int) bool`. The caller supplies the condition. The loop only calls it.",
      "Write the rule as a function literal: `func(n int) bool { return n%2 == 0 }`.",
      "Pass the slice and the literal to `filterInts`. Print the result with `fmt.Println(evens)`.",
    ],
    keyTakeaway:
      "A higher-order function takes a function as a parameter. Write the loop once. Change the rule at the call site.",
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

A closure is a function that keeps a reference to a variable from outside its body. The variable stays alive as long as the function value exists. Only that function can change the variable.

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

## How the variable stays alive

\`count\` is a local variable of \`makeCounter\`. A local variable normally ends when its function returns. Here \`count\` stays alive, because the returned function holds a reference to it. Go moves the variable to the heap when it escapes. The heap is memory the program manages. You write no extra code for this move.

## Each closure has its own state

\`\`\`go
a := makeCounter()
b := makeCounter()
fmt.Println(a(), a(), b()) // 1 2 1
\`\`\`

Each call to \`makeCounter\` creates a separate \`count\` variable. A package-level variable is one variable that all code can see and change. A closure variable belongs to one function value. Code outside the closure cannot reach it.

## A loop variable mistake in old Go

Before Go 1.22, all closures created in one loop shared the same loop variable:

\`\`\`go
for _, v := range items {
    go func() { fmt.Println(v) }()
}
\`\`\`

On old Go versions, these goroutines all print the last item. A goroutine is a function that runs at the same time as other functions. Go 1.22 gives each loop iteration its own \`v\`, so the code above is correct now. In older code, you will see \`v := v\` as the first line of the loop body. That line was the fix for old versions. It does no harm on newer versions.

> **Why it matters:** closures let you build a helper with private state and no global variable. Rate limiters, memo caches, and request-scoped loggers are all a function plus a small piece of captured state. A rate limiter controls how often something runs. A memo cache stores past results.

## Keep the captured state small

Capture only what the function needs. If a closure captures a database handle, a config, and three counters, write a struct with methods instead. A struct holds named fields. Methods are functions on a type. A struct is easier to test and easier to read at that size.`,
    exercise: `Build a counter with \`makeCounter\`. Do these steps:

1. Run the file. It prints \`1 2 3\` on one line, left to right.
2. Add \`other := makeCounter()\` and print \`other()\` once. It prints \`1\`, not \`4\`, because each closure has its own \`count\`. Remove both lines.
3. Check that the three calls in the existing line run in order. This is why the output counts up.

\`\`\`
Expected output:
1 2 3
\`\`\``,
    hints: [
      "The returned function captures `count`. The variable lives as long as the function value does.",
      "Write `count++` before `return count`. Otherwise the first call prints `0`.",
      "Call `makeCounter()` once to get `next`. Inside the returned function, write `count++` and then `return count`.",
    ],
    keyTakeaway:
      "A closure holds a reference to a variable declared outside its body. The variable stays alive after the outer function returns. Only that closure can reach it.",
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

A recursive function calls itself. The data it works on often has the same shape: a directory contains directories, a JSON value contains JSON values, and a comment has replies that have replies. Recursion matches this shape.

\`\`\`go
func factorial(n int) int {
    if n <= 1 {
        return 1
    }
    return n * factorial(n-1)
}

fmt.Println(factorial(5)) // 120
\`\`\`

## The base case stops the calls

Every recursive function needs a base case. The base case returns without calling the function again. Without a base case, the calls keep going until the runtime stops the program:

\`\`\`
runtime: goroutine stack exceeds 1000000000-byte limit
fatal error: stack overflow
\`\`\`

This is a crash. You cannot recover from a stack overflow with \`recover\`. The stack holds the data for each active call. When it grows past its limit, the program stops.

## Each call must move toward the base case

\`factorial(n-1)\` moves one step closer to the base case each time. If you write \`factorial(n)\`, the value never changes and the program never reaches the base case. Before you run recursive code, check what makes the next call smaller.

\`\`\`go
func countdown(n int) {
    if n == 0 {
        return
    }
    fmt.Println(n)
    countdown(n - 1)
}
\`\`\`

## Recursion compared with a loop

You can rewrite any recursion as a loop with an explicit stack. A stack is a list where you add and remove values at one end only. Sometimes the loop is clearer. Sometimes it is much worse. To walk a tree with a loop, you must manage a stack yourself. The recursive version can be six lines.

Each call takes a stack frame. A frame holds the local values for one call. Go does not optimize tail calls. A tail call is a recursive call as the last action in a function. Even that call still grows the stack. Recursing a million levels deep on input you do not trust can stop the process.

A directory walk is a case where recursion works well. The data is a tree. The function follows the tree one level at a time. As a loop, you must carry your own list of pending directories. That is more code and more places to make a mistake.

> **Gotcha:** depth is limited by memory, not by a fixed number. Code that works on test data can crash on a deep tree in production. Limit the depth when the input comes from outside your program.

Use recursion when the data is recursive. Use a loop when you are counting. If the depth has no limit, add one.`,
    exercise: `Run the recursive \`factorial\` function. Do these steps:

1. Run the file. It prints \`120\`.
2. Change the call to \`factorial(0)\` and run it. It prints \`1\`, from the base case. Change it to \`factorial(3)\` and run it. It prints \`6\`.
3. Delete the base case and run it. The process stops with a stack overflow. Put the base case back and restore the call to \`factorial(5)\`.

\`\`\`
Expected output:
120
\`\`\``,
    hints: [
      "Write a base case that returns without calling the function again.",
      "Make each call smaller with `factorial(n-1)`, so it moves toward the base case.",
      "Write `if n <= 1 { return 1 }` for the base case. Then write `return n * factorial(n-1)`.",
    ],
    keyTakeaway:
      "Recursion needs a base case and a step that moves closer to it. Go does not optimize tail calls, so deep recursion still uses stack.",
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

A function type describes a function: its parameters and its results. You can give a function type a name. The name states the purpose and replaces a long signature written again and again.

\`\`\`go
type Transformer func(string) string

func apply(s string, fn Transformer) string {
    return fn(s)
}

fmt.Println(apply("go", strings.ToUpper)) // GO
\`\`\`

## A named type has the same underlying type

\`Transformer\` has the underlying type \`func(string) string\`. The underlying type is the type under the name. You can pass a plain function where a \`Transformer\` is needed. You can pass a \`Transformer\` where \`func(string) string\` is needed. You rarely need a conversion.

The name adds meaning. \`Transformer\` tells the reader that the function changes text. The raw signature \`func(string) string\` only shows that it takes a string and returns a string.

## How the name documents purpose

The standard library uses named function types: \`http.HandlerFunc\`, \`bufio.SplitFunc\`, and the comparator types in \`sort\`. A comparator compares two values and says which comes first. Each name states the role of the function. When you see \`SplitFunc\`, you know it splits a stream, without reading the parameters first.

A reader meets \`Transformer\` in five signatures, learns the word once, and then reads it fast. One idea has one name. You do not write the same type five times.

## Methods on a function type

Only a named function type can have methods. A method is a function on a type:

\`\`\`go
func (t Transformer) Then(next Transformer) Transformer {
    return func(s string) string {
        return next(t(s))
    }
}
\`\`\`

\`http.HandlerFunc\` uses this same form. It turns a plain function into a value with a \`ServeHTTP\` method.

> **Gotcha:** two named function types with the same shape are not the same type. \`type A func()\` and \`type B func()\` cannot be assigned to each other without a conversion, even though both are a function with no arguments and no results.

## When to skip the name

A type used once, in one signature, adds a level the reader must follow for no gain. Define a named type when it appears in more than one place. Define it when the name carries meaning that the signature does not.

Name a function type when you would repeat the signature, or when the name explains the role better than the parameters do.`,
    exercise: `Declare a named function type and use it in a signature. Do these steps:

1. Run the file. It prints \`GO\`.
2. Add \`lower := Transformer(strings.ToLower)\` and print \`apply("GO", lower)\`. It prints \`go\`. Remove the two lines.
3. Change the parameter type in \`apply\` from \`Transformer\` back to the raw \`func(string) string\`. The file still compiles, because the name is a label on the same underlying type. Put \`Transformer\` back.

\`\`\`
Expected output:
GO
\`\`\``,
    hints: [
      "Write a function type with no parameter names: `func(string) string`.",
      "Declare the name with `type Transformer func(string) string`. Use `Transformer` in the signature of `apply`.",
      "Pass the function with no parentheses after it: `apply(\"go\", strings.ToUpper)`.",
    ],
    keyTakeaway:
      "A named function type is the same value with a clearer name. The name states the purpose. It also lets you add methods, as in `http.HandlerFunc`.",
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

You can pass a function as an argument. The receiving function calls it when it needs a result. This lets you write the main steps once and change the operation per call.

\`\`\`go
func multiply(x, y int) int {
    return x * y
}

func compute(a, b int, op func(int, int) int) int {
    return op(a, b)
}

fmt.Println(compute(4, 6, multiply)) // 24
\`\`\`

## Write no parentheses at the call site

\`multiply\` is the function value. \`multiply()\` runs the function with no arguments. That does not compile here, because \`multiply\` needs two arguments. This is the most common mistake when you pass a function. The error message often makes it hard to find the real problem.

The compiler catches this mistake, so it will not ship in working code. The message complains about arguments to \`multiply\`. This can send you to look in the wrong function.

\`\`\`go
compute(4, 6, multiply)   // passes the function
compute(4, 6, multiply()) // compile error: not enough arguments
\`\`\`

## The signatures must match

\`op func(int, int) int\` needs a function that takes two ints and returns one int. A function that returns \`(int, error)\` does not fit. A function that takes \`float64\` values also does not fit. Go does not convert one function type into another for you.

## Comparators in the standard library

\`\`\`go
sort.Slice(people, func(i, j int) bool {
    return people[i].Age < people[j].Age
})
\`\`\`

\`sort.Slice\` does the sorting steps. You supply the rule for the order. A comparator compares two values and says which comes first. \`strings.Map\` and \`sort.SliceStable\` use the same form.

> **Why it matters:** a function parameter gives you the strategy pattern without inheritance. Inheritance means a type gets fields and methods from another type. Go needs no interface, no subclass, and no factory for this. One parameter accepts a function. The caller decides what runs inside the loop.

## When not to pass a function

If the operation never changes, pass the values and call the function directly inside. A parameter that always receives \`multiply\` adds a jump for the reader with no gain. Every reader must go to the call site to learn what runs.

Pass a function when the operation changes per call. When the operation is fixed, call it by name inside the function and keep the signature simple.`,
    exercise: `Pass a function to \`compute\`. Do these steps:

1. Run the file. It prints \`24\`.
2. Add \`func add(x, y int) int { return x + y }\` and print \`compute(4, 6, add)\`. It prints \`10\`. Remove the extra print and the \`add\` function.
3. Change the call to \`compute(4, 6, multiply())\` and read the compile error. Remove the parentheses so the file builds again.

\`\`\`
Expected output:
24
\`\`\``,
    hints: [
      "Pass the function name with no parentheses. `multiply` is a value you can pass. `multiply()` calls the function.",
      "Write the parameter type as `op func(int, int) int`.",
      "Call it with `compute(4, 6, multiply)`. Print the result.",
    ],
    keyTakeaway:
      "Pass a function by name, with no parentheses, when the other function should choose when to run it. Adding `()` runs it at the call site instead.",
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

A function can return another function. The returned function is set up with values from the first call. One function body can make many functions with different settings.

\`\`\`go
func multiplier(factor int) func(int) int {
    return func(x int) int {
        return x * factor
    }
}

triple := multiplier(3)
fmt.Println(triple(7)) // 21
\`\`\`

## How the two calls work

\`multiplier(3)\` builds a function. It calculates nothing yet. \`triple(7)\` runs that function. Read it as two steps: build, then run.

\`multiplier(3)(7)\` does both steps in one expression and returns 21. This form is fine for one quick use. It is hard to read when the code grows.

## The returned function is a closure

\`factor\` is captured by the returned function. To capture means the returned function keeps a reference to the variable. This is the same as \`count\` in the counter lesson. A factory is a function that returns other functions. A factory makes a group of functions that share one setting.

The returned function does not need to know where it was created. You can store it in a struct field, put it in a map, or pass it to another function. It still remembers \`factor\`.

## The captured value does not change later

\`\`\`go
factor := 2
double := multiplier(factor)
factor = 100
fmt.Println(double(5)) // 10
\`\`\`

The change to \`factor\` does nothing. \`multiplier\` received a copy of the value 2. Go passes arguments by value. A value copy is a copy of the data, not a reference to the original variable.

## Middleware factories

\`\`\`go
func withLogging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        log.Println(r.Method, r.URL.Path)
        next.ServeHTTP(w, r)
    })
}
\`\`\`

Middleware is code that runs before or after a handler. Each call wraps a handler in one more layer. Three factories stacked give you logging, auth, and timing. Auth checks who the user is. You do not change the handler itself.

> **Gotcha:** building the closure inside a loop that runs often creates a new function value on every iteration. Build it one time before the loop and reuse it.

Return a function when the setting is chosen one time and used many times. If every call passes a different value, take a parameter instead.`,
    exercise: `Return a function from \`multiplier\`. Do these steps:

1. Run the file. It prints \`21\`.
2. Add \`quad := multiplier(4)\` and print \`quad(7)\`. It prints \`28\`. Remove those two lines.
3. Replace the two lines in \`main\` with \`fmt.Println(multiplier(3)(7))\` and run it. It also prints \`21\`. Restore the named \`triple\` version.

\`\`\`
Expected output:
21
\`\`\``,
    hints: [
      "The outer function returns a function value. Write its result type as `func(int) int`.",
      "Return this literal from the body of `multiplier`: `func(x int) int { return x * factor }`.",
      "Build the function with `triple := multiplier(3)`. Call it with `triple(7)` to get `21`.",
    ],
    keyTakeaway:
      "A factory returns a closure that remembers the arguments from the factory call. One function body can make many functions with different settings.",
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

\`defer\` runs a call when the function returns. Write the cleanup call once, right after you get the thing to clean up. It runs on every path out of the function, including early returns.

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

## Arguments are copied when defer runs

Go copies the arguments at the moment the \`defer\` statement runs. So the value 10 is copied into the deferred call. Setting \`x\` to 20 after that does not change the copy. The deferred call prints 10.

The deferred call does not read the variable later. It receives a copy at the time of the \`defer\` statement.

## Deferred calls run in reverse order

\`\`\`go
defer fmt.Println("first")
defer fmt.Println("second")
// prints second, then first
\`\`\`

This order is right for cleanup. If you open A and then B, you close B and then A. Each deferred call goes on a stack. A stack adds and removes values at one end only. At return, Go takes the calls off the stack, last in first out. The last \`defer\` runs first.

## defer runs during a panic

Deferred calls also run when the function panics. To panic means the program stops normal flow with an error. So \`defer mu.Unlock()\` still runs during a panic. The next caller is not stuck waiting for the lock. After the deferred calls run, the panic continues unless something recovers. The next lesson covers \`recover\`.

> **Gotcha:** if you want the value at run time, defer a closure: \`defer func() { fmt.Println(x) }()\`. A closure reads \`x\` when it runs, so it prints 20. Passing \`x\` as an argument copies the value early and does not do this.

## Where to put the defer

Put \`defer\` on the line after the thing it cleans up:

\`\`\`go
f, err := os.Open(path)
if err != nil {
    return err
}
defer f.Close()
\`\`\`

If you move the \`defer\` above the error check, you call \`Close\` on a nil file. A nil file has no value. This causes a panic in the cleanup code.

Use \`defer\` right after a successful open or lock. Do not pass arguments you expect to change. Remember that the last defer runs first.`,
    exercise: `Run a deferred call and check which value it receives. Do these steps:

1. Run the file. It prints \`current: 20\` first, then \`deferred: 10\`.
2. Move the \`defer\` line below \`x = 20\` and run it. The deferred line now prints \`20\`. Move the \`defer\` back above the assignment.
3. Add \`defer fmt.Println("second")\` after the existing defer and run it. \`second\` prints before \`deferred: 10\`. Remove the extra line.

\`\`\`
Expected output:
current: 20
deferred: 10
\`\`\``,
    hints: [
      "A deferred call keeps the argument values from the moment the `defer` statement ran.",
      "`defer fmt.Println(\"deferred:\", x)` copies `x` at that point. A later assignment to `x` does not change the copy.",
      "Write `x = 20`, then `fmt.Println(\"current:\", x)` to print `current: 20`. Leave the defer above the assignment.",
    ],
    keyTakeaway:
      "Deferred calls run when the function returns, in reverse order. Their arguments are copied the moment `defer` runs.",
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

\`panic\` stops normal flow and can stop the whole program. \`recover\` stops a panic in a deferred function and lets the program continue.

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

## What panic does

\`panic\` stops the current function and starts unwinding the stack. To unwind means deferred calls run as each function returns. If nothing recovers, the program prints the panic value and the goroutine stack, then exits with status 2. A goroutine is a function that runs at the same time as other functions. The stack holds data for each active call.

## Where recover works

\`recover()\` returns the panic value while the stack unwinds. Only a deferred call runs at that moment. So \`recover\` works only inside a deferred function.

\`\`\`go
func wrong() {
    recover() // returns nil, does nothing
    panic("boom")
}
\`\`\`

In this code, no panic is in progress when \`recover()\` runs. It returns nil, and the panic after it proceeds as normal. A helper function that calls \`recover()\` and returns the value also fails. The helper is not the deferred call itself, so it cannot recover.

## The panic value can be any type

\`panic("boom")\` passes a string. \`panic(errors.New("boom"))\` passes an \`error\`. A type assertion gets the original type back. A type assertion checks the type of a value stored in an interface:

\`\`\`go
if err, ok := r.(error); ok {
    log.Println("recovered:", err)
}
\`\`\`

> **Why it matters:** a panic in a goroutine with no \`recover\` stops the whole program, including every other request in progress. One deferred \`recover\` at the top of a worker limits the damage to one job.

## When to use panic and recover

Do not use \`panic\` for failures you expect. A missing file, bad JSON, and a failed query are errors. Return them as errors. Use \`panic\` only for broken invariants. An invariant is a condition that must always be true. Examples are a nil map write, an index out of range, or a missing config that should have failed at startup.

Put \`recover\` at the top of a goroutine or a server, not in the middle of the call stack. A \`recover\` in the middle hides the bug that caused the panic.

Return errors for things that can happen. Use \`panic\` for things that cannot happen. Use \`recover\` one time, at the top.`,
    exercise: `Catch a panic with \`recover\` in a deferred function. Do these steps:

1. Run the file. It prints \`Recovered: boom\`, then \`Program continues\`.
2. Delete the whole \`defer func() { ... }()\` block and run it. The program stops with \`panic: boom\`. Put the block back.
3. Change the panic value to \`panic(42)\` and run it. It prints \`Recovered: 42\`. Change it back to \`panic("boom")\`.

\`\`\`
Expected output:
Recovered: boom
Program continues
\`\`\``,
    hints: [
      "Put `recover()` inside a deferred function. It returns a value only while a panic unwinds.",
      "Write `defer func() { if r := recover(); r != nil { ... } }()` before the code that panics.",
      "Inside the deferred function, print `Recovered:` with `r`. Then write `panic(\"boom\")` after the defer.",
    ],
    keyTakeaway:
      "`recover` works only inside a deferred function. It turns a panic into a normal return. Use it at the top of a goroutine, not around ordinary errors.",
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
