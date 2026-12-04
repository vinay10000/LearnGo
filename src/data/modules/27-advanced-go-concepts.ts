import type { Lesson } from "@/types/curriculum";

export const MODULE_27_LESSONS: Lesson[] = [
  {
    id: "27-01",
    moduleId: "27-advanced-go-concepts",
    title: "Reflection",
    slug: "reflection",
    explanationMarkdown: `# Reflection

Sometimes you need to inspect or populate a value whose type is not known until the program runs. That is how \`encoding/json\` decodes arbitrary structs, how \`fmt.Printf\` formats any argument, and how ORMs map database columns to struct fields. Go's \`reflect\` package gives you that runtime inspection.

| Function / Method | What it does |
| :--- | :--- |
| \`reflect.TypeOf(v)\` | Returns the \`reflect.Type\` describing \`v\`'s dynamic type |
| \`reflect.ValueOf(v)\` | Returns a \`reflect.Value\` holding a copy of \`v\` |
| \`v.Elem()\` | Dereferences a pointer or extracts an interface's value |
| \`v.CanSet()\` | Reports whether \`v\` can be mutated |
| \`v.SetInt(n)\` | Updates an addressable integer \`Value\` |

\`\`\`go
x := 10
v := reflect.ValueOf(&x).Elem()
fmt.Println(v.Type(), v.CanSet()) // int true
v.SetInt(99)
fmt.Println(x) // 99
\`\`\`

## Why reflection needs a pointer to mutate

When you pass \`x\` directly to \`reflect.ValueOf(x)\`, Go passes a copy of \`x\`. Changing that copy would leave the original variable untouched, so Go marks the resulting \`reflect.Value\` as unaddressable (\`CanSet() == false\`). Calling \`SetInt\` on an unaddressable value panics at runtime.

Passing \`&x\` gives \`reflect.ValueOf\` a pointer to the original variable. Calling \`.Elem()\` follows that pointer to the underlying \`int\`, which is addressable and safe to modify.

> **Gotcha:** \`reflect.Value.Set*\` methods panic if the value is not settable or if you call the wrong type setter (such as calling \`SetString\` on an \`int\`). Always check \`CanSet()\` and \`Kind()\` when writing generic reflection helpers.

## Inspecting struct fields and tags

Reflection shines when reading struct tags that the compiler ignores at runtime. A validator or serializer loops over \`t.NumField()\` and reads \`t.Field(i).Tag.Get("json")\`.

\`\`\`go
type User struct {
	Name string \`json:"name"\`
}

t := reflect.TypeOf(User{})
f := t.Field(0)
fmt.Println(f.Name, f.Tag.Get("json")) // Name name
\`\`\`

## Reflection trades speed and safety for flexibility

Reflection skips compile-time type checks and allocates extra metadata on the heap. In hot loops, it can be orders of magnitude slower than direct field access. Prefer concrete types, interfaces, or generics whenever you know the shape of your data at compile time, and reach for \`reflect\` only when building libraries that must handle arbitrary user types.`,
    exercise: `You are building a small config-override helper that updates an integer setting by reflection.

1. Start with \`x := 10\`.
2. Obtain an addressable \`reflect.Value\` for \`x\` using \`reflect.ValueOf(&x).Elem()\`.
3. Call \`SetInt(99)\` on that value and print \`x\`.

\`\`\`
Expected output:
99
\`\`\``,
    hints: [
      "Reflection can only modify a value if it is addressable, which requires passing a pointer.",
      "Call `reflect.ValueOf(&x).Elem()` to get the settable `reflect.Value` for `x`.",
      "Run `reflect.ValueOf(&x).Elem().SetInt(99)` and then `fmt.Println(x)`.",
    ],
    keyTakeaway:
      "Pass a pointer to `reflect.ValueOf` and call `.Elem()` before mutating a value, and reserve reflection for cases where interfaces or generics cannot work.",
    starterCode: `package main

import (
	"fmt"
	"reflect"
)

func main() {
	x := 10
	reflect.ValueOf(&x).Elem().SetInt(99)
	fmt.Println(x)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"reflect"
)

func main() {
	x := 10
	reflect.ValueOf(&x).Elem().SetInt(99)
	fmt.Println(x)
}
`,
    tests: [{ id: "t1", description: "Prints 99", type: "stdout_exact", expected: "99" }],
  },
  {
    id: "27-02",
    moduleId: "27-advanced-go-concepts",
    title: "Generics",
    slug: "generics",
    explanationMarkdown: `# Generics

Before Go 1.18, writing a helper like "return the first item of a slice" forced an awkward choice: duplicate the function for \`[]int\`, \`[]string\`, and every struct slice, or accept \`[]any\` and lose compile-time type safety. **Type parameters** solve this by letting you write one function that works across many concrete types while keeping full type checking.

\`\`\`go
func First[T any](s []T) (T, bool) {
	if len(s) == 0 {
		var zero T
		return zero, false
	}
	return s[0], true
}
\`\`\`

| Part | Meaning |
| :--- | :--- |
| \`[T any]\` | Declares type parameter \`T\` with constraint \`any\` |
| \`s []T\` | Parameter uses \`T\` as the slice element type |
| \`(T, bool)\` | Return type uses the same \`T\` |
| \`var zero T\` | Produces the zero value for whatever \`T\` is |

## How type inference keeps call sites clean

When you call \`First([]string{"go", "rust"})\`, you do not need to write \`First[string](...)\`. The compiler looks at the slice argument, sees \`[]string\`, and infers \`T = string\` automatically.

\`\`\`go
v, ok := First([]string{"go", "rust"}) // v has type string
n, ok := First([]int{10, 20})          // n has type int
\`\`\`

You only need explicit type arguments like \`First[string]\` when \`T\` does not appear in the function's parameter list.

## Returning the zero value of T

Inside a generic function with \`[T any]\`, you cannot return \`nil\` or \`0\` because \`T\` might be \`int\`, \`string\`, or a struct. Declaring \`var zero T\` always gives you the valid zero value for \`T\`: \`0\` for numbers, \`""\` for strings, \`nil\` for pointers and slices.

> **Rule of thumb:** Do not replace interfaces with generics. Use interfaces when different types share **behavior** (methods like \`io.Reader\`). Use generics when the **same algorithm or container** works on different data types without needing methods.

When you write a utility that operates on slices, maps, or channels regardless of element type, a type parameter removes duplication without sacrificing type safety.`,
    exercise: `Your team needs a safe helper to grab the first element of any slice without risking an index-out-of-range panic.

1. Define \`First[T any](s []T) (T, bool)\`.
2. If \`s\` is empty, declare \`var zero T\` and return \`zero, false\`.
3. Otherwise return \`s[0], true\`.
4. Call \`First([]string{"go", "rust"})\` in \`main\` and print both returned values.

\`\`\`
Expected output:
go true
\`\`\``,
    hints: [
      "Declare a type parameter `[T any]` on `First` so it accepts any slice type.",
      "Use `var zero T` to create the zero value of `T` when `len(s) == 0`.",
      "Call `v, ok := First([]string{\"go\", \"rust\"})` and print `fmt.Println(v, ok)`.",
    ],
    keyTakeaway:
      "Use type parameters `[T any]` when the exact same algorithm or container logic applies across many concrete types.",
    starterCode: `package main

import "fmt"

func First[T any](s []T) (T, bool) {
	if len(s) == 0 {
		var zero T
		return zero, false
	}
	return s[0], true
}

func main() {
	v, ok := First([]string{"go", "rust"})
	fmt.Println(v, ok)
}
`,
    solutionCode: `package main

import "fmt"

func First[T any](s []T) (T, bool) {
	if len(s) == 0 {
		var zero T
		return zero, false
	}
	return s[0], true
}

func main() {
	v, ok := First([]string{"go", "rust"})
	fmt.Println(v, ok)
}
`,
    tests: [{ id: "t1", description: "Prints go true", type: "stdout_exact", expected: "go true" }],
  },
  {
    id: "27-03",
    moduleId: "27-advanced-go-concepts",
    title: "Type Constraints",
    slug: "type-constraints",
    explanationMarkdown: `# Type Constraints

With \`[T any]\`, the compiler lets you copy, store, and pass \`T\`, but it rejects \`a + b\` or \`a < b\` because not every type supports addition or ordering. **Type constraints** tell the compiler which operations \`T\` must support.

| Constraint | Operations allowed | Example types |
| :--- | :--- | :--- |
| \`any\` | Assignment, passing, returning | Every type |
| \`comparable\` | \`==\` and \`!=\` | Numbers, strings, structs of comparables |
| \`cmp.Ordered\` | \`<\`, \`<=\`, \`>\`, \`>=\`, \`==\`, \`!=\` | Integers, floats, strings |
| Custom union | Whatever all union members share | \`~int \\| ~float64\` supports \`+\`, \`-\`, \`*\`, \`/\` |

\`\`\`go
type Number interface {
	~int | ~float64
}

func Sum[T Number](s []T) T {
	var total T
	for _, v := range s {
		total += v
	}
	return total
}
\`\`\`

## What the tilde (~) does in a union

Without \`~\`, \`int | float64\` matches only the exact built-in types \`int\` and \`float64\`. If someone defines \`type Cents int\`, passing \`[]Cents\` would fail to compile.

Adding \`~\` (\`~int | ~float64\`) means "any type whose **underlying type** is \`int\` or \`float64\`." That lets \`Sum\` work on both \`[]int\` and \`[]Cents\` while still rejecting \`[]string\`.

> **Gotcha:** You cannot use a union constraint like \`Number\` as a regular variable type (for example, \`var n Number\`). Constraints that list concrete types or \`~\` terms are valid only inside \`[...]\` type parameter lists.

## Built-in constraints save you from writing your own

Before writing a custom constraint, check the standard library: \`comparable\` is built in for map keys and equality checks, and the \`cmp\` package provides \`cmp.Ordered\` for sorting and min/max comparisons. Write a custom constraint interface only when you need a specific subset of types or methods.`,
    exercise: `You are writing a metrics helper that totals numeric slices regardless of whether they hold \`int\`, \`float64\`, or custom defined numeric types.

1. Define \`type Number interface { ~int | ~float64 }\`.
2. Write \`Sum[T Number](s []T) T\` that accumulates all elements into \`total\`.
3. Call \`Sum([]int{1, 2, 3})\` in \`main\` and print the result.

\`\`\`
Expected output:
6
\`\`\``,
    hints: [
      "A constraint interface can list allowed types separated by `|`.",
      "Prefix each type with `~` (`~int | ~float64`) so defined types with that underlying type also match.",
      "Loop over `s` with `total += v` and print `Sum([]int{1, 2, 3})`.",
    ],
    keyTakeaway:
      "Use `~T` in constraint interfaces to match both `T` and any defined type whose underlying type is `T`.",
    starterCode: `package main

import "fmt"

type Number interface {
	~int | ~float64
}

func Sum[T Number](s []T) T {
	var total T
	for _, v := range s {
		total += v
	}
	return total
}

func main() {
	fmt.Println(Sum([]int{1, 2, 3}))
}
`,
    solutionCode: `package main

import "fmt"

type Number interface {
	~int | ~float64
}

func Sum[T Number](s []T) T {
	var total T
	for _, v := range s {
		total += v
	}
	return total
}

func main() {
	fmt.Println(Sum([]int{1, 2, 3}))
}
`,
    tests: [{ id: "t1", description: "Prints 6", type: "stdout_exact", expected: "6" }],
  },
  {
    id: "27-04",
    moduleId: "27-advanced-go-concepts",
    title: "Generic Functions",
    slug: "generic-functions",
    explanationMarkdown: `# Generic Functions

Many data-processing tasks transform a slice of one type into a slice of another: extracting IDs from user structs, formatting numbers into strings, or scaling values. Writing a separate loop for every pair of input and output types adds clutter. A generic function with multiple type parameters handles any transformation in one place.

\`\`\`go
func Map[T, U any](s []T, fn func(T) U) []U {
	out := make([]U, len(s))
	for i, v := range s {
		out[i] = fn(v)
	}
	return out
}
\`\`\`

| Component | Role |
| :--- | :--- |
| \`[T, U any]\` | Input element type \`T\` and output element type \`U\` |
| \`s []T\` | Input slice |
| \`fn func(T) U\` | Transformation function applied to each element |
| \`[]U\` | Newly allocated output slice of length \`len(s)\` |

## Why pre-allocating out matters

Because you already know the output slice has the exact same length as \`s\`, calling \`make([]U, len(s))\` allocates the backing array once. Assigning \`out[i] = fn(v)\` avoids repeated \`append\` reallocations as the slice grows.

## Type inference works across multiple parameters

At the call site, Go infers both \`T\` and \`U\` from the arguments you pass:

\`\`\`go
nums := Map([]int{1, 2, 3}, func(n int) int { return n * 10 })
strs := Map([]int{1, 2}, strconv.Itoa) // T=int, U=string
\`\`\`

> **Rule of thumb:** Keep generic function signatures simple. If a helper needs three or four type parameters and complex nested closures, a plain \`for\` loop at the call site is often clearer and easier to debug.

Write generic functions for small, self-contained transformations where the type parameters make call sites shorter and safer.`,
    exercise: `You want a reusable \`Map\` helper that transforms any slice \`[]T\` into \`[]U\` using a callback.

1. Define \`Map[T, U any](s []T, fn func(T) U) []U\`.
2. Pre-allocate \`out := make([]U, len(s))\` and fill each index with \`fn(v)\`.
3. In \`main\`, map \`[]int{1, 2, 3}\` by multiplying each element by \`10\` and print the resulting slice.

\`\`\`
Expected output:
[10 20 30]
\`\`\``,
    hints: [
      "Declare two type parameters `[T, U any]` so input and output types can differ.",
      "Pre-allocate the result with `out := make([]U, len(s))` and assign `out[i] = fn(v)`.",
      "Call `Map([]int{1, 2, 3}, func(n int) int { return n * 10 })` inside `fmt.Println`.",
    ],
    keyTakeaway:
      "Go infers multiple type parameters automatically from function arguments, letting generic helpers stay concise at call sites.",
    starterCode: `package main

import "fmt"

func Map[T, U any](s []T, fn func(T) U) []U {
	out := make([]U, len(s))
	for i, v := range s {
		out[i] = fn(v)
	}
	return out
}

func main() {
	fmt.Println(Map([]int{1, 2, 3}, func(n int) int { return n * 10 }))
}
`,
    solutionCode: `package main

import "fmt"

func Map[T, U any](s []T, fn func(T) U) []U {
	out := make([]U, len(s))
	for i, v := range s {
		out[i] = fn(v)
	}
	return out
}

func main() {
	fmt.Println(Map([]int{1, 2, 3}, func(n int) int { return n * 10 }))
}
`,
    tests: [{ id: "t1", description: "Prints [10 20 30]", type: "stdout_exact", expected: "[10 20 30]" }],
  },
  {
    id: "27-05",
    moduleId: "27-advanced-go-concepts",
    title: "Generic Data Structures",
    slug: "generic-data-structures",
    explanationMarkdown: `# Generic Data Structures

Containers like stacks, queues, caches, and trees care about structure, not what they store. Before generics, a reusable \`Stack\` in Go had to store \`any\`, forcing every caller to write type assertions like \`val.(string)\` that could panic at runtime. Generic structs give you one container implementation with compile-time type checking.

\`\`\`go
type Stack[T any] struct {
	items []T
}

func (s *Stack[T]) Push(v T) {
	s.items = append(s.items, v)
}

func (s *Stack[T]) Pop() T {
	v := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return v
}
\`\`\`

| Syntax | Purpose |
| :--- | :--- |
| \`type Stack[T any] struct\` | Declares type parameter \`T\` on the struct |
| \`func (s *Stack[T])\` | Receiver repeats \`[T]\` without the constraint |
| \`var st Stack[string]\` | Instantiates the container for \`string\` |

## Why methods cannot add new type parameters

Notice that \`Push\` and \`Pop\` use \`T\` from \`*Stack[T]\`. In Go, a method on a struct cannot declare its own separate type parameters (you cannot write \`func (s *Stack[T]) Convert[U any]()\`). If an operation needs a second type parameter, make it a package-level generic function instead.

> **Gotcha:** Unlike generic functions, generic types cannot infer their type argument from a zero-value declaration. You must write \`var st Stack[string]\` explicitly so the compiler knows what \`T\` is.

## Zero-value readiness matters

Because \`items\` is a slice, the zero value of \`Stack[T]\` is immediately ready to use: \`var st Stack[string]\` works without a constructor. Keeping generic containers usable at their zero value makes them fit naturally into Go code.`,
    exercise: `You need a type-safe LIFO stack for tracking undoable string actions without runtime type assertions.

1. Define \`type Stack[T any] struct{ items []T }\`.
2. Add pointer-receiver methods \`Push(v T)\` and \`Pop() T\`.
3. In \`main\`, declare \`var st Stack[string]\`, push \`"go"\`, pop it, and print the popped value.

\`\`\`
Expected output:
go
\`\`\``,
    hints: [
      "Declare the type parameter on the struct (`Stack[T any]`) and repeat `[T]` on each method receiver.",
      "`Push` appends `v` to `s.items`; `Pop` reads `s.items[len(s.items)-1]` and shrinks the slice by 1.",
      "Instantiate `var st Stack[string]`, call `st.Push(\"go\")`, and print `st.Pop()`.",
    ],
    keyTakeaway:
      "Generic structs enforce element types at compile time and repeat `[T]` on their method receivers without re-declaring the constraint.",
    starterCode: `package main

import "fmt"

type Stack[T any] struct{ items []T }

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }
func (s *Stack[T]) Pop() T {
	v := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return v
}

func main() {
	var st Stack[string]
	st.Push("go")
	fmt.Println(st.Pop())
}
`,
    solutionCode: `package main

import "fmt"

type Stack[T any] struct{ items []T }

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }
func (s *Stack[T]) Pop() T {
	v := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return v
}

func main() {
	var st Stack[string]
	st.Push("go")
	fmt.Println(st.Pop())
}
`,
    tests: [{ id: "t1", description: "Prints go", type: "stdout_exact", expected: "go" }],
  },
  {
    id: "27-06",
    moduleId: "27-advanced-go-concepts",
    title: "Custom Types",
    slug: "custom-types",
    explanationMarkdown: `# Custom Types

Suppose a function takes \`(userID int64, orderID int64)\`. Nothing stops a caller from swapping those two arguments by mistake, and the compiler will not catch it. Defining a **custom type** (also called a defined type) turns domain concepts into distinct types that the compiler checks for you.

\`\`\`go
type UserID int64

func (id UserID) String() string {
	return fmt.Sprintf("usr_%d", id)
}
\`\`\`

| Feature | \`int64\` | \`type UserID int64\` |
| :--- | :--- | :--- |
| Distinct type | No | Yes (cannot mix with \`int64\` without conversion) |
| Can attach methods | No | Yes (like \`String()\` or \`Validate()\`) |
| Memory layout | 8 bytes | Same 8 bytes (zero runtime overhead) |

## Defined types block accidental mix-ups

Even though \`UserID\` has \`int64\` as its underlying type, Go treats \`UserID\` and \`int64\` as completely separate types. Passing an \`int64\` variable where a \`UserID\` is expected fails to compile unless you convert it explicitly with \`UserID(n)\`.

\`\`\`go
var raw int64 = 42
id := UserID(raw) // explicit conversion required
fmt.Println(id)   // calls id.String() -> usr_42
\`\`\`

> **Why it matters:** Implementing \`fmt.Stringer\` (\`String() string\`) on a custom ID type formats logs and error messages consistently across your entire codebase without extra helper calls.

## Zero runtime cost, clear domain boundaries

Defined types add no memory overhead and no wrapper struct indirection. Use them whenever two values share a primitive representation (like \`int64\` IDs, \`string\` tokens, or \`float64\` currencies) but must never be confused with each other.`,
    exercise: `You want user IDs to be type-safe and always format with a \`usr_\` prefix in logs.

1. Define \`type UserID int64\`.
2. Implement \`func (id UserID) String() string\` returning \`fmt.Sprintf("usr_%d", id)\`.
3. In \`main\`, convert \`42\` to \`UserID\` and pass it to \`fmt.Println\`.

\`\`\`
Expected output:
usr_42
\`\`\``,
    hints: [
      "A defined type uses `type NewName UnderlyingType` without an `=` sign.",
      "Implement `String() string` on `UserID` so `fmt.Println` formats it automatically.",
      "Use `fmt.Sprintf(\"usr_%d\", id)` inside `String()` and print `UserID(42)`.",
    ],
    keyTakeaway:
      "Defined types (`type UserID int64`) prevent mixing up domain values at compile time and let you attach methods with zero runtime overhead.",
    starterCode: `package main

import "fmt"

type UserID int64

func (id UserID) String() string { return fmt.Sprintf("usr_%d", id) }

func main() {
	fmt.Println(UserID(42))
}
`,
    solutionCode: `package main

import "fmt"

type UserID int64

func (id UserID) String() string { return fmt.Sprintf("usr_%d", id) }

func main() {
	fmt.Println(UserID(42))
}
`,
    tests: [{ id: "t1", description: "Prints usr_42", type: "stdout_exact", expected: "usr_42" }],
  },
  {
    id: "27-07",
    moduleId: "27-advanced-go-concepts",
    title: "Type aliases",
    slug: "type-aliases",
    explanationMarkdown: `# Type Aliases

Renaming a type while keeping backwards compatibility is a common refactoring problem. If you use \`type Celsius float64\`, you get a new, distinct type. But sometimes you just want a shorter name that is 100% interchangeable with the original — no conversions, no new method sets, no surprises. That is what a type alias gives you.

| Declaration | What it creates |
| :--- | :--- |
| \`type Celsius float64\` | A new distinct type; assignment from \`float64\` requires explicit conversion |
| \`type Text = string\` | An alias: \`Text\` and \`string\` are literally the same type |
| \`type any = interface{}\` | Built-in alias used by the Go standard library itself |
| \`type byte = uint8\` | Another built-in alias you already use every day |

\`\`\`go
type Text = string

var t Text = "hello"       // no conversion needed
var s string = t           // also fine — same type
fmt.Sprintf("%T", t)       // prints: string
\`\`\`

## Why aliases exist

Go 1.9 added aliases specifically to support large-scale codebase migrations. Imagine moving a type from \`pkg/model\` to \`pkg/core\`. If you delete the original, every caller breaks. If you add an alias in the old package that points to the new location, callers keep compiling while you migrate them one at a time.

\`\`\`go
// In pkg/model (old location):
type User = core.User  // alias: same type, no conversions needed
\`\`\`

## The practical difference from a defined type

A defined type (\`type Celsius float64\`) blocks accidental mixing. You cannot pass a \`float64\` where \`Celsius\` is required. That is a feature when two values share a representation but mean different things.

An alias (\`type Text = string\`) adds zero friction. The name and the target are identical to the compiler. \`fmt.Sprintf("%T", Text("hi"))\` prints \`string\`, not \`Text\`.

> **Rule of thumb:** Use an alias (\`=\`) only when you want zero friction — typically for gradual refactoring or to re-export a type under a shorter name. Use a defined type (no \`=\`) when you want the compiler to enforce that two concepts stay separate.

Pick the wrong one and you either frustrate callers with unnecessary conversions (alias where you wanted a defined type) or silently allow unsafe mixing (defined type where you wanted an alias).`,
    exercise: `Create a type alias \`type Text = string\` and verify \`fmt.Sprintf("%T", Text("hi"))\` is \`string\`.`,
    hints: ["Include `=` in `type Text = string`."],
    keyTakeaway: "Use `type A = B` (alias) for zero-friction refactoring; use `type A B` (defined type) for type safety.",
    starterCode: `package main

import "fmt"

type Text = string

func main() {
	var t Text = "hi"
	fmt.Printf("%T %s\\n", t, t)
}
`,
    solutionCode: `package main

import "fmt"

type Text = string

func main() {
	var t Text = "hi"
	fmt.Printf("%T %s\\n", t, t)
}
`,
    tests: [{ id: "t1", description: "Prints string hi", type: "stdout_exact", expected: "string hi" }],
  },
  {
    id: "27-08",
    moduleId: "27-advanced-go-concepts",
    title: "Custom iterators",
    slug: "custom-iterators",
    explanationMarkdown: `# Custom Iterators

Go 1.23 changed what \`for ... range\` can loop over. Before 1.23, range worked on slices, arrays, maps, channels, strings, and integers — built-in types only. Now it also works on any function that matches a specific signature. This is called **range-over-func**, and it means you can expose lazy sequences, database cursors, or tree traversals without wrapping them in a slice first.

| Signature | Range form | Use case |
| :--- | :--- | :--- |
| \`func(yield func() bool)\` | \`for range f()\` | Repeat N times |
| \`func(yield func(V) bool)\` | \`for v := range f()\` | Single value per step |
| \`func(yield func(K, V) bool)\` | \`for k, v := range f()\` | Key-value pair per step |

\`\`\`go
func countdown(n int) func(func(int) bool) {
    return func(yield func(int) bool) {
        for i := n; i >= 1; i-- {
            if !yield(i) {
                return  // caller broke out of the loop
            }
        }
    }
}

for v := range countdown(3) {
    fmt.Println(v) // 3, 2, 1
}
\`\`\`

## How yield and break work together

The \`yield\` function is the bridge between your iterator and the caller's loop body. Each call to \`yield(v)\` runs one iteration of the caller's loop. If the caller executes \`break\`, the runtime causes \`yield\` to return \`false\`. Your iterator must check that return value and stop producing values — if it keeps calling \`yield\` after it returned \`false\`, the runtime panics.

> **Gotcha:** Always check \`if !yield(v) { return }\` after every \`yield\` call. Forgetting this causes a panic if the caller ever breaks out of the loop early.

## Why not just return a slice

Returning a slice forces all values into memory before the loop starts. A range-over-func iterator is lazy: it produces one value per \`yield\` call, allocates nothing up front, and stops immediately when the caller breaks. For a countdown or a generated sequence, this is both simpler and more efficient than building a slice just to iterate it once.

The pattern also composes well. You can write a generic \`Filter\` or \`Take\` function that wraps any \`func(func(V) bool)\` iterator, without touching the original source.`,
    exercise: `Write a range-over-func iterator \`countdown(n int)\` yielding \`3 2 1\` and iterate it with \`for v := range\`.`,
    hints: ["Return `func(yield func(int) bool)`.", "Stop if `!yield(i)`."],
    keyTakeaway: "Push iterators (`func(yield func(T) bool)`) integrate cleanly with `for ... range` and support early `break`.",
    starterCode: `package main

import "fmt"

func countdown(n int) func(func(int) bool) {
	return func(yield func(int) bool) {
		for i := n; i >= 1; i-- {
			if !yield(i) {
				return
			}
		}
	}
}

func main() {
	for v := range countdown(3) {
		fmt.Print(v, " ")
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import "fmt"

func countdown(n int) func(func(int) bool) {
	return func(yield func(int) bool) {
		for i := n; i >= 1; i-- {
			if !yield(i) {
				return
			}
		}
	}
}

func main() {
	for v := range countdown(3) {
		fmt.Print(v, " ")
	}
	fmt.Println()
}
`,
    tests: [{ id: "t1", description: "Prints 3 2 1", type: "stdout_contains", expected: "3 2 1" }],
  },
  {
    id: "27-09",
    moduleId: "27-advanced-go-concepts",
    title: "Iterators (iter package)",
    slug: "iter-package",
    explanationMarkdown: `# Iterators (iter package)

Go 1.23 ships the \`iter\` package alongside the range-over-func feature. The package formalizes two iterator types that the standard library and third-party packages can share without defining their own function signatures.

| Type | Signature | Use case |
| :--- | :--- | :--- |
| \`iter.Seq[V]\` | \`func(yield func(V) bool)\` | Single value per step |
| \`iter.Seq2[K, V]\` | \`func(yield func(K, V) bool)\` | Key-value pair per step |

The \`slices\` and \`maps\` packages return these types from helpers like \`slices.Values\`, \`slices.Backward\`, and \`maps.All\`, so you can pass iterators between packages without defining a custom function type.

\`\`\`go
import (
    "fmt"
    "iter"
)

func evens() iter.Seq[int] {
    return func(yield func(int) bool) {
        for _, v := range []int{2, 4, 6} {
            if !yield(v) {
                return
            }
        }
    }
}

for v := range evens() {
    fmt.Println(v) // 2, 4, 6
}
\`\`\`

## iter.Pull converts push to pull

Push iterators call \`yield\` to deliver values. That works well with \`for ... range\`. But sometimes you need to advance the iterator manually — for example, when zipping two iterators together step by step.

\`iter.Pull\` wraps a push iterator and returns a \`next\` function and a \`stop\` function. Each call to \`next()\` returns the next value and a boolean indicating whether a value was produced. Call \`stop()\` when you are done to release resources.

\`\`\`go
next, stop := iter.Pull(evens())
defer stop()
v1, _ := next() // 2
v2, _ := next() // 4
fmt.Println(v1, v2)
\`\`\`

> **Why it matters:** Naming your iterator return type as \`iter.Seq[V]\` instead of a bare function type makes your package interoperable with the growing ecosystem of iterator adapters in the standard library and community packages.

## slices and maps return iter.Seq out of the box

You rarely need to write an \`iter.Seq\` from scratch for standard collections. \`slices.Values(s)\` already wraps a slice, \`maps.Keys(m)\` wraps a map's keys. Write a custom \`iter.Seq\` when your data comes from a source the standard library does not cover: a database cursor, a tree walk, or a generated sequence.`,
    exercise: `Use \`iter.Seq[int]\` (or \`slices.Values\`) to iterate \`[]int{10, 20}\` and print \`10 20\`.`,
    hints: ["Import `\"iter\"`.", "Return `iter.Seq[int]`."],
    keyTakeaway: "`iter.Seq[V]` and `iter.Seq2[K, V]` standardize custom collection iteration across the Go ecosystem.",
    starterCode: `package main

import (
	"fmt"
	"iter"
)

func evens() iter.Seq[int] {
	return func(yield func(int) bool) {
		for _, v := range []int{2, 4} {
			if !yield(v) {
				return
			}
		}
	}
}

func main() {
	for v := range evens() {
		fmt.Print(v, " ")
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import (
	"fmt"
	"iter"
)

func evens() iter.Seq[int] {
	return func(yield func(int) bool) {
		for _, v := range []int{2, 4} {
			if !yield(v) {
				return
			}
		}
	}
}

func main() {
	for v := range evens() {
		fmt.Print(v, " ")
	}
	fmt.Println()
}
`,
    tests: [{ id: "t1", description: "Prints 2 4", type: "stdout_contains", expected: "2 4" }],
  },
  {
    id: "27-10",
    moduleId: "27-advanced-go-concepts",
    title: "Build tags",
    slug: "build-tags",
    explanationMarkdown: `# Build Tags

A codebase often needs platform-specific code, integration-only helpers, or feature flags that should not reach production binaries. Including all of it unconditionally bloats the binary and can introduce platform-incompatible imports. Build tags solve this by telling \`go build\` which files to include.

A build tag is a comment at the very top of a file, before the \`package\` declaration, with one blank line separating them:

\`\`\`go
//go:build linux && amd64

package main
\`\`\`

| Expression | Meaning |
| :--- | :--- |
| \`linux\` | Include only on Linux |
| \`!linux\` | Include on every OS except Linux |
| \`linux && amd64\` | Linux AND 64-bit x86 |
| \`linux \\|\\| darwin\` | Linux OR macOS |
| \`integration\` | Include only when \`-tags integration\` is passed |

## Running with custom tags

Custom tags like \`integration\` are not set automatically. You pass them on the command line:

\`\`\`
go test -tags integration ./...
go build -tags integration ./cmd/server
\`\`\`

Without \`-tags integration\`, any file beginning with \`//go:build integration\` is completely invisible to the compiler. The file and all its imports are skipped.

> **Gotcha:** The blank line between \`//go:build\` and \`package\` is required. Without it, Go does not recognize the directive. Also, the comment must start at column 1 — no leading spaces.

## The old format and gofmt

Before Go 1.17, build constraints used a different format: \`// +build linux\`. Both formats still work, but \`gofmt\` now generates only the new \`//go:build\` form and keeps both in sync when both are present. If you are reading older code, you will see both. When writing new code, use only \`//go:build\`.

Build tags also work in test files. Putting \`//go:build integration\` on a \`_test.go\` file keeps slow or destructive tests out of \`go test ./...\` and runs them only when you explicitly opt in.`,
    exercise: `Print a valid Go build constraint directive \`//go:build integration\`.`,
    hints: ["Print `//go:build integration`."],
    keyTakeaway: "Use `//go:build` constraints (replacing legacy `// +build`) for OS-specific code or integration test suites.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:build integration")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:build integration")
}
`,
    tests: [{ id: "t1", description: "Prints //go:build integration", type: "stdout_exact", expected: "//go:build integration" }],
  },
  {
    id: "27-11",
    moduleId: "27-advanced-go-concepts",
    title: "Compiler directives",
    slug: "compiler-directives",
    explanationMarkdown: `# Compiler Directives

