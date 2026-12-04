import type { Lesson } from "@/types/curriculum";

export const MODULE_07_LESSONS: Lesson[] = [
  {
    id: "07-01",
    moduleId: "07-pointers",
    title: "Introduction to Pointers",
    slug: "introduction-to-pointers",
    explanationMarkdown: `# Introduction to Pointers

A function needs to change a value that belongs to its caller. You pass the value in, the function changes its copy, and the caller sees nothing. That is how Go works by default, and most of the time it is exactly what you want. The day it is not, you need a pointer.

A pointer is a variable that holds a memory address. That is the whole idea. The address tells you where another value sits, and Go lets you read and write that value through it.

| Symbol | Name | What it does | Example |
| :--- | :--- | :--- | :--- |
| \`&x\` | address of | gives you the address of \`x\` | \`p := &x\` |
| \`*p\` | dereference | reads or writes the value at \`p\` | \`*p = 99\` |
| \`*T\` | pointer type | a value that holds an address of a \`T\` | \`var p *int\` |
| \`nil\` | zero pointer | points at nothing | \`var p *int\` |

\`\`\`go
x := 42
p := &x          // p holds the address of x

fmt.Println(*p)  // 42
*p = 99          // write through the pointer
fmt.Println(x)   // 99
\`\`\`

## A pointer is a second name for the same value

\`x\` and \`p\` are two different variables. \`x\` holds 42. \`p\` holds the address where 42 lives. When you write \`*p = 99\`, you are not changing \`p\`. You are walking to the address \`p\` holds and changing the value stored there.

That is why the change shows up in \`x\`. There is only one 42 in memory, and both names lead to it.

\`\`\`go
fmt.Println(p)  // 0xc000012345, some address
fmt.Println(&p) // the address of the pointer itself
\`\`\`

Reading \`&p\` gives you a pointer to a pointer. It is legal, and you almost never need it. The important part is that a pointer is a normal value: you can copy it, pass it to a function, and return it.

## Go has no pointer arithmetic

In C you can add to a pointer to walk through an array. Go forbids that. \`p++\` does not compile, and you cannot index off a pointer. Every pointer must point at a real value of the right type.

That one restriction removes most of the memory bugs pointers are known for. You cannot drift past the end of a buffer by accident, because the language will not let you move the pointer at all.

## When a pointer earns its place

- The function must change the caller's value.
- The value is a large struct and copying it on every call is wasteful.
- The value is optional, and \`nil\` means "not set".

For a small read-only number, pass the value. A pointer there adds a layer of indirection and buys you nothing in return.

> **Gotcha:** a pointer that points at nothing is \`nil\`. Reading \`*p\` when \`p\` is \`nil\` panics at runtime, and the message is \`invalid memory address or nil pointer dereference\`.

Dereferencing is the tool. It is safe when you know the pointer holds a real address, and it is a crash when you do not. Check for \`nil\` at the edge where the pointer enters your code, then use it freely after that.`,
    exercise: `A config loader starts with a default timeout of \`42\` seconds. Another part of the program has to raise it to \`99\`, and it must change the existing value instead of returning a new one.

1. Start with \`x := 42\`.
2. Take its address into a pointer called \`p\`.
3. Write \`99\` through the pointer with \`*p = 99\`.
4. Print \`x\` with \`fmt.Printf("x=%d\\n", x)\`.

Do not assign to \`x\` a second time. The only write to the value goes through \`p\`. If the program prints 99, the pointer did its job.

\`\`\`
Expected output:
x=99
\`\`\``,
    hints: [
      "A pointer holds an address. The `&` operator gives you the address of an existing variable.",
      "Write `p := &x` to point at `x`, then `*p = 99` to store through the pointer.",
      "Print the original variable, not the pointer. The star is for reading the value, so `fmt.Printf(\"x=%d\\n\", x)`.",
    ],
    keyTakeaway:
      "A pointer stores an address, and `*p` reads or writes the value at that address. Go gives you that power while refusing pointer arithmetic.",
    starterCode: `package main

import "fmt"

func main() {
	x := 42
	p := &x
	*p = 99
	fmt.Printf("x=%d\\n", x)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	x := 42
	p := &x
	*p = 99
	fmt.Printf("x=%d\\n", x)
}
`,
    tests: [
      { id: "t1", description: "Prints x=99", type: "stdout_exact", expected: "x=99" },
    ],
  },
  {
    id: "07-02",
    moduleId: "07-pointers",
    title: "Pointer Declaration",
    slug: "pointer-declaration",
    explanationMarkdown: `# Pointer Declaration

Declaring an int gives you zero. Declaring a string gives you an empty string. Declaring a pointer gives you \`nil\`, and \`nil\` is not a value you can use. It is the absence of one.

That difference catches people early. A fresh pointer is not ready. It is an empty slot waiting for an address.

| Declaration | Type | Starting value |
| :--- | :--- | :--- |
| \`var p *int\` | pointer to int | \`nil\` |
| \`v := 7\` | int | \`7\` |
| \`p = &v\` | pointer to int | the address of \`v\` |
| \`*p\` | int | \`7\` |

\`\`\`go
var p *int        // p is nil
fmt.Println(p)    // <nil>

v := 7
p = &v            // now p points at v
fmt.Println(*p)   // 7
\`\`\`

## The star belongs to the type

\`*int\` is one thing in your head: "pointer to int". The star is not multiplication, and it does not stick to the variable name. \`var p *int\` and \`var q *int\` declare two values of the same type.

You can also write the type without a variable:

\`\`\`go
var p *int          // a pointer, currently nil
q := new(int)       // a pointer to a zeroed int, never nil
fmt.Println(*q)     // 0
\`\`\`

\`new(int)\` allocates the int for you and hands back its address. That is the difference between a pointer that points at nothing and one that points at a real zero.

## The zero value is nil, so guard it

A nil pointer is not an error by itself. It is a normal zero value, the same way 0 is a normal zero for an int. The error is dereferencing it before it points anywhere.

\`\`\`go
var p *int
fmt.Println(*p) // panic: nil pointer dereference

if p != nil {
    fmt.Println(*p) // never runs, and that is fine
}
\`\`\`

This is why functions that can fail often return a pointer. A \`*User\` that is \`nil\` means "no user found", and the caller has to check.

## Declaration style

Inside a function, \`p := &v\` is the normal form. You declare and point in one line, and the type is inferred as \`*int\` from \`v\`.

Use \`var p *int\` when you need the variable to exist before you know what it will point at. It is common when a value gets filled in later by a loop or a decoder. At package level you must use \`var\`, because the short form only works inside a function.

> **Gotcha:** \`var p *int\` followed by \`*p = 5\` compiles and then panics. There is no int behind the pointer yet. Allocate one first with \`p = new(int)\` or point it at an existing variable.

Read a declaration from the variable outward: \`p\` is a pointer to an int. Once you can say that sentence, the syntax stops looking strange.`,
    exercise: `A settings loader receives an optional limit. Before it reads the limit, it checks whether one was supplied at all.

1. Declare \`var p *int\`. It starts as \`nil\`.
2. Print the check for nil exactly as \`isNil: true\`.
3. Create \`v := 7\` and point \`p\` at it.
4. Print the value behind the pointer as \`val: 7\`.

Both lines use \`fmt.Println\` with the label followed by the value, so the output has one line per check.

\`\`\`
Expected output:
isNil: true
val: 7
\`\`\``,
    hints: [
      "The zero value of every pointer type is `nil`. An uninitialized `var p *int` is not a pointer to zero, it points at nothing.",
      "Compare with `p == nil`, then assign an address with `p = &v` and read it back with `*p`.",
      "Print both labels with `fmt.Println(\"isNil:\", p == nil)` and `fmt.Println(\"val:\", *p)`.",
    ],
    keyTakeaway:
      "`*T` is the type of a pointer to `T`, and its zero value is `nil`. A nil pointer is not an error until you dereference it.",
    starterCode: `package main

import "fmt"

func main() {
	var p *int
	fmt.Println("isNil:", p == nil)
	v := 7
	p = &v
	fmt.Println("val:", *p)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var p *int
	fmt.Println("isNil:", p == nil)
	v := 7
	p = &v
	fmt.Println("val:", *p)
}
`,
    tests: [
      { id: "t1", description: "Prints isNil: true and val: 7", type: "stdout_contains", expected: "isNil: true\nval: 7" },
    ],
  },
  {
    id: "07-03",
    moduleId: "07-pointers",
    title: "Address Operator (&)",
    slug: "address-operator",
    explanationMarkdown: `# Address Operator (&)

You have a name in a variable and a function that needs to change it. Passing the string gives the function a copy. To hand over the location instead, you need the address, and \`&\` is how you ask for it.

| Expression | Result | Allowed |
| :--- | :--- | :--- |
| \`&x\` where \`x\` is a variable | a pointer to \`x\` | yes |
| \`&User{Name: "Ada"}\` | a \`*User\` | yes |
| \`&42\` | nothing | no, compile error |
| \`&"text"\` | nothing | no, compile error |
| \`&m["key"]\` | nothing | no, map entries can move |

\`\`\`go
name := "Gopher"
ptr := &name

fmt.Println(ptr)   // 0xc000010250
fmt.Println(*ptr)  // Gopher
\`\`\`

## & gives you a pointer, not a copy

The type \`&\` produces matches the thing you point at. Take the address of a \`string\` and you get a \`*string\`. Take the address of an \`int\` and you get a \`*int\`. There is no separate conversion step.

\`\`\`go
count := 3
p := &count
fmt.Printf("%T\\n", p) // *int
\`\`\`

That pointer now shares the variable. Writing \`*p = 10\` changes \`count\`, because there is only one int and both names reach it.

## Composite literals already have a home

Go lets you take the address of a struct literal directly:

\`\`\`go
user := &User{Name: "Ada", Role: "guest"}
\`\`\`

This allocates the struct and returns a pointer to it in one line. It is the normal way to build a struct pointer, and it beats writing \`var u User\` and then \`&u\` unless you need the value form for something else.

## Some expressions do not have an address

A constant has no home in memory, so \`&42\` cannot compile. The value exists only in the instruction that uses it.

Map entries are the other common surprise. A map can grow and move its storage, so Go will not hand you a stable address for one entry. Copy the value out, change it, and put it back:

\`\`\`go
m := map[string]int{"a": 1}
v := m["a"]
v++
m["a"] = v
\`\`\`

Slice elements are fine: \`&s[0]\` is legal, because the backing array of a slice does not move in the same way.

## Do not print the address when you want the value

\`fmt.Println(ptr)\` prints a hex address like \`0xc000010250\`. That number means nothing to a reader and changes on every run. When you want the content, dereference it: \`fmt.Println(*ptr)\`.

> **Gotcha:** the address of a local variable is still valid after the function returns. Go moves that variable to the heap when it has to, so \`&\` never leaves you with a pointer to a dead stack frame.

Use \`&\` when a function needs to change the original, or when copying the value is too expensive. Otherwise pass the value and keep the code simple.`,
    exercise: `You are writing a small debug helper. It has to show the type of the pointer that wraps a string, plus the string itself.

1. Create \`name := "Gopher"\`.
2. Take its address with \`&\` and store it in \`ptr\`.
3. Print the pointer's type with \`%T\` and the string with \`%s\`, separated by a single space.

The type Go reports for a pointer to a string is \`*string\`. The expected line shows both parts.

\`\`\`
Expected output:
*string Gopher
\`\`\``,
    hints: [
      "`&name` produces a pointer whose type matches the variable. For a string that type is `*string`.",
      "Store it first with `ptr := &name`, then read the value back with `*ptr`.",
      "Use `fmt.Printf(\"%T %s\\n\", ptr, *ptr)` so the type and the value share one line.",
    ],
    keyTakeaway:
      "`&x` produces a `*T` that points at `x`. You can take the address of variables and composite literals, but not of constants or map entries.",
    starterCode: `package main

import "fmt"

func main() {
	name := "Gopher"
	ptr := &name
	fmt.Printf("%T %s\\n", ptr, *ptr)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	name := "Gopher"
	ptr := &name
	fmt.Printf("%T %s\\n", ptr, *ptr)
}
`,
    tests: [
      { id: "t1", description: "Prints *string Gopher", type: "stdout_exact", expected: "*string Gopher" },
    ],
  },
  {
    id: "07-04",
    moduleId: "07-pointers",
    title: "Dereferencing",
    slug: "dereferencing",
    explanationMarkdown: `# Dereferencing

A pointer on its own is a number that happens to be an address. Printing it gives you something like \`0xc000012345\`, which tells you nothing about the data. Dereferencing is how you get from the address back to the value.

| Code | What happens |
| :--- | :--- |
| \`p\` | the address |
| \`*p\` | read the value at that address |
| \`*p = 10\` | write through the address |
| \`p = &other\` | point somewhere else |
| \`*p\` when \`p\` is nil | panic |

\`\`\`go
x := 10
p := &x

fmt.Println(*p) // 10
*p = 20
fmt.Println(x)  // 20
\`\`\`

## The star reads and the star writes

On the right side of \`=\`, \`*p\` is a value. On the left side, it is a destination. The same three characters do both jobs, and Go knows which one you mean from the position.

\`\`\`go
total := *p + 5 // read
*p = total      // write
\`\`\`

Notice that \`*p\` is not a copy of \`x\` that you can modify in place. It is a live view. Any write through it is a write to \`x\`.

## A swap without a temporary variable

Go evaluates the right side of an assignment before it writes anything. That makes this swap work:

\`\`\`go
*x, *y = *y, *x
\`\`\`

Both values are read first, then both are stored. No temporary variable, no half-swapped state. The same rule is why \`a, b = b, a\` works for plain variables.

If you wrote it as two separate lines, you would lose one value:

\`\`\`go
*x = *y // x is now 20
*y = *x // y is now 20 too, and 10 is gone
\`\`\`

## Check for nil before you dereference

A nil pointer has no value behind it. Reading through it panics, and there is no recovery unless you call \`recover\`, which you should not build a design around.

\`\`\`go
var p *int
fmt.Println(*p) // panic

if p != nil {
    fmt.Println(*p) // safe
}
\`\`\`

The check belongs where the pointer enters your code: a function argument, a struct field, a value from a map. Once you have proven it is not nil, use it normally.

## Dereferencing is how functions change your data

Inside a function, \`*x\` is the caller's variable. Writing to it changes what the caller sees. That is the whole reason to pass a pointer.

\`\`\`go
func reset(n *int) {
    *n = 0
}
\`\`\`

> **Gotcha:** \`*p++\` is legal and does not increment the pointer. Go parses it as \`(*p)++\`, so it increments the value behind the pointer. There is no pointer arithmetic to increment anyway, which is why this reading is the only one available.

Dereference when you need the value. Keep the pointer itself for passing around, and keep the star for the moment you actually read or write.`,
    exercise: `Two counters were loaded in the wrong order and a helper has to swap them in place. The helper takes pointers, so it changes the caller's variables instead of local copies.

1. Write \`func swap(x, y *int)\`.
2. Inside it, swap the two values with one assignment: \`*x, *y = *y, *x\`.
3. In \`main\`, create \`a, b := 10, 20\` and call \`swap(&a, &b)\`.
4. Print both with \`fmt.Printf\` as \`a=20 b=10\`.

The single assignment matters. Two separate assignments would lose one of the values.

\`\`\`
Expected output:
a=20 b=10
\`\`\``,
    hints: [
      "A function cannot change an `int` argument, but it can change the value a `*int` points at.",
      "Dereference both sides of the assignment so you are swapping the values, not the pointers: `*x, *y = *y, *x`.",
      "Pass addresses at the call site with `swap(&a, &b)`, then print `a=20 b=10`.",
    ],
    keyTakeaway:
      "Dereferencing with `*p` reads or writes the value behind a pointer. Go evaluates the right side first, so `*x, *y = *y, *x` is a safe swap.",
    starterCode: `package main

import "fmt"

func swap(x, y *int) {
	*x, *y = *y, *x
}

func main() {
	a, b := 10, 20
	swap(&a, &b)
	fmt.Printf("a=%d b=%d\\n", a, b)
}
`,
    solutionCode: `package main

import "fmt"

func swap(x, y *int) {
	*x, *y = *y, *x
}

func main() {
	a, b := 10, 20
	swap(&a, &b)
	fmt.Printf("a=%d b=%d\\n", a, b)
}
`,
    tests: [
      { id: "t1", description: "Prints a=20 b=10", type: "stdout_exact", expected: "a=20 b=10" },
    ],
  },
  {
    id: "07-05",
    moduleId: "07-pointers",
    title: "Nil Pointers",
    slug: "nil-pointers",
    explanationMarkdown: `# Nil Pointers

The program compiles. The tests pass on your machine. Then a request arrives without an optional field, the pointer is \`nil\`, and the server dies with \`invalid memory address or nil pointer dereference\`. Nothing in the type system warned you, because \`*int\` can always be nil.

| Expression | When \`p\` is nil | Safe? |
| :--- | :--- | :--- |
| \`p == nil\` | true | yes |
| \`p != nil\` | false | yes |
| \`*p\` | panic | no |
| \`p != nil && *p > 0\` | short-circuits before the read | yes |
| \`p.Field\` | panic | no |

\`\`\`go
var p *int
fmt.Println(p == nil) // true

v := 15
p = &v
fmt.Println(*p)       // 15
\`\`\`

## nil is not zero

A nil pointer and a pointer to zero are different things.

\`\`\`go
var a *int      // nil, points at nothing
b := new(int)   // points at an int that holds 0
\`\`\`

\`*a\` panics. \`*b\` prints 0. If "missing" and "zero" mean different things in your domain, the pointer is the type that can tell them apart. A \`*int\` field can say "the client did not send a limit", while a plain \`int\` cannot. The same distinction shows up when decoding JSON: a missing key and a key set to 0 look identical in an \`int\` field, but not in a \`*int\`.

## Guard at the edge, then trust the value

Check once, at the boundary where the pointer enters your code. Do not sprinkle nil checks through every function.

\`\`\`go
func applyLimit(limit *int) int {
    if limit == nil {
        return 100 // default
    }
    return *limit
}
\`\`\`

After the guard, the value is safe to use. The function above returns early, so the rest of the body never sees a nil pointer. That pattern reads better than a nest of \`if\` blocks. Pick the default once, in one place, and the rest of the function stays flat.

## Return nil on purpose

A lookup function often returns a pointer so that nil carries meaning:

\`\`\`go
func find(id int) *User {
    if id == 0 {
        return nil
    }
    return &User{ID: id}
}
\`\`\`

The caller has to decide what "not found" means. That is better than returning a zero \`User\` and hoping nobody mistakes it for a real record. The check is forced into the open, so a missing value cannot slip through by accident.

> **Gotcha:** \`p != nil && *p > 0\` is safe only in that order. \`&&\` short-circuits, so the dereference never runs when \`p\` is nil. Swap the order and the check does nothing, because the panic happens first.

A nil pointer is a normal state, not a bug. The bug is using one without asking whether it is there.`,
    exercise: `An optional setting arrives as a pointer. Missing means "use the default", which is \`0\` for this helper. Present means "use the number that was sent".

1. Write \`func safeDeref(p *int) int\`.
2. If \`p == nil\`, return \`0\`.
3. Otherwise return \`*p\`.
4. In \`main\`, create \`v := 15\` and print \`safeDeref(nil)\` and \`safeDeref(&v)\` on one line with \`fmt.Println\`.

The first call exercises the nil branch. The second reads a real value.

\`\`\`
Expected output:
0 15
\`\`\``,
    hints: [
      "A pointer argument can be `nil`. Check it before you read through it, and decide what the missing case should return.",
      "Use an early return: `if p == nil { return 0 }`, then `return *p` after it.",
      "Call it twice from `main` with `fmt.Println(safeDeref(nil), safeDeref(&v))`.",
    ],
    keyTakeaway:
      "Guard optional pointers at the edge with `if p == nil`. After the guard, dereferencing is safe, and `nil` can carry a real meaning like \"not set\".",
    starterCode: `package main

import "fmt"

func safeDeref(p *int) int {
	if p == nil {
		return 0
	}
	return *p
}

func main() {
	v := 15
	fmt.Println(safeDeref(nil), safeDeref(&v))
}
`,
    solutionCode: `package main

import "fmt"

func safeDeref(p *int) int {
	if p == nil {
		return 0
	}
	return *p
}

func main() {
	v := 15
	fmt.Println(safeDeref(nil), safeDeref(&v))
}
`,
    tests: [
      { id: "t1", description: "Prints 0 15", type: "stdout_exact", expected: "0 15" },
    ],
  },
  {
    id: "07-06",
    moduleId: "07-pointers",
    title: "Pointers in Functions",
    slug: "pointers-in-functions",
    explanationMarkdown: `# Pointers in Functions

Go passes every argument by value. The function gets a copy, changes the copy, and the original is untouched. That is a feature until the day you need the change to stick. Then you pass a pointer.

| Call | The function receives | Caller sees the change? |
| :--- | :--- | :--- |
| \`f(count)\` with \`func f(n int)\` | a copy of the int | no |
| \`f(&count)\` with \`func f(n *int)\` | a copy of the address | yes |
| \`f(user)\` with a large struct | a copy of every field | no |
| \`f(&user)\` with \`func f(u *User)\` | a copy of the address | yes |

\`\`\`go
func bump(n int) {
    n++
}

count := 0
bump(count)
fmt.Println(count) // 0, the copy changed
\`\`\`

That result is correct Go, and it surprises people who expect \`bump\` to work in place. It cannot, because \`n\` is a different variable.

## The address is what gets copied

Passing a pointer does not stop the copying. It changes what is copied: one address instead of the whole value.

\`\`\`go
func increment(n *int) {
    *n++
}

count := 0
increment(&count)
fmt.Println(count) // 1
\`\`\`

The function still gets a copy. The copy happens to be the address of \`count\`, and writing through an address reaches the original. That is the whole trick, and it is worth saying plainly: Go has no pass by reference. It has pass by value, plus pointers.

## *n++ is not what it looks like

Newcomers read \`*n++\` as "increment the pointer". Go parses it as \`(*n)++\`, so it increments the value behind the pointer. There is no pointer arithmetic, so the other reading does not exist.

It compiles and does the right thing, but it reads badly. Most teams write \`*n = *n + 1\` or \`(*n)++\` when the code is going to be reviewed. Clear beats clever.

## Copying a large struct is real work

A struct with a few fields is cheap to copy. A struct with a megabyte of data is not. When a function only needs to read such a value, a pointer avoids the copy and the memory traffic.

But do not reach for a pointer just to look efficient. Small values copy fast, and copies are safe: no aliasing, no shared state, no races. Start with values, and switch when you have a reason.

> **Gotcha:** a pointer argument means the function can change your value. If you pass a pointer to data another goroutine is reading, you now have a data race. Mutation needs a lock or a single owner, and that cost is part of the decision.

Pass a pointer when the function must write, or when the value is large enough that copying it hurts. Pass a value for everything else.`,
    exercise: `A retry counter lives in \`main\` and a helper is responsible for moving it forward. The helper must change the caller's counter, not a copy.

1. Write \`func increment(n *int)\`.
2. Inside it, add one to the pointed-to value with \`*n++\`.
3. In \`main\`, create \`count := 0\` and call \`increment(&count)\` twice.
4. Print the result as \`count=2\`.

If the helper took a plain \`int\`, the printed value would still be 0.

\`\`\`
Expected output:
count=2
\`\`\``,
    hints: [
      "A plain `int` argument is a copy. A `*int` argument is a copy of an address, and the address still leads back to the caller's variable.",
      "Declare the parameter as `n *int`, then write through it with `*n++`, which Go reads as `(*n)++`.",
      "Call `increment(&count)` twice, then print with `fmt.Printf(\"count=%d\\n\", count)`.",
    ],
    keyTakeaway:
      "Go always passes by value. Passing a `*T` copies the address, which lets the function change the original without copying the whole value.",
    starterCode: `package main

import "fmt"

func increment(n *int) {
	*n++
}

func main() {
	count := 0
	increment(&count)
	increment(&count)
	fmt.Printf("count=%d\\n", count)
}
`,
    solutionCode: `package main

import "fmt"

func increment(n *int) {
	*n++
}

func main() {
	count := 0
	increment(&count)
	increment(&count)
	fmt.Printf("count=%d\\n", count)
}
`,
    tests: [
      { id: "t1", description: "Prints count=2", type: "stdout_exact", expected: "count=2" },
    ],
  },
  {
    id: "07-07",
    moduleId: "07-pointers",
    title: "Pointers to Structs",
    slug: "pointers-to-structs",
    explanationMarkdown: `# Pointers to Structs

A struct grows. Start with a name and a role, add an email, an address, a slice of sessions, and suddenly every function call copies all of it. A pointer fixes the copying and, as a bonus, keeps the field syntax readable.

| You write | Go runs |
| :--- | :--- |
| \`u.Name\` | \`(*u).Name\` |
| \`u.Name = "Ada"\` | \`(*u).Name = "Ada"\` |
| \`fmt.Println(u)\` | prints \`&{Ada admin}\` |
| \`(*u).Name\` | the same thing, written out |

\`\`\`go
type User struct {
    Name string
    Role string
}

u := &User{Name: "Ada", Role: "guest"}
u.Role = "admin"
fmt.Println(u.Name, u.Role) // Ada admin
\`\`\`

## The dot does the dereference

Go lets you write \`u.Role\` on a \`*User\` and quietly inserts the dereference. You never have to write \`(*u).Role\` unless you want to be explicit.

This is not magic. It is a rule in the language: field access on a struct pointer automatically dereferences. It works for reads and writes, and it works for nested fields like \`u.Address.City\`.

## &User{...} builds and points in one line

The usual way to get a struct pointer is a composite literal with \`&\` in front. It allocates the struct, fills the fields you named, and returns the address.

\`\`\`go
u := &User{Name: "Ada"} // *User
v := User{Name: "Ada"}  // User
\`\`\`

Both are valid. The first is what you pass to a function that needs to mutate, or store in a slice of pointers. The second is what you use when the value is small and read-only.

## A nil struct pointer still panics

Auto-dereference only helps when the pointer points somewhere. A nil \`*User\` has no fields to read.

\`\`\`go
var u *User
fmt.Println(u.Name) // panic

u = &User{}
fmt.Println(u.Name) // empty string, no panic
\`\`\`

The second line prints an empty string, which is the zero value of the field. That is a real value, not a crash. The difference is whether the struct exists.

## Methods and struct pointers

A method with a pointer receiver needs a \`*User\`, and Go will take the address of an addressable variable for you. That is the next lesson. For now, remember that \`u.Role\` works the same whether \`u\` is a value or a pointer.

> **Gotcha:** printing a struct pointer shows the address with an \`&\` in front, like \`&{Ada admin}\`. Printing the value shows \`{Ada admin}\`. If the output looks like it has an extra symbol, you are probably printing the pointer, not the struct.

Use struct pointers when you need to mutate, when the struct is large, or when \`nil\` is a meaningful state. Otherwise the value form keeps things simpler.`,
    exercise: `You are loading a user record and then promoting them. The record is passed around as a pointer so the promotion changes the one copy everyone shares.

1. Define \`type User struct\` with \`Name\` and \`Role\` string fields.
2. Create \`u := &User{Name: "Ada", Role: "guest"}\`.
3. Change the role with \`u.Role = "admin"\`. Do not write \`(*u).Role\`.
4. Print \`u.Name\` and \`u.Role\` as \`Ada: admin\`.

The field update goes through the pointer, so no reassignment of \`u\` is needed.

\`\`\`
Expected output:
Ada: admin
\`\`\``,
    hints: [
      "Field access on a struct pointer auto-dereferences. `u.Role` is shorthand for `(*u).Role`.",
      "Build the struct with `&User{Name: \"Ada\", Role: \"guest\"}` so `u` is a `*User`.",
      "Assign `u.Role = \"admin\"` directly, then print with `fmt.Printf(\"%s: %s\\n\", u.Name, u.Role)`.",
    ],
    keyTakeaway:
      "Go auto-dereferences struct pointers on field access, so write `u.Field` and never `(*u).Field`. A nil struct pointer still panics on access.",
    starterCode: `package main

import "fmt"

type User struct {
	Name string
	Role string
}

func main() {
	u := &User{Name: "Ada", Role: "guest"}
	u.Role = "admin"
	fmt.Printf("%s: %s\\n", u.Name, u.Role)
}
`,
    solutionCode: `package main

import "fmt"

type User struct {
	Name string
	Role string
}

func main() {
	u := &User{Name: "Ada", Role: "guest"}
	u.Role = "admin"
	fmt.Printf("%s: %s\\n", u.Name, u.Role)
}
`,
    tests: [
      { id: "t1", description: "Prints Ada: admin", type: "stdout_exact", expected: "Ada: admin" },
    ],
  },
  {
    id: "07-08",
    moduleId: "07-pointers",
    title: "Pointer vs Value Semantics",
    slug: "pointer-vs-value-semantics",
    explanationMarkdown: `# Pointer vs Value Semantics

Two functions, one line of body each, same shape. One changes your struct and one does not. The difference is not in the body. It is in the signature, and it decides what the caller sees.

| | Value \`T\` | Pointer \`*T\` |
| :--- | :--- | :--- |
| Call | \`f(it)\` | \`f(&it)\` |
| Function receives | a full copy | the address |
| Caller sees changes | no | yes |
| Copies are independent | yes | no |
| Good for | small read-only data | mutation, identity, large structs |

\`\`\`go
type Item struct{ Name string }

func renameByValue(i Item)    { i.Name = "copy" }
func renameByPointer(i *Item) { i.Name = "mutated" }

it := Item{Name: "orig"}
renameByValue(it)
fmt.Println(it.Name) // orig

renameByPointer(&it)
fmt.Println(it.Name) // mutated
\`\`\`

## A copy is a feature

When a function takes a value, the caller keeps its own data. Nothing the function does can damage it. That makes reasoning easy: the only things that change are the things returned.

This is also what makes values safe to share between goroutines. Each goroutine that receives a value gets its own copy, so there is nothing to race over.

## Mutation is a promise

A pointer argument tells the reader "this call may change your value". That is useful, and it should be obvious at the call site. \`renameByPointer(&it)\` shows the \`&\`, so the reader knows something is being handed over.

The risk is aliasing. Two parts of the program now hold the same address. If one writes while the other reads, you have a data race unless you add a lock.

> **Why it matters:** the signature tells the caller whether their data can change under them. Get it wrong and the bug shows up far from the call, when two parts of the program share one value and neither expects it.

## Optional values need a pointer

A \`*string\` field can be \`nil\`, which says "not set". A \`string\` field cannot. It is always there, and its zero value is an empty string. If those two states mean different things to you, the pointer is the honest type.

The same trick works for numbers. \`*int\` can distinguish 0 from missing. A plain \`int\` cannot.

## Pick one style per type

Do not mix. If some functions take \`Item\` and others take \`*Item\`, every caller has to remember which is which. Choose value semantics for small read-only types, pointer semantics for types that have identity or need mutation, and stay consistent.

> **Rule of thumb:** start with values. Move to pointers when a function must mutate, when the struct is large enough that copying shows up, or when \`nil\` carries meaning. Consistency matters more than the exact size threshold.

The signature is the documentation. A reader should be able to tell from \`f(it)\` whether their data can change.`,
    exercise: `A renaming feature has two helpers. One is supposed to leave the caller's item alone. The other is supposed to change it. You will run both and compare.

1. Define \`type Item struct{ Name string }\`.
2. Write \`renameByValue(i Item)\` that sets \`i.Name = "copy"\`.
3. Write \`renameByPointer(i *Item)\` that sets \`i.Name = "mutated"\`.
4. Start with \`it := Item{Name: "orig"}\`. Call the value helper, print \`after value:\` and the name. Then call the pointer helper with \`&it\`, and print \`after ptr:\` and the name.

The first print still shows \`orig\`. The second shows \`mutated\`.

\`\`\`
Expected output:
after value: orig
after ptr: mutated
\`\`\``,
    hints: [
      "A value receiver or parameter gets a copy. A pointer gets the address, so a write through it reaches the caller's struct.",
      "Declare the second helper as `func renameByPointer(i *Item)` and call it with `renameByPointer(&it)`.",
      "Print with `fmt.Println(\"after value:\", it.Name)` before the pointer call, then `fmt.Println(\"after ptr:\", it.Name)` after it.",
    ],
    keyTakeaway:
      "Value semantics copy the data; pointer semantics share it and allow mutation. Pick one per type and stay consistent.",
    starterCode: `package main

import "fmt"

type Item struct{ Name string }

func renameByValue(i Item)    { i.Name = "copy" }
func renameByPointer(i *Item) { i.Name = "mutated" }

func main() {
	it := Item{Name: "orig"}
	renameByValue(it)
	fmt.Println("after value:", it.Name)
	renameByPointer(&it)
	fmt.Println("after ptr:", it.Name)
}
`,
    solutionCode: `package main

import "fmt"

type Item struct{ Name string }

func renameByValue(i Item)    { i.Name = "copy" }
func renameByPointer(i *Item) { i.Name = "mutated" }

func main() {
	it := Item{Name: "orig"}
	renameByValue(it)
	fmt.Println("after value:", it.Name)
	renameByPointer(&it)
	fmt.Println("after ptr:", it.Name)
}
`,
    tests: [
      { id: "t1", description: "Shows orig then mutated", type: "stdout_contains", expected: "after value: orig\nafter ptr: mutated" },
    ],
  },
  {
    id: "07-09",
    moduleId: "07-pointers",
    title: "Pointer Receivers",
    slug: "pointer-receivers",
    explanationMarkdown: `# Pointer Receivers

A method is a function with one extra parameter in front: the receiver. If that parameter is a pointer, the method can change the value it was called on. If it is a value, the method works on a copy and the change disappears when it returns.

| Receiver | Method gets | Can mutate | Cost |
| :--- | :--- | :--- | :--- |
| \`func (c Counter) Inc()\` | a copy | no | copies the struct |
| \`func (c *Counter) Inc()\` | the address | yes | one address |
| \`func (c *Counter) String() string\` | the address | no, but reads the original | one address |

\`\`\`go
type Counter struct{ n int }

func (c *Counter) Inc() { c.n++ }

var c Counter
c.Inc()
c.Inc()
fmt.Println(c.n) // 2
\`\`\`

## The receiver is the first argument

This method call:

\`\`\`go
c.Inc()
\`\`\`

is the same as this function call:

\`\`\`go
(*Counter).Inc(&c)
\`\`\`

Go writes the first form for you. Once you see the receiver as an argument, the rest is familiar: a pointer receiver receives an address, and a value receiver receives a copy.

## Go takes the address for you

You do not need to write \`(&c).Inc()\`. When \`c\` is an addressable variable and the method has a pointer receiver, Go inserts the \`&\` automatically.

This only works for addressable values. A temporary like \`Counter{}.Inc()\` cannot have its address taken, so it does not compile. Store it in a variable first.

## A value receiver works on a copy

\`\`\`go
func (c Counter) Reset() { c.n = 0 }

var c Counter
c.Inc()
c.Reset()
fmt.Println(c.n) // still 1
\`\`\`

The method ran, set the copy to zero, and threw it away. That looks like a bug when you read the call site, because nothing in \`c.Reset()\` suggests a copy. This is why mixing receiver kinds on one type is confusing.

## Keep one kind per type

> **Rule of thumb:** if any method on a type needs a pointer receiver, give every method on that type a pointer receiver. The API then has one shape, and callers never have to remember which call mutates.

There are exceptions. A small immutable value like a coordinate pair can use value receivers everywhere. A type holding a \`sync.Mutex\` must use pointer receivers, because copying a mutex breaks it.

> **Gotcha:** a nil receiver is legal in Go. Calling a pointer method on a nil receiver does not panic by itself, but the method body will panic the moment it touches a field. If you allow nil receivers, check for nil at the top of the method.

The receiver is part of the type's contract. Pick value for small read-only types, pointer for everything that changes, and do not switch halfway.`,
    exercise: `You are instrumenting a service and need a counter that three parts of the code can increment. The method must change the struct that owns it.

1. Define \`type Counter struct{ n int }\`.
2. Write \`func (c *Counter) Inc()\` that adds one to \`c.n\`.
3. In \`main\`, declare \`var c Counter\` and call \`c.Inc()\` three times.
4. Print \`c.n\` as a single number.

The calls look like value calls. Go takes the address of \`c\` for you, because the method has a pointer receiver.

\`\`\`
Expected output:
3
\`\`\``,
    hints: [
      "A method with a pointer receiver can change the struct. A value receiver gets a copy and any change is lost.",
      "Write `func (c *Counter) Inc() { c.n++ }`. Inside the method, `c` is already a pointer, so no star is needed for the field.",
      "Declare `var c Counter`, call `c.Inc()` three times, then print `c.n` with `fmt.Println(c.n)`.",
    ],
    keyTakeaway:
      "A pointer receiver lets a method mutate the value it was called on. If one method on a type needs a pointer receiver, give them all pointer receivers.",
    starterCode: `package main

import "fmt"

type Counter struct{ n int }

func (c *Counter) Inc() { c.n++ }

func main() {
	var c Counter
	c.Inc()
	c.Inc()
	c.Inc()
	fmt.Println(c.n)
}
`,
    solutionCode: `package main

import "fmt"

type Counter struct{ n int }

func (c *Counter) Inc() { c.n++ }

func main() {
	var c Counter
	c.Inc()
	c.Inc()
	c.Inc()
	fmt.Println(c.n)
}
`,
    tests: [
      { id: "t1", description: "Prints 3", type: "stdout_exact", expected: "3" },
    ],
  },
  {
    id: "07-10",
    moduleId: "07-pointers",
    title: "Memory Allocation",
    slug: "memory-allocation",
    explanationMarkdown: `# Memory Allocation

In C, returning the address of a local variable is a bug. The function returns, its stack frame dies, and the pointer now aims at garbage. Go does not have that problem, and it does not ask you to think about it.

| Code | Where the value lives | Who frees it |
| :--- | :--- | :--- |
| \`x := 42\` used only inside the function | stack | the function return |
| \`return &x\` | heap | the garbage collector |
| \`new(int)\` | heap | the garbage collector |
| \`&User{}\` stored in a returned slice | heap | the garbage collector |

\`\`\`go
func newPort(p int) *int {
    return &p
}

ptr := newPort(8080)
fmt.Println(*ptr) // 8080
\`\`\`

That program is correct. \`p\` is a parameter, a local variable, and its address leaves the function. Go notices and moves \`p\` to the heap before the return.

## The compiler decides where a value lives

You do not choose stack or heap in Go. The compiler runs escape analysis and decides. If a value never leaves its function, it stays on the stack, which is cheap. If a pointer to it escapes, it moves to the heap.

\`\`\`go
func local() int {
    x := 42
    return x  // stays on the stack
}

func escaped() *int {
    x := 42
    return &x // moves to the heap
}
\`\`\`

The generated code differs. The source does not have to.

## Escape analysis is not your job

You can inspect it with \`go build -gcflags="-m"\`, and that is useful when you are chasing an allocation hot spot. It is a bad tool for day to day design. Write the clear version, measure, then tune.

The common mistake is assuming that \`&\` always allocates. It does not. Taking an address that never leaves the function is free. Returning it is what forces the move.

## new(T) and &T{} are close cousins

Both give you a pointer to a zeroed value.

\`\`\`go
a := new(int)   // *int, points at 0
b := &User{}    // *User, all fields zero
\`\`\`

For structs, \`&User{}\` is the usual choice because you can set fields in the same literal. \`new\` is mostly for the rare case where you want a pointer to a plain type with no literal form.

## What allocation actually costs

Every heap allocation gives the garbage collector more to do. A tight loop that allocates a million small objects will spend real time in GC. A loop that reuses one buffer will not.

That is a performance fact, not a style rule. Most code allocates freely and is fine. When a profile points at allocation, then you optimize.

> **Gotcha:** before Go 1.22, taking \`&v\` inside \`for _, v := range items\` gave every pointer the same address, because the loop reused one variable. The pointers all pointed at the last element. Go 1.22 changed the loop to create a new variable per iteration, so the old fix of copying to a local is no longer needed.

Return the address of a local when it makes the code clearer. The runtime handles the rest.`,
    exercise: `A server builder needs a helper that turns a port number into a pointer, so the rest of the config can hold an optional value.

1. Write \`func newPort(p int) *int\` that returns \`&p\`.
2. In \`main\`, call it with \`8080\` and store the result in \`ptr\`.
3. Print the value behind the pointer as \`Port: 8080\`.

The parameter is a local variable. Returning its address is safe, because Go moves it to the heap.

\`\`\`
Expected output:
Port: 8080
\`\`\``,
    hints: [
      "Go allows a function to return the address of a local variable. Escape analysis moves that variable to the heap so the pointer stays valid.",
      "Write `func newPort(p int) *int { return &p }` and call it as `ptr := newPort(8080)`.",
      "Dereference before printing: `fmt.Println(\"Port:\", *ptr)`.",
    ],
    keyTakeaway:
      "Escape analysis decides stack or heap for you, so returning `&local` in Go never leaves a dangling pointer.",
    starterCode: `package main

import "fmt"

func newPort(p int) *int {
	return &p
}

func main() {
	ptr := newPort(8080)
	fmt.Println("Port:", *ptr)
}
`,
    solutionCode: `package main

import "fmt"

func newPort(p int) *int {
	return &p
}

func main() {
	ptr := newPort(8080)
	fmt.Println("Port:", *ptr)
}
`,
    tests: [
      { id: "t1", description: "Prints Port: 8080", type: "stdout_exact", expected: "Port: 8080" },
    ],
  },
  {
    id: "07-11",
    moduleId: "07-pointers",
    title: "new() and make()",
    slug: "new-and-make",
    explanationMarkdown: `# new() and make()

Both keywords allocate. Both hand you something usable. They are not interchangeable, and the compiler will not always stop you from picking the wrong one. The rule is short: \`new\` gives you a pointer to zero. \`make\` prepares a slice, map, or channel for use.

| Call | Returns | Works on | Inside |
| :--- | :--- | :--- | :--- |
| \`new(int)\` | \`*int\` | any type | the zero value, 0 |
| \`new(User)\` | \`*User\` | any type | all fields zero |
| \`make([]int, 3)\` | \`[]int\` | slices | three zeros, length 3 |
| \`make(map[string]int)\` | \`map[string]int\` | maps | empty and ready to write |
| \`make(chan int)\` | \`chan int\` | channels | unbuffered and ready |
| \`&User{}\` | \`*User\` | structs | all fields zero |

\`\`\`go
p := new(int)        // *int, points at 0
*p = 10

s := make([]int, 3)  // []int, length 3
fmt.Println(len(s))  // 3
\`\`\`

## new returns a pointer to zero

\`new(T)\` allocates a \`T\` and returns its address. The value inside is the zero value of \`T\`: 0 for numbers, "" for strings, false for bools, a zeroed struct for structs.

\`\`\`go
n := new(int)
fmt.Println(*n) // 0
\`\`\`

That is the whole function. It is small, and for structs \`&User{}\` is usually nicer because you can fill the fields at the same time.

## make prepares the inside

A slice is a small header with a pointer, a length, and a capacity. A map is a pointer to a hash table. A channel is a pointer to a queue. All zero values of those types are \`nil\`, and a nil map or channel is not ready to use.

\`\`\`go
var m map[string]int
m["a"] = 1 // panic: assignment to entry in nil map

m = make(map[string]int)
m["a"] = 1 // fine
\`\`\`

\`make\` builds the internal structure and gives you a value that is ready. That is why it returns the type itself and not a pointer: the type already contains a pointer internally.

## make cannot return a pointer

\`make(int)\` does not compile, because there is nothing to prepare. An int is already usable at zero. \`make(User)\` also fails, because a struct needs no runtime setup.

\`new\` works on anything, but it is rarely the right tool for slices. \`new([]int)\` returns a \`*[]int\` that points at a nil slice. You would then have to assign a real slice through the pointer, which is more work than \`make\`.

## Which one to reach for

- Need a pointer to a zero value? Use \`new(T)\` or \`&T{}\`.
- Need a slice with a length or capacity? Use \`make([]T, len, cap)\`.
- Need a map or channel you can use? Use \`make\`.
- Need a struct with fields set? Use \`&T{...}\`.

> **Gotcha:** \`var s []int\` is a nil slice, and \`append\` works on it. \`make([]int, 0)\` is an empty slice that is not nil. Both act the same for \`append\` and \`len\`, but only the first equals \`nil\`. Pick one style and stay with it.

If the type is a slice, map, or channel, you almost always want \`make\`. For everything else, a literal with \`&\` is clearer than \`new\`.`,
    exercise: `A worker pool needs one pointer to a shared limit and one fixed-size buffer. You will allocate the pointer with \`new\` and the slice with \`make\`.

1. Create \`p := new(int)\` and set the value behind it to \`10\` with \`*p = 10\`.
2. Create \`s := make([]int, 3)\`.
3. Print the pointed-to value and the slice length as \`p=10 len=3\`.

The slice starts with three zero values. You are printing its length, not its contents.

\`\`\`
Expected output:
p=10 len=3
\`\`\``,
    hints: [
      "`new(T)` returns a `*T` pointing at the zero value. `make` is only for slices, maps, and channels.",
      "Write `p := new(int)` then `*p = 10`. For the slice, `s := make([]int, 3)`.",
      "Print with `fmt.Printf(\"p=%d len=%d\\n\", *p, len(s))`.",
    ],
    keyTakeaway:
      "`new(T)` returns a zeroed `*T` for any type. `make` initializes slices, maps, and channels so they are ready to use, and returns the value, not a pointer.",
    starterCode: `package main

import "fmt"

func main() {
	p := new(int)
	*p = 10
	s := make([]int, 3)
	fmt.Printf("p=%d len=%d\\n", *p, len(s))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	p := new(int)
	*p = 10
	s := make([]int, 3)
	fmt.Printf("p=%d len=%d\\n", *p, len(s))
}
`,
    tests: [
      { id: "t1", description: "Prints p=10 len=3", type: "stdout_exact", expected: "p=10 len=3" },
    ],
  },
];
