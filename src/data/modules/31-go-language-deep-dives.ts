import type { Lesson } from "@/types/curriculum";

export const MODULE_31_LESSONS: Lesson[] = [
  {
    id: "31-01",
    moduleId: "31-go-language-deep-dives",
    title: "Variadic Functions: the Slice Behind the Dots",
    slug: "variadic-functions",
    explanationMarkdown: `# Variadic Functions: the Slice Behind the Dots

A variadic function accepts a variable number of arguments. You write the type as \`...T\`. Go collects the arguments into a slice of type \`T\` inside the function. Use a variadic parameter when the caller does not know how many arguments it will pass.

\`\`\`go
func sum(nums ...int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}
\`\`\`

| Call site | What the function receives |
| :--- | :--- |
| \`sum(1, 2, 3)\` | a new \`[]int\` with length 3 |
| \`sum()\` | a nil \`[]int\` with length 0 |
| \`sum(items...)\` | the same slice header as \`items\` |

## What the three dots do

Inside \`sum\`, \`nums\` is a plain \`[]int\` slice. It is not a special type. You can call \`len(nums)\`. You can range over it. You can index it. You can pass it to any function that takes a slice. Go packs the arguments into a slice before the call.

A call with no arguments is legal. Go passes a nil slice. \`len\` of a nil slice is 0. The loop runs zero times. Use \`total := 0\`, not \`total := nums[0]\`. The second form panics on an empty call.

## Two ways to pass a slice

If you already have a slice, you choose how to pass it:

- \`sum(items...)\` spreads the elements. The function receives one argument for each element.
- \`sum(items)\` does not compile. The function wants \`int\` values, but you passed a slice.

\`append\` works the same way:

\`\`\`go
dst = append(dst, src...) // add every element of src
dst = append(dst, src)    // add src as one element, only if dst is [][]int
\`\`\`

The second line compiles only if the element type of \`dst\` is a slice. Otherwise the compiler reports that \`[]int\` is not an \`int\`. Read \`...\` as "each element".

## The spread shares the array

\`sum(items...)\` does not copy the elements. Go builds a slice header that points to the same array as \`items\`. So \`nums[0] = 99\` inside the function changes \`items[0]\` outside the function.

\`\`\`go
func bumpFirst(nums ...int) {
    if len(nums) > 0 {
        nums[0] = 99
    }
}

items := []int{1, 2, 3}
bumpFirst(items...)
fmt.Println(items[0]) // 99
\`\`\`

> **Gotcha:** \`append\` inside the function shares the same array. If the caller slice has spare capacity, \`append(nums, 4)\` writes into the caller array. The caller does not see the new length, but the value is in the array. The next append overwrites it.

## When to use variadic or a slice

Use \`...T\` when the number of arguments is open. A log call and a query builder are examples.

Use \`nums []int\` when every caller already has a slice and no caller passes loose values. The call is then \`sum(items)\`, with no dots. The sharing rules are the same.

**The practical rule:** a variadic parameter is a slice inside the function. The dots put the arguments into a slice. The dots do not copy the elements.`,
    exercise: `Write \`99\` into the first element of \`nums\` in \`bumpFirst\`. Then run the code and check the output.

1. Finish \`bumpFirst\` so it writes \`99\` into the first element of \`nums\`.
2. Leave \`sum(items...)\` as it is.
3. Print the first item before and after \`bumpFirst(items...)\`.
4. Run the code. Compare the output with the expected output below.

\`\`\`
Expected output:
sum=6
before=1
after=99
\`\`\`

The \`after\` line shows that \`nums\` and \`items\` share one array.`,
    hints: [
      "Use the slice `nums` inside `bumpFirst`. It points to the same array as the caller slice `items`.",
      "Write to the first element with `nums[0] = 99`. The function returns nothing.",
      "Use this code: `if len(nums) > 0 { nums[0] = 99 }`.",
    ],
    keyTakeaway:
      "A variadic parameter is a `[]T` slice inside the function, and `slice...` spreads the elements without copying them.",
    starterCode: `package main

import "fmt"

func sum(nums ...int) int {
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}

func bumpFirst(nums ...int) {
	// TODO: write 99 into the first element of nums
}

func main() {
	items := []int{1, 2, 3}

	fmt.Printf("sum=%d\\n", sum(items...))
	fmt.Printf("before=%d\\n", items[0])

	bumpFirst(items...)
	fmt.Printf("after=%d\\n", items[0])
}
`,
    solutionCode: `package main

import "fmt"

func sum(nums ...int) int {
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}

func bumpFirst(nums ...int) {
	if len(nums) > 0 {
		nums[0] = 99
	}
}

func main() {
	items := []int{1, 2, 3}

	fmt.Printf("sum=%d\\n", sum(items...))
	fmt.Printf("before=%d\\n", items[0])

	bumpFirst(items...)
	fmt.Printf("after=%d\\n", items[0])
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the sum and the aliased first item",
        type: "stdout_exact",
        expected: "sum=6\nbefore=1\nafter=99",
      },
      {
        id: "t2",
        description: "Shows the variadic argument changed the caller's slice",
        type: "stdout_contains",
        expected: "after=99",
      },
    ],
  },
  {
    id: "31-02",
    moduleId: "31-go-language-deep-dives",
    title: "Named Results and Naked Returns",
    slug: "named-results-and-naked-returns",
    explanationMarkdown: `# Named Results and Naked Returns

Named results give names to the return values in the function signature. The names are variables inside the function body. Use named results when a deferred function must change a return value before the caller receives it.

\`\`\`go
func withdraw(amount int) (balance int, err error) {
    if amount > 100 {
        err = errors.New("insufficient funds")
        return
    }
    balance = 100 - amount
    return
}
\`\`\`

In this signature, the function returns a \`balance\` and an \`err\`. Both names exist inside the body.

## What named results are

\`balance\` and \`err\` are declared when the function starts. The signature fixes their types. Their starting values are the zero values: \`0\` for \`int\` and \`nil\` for \`error\`. Assign to them with \`=\`. Do not declare them again.

\`\`\`go
func total() (sum int) {
    sum := 0 // compile error: no new variables on left side of :=
    return
}
\`\`\`

\`sum := 0\` does not compile. \`sum\` already exists, so the left side has no new variable. Write \`sum = 0\` instead. Or delete the line. The zero value is already \`0\`.

## What a bare return does

A bare return is \`return\` with no values. Go allows a bare return only when the results are named. A bare return sends the current values of the named results. It is the same as \`return balance, err\`.

A bare return is clear in a short function. It is hard to read in a long function. The reader must find the last assignment to each name. Many teams do not use bare returns in functions that do not fit on one screen.

## How defer works with named results

Go runs the steps in this order:

1. The return statement assigns the named results.
2. Deferred calls run, last in first out. A deferred call is a call you register with \`defer\` to run when the function returns.
3. The caller receives the final values.

A deferred closure can change a named result at step 2. One deferred function can add context to every error return:

\`\`\`go
func withdraw(amount int) (balance int, err error) {
    defer func() {
        if err != nil {
            err = fmt.Errorf("withdraw %d: %w", amount, err)
        }
    }()

    if amount > 100 {
        err = errors.New("insufficient funds")
        return
    }
    balance = 100 - amount
    return
}
\`\`\`

A deferred function can also change a result that is not an error. For example, it can add a computed field before the function returns.

> **Gotcha:** the deferred function must assign to the named result with \`=\`. \`err := fmt.Errorf(...)\` inside the closure creates a new local variable. The caller still receives the original error.

## When to use named results

Use named results to document the return values. Use named results when a deferred function must change a return value. Still write the return values in full, as \`return balance, err\`. A bare return saves typing, but it hides which values leave the function. It is not faster and it is not safer.

**The practical rule:** name the results when the names help the reader or a deferred function must change them. Write the return values in full.`,
    exercise: `Add one deferred function to \`withdraw\`. The deferred function wraps every non-nil error with the operation name and the amount. Then print the balance and the error.

1. Keep the named results \`(balance int, err error)\`.
2. Add a deferred function. If \`err\` is not nil, wrap it so the message becomes \`withdraw 150: insufficient funds\`.
3. Use a bare \`return\` in both branches.
4. Print the balance and the error.

\`\`\`
Expected output:
balance=0
err=withdraw 150: insufficient funds
\`\`\`

The balance is 0. The failed branch never assigns a value to \`balance\`.`,
    hints: [
      "Use a deferred function. It runs after the return values are set, so it can change the named result `err`.",
      "Put `defer func() { ... }()` at the start of `withdraw`. Inside it, assign to `err` with `=`, not `:=`.",
      "Use this line inside `if err != nil`: `err = fmt.Errorf(\"withdraw %d: %w\", amount, err)`.",
    ],
    keyTakeaway:
      "Named results are variables from the start of the function, so a deferred function can change what the caller receives.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func withdraw(amount int) (balance int, err error) {
	if amount > 100 {
		err = errors.New("insufficient funds")
		return 0, err
	}

	balance = 100 - amount
	return balance, nil
}

func main() {
	b, err := withdraw(150)
	fmt.Printf("balance=%d\\n", b)
	fmt.Printf("err=%v\\n", err)
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func withdraw(amount int) (balance int, err error) {
	defer func() {
		if err != nil {
			err = fmt.Errorf("withdraw %d: %w", amount, err)
		}
	}()

	if amount > 100 {
		err = errors.New("insufficient funds")
		return
	}

	balance = 100 - amount
	return
}

func main() {
	b, err := withdraw(150)
	fmt.Printf("balance=%d\\n", b)
	fmt.Printf("err=%v\\n", err)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the zero balance and the wrapped error",
        type: "stdout_exact",
        expected: "balance=0\nerr=withdraw 150: insufficient funds",
      },
      {
        id: "t2",
        description: "Shows the deferred function rewrote the named error",
        type: "stdout_contains",
        expected: "err=withdraw 150: insufficient funds",
      },
    ],
  },
  {
    id: "31-03",
    moduleId: "31-go-language-deep-dives",
    title: "defer: When It Runs and What It Captures",
    slug: "defer-order-and-capture",
    explanationMarkdown: `# defer: When It Runs and What It Captures

\`defer\` registers a call to run when the surrounding function returns. Write \`defer\` right after you acquire a resource. The cleanup runs on every return path. You write it once.

\`\`\`go
conn, err := pool.Acquire(ctx)
if err != nil {
    return err
}
defer conn.Release()
\`\`\`

You register the call now. Go runs it when the function returns. Go runs it on every path, including panic paths.

## When arguments are evaluated

\`defer\` evaluates the function and its arguments at the \`defer\` statement. It stores the call. It runs the call later. So this code prints \`1\`, not \`2\`:

\`\`\`go
x := 1
defer fmt.Println(x)
x = 2
\`\`\`

To read the value at return time, defer a closure with no arguments. The closure body runs later, so it reads \`x\` then:

\`\`\`go
x := 1
defer func() { fmt.Println(x) }()
x = 2 // prints 2
\`\`\`

Both forms are correct. Use the first form to save the value now. Use the closure form to read the value at return time.

## The order deferred calls run in

Go runs deferred calls in reverse order. The last call you register runs first.

\`\`\`go
defer fmt.Println("first")
defer fmt.Println("second")
defer fmt.Println("third")
// third, second, first
\`\`\`

This order matters. You usually acquire resources in one order. You must release them in the opposite order. For example: open the file, take the lock, release the lock, close the file.

## Common mistake: defer inside a loop

A \`defer\` in a loop body does not run at the end of the iteration. It runs when the function returns. A loop over ten thousand rows that opens a file on each pass holds ten thousand deferred calls. All the files stay open until the function returns.

\`\`\`go
for _, name := range names {
    f, err := os.Open(name)
    if err != nil {
        return err
    }
    defer f.Close() // all of them run at the end
}
\`\`\`

Use one of two fixes. Close the file at the end of the loop body. Or move the loop body into its own function, so each pass gets its own return:

\`\`\`go
for _, name := range names {
    if err := readOne(name); err != nil {
        return err
    }
}
\`\`\`

> **Gotcha:** a deferred call still runs if the function panics. This is usually what you want for cleanup. But a deferred \`recover\` (\`recover\` stops a panic) can also stop a panic you wanted to crash the program. Choose this on purpose.

## How to write a deferred call

Keep the deferred call to one job. \`defer f.Close()\` does one job. A deferred function that writes a report, sends a metric, and updates three counters does too much. If a deferred function can fail, it needs its own error handling. It cannot change the return value unless the results are named.

**The practical rule:** write \`defer\` on the line after you acquire a resource. Keep the deferred call to one job. Do not put \`defer\` in a loop body that runs many times.`,
    exercise: `Add a deferred print inside the loop. Then run the code and check the order of all deferred calls.

1. Inside the loop, add \`defer fmt.Println("loop", i)\`.
2. Do not change the two \`defer\` statements above the loop.
3. Do not change the final print.
4. Run the code. Compare the output with the expected output below.

\`\`\`
Expected output:
body done
loop 3
loop 2
loop 1
second deferred
first deferred
\`\`\`

\`body done\` prints first. The function body finishes before any deferred call runs.`,
    hints: [
      "Use `defer` inside the loop body. Go saves the value of `i` at each \`defer\` statement.",
      "Add this line inside the loop: `defer fmt.Println(\"loop\", i)`.",
      "The last deferred call registered runs first. So the loop prints 3, 2, 1, then the two earlier deferred calls run.",
    ],
    keyTakeaway:
      "`defer` saves its arguments immediately, runs deferred calls in reverse order at return, and a `defer` in a loop runs only when the function returns.",
    starterCode: `package main

import "fmt"

func main() {
	defer fmt.Println("first deferred")
	defer fmt.Println("second deferred")

	for i := 1; i <= 3; i++ {
		// TODO: defer a print of "loop" and the current i
	}

	fmt.Println("body done")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	defer fmt.Println("first deferred")
	defer fmt.Println("second deferred")

	for i := 1; i <= 3; i++ {
		defer fmt.Println("loop", i)
	}

	fmt.Println("body done")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the body first, then every deferred call in reverse",
        type: "stdout_exact",
        expected: "body done\nloop 3\nloop 2\nloop 1\nsecond deferred\nfirst deferred",
      },
    ],
  },
  {
    id: "31-04",
    moduleId: "31-go-language-deep-dives",
    title: "panic and recover at the Boundary",
    slug: "panic-and-recover-at-the-boundary",
    explanationMarkdown: `# panic and recover at the Boundary

\`panic\` stops normal execution. \`recover\` stops a panic and returns its value. Use \`recover\` at the boundary of your program, where your program meets outside input or runs background work. One recover can stop one panic so the rest of the program continues.

\`\`\`go
func safeRun(name string, fn func()) {
    defer func() {
        if r := recover(); r != nil {
            fmt.Printf("%s recovered: %v\\n", name, r)
        }
    }()
    fn()
}
\`\`\`

## What panic does

\`panic\` stops normal execution in the current function. Go runs the deferred calls in that function. Then Go runs the deferred calls in the caller. The panic moves up the call stack until a \`recover\` stops it or the program exits. On exit, Go prints the panic value and a stack trace. The exit status is 2. A stack trace lists the active function calls.

A panic is not an error return. The caller gets no value to check. Use \`panic\` only for a state the program cannot continue from, such as writing to a nil map or using an index out of range.

## What recover does

\`recover\` returns the panic value only in these conditions:

- You call \`recover\` directly in a function that runs as a \`defer\`.
- The panic is in the same goroutine. A goroutine is a lightweight thread of execution that Go manages.
- The panic is still moving up the stack.

In all other cases, \`recover\` returns \`nil\`.

\`\`\`go
func bad() {
    r := recover() // nil, this is not a deferred call
    fmt.Println(r)
}
\`\`\`

A \`recover\` in one goroutine cannot stop a panic in another goroutine. Each goroutine that can panic needs its own \`recover\` in a deferred function.

> **Gotcha:** if the deferred function calls a helper, and the helper calls \`recover\`, the panic does not stop. Put the \`recover\` call directly in the deferred function itself.

\`recover\` does not resume the function that panicked. The panic ends. The deferred function returns. The function that holds the \`defer\` returns normally. In \`safeRun\`, the \`fn\` call stops. \`safeRun\` returns to \`main\`.

## Where to use recover

Use \`recover\` where your program meets the outside world:

- HTTP middleware that turns a panic into a 500 response and a log line,
- the top of a worker loop that keeps taking jobs,
- the first line of a goroutine you started.

Do not use \`recover\` in the middle of business logic. A \`recover\` in the middle of a calculation hides a bug. It can leave data half written. It can return a value the caller thinks is valid. Let the panic move to the boundary. Decide there.

## What a recovered value is

The value \`r\` from \`recover\` has type \`any\`. It can be a string, an \`error\`, or a struct that code passed to \`panic\`. Convert it at the boundary so the rest of your system sees one type:

\`\`\`go
if r := recover(); r != nil {
    err := fmt.Errorf("panic: %v", r)
    log.Printf("%v\\n%s", err, debug.Stack())
}
\`\`\`

Log the stack trace with \`debug.Stack()\`. Without the stack trace, you know a panic happened. You do not know where.

**The practical rule:** use \`panic\` only when continuing would corrupt data. Use \`recover\` once at the boundary. Log the stack trace.`,
    exercise: `Finish \`safeRun\` so it catches a panic, prints the panic value, and lets the caller continue.

1. Finish \`safeRun\` so the deferred function prints the panic value.
2. Format the line as \`job-b recovered: boom\`.
3. Do not change \`main\`.
4. Run the code. After the second job, the program must print \`main continues\`.

\`\`\`
Expected output:
job-a start
job-b start
job-b recovered: boom
main continues
\`\`\`

If \`main continues\` is missing, \`recover\` did not stop the panic.`,
    hints: [
      "Use `recover()` inside the deferred function. It returns the panic value only there.",
      "Capture the value with `if r := recover(); r != nil`. Print `r` with `%v`.",
      "Use this line: `fmt.Printf(\"%s recovered: %v\\n\", name, r)`.",
    ],
    keyTakeaway:
      "`recover` stops a panic only when it runs directly in a deferred function in the same goroutine, so put it at the boundary of the program.",
    starterCode: `package main

import "fmt"

func safeRun(name string, fn func()) {
	defer func() {
		if r := recover(); r != nil {
			fmt.Printf("%s failed\\n", name)
		}
	}()

	fn()
}

func main() {
	safeRun("job-a", func() {
		fmt.Println("job-a start")
	})

	safeRun("job-b", func() {
		fmt.Println("job-b start")
		panic("boom")
	})

	fmt.Println("main continues")
}
`,
    solutionCode: `package main

import "fmt"

func safeRun(name string, fn func()) {
	defer func() {
		if r := recover(); r != nil {
			fmt.Printf("%s recovered: %v\\n", name, r)
		}
	}()

	fn()
}

func main() {
	safeRun("job-a", func() {
		fmt.Println("job-a start")
	})

	safeRun("job-b", func() {
		fmt.Println("job-b start")
		panic("boom")
	})

	fmt.Println("main continues")
}
`,
    tests: [
      {
        id: "t1",
        description: "Recovers the panic and keeps the program running",
        type: "stdout_exact",
        expected: "job-a start\njob-b start\njob-b recovered: boom\nmain continues",
      },
      {
        id: "t2",
        description: "Shows the worker reported the panic and carried on",
        type: "stdout_contains",
        expected: "job-b recovered: boom\nmain continues",
      },
    ],
  },
  {
    id: "31-05",
    moduleId: "31-go-language-deep-dives",
    title: "Slice Aliasing and the Full Slice Expression",
    slug: "slice-aliasing-and-full-slice",
    explanationMarkdown: `# Slice Aliasing and the Full Slice Expression

A sub-slice shares the array of the original slice. Its capacity runs to the end of that array. So \`append\` on a sub-slice can write into the original array. The full slice expression \`s[a:b:c]\` limits the capacity and stops that write.

\`\`\`go
base := []int{1, 2, 3, 4}
s := base[1:3]    // len 2, cap 3
t := base[1:3:3]  // len 2, cap 2
\`\`\`

| Expression | Length | Capacity |
| :--- | :--- | :--- |
| \`base[1:3]\` | 2 | \`cap(base) - 1\` |
| \`base[1:3:3]\` | 2 | 2 |
| \`base[1:3:4]\` | 2 | 3 |

## What a slice is

A slice has three parts: a pointer to an element, a length, and a capacity. The slice does not own the elements. It points into an array that other code allocated.

Two slices from the same array point into the same memory. If you write \`s[0]\`, you write the array. Every other slice that covers that index sees the new value.

\`\`\`go
base := []int{1, 2, 3, 4}
s := base[1:3]
s[0] = 99
fmt.Println(base) // [1 99 3 4]
\`\`\`

This sharing is normal. It keeps slices cheap. No elements are copied. No new array is allocated.

## How append uses spare capacity

\`append\` checks if the slice has spare capacity. If \`len(s) < cap(s)\`, \`append\` stores the new value in the array at the position after the current length. It returns a longer slice header. It does not allocate a new array.

\`\`\`go
base := []int{1, 2, 3, 4}
s := base[1:2]     // len 1, cap 3
s = append(s, 99)  // writes base[2]
fmt.Println(base)  // [1 2 99 4]
\`\`\`

The code that owns \`base\` did not call \`append\`, but its array changed. If \`len == cap\`, \`append\` allocates a new array and copies the elements. The new slice no longer shares the old array. So the same \`append\` code can change the original array in one case and not change it in another case.

## What the third index does

The full slice expression \`s[a:b:c]\` sets the length to \`b-a\`. It sets the capacity to \`c-a\`. The third index does not change which elements you see. It changes how much spare capacity \`append\` can use.

\`\`\`go
base := []int{1, 2, 3, 4}
safe := base[1:2:2] // len 1, cap 1
safe = append(safe, 77)
fmt.Println(base)   // [1 2 3 4], unchanged
fmt.Println(safe)   // [2 77]
\`\`\`

Now \`safe\` has no spare capacity. So \`append\` must allocate a new array. The receiver gets its own array. The sender array stays unchanged.

> **Gotcha:** \`s[a:b]\` keeps capacity up to the end of the original array. This is true even if \`b\` looks like a natural end. Code that appends to such a slice can overwrite the element just past \`b\`.

## When to copy a slice

Capping the capacity is cheap. It changes one field in the slice header. It copies no elements.

When the receiver needs its own independent slice, copy the elements:

\`\`\`go
out := append([]int(nil), s...)
// or, in modern Go:
out := slices.Clone(s)
\`\`\`

This allocates a new array. It copies every element. Use a copy when the data crosses a real boundary. Examples: you return a sub-slice from a package, or you hand a buffer to another goroutine.

**The practical rule:** if you pass a sub-slice to code that may append, use \`s[a:b:c]\`. It costs nothing and shows who owns the array.`,
    exercise: `Run the code to see the first \`append\` change \`base\`. Then change the second slice to the three-index form and run the code again.

1. Run the file. The first \`append\` changes \`base\`.
2. Change \`safe := base[1:2]\` to \`safe := base[1:2:2]\`.
3. Run the code again. The second \`append\` must allocate a new array, so \`base\` stays the same.
4. Print all three lines.

\`\`\`
Expected output:
base after leak: [1 2 99 4]
base after safe: [1 2 99 4]
safe: [2 77]
\`\`\`

The third line shows that the capped slice got its own array.`,
    hints: [
      "Use the three-index form on `safe`. A sub-slice shares the array, and its capacity runs to the end of the array unless you cap it.",
      "Set the capacity so `append` has no spare capacity: `base[1:2:2]`.",
      "Change this line: `safe := base[1:2:2]`. Change nothing else.",
    ],
    keyTakeaway:
      "A sub-slice shares the array and keeps capacity to the end of it, and `s[a:b:c]` caps the capacity so `append` allocates instead of overwriting.",
    starterCode: `package main

import "fmt"

func main() {
	base := []int{1, 2, 3, 4}

	leak := base[1:2]
	leak = append(leak, 99)
	fmt.Println("base after leak:", base)

	safe := base[1:2]
	safe = append(safe, 77)
	fmt.Println("base after safe:", base)
	fmt.Println("safe:", safe)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	base := []int{1, 2, 3, 4}

	leak := base[1:2]
	leak = append(leak, 99)
	fmt.Println("base after leak:", base)

	safe := base[1:2:2]
	safe = append(safe, 77)
	fmt.Println("base after safe:", base)
	fmt.Println("safe:", safe)
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the leak, then the capped slice that leaves base alone",
        type: "stdout_exact",
        expected: "base after leak: [1 2 99 4]\nbase after safe: [1 2 99 4]\nsafe: [2 77]",
      },
    ],
  },
  {
    id: "31-06",
    moduleId: "31-go-language-deep-dives",
    title: "Copies, Pointers, and Heap Escapes",
    slug: "copies-pointers-and-escapes",
    explanationMarkdown: `# Copies, Pointers, and Heap Escapes

A copy copies fields. It does not copy the data that slice, map, and pointer fields point to. A pointer is a value that holds a memory address. Escape analysis is a compiler check that decides if a value must move to the heap.

\`\`\`go
type Report struct {
    Name  string
    Lines []int
}

clone := rep // copies the string and the slice header
\`\`\`

| What you copy | What the copy shares |
| :--- | :--- |
| \`int\`, \`bool\`, \`string\` | nothing |
| a struct | nothing, copied field by field |
| a slice field | the array |
| a map field | the hash table |
| \`*T\` | the value it points at |

## What a struct copy does

Assignment copies each field. For a string field, Go copies the header and a pointer to bytes that never change. Sharing those bytes is safe. For a slice field, Go copies the three-word header: a pointer, a length, and a capacity. So both structs point to the same array.

\`\`\`go
rep := Report{Name: "daily", Lines: []int{10, 20}}
clone := rep
clone.Name = "weekly"
clone.Lines[0] = 99

fmt.Println(rep.Name)  // daily, the string field was copied
fmt.Println(rep.Lines) // [99 20], the array was shared
\`\`\`

If you need a fully independent copy, copy the slice field too. Go has no automatic deep copy. A deep copy copies the data inside the fields, not only the fields. You must write that copy yourself.

## What a pointer copy does

Copying a \`*T\` value copies the address. You get a second pointer to the same value. A write through one pointer is visible through the other pointer. This is the purpose of pointers. It also means a struct with a pointer field still shares data after you copy the struct.

## What escape analysis does

Escape analysis is a check the compiler runs. It asks: can the address of this value outlive the function? If the answer is yes, the compiler moves the value to the heap. The heap is memory the garbage collector manages. If the answer is no, the value stays on the stack. The stack is memory for the current function calls. Reclaiming stack memory costs nothing.

\`\`\`go
func build() *Report {
    r := Report{Name: "daily"}
    return &r // r escapes, so it is heap allocated
}
\`\`\`

Returning \`&r\` is correct in Go. The pointer is not invalid after return. The compiler moves \`r\` to the heap before the return. If you take the address of a value that never leaves the function, the value stays on the stack.

You can see this decision with \`go build -gcflags="-m"\`. It prints \`moved to heap\` lines. Use it to debug allocation. Do not use it as a design rule.

## When heap allocation matters

A heap allocation gives the garbage collector work. A loop that allocates one million small structs spends time in garbage collection (GC). A loop that reuses one value does not.

Measure first. Do not avoid pointers because of this cost. Most code allocates freely and runs fine.

> **Rule of thumb:** a copy is shallow. A shallow copy copies the fields only. If the struct holds a slice, a map, or a pointer, the copy still shares that data. Copy that data too when the two copies must not affect each other.

**The practical rule:** copy values to make the fields independent. Do not expect a copy to make the pointed-to data independent. Let escape analysis decide stack or heap.`,
    exercise: `Copy a \`Report\` struct. Change the copy. Print what changed in the original, the size of the copy, and the type that \`build()\` returns.

1. Write \`99\` into the first element of the copy \`Lines\` slice.
2. Print the original name and the original lines.
3. Print \`unsafe.Sizeof(clone)\` as \`copy bytes: 40\`.
4. Call \`build()\`. Print its type. Then print the escape line that is already in \`main\`.

\`\`\`
Expected output:
name: daily
lines: [99 20]
copy bytes: 40
built type: *main.Report
escaped: &r outlives build, so r moves to the heap
\`\`\`

The name stays \`daily\`. The string field was copied. The lines change to \`[99 20]\`. The copy shares the slice array.`,
    hints: [
      "Use the copy `clone`. Copying a struct copies each field, but a slice field copies only the header, so both structs point to the same array.",
      "Write to the first element through the copy: `clone.Lines[0] = 99`.",
      "`unsafe.Sizeof(clone)` is 40 bytes: 16 bytes for the string plus 24 bytes for the slice header.",
    ],
    keyTakeaway:
      "Copying a struct copies its fields, not the arrays, maps, or values that those fields point to, and escape analysis moves a value to the heap if its address outlives the function.",
    starterCode: `package main

import (
	"fmt"
	"unsafe"
)

type Report struct {
	Name  string
	Lines []int
}

func build() *Report {
	r := Report{Name: "daily", Lines: []int{10, 20}}
	return &r
}

func main() {
	rep := Report{Name: "daily", Lines: []int{10, 20}}

	clone := rep
	clone.Name = "weekly"
	// TODO: change the first line through the copy

	fmt.Println("name:", rep.Name)
	fmt.Println("lines:", rep.Lines)
	fmt.Printf("copy bytes: %d\\n", unsafe.Sizeof(clone))

	r := build()
	fmt.Printf("built type: %T\\n", r)
	fmt.Println("escaped: &r outlives build, so r moves to the heap")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"unsafe"
)

type Report struct {
	Name  string
	Lines []int
}

func build() *Report {
	r := Report{Name: "daily", Lines: []int{10, 20}}
	return &r
}

func main() {
	rep := Report{Name: "daily", Lines: []int{10, 20}}

	clone := rep
	clone.Name = "weekly"
	clone.Lines[0] = 99

	fmt.Println("name:", rep.Name)
	fmt.Println("lines:", rep.Lines)
	fmt.Printf("copy bytes: %d\\n", unsafe.Sizeof(clone))

	r := build()
	fmt.Printf("built type: %T\\n", r)
	fmt.Println("escaped: &r outlives build, so r moves to the heap")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the copied name, the shared lines, and the escape facts",
        type: "stdout_exact",
        expected:
          "name: daily\nlines: [99 20]\ncopy bytes: 40\nbuilt type: *main.Report\nescaped: &r outlives build, so r moves to the heap",
      },
      {
        id: "t2",
        description: "Shows the slice field was shared between the two structs",
        type: "stdout_contains",
        expected: "lines: [99 20]",
      },
    ],
  },
  {
    id: "31-07",
    moduleId: "31-go-language-deep-dives",
    title: "Reading a Stack Trace",
    slug: "reading-a-stack-trace",
    explanationMarkdown: `# Reading a Stack Trace

A stack trace lists the active function calls when a panic happened. Read it from the top. The first line gives the panic value. The first frames give the functions that were running.

\`\`\`
panic: boom

goroutine 1 [running]:
main.worker()
    /app/main.go:12 +0x2c
main.main()
    /app/main.go:20 +0x1a
exit status 2
\`\`\`

## What the first line means

The first line is the panic value. \`panic: boom\` is the value that code passed to \`panic\`. If the value is a runtime error, the line names the failure. Examples: \`index out of range [3] with length 3\` and \`nil pointer dereference\`. Read this line first. It often names the type of bug by itself.

## What the goroutine line means

\`goroutine 1 [running]:\` means the main goroutine stopped. Other headers look like \`goroutine 7 [chan receive]:\`, \`goroutine 7 [select]:\`, or \`goroutine 7 [IO wait]:\`. The state in brackets tells you what that goroutine was doing when Go took the trace. A goroutine is a lightweight thread of execution that Go manages.

If the number is not \`1\`, the panic happened in a goroutine you started. It did not happen on the main path. Look in the code that started that goroutine.

## How to read the frames

Each frame is two lines. The first line is the function name. The second line gives the file and line number, indented under the function.

- The top frame is the innermost call. The panic happened there.
- Each frame below it is a caller of the frame above it.
- The bottom frame is your entry point. It is usually \`main.main\`, or the function where a goroutine started.

\`/app/main.go:12\` is the line in that file that was running. \`+0x2c\` is an offset inside the compiled function. The Go runtime uses the offset. You do not need it.

Start at the top frame from your own package. Skip \`runtime.\` frames and library frames. Do not skip them if the panic value points to them.

## How to capture a trace yourself

When you \`recover\` a panic, Go does not print a trace for you. \`runtime/debug.Stack()\` returns the trace of the current goroutine as bytes:

\`\`\`go
defer func() {
    if r := recover(); r != nil {
        log.Printf("recovered: %v\\n%s", r, debug.Stack())
    }
}()
\`\`\`

Log the whole trace in production. The frames below the \`recover\` point show who called the guarded function. That is often the useful part.

> **Gotcha:** line numbers change when you edit a file above them. Do not assert on \`file.go:12\` in a test. Assert on the function names and the panic value instead.

> **Gotcha:** a frame can be missing. The compiler can inline a function (inline means the compiler puts the function body at the call site and removes the call). Build with \`-gcflags="-l"\` when you need every frame. \`-l\` turns off inlining.

**The practical rule:** read the panic line first. Then read the top frame from your own package. The rest of the trace shows the calls that led there.`,
    exercise: `Print the goroutine header and the first two \`main.\` frames from the trace. Do not print file paths or line numbers. Then print \`recovered: boom\`.

1. Capture the trace with \`debug.Stack()\` inside the deferred function.
2. Print the first line. It is the goroutine header.
3. Print the first two frames that start with \`main.\` and do not contain \`.func\`. Remove the argument list from each frame.
4. Print \`recovered: boom\` last.

\`\`\`
Expected output:
goroutine 1 [running]:
main.safeRun
main.main
recovered: boom
\`\`\`

The frames are in innermost-first order. \`safeRun\` called \`fn\`. \`main\` called \`safeRun\`.`,
    hints: [
      "Use `debug.Stack()`. It returns the current goroutine trace as bytes. Convert it to a string and split it on newlines with `strings.Split`.",
      "Print line 0 for the goroutine header. Then loop over the other lines and select lines that start with `main.` and do not contain `.func`.",
      "For each selected line, do this: `if i := strings.Index(line, \"(\"); i >= 0 { line = line[:i] }`. Print the line. Stop after two frames.",
    ],
    keyTakeaway:
      "Read the panic value first, then the top frame from your own package, and test function names and messages instead of file and line numbers.",
    starterCode: `package main

import (
	"fmt"
	"runtime/debug"
	"strings"
)

func safeRun(fn func()) {
	defer func() {
		if r := recover(); r != nil {
			lines := strings.Split(string(debug.Stack()), "\\n")
			fmt.Println(lines[0])
			// TODO: print the first two main.* frames, without file or line numbers
			fmt.Println("recovered:", r)
		}
	}()

	fn()
}

func main() {
	safeRun(func() {
		panic("boom")
	})
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime/debug"
	"strings"
)

func safeRun(fn func()) {
	defer func() {
		if r := recover(); r != nil {
			lines := strings.Split(string(debug.Stack()), "\\n")
			fmt.Println(lines[0])

			frames := 0
			for _, line := range lines[1:] {
				if !strings.HasPrefix(line, "main.") || strings.Contains(line, ".func") {
					continue
				}
				if i := strings.Index(line, "("); i >= 0 {
					line = line[:i]
				}
				fmt.Println(line)
				frames++
				if frames == 2 {
					break
				}
			}

			fmt.Println("recovered:", r)
		}
	}()

	fn()
}

func main() {
	safeRun(func() {
		panic("boom")
	})
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the goroutine header, two frames, and the panic value",
        type: "stdout_exact",
        expected: "goroutine 1 [running]:\nmain.safeRun\nmain.main\nrecovered: boom",
      },
      {
        id: "t2",
        description: "Shows the two function frames above the panic value",
        type: "stdout_contains",
        expected: "main.safeRun\nmain.main",
      },
    ],
  },
];