Go source files can carry special instructions for the compiler, the linker, and the build toolchain. These instructions look like comments, but they are not documentation — they are machine-readable directives that change how the compiler treats the code beneath them.

All directives use the \`//go:\` prefix with no space after the double slash. A space would make it a regular comment that the compiler ignores.

| Directive | Effect |
| :--- | :--- |
| \`//go:generate cmd\` | Registers a command for \`go generate ./...\` to run |
| \`//go:embed pattern\` | Embeds matching files into a \`[]byte\`, \`string\`, or \`embed.FS\` variable |
| \`//go:noinline\` | Prevents the compiler from inlining the following function |
| \`//go:nosplit\` | Skips the goroutine stack-growth check (unsafe; for runtime internals) |
| \`//go:linkname\` | Binds a Go name to a symbol in another package or in the runtime |

## //go:embed bundles files at compile time

The most widely used directive outside the runtime is \`//go:embed\`. Place it immediately above a variable declaration, and the compiler reads the matching files at build time and bakes them into the binary.

\`\`\`go
import _ "embed"

//go:embed templates/index.html
var indexHTML string

//go:embed static
var staticFiles embed.FS
\`\`\`

The blank identifier import (\`_ "embed"\`) activates the embed machinery even when you use \`string\` or \`[]byte\` rather than \`embed.FS\`. Forgetting it produces a compile error.

## //go:noinline controls optimization

The compiler inlines small functions to avoid call overhead. Sometimes you do not want inlining: benchmarks where you are measuring the function call itself, or profiling where you need the function to appear as its own frame. Adding \`//go:noinline\` immediately before the function stops the compiler from folding it into its callers.

> **Gotcha:** Directives must appear on the line immediately before the declaration they target, with no blank line between them. A blank line breaks the association and the directive is ignored silently.

Directives like \`//go:linkname\` are powerful but fragile — they reach into unexported runtime internals that can change between Go versions. Use them only in low-level libraries when there is no supported alternative.`,
    exercise: `Print the \`//go:embed\` directive syntax used to embed static assets into a Go binary.`,
    hints: ["Print `//go:embed templates/*.html`."],
    keyTakeaway: "`//go:embed` bundles static assets, SQL migrations, and templates directly into your compiled binary.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:embed templates/*.html")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:embed templates/*.html")
}
`,
    tests: [{ id: "t1", description: "Prints //go:embed directive", type: "stdout_contains", expected: "//go:embed" }],
  },
  {
    id: "27-12",
    moduleId: "27-advanced-go-concepts",
    title: "Code generation",
    slug: "code-generation",
    explanationMarkdown: `# Code Generation

Go deliberately omits macros and runtime metaprogramming. When you need to generate repetitive code — enum string methods, mock implementations, SQL query wrappers, or protobuf types — Go's answer is to generate real Go source files that the compiler then checks like any other code.

The entry point is \`go generate\`. It scans Go source files for lines starting with \`//go:generate\` and runs the command on each one:

\`\`\`
go generate ./...
\`\`\`

| Tool | What it generates | Directive example |
| :--- | :--- | :--- |
| \`stringer\` | \`String()\` method for \`iota\` enums | \`//go:generate stringer -type=Status\` |
| \`mockgen\` | Interface mocks for testing | \`//go:generate mockgen -source=iface.go\` |
| \`sqlc\` | Type-safe SQL query functions | runs from \`sqlc.yaml\`, not a directive |
| \`protoc\` | Go types from \`.proto\` schemas | \`//go:generate protoc ...\` |

## stringer in practice

The most common use is \`stringer\`. Without it, printing an \`iota\` constant gives you a raw integer, which makes logs and errors unreadable. \`stringer\` reads the type declaration and writes a \`Status.String() string\` method that maps each constant to its name.

\`\`\`go
//go:generate stringer -type=Status
type Status int

const (
    Pending Status = iota
    Active
    Closed
)
\`\`\`

After running \`go generate\`, a new file \`status_string.go\` appears. \`fmt.Println(Active)\` now prints \`Active\` instead of \`1\`.

> **Why it matters:** Generated code is plain Go. It gets type-checked, linted, and tested alongside your handwritten code. There is no special build step and no runtime cost. That is the tradeoff Go makes: a bit more ceremony upfront, zero magic at runtime.

## Commit generated files

Generated files should be committed to version control. This keeps the build reproducible without requiring every developer and CI runner to have the exact same generator tools installed. Regenerate when the source type changes, then commit the new output.`,
    exercise: `Print the \`//go:generate stringer -type=Status\` directive.`,
    hints: ["Print `//go:generate stringer -type=Status`."],
    keyTakeaway: "Go favors compile-time code generation (`go generate`) over runtime magic or preprocessor macros.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:generate stringer -type=Status")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("//go:generate stringer -type=Status")
}
`,
    tests: [{ id: "t1", description: "Prints //go:generate", type: "stdout_contains", expected: "//go:generate" }],
  },
  {
    id: "27-13",
    moduleId: "27-advanced-go-concepts",
    title: "Assembly basics",
    slug: "assembly-basics",
    explanationMarkdown: `# Assembly Basics

The Go compiler produces machine code without exposing assembly to most Go programmers. But there are situations where the compiler needs help: a cryptographic algorithm that requires specific CPU instructions, a hashing function that uses SIMD, or a hot path where the compiler's output is suboptimal. For those cases, Go supports hand-written assembly files alongside regular Go source.

Go assembly uses Plan 9 syntax, which differs from both Intel and AT&T syntax. Assembly files are named with OS and architecture suffixes so they only compile on the right platform:

| File name | Platform |
| :--- | :--- |
| \`add_amd64.s\` | 64-bit x86 (amd64) |
| \`add_arm64.s\` | 64-bit ARM (Apple Silicon, AWS Graviton) |
| \`add_386.s\` | 32-bit x86 |

You declare the Go signature in a \`.go\` file with no body, and the implementation in the \`.s\` file. The linker connects them.

## Inspecting compiler output without writing assembly

You almost never need to write assembly. What you do need is to verify that the compiler optimized your Go code the way you expected: inlined a function, eliminated a bounds check, or avoided a heap allocation.

\`\`\`
go tool compile -S main.go 2>&1 | grep -A5 'TEXT main'
\`\`\`

The \`-S\` flag prints the generated assembly for every function. You can also use \`go build -gcflags='-m=2'\` to see which functions were inlined and why some were not.

> **Why it matters:** Reading compiler output tells you whether a \`//go:noinline\` directive is working, whether a bounds check survived, and whether an interface call escaped to the heap. You do not need to write assembly to benefit from understanding it.

## When assembly is actually needed

The Go standard library uses assembly in \`crypto/sha256\`, \`crypto/aes\`, \`math/big\`, and \`internal/cpu\`. These files use AES-NI, SHA extensions, and AVX2 instructions that the Go compiler does not emit. If you are writing a library in one of those domains, check whether the standard library already has what you need before writing your own. For application code, \`go tool compile -S\` and \`-gcflags='-m'\` are almost always enough.`,
    exercise: `Print the command to inspect Go compiler assembly output (\`go tool compile -S main.go\`).`,
    hints: ["Print `go tool compile -S main.go`."],
    keyTakeaway: "Use `go tool compile -S` or Compiler Explorer to verify bounds-check elimination and inlining.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("go tool compile -S main.go")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("go tool compile -S main.go")
}
`,
    tests: [{ id: "t1", description: "Prints go tool compile -S", type: "stdout_contains", expected: "compile -S" }],
  },
  {
    id: "27-14",
    moduleId: "27-advanced-go-concepts",
    title: "CGO",
    slug: "cgo",
    explanationMarkdown: `# CGO

Go compiles to a single static binary with no external dependencies. That property disappears the moment you add \`import "C"\`. CGO is the bridge between Go and C, and it comes with real costs that you should weigh before using it.

\`\`\`go
/*
#include <stdlib.h>
*/
import "C"
import "unsafe"

