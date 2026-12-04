import type { Lesson } from "@/types/curriculum";

export const MODULE_31_LESSONS: Lesson[] = [
  {
    id: "31-01",
    moduleId: "31-go-language-deep-dives",
    title: "Variadic Functions: the Slice Behind the Dots",
    slug: "variadic-functions",
    explanationMarkdown: `# Variadic Functions: the Slice Behind the Dots

You are writing a log helper. One caller passes a single message, another passes a level plus three fields, and a third already holds a slice of arguments. A fixed parameter list cannot cover all three. The three dots do.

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
| \`sum(1, 2, 3)\` | a new \`[]int\` of length 3 |
| \`sum()\` | a nil \`[]int\` of length 0 |
| \`sum(items...)\` | the same slice header as \`items\` |

## The dots are a slice in disguise

Inside \`sum\`, \`nums\` is not a special variadic value. It is a plain \`[]int\`. You can call \`len(nums)\`, range over it, index it, and pass it to any function that wants a slice. That is the whole trick: the compiler packs the arguments into a slice before the call.

A call with no arguments is legal and passes a nil slice. \`len\` on it is 0, so the loop runs zero times. That is why \`total := 0\` is correct and \`total := nums[0]\` would panic on the first empty call.

## Two ways to pass a slice, two meanings

When you already have a slice, you have a choice, and the choice changes what happens:

- \`sum(items...)\` spreads the elements. The function receives one argument per element.
- \`sum(items)\` does not compile, because the function wants ints and you handed it a slice.

The same split shows up with \`append\`:

\`\`\`go
dst = append(dst, src...) // add every element of src
dst = append(dst, src)    // add src as one element, only if dst is [][]int
\`\`\`

The second line compiles only when the element type of \`dst\` is itself a slice. Otherwise the compiler tells you that \`[]int\` is not an \`int\`. Reading the dots out loud as "each one" keeps the two apart.

## The spread shares the caller's array

\`sum(items...)\` does not copy the data. It builds a header that points at the same backing array, so \`nums[0] = 99\` inside the function also changes \`items[0]\` outside it.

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

> **Gotcha:** the same sharing applies to \`append\` inside the function. If the caller's slice has spare capacity, \`append(nums, 4)\` writes into the caller's array. The caller does not see the new length, but the value is there, and the next append overwrites it.

## Take a slice when the caller always has one

Use \`...T\` when the count is genuinely open, like a log call or a query builder. If every caller already holds a slice and none of them pass loose values, declare \`nums []int\` instead. The call site is then \`sum(items)\`, with no dots to remember, and the sharing rules stay exactly the same.

**The practical rule:** a variadic parameter is a slice with a friendlier call site. The dots move the elements into a slice; they do not copy them.`,
    exercise: `A billing job sums a batch of line items. The batch arrives as a slice, but the helper takes \`...int\`, so you spread it. A second helper stamps a correction onto the first item, and you need to prove it writes through to the caller's slice.

1. Finish \`bumpFirst\` so it writes \`99\` into the first element of \`nums\`.
2. Leave \`sum(items...)\` as it is and confirm the total.
3. Print the first item before and after \`bumpFirst(items...)\`.
4. Run it and compare with the output below.

\`\`\`
Expected output:
sum=6
before=1
after=99
\`\`\`

The \`after\` line is the proof: \`nums\` and \`items\` share one array.`,
    hints: [
      "Inside `bumpFirst`, `nums` is a `[]int` header that points at the caller's backing array.",
      "Write through the element: `nums[0] = 99`. The function needs no return value.",
      "Guard the empty call with `if len(nums) > 0`, then set `nums[0] = 99`.",
    ],
    keyTakeaway:
      "A variadic parameter is a `[]T` inside the function and an open argument list at the call site. `slice...` spreads the elements without copying them.",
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

A function opens a resource, then has four places where it can fail. You want every error to leave with the operation name attached, and you do not want to repeat the wrapping at four return statements. Named results plus a deferred function give you one exit point.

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

Read the signature as "this function returns a balance and an error, and both names exist inside the body".

## The names are variables from the first line

\`balance\` and \`err\` are declared when the function starts. Their types are fixed by the signature and their values are the zero values: 0 and nil. You assign to them. You never declare them again.

\`\`\`go
func total() (sum int) {
    sum := 0 // compile error: no new variables on left side of :=
    return
}
\`\`\`

The error says it plainly: there is nothing new on the left. Write \`sum = 0\`, or delete the line and let the zero value do the work.

## A bare return sends the current values

\`return\` with no values is legal only when the results are named. It means "return whatever \`balance\` and \`err\` hold right now", exactly as if you had written \`return balance, err\`.

That is the whole feature, and it is easy to overuse. A bare return in a five-line function reads fine. In a sixty-line function, a reader who hits it has to scroll back and find where each name was last assigned. Most teams ban naked returns once a function stops fitting on one screen.

## defer runs after the values are set

This is the order that matters:

1. The return statement assigns the named results.
2. Deferred calls run, last in first out.
3. The caller receives the final values.

Because of step 2, a deferred closure can still change what the caller gets. That is how a single wrapper adds context to every error path:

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

The same trick works for a result that is not an error, like adding a computed field before the value leaves.

> **Gotcha:** the deferred function must assign to the named result. \`err := fmt.Errorf(...)\` inside the closure creates a new local variable, and the caller still receives the original error.

## Naked returns cost clarity, not correctness

A naked return is not faster and not safer. It saves typing and hides data flow. Use named results for the documentation and for the defer hook, then write the explicit \`return balance, err\` anyway. The reader sees both values and where they came from.

**The practical rule:** name the results when the names explain the signature or a deferred function must rewrite them. Keep the return explicit.`,
    exercise: `A withdrawal handler returns the remaining balance and an error. The service layer wants every failure wrapped with the operation and the amount, in one place, so the log line reads the same no matter which branch failed.

1. Keep the named results \`(balance int, err error)\`.
2. Add a deferred function that wraps \`err\` when it is not nil, so the message becomes \`withdraw 150: insufficient funds\`.
3. Use a bare \`return\` in both branches so the deferred function sees the final values.
4. Print the balance and the error.

\`\`\`
Expected output:
balance=0
err=withdraw 150: insufficient funds
\`\`\`

The balance prints as 0 because the failed branch never assigned it.`,
    hints: [
      "A deferred function runs after the return values are assigned, so it can still change a named result.",
      "Wrap the error inside `defer func() { ... }()` and assign back to the named `err`.",
      "The line is `err = fmt.Errorf(\"withdraw %d: %w\", amount, err)`, guarded by `if err != nil`.",
    ],
    keyTakeaway:
      "Named results are variables that exist from the first line, so a deferred function can still change what the caller receives. Keep the return explicit anyway.",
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

A function opens a connection, then has three early returns. Each one has to close it. Miss one and the pool leaks until the service stops accepting connections. \`defer\` moves the cleanup next to the acquire, so it is written once and cannot be skipped.

\`\`\`go
conn, err := pool.Acquire(ctx)
if err != nil {
    return err
}
defer conn.Release()
\`\`\`

The call is registered now and runs when the surrounding function returns, whatever path it takes.

## Arguments are frozen at the defer statement

\`defer\` evaluates the function and its arguments immediately. It stores the call and runs it later. That is why this prints 1, not 2:

\`\`\`go
x := 1
defer fmt.Println(x)
x = 2
\`\`\`

If you want the value at return time, defer a closure with no arguments. The closure body runs later, so it reads \`x\` then:

\`\`\`go
x := 1
defer func() { fmt.Println(x) }()
x = 2 // prints 2
\`\`\`

Both forms are correct. Pick based on whether you want the value now or at exit.

## Deferred calls run in reverse order

Each \`defer\` pushes onto a stack. The function pops it when it returns, so the last call registered runs first.

\`\`\`go
defer fmt.Println("first")
defer fmt.Println("second")
defer fmt.Println("third")
// third, second, first
\`\`\`

That order is deliberate. Resources are usually acquired in one order and must be released in the opposite one: open the file, take the lock, release the lock, close the file.

## A defer inside a loop waits for the function

This is the expensive mistake. A \`defer\` in a loop body does not run at the end of the iteration. It runs when the function returns, so a loop over ten thousand rows holds ten thousand open files.

\`\`\`go
for _, name := range names {
    f, err := os.Open(name)
    if err != nil {
        return err
    }
    defer f.Close() // all of them run at the end
}
\`\`\`

Two fixes. Close explicitly at the end of the body, or move the body into its own function so each iteration gets its own return:

\`\`\`go
for _, name := range names {
    if err := readOne(name); err != nil {
        return err
    }
}
\`\`\`

> **Gotcha:** a deferred call still runs if the function panics. That is usually what you want for cleanup, but it also means a deferred \`recover\` can swallow a panic you meant to crash on. Decide on purpose.

## Keep the deferred call small

\`defer f.Close()\` is a good deferred call. A deferred function that writes a report, sends a metric, and updates three counters is real work hiding at the exit. If it can fail, it needs its own error handling, and it cannot change the return value unless the results are named.

**The practical rule:** write \`defer\` on the line after you acquire something. Keep the deferred call to one job, and never put one in a loop body that runs many times.`,
    exercise: `A job runner logs its shutdown steps. Three loop iterations each register a cleanup line, and two more lines are registered before the loop. You need to see the exact order they run in.

1. Inside the loop, add \`defer fmt.Println("loop", i)\`.
2. Do not change the two defers above the loop or the final print.
3. Run it and read the order. The loop lines come out backwards.

\`\`\`
Expected output:
body done
loop 3
loop 2
loop 1
second deferred
first deferred
\`\`\`

\`body done\` prints first because the function body finishes before any deferred call runs.`,
    hints: [
      "`defer` arguments are evaluated where the statement sits, so `i` is copied on each pass of the loop.",
      "Add `defer fmt.Println(\"loop\", i)` inside the loop body.",
      "The last defer registered runs first, so the loop prints 3, 2, 1 before the two earlier defers.",
    ],
    keyTakeaway:
      "`defer` evaluates its arguments immediately, runs in reverse order, and waits for the function to return, so a defer inside a loop holds every call.",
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

A worker pulls a message from a queue, hits a malformed payload, and calls a function that indexes past the end of a slice. The process dies. Every other job in flight dies with it, and the queue redelivers the same message. One bad record should not take down the service.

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

## panic unwinds the stack

\`panic\` stops normal execution in the current function. It runs that function's deferred calls, then the caller's, and keeps going up until something recovers or the program exits. The exit prints the panic value and a stack trace, and the status is 2.

A panic is not an error return. There is no value for the caller to check. That is the point: it is for states the program cannot continue from, like a nil map write or an out-of-range index.

## recover only works inside a deferred call

\`recover\` returns the panic value only when it is called directly by a function that is running as a defer, in the same goroutine, while a panic is unwinding. Everywhere else it returns nil.

\`\`\`go
func bad() {
    r := recover() // nil, this is not a deferred call
    fmt.Println(r)
}
\`\`\`

The same applies across goroutines. A \`recover\` in one goroutine cannot stop a panic in another. Each goroutine that can panic needs its own guard.

> **Gotcha:** if your deferred function calls a helper, and the helper calls \`recover\`, the panic is not stopped. The \`recover\` call must sit in the deferred function itself.

Recover does not resume the function that panicked. The panic ends, the deferred call returns, and the function that contained the defer returns normally. In \`safeRun\`, \`fn\` is gone, and \`safeRun\` returns to \`main\`.

## Put the boundary at the edge

The right place for \`recover\` is where your program meets the outside world:

- an HTTP middleware that turns a panic into a 500 and a log line,
- the top of a worker loop that keeps taking jobs,
- the first line of a goroutine you started.

It is the wrong tool deep in business logic. A recover in the middle of a calculation hides a bug, leaves data half written, and returns a value the caller thinks is valid. Let the panic travel to the edge, then decide there.

## A recovered panic is a value, not an error

\`r\` has type \`any\`. It might be a string, an \`error\`, or a struct someone panicked with. Convert it at the boundary so the rest of the system sees one type:

\`\`\`go
if r := recover(); r != nil {
    err := fmt.Errorf("panic: %v", r)
    log.Printf("%v\\n%s", err, debug.Stack())
}
\`\`\`

Log the stack. Without it you know that something panicked and nothing about where.

**The practical rule:** panic only when continuing would corrupt something. Recover once, at the edge of the program, log the stack, and keep the service alive.`,
    exercise: `A worker pool runs jobs from a queue. One job panics on bad input, and the worker must log it and keep taking jobs. You need a wrapper that catches the panic, reports it, and lets the caller continue.

1. Finish \`safeRun\` so the deferred function prints the panic value.
2. Format the line as \`job-b recovered: boom\`.
3. Do not change \`main\`. After the second job, the program must still print \`main continues\`.

\`\`\`
Expected output:
job-a start
job-b start
job-b recovered: boom
main continues
\`\`\`

If \`main continues\` is missing, the panic was never recovered.`,
    hints: [
      "`recover()` returns the panic value only inside a deferred function.",
      "Capture it with `if r := recover(); r != nil` and print `r` with `%v`.",
      "The line is `fmt.Printf(\"%s recovered: %v\\n\", name, r)`.",
    ],
    keyTakeaway:
      "`recover` only stops a panic when it runs inside a deferred function in the same goroutine. Put that guard at the edge of your program, not in the middle of it.",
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

A tokenizer hands a sub-slice of its buffer to a helper. The helper appends a terminator and returns. Later, a completely different token has changed. No pointer was passed, no global was touched, and the bug makes no sense until you look at capacity.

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

## A slice is a window on an array

A slice is three words: a pointer to an element, a length, and a capacity. It does not own the elements. It points into an array that something else allocated.

Two slices cut from the same array point into the same memory. Writing \`s[0]\` writes the array, and every other slice that covers that index sees the new value.

\`\`\`go
base := []int{1, 2, 3, 4}
s := base[1:3]
s[0] = 99
fmt.Println(base) // [1 99 3 4]
\`\`\`

That is not a bug in itself. It is how slices stay cheap: no copying, no allocation.

## append writes into spare capacity

\`append\` checks whether the slice has room. If \`len(s) < cap(s)\`, it stores the new value in the array right after the current length and returns a longer header. No allocation happens, and the array is shared.

\`\`\`go
base := []int{1, 2, 3, 4}
s := base[1:2]     // len 1, cap 3
s = append(s, 99)  // writes base[2]
fmt.Println(base)  // [1 2 99 4]
\`\`\`

The caller of the helper never saw an append, yet its data changed. When \`len == cap\`, append allocates a new array and copies, and the link to the old array breaks. That is why the same code sometimes leaks and sometimes does not.

## The third index caps the capacity

The full slice expression \`s[a:b:c]\` sets the length to \`b-a\` and the capacity to \`c-a\`. The third number does not change which elements you see. It changes how much room \`append\` is allowed to use.

\`\`\`go
base := []int{1, 2, 3, 4}
safe := base[1:2:2] // len 1, cap 1
safe = append(safe, 77)
fmt.Println(base)   // [1 2 3 4], unchanged
fmt.Println(safe)   // [2 77]
\`\`\`

Now append has no spare capacity, so it must allocate. The receiver gets its own array, and the sender keeps its buffer.

> **Gotcha:** \`s[a:b]\` always keeps capacity up to the end of the original array, even when \`b\` looks like a natural stopping point. A helper that appends to such a slice can overwrite the element just past \`b\`.

## Copy when the boundary is real

Capping is cheap: it changes one header field and copies nothing. When the receiver needs a full, independent slice, copy it:

\`\`\`go
out := append([]int(nil), s...)
// or, in modern Go:
out := slices.Clone(s)
\`\`\`

That allocates and copies every element. Pay it when the data crosses a real boundary, like returning a sub-slice from a package or handing a buffer to another goroutine.

**The practical rule:** any sub-slice you hand to code that may append needs the three-index form. \`s[a:b:c]\` costs nothing and makes the ownership clear.`,
    exercise: `A tokenizer hands out a sub-slice of its buffer. A helper appends a terminator to that sub-slice, and the append overwrites the next token in the buffer. You will reproduce the leak, then stop it with the three-index form.

1. Run the file. The first append changes \`base\`, which is the leak.
2. Change \`safe := base[1:2]\` to \`safe := base[1:2:2]\`.
3. Run it again. The second append must allocate, so \`base\` stays the same and only \`safe\` grows.
4. Print all three lines.

\`\`\`
Expected output:
base after leak: [1 2 99 4]
base after safe: [1 2 99 4]
safe: [2 77]
\`\`\`

The third line proves the capped slice kept its own copy.`,
    hints: [
      "A sub-slice shares the backing array, and its capacity runs to the end of that array unless you cap it.",
      "Use the three-index form `base[1:2:2]` so the capacity stops at the end of the slice.",
      "Change `safe := base[1:2]` to `safe := base[1:2:2]`. Nothing else needs to change.",
    ],
    keyTakeaway:
      "A sub-slice shares the backing array and keeps capacity to the end of it. `s[a:b:c]` caps that capacity so `append` must allocate instead of overwriting.",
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

You pass a report struct by value because you want the caller's copy protected. The caller's line counts change anyway. Later you return a pointer to a local variable and expect a crash, and the program runs fine for a week. Both results come from the same two rules: what a copy actually copies, and where the value lives.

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
| a slice field | the backing array |
| a map field | the hash table |
| \`*T\` | the value it points at |

## A struct copy copies every field

Assignment copies each field. For a string that is a header plus a pointer to immutable bytes, which is safe to share. For a slice it is the three-word header, so both structs point at the same array.

\`\`\`go
rep := Report{Name: "daily", Lines: []int{10, 20}}
clone := rep
clone.Name = "weekly"
clone.Lines[0] = 99

fmt.Println(rep.Name)  // daily, the string field was copied
fmt.Println(rep.Lines) // [99 20], the array was shared
\`\`\`

If you need real independence, clone the slice field too. There is no automatic deep copy in Go, and no way to ask for one.

## A pointer copy copies the address

Copying a \`*T\` gives you a second pointer to one value. Writing through either one is visible through the other. That is what pointers are for, and it is also why a struct with a pointer field behaves like a shared object even after you copy the struct.

## Escape analysis decides where the value lives

The compiler checks whether a value's address can outlive the function. If it can, the value moves to the heap. If it cannot, it stays on the stack, which costs nothing to reclaim.

\`\`\`go
func build() *Report {
    r := Report{Name: "daily"}
    return &r // r escapes, so it is heap allocated
}
\`\`\`

Returning \`&r\` is correct Go. There is no dangling pointer, because the compiler already moved \`r\` before the return. Taking an address that never leaves the function is free and stays on the stack.

You can see the decision with \`go build -gcflags="-m"\`, which prints \`moved to heap\` lines. Treat that as a debugging tool, not a design rule.

## The cost is real but small

A heap allocation gives the garbage collector work. A hot loop that allocates a million small structs will spend time in GC. A loop that reuses one value will not.

That is a reason to measure, not a reason to avoid pointers. Most code allocates freely and is fine.

> **Rule of thumb:** a copy is shallow. If the struct holds a slice, a map, or a pointer, the copy still shares that data. Clone it when the two copies must not affect each other.

**The practical rule:** copy values for independence of the fields themselves, not of the data they point at. Let escape analysis worry about stack and heap.`,
    exercise: `A report struct holds a name and a slice of line counts. You copy the struct to make a draft, and you need to know exactly what the copy shares. You also want to see the header size and what happens to a value whose address leaves its function.

1. Write \`99\` into the first element of the copy's \`Lines\` slice.
2. Print the original name and the original lines.
3. Print \`unsafe.Sizeof(clone)\` as \`copy bytes: 40\`.
4. Call \`build()\` and print its type, then the escape line already in \`main\`.

\`\`\`
Expected output:
name: daily
lines: [99 20]
copy bytes: 40
built type: *main.Report
escaped: &r outlives build, so r moves to the heap
\`\`\`

The name stays \`daily\` because the string field was copied. The line slice changed because the copy shares its array.`,
    hints: [
      "Copying a struct copies every field, but a slice field copies only the header, so both copies point at the same array.",
      "Write through the copy's slice element: `clone.Lines[0] = 99`.",
      "`unsafe.Sizeof(clone)` is 16 bytes for the string plus 24 for the slice header, so 40.",
    ],
    keyTakeaway:
      "Copying a struct copies its fields, not the arrays and maps they point at. Escape analysis moves a value to the heap when its address outlives the function.",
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

The service logs a panic, and the message is forty lines of text. Somewhere in it is the one frame that tells you which function broke. Most people scroll to the bottom, see \`exit status 2\`, and learn nothing. The answer is near the top.

\`\`\`
panic: boom

goroutine 1 [running]:
main.worker()
    /app/main.go:12 +0x2c
main.main()
    /app/main.go:20 +0x1a
exit status 2
\`\`\`

## The first line is the panic value

\`panic: boom\` is whatever was passed to \`panic\`. When the value is a runtime error, the line spells out the failure: \`index out of range [3] with length 3\`, or \`nil pointer dereference\`. Read that line before anything else. It usually names the bug class on its own.

## The goroutine line says who died

\`goroutine 1 [running]:\` means the main goroutine. Other headers look like \`goroutine 7 [chan receive]:\` or \`[select]\` or \`[IO wait]\`. The state tells you what that goroutine was doing when the trace was taken.

If the number is not 1, the panic happened in a goroutine you started, not on the main path. That changes where you look.

## Read frames from the top down

Each frame is two lines: the function, then the file and line indented under it.

- The top frame is the innermost call, where the panic happened.
- Each frame below is its caller.
- The bottom is your entry point, usually \`main.main\` or the function a goroutine started in.

\`/app/main.go:12\` is the line in that file that was executing. \`+0x2c\` is the offset inside the compiled function. It matters to the Go runtime, not to you.

Start at the top frame that belongs to your own package. Skip \`runtime.\` and library frames unless the panic value points there.

## Capture a trace yourself

When you recover a panic, the trace is not printed for you. \`runtime/debug.Stack()\` returns the current goroutine's trace as bytes:

\`\`\`go
defer func() {
    if r := recover(); r != nil {
        log.Printf("recovered: %v\\n%s", r, debug.Stack())
    }
}()
\`\`\`

Log the whole thing in production. The frames below the recover point show who called the guarded function, which is often the useful part.

> **Gotcha:** line numbers change every time you edit the file above them. Never assert on \`file.go:12\` in a test. Assert on the function names and the panic value instead.

> **Gotcha:** a frame you expected can be missing because the compiler inlined the function. Build with \`-gcflags="-l"\` when you need every frame visible.

**The practical rule:** read the panic line first, then the top frame in your own package. The rest of the trace is context for the calls that got you there.`,
    exercise: `A panic in a background job is recovered, but the log only says \`recovered: boom\`. You need the goroutine header and the function chain, without file paths or line numbers, so the message stays stable across edits.

1. Capture the trace with \`debug.Stack()\` inside the deferred function.
2. Print the first line, which is the goroutine header.
3. Print the first two frames that start with \`main.\` and do not contain \`.func\`, with the argument list removed.
4. Print \`recovered: boom\` last.

\`\`\`
Expected output:
goroutine 1 [running]:
main.safeRun
main.main
recovered: boom
\`\`\`

The frame order is innermost first: \`safeRun\` called \`fn\`, and \`main\` called \`safeRun\`.`,
    hints: [
      "`debug.Stack()` returns the current goroutine's trace as bytes, so split it on newlines.",
      "The first line is the goroutine header, and each function frame is a line that starts with `main.`.",
      "Skip closure frames with `!strings.Contains(line, \".func\")`, cut the line at the first `(`, and stop after two frames.",
    ],
    keyTakeaway:
      "Read the panic value first, then the top frame in your own package. File and line numbers move, so assert on function names and messages.",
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
