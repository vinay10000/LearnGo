import type { Lesson } from "@/types/curriculum";

export const MODULE_07_LESSONS: Lesson[] = [
  {
    id: "07-01",
    moduleId: "07-pointers",
    title: "Introduction to Pointers",
    slug: "introduction-to-pointers",
    explanationMarkdown: `# Introduction to Pointers

A pointer is a variable that holds a memory address. The address is where another value is stored. You use the pointer to read or write that value.

By default, a function gets a copy of a value. If the function changes its copy, the caller does not see the change. A pointer lets the function change the original value.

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

## What a pointer does

\`x\` holds 42. \`p\` holds the address of \`x\`. When you write \`*p = 99\`, you change the value at that address. You do not change \`p\` itself.

The change shows in \`x\` because \`p\` points to \`x\`.

\`\`\`go
fmt.Println(p)  // 0xc000012345, some address
fmt.Println(&p) // the address of the pointer itself
\`\`\`

\`&p\` is the address of the pointer itself. It gives you a pointer to a pointer. You rarely need it. A pointer is a normal value. You can copy it, pass it to a function, and return it.

## Go does not allow pointer arithmetic

In C, you can add to a pointer to move through an array. Go does not allow this. \`p++\` does not compile. You cannot use a pointer to index into values. Every pointer must point at a real value of the right type.

This prevents a pointer from moving past the end of a buffer by mistake.

## When to use a pointer

- The function must change the caller's value.
- The value is a large struct. Copying it on every call copies a lot of data.
- The value is optional, and \`nil\` means "not set".

For a small read-only number, pass the value. A pointer adds a level of indirection and gives no benefit.

> **Gotcha:** A pointer that points at nothing is \`nil\`. \`*p\` when \`p\` is \`nil\` panics at runtime. The message is \`invalid memory address or nil pointer dereference\`.

Dereferencing is safe when the pointer holds a real address. It crashes when it does not. Check for \`nil\` where the pointer enters your code. Then use the pointer.`,
    exercise: `Write code that changes \`x\` through a pointer.

1. Start with \`x := 42\`.
2. Write \`p := &x\` to take the address of \`x\`.
3. Write \`99\` through the pointer with \`*p = 99\`.
4. Print \`x\` with \`fmt.Printf("x=%d\\n", x)\`.

Do not assign to \`x\` a second time. The only write to the value goes through \`p\`.

\`\`\`
Expected output:
x=99
\`\`\``,
    hints: [
      "Use `&x` to get the address of `x`. Store it in `p` with `p := &x`.",
      "Write `*p = 99` to write 99 through the pointer.",
      "`fmt.Printf(\"x=%d\\n\", x)` prints the value of `x`.",
    ],
    keyTakeaway:
      "A pointer stores an address, and `*p` reads or writes the value at that address.",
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

A pointer declaration creates a pointer variable. The zero value of a pointer is \`nil\`. \`nil\` means the pointer does not point at any value yet.

An \`int\` starts at 0. A \`string\` starts as an empty string. A pointer starts as \`nil\`. You cannot read or write through a \`nil\` pointer.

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

## What \`*T\` means

\`*int\` is one type. It means pointer to int. The star is part of the type. It is not multiplication. It does not stick to the variable name. \`var p *int\` and \`var q *int\` declare two values of the same type.

You can also write the type without a variable:

\`\`\`go
var p *int          // a pointer, currently nil
q := new(int)       // a pointer to a zeroed int, never nil
fmt.Println(*q)     // 0
\`\`\`

\`new(int)\` creates a new \`int\` and returns its address. The pointer is not \`nil\`. It points at an \`int\` with the value 0.

## Common mistake: using a nil pointer

A \`nil\` pointer is a normal zero value. It is not an error by itself. 0 is the zero value for \`int\`. \`nil\` is the zero value for a pointer. The error is dereferencing a \`nil\` pointer.

\`\`\`go
var p *int
fmt.Println(*p) // panic: nil pointer dereference

if p != nil {
    fmt.Println(*p) // never runs, and that is fine
}
\`\`\`

Functions that can fail often return a pointer. A \`*User\` that is \`nil\` means "no user found". The caller must check for \`nil\`.

## How to declare a pointer

Inside a function, \`p := &v\` is the normal form. You declare \`p\` and point it at \`v\` in one line. Go infers the type \`*int\` from \`v\`.

Use \`var p *int\` when the variable must exist before you know what it will point at. Use it when a value is filled in later by a loop or a decoder. At package level you must use \`var\`. The short form \`:= \` only works inside a function.

> **Gotcha:** \`var p *int\` followed by \`*p = 5\` compiles and then panics. There is no \`int\` behind the pointer yet. Create one first with \`p = new(int)\`, or point \`p\` at an existing variable.

Read a declaration like this: \`p\` is a pointer to an \`int\`.`,
    exercise: `Write code that declares a pointer, checks for \`nil\`, and then points it at a value.

1. Declare \`var p *int\`. It starts as \`nil\`.
2. Print the check for nil exactly as \`isNil: true\`.
3. Create \`v := 7\` and point \`p\` at it with \`p = &v\`.
4. Print the value behind the pointer as \`val: 7\`.

Use \`fmt.Println\` for both lines. Put the label first, then the value.

\`\`\`
Expected output:
isNil: true
val: 7
\`\`\``,
    hints: [
      "The zero value of a pointer is `nil`. `var p *int` starts as `nil`.",
      "Check with `p == nil`. Point at a value with `p = &v`. Read it with `*p`.",
      "`fmt.Println(\"isNil:\", p == nil)` and `fmt.Println(\"val:\", *p)`.",
    ],
    keyTakeaway:
      "`*T` is the type of a pointer to `T`, and its zero value is `nil`.",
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

The \`&\` operator gives you the address of a variable. The result is a pointer. A function that must change the original value takes the pointer instead of a copy.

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

## What the address operator returns

\`&\` returns a pointer to the value you point at. The address of a \`string\` is a \`*string\`. The address of an \`int\` is a \`*int\`. You do not need a conversion.

\`\`\`go
count := 3
p := &count
fmt.Printf("%T\\n", p) // *int
\`\`\`

The pointer points at the variable. \`*p = 10\` changes \`count\`, because there is only one \`int\` and both \`p\` and \`count\` reach it.

## How to take the address of a struct literal

Go lets you take the address of a struct literal directly:

\`\`\`go
user := &User{Name: "Ada", Role: "guest"}
\`\`\`

This creates the struct and returns a pointer to it in one line. It is the normal way to create a struct pointer. Use it instead of \`var u User\` and then \`&u\`, unless you need the value form for something else.

## Values that have no address

A constant has no address in memory, so \`&42\` does not compile.

Map entries also have no address. A map can grow and move its storage. Copy the value out, change it, and put it back:

\`\`\`go
m := map[string]int{"a": 1}
v := m["a"]
v++
m["a"] = v
\`\`\`

Slice elements do have an address. \`&s[0]\` is legal, because the backing array of a slice does not move in the same way.

## Common mistake: printing the address instead of the value

\`fmt.Println(ptr)\` prints a hex address like \`0xc000010250\`. The address changes on every run. To print the value, dereference the pointer: \`fmt.Println(*ptr)\`.

> **Gotcha:** The address of a local variable is still valid after the function returns. Go moves that variable to the heap when it has to. \`&\` never leaves you with a pointer to a dead stack frame.

Use \`&\` when a function must change the original, or when copying the value is too expensive. Otherwise pass the value.`,
    exercise: `Write code that takes the address of a string and prints the pointer type and the string.

1. Create \`name := "Gopher"\`.
2. Take its address with \`&\` and store it in \`ptr\`.
3. Print the pointer type with \`%T\` and the string with \`%s\`, separated by a single space.

The type of a pointer to a string is \`*string\`.

\`\`\`
Expected output:
*string Gopher
\`\`\``,
    hints: [
      "Use `&name` to get the address. The type is `*string`.",
      "Store it with `ptr := &name`. Read the value with `*ptr`.",
      "`fmt.Printf(\"%T %s\\n\", ptr, *ptr)` prints the type and the value on one line.",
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

Dereferencing means using \`*p\` to read or write the value at the address in \`p\`. \`p\` alone is the address. \`*p\` is the value at that address.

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

## How \`*p\` reads and writes

On the right side of \`=\`, \`*p\` is a value to read. On the left side, \`*p\` is the place to write. Go knows which one you mean from the position.

\`\`\`go
total := *p + 5 // read
*p = total      // write
\`\`\`

\`*p\` is not a copy of \`x\`. It is the value itself. A write through \`*p\` writes to \`x\`.

## How to swap two values

Go reads the right side of an assignment before it writes anything. That makes this swap work:

\`\`\`go
*x, *y = *y, *x
\`\`\`

Go reads both values first, then writes both values. You need no temporary variable. The same rule makes \`a, b = b, a\` work for plain variables.

If you write two separate lines, you lose one value:

\`\`\`go
*x = *y // x is now 20
*y = *x // y is now 20 too, and 10 is gone
\`\`\`

## Common mistake: dereferencing a nil pointer

A nil pointer has no value behind it. Reading through it panics.

\`\`\`go
var p *int
fmt.Println(*p) // panic

if p != nil {
    fmt.Println(*p) // safe
}
\`\`\`

Check for \`nil\` where the pointer enters your code: a function argument, a struct field, a value from a map. After the check, use the pointer normally.

## How functions change your data

Inside a function, \`*x\` is the caller's variable. Writing to it changes what the caller sees. That is why you pass a pointer.

\`\`\`go
func reset(n *int) {
    *n = 0
}
\`\`\`

> **Gotcha:** \`*p++\` is legal and does not increment the pointer. Go parses it as \`(*p)++\`, so it increments the value behind the pointer. Go has no pointer arithmetic, so this is the only reading.

Use \`*p\` when you need the value. Keep the pointer itself when you pass it around.`,
    exercise: `Write a function that swaps two \`int\` values through pointers.

1. Write \`func swap(x, y *int)\`.
2. Inside it, swap the two values with one assignment: \`*x, *y = *y, *x\`.
3. In \`main\`, create \`a, b := 10, 20\` and call \`swap(&a, &b)\`.
4. Print both with \`fmt.Printf\` as \`a=20 b=10\`.

Use one assignment. Two separate assignments lose one value.

\`\`\`
Expected output:
a=20 b=10
\`\`\``,
    hints: [
      "A function cannot change an `int` argument. It can change the value a `*int` points at.",
      "Dereference both sides: `*x, *y = *y, *x`.",
      "`swap(&a, &b)` passes the addresses. Print with `fmt.Printf(\"a=%d b=%d\\n\", a, b)`.",
    ],
    keyTakeaway:
      "Dereferencing with `*p` reads or writes the value behind a pointer, so `*x, *y = *y, *x` swaps two values safely.",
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

A nil pointer is a pointer that does not point at any value. Its value is \`nil\`. Reading or writing through a nil pointer panics with \`invalid memory address or nil pointer dereference\`.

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

## nil is different from zero

A nil pointer and a pointer to zero are different things.

\`\`\`go
var a *int      // nil, points at nothing
b := new(int)   // points at an int that holds 0
\`\`\`

\`*a\` panics. \`*b\` prints 0. Use a pointer when "missing" and "zero" mean different things. A \`*int\` field can mean "no limit was sent". A plain \`int\` field cannot show this difference. The same difference matters in JSON: a missing key and a key set to 0 look the same in an \`int\` field, but different in a \`*int\` field.

## How to check for nil

Check once, where the pointer enters your code. Do not add nil checks in every function.

\`\`\`go
func applyLimit(limit *int) int {
    if limit == nil {
        return 100 // default
    }
    return *limit
}
\`\`\`

After the check, the value is safe to use. The function returns early for \`nil\`, so the rest of the function never sees a nil pointer. Choose the default value in one place.

## When to return nil

A lookup function often returns a pointer so that \`nil\` has a meaning:

\`\`\`go
func find(id int) *User {
    if id == 0 {
        return nil
    }
    return &User{ID: id}
}
\`\`\`

The caller must decide what "not found" means. Do not return a zero \`User\` and hope it is not mistaken for a real record. The nil check forces the caller to handle the missing value.

> **Gotcha:** \`p != nil && *p > 0\` is safe only in this order. \`&&\` stops at the first false value. So the dereference does not run when \`p\` is nil. If you swap the order, the panic happens first.

A nil pointer is a normal state. The bug is using it without checking whether it is nil.`,
    exercise: `Write a function that reads a pointer safely. If the pointer is nil, return 0. If it is not nil, return the value behind it.

1. Write \`func safeDeref(p *int) int\`.
2. If \`p == nil\`, return \`0\`.
3. Otherwise return \`*p\`.
4. In \`main\`, create \`v := 15\` and print \`safeDeref(nil)\` and \`safeDeref(&v)\` on one line with \`fmt.Println\`.

\`\`\`
Expected output:
0 15
\`\`\``,
    hints: [
      "Check `p == nil` before you read through `p`. Return 0 for the nil case.",
      "`if p == nil { return 0 }`, then `return *p`.",
      "`fmt.Println(safeDeref(nil), safeDeref(&v))` prints both results.",
    ],
    keyTakeaway:
      "Check `if p == nil` where the pointer enters your code, then dereference it safely.",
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

Go passes every argument by value. A function gets a copy of each argument. If the function changes its copy, the original does not change. Pass a pointer when the function must change the original value.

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

This result is normal Go. \`bump\` cannot change \`count\`, because \`n\` is a different variable.

## What a pointer argument copies

Passing a pointer still copies a value. It copies the address instead of the whole value.

\`\`\`go
func increment(n *int) {
    *n++
}

count := 0
increment(&count)
fmt.Println(count) // 1
\`\`\`

The function gets a copy of the address of \`count\`. Writing through that address changes \`count\`. Go has no pass by reference. It has pass by value, plus pointers.

## What \`*n++\` means

\`*n++\` does not increment the pointer. Go parses it as \`(*n)++\`, so it increments the value behind the pointer. Go has no pointer arithmetic.

It works, but it is hard to read. Write \`*n = *n + 1\` or \`(*n)++\` when other people will read the code.

## When copying a large struct costs time

A struct with a few fields is cheap to copy. A struct with a megabyte of data is not cheap to copy. When a function only reads such a value, a pointer avoids the copy.

Do not use a pointer only to save time. Small values copy fast. Copies are safe: no shared state, no data races. Start with values. Switch to a pointer when you have a reason.

> **Gotcha:** A pointer argument means the function can change your value. If you pass a pointer to data another goroutine is reading, you have a data race. Changing shared data needs a lock or a single owner.

Pass a pointer when the function must write, or when the value is large and copying it costs too much. Pass a value for everything else.`,
    exercise: `Write a function that increases a counter in \`main\` by one each time it is called.

1. Write \`func increment(n *int)\`.
2. Inside it, add one to the pointed-to value with \`*n++\`.
3. In \`main\`, create \`count := 0\` and call \`increment(&count)\` twice.
4. Print the result as \`count=2\`.

\`\`\`
Expected output:
count=2
\`\`\``,
    hints: [
      "Use `n *int` as the parameter type. The function gets a copy of the address.",
      "`*n++` means `(*n)++`. It adds one to the value behind the pointer.",
      "`increment(&count)` twice, then `fmt.Printf(\"count=%d\\n\", count)`.",
    ],
    keyTakeaway:
      "Go passes arguments by value, so passing a `*T` copies the address and lets the function change the original.",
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

A pointer to a struct holds the address of the struct. Use it to avoid copying the struct on every function call. You still write \`u.Name\` to read or write a field.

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

## How field access works on a struct pointer

Go lets you write \`u.Role\` on a \`*User\`. Go inserts the dereference for you. You do not need to write \`(*u).Role\`.

Field access on a struct pointer always dereferences. This works for reads and writes. It also works for nested fields like \`u.Address.City\`.

## How to create a struct pointer

The normal way is a composite literal with \`&\` in front. It creates the struct, fills the fields you named, and returns the address.

\`\`\`go
u := &User{Name: "Ada"} // *User
v := User{Name: "Ada"}  // User
\`\`\`

Both forms are valid. Use the pointer form when a function must change the struct, or when you store it in a slice of pointers. Use the value form when the struct is small and read-only.

## Common mistake: using a nil struct pointer

Field access works only when the pointer points at a struct. A nil \`*User\` has no fields to read.

\`\`\`go
var u *User
fmt.Println(u.Name) // panic

u = &User{}
fmt.Println(u.Name) // empty string, no panic
\`\`\`

The second line prints an empty string. That is the zero value of the field. The struct exists, so there is no panic.

## Methods on struct pointers

A method with a pointer receiver needs a \`*User\`. Go takes the address of an addressable variable for you. That is the next lesson. For now, remember that \`u.Role\` works the same whether \`u\` is a value or a pointer.

> **Gotcha:** Printing a struct pointer shows \`&{Ada admin}\`. Printing the value shows \`{Ada admin}\`. If the output has an extra \`&\`, you are printing the pointer, not the struct.

Use a struct pointer when you must change the struct, when the struct is large, or when \`nil\` is a meaningful state. Otherwise use the value form.`,
    exercise: `Write code that creates a user as a pointer and changes a field through the pointer.

1. Define \`type User struct\` with \`Name\` and \`Role\` string fields.
2. Create \`u := &User{Name: "Ada", Role: "guest"}\`.
3. Change the role with \`u.Role = "admin"\`. Do not write \`(*u).Role\`.
4. Print \`u.Name\` and \`u.Role\` as \`Ada: admin\`.

\`\`\`
Expected output:
Ada: admin
\`\`\``,
    hints: [
      "Field access on a struct pointer dereferences for you. `u.Role` means `(*u).Role`.",
      "Use `&User{Name: \"Ada\", Role: \"guest\"}` so `u` is a `*User`.",
      "`u.Role = \"admin\"`, then `fmt.Printf(\"%s: %s\\n\", u.Name, u.Role)`.",
    ],
    keyTakeaway:
      "Go dereferences struct pointers on field access, so write `u.Field` and a nil struct pointer still panics on access.",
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

Value semantics means a function gets a copy of a value. Pointer semantics means a function gets the address of a value. The function signature decides which one you use, and it decides whether the caller sees changes.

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

## What value semantics gives you

When a function takes a value, the caller keeps its own data. Nothing the function does can change it. Only returned values change what the caller sees.

Values are also safe to share between goroutines. Each goroutine gets its own copy, so two goroutines do not race on the same value.

## What pointer semantics means

A pointer argument tells the reader that the call may change your value. The call site shows this clearly. \`renameByPointer(&it)\` shows the \`&\`, so the reader knows an address is passed.

The risk is aliasing. Aliasing means two parts of the program hold the same address. If one writes while the other reads, you have a data race unless you add a lock.

> **Why it matters:** The signature tells the caller whether their data can change. If you choose wrong, the bug appears far from the call, when two parts of the program share one value.

## When to use a pointer for optional values

A \`*string\` field can be \`nil\`, which means "not set". A \`string\` field cannot be \`nil\`. It is always there, and its zero value is an empty string. If those two states mean different things, use the pointer type.

The same applies to numbers. \`*int\` can show 0 and missing as different values. A plain \`int\` cannot.

## Common mistake: mixing value and pointer parameters

Do not mix styles for one type. If some functions take \`Item\` and others take \`*Item\`, every caller must remember which is which. Use value semantics for small read-only types. Use pointer semantics for types that must change. Stay consistent.

> **Rule of thumb:** Start with values. Move to pointers when a function must change the value, when the struct is large, or when \`nil\` carries meaning. Consistency matters more than the exact size.

The signature is the documentation. A reader can tell from \`f(it)\` whether their data can change.`,
    exercise: `Write two functions. One takes a value and leaves the caller's item unchanged. One takes a pointer and changes it.

1. Define \`type Item struct{ Name string }\`.
2. Write \`renameByValue(i Item)\` that sets \`i.Name = "copy"\`.
3. Write \`renameByPointer(i *Item)\` that sets \`i.Name = "mutated"\`.
4. Start with \`it := Item{Name: "orig"}\`. Call the value function, print \`after value:\` and the name. Then call the pointer function with \`&it\`, and print \`after ptr:\` and the name.

\`\`\`
Expected output:
after value: orig
after ptr: mutated
\`\`\``,
    hints: [
      "A value parameter gets a copy. A pointer parameter gets the address, so a write reaches the caller's struct.",
      "`func renameByPointer(i *Item)` and `renameByPointer(&it)`.",
      "`fmt.Println(\"after value:\", it.Name)` before the pointer call, then `fmt.Println(\"after ptr:\", it.Name)` after it.",
    ],
    keyTakeaway:
      "Value semantics copy the data, and pointer semantics share it so the function can change it.",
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

A method is a function with a receiver. The receiver is the first parameter. If the receiver is a pointer, the method can change the value it was called on. If the receiver is a value, the method works on a copy.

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

Go writes the first form for you. A pointer receiver receives an address. A value receiver receives a copy.

## How Go takes the address for you

You do not need to write \`(&c).Inc()\`. When \`c\` is a variable and the method has a pointer receiver, Go inserts the \`&\` for you.

This works only for addressable values. An addressable value is a value stored in a variable. A temporary like \`Counter{}.Inc()\` has no address, so it does not compile. Store it in a variable first.

## Common mistake: a value receiver that should change the value

\`\`\`go
func (c Counter) Reset() { c.n = 0 }

var c Counter
c.Inc()
c.Reset()
fmt.Println(c.n) // still 1
\`\`\`

The method sets the copy to zero and then discards the copy. \`c.n\` keeps its old value. This looks like a bug at the call site, because \`c.Reset()\` does not show that a copy is used. Mixing receiver types on one type causes this confusion.

## How to choose a receiver type

> **Rule of thumb:** If any method on a type needs a pointer receiver, give every method on that type a pointer receiver. The type then has one consistent form.

There are exceptions. A small value that never changes, like a coordinate pair, can use value receivers everywhere. A type that holds a \`sync.Mutex\` must use pointer receivers, because copying a mutex breaks it.

> **Gotcha:** A nil receiver is legal in Go. Calling a pointer method on a nil receiver does not panic by itself. The method panics as soon as it reads or writes a field. If you allow nil receivers, check for nil at the start of the method.

Choose value receivers for small read-only types. Choose pointer receivers for types that change. Use one kind per type.`,
    exercise: `Write a pointer receiver method that changes a counter.

1. Define \`type Counter struct{ n int }\`.
2. Write \`func (c *Counter) Inc()\` that adds one to \`c.n\`.
3. In \`main\`, declare \`var c Counter\` and call \`c.Inc()\` three times.
4. Print \`c.n\` as a single number.

\`\`\`
Expected output:
3
\`\`\``,
    hints: [
      "Use a pointer receiver to change the struct. A value receiver gets a copy and loses the change.",
      "`func (c *Counter) Inc() { c.n++ }`. Inside the method, `c` is already a pointer.",
      "`var c Counter`, call `c.Inc()` three times, then `fmt.Println(c.n)`.",
    ],
    keyTakeaway:
      "A pointer receiver lets a method change the value it was called on, so use pointer receivers for all methods on a type that changes.",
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

Memory allocation means reserving memory to store a value. In Go, you can return the address of a local variable. The pointer stays valid after the function returns.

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

That program is correct. \`p\` is a parameter. Its address leaves the function. Go moves \`p\` to the heap before the return. The heap is memory that stays valid after the function returns.

## How Go chooses stack or heap

You do not choose stack or heap in Go. The compiler decides. It runs escape analysis. Escape analysis checks whether a value leaves its function. If a value never leaves its function, it stays on the stack. The stack is fast memory used for local variables inside a function. If a pointer to the value escapes, the value moves to the heap.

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

The generated code is different. The source code does not show the difference.

## What escape analysis does

You can inspect escape analysis with \`go build -gcflags="-m"\`. Use it when you check where allocations happen. Write clear code first. Measure. Then change code only if measurements show a problem.

Common mistake: assuming \`&\` always allocates on the heap. It does not. Taking an address that never leaves the function does not move the value to the heap. Returning the address is what forces the move.

## Difference between \`new(T)\` and \`&T{}\`

Both return a pointer to a zero value.

\`\`\`go
a := new(int)   // *int, points at 0
b := &User{}    // *User, all fields zero
\`\`\`

For structs, \`&User{}\` is the usual choice because you can set fields in the same literal. Use \`new\` when you want a pointer to a plain type with no literal form.

## What allocation costs

Each heap allocation gives the garbage collector more work. The garbage collector frees memory that is no longer used. A loop that creates a million small objects spends real time in garbage collection. A loop that reuses one buffer does not.

Most code allocates freely and is fine. Change code only when a profile shows that allocation is the problem.

> **Gotcha:** Before Go 1.22, taking \`&v\` inside \`for _, v := range items\` gave every pointer the same address. The loop reused one variable. All pointers pointed at the last element. Go 1.22 creates a new variable for each iteration. You no longer need to copy \`v\` to a local variable first.

Return the address of a local variable when it makes the code clear. Go handles the rest.`,
    exercise: `Write a function that returns the address of its parameter.

1. Write \`func newPort(p int) *int\` that returns \`&p\`.
2. In \`main\`, call it with \`8080\` and store the result in \`ptr\`.
3. Print the value behind the pointer as \`Port: 8080\`.

\`\`\`
Expected output:
Port: 8080
\`\`\``,
    hints: [
      "Go allows returning the address of a local variable. Escape analysis moves it to the heap.",
      "`func newPort(p int) *int { return &p }`, called as `ptr := newPort(8080)`.",
      "`fmt.Println(\"Port:\", *ptr)` dereferences before printing.",
    ],
    keyTakeaway:
      "Escape analysis chooses stack or heap, so returning `&local` in Go never leaves a dangling pointer.",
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

\`new\` and \`make\` both create values. They are not interchangeable. \`new\` returns a pointer to a zero value. \`make\` prepares a slice, map, or channel for use.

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

## What \`new\` returns

\`new(T)\` creates a \`T\` and returns its address. The value inside is the zero value of \`T\`: 0 for numbers, "" for strings, false for bools, a zeroed struct for structs.

\`\`\`go
n := new(int)
fmt.Println(*n) // 0
\`\`\`

That is all \`new\` does. For structs, \`&User{}\` is usually clearer because you can fill the fields at the same time.

## What \`make\` does

A slice is a small header with a pointer, a length, and a capacity. A map is a pointer to a hash table. A channel is a pointer to a queue. The zero values of these types are \`nil\`. A nil map or channel is not ready to use.

\`\`\`go
var m map[string]int
m["a"] = 1 // panic: assignment to entry in nil map

m = make(map[string]int)
m["a"] = 1 // fine
\`\`\`

\`make\` creates the internal structure and returns a value that is ready to use. It returns the type itself, not a pointer, because the type already contains a pointer internally.

## What \`make\` cannot do

\`make(int)\` does not compile. There is nothing to prepare. An \`int\` is usable at its zero value. \`make(User)\` also fails, because a struct needs no setup at runtime.

\`new\` works on any type, but it is rarely right for slices. \`new([]int)\` returns a \`*[]int\` that points at a nil slice. You must then assign a real slice through the pointer. \`make\` does this work for you.

## When to use which one

- Need a pointer to a zero value? Use \`new(T)\` or \`&T{}\`.
- Need a slice with a length or capacity? Use \`make([]T, len, cap)\`.
- Need a map or channel you can use? Use \`make\`.
- Need a struct with fields set? Use \`&T{...}\`.

> **Gotcha:** \`var s []int\` is a nil slice. \`append\` works on it. \`make([]int, 0)\` is an empty slice that is not nil. Both work the same with \`append\` and \`len\`. Only the first one equals \`nil\`. Pick one style and use it always.

If the type is a slice, map, or channel, use \`make\`. For everything else, a literal with \`&\` is clearer than \`new\`.`,
    exercise: `Write code that creates a pointer with \`new\` and a slice with \`make\`.

1. Create \`p := new(int)\` and set the value behind it to \`10\` with \`*p = 10\`.
2. Create \`s := make([]int, 3)\`.
3. Print the pointed-to value and the slice length as \`p=10 len=3\`.

\`\`\`
Expected output:
p=10 len=3
\`\`\``,
    hints: [
      "`new(T)` returns a `*T` pointing at the zero value. `make` is only for slices, maps, and channels.",
      "`p := new(int)` then `*p = 10`. For the slice, `s := make([]int, 3)`.",
      "`fmt.Printf(\"p=%d len=%d\\n\", *p, len(s))`.",
    ],
    keyTakeaway:
      "`new(T)` returns a zeroed `*T` for any type, and `make` prepares slices, maps, and channels for use.",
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