func cMalloc(n int) unsafe.Pointer {
    return unsafe.Pointer(C.malloc(C.size_t(n)))
}
\`\`\`

The block comment immediately before \`import "C"\` is a preamble: it is passed verbatim to the C compiler. Functions, types, and constants declared there become available as \`C.malloc\`, \`C.int\`, etc.

| Property | Pure Go | With CGO |
| :--- | :--- | :--- |
| Cross-compilation | \`GOOS=linux GOARCH=arm64 go build\` | Requires a cross C toolchain |
| Static binary | Yes | Depends on C library linkage |
| Build time | Fast | Slower (C compiler invoked) |
| Goroutine stack switching | Zero cost | Overhead per C call |
| \`-race\` detector | Full support | Limited across C boundary |

## The goroutine-to-OS-thread switch

Every CGO call switches the calling goroutine from the Go stack to the OS thread's C stack. That switch costs hundreds of nanoseconds. In a tight loop calling a C function, this overhead dominates. If you need to call C code at high frequency, batch the work into fewer, larger calls.

> **Gotcha:** CGO disables cross-compilation unless you install a matching C cross-compiler. \`CGO_ENABLED=0 go build\` disables CGO entirely and restores full static-binary, cross-compile capability. Many Dockerfiles set this explicitly to guarantee a clean static binary.

## When CGO is worth it

CGO makes sense when wrapping a large, proven C library that has no Go equivalent: SQLite, libgit2, OpenSSL on platforms without Go TLS support, or GPU libraries. For anything smaller, search for a pure Go implementation first. Pure Go preserves cross-compilation, faster builds, and the full safety guarantees of the Go runtime.`,
    exercise: `Check whether \`CGO_ENABLED\` is disabled or enabled via \`runtime.Version()\` and print \`prefer_pure_go=true\`.`,
    hints: ["Print `prefer_pure_go=true`."],
    keyTakeaway: "\"Cgo is not Go\"—prefer pure Go implementations whenever possible to preserve fast static builds and goroutine scalability.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("prefer_pure_go=true")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("prefer_pure_go=true")
}
`,
    tests: [{ id: "t1", description: "Prints prefer_pure_go=true", type: "stdout_exact", expected: "prefer_pure_go=true" }],
  },
  {
    id: "27-15",
    moduleId: "27-advanced-go-concepts",
    title: "Unsafe package",
    slug: "unsafe-package",
    explanationMarkdown: `# Unsafe Package

