import type { Lesson } from "@/types/curriculum";

export const MODULE_27_LESSONS: Lesson[] = [
  {
    id: "27-01",
    moduleId: "27-advanced-go-concepts",
    title: "Reflection",
    slug: "reflection",
    explanationMarkdown: `# Reflection

Reflection is code that checks a value while the program runs. You use it when you do not know the type when you write the code. \`encoding/json\` uses reflection to decode any struct. \`fmt.Printf\` uses it to format any value. ORMs use it to map database columns to struct fields. An ORM is a tool that maps database rows to Go structs. The \`reflect\` package gives you this run time check.

A \`reflect.Type\` describes a type. A \`reflect.Value\` holds a value.

| Function / Method | What it does |
| :--- | :--- |
| \`reflect.TypeOf(v)\` | Returns the \`reflect.Type\` for the type of \`v\` |
| \`reflect.ValueOf(v)\` | Returns a \`reflect.Value\` that holds a copy of \`v\` |
| \`v.Elem()\` | Follows a pointer to the value, or gets the value from an interface |
| \`v.CanSet()\` | Returns true if you can change \`v\` |
| \`v.SetInt(n)\` | Sets a new value for an integer \`Value\` that you can change |

\`\`\`go
x := 10
v := reflect.ValueOf(&x).Elem()
fmt.Println(v.Type(), v.CanSet()) // int true
v.SetInt(99)
fmt.Println(x) // 99
\`\`\`

## Why you need a pointer to change a value

\`reflect.ValueOf(x)\` passes a copy of \`x\`. If you change the copy, \`x\` does not change. So Go sets \`CanSet() == false\` for that \`Value\`. \`CanSet() == false\` means you cannot change the value. If you call \`SetInt\` on such a value, the program stops with a runtime panic. A panic is a run time error that stops the program.

\`reflect.ValueOf(&x)\` passes a pointer to \`x\`. A pointer is a value that holds the address of another value. \`.Elem()\` follows the pointer to the \`int\` value of \`x\`. That value is addressable. Addressable means the program has its address, so it can change it.

> **Gotcha:** \`reflect.Value.Set*\` methods panic if the value cannot be changed. They also panic if you use the wrong setter for the type. For example, \`SetString\` on an \`int\` panics. Check \`CanSet()\` and \`Kind()\` in generic reflection helpers. \`Kind()\` returns the kind of the type, such as \`int\` or \`string\`.

## How to read struct fields and tags

Reflection can read struct tags. Struct tags are notes after a field, such as \`json:"name"\`. The compiler does not use tags at run time. A validator checks data. A serializer writes data to another form, such as JSON. These tools loop over fields. They use \`t.NumField()\` to get the field count. They read each tag with \`t.Field(i).Tag.Get("json")\`.

\`\`\`go
type User struct {
	Name string \`json:"name"\`
}

t := reflect.TypeOf(User{})
f := t.Field(0)
fmt.Println(f.Name, f.Tag.Get("json")) // Name name
\`\`\`

## When to use reflection

Reflection does not use compile time type checks. Compile time is the time when the compiler checks your code. Reflection also makes extra data on the heap. Heap means memory for values that live beyond one function call. In a loop that runs many times, reflection can be far slower than direct field access. Use a concrete type, an interface, or generics when you know the type when you write the code. Use \`reflect\` only in libraries that must work with any type the user gives.`,
    exercise: `Write code that changes an integer setting with reflection.

1. Start with \`x := 10\`.
2. Get a \`reflect.Value\` for \`x\` that you can change. Use \`reflect.ValueOf(&x).Elem()\`.
3. Call \`SetInt(99)\` on that value.
4. Print \`x\`.

\`\`\`
Expected output:
99
\`\`\``,
    hints: [
      "Reflection can change a value only if the value is addressable. To get the address, pass a pointer.",
      "Use `reflect.ValueOf(&x).Elem()` to get a `reflect.Value` for `x` that you can change.",
      "Write `reflect.ValueOf(&x).Elem().SetInt(99)` and then `fmt.Println(x)`.",
    ],
    keyTakeaway: "Pass a pointer to `reflect.ValueOf` and call `.Elem()` before you change a value. Use reflection only when interfaces or generics cannot do the job.",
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

Generics let one function work with many types. Before Go 1.18, a function that returns the first item of a slice needed a new copy for \`[]int\`, for \`[]string\`, and for each struct slice. Or it used \`[]any\` and lost type checks. \`any\` means any type. **Type parameters** fix this. A type parameter is a placeholder for a type. You write one function. It works with many concrete types. The compiler still checks types.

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
| \`[T any]\` | Declares type parameter \`T\`. The constraint is \`any\`. A constraint says what a type must support. |
| \`s []T\` | The parameter \`s\` is a slice with element type \`T\`. |
| \`(T, bool)\` | The return type uses the same \`T\`. |
| \`var zero T\` | Creates the zero value for \`T\`. The zero value is the default value for a type. |

## How type inference works

Type inference means the compiler works out the type for you. When you call \`First([]string{"go", "rust"})\`, you do not write \`First[string](...)\`. The compiler sees \`[]string\`. It sets \`T = string\` by itself.

\`\`\`go
v, ok := First([]string{"go", "rust"}) // v has type string
n, ok := First([]int{10, 20})          // n has type int
\`\`\`

Write the type by hand, such as \`First[string]\`, only when \`T\` does not appear in the function parameters. Then the compiler cannot infer \`T\` from the arguments.

## The zero value of T

Inside a function with \`[T any]\`, you cannot return \`nil\` or \`0\`. \`T\` may be \`int\`, \`string\`, or a struct. \`var zero T\` always gives the correct zero value. For numbers, it is \`0\`. For strings, it is \`""\`. For pointers and slices, it is \`nil\`.

> **Rule of thumb:** Do not replace interfaces with generics. Use an interface when different types share **behavior**, such as a method like \`io.Reader\`. Use generics when the **same algorithm or container** works on different types and does not need methods. A container is a type that holds other values, such as a slice or a map.

Use a type parameter for a helper that works on slices, maps, or channels with any element type. This removes copy work. It keeps type safety.`,
    exercise: `Write a helper that returns the first item of any slice. The helper must not panic when the slice is empty.

1. Define \`First[T any](s []T) (T, bool)\`.
2. If \`s\` is empty, declare \`var zero T\` and return \`zero, false\`.
3. If \`s\` is not empty, return \`s[0], true\`.
4. Call \`First([]string{"go", "rust"})\` in \`main\`. Print both return values.

\`\`\`
Expected output:
go true
\`\`\``,
    hints: [
      "Declare a type parameter `[T any]` on `First` so the function accepts any slice type.",
      "Use `var zero T` to create the zero value of `T` when `len(s) == 0`.",
      "Write `v, ok := First([]string{\"go\", \"rust\"})` and then `fmt.Println(v, ok)`.",
    ],
    keyTakeaway: "Use type parameters such as `[T any]` when the same algorithm works for many concrete types.",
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

With \`[T any]\`, the compiler lets you copy, store, and pass \`T\`. It rejects \`a + b\` and \`a < b\`. Not every type supports addition or ordering. **Type constraints** tell the compiler which operations \`T\` must support. A constraint is a rule for the type parameter.

| Constraint | Operations allowed | Example types |
| :--- | :--- | :--- |
| \`any\` | Assignment, passing, returning | Every type |
| \`comparable\` | \`==\` and \`!=\` | Numbers, strings, structs of comparable types |
| \`cmp.Ordered\` | \`<\`, \`<=\`, \`>\`, \`>=\`, \`==\`, \`!=\` | Integers, floats, strings |
| Custom union | The operations all union members support | \`~int \| ~float64\` supports \`+\`, \`-\`, \`*\`, \`/\` |

A union is a list of types separated by \`|\`. Example: \`~int | ~float64\`.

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

## What the tilde (~) means

Without \`~\`, \`int | float64\` matches only the exact types \`int\` and \`float64\`. If a user defines \`type Cents int\`, then \`[]Cents\` does not compile.

With \`~\`, such as \`~int | ~float64\`, the meaning is: any type whose **underlying type** is \`int\` or \`float64\`. The underlying type is the type under a defined type. \`Cents\` has underlying type \`int\`. With \`~\`, \`Sum\` works on \`[]int\` and on \`[]Cents\`. It still rejects \`[]string\`.

> **Gotcha:** You cannot use a union constraint such as \`Number\` as a normal variable type. Do not write \`var n Number\`. A constraint with concrete types or \`~\` terms is valid only in a \`[...]\` type parameter list.

## Built-in constraints

Check the standard library before you write a custom constraint. \`comparable\` is built in. Use it for map keys and equality checks. The \`cmp\` package gives you \`cmp.Ordered\`. Use it for sorting and for min and max comparisons. Write a custom constraint interface only when you need a specific set of types or methods.`,
    exercise: `Write a helper that totals numeric slices. The helper must work with \`int\`, \`float64\`, and defined numeric types.

1. Define \`type Number interface { ~int | ~float64 }\`.
2. Write \`Sum[T Number](s []T) T\`. Add each element to \`total\`.
3. Call \`Sum([]int{1, 2, 3})\` in \`main\`. Print the result.

\`\`\`
Expected output:
6
\`\`\``,
    hints: [
      "A constraint interface can list allowed types separated by `|`.",
      "Put `~` before each type, as in `~int | ~float64`, so defined types with that underlying type also match.",
      "Loop over `s` and write `total += v`. Then print `Sum([]int{1, 2, 3})`.",
    ],
    keyTakeaway: "Use `~T` in a constraint interface to match `T` and any defined type whose underlying type is `T`.",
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

A generic function can have more than one type parameter. Many tasks change a slice of one type into a slice of another type. Examples: get IDs from user structs, format numbers as strings, or multiply values. A separate loop for each pair of input and output types is extra code. One generic function does all pairs.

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
| \`fn func(T) U\` | A function that changes each element. The caller passes this function. |
| \`[]U\` | New output slice. Its length is \`len(s)\`. |

## Why \`make([]U, len(s))\` matters

You know the output slice has the same length as \`s\`. \`make([]U, len(s))\` creates the backing array one time. \`out[i] = fn(v)\` writes each result by index. This avoids repeated \`append\` calls. \`append\` can create a new backing array as the slice grows.

## How type inference works with two type parameters

Type inference means the compiler works out the types for you. At the call site, Go infers both \`T\` and \`U\` from the arguments.

\`\`\`go
nums := Map([]int{1, 2, 3}, func(n int) int { return n * 10 })
strs := Map([]int{1, 2}, strconv.Itoa) // T=int, U=string
\`\`\`

> **Rule of thumb:** Keep generic function signatures simple. If a helper needs three or four type parameters and complex nested closures, a plain \`for\` loop at the call site is often clearer. A closure is a function value that uses variables from the code around it.

Use generic functions for small, self-contained changes. Self-contained means the function does one clear job and needs nothing else. Use them when type parameters make the call site shorter and safer.`,
    exercise: `Write a \`Map\` helper. It changes any slice \`[]T\` into \`[]U\` with a callback function. A callback is a function the caller passes to your function.

1. Define \`Map[T, U any](s []T, fn func(T) U) []U\`.
2. Create the output with \`out := make([]U, len(s))\`. Fill each index with \`fn(v)\`.
3. In \`main\`, map \`[]int{1, 2, 3}\` by multiplying each element by \`10\`. Print the result slice.

\`\`\`
Expected output:
[10 20 30]
\`\`\``,
    hints: [
      "Declare two type parameters, `[T, U any]`, so the input type and the output type can differ.",
      "Create the result with `out := make([]U, len(s))`. Write `out[i] = fn(v)` for each element.",
      "Write `fmt.Println(Map([]int{1, 2, 3}, func(n int) int { return n * 10 }))` in `main`.",
    ],
    keyTakeaway: "Go infers multiple type parameters from the function arguments, so generic helpers stay short at the call site.",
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

A generic data structure is a container type with a type parameter. Containers such as stacks, queues, caches, and trees care about structure. They do not care what they store. Before generics, a reusable \`Stack\` stored \`any\`. Each caller then wrote a type assertion, such as \`val.(string)\`. A type assertion takes a value from an interface and converts it to a concrete type. It can panic at run time. A generic struct gives you one container. The compiler checks the element type.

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
| \`func (s *Stack[T])\` | The receiver repeats \`[T]\`. It does not repeat \`any\`. |
| \`var st Stack[string]\` | Creates a container for \`string\` values |

## Why methods cannot add type parameters

\`Push\` and \`Pop\` use \`T\` from \`*Stack[T]\`. In Go, a method on a struct cannot declare its own type parameters. You cannot write \`func (s *Stack[T]) Convert[U any]()\`. If an operation needs a second type parameter, write a package level generic function. A package level function is a normal function in the package, not a method.

> **Gotcha:** A generic type cannot infer its type argument from \`var st Stack[string]\` with no value. This is not like a generic function. You must write \`var st Stack[string]\` so the compiler knows \`T\` is \`string\`.

## The zero value

Because \`items\` is a slice, the zero value of \`Stack[T]\` is ready to use. \`var st Stack[string]\` works. You do not need a constructor. A constructor is a function that builds a value. Zero value ready means the default value works at once.`,
    exercise: `Write a stack for strings. Stack means last in, first out. The last value you push is the first value you pop.

1. Define \`type Stack[T any] struct{ items []T }\`.
2. Add pointer receiver methods \`Push(v T)\` and \`Pop() T\`. A pointer receiver has \`*Stack[T]\`.
3. In \`main\`, declare \`var st Stack[string]\`. Push \`"go"\`. Pop the value and print it.

\`\`\`
Expected output:
go
\`\`\``,
    hints: [
      "Declare the type parameter on the struct, `Stack[T any]`. Repeat `[T]` on each method receiver.",
      "`Push` appends `v` to `s.items`. `Pop` reads `s.items[len(s.items)-1]` and then shortens the slice by 1.",
      "Write `var st Stack[string]`. Call `st.Push(\"go\")`. Print `st.Pop()`.",
    ],
    keyTakeaway: "A generic struct checks its element type at compile time. Repeat `[T]` on method receivers, but do not repeat the constraint.",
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

A custom type is a defined type. A defined type is a new type with its own name. It has an underlying type. Use a custom type when two values use the same basic type but mean different things. For example, a function takes \`(userID int64, orderID int64)\`. A caller can swap the two arguments by mistake. The compiler does not catch the swap, because both are \`int64\`. With custom types, the compiler catches the swap.

\`\`\`go
type UserID int64

func (id UserID) String() string {
	return fmt.Sprintf("usr_%d", id)
}
\`\`\`

| Feature | \`int64\` | \`type UserID int64\` |
| :--- | :--- | :--- |
| Distinct type | No | Yes. You cannot mix it with \`int64\` without a conversion. |
| Can attach methods | No | Yes, such as \`String()\` or \`Validate()\` |
| Memory layout | 8 bytes | Same 8 bytes. No extra cost at run time. |

## How defined types stop mix-ups

\`UserID\` has underlying type \`int64\`. Go still treats \`UserID\` and \`int64\` as separate types. If a function needs a \`UserID\` and you pass an \`int64\` variable, the code does not compile. You must convert the value first, such as \`UserID(n)\`. A conversion changes a value from one type to another.

\`\`\`go
var raw int64 = 42
id := UserID(raw) // explicit conversion required
fmt.Println(id)   // calls id.String() -> usr_42
\`\`\`

> **Why it matters:** If \`UserID\` implements \`fmt.Stringer\`, its \`String() string\` method formats logs and errors the same way in all your code. \`fmt.Stringer\` is an interface with one method, \`String() string\`. You do not need extra helper calls.

## Cost

A defined type uses the same memory as its underlying type. It adds no wrapper struct. Use a defined type when two values share a basic type, such as \`int64\` IDs, \`string\` tokens, or \`float64\` amounts, but must never be confused.`,
    exercise: `Write a defined type for user IDs. The type must format IDs with a \`usr_\` prefix in logs.

1. Define \`type UserID int64\`.
2. Write \`func (id UserID) String() string\`. It returns \`fmt.Sprintf("usr_%d", id)\`.
3. In \`main\`, convert \`42\` to \`UserID\`. Pass it to \`fmt.Println\`.

\`\`\`
Expected output:
usr_42
\`\`\``,
    hints: [
      "A defined type uses `type NewName UnderlyingType`. Do not use an `=` sign.",
      "Write `String() string` on `UserID`. Then `fmt.Println` uses that method.",
      "Return `fmt.Sprintf(\"usr_%d\", id)` inside `String()`. Print `UserID(42)` in `main`.",
    ],
    keyTakeaway: "Defined types such as `type UserID int64` stop mix-ups at compile time and add methods with no run time cost.",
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

A type alias is a second name for the same type. You write it with \`=\`, such as \`type Text = string\`. \`Text\` and \`string\` are the same type. You need no conversion between them. The method set is the same. The method set is the list of methods a type has.

| Declaration | What it creates |
| :--- | :--- |
| \`type Celsius float64\` | A new distinct type. Assignment from \`float64\` needs an explicit conversion. |
| \`type Text = string\` | An alias. \`Text\` and \`string\` are the same type. |
| \`type any = interface{}\` | A built-in alias. The standard library uses it. |
| \`type byte = uint8\` | A built-in alias. You use it in daily code. |

\`\`\`go
type Text = string

var t Text = "hello"       // no conversion needed
var s string = t           // also fine — same type
fmt.Sprintf("%T", t)       // prints: string
\`\`\`

## Why aliases exist

Go 1.9 added aliases to support large code moves. Example: you move a type from \`pkg/model\` to \`pkg/core\`. If you delete the type in \`pkg/model\`, all callers break. If you add an alias in \`pkg/model\` that points to the new type, callers still compile. You move callers one at a time.

\`\`\`go
// In pkg/model (old location):
type User = core.User  // alias: same type, no conversions needed
\`\`\`

## Difference from a defined type

A defined type, such as \`type Celsius float64\`, blocks accidental mixing. You cannot pass a \`float64\` where \`Celsius\` is required. This is good when two values share a representation but mean different things. Representation means how the value is stored.

An alias, such as \`type Text = string\`, adds no friction. The compiler treats the name and the target as identical. \`fmt.Sprintf("%T", Text("hi"))\` prints \`string\`, not \`Text\`. \`%T\` prints the type of a value.

> **Rule of thumb:** Use an alias (\`=\`) only when you want no friction. Use it for gradual refactoring or to give a type a shorter name. Use a defined type (no \`=\`) when the compiler must keep two concepts separate.

If you pick the wrong one, callers get needless conversions, or the code allows unsafe mixing.`,
    exercise: `Create a type alias and check its type name.

1. Write \`type Text = string\`.
2. In \`main\`, set \`var t Text = "hi"\`.
3. Print the type and the value of \`t\` with \`fmt.Printf\`.`,
    hints: [
      "Use `=` in the alias: `type Text = string`.",
      "Assign with `var t Text = \"hi\"`. No conversion is needed.",
      "Print with `fmt.Printf(\"%T %s\", t, t)`.",
    ],
    keyTakeaway: "Use `type A = B` for an alias with no friction. Use `type A B` for a defined type that the compiler keeps separate.",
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

Range over func is a Go 1.23 feature. Iterating means visiting each value in a sequence, one by one. Before Go 1.23, \`for ... range\` worked only on slices, arrays, maps, channels, strings, and integers. Now it also works on a function with a specific signature. This is called **range-over-func**. With it, you can give a lazy sequence, a database cursor, or a tree walk to a loop. Lazy means the iterator makes one value at a time, only when the loop asks. You do not build a slice first.

| Signature | Range form | Use case |
| :--- | :--- | :--- |
| \`func(yield func() bool)\` | \`for range f()\` | Repeat N times |
| \`func(yield func(V) bool)\` | \`for v := range f()\` | One value per step |
| \`func(yield func(K, V) bool)\` | \`for k, v := range f()\` | One key-value pair per step |

\`yield\` is a function the loop gives to your iterator. \`V\`, \`K\` are type names in the signature.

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

## How \`yield\` and \`break\` work

Each call to \`yield(v)\` runs one step of the caller loop. If the caller runs \`break\`, \`yield\` returns \`false\`. Your iterator must check the return value. It must stop and make no more values. If it calls \`yield\` again after \`false\`, the program panics.

> **Gotcha:** Check \`if !yield(v) { return }\` after every \`yield\` call. If you forget, a panic occurs when the caller breaks out of the loop early.

## Why you do not need to return a slice

A slice holds all values in memory before the loop starts. A range-over-func iterator makes one value per \`yield\` call. It allocates no slice up front. It stops at once when the caller breaks. For a countdown or a generated sequence, this is simpler and uses less memory than a slice you read one time.

This pattern also composes. Compose means you can combine functions. You can write a generic \`Filter\` or \`Take\` function that wraps any \`func(func(V) bool)\` iterator. You do not change the original source.`,
    exercise: `Write a range-over-func iterator that yields \`3 2 1\`. Then read it with \`for v := range\`.

1. Write \`countdown(n int)\` so it returns \`func(func(int) bool)\`.
2. Inside, loop from \`n\` down to \`1\`. Call \`yield(i)\` for each value.
3. If \`yield\` returns \`false\`, return at once.
4. In \`main\`, loop over \`countdown(3)\` and print each value with a space after it.`,
    hints: [
      "Return a value of type `func(yield func(int) bool)` from `countdown`.",
      "After each `yield(i)` call, check the result. Write `if !yield(i) { return }`.",
      "Write `for v := range countdown(3) { fmt.Print(v, \" \") }` in `main`.",
    ],
    keyTakeaway: "A push iterator with signature `func(yield func(T) bool)` works with `for ... range` and stops safely on `break`.",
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

Go 1.23 ships the \`iter\` package with range-over-func. Range-over-func means \`for ... range\` can loop over a function with a \`yield\` parameter. The \`iter\` package defines two shared types. Packages can use these types. They do not each define their own function signature.

| Type | Signature | Use case |
| :--- | :--- | :--- |
| \`iter.Seq[V]\` | \`func(yield func(V) bool)\` | One value per step |
| \`iter.Seq2[K, V]\` | \`func(yield func(K, V) bool)\` | One key-value pair per step |

The \`slices\` and \`maps\` packages return these types. Examples are \`slices.Values\`, \`slices.Backward\`, and \`maps.All\`. You can pass iterators between packages. You do not define a custom function type.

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

## How to use \`iter.Pull\`

A push iterator calls \`yield\` to give values. This works well with \`for ... range\`. Sometimes you must advance an iterator by hand. Example: zip two iterators together step by step. Zip means take one value from each iterator, in order.

\`iter.Pull\` wraps a push iterator. It returns a \`next\` function and a \`stop\` function. Each call to \`next()\` returns the next value and a bool. The bool says if a value was made. Call \`stop()\` when you are done. \`stop\` frees resources the iterator holds.

\`\`\`go
next, stop := iter.Pull(evens())
defer stop()
v1, _ := next() // 2
v2, _ := next() // 4
fmt.Println(v1, v2)
\`\`\`

> **Why it matters:** Name your return type \`iter.Seq[V]\`, not a bare function type. Then your package works with iterator tools in the standard library and in community packages.

## Helpers in \`slices\` and \`maps\`

You rarely write an \`iter.Seq\` by hand for standard collections. \`slices.Values(s)\` wraps a slice. \`maps.Keys(m)\` wraps the keys of a map. Write a custom \`iter.Seq\` when data comes from a source the standard library does not cover. Examples: a database cursor, a tree walk, or a generated sequence.`,
    exercise: `Iterate over a slice of ints with \`iter.Seq[int]\` or with \`slices.Values\`. Print \`10 20\`.

1. Import \`"iter"\` or \`"slices"\`.
2. Return a value of type \`iter.Seq[int]\` from your iterator function.
3. Loop with \`for v := range\` and print each value with a space after it.`,
    hints: [
      "Import `\"iter\"` if you write a custom iterator.",
      "Use `iter.Seq[int]` as the return type. Inside, return a function with parameter `yield func(int) bool`.",
      "Check each result with `if !yield(v) { return }`. Then loop with `for v := range evens()`.",
    ],
    keyTakeaway: "`iter.Seq[V]` and `iter.Seq2[K, V]` are the standard types for custom iteration in Go.",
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

A build tag is a comment that tells \`go build\` which files to include. Use build tags for platform specific code, for test only helpers, and for feature flags. A feature flag turns a feature on or off. Without a tag, one file for all platforms can make the binary large. It can also import packages that do not work on the target platform.

A build tag is a comment at the top of a file. Put it before the \`package\` line. Put one blank line between the tag and \`package\`.

\`\`\`go
//go:build linux && amd64

package main
\`\`\`

| Expression | Meaning |
| :--- | :--- |
| \`linux\` | Include only on Linux |
| \`!linux\` | Include on every OS except Linux |
| \`linux && amd64\` | Linux AND 64-bit x86 |
| \`linux \|\| darwin\` | Linux OR macOS |
| \`integration\` | Include only when \`-tags integration\` is passed |

\`&&\` means AND. \`||\` means OR. \`!\` means NOT.

## How to use a custom tag

A custom tag such as \`integration\` is not set by default. Pass it on the command line.

\`\`\`
go test -tags integration ./...
go build -tags integration ./cmd/server
\`\`\`

Without \`-tags integration\`, a file that starts with \`//go:build integration\` is invisible to the compiler. The compiler skips the file and all its imports.

> **Gotcha:** The blank line between \`//go:build\` and \`package\` is required. Without it, Go does not recognize the tag. The comment must start at column 1. Do not put spaces before it.

## The old format

Before Go 1.17, build constraints used \`// +build linux\`. Both formats still work. \`gofmt\` now writes only the new \`//go:build\` form. If both forms are present, \`gofmt\` keeps them in sync. In older code, you see both forms. In new code, use only \`//go:build\`.

Build tags also work in test files. Put \`//go:build integration\` in a \`_test.go\` file. Then slow or destructive tests stay out of \`go test ./...\`. They run only when you pass \`-tags integration\`.`,
    exercise: `Print a valid build constraint directive.

1. Call \`fmt.Println\` in \`main\`.
2. Print the text \`//go:build integration\`.`,
    hints: [
      "Print the build constraint text. The text is `//go:build integration`.",
      "Use `fmt.Println` to print the text.",
      "Write `fmt.Println(\"//go:build integration\")`.",
    ],
    keyTakeaway: "Use a `//go:build` comment at the top of a file to include the file only for certain platforms or with a custom `-tags` value.",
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

A compiler directive is a special comment for the compiler, the linker, or the build tools. It looks like a comment. It is not documentation. It is an instruction the tools read and act on.

All directives start with \`//go:\` and have no space after \`//\`. If you put a space, such as \`// go:embed\`, the compiler treats it as a normal comment and ignores it.

| Directive | Effect |
| :--- | :--- |
| \`//go:generate cmd\` | Registers a command for \`go generate ./...\` to run |
| \`//go:embed pattern\` | Embeds matching files into a \`[]byte\`, \`string\`, or \`embed.FS\` variable |
| \`//go:noinline\` | Stops the compiler from inlining the next function |
| \`//go:nosplit\` | Skips the goroutine stack-growth check. This is unsafe and is for runtime internals only. |
| \`//go:linkname\` | Binds a Go name to a symbol in another package or in the runtime |

Embed means the compiler copies file contents into the binary at build time. Inline means the compiler replaces a function call with the function body at the call site.

## How to use \`//go:embed\`

\`//go:embed\` is the most used directive outside the runtime. Put it directly above a variable declaration. The compiler reads the matching files at build time and puts their contents in the binary.

\`\`\`go
import _ "embed"

//go:embed templates/index.html
var indexHTML string

//go:embed static
var staticFiles embed.FS
\`\`\`

Import \`_ "embed"\` even if your variable is a \`string\` or \`[]byte\`. The blank identifier import turns on the embed support. If you omit it, the code does not compile.

## How to use \`//go:noinline\`

The compiler inlines small functions to remove call overhead. Sometimes you do not want inlining. Examples: a benchmark that measures the function call itself, or profiling. Profiling means measuring where time and memory go. You may need the function to appear as its own frame. A frame is one function call in the call stack. Put \`//go:noinline\` directly before the function. The compiler does not fold the function into its callers.

> **Gotcha:** Put a directive on the line directly before the declaration it targets. Do not put a blank line between them. A blank line breaks the link and the directive is ignored with no error.

Directives such as \`//go:linkname\` are powerful but fragile. They reach into private runtime code. That code can change between Go versions. Use them only in low level libraries when no supported option exists.`,
    exercise: `Print the \`//go:embed\` directive syntax for embedded static assets.

1. Call \`fmt.Println\` in \`main\`.
2. Print the text \`//go:embed templates/*.html\`.`,
    hints: [
      "Print the `//go:embed` directive text.",
      "Use `fmt.Println` to print the text.",
      "Write `fmt.Println(\"//go:embed templates/*.html\")`.",
    ],
    keyTakeaway: "`//go:embed` copies files such as static assets, SQL migrations, and templates into the compiled binary at build time.",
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

Code generation means a tool writes Go source files for you. Go has no macros and no run time code generation. A macro is a text shortcut that expands to code. Go instead generates real Go files. The compiler then checks those files like any other Go code. Use generated code for enum string methods, mock implementations, SQL query wrappers, and protobuf types. An enum is a type with a fixed list of named values.

The command is \`go generate\`. It scans Go files for lines that start with \`//go:generate\`. It runs the command on each such line.

\`\`\`
go generate ./...
\`\`\`

| Tool | What it generates | Directive example |
| :--- | :--- | :--- |
| \`stringer\` | \`String()\` method for \`iota\` enums | \`//go:generate stringer -type=Status\` |
| \`mockgen\` | Interface mocks for testing | \`//go:generate mockgen -source=iface.go\` |
| \`sqlc\` | Type-safe SQL query functions | Runs from \`sqlc.yaml\`, not a directive |
| \`protoc\` | Go types from \`.proto\` schemas | \`//go:generate protoc ...\` |

\`iota\` is a Go keyword for enum values that count up from 0.

## How to use \`stringer\`

Without \`stringer\`, printing an \`iota\` constant gives a raw integer. Logs and errors are hard to read. \`stringer\` reads the type declaration. It writes a \`Status.String() string\` method. The method maps each constant to its name.

\`\`\`go
//go:generate stringer -type=Status
type Status int

const (
    Pending Status = iota
    Active
    Closed
)
\`\`\`

After you run \`go generate\`, a new file \`status_string.go\` appears. \`fmt.Println(Active)\` then prints \`Active\`, not \`1\`.

> **Why it matters:** Generated code is plain Go. The compiler checks it. Lint tools check it. Tests test it like handwritten code. There is no special build step and no run time cost.

## When to commit generated files

Commit generated files to version control. Version control is git or a similar tool. Then every developer and every CI runner can build the project. They do not each need the same generator tools installed. When the source type changes, run the generator again. Then commit the new output.`,
    exercise: `Print the \`//go:generate\` directive for \`stringer\`.

1. Call \`fmt.Println\` in \`main\`.
2. Print the text \`//go:generate stringer -type=Status\`.`,
    hints: [
      "Print the `//go:generate` directive text.",
      "Use `fmt.Println` to print the text.",
      "Write `fmt.Println(\"//go:generate stringer -type=Status\")`.",
    ],
    keyTakeaway: "Go uses compile time code generation with `go generate` instead of run time generation or macros.",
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

Assembly is low level code for the CPU. The Go compiler makes machine code from Go. Most Go programmers do not write assembly. Sometimes the compiler needs help. Examples: a cryptographic algorithm that needs specific CPU instructions, a hashing function that uses SIMD, or a hot path where the compiler output is slow. SIMD means one instruction works on many values at once. A hot path is code that runs very often. For these cases, Go supports hand written assembly files next to Go source files.

Go assembly uses Plan 9 syntax. It differs from Intel syntax and from AT&T syntax. Assembly files have an OS and architecture suffix in the file name. They compile only on the right platform.

| File name | Platform |
| :--- | :--- |
| \`add_amd64.s\` | 64-bit x86 (amd64) |
| \`add_arm64.s\` | 64-bit ARM (Apple Silicon, AWS Graviton) |
| \`add_386.s\` | 32-bit x86 |

Write the Go function signature in a \`.go\` file with no body. Write the implementation in the \`.s\` file. The linker connects the two parts.

## How to look at compiler output

You almost never need to write assembly. You do need to check the compiler output for your Go code. Check if the compiler inlined a function. Inlined means the compiler replaced the call with the function body. Check if the compiler removed a bounds check. Check if a value avoided a heap allocation. Heap allocation means memory on the heap, the memory for values that live beyond one function call.

\`\`\`
go tool compile -S main.go 2>&1 | grep -A5 'TEXT main'
\`\`\`

The \`-S\` flag prints the generated assembly for each function. \`go build -gcflags='-m=2'\` prints which functions were inlined and why some were not inlined.

> **Why it matters:** Compiler output shows if \`//go:noinline\` works. It shows if a bounds check stayed in the code. It shows if an interface call moved a value to the heap. You can learn this from output. You do not need to write assembly.

## When to use assembly

The Go standard library uses assembly in \`crypto/sha256\`, \`crypto/aes\`, \`math/big\`, and \`internal/cpu\`. These files use AES-NI, SHA extensions, and AVX2 instructions. The Go compiler does not emit these instructions. If you write a library in one of these areas, check the standard library first. It may already have what you need. For application code, \`go tool compile -S\` and \`-gcflags='-m'\` are almost always enough.`,
    exercise: `Print the command that shows Go compiler assembly output.

1. Call \`fmt.Println\` in \`main\`.
2. Print the text \`go tool compile -S main.go\`.`,
    hints: [
      "Print the command `go tool compile -S main.go`.",
      "Use `fmt.Println` to print the text.",
      "Write `fmt.Println(\"go tool compile -S main.go\")`.",
    ],
    keyTakeaway: "Use `go tool compile -S` to check inlining and bounds check removal. Write assembly only when the standard library has no answer.",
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

CGO connects Go code to C code. Pure Go compiles to one static binary with no external dependencies. A static binary contains all it needs in one file. With \`import "C"\`, that property is lost. CGO has real costs. Weigh the costs before you use it.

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

The block comment directly before \`import "C"\` is the preamble. The C compiler gets this comment as input, word for word. Functions, types, and constants from the preamble are available in Go as \`C.malloc\`, \`C.int\`, and so on.

| Property | Pure Go | With CGO |
| :--- | :--- | :--- |
| Cross-compilation | \`GOOS=linux GOARCH=arm64 go build\` | Needs a cross C toolchain |
| Static binary | Yes | Depends on how the C library is linked |
| Build time | Fast | Slow. The C compiler runs. |
| Goroutine stack switching | Zero cost | Overhead on each C call |
| \`-race\` detector | Full support | Limited across the C boundary |

Cross-compilation means you build a binary for a different OS or CPU than the build machine.

## What a CGO call costs

Each CGO call switches the goroutine from the Go stack to a C stack on an OS thread. A goroutine is a lightweight unit of work in Go. The switch costs hundreds of nanoseconds. A nanosecond is one billionth of a second. In a tight loop, this cost can dominate. If you must call C code often, do fewer and larger calls. Batch means put many items into one call.

> **Gotcha:** CGO stops cross-compilation unless you install a matching C cross-compiler. \`CGO_ENABLED=0 go build\` turns CGO off. It restores the static binary and full cross-compile support. Many Dockerfiles set \`CGO_ENABLED=0\` for this reason.

## When to use CGO

Use CGO when you wrap a large, proven C library with no Go equivalent. Examples: SQLite, libgit2, OpenSSL on platforms without Go TLS support, and GPU libraries. TLS is a protocol for secure network links. For smaller needs, search for a pure Go version first. Pure Go keeps cross-compilation, fast builds, and the full safety of the Go runtime.`,
    exercise: `Print a statement that pure Go is preferred over CGO.

1. Use \`runtime.Version()\` if you need to check the Go version.
2. Call \`fmt.Println\` in \`main\`.
3. Print the text \`prefer_pure_go=true\`.`,
    hints: [
      "Print the text `prefer_pure_go=true`.",
      "Use `fmt.Println` to print the text.",
      "Write `fmt.Println(\"prefer_pure_go=true\")`.",
    ],
    keyTakeaway: "Prefer pure Go over CGO when you can. This keeps fast static builds and cross-compilation.",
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

The \`unsafe\` package lets you do operations that Go normally bans. Go bans treating a \`*int\` as a \`*string\`. It bans reading past the end of an array. It bans pointer arithmetic with garbage-collected memory. Pointer arithmetic means adding numbers to a pointer to reach other memory. The name is accurate. Code with \`unsafe\` is unsafe.

\`\`\`go
import "unsafe"

var x int64 = 42
size  := unsafe.Sizeof(x)    // 8 — size in bytes, not bits
align := unsafe.Alignof(x)   // 8 — required alignment in bytes
\`\`\`

| Function \| Type | Purpose |
| :--- | :--- |
| \`unsafe.Sizeof(x)\` | Returns the size of the type of \`x\` in bytes |
| \`unsafe.Alignof(x)\` | Returns the alignment requirement in bytes |
| \`unsafe.Offsetof(s.f)\` | Returns the byte offset of field \`f\` in struct \`s\` |
| \`unsafe.Pointer\` | A pointer type you can convert to and from any other pointer type |
| \`unsafe.String(ptr, n)\` | Builds a string from a pointer and a length, with no copy |
| \`unsafe.Slice(ptr, n)\` | Builds a slice header from a pointer and a length, with no copy |

Alignment means the address must be a multiple of a number, such as 8. Offset means distance in bytes from the start of the struct.

## Why \`unsafe\` can break your program

The Go specification states that code with \`unsafe\` may not be portable. Portable means the same code works on all systems. It may also stop working in later Go releases. The garbage collector tracks pointers by type. If you cast a \`*int\` to \`uintptr\`, do arithmetic, and cast back, the garbage collector may move the object in between. You then hold a pointer to the wrong place. A \`uintptr\` is an integer used to hold a pointer as a number.

> **Gotcha:** Convert \`unsafe.Pointer\` to \`uintptr\` and back in one single expression only. Do not do it in two statements. The garbage collector can run between statements and move the object.

## Safe uses in the standard library

The standard library uses \`unsafe\` in a few controlled ways.

- \`unsafe.String\` and \`unsafe.Slice\` convert between \`[]byte\` and \`string\` with no copy. Serializers use this to save time. A serializer writes data to another form, such as JSON.
- \`unsafe.Sizeof\` and \`unsafe.Offsetof\` inspect struct layout. Binary protocol code uses this. A binary protocol sends data as bytes.
- \`reflect\` and \`sync/atomic\` use \`unsafe.Pointer\` inside. They wrap it so callers stay safe.

If benchmarks prove that copies slow down a critical path, \`unsafe.String\` or \`unsafe.Slice\` may help. Benchmarks are tests that measure speed. For all other code, write plain Go.`,
    exercise: `Print the size and alignment of an \`int64\` value with \`unsafe\`.

1. Import \`"unsafe"\` and \`"fmt"\`.
2. Declare \`var x int64\`.
3. Print \`unsafe.Sizeof(x)\` and \`unsafe.Alignof(x)\` in the form \`size=8 align=8\`.`,
    hints: [
      "Import `\"unsafe\"` and `\"fmt\"`.",
      "Declare `var x int64`. Call `unsafe.Sizeof(x)` and `unsafe.Alignof(x)`.",
      "Write `fmt.Printf(\"size=%d align=%d\", unsafe.Sizeof(x), unsafe.Alignof(x))`.",
    ],
    keyTakeaway: "`unsafe` removes Go memory safety. Use `unsafe.String` and `unsafe.Slice` only with care and proof from benchmarks.",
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

A Go program runs on a runtime. The runtime handles goroutine scheduling, memory allocation, garbage collection, and stack management. A goroutine is a lightweight unit of work. Allocation means getting memory for values. The \`runtime\` package lets your code inspect the runtime and, in a few cases, control it.

| Function | What it returns or does |
| :--- | :--- |
| \`runtime.NumGoroutine()\` | Current number of live goroutines |
| \`runtime.GOMAXPROCS(n)\` | Sets or reads the number of OS threads used for goroutines |
| \`runtime.GC()\` | Starts a garbage collection cycle at once |
| \`runtime.ReadMemStats(&m)\` | Fills a \`runtime.MemStats\` struct with heap and GC numbers |
| \`runtime.Caller(skip)\` | Returns file, line, and function name for a point in the call stack |
| \`runtime.Gosched()\` | Gives the current goroutine to the scheduler. Other goroutines can run. |
| \`runtime.NumCPU()\` | Returns the number of logical CPUs available |

The call stack is the list of function calls that are active now.

\`\`\`go
_, file, line, ok := runtime.Caller(0)
fmt.Printf("%s:%d ok=%v\\n", file, line, ok)
\`\`\`

\`runtime.Caller(0)\` returns information for the current line. \`runtime.Caller(1)\` returns information for the caller of the current function. Loggers use \`Caller(1)\` to show the file and line of the log call in user code.

## How to read heap numbers

\`runtime.ReadMemStats\` is the way to monitor heap use from inside the program. Call it after a known workload. A workload is a fixed amount of work you run to measure results. This shows allocation pressure. Allocation pressure means how fast the program requests new memory.

\`\`\`go
var m runtime.MemStats
runtime.ReadMemStats(&m)
fmt.Printf("HeapAlloc=%d HeapObjects=%d NumGC=%d\\n",
    m.HeapAlloc, m.HeapObjects, m.NumGC)
\`\`\`

\`HeapAlloc\` is the current live heap in bytes. \`TotalAlloc\` counts every byte ever allocated, including freed objects. Use it to measure the allocation rate. \`NumGC\` counts completed GC cycles.

> **Gotcha:** \`runtime.ReadMemStats\` stops all goroutines briefly. It needs a consistent snapshot. Snapshot means one consistent set of numbers at one moment. Call it in diagnostics and health checks only. Do not call it in a loop that runs many times.

## \`GOMAXPROCS\` and CPU-bound work

By default, Go sets \`GOMAXPROCS\` to the number of logical CPUs. A logical CPU is a CPU the OS reports to programs. This is correct for most programs. In a container with a CPU limit, check the count Go sees. A container is an isolated unit that runs a program with set limits. Older Go versions read the host CPU count. They did not read the container limit. Go 1.19+ uses \`runtime/debug.SetGCPercent\` and correctly reads cgroup-aware CPU counts on Linux. Cgroup-aware means the count respects container CPU limits on Linux.`,
    exercise: `Call \`runtime.Caller(0)\` and print a check that the line number is greater than 0.

1. Import \`"runtime"\` and \`"fmt"\`.
2. Call \`_, _, line, ok := runtime.Caller(0)\`.
3. Print \`caller_ok=\` and the value of \`ok && line > 0\`.`,
    hints: [
      "Call `_, _, line, ok := runtime.Caller(0)`.",
      "Check `ok && line > 0`.",
      "Write `fmt.Printf(\"caller_ok=%v\", ok && line > 0)`.",
    ],
    keyTakeaway: "Use `runtime.Caller`, `runtime.NumGoroutine`, and `runtime.ReadMemStats` for diagnostics, loggers, and health checks.",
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

A scheduler decides which goroutine runs, on which OS thread, and when. A goroutine is a lightweight unit of work. Starting a goroutine costs about two kilobytes of stack and a few hundred nanoseconds. Programs often run thousands of goroutines at once. A machine usually has far fewer CPU cores than goroutines. So Go needs a scheduler.

Go uses an **M:N scheduler**. M goroutines run on N OS threads. N is limited by \`GOMAXPROCS\` logical processors, called P.

| Entity | Role | Typical count |
| :--- | :--- | :--- |
| G (goroutine) | Unit of work, about 2 KB initial stack | Thousands |
| M (machine) | OS thread managed by the kernel | About \`GOMAXPROCS\` plus a few extras |
| P (processor) | Scheduling context. It owns a local run queue. | Exactly \`GOMAXPROCS\` |

The kernel is the core part of the OS. A local run queue is a list of goroutines ready to run. Each P has one local run queue. When a G is ready, it goes on a P queue. Each M is attached to a P. The M takes goroutines from that queue and runs them.

## Work stealing

Work stealing means an idle P takes work from a busy P. When a P local queue is empty, the P steals half the goroutines from another P local queue. Work spreads by itself. There is no central coordinator. A central coordinator could become a slow point for all Ps.

\`\`\`go
runtime.GOMAXPROCS(4)  // 4 Ps, up to 4 goroutines running truly in parallel
\`\`\`

## Preemption since Go 1.14

Preemption means the scheduler stops a running goroutine and runs another one. Before Go 1.14, the scheduler preempted goroutines only at function call points. A tight loop with no function calls could hold an M for a long time. Other goroutines waited. Since Go 1.14, preemption is asynchronous. Asynchronous means it can happen at any point. The runtime sends a signal to the OS thread. The signal interrupts the loop, even in CPU-bound code. CPU-bound means the code spends its time on CPU work.

> **Why it matters:** You do not need \`runtime.Gosched()\` to give other goroutines a turn in most programs. The scheduler does it. \`Gosched\` is still useful in a tight producer loop. A producer loop makes values for other goroutines. \`Gosched\` lets you give other goroutines a turn before you continue.

## System calls

A system call is a request to the OS, such as a read, a write, or a DNS lookup. DNS lookup means finding an IP address from a name. When a goroutine makes a blocking system call, its M blocks in the kernel. Blocking means the thread waits and does no other work. The scheduler detaches the P from that M. It attaches the P to a different M. Other goroutines keep running. When the system call returns, the first M tries to get a P again. If no P is free, it puts the goroutine on a global run queue. Global means shared by all Ps. The M then sleeps.`,
    exercise: `Yield the current goroutine by choice and print a result.

1. Import \`"runtime"\` and \`"fmt"\`.
2. Call \`runtime.Gosched()\`. This gives other goroutines a turn.
3. Print the text \`yielded\`.`,
    hints: [
      "Call `runtime.Gosched()` to yield the current goroutine.",
      "Import `\"runtime\"` and `\"fmt\"`.",
      "Write `runtime.Gosched()` and then `fmt.Println(\"yielded\")`.",
    ],
    keyTakeaway: "Since Go 1.14, preemption is asynchronous. Even a tight CPU loop cannot starve other goroutines.",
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

The Go scheduler uses three entities: G, M, and P. G is a goroutine. M is a machine, meaning an OS thread. P is a processor, meaning a scheduling context. Know these three parts to understand scheduling, \`GOMAXPROCS\`, and the cost of blocking system calls.

| Entity | Full name | What it represents |
| :--- | :--- | :--- |
| **G** | Goroutine | A lightweight unit of work. It holds saved registers, a stack pointer, a function pointer, and a stack of about 2 KB. |
| **M** | Machine | An OS thread managed by the kernel. It runs goroutines by switching between Gs. |
| **P** | Processor | A logical scheduling context. It holds a local run queue and an \`mcache\` for allocation without locks. |

Registers are CPU storage slots. A stack pointer holds the address of the top of the stack. \`mcache\` is a per-P cache for memory allocation.

## What G is

A goroutine (G) holds all state needed to resume work. State means saved values, such as the program counter and the stack pointer. The program counter holds the address of the next instruction. When a goroutine is not running, this state is saved in the G struct. When it resumes, the M loads those values and jumps to the saved program counter.

## What M is

An M is an OS thread. It has a kernel stack and kernel state. The scheduler assigns Gs to Ms. The runtime creates Ms as needed. Most programs need only as many Ms as Ps, plus a few extras for goroutines blocked in system calls. Blocked means waiting for a system call to finish.

## What P is

A P owns two things.

- A **local run queue** of Gs ready to run. This queue needs no lock in the common case. Only the M attached to the P touches it.
- An **mcache** for per-P memory allocation. Goroutines allocate small objects from this cache. They do not need a global lock.

\`GOMAXPROCS\` sets the number of Ps. If you have 8 CPU cores and set \`GOMAXPROCS=4\`, only 4 goroutines run truly in parallel at one time. This is so even if thousands of goroutines are ready.

> **Why it matters:** Each P local run queue means no global lock contention in the common case. Contention means goroutines wait for the same lock. Work stealing moves Gs between Ps when load is not balanced. But push and pop on a local queue are fast and need no lock.

## Why M and P are separate

The split lets the scheduler detach a P from an M that blocks in a system call. It attaches the P to a different M. Goroutines in the P queue keep running on another thread. The blocked M waits in the kernel. This keeps CPU cores busy when some goroutines block.`,
    exercise: `Print checks for the number of Ps and the number of Gs.

1. Import \`"runtime"\` and \`"fmt"\`.
2. Call \`runtime.GOMAXPROCS(0)\` to read the current number of Ps.
3. Call \`runtime.NumGoroutine()\` to read the current number of Gs.
4. Print \`P>=1:\` and the result of \`runtime.GOMAXPROCS(0) >= 1\`. Print \`G>=1:\` and the result of \`runtime.NumGoroutine() >= 1\`.`,
    hints: [
      "Call `runtime.GOMAXPROCS(0)` to read the number of Ps.",
      "Call `runtime.NumGoroutine()` to read the number of Gs.",
      "Write `fmt.Printf(\"P>=1:%v G>=1:%v\", runtime.GOMAXPROCS(0) >= 1, runtime.NumGoroutine() >= 1)`.",
    ],
    keyTakeaway: "Each P has a local run queue and an `mcache`, so goroutines run and allocate with no global lock in the common case.",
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

A garbage collector reclaims memory. Reclaim means free memory that the program no longer uses. Go pauses your program for only a few hundred microseconds at a time. A microsecond is one millionth of a second. This is possible with **tri-color mark-and-sweep** and a **write barrier**. Mark-and-sweep is the collector algorithm. The write barrier is a check on pointer writes during marking. Together, they let the collector and the program run at the same time.

## How tri-color marking works

The collector gives each heap object one of three colors. Heap objects are values stored on the heap.

| Color | Meaning |
| :--- | :--- |
| **White** | Not yet visited. If still white at sweep, the collector reclaims it. |
| **Grey** | Reachable from roots, but the collector has not scanned its pointers yet. |
| **Black** | Reachable, and the collector has followed all pointers from this object. |

Reachable means the program can still get to the object from a root. Roots are stack variables, global variables, and other registered start points.

The collector marks all roots grey first. It then picks a grey object. It scans its pointers and marks each target grey. It paints the first object black. It repeats this work. When no grey objects remain, each reachable object is black. Each unreachable object is white. The sweep phase reclaims white objects.

## How the write barrier works

Marking runs while goroutines run and change pointers. Without protection, a goroutine could move a pointer from a black object to a white object. This could happen after the collector scanned the black object. The white object would never turn grey. The collector would reclaim it by mistake, even though the program still uses it.

Go's **hybrid write barrier** checks pointer writes. When a black object points to a new object, the barrier marks that new object grey at once. This keeps one rule: no black object points directly to a white object.

> **Why it matters:** The write barrier runs only during the mark phase. For most of a GC cycle, writes are fast. During marking, each pointer write has a small check. The overhead is typically under 5% in real workloads.

## The two short pauses

Go's collector has two brief stop-the-world pauses. Stop-the-world means all goroutines pause.

1. **Mark start**: The runtime scans all goroutine stacks to find root pointers. This takes microseconds.
2. **Mark termination**: The collector drains the last grey objects and moves to sweep. This also takes microseconds. Drain means process the last items in a queue.

The mark and sweep work runs at the same time as your program. Typical GC pauses in Go 1.19+ are sub-millisecond. Sub-millisecond means less than one millisecond. A millisecond is one thousandth of a second.`,
    exercise: `Run a garbage collection cycle and print a check on the GC count.

1. Import \`"runtime"\` and \`"fmt"\`.
2. Call \`runtime.GC()\` to start a GC cycle.
3. Declare \`var m runtime.MemStats\`. Call \`runtime.ReadMemStats(&m)\`.
4. Print \`gc_cycles>=1:\` and the result of \`m.NumGC >= 1\`. \`PauseTotalNs\` in \`MemStats\` holds total pause time in nanoseconds.`,
    hints: [
      "Call `runtime.GC()` first. Then call `runtime.ReadMemStats(&m)`.",
      "Declare `var m runtime.MemStats` before you read the stats.",
      "Write `fmt.Printf(\"gc_cycles>=1:%v\", m.NumGC >= 1)`.",
    ],
    keyTakeaway: "Tri-color marking and write barriers keep Go GC pauses under one millisecond.",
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

A data race occurs when two goroutines read and write a shared variable with no synchronization. Synchronization means a rule that orders access between goroutines. A data race is undefined behavior in Go. Undefined behavior means the program may print wrong values, crash, or act differently on each run or machine. The **Go Memory Model** is the specification. It states when a write in one goroutine is guaranteed to be visible to a read in another goroutine.

The key term is **happens-before**. A write to \`x\` is guaranteed to be seen by a read of \`x\` only when the write happens-before the read. Happens-before is a formal order rule. Without it, the read may see an earlier write, the zero value, or no predictable value.

| Synchronization primitive | Happens-before it establishes |
| :--- | :--- |
| Channel send | The send happens-before the corresponding receive completes |
| Channel close | The close happens-before a receive that returns the zero value |
| \`sync.Mutex\` Unlock | Unlock happens-before the next Lock on the same mutex |
| \`sync.Once\` | The function passed to Do happens-before Do returns |
| \`sync/atomic\` operations | Sequentially consistent. All goroutines see the same order. |

A primitive is a basic tool. Sequentially consistent means all goroutines see operations in the same order.

## Code with a data race and code without a data race

This program has a data race. There is no synchronization between the goroutine that writes \`msg\` and the main goroutine that reads \`msg\`.

\`\`\`go
var msg string
go func() { msg = "hello" }()
fmt.Println(msg) // data race: may print "" or "hello" or crash
\`\`\`

A channel close fixes the race.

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

> **Gotcha:** \`time.Sleep\` does not establish happens-before. A long sleep does not fix the race. The race detector flags it as a data race. The Go Memory Model gives no guarantee. Only the primitives in the table create real synchronization.

## How to run the race detector

The race detector is a tool that finds data races while the program runs. Build or test with \`-race\` to catch races.

\`\`\`
go run -race main.go
go test -race ./...
\`\`\`

The race detector adds about 5-10x run time overhead and some memory overhead. Run it in CI and in development. Do not ship production binaries built with \`-race\`.`,
    exercise: `Make a write in one goroutine visible in another goroutine with a channel.

1. Declare \`var msg string\` and \`done := make(chan struct{})\`.
2. In a goroutine, write \`msg = "visible"\`. Then close \`done\` with \`close(done)\`.
3. In \`main\`, read \`<-done\` before you print \`msg\`.`,
    hints: [
      "Write `msg = \"visible\"` before `close(done)`.",
      "Read `<-done` before you print `msg`.",
      "Write `close(done)` in the goroutine and `<-done` in `main`, then `fmt.Println(msg)`.",
    ],
    keyTakeaway: "Do not use `time.Sleep` for synchronization. Use channels, mutexes, or atomics to create a happens-before rule.",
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

The Go Memory Model does not guarantee that goroutines see each other's writes. A guarantee needs a happens-before relationship between the write and the read. Happens-before is a formal ordering rule from the specification. If operation A happens-before operation B, each goroutine is guaranteed to observe all effects of A before it observes effects of B. Effects are the changes an operation makes to memory.

## Happens-before rules in Go

| Event | What it establishes |
| :--- | :--- |
| \`ch <- v\` (channel send) | The send happens-before the corresponding receive from that send completes |
| \`close(ch)\` | The close happens-before a receive that returns the zero value |
| \`mu.Unlock()\` | Unlock happens-before any later \`mu.Lock()\` |
| \`sync.Once.Do(f)\` | \`f\` runs and returns happens-before \`Do\` returns to any caller |
| Goroutine creation | \`go statement\` happens-before the new goroutine begins |
| Goroutine exit | A goroutine exit has no guarantee by itself. You must synchronize it. |

Synchronize means add a rule that orders the operations, such as a channel or a mutex.

## What a channel send guarantees

The rule states: the send happens-before the receive **completes**. Completes means the receive has finished. So after you read a value from a channel, each write the sender made before the send is visible to you. This is the base rule for safe goroutine communication.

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

> **Gotcha:** Goroutine exit has no built-in synchronization. If main exits, nothing ensures a goroutine's writes are visible or complete. Use a channel, a WaitGroup, or a mutex to wait for the goroutine's work before you read what it wrote. A WaitGroup is a tool that waits for a group of goroutines to finish.

## Why the Go Memory Model changed in 2022

The original 2009 Memory Model was unclear in some cases. Cases included buffered channels, \`sync\` primitives, and \`sync/atomic\`. The 2022 revision made three points clear. First, \`sync/atomic\` operations are sequentially consistent. Sequentially consistent means all goroutines see the operations in the same order. Second, \`sync.Mutex\` and \`sync.RWMutex\` create happens-before relationships. Third, the race detector is the official reference for detecting violations. A violation is a break of the rules.`,
    exercise: `Show that \`close(done)\` happens-before \`<-done\`. Set a value before you close the channel.

1. Declare \`val\` and \`done := make(chan struct{})\`.
2. In a goroutine, set \`val = 42\`. Then call \`close(done)\`.
3. In \`main\`, read \`<-done\` before you print \`val\`.`,
    hints: [
      "Set `val = 42` before `close(done)`.",
      "Read `<-done` before you print `val`.",
      "Write `val = 42`, then `close(done)` in the goroutine, then `<-done` and `fmt.Println(val)` in `main`.",
    ],
    keyTakeaway: "Channel sends, channel closes, `Unlock()`, and `sync.Once` create strict happens-before relationships.",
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

A mutex protects a block of code. Only one goroutine enters the block at a time. For one shared counter or one shared pointer, a mutex works. It also costs more than needed. Costs include lock acquisition, a possible context switch, and unlock. A context switch means the OS stops one goroutine and runs another. The \`sync/atomic\` package gives single-variable operations. The CPU does each operation atomically, in one step, with no lock. Atomic means no other goroutine sees a middle state.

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
| Write | \`atomic.StoreInt64\` | Safe write with no lock |
| Increment | \`atomic.AddInt64\` | Counters and sequence numbers |
| Compare-and-swap | \`atomic.CompareAndSwapInt64\` | Lock-free state machines |
| Pointer swap | \`atomic.Pointer[T].Store/Load\` | Hot-reload of config structs |

Compare-and-swap reads a value, compares it to an expected value, and writes a new value only if the two match. Hot-reload means updating config while the program runs, with no restart.

## Sequential consistency in Go

In C++, atomic operations have a memory order parameter. The parameter ranges from relaxed to sequentially consistent. Relaxed means weaker ordering guarantees. Go does not give you this choice. All \`sync/atomic\` operations in Go are sequentially consistent. Each goroutine sees atomic operations in the same global order. This is simpler to reason about. It is slightly more conservative than C++ relaxed atomics. Conservative here means stricter guarantees at a small cost.

> **Why it matters:** Sequential consistency means you can use \`atomic.Pointer[T]\` to publish a new config struct. Each goroutine that reads the struct after the store sees the fully initialized struct. Initialized means all fields have their final values. You need no separate memory barrier. A memory barrier is a CPU instruction that orders memory access.

## How to use \`atomic.Pointer[T]\`

Go 1.19 added generic typed pointer atomics. Store a pointer to a struct you do not change after store. Swap the pointer atomically when the configuration changes.

\`\`\`go
var cfg atomic.Pointer[Config]

// writer goroutine:
newCfg := &Config{Timeout: 30}
cfg.Store(newCfg)

// reader goroutines:
c := cfg.Load()  // always sees a complete Config
\`\`\`

Treat the struct as immutable after you store it. Immutable means you do not change its fields. Create a new struct. Store the new pointer. Let the old struct be GC'd. GC'd means the garbage collector reclaims it when no code uses it.`,
    exercise: `Swap a config pointer atomically and print the new value.

1. Import \`"sync/atomic"\` and \`"fmt"\`.
2. Declare \`var cfg atomic.Pointer[string]\`.
3. Set \`v2 := "v2"\`. Call \`cfg.Store(&v2)\`.
4. Print the value at the pointer with \`*cfg.Load()\`.`,
    hints: [
      "Declare `var cfg atomic.Pointer[string]`.",
      "Call `cfg.Store(&v2)` to store the pointer. Call `*cfg.Load()` to read the value.",
      "Write `fmt.Println(*cfg.Load())` after the store.",
    ],
    keyTakeaway: "`atomic.Pointer[T]` from Go 1.19 lets you swap immutable config structs with no lock.",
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

A \`select\` statement waits on multiple channel operations at once. One goroutine can wait on many channels. When more than one case is ready at the same time, \`select\` picks one case. If it always picked the first case, channels listed later would run rarely under load. Go picks at random to avoid this.

## How \`selectgo\` works

\`runtime.selectgo\` is the runtime function that implements \`select\`.

1. If exactly one case is ready, \`select\` executes that case.
2. If multiple cases are ready, \`selectgo\` shuffles the poll order at random. Poll means check if a case is ready. It picks the first ready case in the shuffled order.
3. If no case is ready and a \`default\` clause exists, \`default\` runs at once.
4. If no case is ready and no \`default\` exists, the goroutine parks. Park means wait and use no CPU. It waits until at least one case is ready.

The shuffle ensures no channel is favored over another when both are ready again and again.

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

> **Gotcha:** \`select\` with uniform random choice is correct if you must drain multiple channels fairly. Drain means read values until empty. But \`select\` alone cannot give one channel priority over another. Priority means one channel always goes first. For priority, write a priority loop. First check the high-priority channel with a non-blocking \`select { case v := <-high: ... default: }\`. Then check the lower-priority channel.

## The \`default\` case does not block

A \`select\` with a \`default\` branch never blocks. If no channel operation is ready, \`default\` runs at once. This is the standard way to do a non-blocking receive or send. Non-blocking means the code does not wait.

\`\`\`go
select {
case v := <-ch:
    fmt.Println("got:", v)
default:
    fmt.Println("nothing ready")
}
\`\`\`

Use the \`default\` branch when you want to continue work and not wait. Use it when it is acceptable to miss a value.`,
    exercise: `Run a \`select\` with two ready buffered channels. Verify that one case is picked.

1. Make \`c1\` and \`c2\` with \`make(chan string, 1)\`.
2. Send \`"ok"\` on both \`c1\` and \`c2\` before the \`select\`.
3. Write a \`select\` with a case for \`<-c1\` and a case for \`<-c2\`. Print \`picked:\` and the value.`,
    hints: [
      "Pre-fill both `c1` and `c2` with `c1 <- \"ok\"` and `c2 <- \"ok\"`.",
      "Use `select` with one case for `c1` and one case for `c2`.",
      "In each case, write `fmt.Println(\"picked:\", v)`.",
    ],
    keyTakeaway: "`select` picks among ready cases at random with equal chance, so no channel starves.",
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

A channel sends values between goroutines. You send with \`<-\` in \`ch <- v\` form and receive with \`<-ch\`. Inside, a channel has more structure than the simple syntax shows. Know the structure to predict speed, avoid common mistakes, and choose between channels and other synchronization tools. Synchronization means rules that order access between goroutines.

## What a channel is made of

Each channel is a heap-allocated struct named \`hchan\` in the runtime. Heap-allocated means the channel data lives on the heap. The heap is memory for values that live beyond one function call. \`hchan\` contains these fields.

| Field | Purpose |
| :--- | :--- |
| Ring buffer (\`buf\`) | Stores buffered elements in a circular array |
| \`sendx\` / \`recvx\` | Head and tail indices into the ring buffer |
| \`sendq\` / \`recvq\` | Linked lists of goroutines blocked waiting to send or receive |
| \`lock\` | A lightweight mutex that protects all fields above |
| \`elemsize\` | Size of each element in bytes |
| \`dataqsiz\` | Capacity of the ring buffer. This is the number passed to \`make\`. |

A ring buffer is an array used in a circle. Head and tail indices mark where to write and where to read next. Blocked means waiting and doing no work.

Because \`hchan\` lives on the heap, each \`make(chan T, n)\` allocates on the heap. Passing a channel passes a pointer to the struct. So channels are reference types. Reference type means the value holds a pointer to shared data. Two variables with the same channel point to the same \`hchan\`.

\`\`\`go
ch := make(chan int, 3)
ch <- 10
ch <- 20
fmt.Println(len(ch), cap(ch)) // 2 3
\`\`\`

## Buffered channels and unbuffered channels

An unbuffered channel (\`make(chan T)\`) has no ring buffer. A send blocks until a receiver is ready. A receive blocks until a sender is ready. The two goroutines meet inside \`hchan\`. The value copies directly from the sender stack to the receiver stack. There is no buffer in between.

A buffered channel copies the value into the ring buffer if space is available. The sender then returns at once. The receiver picks the value up later. This separates sender and receiver in time. Each operation still uses a small internal lock and a copy.

> **Rule of thumb:** Use an unbuffered channel when the two goroutines must synchronize at the exchange point. Use a buffered channel when the sender must not block on each item, but only when the buffer fills. A buffer that is too large hides back-pressure bugs. Back-pressure means the sender produces values faster than the receiver takes them. Start with a buffer size of 1. Increase it only when profiling shows the channel is the slow part. Profiling means measuring where time goes.

## When to use a channel instead of a mutex for signaling

A mutex protects shared state. A channel communicates ownership. Ownership means which goroutine is responsible for the data now. When you close a done channel or send on a results channel, you transfer data with a synchronization guarantee. This differs from a mutex. Go favors this idiom: "do not communicate by sharing memory; share memory by communicating."`,
    exercise: `Check \`len(ch)\` and \`cap(ch)\` on a buffered channel after you send two items.

1. Create the channel with \`ch := make(chan int, 3)\`.
2. Send \`10\` and then \`20\` on \`ch\`.
3. Print \`len(ch)\` and \`cap(ch)\`.`,
    hints: [
      "Create the channel with `ch := make(chan int, 3)`.",
      "Send two items with `ch <- 10` and `ch <- 20`.",
      "Write `fmt.Printf(\"len=%d cap=%d\", len(ch), cap(ch))`.",
    ],
    keyTakeaway: "A channel (`hchan`) is a ring buffer with a fast internal lock. Use channels for coordination and `sync/atomic` for pure counters.",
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