Go's type system prevents you from treating a \`*int\` as a \`*string\`, reading past the end of an array, or mixing pointer arithmetic with garbage-collected memory. The \`unsafe\` package is an escape hatch that lets you do all of those things. The name is not a warning label — it is an accurate description.

\`\`\`go
import "unsafe"

var x int64 = 42
size  := unsafe.Sizeof(x)    // 8 — size in bytes, not bits
align := unsafe.Alignof(x)   // 8 — required alignment in bytes
\`\`\`

| Function \\| Type | Purpose |
| :--- | :--- |
| \`unsafe.Sizeof(x)\` | Returns the size of \`x\`'s type in bytes |
| \`unsafe.Alignof(x)\` | Returns the alignment requirement in bytes |
| \`unsafe.Offsetof(s.f)\` | Returns the byte offset of field \`f\` in struct \`s\` |
| \`unsafe.Pointer\` | A pointer type that can be converted to/from any other pointer type |
| \`unsafe.String(ptr, n)\` | Constructs a string from a pointer and length without copying |
| \`unsafe.Slice(ptr, n)\` | Constructs a slice header from a pointer and length without copying |

## Why unsafe breaks Go's guarantees

The Go specification explicitly states that code using \`unsafe\` may not be portable and may not remain valid across Go releases. The garbage collector tracks pointers by their type. If you use \`unsafe.Pointer\` to cast a \`*int\` to \`uintptr\`, do arithmetic, and convert back, the GC may have moved the original object in the meantime, leaving you with a dangling pointer.

> **Gotcha:** Converting \`unsafe.Pointer\` to \`uintptr\` and back is only safe in a single expression, never across two separate statements. The GC can run between statements and move the object the \`uintptr\` refers to.

## The safe uses of unsafe

The standard library uses \`unsafe\` in a few controlled, well-understood ways:

- \`unsafe.String\` and \`unsafe.Slice\` convert between \`[]byte\` and \`string\` without copying. This is a common hot-path optimization in serializers.
- \`unsafe.Sizeof\` and \`unsafe.Offsetof\` inspect struct layout for binary protocol implementations.
- \`reflect\` and \`sync/atomic\` use \`unsafe.Pointer\` internally, but wrap it safely.

If your benchmarks prove that a critical path is bottlenecked by copies or type conversions, \`unsafe.String\` or \`unsafe.Slice\` may help. For everything else, write plain Go.`,
    exercise: `Inspect \`unsafe.Sizeof(int64(0))\` and \`unsafe.Alignof(int64(0))\` and print \`size=8 align=8\`.`,
    hints: ["Import `\"unsafe\"`.", "Print `unsafe.Sizeof` and `unsafe.Alignof`."],
    keyTakeaway: "`unsafe` forfeits Go's memory-safety and Go 1 compatibility guarantees—use `unsafe.String` / `unsafe.Slice` carefully.",
    starterCode: `package main

import (
	"fmt"
	"unsafe"
)

func main() {
	var x int64
	fmt.Printf("size=%d align=%d\\n", unsafe.Sizeof(x), unsafe.Alignof(x))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"unsafe"
)

func main() {
	var x int64
	fmt.Printf("size=%d align=%d\\n", unsafe.Sizeof(x), unsafe.Alignof(x))
}
`,
    tests: [{ id: "t1", description: "Prints size=8 align=8", type: "stdout_exact", expected: "size=8 align=8" }],
  },
  {
    id: "27-16",
    moduleId: "27-advanced-go-concepts",
    title: "Runtime package",
    slug: "runtime-package",
    explanationMarkdown: `# Runtime Package

Go programs run on top of a runtime that handles goroutine scheduling, memory allocation, garbage collection, and stack management. The \`runtime\` package exposes a small, carefully chosen API for inspecting and influencing that runtime from your own code.

| Function | What it returns or does |
| :--- | :--- |
| \`runtime.NumGoroutine()\` | Current number of live goroutines |
| \`runtime.GOMAXPROCS(n)\` | Sets or reads the number of OS threads used for goroutines |
| \`runtime.GC()\` | Triggers a garbage collection cycle immediately |
| \`runtime.ReadMemStats(&m)\` | Fills a \`runtime.MemStats\` struct with heap and GC metrics |
| \`runtime.Caller(skip)\` | Returns file, line, and function name for the call stack |
| \`runtime.Gosched()\` | Yields the current goroutine to the scheduler |
| \`runtime.NumCPU()\` | Returns the number of logical CPUs available |

\`\`\`go
_, file, line, ok := runtime.Caller(0)
fmt.Printf("%s:%d ok=%v\\n", file, line, ok)
\`\`\`

\`runtime.Caller(0)\` returns information about the current line. \`runtime.Caller(1)\` returns the caller of the current function, which is useful for building loggers that show where the log statement actually appeared.

## Reading heap and GC metrics

\`runtime.ReadMemStats\` is the right way to monitor your program's heap behavior from inside the program itself. Call it after a known workload to measure allocation pressure.

\`\`\`go
var m runtime.MemStats
runtime.ReadMemStats(&m)
fmt.Printf("HeapAlloc=%d HeapObjects=%d NumGC=%d\\n",
    m.HeapAlloc, m.HeapObjects, m.NumGC)
\`\`\`

\`HeapAlloc\` is the current live heap in bytes. \`TotalAlloc\` counts every byte ever allocated, including freed objects — useful for measuring allocation rate. \`NumGC\` counts completed GC cycles.

> **Gotcha:** \`runtime.ReadMemStats\` stops the world briefly to get a consistent snapshot. Call it only in diagnostics and health-check paths, not in hot loops.

## GOMAXPROCS and CPU-bound work

By default, Go sets \`GOMAXPROCS\` to the number of logical CPUs. For most programs this is correct. If you are running in a container with a CPU limit, check whether the Go runtime sees the right count — older Go versions read the host CPU count instead of the cgroup limit. Go 1.19+ uses \`runtime/debug.SetGCPercent\` and correctly reads cgroup-aware CPU counts on Linux.`,
    exercise: `Call \`runtime.Caller(0)\` to print the current function's line number (> 0).`,
    hints: ["Call `_, _, line, ok := runtime.Caller(0)`.", "Print `ok && line > 0`."],
    keyTakeaway: "`runtime.Caller` and `runtime.NumGoroutine` are essential for diagnostics, loggers, and health metrics.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	_, _, line, ok := runtime.Caller(0)
	fmt.Printf("caller_ok=%v\\n", ok && line > 0)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	_, _, line, ok := runtime.Caller(0)
	fmt.Printf("caller_ok=%v\\n", ok && line > 0)
}
`,
    tests: [{ id: "t1", description: "Prints caller_ok=true", type: "stdout_exact", expected: "caller_ok=true" }],
  },
  {
    id: "27-17",
    moduleId: "27-advanced-go-concepts",
    title: "Go scheduler",
    slug: "go-scheduler",
    explanationMarkdown: `# Go Scheduler

Spawning a goroutine costs about two kilobytes of stack and a few hundred nanoseconds. That is cheap enough that programs routinely run thousands of goroutines concurrently. The machine usually has far fewer CPU cores than goroutines, so Go needs a scheduler to decide which goroutines run on which OS threads and when.

Go uses an **M:N scheduler**: M goroutines multiplexed onto N OS threads, with N bounded by \`GOMAXPROCS\` logical processors (P).

| Entity | Role | Typical count |
| :--- | :--- | :--- |
| G (goroutine) | Unit of work, ~2 KB initial stack | Thousands |
| M (machine) | OS thread managed by the kernel | ~GOMAXPROCS + a few extras |
| P (processor) | Scheduling context, owns a local run queue | Exactly GOMAXPROCS |

Each P has a local run queue of goroutines. When a G is ready to run, it is pushed onto a P's queue. Each M is attached to a P and pulls goroutines off that queue to execute them.

## Work stealing keeps all cores busy

When a P's local queue empties, it does not idle — it steals half the goroutines from another P's local queue. This distributes work automatically without a central coordinator, which would become a bottleneck.

\`\`\`go
runtime.GOMAXPROCS(4)  // 4 Ps, up to 4 goroutines running truly in parallel
\`\`\`

## Preemption since Go 1.14

Before Go 1.14, the scheduler only preempted goroutines at function call boundaries. A tight loop with no function calls could hold an M indefinitely, starving other goroutines. Go 1.14 introduced asynchronous preemption using signals: the runtime sends a signal to the OS thread, interrupting execution even inside a CPU-bound loop.

> **Why it matters:** You do not need to call \`runtime.Gosched()\` to yield in most programs. The scheduler handles it. Gosched is still useful in tight producer loops where you explicitly want to give other goroutines a turn before continuing.

## System calls and thread parking

When a goroutine makes a blocking system call (a read, a write, a DNS lookup), the M it runs on blocks in the kernel. The scheduler detaches the P from that M and attaches it to a different M so other goroutines keep running. When the system call returns, the original M tries to re-acquire a P. If none is free, it parks the goroutine on a global run queue and puts itself to sleep.`,
    exercise: `Yield the current goroutine voluntarily with \`runtime.Gosched()\` and print \`yielded\`.`,
    hints: ["Call `runtime.Gosched()`."],
    keyTakeaway: "Go's scheduler is asynchronous-preemptive (since Go 1.14), so even tight CPU loops can't starve other goroutines.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	runtime.Gosched()
	fmt.Println("yielded")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	runtime.Gosched()
	fmt.Println("yielded")
}
`,
    tests: [{ id: "t1", description: "Prints yielded", type: "stdout_exact", expected: "yielded" }],
  },
  {
    id: "27-18",
    moduleId: "27-advanced-go-concepts",
    title: "GMP model",
    slug: "gmp-model",
    explanationMarkdown: `# GMP Model

The Go scheduler's internals are built around three entities: G, M, and P. Understanding what each one represents and how they interact clarifies how goroutine scheduling actually works, why \`GOMAXPROCS\` matters, and when blocking system calls hurt performance.

| Entity | Full name | What it represents |
| :--- | :--- | :--- |
| **G** | Goroutine | A lightweight execution unit: saved registers, stack pointer, function pointer, and a ~2 KB stack |
| **M** | Machine | An OS thread managed by the kernel; it executes goroutines by switching between Gs |
| **P** | Processor | A logical scheduling context holding a local run queue and an \`mcache\` for allocation without locks |

## G is the work

A goroutine (\`G\`) holds everything needed to resume execution: the program counter, the stack pointer, and the stack itself. When a goroutine is not running, all of that state is saved in the G struct. When it resumes, the M loads those registers and jumps to the saved program counter.

## M is the worker

An M is an OS thread. It has a kernel stack and kernel state. The scheduler assigns work (Gs) to Ms. The runtime creates as many Ms as needed, but most programs need only as many Ms as there are Ps, plus a few extras for goroutines blocked in system calls.

## P is the scheduling context

A P owns:

- A **local run queue** of Gs ready to execute. This queue is lock-free because only the M attached to the P touches it in the common case.
- An **mcache** for per-P memory allocation. This cache lets goroutines allocate small objects without touching a global lock.

\`GOMAXPROCS\` sets the number of Ps. If you have 8 CPU cores and set \`GOMAXPROCS=4\`, only 4 goroutines can truly run in parallel at any instant, even if thousands of goroutines are ready.

> **Why it matters:** Each P's local run queue means no global lock contention during scheduling. Work stealing moves Gs between Ps when load is unbalanced, but the common case — pushing and popping from a local queue — is fast and lock-free.

## Why M and P are separate

Separating M and P allows the scheduler to detach a P from an M that blocks in a system call and attach the P to a different M. The goroutines in the P's queue keep running on another thread while the blocked M waits in the kernel. This design keeps CPU cores busy even when some goroutines block.`,
    exercise: `Print \`GOMAXPROCS\` (number of \`P\`s) and \`NumGoroutine\` (\`G\`s).`,
    hints: ["Call `runtime.GOMAXPROCS(0)` and `runtime.NumGoroutine()`."],
    keyTakeaway: "P's local run queue and `mcache` let goroutines execute and allocate without global lock contention.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Printf("P>=1:%v G>=1:%v\\n", runtime.GOMAXPROCS(0) >= 1, runtime.NumGoroutine() >= 1)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Printf("P>=1:%v G>=1:%v\\n", runtime.GOMAXPROCS(0) >= 1, runtime.NumGoroutine() >= 1)
}
`,
    tests: [{ id: "t1", description: "Prints P>=1:true G>=1:true", type: "stdout_exact", expected: "P>=1:true G>=1:true" }],
  },
  {
    id: "27-19",
    moduleId: "27-advanced-go-concepts",
    title: "Garbage collector internals",
    slug: "garbage-collector-internals",
    explanationMarkdown: `# Garbage Collector Internals

Go's garbage collector reclaims memory without stopping your program for more than a few hundred microseconds at a time. That concurrency comes from an algorithm called **tri-color mark-and-sweep** combined with a **write barrier** that lets the collector and the program run simultaneously without corrupting each other's view of the heap.

## Tri-color marking

The collector assigns every heap object one of three colors:

| Color | Meaning |
| :--- | :--- |
| **White** | Not yet visited; reclaimed at the sweep phase if still white |
| **Grey** | Reachable from roots, but its outgoing pointers have not been scanned yet |
| **Black** | Reachable, and all pointers from this object have been followed |

The collector starts by marking all stack variables, global variables, and registered roots as grey. It then repeatedly picks a grey object, scans its pointers to mark those targets grey, and paints the original object black. When no grey objects remain, every reachable object is black and every unreachable object is white. The sweep phase reclaims white objects.

## The write barrier preserves correctness

Marking happens while your goroutines keep running and mutating pointers. Without protection, a goroutine could move a pointer from a black object to a white object after the collector already finished scanning the black object. That white object would never turn grey, leaving it unmarked and incorrectly reclaimed.

Go's **hybrid write barrier** intercepts pointer writes and ensures that any object pointed to by a black object is immediately marked grey. This keeps the invariant that no black object directly points to a white object, which would otherwise cause the white object to be collected even though it is still reachable.

> **Why it matters:** The write barrier runs only during the mark phase. For most of a GC cycle, writes are fast. During marking, every pointer write incurs a small check, but that overhead is typically under 5% in real workloads.

## Stop-the-world phases

Go's collector has two brief stop-the-world pauses:

1. **Mark start**: The runtime scans all goroutine stacks to find root pointers. This takes microseconds.
2. **Mark termination**: The collector drains the last grey objects and transitions to sweep. Also microseconds.

The mark and sweep work itself runs concurrently with your program. That is why typical GC pauses in Go 1.19+ are sub-millisecond.`,
    exercise: `Print \`PauseTotalNs\` from \`runtime.MemStats\` after a \`runtime.GC()\` call.`,
    hints: ["Call `runtime.GC()` then `runtime.ReadMemStats(&m)`."],
    keyTakeaway: "Tri-color marking + write barriers keep Go GC pauses sub-millisecond.",
    starterCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	runtime.GC()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("gc_cycles>=1:%v\\n", m.NumGC >= 1)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"runtime"
)

func main() {
	runtime.GC()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("gc_cycles>=1:%v\\n", m.NumGC >= 1)
}
`,
    tests: [{ id: "t1", description: "Prints gc_cycles>=1:true", type: "stdout_exact", expected: "gc_cycles>=1:true" }],
  },
  {
    id: "27-20",
    moduleId: "27-advanced-go-concepts",
    title: "Memory model",
    slug: "memory-model",
    explanationMarkdown: `# Memory Model

Two goroutines writing and reading a shared variable without synchronization is a data race. Data races are undefined behavior in Go: the program may print wrong values, crash, or behave differently on different runs or different machines. The **Go Memory Model** is the specification that tells you exactly when a write in one goroutine is guaranteed to be visible to a read in another.

The key concept is the **happens-before** relationship. A write to variable \`x\` is guaranteed to be observed by a read of \`x\` only when the write happens-before the read. Otherwise the read may observe any earlier write, or the zero value, or nothing predictable at all.

| Synchronization primitive | Establishes happens-before |
| :--- | :--- |
| Channel send | The send happens-before the corresponding receive completes |
| Channel close | The close happens-before a receive that returns the zero value |
| \`sync.Mutex\` Unlock | Unlock happens-before the next Lock on the same mutex |
| \`sync.Once\` | The function passed to Do happens-before Do returns |
| \`sync/atomic\` operations | Sequentially consistent: all goroutines see the same order |

## The wrong way and the right way

This program has a data race: there is no synchronization between the goroutine that writes \`msg\` and the goroutine (main) that reads it.

\`\`\`go
var msg string
go func() { msg = "hello" }()
fmt.Println(msg) // data race: may print "" or "hello" or crash
\`\`\`

Adding a channel close fixes it:

\`\`\`go
var msg string
done := make(chan struct{})
go func() {
    msg = "hello"
    close(done)   // close happens-before <-done
}()
<-done
fmt.Println(msg)  // safe: always prints "hello"
\`\`\`

> **Gotcha:** \`time.Sleep\` does not establish happens-before. Even if the sleep is "long enough", the race detector will flag this as a data race and the Go Memory Model gives no guarantee. Only the primitives in the table above create real synchronization edges.

## Running the race detector

Build or test with \`-race\` to catch races automatically:

\`\`\`
go run -race main.go
go test -race ./...
\`\`\`

The race detector adds about 5-10x runtime overhead and some memory overhead, so run it in CI and development but not in production binaries.`,
    exercise: `Synchronize visibility of \`msg = "visible"\` across goroutines using a channel.`,
    hints: ["Write `msg = \"visible\"` *before* `ch <- struct{}{}`.", "Read `<-ch` *before* printing `msg`."],
    keyTakeaway: "Never rely on `time.Sleep` or busy-waiting on unsynchronized variables—use channels, mutexes, or atomics.",
    starterCode: `package main

import "fmt"

func main() {
	var msg string
	done := make(chan struct{})
	go func() {
		msg = "visible"
		close(done)
	}()
	<-done
	fmt.Println(msg)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var msg string
	done := make(chan struct{})
	go func() {
		msg = "visible"
		close(done)
	}()
	<-done
	fmt.Println(msg)
}
`,
    tests: [{ id: "t1", description: "Prints visible", type: "stdout_exact", expected: "visible" }],
  },
  {
    id: "27-21",
    moduleId: "27-advanced-go-concepts",
    title: "Happens-before relationship",
    slug: "happens-before-relationship",
    explanationMarkdown: `# Happens-Before Relationship

The Go Memory Model does not guarantee that goroutines see each other's writes unless a happens-before edge connects the write to the read. The word "happens-before" is not casual — it is a formal ordering relation defined by the specification. If operation A happens-before operation B, then every goroutine is guaranteed to observe all effects of A before it observes any effects of B.

## The key happens-before edges in Go

| Event | What it establishes |
| :--- | :--- |
| \`ch <- v\` (channel send) | The send happens-before the corresponding receive from that send completes |
| \`close(ch)\` | The close happens-before a receive that returns the zero value |
| \`mu.Unlock()\` | Unlock happens-before any subsequent \`mu.Lock()\` |
| \`sync.Once.Do(f)\` | \`f\` runs and returns happens-before \`Do\` returns to any caller |
| Goroutine creation | \`go statement\` happens-before the new goroutine begins |
| Goroutine exit | A goroutine's exit is not guaranteed to happen-before anything unless you synchronize it |

## Reading the guarantee carefully

The rule for channel sends says the send happens-before the receive **completes**. That means: once you have read a value from a channel, every write the sender made before sending that value is visible to you. That is the foundation for safe goroutine communication.

\`\`\`go
var val int
done := make(chan struct{})
go func() {
    val = 42         // write
    close(done)      // close happens-before <-done
}()
<-done               // blocks until closed
fmt.Println(val)     // guaranteed to print 42
\`\`\`

> **Gotcha:** Goroutine exit has no built-in synchronization. If you launch a goroutine and the main goroutine exits, nothing ensures the goroutine's writes are visible or even complete. Always use a channel, WaitGroup, or mutex to wait for a goroutine's work before reading what it wrote.

## Why the Go Memory Model was revised in 2022

The original 2009 Memory Model was ambiguous in several edge cases involving buffered channels, \`sync\` primitives, and \`sync/atomic\`. The 2022 revision explicitly declared that \`sync/atomic\` operations are sequentially consistent, clarified that \`sync.Mutex\` and \`sync.RWMutex\` create happens-before edges, and acknowledged that the race detector is the normative reference for detecting violations.`,
    exercise: `Demonstrate that \`close(done)\` happens-before \`<-done\` by setting \`val = 42\` before closing.`,
    hints: ["Set `val = 42` before `close(done)`.", "Read `<-done` before printing `val`."],
    keyTakeaway: "Channel sends, channel closes, `Unlock()`, and `sync.Once` establish strict happens-before edges.",
    starterCode: `package main

import "fmt"

func main() {
	val := 0
	done := make(chan struct{})
	go func() {
		val = 42
		close(done)
	}()
	<-done
	fmt.Println(val)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	val := 0
	done := make(chan struct{})
	go func() {
		val = 42
		close(done)
	}()
	<-done
	fmt.Println(val)
}
`,
    tests: [{ id: "t1", description: "Prints 42", type: "stdout_exact", expected: "42" }],
  },
  {
    id: "27-22",
    moduleId: "27-advanced-go-concepts",
    title: "Atomic memory operations",
    slug: "atomic-memory-operations",
    explanationMarkdown: `# Atomic Memory Operations

A mutex protects a block of code by ensuring only one goroutine enters it at a time. For a single shared counter or a single shared pointer, a mutex works but carries more overhead than necessary: lock acquisition, a potential context switch, and unlock. The \`sync/atomic\` package provides single-variable operations that the CPU executes atomically without a lock.

\`\`\`go
import "sync/atomic"

var counter int64

atomic.AddInt64(&counter, 1)       // increment
n := atomic.LoadInt64(&counter)    // read
atomic.StoreInt64(&counter, 0)     // write
old := atomic.SwapInt64(&counter, 10) // swap, returns old value
\`\`\`

| Operation | Function | Use case |
| :--- | :--- | :--- |
| Read | \`atomic.LoadInt64\` | Safe read of a shared integer |
| Write | \`atomic.StoreInt64\` | Safe write without a lock |
| Increment | \`atomic.AddInt64\` | Counters, sequence numbers |
| Compare-and-swap | \`atomic.CompareAndSwapInt64\` | Lock-free state machines |
| Pointer swap | \`atomic.Pointer[T].Store/Load\` | Hot-reload of config structs |

## Go atomics are sequentially consistent

In C++, atomic operations have a memory order parameter ranging from relaxed to sequentially consistent. Go deliberately omits that choice. All \`sync/atomic\` operations in Go are sequentially consistent: every goroutine sees atomic operations in the same global order. This is simpler to reason about but slightly more conservative than C++ relaxed atomics.

> **Why it matters:** Sequential consistency means you can use \`atomic.Pointer[T]\` to publish a new config struct and any goroutine that reads it after the store is guaranteed to see the fully initialized struct. No separate memory barrier is needed.

## atomic.Pointer[T] for safe config hot-reload

Go 1.19 added generic typed pointer atomics. The pattern is to store a pointer to an immutable struct and swap it atomically when configuration changes:

\`\`\`go
var cfg atomic.Pointer[Config]

// writer goroutine:
newCfg := &Config{Timeout: 30}
cfg.Store(newCfg)

// reader goroutines:
c := cfg.Load()  // always sees a complete Config
\`\`\`

The struct must be treated as immutable after storing: never mutate fields of a Config that has already been published. Create a new struct, store it, and let the old one be GC'd.`,
    exercise: `Swap a config pointer atomically using \`atomic.Pointer[string]\` and print \`v2\`.`,
    hints: ["Declare `var ptr atomic.Pointer[string]`.", "Call `ptr.Store(&v2)` and `*ptr.Load()`."],
    keyTakeaway: "`atomic.Pointer[T]` (Go 1.19+) enables lock-free hot-reloading of immutable config structs.",
    starterCode: `package main

import (
	"fmt"
	"sync/atomic"
)

func main() {
	var cfg atomic.Pointer[string]
	v2 := "v2"
	cfg.Store(&v2)
	fmt.Println(*cfg.Load())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync/atomic"
)

func main() {
	var cfg atomic.Pointer[string]
	v2 := "v2"
	cfg.Store(&v2)
	fmt.Println(*cfg.Load())
}
`,
    tests: [{ id: "t1", description: "Prints v2", type: "stdout_exact", expected: "v2" }],
  },
  {
    id: "27-23",
    moduleId: "27-advanced-go-concepts",
    title: "Select implementation",
    slug: "select-implementation",
    explanationMarkdown: `# Select Implementation

A \`select\` statement lets a goroutine wait on multiple channel operations at once. When more than one case is ready simultaneously, \`select\` picks one — but how? If it always picked the first case, channels listed later would rarely run under load. Go avoids that by randomizing the choice.

## How selectgo works

The Go runtime's \`runtime.selectgo\` function implements \`select\`. When the statement is evaluated:

1. If exactly one case is ready, it executes that case.
2. If multiple cases are ready, \`selectgo\` shuffles the poll order uniformly at random and picks the first ready case in that shuffled order.
3. If no case is ready and there is a \`default\` clause, the default runs immediately.
4. If no case is ready and there is no \`default\`, the goroutine parks until at least one case becomes ready.

The shuffle ensures no channel is statistically favored over another when both are consistently ready.

\`\`\`go
c1 := make(chan string, 1)
c2 := make(chan string, 1)
c1 <- "from c1"
c2 <- "from c2"

select {
case v := <-c1:
    fmt.Println("c1:", v)
case v := <-c2:
    fmt.Println("c2:", v)
}
// Either case may run; neither is guaranteed to run first.
\`\`\`

> **Gotcha:** If you need to drain multiple channels fairly, \`select\` with the uniform random choice is correct. But if one channel must always take priority over another when both are ready, \`select\` alone cannot express that. You need a priority loop: check the high-priority channel first with a non-blocking \`select { case v := <-high: ... default: }\`, then fall through to the lower-priority one.

## The default case is non-blocking

A \`select\` with a \`default\` branch never blocks. If no channel operation is ready, \`default\` runs immediately. This is the idiomatic way to do a non-blocking channel receive or send:

\`\`\`go
select {
case v := <-ch:
    fmt.Println("got:", v)
default:
    fmt.Println("nothing ready")
}
\`\`\`

Use the default branch when you want to continue work rather than wait, and when missing a value is acceptable.`,
    exercise: `Run \`select\` with two ready buffered channels and verify one of them is picked.`,
    hints: ["Pre-fill both `c1` and `c2`.", "Use `select` with cases for both."],
    keyTakeaway: "`select` randomizes ready case selection uniformly so no channel starves.",
    starterCode: `package main

import "fmt"

func main() {
	c1, c2 := make(chan string, 1), make(chan string, 1)
	c1 <- "ok"
	c2 <- "ok"
	select {
	case v := <-c1:
		fmt.Println("picked:", v)
	case v := <-c2:
		fmt.Println("picked:", v)
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	c1, c2 := make(chan string, 1), make(chan string, 1)
	c1 <- "ok"
	c2 <- "ok"
	select {
	case v := <-c1:
		fmt.Println("picked:", v)
	case v := <-c2:
		fmt.Println("picked:", v)
	}
}
`,
    tests: [{ id: "t1", description: "Prints picked: ok", type: "stdout_exact", expected: "picked: ok" }],
  },
  {
    id: "27-24",
    moduleId: "27-advanced-go-concepts",
    title: "Channel internals",
    slug: "channel-internals",
    explanationMarkdown: `# Channel Internals

Channels in Go look like a simple primitive — you send a value with \`<-\` and receive it with \`<-\` — but they carry a surprising amount of machinery. Understanding what a channel is made of helps you predict its performance, avoid common pitfalls, and choose between channels and other synchronization primitives.

## What a channel is made of

Every channel is a heap-allocated struct called \`hchan\` in the runtime. It contains:

| Field | Purpose |
| :--- | :--- |
| Ring buffer (\`buf\`) | Stores buffered elements in a circular array |
| \`sendx\` / \`recvx\` | Head and tail indices into the ring buffer |
| \`sendq\` / \`recvq\` | Linked lists of goroutines blocked waiting to send or receive |
| \`lock\` | A lightweight mutex protecting all fields above |
| \`elemsize\` | Size of each element in bytes |
| \`dataqsiz\` | Capacity of the ring buffer (the number passed to \`make\`) |

Because \`hchan\` lives on the heap, every \`make(chan T, n)\` causes a heap allocation. Passing a channel between functions passes a pointer to that struct, which is why channels are reference types: two variables holding the same channel both point to the same \`hchan\`.

\`\`\`go
ch := make(chan int, 3)
ch <- 10
ch <- 20
fmt.Println(len(ch), cap(ch)) // 2 3
\`\`\`

## Buffered vs unbuffered: different mechanics

An unbuffered channel (\`make(chan T)\`) has no ring buffer. A send blocks until a receiver is ready, and a receive blocks until a sender is ready. The two goroutines rendezvous inside \`hchan\`: the value is copied directly from the sender's stack to the receiver's stack, with no intermediate buffer.

A buffered channel copies the value into the ring buffer if space is available, and the sender returns immediately. The receiver picks it up later. This decouples the sender from the receiver in time, at the cost of a small internal lock and copy per operation.

> **Rule of thumb:** Use an unbuffered channel when the two goroutines must synchronize at the exchange point. Use a buffered channel when the sender should not block on each individual item, but only when the buffer fills. Sizing the buffer too large hides back-pressure bugs, so start with 1 and increase only when profiling shows the channel is a bottleneck.

## Why channels beat a plain mutex for signaling

A mutex protects shared state. A channel communicates ownership. When you close a done channel or send on a results channel, you are transferring data along with a synchronization guarantee. That is a different mental model from a mutex, and Go's idiom favors it: "do not communicate by sharing memory; share memory by communicating."`,
    exercise: `Verify \`cap(ch)\` and \`len(ch)\` on a buffered channel before and after sending 2 items.`,
    hints: ["Create `ch := make(chan int, 3)`.", "Send 2 items and print `len(ch), cap(ch)`."],
    keyTakeaway: "Channels (`hchan`) are ring buffers guarded by a fast internal lock—great for coordination, while `sync/atomic` wins for pure counters.",
    starterCode: `package main

import "fmt"

func main() {
	ch := make(chan int, 3)
	ch <- 10
	ch <- 20
	fmt.Printf("len=%d cap=%d\\n", len(ch), cap(ch))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ch := make(chan int, 3)
	ch <- 10
	ch <- 20
	fmt.Printf("len=%d cap=%d\\n", len(ch), cap(ch))
}
`,
    tests: [{ id: "t1", description: "Prints len=2 cap=3", type: "stdout_exact", expected: "len=2 cap=3" }],
  },
];
