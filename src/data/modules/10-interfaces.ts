import type { Lesson } from "@/types/curriculum";

export const MODULE_10_LESSONS: Lesson[] = [
  {
    id: "10-01",
    moduleId: "10-interfaces",
    title: "Introduction to Interfaces",
    slug: "introduction-to-interfaces",
    explanationMarkdown: `# Introduction to Interfaces

An interface is a list of method signatures. It has no fields. It has no method bodies. A concrete type is a normal type, such as a struct. A concrete type holds data. It also provides methods. Any concrete type that has all the methods in the interface can be used where the interface is expected. You do not need a \`switch\` for each new concrete type.

| Piece | Code | What it does |
| :--- | :--- | :--- |
| Interface | \`type Speaker interface { Speak() string }\` | lists the required method |
| Concrete type | \`type Dog struct{}\` | holds the data |
| Method | \`func (d Dog) Speak() string { return "Woof!" }\` | provides the method |
| Interface value | \`var s Speaker = Dog{}\` | pairs the two |

\`\`\`go
type Speaker interface {
	Speak() string
}

type Dog struct{}

func (Dog) Speak() string { return "Woof!" }

var s Speaker = Dog{}
fmt.Println(s.Speak()) // Woof!
\`\`\`

## What an interface holds

\`Speaker\` has no fields. It has no method bodies. The interface describes the call. The concrete type provides the method body and the data.

When you assign \`Dog{}\` to \`s\`, Go checks the methods at that point. If \`Dog\` does not have \`Speak\`, the code does not compile. If \`Dog\` has \`Speak() (string, error)\` instead of \`Speak() string\`, the code also does not compile. You get the error at build time.

## How a type joins an interface

Go has no \`implements\` keyword. \`Dog\` does not mention \`Speaker\`. \`Dog\` fits because it has the method. You can write an interface for a type you do not own. This includes types in the standard library.

You cannot see from \`type Dog struct{}\` which interfaces \`Dog\` fits. You must read the methods on \`Dog\` to know.

## What the caller uses

In \`main\`, the only type you name is \`Speaker\`. The code calls \`s.Speak()\`. The code does not need to know the concrete type. You can use a \`Cat\` value instead of a \`Dog\` value. \`main\` still compiles if \`Cat\` has \`Speak() string\`.

You lose direct access to the other fields and methods of the concrete type. You can change the method body without editing the caller.

> **Why it matters:** A test can pass a fake speaker. The fake speaker returns a fixed string. The test needs no database. It needs no network. It needs no file. The code under test sees the same method call. The test stays fast and gives the same result each time.

## Where to write the interface

Write the interface where it is used. Do not write it where the concrete type is defined. \`main\` needs one thing: a sound. So \`Speaker\` has one method. If a second caller also needs a name, that caller can declare its own small interface.

When a second type must make the same call, write the interface at the call site. List only the methods that caller uses. Leave the concrete types as concrete types.`,
    exercise: `Write this code:

1. Keep \`Speaker\` as the only type the caller names. \`Speaker\` lists one method that returns a string.
2. Write the method on \`Dog\`. Use \`Dog\` as the receiver. Return \`"Woof!"\`.
3. Store a \`Dog\` value in a \`Speaker\` variable.
4. Print the result of \`s.Speak()\`.

Before you run the code, write what \`s.Speak()\` returns. Write why the compiler accepts the assignment. Then compare your answer with the output.

\`\`\`
Expected output:
Woof!
\`\`\``,
    hints: [
      "Use an interface. An interface lists method signatures with no bodies. A type fits when it has every listed method with the same signature.",
      "Write the method with a receiver: `func (Dog) Speak() string { return \"Woof!\" }`.",
      "Write `var s Speaker = Dog{}`. Write `fmt.Println(s.Speak())`. This prints `Woof!`.",
    ],
    keyTakeaway:
      "An interface lists required methods and holds no data, and a type fits it when it has those methods.",
    starterCode: `package main

import "fmt"

type Speaker interface{ Speak() string }
type Dog struct{}

func (Dog) Speak() string { return "Woof!" }

func main() {
	var s Speaker = Dog{}
	fmt.Println(s.Speak())
}
`,
    solutionCode: `package main

import "fmt"

type Speaker interface{ Speak() string }
type Dog struct{}

func (Dog) Speak() string { return "Woof!" }

func main() {
	var s Speaker = Dog{}
	fmt.Println(s.Speak())
}
`,
    tests: [{ id: "t1", description: "Prints Woof!", type: "stdout_exact", expected: "Woof!" }],
  },
  {
    id: "10-02",
    moduleId: "10-interfaces",
    title: "Interface Declaration",
    slug: "interface-declaration",
    explanationMarkdown: `# Interface Declaration

An interface declaration defines the methods a type must have. You write the method list once. You give the list a name. Go checks each type against that list. The caller uses the interface name. The caller does not name a concrete formatter type. You can add a new formatter type without changing the caller.

| Part | Example | Notes |
| :--- | :--- | :--- |
| Keyword | \`interface\` | after \`type Name\` |
| Method set | \`Format(s string) string\` | names and results must match |
| Body | \`{ }\` | signatures only, never code |

\`\`\`go
type Formatter interface {
	Format(s string) string
}

type UpperFormatter struct{}

func (UpperFormatter) Format(s string) string {
	return strings.ToUpper(s)
}
\`\`\`

## What an interface declaration contains

An interface method has no body. The line ends at the return type. An interface does no work. It only lists the calls that are allowed.

Go compares the full signature. Go compares the method name. Go compares the parameter types. Go compares the result types. Go compares the order of the results. Parameter names do not matter. \`Format(text string) string\` and \`Format(s string) string\` are the same method. \`Format(string) (string, error)\` is a different method. A type with only \`Format(string) (string, error)\` does not satisfy \`Formatter\`.

## How to name an interface

The standard library uses short names that end in \`-er\`: \`Reader\`, \`Writer\`, \`Closer\`, \`Stringer\`. The name tells the reader the method. \`Formatter\` suggests \`Format\`. \`Saver\` suggests \`Save\`.

Do not use names such as \`IUserService\` or \`AbstractFormatter\`. Go has no prefix convention for interfaces. Name the action the type does.

## Where to declare the interface

A package that provides a formatter should usually export the concrete type. The code that calls the formatter should declare the interface. Each caller lists only the methods it needs. Adding a new method to the concrete type does not break callers.

If you export an interface, other code can depend on it. Adding a method to a published interface breaks every type outside your module that implements it. That break can happen in a minor release.

> **Gotcha:** \`interface{}\` has no required methods. Every type satisfies \`interface{}\`. \`interface{}\` is the same as \`any\`. It does not give the caller a useful guarantee about the value.

## How small to start

Start with the one method you call now. A one-method interface is easy to implement. It is easy to fake in a test. You can widen it later at the call site.

\`\`\`go
var f Formatter = UpperFormatter{}
fmt.Println(f.Format("go")) // GO
\`\`\`

The variable \`f\` has interface type \`Formatter\`. The value inside it is an \`UpperFormatter\`. Later lessons explain the two parts of an interface value. Later lessons also explain how to check the concrete type at runtime.

Declare the smallest interface the caller needs. For a one-method interface, use the method name plus \`-er\`.`,
    exercise: `Write this code:

1. Declare \`Formatter\` with one method. The method is \`Format\`. It takes a string. It returns a string.
2. Implement \`Format\` on \`UpperFormatter\`. Use \`strings.ToUpper\` in the method body.
3. Store an \`UpperFormatter\` value in a \`Formatter\` variable.
4. Print \`f.Format("go")\`.

Write signatures only in the interface. Only the concrete type does work.

\`\`\`
Expected output:
GO
\`\`\``,
    hints: [
      "Use an interface declaration. It lists method signatures only. The concrete type supplies the method body.",
      "Write `type Formatter interface { Format(s string) string }`. Write `func (UpperFormatter) Format(s string) string { return strings.ToUpper(s) }`.",
      "Write `var f Formatter = UpperFormatter{}`. Write `fmt.Println(f.Format(\"go\"))`. This prints `GO`.",
    ],
    keyTakeaway:
      "Declare the smallest interface the caller needs, and name a one-method interface with the method name plus `-er`.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type Formatter interface {
	Format(s string) string
}

type UpperFormatter struct{}

func (UpperFormatter) Format(s string) string { return strings.ToUpper(s) }

func main() {
	var f Formatter = UpperFormatter{}
	fmt.Println(f.Format("go"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type Formatter interface {
	Format(s string) string
}

type UpperFormatter struct{}

func (UpperFormatter) Format(s string) string { return strings.ToUpper(s) }

func main() {
	var f Formatter = UpperFormatter{}
	fmt.Println(f.Format("go"))
}
`,
    tests: [{ id: "t1", description: "Prints GO", type: "stdout_exact", expected: "GO" }],
  },
  {
    id: "10-03",
    moduleId: "10-interfaces",
    title: "Implementing Interfaces",
    slug: "implementing-interfaces",
    explanationMarkdown: `# Implementing Interfaces

A type implements an interface when it has every method in the interface with the exact same signature. You can add one line next to the type to check this on every build. The compiler checks the line each time the code builds. If a method changes, the build fails at that line.

| Interface method | Implementation | Satisfies? |
| :--- | :--- | :--- |
| \`Save(data string) error\` | \`func (f *FileSaver) Save(data string) error\` | yes |
| \`Save(data string) error\` | \`func (f *FileSaver) Save(data string)\` | no, missing result |
| \`Save(data string) error\` | \`func (f *FileSaver) Save(d string) error\` | yes, names may differ |

## What must match

You do not declare that a type implements an interface. Go checks the methods at the assignment. The method name must match. The parameter types must match. The result types must match. Parameter names do not affect the check. Parameter names are only for reading.

Result types must match exactly. If the interface says \`error\` and the method returns \`*MyError\`, the type does not satisfy the interface. The signature must match. It is not enough for the result to be convertible.

## Common mistake: value and pointer receivers

The method set is the list of methods a type has. The method set of \`*FileSaver\` includes methods defined on \`FileSaver\` and methods defined on \`*FileSaver\`. The method set of \`FileSaver\` includes only methods with a value receiver.

If \`Save\` has a pointer receiver, \`*FileSaver\` satisfies \`Saver\`. \`FileSaver\` does not satisfy \`Saver\`. Assigning a \`FileSaver\` value gives you this error:

\`\`\`
cannot use FileSaver{} (value of type FileSaver) as Saver value:
	FileSaver does not implement Saver (method Save has pointer receiver)
\`\`\`

Read the last line of the error first. It names the exact problem.

## How to check at build time

Add this line next to the type:

\`\`\`go
var _ Saver = (*FileSaver)(nil)
\`\`\`

\`_\` is the blank identifier. You never use the variable. \`(*FileSaver)(nil)\` is a typed nil pointer. Go does not allocate a struct for it. Go checks the assignment at build time.

If \`Save\` changes, the build fails at this line. The line is next to the type. The failure is easier to find than a failure in a handler in another package.

> **Why it matters:** This check costs nothing at runtime. It turns a bug that could happen later into a build error now. Put the line next to the type. Do not put it in a test file.

## Which type to use in the check

If the methods use pointer receivers, use the pointer type in the check. If the methods use value receivers, you can use either form. \`*FileSaver\` also has the value receiver methods.

Write the method on the receiver you need. Then use the same form in the check: \`var _ Interface = (*Type)(nil)\`.`,
    exercise: `Write this code:

1. Implement \`Save(data string) error\` on \`*FileSaver\`. Print \`saved: \` and then the data. Return \`nil\`.
2. Add \`var _ Saver = (*FileSaver)(nil)\` at package scope.
3. In \`main\`, store \`&FileSaver{}\` in a \`Saver\` variable. Call \`Save("ok")\` on it. Discard the returned error.

Use the pointer type in step 2. \`Save\` has a pointer receiver.

\`\`\`
Expected output:
saved: ok
\`\`\``,
    hints: [
      "Use the same name, parameters, and results. A type satisfies an interface when every method matches in this way.",
      "Write `func (f *FileSaver) Save(data string) error`. End the method with `return nil`.",
      "Write `var _ Saver = (*FileSaver)(nil)` at package level. The blank identifier discards the value. Go still checks the assignment.",
    ],
    keyTakeaway:
      "Put `var _ Interface = (*Type)(nil)` next to the type so a changed signature fails the build there.",
    starterCode: `package main

import "fmt"

type Saver interface{ Save(data string) error }
type FileSaver struct{}

var _ Saver = (*FileSaver)(nil)

func (*FileSaver) Save(data string) error {
	fmt.Println("saved:", data)
	return nil
}

func main() {
	var s Saver = &FileSaver{}
	_ = s.Save("ok")
}
`,
    solutionCode: `package main

import "fmt"

type Saver interface{ Save(data string) error }
type FileSaver struct{}

var _ Saver = (*FileSaver)(nil)

func (*FileSaver) Save(data string) error {
	fmt.Println("saved:", data)
	return nil
}

func main() {
	var s Saver = &FileSaver{}
	_ = s.Save("ok")
}
`,
    tests: [{ id: "t1", description: "Prints saved: ok", type: "stdout_exact", expected: "saved: ok" }],
  },
  {
    id: "10-04",
    moduleId: "10-interfaces",
    title: "Implicit Interface Implementation",
    slug: "implicit-interface-implementation",
    explanationMarkdown: `# Implicit Interface Implementation

Implicit implementation means a type fits an interface because it has the required methods. The type does not declare that it fits. Go has no \`implements\` keyword. Go has no registration step. You declare only the part of a type that your code uses. If the type has the method, it fits.

| Language | How a type declares it | When it is checked |
| :--- | :--- | :--- |
| Go | it does not declare anything | at the assignment |
| Java | \`class X implements Y\` | at compile time |
| TypeScript | \`class X implements Y\` | at compile time |

\`\`\`go
type StringReader interface {
	Len() int
}

var r StringReader = strings.NewReader("hello")
fmt.Println(r.Len()) // 5
\`\`\`

## What the compiler checks

\`*strings.Reader\` has a \`Len() int\` method. That is the only reason the assignment compiles. No line connects the two types. The compiler compares the methods at the assignment.

The check happens at compile time. It is the same as a check with an explicit declaration. If \`Len\` were removed from \`strings.Reader\`, your build would fail at this assignment.

## Where to declare the interface

The package that defines a type does not decide which interfaces the type fits. A library author cannot guess if you need a reader, a writer, or a length. So write the interface in your package. Write it next to the function that needs it. Your interface lists only the methods you use. The library type stays unchanged.

You rarely need a wrapper type for this. A wrapper adds a type and a file. An interface declaration is one line.

## Common mistake: a type fits by accident

A type can fit an interface by accident. If your interface is \`Close() error\`, then files fit. Network connections fit. Database handles fit. These types do not mean the same thing.

Use a clear name. Name the interface after the meaning you want. Do not name it only after the method. \`Flusher\` is clearer than \`Closer\` when the job is flushing a buffer.

> **Gotcha:** Adding a method to a type can make the type fit an interface in other code. You might not change that other code. This is usually helpful. It can also change which generic constraint or library function accepts the type. A new method is not always a private change.

## How to use implicit implementation

The assignment is the proof that the type fits. Keep the assignment in real code. Do not put it in a comment.

\`\`\`go
func reportLen(r StringReader) {
	fmt.Println("len:", r.Len())
}
\`\`\`

The parameter type \`StringReader\` does the checking. If a caller passes a type without \`Len\`, the code does not compile. The error happens before the program runs.

Declare the interface in the package that calls it. Let the assignment prove the match.`,
    exercise: `Write this code:

1. Declare a \`StringReader\` interface with one method: \`Len() int\`.
2. Call \`strings.NewReader("hello")\`. Assign the result to a \`StringReader\` variable. Do not cast it. Do not wrap it.
3. Print \`len: \` and then the result of \`Len()\`.

Do not change the standard library type. The assignment proves that \`*strings.Reader\` fits \`StringReader\`.

\`\`\`
Expected output:
len: 5
\`\`\``,
    hints: [
      "Use implicit implementation. No code declares that `*strings.Reader` fits your interface. The compiler checks the methods at the assignment.",
      "Use `strings.NewReader(\"hello\")`. It returns `*strings.Reader`. `*strings.Reader` already has `Len() int`.",
      "Write `var r StringReader = strings.NewReader(\"hello\")`. Write `fmt.Println(\"len:\", r.Len())`. This prints `len: 5`.",
    ],
    keyTakeaway:
      "A type fits an interface when it has the required methods, so you can define an interface for a type you do not own.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type StringReader interface{ Len() int }

func main() {
	var r StringReader = strings.NewReader("hello")
	fmt.Println("len:", r.Len())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type StringReader interface{ Len() int }

func main() {
	var r StringReader = strings.NewReader("hello")
	fmt.Println("len:", r.Len())
}
`,
    tests: [{ id: "t1", description: "Prints len: 5", type: "stdout_exact", expected: "len: 5" }],
  },
  {
    id: "10-05",
    moduleId: "10-interfaces",
    title: "The Empty Interface: any",
    slug: "empty-interface-any",
    explanationMarkdown: `# The Empty Interface: any

\`any\` is an interface with zero methods. Every type satisfies \`any\`. Use \`any\` when the concrete type of a value is not known at compile time. For example, \`fmt.Println\` accepts an int, a string, a struct, and a slice. JSON decoding can also give you a value with a type you did not declare.

| Value | Fits in \`any\` | \`%T\` prints |
| :--- | :--- | :--- |
| \`42\` | yes | \`int\` |
| \`"go"\` | yes | \`string\` |
| \`true\` | yes | \`bool\` |
| \`nil\` | yes | \`<nil>\` |

\`\`\`go
var a any = 42
var b any = "go"

fmt.Printf("%T %v\\n", a, a) // int 42
fmt.Printf("%T %v\\n", b, b) // string go
\`\`\`

## What \`any\` is

An interface is a list of required methods. \`any\` requires no methods. So no type can fail the check for \`any\`.

\`any\` and \`interface{}\` are the same type. \`any\` is an alias. Go added \`any\` in Go 1.18. Use \`any\` in new code.

## How to get the value back

When you store a value in \`any\`, the compiler no longer knows the concrete type. You cannot call \`len\` on it. You cannot add one to it. You cannot read a field from it. The concrete type is still in the value at runtime. The compiler does not let you use it until you ask for that type. That request is a type assertion.

\`\`\`go
var v any = "hello"
n := len(v)      // compile error
s := v.(string)  // works
n = len(s)       // fine
\`\`\`

A type assertion is a runtime check. Use the comma-ok form when the type might not match. The next lesson covers the comma-ok form.

## When to use \`any\`

Use \`any\` at boundaries. Examples are a logger, a JSON value, and a test helper that formats values. Do not use \`any\` for your main domain types. Each use of \`any\` moves a type check from compile time to runtime. Compile time is when Go checks your code before you run it. Runtime is when the program runs.

Generics can keep type safety. A function that works for any slice is better as \`func first[T any](items []T) T\`. Do not use \`[]any\` for that job.

## How to spread a slice into arguments

\`fmt.Println\` is variadic. Variadic means the function takes a list of arguments. To pass a slice as separate arguments, use \`...\`:

\`\`\`go
items := []any{42, "go", true}
fmt.Println(items)    // [42 go true]
fmt.Println(items...) // 42 go true
\`\`\`

The values are the same. The call is different. With \`...\`, each element becomes a separate argument. The brackets disappear.

> **Gotcha:** \`fmt.Println(items)\` prints the slice with brackets. Knowing the type does not change this. If a test expects \`42 go true\`, you must use \`...\`.

## How much \`any\` to use

Pass \`any\` across one boundary. Then convert it to a real type as soon as you can. A program where everything is \`any\` still runs. But the compiler cannot help you find type errors.

Use \`any\` at boundaries. Assert to a concrete type on the other side. Keep concrete types in the rest of your code.`,
    exercise: `Write this code:

1. Build a slice of \`any\`. Put \`42\`, \`"go"\`, and \`true\` in it.
2. Print all three values on one line. Separate the values with single spaces.
3. Do not print the slice itself. The output must have no brackets.

If you see \`[42 go true]\`, you printed the slice. You must print its elements as separate arguments.

\`\`\`
Expected output:
42 go true
\`\`\``,
    hints: [
      "Use a `[]any`. It holds values of different types. If you print it directly, Go prints the slice with brackets.",
      "Use `items...` in the call. `fmt.Println` is variadic. `...` spreads the slice into separate arguments.",
      "Write `items := []any{42, \"go\", true}`. Write `fmt.Println(items...)`. This prints `42 go true`.",
    ],
    keyTakeaway:
      "`any` accepts every value, so use it at boundaries and then assert to a concrete type.",
    starterCode: `package main

import "fmt"

func main() {
	items := []any{42, "go", true}
	fmt.Println(items...)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	items := []any{42, "go", true}
	fmt.Println(items...)
}
`,
    tests: [{ id: "t1", description: "Prints 42 go true", type: "stdout_exact", expected: "42 go true" }],
  },
  {
    id: "10-06",
    moduleId: "10-interfaces",
    title: "Interface Values",
    slug: "interface-values",
    explanationMarkdown: `# Interface Values

An interface value has two parts. The first part is the concrete type. The second part is a value of that concrete type. The declared type of the variable does not change. The concrete type inside the value can change. For example, \`%T\` can print \`int\` for a variable at one point. Later, \`%T\` can print \`string\` for the same variable.

| Assignment | Static type | Dynamic type | Dynamic value |
| :--- | :--- | :--- | :--- |
| \`var v any = 7\` | \`any\` | \`int\` | \`7\` |
| \`v = "seven"\` | \`any\` | \`string\` | \`seven\` |
| \`var e error\` | \`error\` | none | nil |

\`\`\`go
var v any = 7
fmt.Printf("%T:%v\\n", v, v) // int:7

v = "seven"
fmt.Printf("%T:%v\\n", v, v) // string:seven
\`\`\`

## What the two parts are

Think of an interface value as two slots. The first slot stores the concrete type. The second slot stores the value. The second slot can also store a pointer to the value.

Assigning \`7\` stores \`int\` in the first slot. It stores \`7\` in the second slot. Assigning \`"seven"\` replaces both slots. The variable is still an \`any\` variable.

\`%T\` prints the concrete type from the first slot. \`%v\` prints the value from the second slot. Use both verbs to see what is inside.

## What the declared type is

The declared type of \`v\` is \`any\`. It does not change. Go allows any assignment to \`v\`. Go only lets you call methods that \`any\` lists. \`any\` lists no methods. So you can print \`v\`. You cannot call a string method on \`v\`.

To use the stored value with its own methods, use a type assertion or a type switch. The concrete type is known at runtime. The compiler does not trust it until you check it.

## What copying an interface value does

\`\`\`go
var a any = 7
b := a
a = "changed"

fmt.Println(a, b) // changed 7
\`\`\`

The copy copied both parts. If you later assign a new value to \`a\`, \`b\` does not change. For structs, the value part may hold a copy of the struct. A change made through one interface value may not be visible through the other. This is different if the struct contains pointers.

## How \`==\` compares interface values

\`==\` first compares the concrete types of two interface values. If the concrete types differ, the result is \`false\`. If the concrete types match, \`==\` compares the values.

\`\`\`go
var a any = 7
var b any = 7
fmt.Println(a == b) // true
\`\`\`

If the concrete type is not comparable, the comparison panics at runtime. A slice is not comparable. A map is not comparable. The compiler cannot stop this panic. The compiler does not know what type will be stored.

> **Gotcha:** The type slot can hold a type while the value slot is nil. This is how a nil pointer inside an error makes \`err != nil\` true. A later lesson covers this case in detail.

## How to debug an interface value

Print both \`%T\` and \`%v\`. \`%T\` tells you the concrete type. \`%v\` tells you the value. Do not guess the type from the value alone.

An interface value carries its concrete type at runtime. The compiler only lets you use the methods of the interface until you assert to a concrete type.`,
    exercise: `Write this code:

1. Declare \`var v any\`. Assign the integer \`7\` to it.
2. Print the concrete type and the value on one line. Separate them with a colon. Use \`%T\` and \`%v\`.
3. Assign \`"seven"\` to \`v\`.
4. Print the concrete type and the value again. Use the same format.

Declare \`v\` one time only. Only the stored value changes.

\`\`\`
Expected output:
int:7
string:seven
\`\`\``,
    hints: [
      "Use `%T` and `%v`. An interface value stores a concrete type and a value. `%T` prints the concrete type. `%v` prints the value.",
      "Write `fmt.Printf(\"%T:%v\\n\", v, v)`. Pass `v` twice. The first `v` is for `%T`. The second `v` is for `%v`.",
      "Write `v = \"seven\"` before the second print. If you do not, both lines start with `int:`.",
    ],
    keyTakeaway:
      "An interface value stores a concrete type and a value, and the declared type limits which methods you can call without an assertion.",
    starterCode: `package main

import "fmt"

func main() {
	var v any = 7
	fmt.Printf("%T:%v\\n", v, v)
	v = "seven"
	fmt.Printf("%T:%v\\n", v, v)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var v any = 7
	fmt.Printf("%T:%v\\n", v, v)
	v = "seven"
	fmt.Printf("%T:%v\\n", v, v)
}
`,
    tests: [{ id: "t1", description: "Prints int:7 then string:seven", type: "stdout_contains", expected: "int:7\nstring:seven" }],
  },
  {
    id: "10-07",
    moduleId: "10-interfaces",
    title: "Type Assertions",
    slug: "type-assertions",
    explanationMarkdown: `# Type Assertions

A type assertion gets a concrete value out of an interface value. You write the concrete type you expect. The one-value form panics if the concrete type is different. The comma-ok form does not panic. It gives you a bool that says if the assertion succeeded.

| Form | On success | On failure |
| :--- | :--- | :--- |
| \`s := v.(string)\` | \`s\` holds the value | panic |
| \`s, ok := v.(string)\` | \`s\`, \`true\` | zero value, \`false\` |

\`\`\`go
var x any = "levelup"

s := x.(string)      // levelup
n := x.(int)         // panic: interface conversion

s, ok := x.(string)  // levelup, true
n, ok := x.(int)     // 0, false
\`\`\`

## What the one-value form does

The one-value form is \`s := v.(string)\`. If the stored type is not \`string\`, the program panics. A panic stops the program. This failure happens at runtime. The compiler cannot check it at compile time. The compiler does not know what \`any\` holds. The panic message names both types:

\`\`\`
panic: interface conversion: interface {} is string, not int
\`\`\`

The panic message helps when you debug. It is bad if a user sees it. In a handler, a panic stops the request. It may also stop the whole process. This depends on your recovery code. Recovery code catches a panic and stops it from crashing the process.

## What the comma-ok form does

The comma-ok form is \`s, ok := v.(string)\`. It never panics because the type is wrong. If the type is wrong, it returns the zero value of the requested type. It also returns \`false\`. The zero value for \`string\` is \`""\`. The zero value for \`int\` is \`0\`.

\`\`\`go
n, ok := x.(int)
if !ok {
	fmt.Println("not an int")
}
\`\`\`

Use the comma-ok form when the type comes from outside your code. Examples are JSON, a plugin, a cache, and an environment variable. If a line you just wrote guarantees the type, you can use the one-value form. The comma-ok form is still clearer in a code review. A code review is when another person reads your code and checks it.

## What type to assert to

The assertion compares the concrete type. It does not check if one type can convert to another. \`int\` and \`int64\` are different types. A value stored as \`float64(3)\` fails \`x.(int)\`. This is true even though both print as \`3\`.

Pointers matter. If you stored \`*MyErr\`, then \`x.(MyErr)\` fails. You must write \`x.(*MyErr)\`.

You can also assert to an interface type. \`r, ok := v.(io.Reader)\` asks if the stored type has \`Read\`. This is the same rule Go uses for assignment.

> **Gotcha:** A type assertion on a nil interface always fails. The one-value form also fails. So it panics. Check \`v == nil\` first if nil is a legal value.

## When to use a type switch instead

One assertion is fine. If you write three assertions in a row, use a type switch. The next lesson covers type switches. A type switch is clearer. The compiler can also warn about duplicate cases.

\`\`\`go
s, _ := x.(string)
_, ok := x.(int)
fmt.Printf("str=%s intOk=%v\\n", s, ok)
\`\`\`

Ignoring \`ok\` in the first assertion is safe here. \`x\` holds a string. In real code, check \`ok\`.

Use \`val, ok := iface.(T)\` when the type might not match. Use the one-value form only when you are sure the type is correct.`,
    exercise: `Write this code:

1. Start with \`var x any = "levelup"\`.
2. Assert \`x\` to \`string\`. Keep the string value.
3. Assert \`x\` to \`int\`. Keep only the ok bool. Do not let the code panic.
4. Print \`str=\` and the string value. Then print \` intOk=\` and the bool. Print all of this on one line.

The int assertion fails. The stored type is \`string\`, not \`int\`.

\`\`\`
Expected output:
str=levelup intOk=false
\`\`\``,
    hints: [
      "Use the two-value form `v, ok := x.(T)`. It never panics. If the type is wrong, you get the zero value and `false`.",
      "Write `s, _ := x.(string)` for the value. Write `_, ok := x.(int)` for the check.",
      "Write `fmt.Printf(\"str=%s intOk=%v\\n\", s, ok)`. This prints `str=levelup intOk=false`.",
    ],
    keyTakeaway:
      "Use `val, ok := iface.(T)` when the type might not match, and use the one-value form only when the type is sure.",
    starterCode: `package main

import "fmt"

func main() {
	var x any = "levelup"
	s, _ := x.(string)
	_, ok := x.(int)
	fmt.Printf("str=%s intOk=%v\\n", s, ok)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var x any = "levelup"
	s, _ := x.(string)
	_, ok := x.(int)
	fmt.Printf("str=%s intOk=%v\\n", s, ok)
}
`,
    tests: [{ id: "t1", description: "Prints str=levelup intOk=false", type: "stdout_exact", expected: "str=levelup intOk=false" }],
  },
  {
    id: "10-08",
    moduleId: "10-interfaces",
    title: "Type Switches",
    slug: "type-switches-interfaces",
    explanationMarkdown: `# Type Switches

A type switch checks the concrete type of an interface value. It also handles each type in its own branch. Use it when a value stored as \`any\` can be an int, a string, a bool, or another type. You could write several comma-ok assertions. A type switch does the same work in one block. In each branch, the bound variable already has the concrete type.

| Case | Matches |
| :--- | :--- |
| \`case int:\` | dynamic type is exactly \`int\` |
| \`case string, bool:\` | either dynamic type |
| \`case nil:\` | the interface itself is nil |
| \`default:\` | everything else |

\`\`\`go
switch v := x.(type) {
case int:
	fmt.Println("int", v)
case string:
	fmt.Println("string", v)
default:
	fmt.Println("other")
}
\`\`\`

## How a type switch works

The syntax is \`x.(type)\`. You can only use it inside a switch. You do not assert one type. You ask the runtime to compare the concrete type against each case in order. Runtime is when the program runs.

Go checks the cases from top to bottom. The first match wins. This switch has no fallthrough. Fallthrough means code continues into the next case. This switch has no expressions in the cases. Each case is a type.

## What type \`v\` has in each branch

The bound variable is \`v\`. In \`case int\`, \`v\` is an \`int\`. In \`case string\`, \`v\` is a \`string\`. You can pass \`v\` to functions. You can use its methods. You do not need another assertion.

\`\`\`go
case int:
	fmt.Println(v + 1) // v is an int here
\`\`\`

If you write \`case int, int64:\`, then \`v\` keeps the interface type \`any\`. The compiler cannot pick one concrete type for both cases. You need another assertion before you do math with \`v\`.

## Why case order matters

A case can be an interface type. \`case io.Reader:\` matches any value whose type has \`Read\`. Two interface cases can both match the same value. So put the most specific case first.

Concrete types do not overlap. A value has one concrete type. So \`case int\` and \`case string\` can never both match. The compiler rejects duplicate cases.

> **Gotcha:** If you use \`x\` inside a branch instead of \`v\`, you use the interface value again. \`fmt.Printf("%d", x)\` in \`case int\` prints a formatting error. It does not print the number. The declared type of \`x\` is still \`any\`.

## What the default branch does

Always include a \`default\` branch when the input comes from outside your program. \`default\` catches a type you did not plan for. It is a good place to record a metric or write a log line.

If you control every caller and the list of types is closed, you can leave out \`default\`. Then an unexpected type does nothing. The program gives no error and no output. This is rarely what you want.

## When to use a type switch

One type check is a comma-ok assertion. Two or more type checks is a type switch. The switch keeps the handling in one place. You can read the list of supported types in one place.

Use a type switch when an interface value can hold several known types. Always include \`default\` at a boundary. A boundary is where your code takes input from outside.`,
    exercise: `Write this code:

1. Write \`inspect(x any)\`. Use a type switch on \`x.(type)\`.
2. In \`case int\`, print \`int:\` and then the number.
3. In \`case string\`, print \`str:\` and then the text.
4. In \`default\`, print \`other\`.
5. In \`main\`, call \`inspect(10)\` and \`inspect("hi")\`.

Use the bound variable from the switch in each branch. Do not use the original parameter \`x\` for the number.

\`\`\`
Expected output:
int:10
str:hi
\`\`\``,
    hints: [
      "Use `switch v := x.(type)`. Do not put a value after `switch`.",
      "Write `case int:` and `case string:`. In each branch, `v` already has that concrete type.",
      "Write `fmt.Printf(\"int:%d\\n\", v)` and `fmt.Printf(\"str:%s\\n\", v)`. Call `inspect(10)` and `inspect(\"hi\")` in `main`.",
    ],
    keyTakeaway:
      "A type switch replaces several comma-ok assertions, and in each case the bound variable has the concrete type.",
    starterCode: `package main

import "fmt"

func inspect(x any) {
	switch v := x.(type) {
	case int:
		fmt.Printf("int:%d\\n", v)
	case string:
		fmt.Printf("str:%s\\n", v)
	default:
		fmt.Println("other")
	}
}

func main() {
	inspect(10)
	inspect("hi")
}
`,
    solutionCode: `package main

import "fmt"

func inspect(x any) {
	switch v := x.(type) {
	case int:
		fmt.Printf("int:%d\\n", v)
	case string:
		fmt.Printf("str:%s\\n", v)
	default:
		fmt.Println("other")
	}
}

func main() {
	inspect(10)
	inspect("hi")
}
`,
    tests: [{ id: "t1", description: "Prints int:10 and str:hi", type: "stdout_contains", expected: "int:10\nstr:hi" }],
  },
  {
    id: "10-09",
    moduleId: "10-interfaces",
    title: "Interface Embedding",
    slug: "interface-embedding",
    explanationMarkdown: `# Interface Embedding

Interface embedding means you list one interface inside another interface. You define small interfaces first. Each small interface has one job. Then you list those interfaces inside a larger interface. A function that needs a \`Stopper\` does not need to ask for the whole large interface.

\`\`\`go
type Reader interface {
	Read(p []byte) (int, error)
}

type Closer interface {
	Close() error
}

type ReadCloser interface {
	Reader
	Closer
}
\`\`\`

## What embedding does

When you embed \`Starter\` and \`Stopper\` inside \`Lifecycle\`, Go adds all of their method signatures to \`Lifecycle\`. Any type that has both \`Start()\` and \`Stop()\` satisfies \`Lifecycle\`. It also satisfies \`Starter\`. It also satisfies \`Stopper\`.

\`\`\`go
type Starter interface {
	Start()
}

type Stopper interface {
	Stop()
}

type Lifecycle interface {
	Starter
	Stopper
}
\`\`\`

Go has no \`implements\` keyword. Go has no inheritance. Inheritance is when one type gets methods from a parent type. You can pass a \`Lifecycle\` value to a function that expects \`Starter\`. You can pass it to a function that expects \`Stopper\`. You can pass it to a function that expects \`Lifecycle\`.

> **Why it matters:** The Go standard library uses embedding. \`io.ReadCloser\`, \`io.ReadWriter\`, and \`io.ReadWriteCloser\` are built from three one-method interfaces: \`Reader\`, \`Writer\`, and \`Closer\`.

## What happens when two embedded interfaces have the same method

Before Go 1.14, embedding two interfaces with the same method name was a compile error. Since Go 1.14, you can embed both. The shared method must have the exact same signature in both interfaces:

\`\`\`go
type Named interface {
	Name() string
}

type Tagged interface {
	Name() string
	Tags() []string
}

type Resource interface {
	Named
	Tagged // Valid: Name() string matches in both
}
\`\`\`

If the signatures differ, Go rejects the embedded interface. For example, \`Name() string\` in one interface and \`Name() int\` in the other do not match. The code does not compile.

## When to embed interfaces

Embed interfaces when the caller needs all the methods. For example, a runner starts a worker and stops a worker. It needs both. If a function only stops a worker during cleanup, ask for \`Stopper\`. Do not ask for \`Lifecycle\`.

Define small interfaces first. Embed them only where a caller needs the combined list of methods.`,
    exercise: `Write this code:

1. Define \`Starter\`. It has \`Start()\`.
2. Define \`Stopper\`. It has \`Stop()\`.
3. Define \`Lifecycle\`. Embed \`Starter\` and \`Stopper\` in it.
4. Write \`Start()\` on \`App\`. It prints \`start\`.
5. Write \`Stop()\` on \`App\`. It prints \`stop\`.
6. Store \`App{}\` in a \`Lifecycle\` variable. Call both methods.

\`\`\`
Expected output:
start
stop
\`\`\``,
    hints: [
      "Use interface embedding. List other interface names inside an interface block. Do not write method bodies there.",
      "Write `type Lifecycle interface { Starter; Stopper }`. Write `Start()` and `Stop()` methods on `App`.",
      "In `main()`, write `var lc Lifecycle = App{}`. Call `lc.Start()`. Then call `lc.Stop()`.",
    ],
    keyTakeaway:
      "Embed small interfaces in a larger interface to build a multi-method interface without repeating signatures.",
    starterCode: `package main

import "fmt"

type Starter interface{ Start() }
type Stopper interface{ Stop() }
type Lifecycle interface {
	Starter
	Stopper
}

type App struct{}

func (App) Start() { fmt.Println("start") }
func (App) Stop()  { fmt.Println("stop") }

func main() {
	var lc Lifecycle = App{}
	lc.Start()
	lc.Stop()
}
`,
    solutionCode: `package main

import "fmt"

type Starter interface{ Start() }
type Stopper interface{ Stop() }
type Lifecycle interface {
	Starter
	Stopper
}

type App struct{}

func (App) Start() { fmt.Println("start") }
func (App) Stop()  { fmt.Println("stop") }

func main() {
	var lc Lifecycle = App{}
	lc.Start()
	lc.Stop()
}
`,
    tests: [{ id: "t1", description: "Prints start and stop", type: "stdout_contains", expected: "start\nstop" }],
  },
  {
    id: "10-10",
    moduleId: "10-interfaces",
    title: "Multiple Interface Implementation",
    slug: "multiple-interface-implementation",
    explanationMarkdown: `# Multiple Interface Implementation

One concrete type can satisfy many interfaces at the same time. You do not list the interfaces on the struct. You give the struct the methods each interface requires. For example, a logging package may need only a name. A billing package may need only an age. One \`User\` struct can give both packages what they need.

\`\`\`go
type Named interface {
	GetName() string
}

type Aged interface {
	GetAge() int
}

type User struct {
	Name string
	Age  int
}

func (u User) GetName() string { return u.Name }
func (u User) GetAge() int     { return u.Age }
\`\`\`

\`User\` has both \`GetName()\` and \`GetAge()\`. So \`User\` satisfies \`Named\`. \`User\` also satisfies \`Aged\`. It satisfies both at the same time.

## How one type satisfies interfaces in other packages

The author of \`User\` does not need to know about your interface. Another package can define a new \`Named\` interface later. Your existing \`User\` struct already satisfies it if it has the method. You do not need to change one line in \`User\`.

\`\`\`go
var n Named = User{Name: "Ada", Age: 36}
var a Aged = User{Name: "Ada", Age: 36}
\`\`\`

Each interface variable exposes only the methods in its own interface. Through \`n\`, you can call \`GetName()\`. You cannot call \`GetAge()\`. Through \`a\`, you can call \`GetAge()\`. You cannot call \`GetName()\`.

> **Gotcha:** Value receivers and pointer receivers still apply for each method. If \`GetName()\` uses a value receiver and \`GetAge()\` uses a pointer receiver, then \`User{}\` satisfies \`Named\` only. \`&User{}\` satisfies both \`Named\` and \`Aged\`.

## How to check all methods at build time

If a struct must satisfy an interface in another package, a typo in a method name fails only when someone uses the struct as that interface. Example: the method name is spelled wrong. You can force an early check with a blank-identifier assignment:

\`\`\`go
var _ Named = User{}
var _ Aged = (*User)(nil)
\`\`\`

This line allocates nothing at runtime. Runtime is when the program runs. The compiler checks the methods next to your struct definition.

Give a type the methods each caller needs. Go matches the type to each interface. The packages do not depend on each other.`,
    exercise: `Write this code:

1. Define \`Named\`. It has \`GetName() string\`.
2. Define \`Aged\`. It has \`GetAge() int\`.
3. Define \`User\` with \`Name string\` and \`Age int\`.
4. Write \`GetName()\` on \`User\`. Write \`GetAge()\` on \`User\`.
5. Write \`u := User{Name: "Ada", Age: 36}\`.
6. Store \`u\` in \`var n Named\`. Store \`u\` in \`var a Aged\`.
7. Print \`n.GetName()\` and \`a.GetAge()\` on one line. Separate them with a space.

\`\`\`
Expected output:
Ada 36
\`\`\``,
    hints: [
      "Use one struct for both interfaces. A struct satisfies an interface when it has all the methods in that interface.",
      "Write `func (u User) GetName() string` on `User`. Write `func (u User) GetAge() int` on `User`.",
      "Write `var n Named = u` and `var a Aged = u`. Write `fmt.Println(n.GetName(), a.GetAge())`.",
    ],
    keyTakeaway:
      "One type can satisfy many interfaces at the same time when it has the methods each interface requires.",
    starterCode: `package main

import "fmt"

type Named interface{ GetName() string }
type Aged interface{ GetAge() int }

type User struct {
	Name string
	Age  int
}

func (u User) GetName() string { return u.Name }
func (u User) GetAge() int     { return u.Age }

func main() {
	u := User{Name: "Ada", Age: 36}
	var n Named = u
	var a Aged = u
	fmt.Println(n.GetName(), a.GetAge())
}
`,
    solutionCode: `package main

import "fmt"

type Named interface{ GetName() string }
type Aged interface{ GetAge() int }

type User struct {
	Name string
	Age  int
}

func (u User) GetName() string { return u.Name }
func (u User) GetAge() int     { return u.Age }

func main() {
	u := User{Name: "Ada", Age: 36}
	var n Named = u
	var a Aged = u
	fmt.Println(n.GetName(), a.GetAge())
}
`,
    tests: [{ id: "t1", description: "Prints Ada 36", type: "stdout_exact", expected: "Ada 36" }],
  },
  {
    id: "10-11",
    moduleId: "10-interfaces",
    title: "Nil Interfaces",
    slug: "nil-interfaces",
    explanationMarkdown: `# Nil Interfaces

An interface value has two parts: a concrete type and a concrete value. A nil pointer is a pointer with no value. An interface is equal to \`nil\` only when both parts are \`nil\`. If the type part holds a type, the interface is not equal to \`nil\`. This can make \`if err != nil\` run even when no error happened.

| Code | Concrete Type | Concrete Value | \`e == nil\` |
| :--- | :--- | :--- | :--- |
| \`var e error\` | \`nil\` | \`nil\` | \`true\` |
| \`var p *MyErr = nil; e = p\` | \`*MyErr\` | \`nil\` | \`false\` |
| \`e = &MyErr{}\` | \`*MyErr\` | \`&MyErr{}\` | \`false\` |

## Why a typed nil pointer is not a nil interface

When you assign \`var p *MyErr = nil\` to \`var e error\`, Go stores \`*MyErr\` in the type part. Go stores \`nil\` in the value part. The type part is not empty. So \`e == nil\` gives \`false\`.

\`\`\`go
type MyErr struct{}

func (*MyErr) Error() string { return "err" }

func broken() error {
	var p *MyErr = nil
	return p // traps callers: err != nil is true!
}
\`\`\`

\`p\` is \`nil\`. But the returned \`error\` interface holds a type. The type part is not nil. A caller that checks \`if err != nil\` thinks an error occurred.

> **Gotcha:** Calling \`err.Error()\` on a typed nil inside an interface can panic. This happens if \`Error()\` reads struct fields. The receiver pointer is \`nil\`. A receiver is the value before the dot in a method call.

## How to avoid a nil interface bug

Do not store a concrete error pointer in a variable and return that variable at the end of a function. Return the \`nil\` literal directly when there is no error:

\`\`\`go
func fixed() error {
	// ... work succeeds ...
	return nil
}
\`\`\`

\`== nil\` tests only whether the interface has no type and no value. It does not test whether the value inside is nil.

Always return \`nil\` directly for an interface return type when there is no error. Do not return a typed nil pointer.`,
    exercise: `Write this code:

1. Define \`MyErr\`. Write \`func (*MyErr) Error() string\` on it.
2. Declare \`var e error\`. Write \`bareNil := e == nil\`.
3. Declare \`var p *MyErr = nil\`. Assign \`p\` to \`e\`. Write \`typedPtrNil := e == nil\`.
4. Print \`bareNil=<val> typedPtrNil=<val>\` with the two bool results.

\`\`\`
Expected output:
bareNil=true typedPtrNil=false
\`\`\``,
    hints: [
      "Use `e == nil`. An interface is `nil` only when both its concrete type and concrete value are `nil`.",
      "Write `e == nil` before you assign `p` to `e`. Write `e == nil` again after `e = p`. `p` is a `*MyErr` with value `nil`.",
      "Write `fmt.Printf(\"bareNil=%v typedPtrNil=%v\\n\", bareNil, typedPtrNil)`.",
    ],
    keyTakeaway:
      "An interface is `nil` only when both parts are `nil`, so return `nil` directly and not a typed nil pointer.",
    starterCode: `package main

import "fmt"

type MyErr struct{}

func (*MyErr) Error() string { return "err" }

func main() {
	var e error
	bareNil := e == nil
	var p *MyErr = nil
	e = p
	typedPtrNil := e == nil
	fmt.Printf("bareNil=%v typedPtrNil=%v\\n", bareNil, typedPtrNil)
}
`,
    solutionCode: `package main

import "fmt"

type MyErr struct{}

func (*MyErr) Error() string { return "err" }

func main() {
	var e error
	bareNil := e == nil
	var p *MyErr = nil
	e = p
	typedPtrNil := e == nil
	fmt.Printf("bareNil=%v typedPtrNil=%v\\n", bareNil, typedPtrNil)
}
`,
    tests: [{ id: "t1", description: "Prints bareNil=true typedPtrNil=false", type: "stdout_exact", expected: "bareNil=true typedPtrNil=false" }],
  },
  {
    id: "10-12",
    moduleId: "10-interfaces",
    title: "Interface Composition",
    slug: "interface-composition",
    explanationMarkdown: `# Interface Composition

Interface composition means you split abilities into small interfaces. Then you combine them only where you need the combined list. A capability is one thing a type can do, such as read or write. Use a small interface when a function needs only one capability.

\`\`\`go
type Reader interface {
	Read() string
}

type Writer interface {
	Write(string)
}

type ReadWriter interface {
	Reader
	Writer
}
\`\`\`

A concrete type such as \`*Buf\` or \`*os.File\` can have both \`Read\` and \`Write\`. A logging helper can ask for \`Writer\` only.

## How small a function parameter should be

When \`logTo\` takes a \`Writer\`, it accepts any type that has \`Write(string)\`. A file accepts it. A network socket accepts it. An in-memory \`*Buf\` accepts it. In-memory means the data is in RAM, not on disk.

\`\`\`go
func logTo(w Writer, msg string) {
	w.Write(msg)
}
\`\`\`

If you write \`func logTo(rw ReadWriter, msg string)\`, a write-only destination cannot be passed in. It must also have a dummy \`Read()\` method. A dummy method does nothing useful. It exists only to satisfy the interface.

> **Rule of thumb:** Combine small interfaces into larger ones, such as \`ReadWriter\`, only for types that need both. Keep function parameters as small as possible, such as \`Writer\` or \`Reader\`.

## How this helps tests

\`logTo\` needs only \`Writer\`. A unit test can pass a small \`*Buf\` struct. The test does not open a temp file. The test does not need a mocking framework. After \`logTo(b, "composed")\` runs, the test calls \`b.Read()\`. It checks what was written.

Pointer receivers matter here. \`Write\` changes \`Buf\`. Mutates means changes the stored value. So \`func (b *Buf) Write(s string)\` must use a pointer receiver. \`&Buf{}\` satisfies \`Writer\` and \`ReadWriter\`. A value \`Buf{}\` does not satisfy them.

Split abilities into small interfaces. Combine them when a caller needs more than one. Pass the smallest interface each function needs.`,
    exercise: `Write this code:

1. Define \`Reader\` with \`Read() string\`.
2. Define \`Writer\` with \`Write(string)\`.
3. Define \`ReadWriter\`. Embed \`Reader\` and \`Writer\` in it.
4. Define \`Buf\` with a \`string\` field.
5. Write \`Write\` on \`*Buf\`. Write \`Read\` on \`*Buf\`.
6. Write \`logTo(w Writer, msg string)\`. It calls \`w.Write(msg)\`.
7. Write \`b := &Buf{}\`. Call \`logTo(b, "composed")\`. Print \`b.Read()\`.

\`\`\`
Expected output:
composed
\`\`\``,
    hints: [
      "Use small interfaces. A function can accept `Writer` even when the concrete type also satisfies `ReadWriter`.",
      "Write `func (b *Buf) Write(s string)` with a pointer receiver. The pointer receiver lets the method change the struct field.",
      "In `main()`, write `logTo(b, \"composed\")` where `b` is `&Buf{}`. Print `b.Read()`.",
    ],
    keyTakeaway:
      "Combine small interfaces into larger ones, and make each function accept only the smallest interface it needs.",
    starterCode: `package main

import "fmt"

type Reader interface{ Read() string }
type Writer interface{ Write(string) }
type ReadWriter interface {
	Reader
	Writer
}

type Buf struct{ s string }

func (b *Buf) Write(s string) { b.s = s }
func (b *Buf) Read() string   { return b.s }

func logTo(w Writer, msg string) { w.Write(msg) }

func main() {
	b := &Buf{}
	logTo(b, "composed")
	fmt.Println(b.Read())
}
`,
    solutionCode: `package main

import "fmt"

type Reader interface{ Read() string }
type Writer interface{ Write(string) }
type ReadWriter interface {
	Reader
	Writer
}

type Buf struct{ s string }

func (b *Buf) Write(s string) { b.s = s }
func (b *Buf) Read() string   { return b.s }

func logTo(w Writer, msg string) { w.Write(msg) }

func main() {
	b := &Buf{}
	logTo(b, "composed")
	fmt.Println(b.Read())
}
`,
    tests: [{ id: "t1", description: "Prints composed", type: "stdout_exact", expected: "composed" }],
  },
  {
    id: "10-13",
    moduleId: "10-interfaces",
    title: "Interface Segregation",
    slug: "interface-segregation",
    explanationMarkdown: `# Interface Segregation

Interface segregation means each caller declares only the methods it uses. Do not share one large interface across the whole app. A large interface can have many methods, such as \`Find\`, \`Create\`, \`Update\`, \`Delete\`, \`List\`, and \`Count\`. A handler that only finds a user should not depend on all those methods. A test fake for that handler should not need stub methods it never calls. A stub is a fake method with a simple body.

\`\`\`go
// Too broad: forces every caller and test fake to carry Delete.
type UserStore interface {
	Find(id int) string
	Delete(id int)
}

// Focused: a read-only handler only asks for UserFinder.
type UserFinder interface {
	Find(id int) string
}
\`\`\`

## Why large interfaces cause problems

A large interface links callers that do not relate to each other. If the admin package adds a method to \`UserStore\`, every mock in the profile package breaks. The profile package never calls that new method. Mock means a fake type used in tests.

When you split out \`UserFinder\`, \`UserRepo\` can still have both \`Find\` and \`Delete\`. \`showUser\` asks for \`UserFinder\` only:

\`\`\`go
type UserRepo struct{}

func (UserRepo) Find(id int) string { return fmt.Sprintf("user-%d", id) }
func (UserRepo) Delete(id int)      {}

func showUser(f UserFinder, id int) {
	fmt.Println(f.Find(id))
}
\`\`\`

> **Why it matters:** Rob Pike's Go proverb says: "The bigger the interface, the weaker the abstraction." Most common Go interfaces have one or two methods.

## Where to declare the interface

In Go, the caller defines the interface. The producer does not define it. Your database package does not need to export a \`UserStore\` interface. It exports the concrete \`UserRepo\` struct. The handler package defines \`type UserFinder interface { Find(id int) string }\` where it is used.

Each package declares only the methods it calls. \`UserRepo\` satisfies each small interface because it has the methods.

Declare interfaces on the caller side with one to three methods. Leave all methods on the concrete struct.`,
    exercise: `Write this code:

1. Define \`UserFinder\` with one method: \`Find(id int) string\`.
2. Write \`Find(id int) string\` on \`UserRepo\`. Return \`"user-<id>"\`.
3. Write \`Delete(id int)\` on \`UserRepo\`.
4. Write \`showUser(f UserFinder, id int)\`. It prints \`f.Find(id)\`.
5. In \`main()\`, call \`showUser(UserRepo{}, 9)\`.

\`\`\`
Expected output:
user-9
\`\`\``,
    hints: [
      "Use interface segregation. The caller depends only on the methods it calls.",
      "Write `type UserFinder interface { Find(id int) string }`. Make `showUser` accept `UserFinder`.",
      "Write `func (UserRepo) Find(id int) string { return fmt.Sprintf(\"user-%d\", id) }`. Pass `UserRepo{}` to `showUser(UserRepo{}, 9)`.",
    ],
    keyTakeaway:
      "Keep interfaces to one to three methods defined by the caller so types are easy to implement and tests stay focused.",
    starterCode: `package main

import "fmt"

type UserFinder interface{ Find(id int) string }
type UserRepo struct{}

func (UserRepo) Find(id int) string { return fmt.Sprintf("user-%d", id) }
func (UserRepo) Delete(id int)      {}

func showUser(f UserFinder, id int) {
	fmt.Println(f.Find(id))
}

func main() {
	showUser(UserRepo{}, 9)
}
`,
    solutionCode: `package main

import "fmt"

type UserFinder interface{ Find(id int) string }
type UserRepo struct{}

func (UserRepo) Find(id int) string { return fmt.Sprintf("user-%d", id) }
func (UserRepo) Delete(id int)      {}

func showUser(f UserFinder, id int) {
	fmt.Println(f.Find(id))
}

func main() {
	showUser(UserRepo{}, 9)
}
`,
    tests: [{ id: "t1", description: "Prints user-9", type: "stdout_exact", expected: "user-9" }],
  },
  {
    id: "10-14",
    moduleId: "10-interfaces",
    title: "Stringer interface",
    slug: "stringer-interface",
    explanationMarkdown: `# Stringer interface

\`fmt.Stringer\` is an interface with one method: \`String() string\`. If a type has \`String() string\`, \`fmt.Println\` and \`fmt.Printf("%v")\` use that method to format the value. Format means turn the value into text for printing.`,
    exercise: `Write this code:

1. Use \`type Port int\`.
2. Write \`String() string\` on \`Port\`.
3. In \`main\`, print \`Port(8080)\` with \`fmt.Println\`.`,
    hints: ["Use `String() string` on `Port`. Write `func (p Port) String() string`.", "Return `fmt.Sprintf(\":%d\", p)`.", "Write `fmt.Println(Port(8080))`. This prints `:8080`."],
    keyTakeaway: "If a type has `String() string`, `fmt` uses it to format the value as text.",
    starterCode: `package main

import "fmt"

type Port int

func (p Port) String() string {
	return fmt.Sprintf(":%d", p)
}

func main() {
	fmt.Println(Port(8080))
}
`,
    solutionCode: `package main

import "fmt"

type Port int

func (p Port) String() string {
	return fmt.Sprintf(":%d", p)
}

func main() {
	fmt.Println(Port(8080))
}
`,
    tests: [{ id: "t1", description: "Prints :8080", type: "stdout_exact", expected: ":8080" }],
  },
  {
    id: "10-15",
    moduleId: "10-interfaces",
    title: "error interface",
    slug: "error-interface",
    explanationMarkdown: `# error interface

Go's built-in \`error\` is an interface with one method: \`type error interface { Error() string }\`. Any struct with \`Error() string\` satisfies \`error\`. You can use that struct where an \`error\` is required. Your struct can also hold extra data, such as a field name or an HTTP status code. HTTP means the rules for web requests.`,
    exercise: `Write this code:

1. Define \`ValidationError\` with a \`Field string\` field.
2. Write \`Error() string\` on \`ValidationError\`.
3. Return a \`ValidationError\` as \`error\` from \`validateEmail("")\`.
4. Print the result. The output is \`invalid field: email\`.`,
    hints: ["Use `Error() string`. Write `func (e ValidationError) Error() string`.", "Return `\"invalid field: \" + e.Field`.", "Return the `ValidationError` value as `error`. Print it with `fmt.Println`."],
    keyTakeaway: "`error` is an interface with `Error() string`, and a struct with that method can carry extra data such as a field name.",
    starterCode: `package main

import "fmt"

type ValidationError struct{ Field string }

func (e ValidationError) Error() string {
	return "invalid field: " + e.Field
}

func validateEmail(s string) error {
	if s == "" {
		return ValidationError{Field: "email"}
	}
	return nil
}

func main() {
	fmt.Println(validateEmail(""))
}
`,
    solutionCode: `package main

import "fmt"

type ValidationError struct{ Field string }

func (e ValidationError) Error() string {
	return "invalid field: " + e.Field
}

func validateEmail(s string) error {
	if s == "" {
		return ValidationError{Field: "email"}
	}
	return nil
}

func main() {
	fmt.Println(validateEmail(""))
}
`,
    tests: [{ id: "t1", description: "Prints invalid field: email", type: "stdout_exact", expected: "invalid field: email" }],
  },
  {
    id: "10-16",
    moduleId: "10-interfaces",
    title: "Designing interfaces",
    slug: "designing-interfaces",
    explanationMarkdown: `# Designing interfaces

Accept interfaces and return structs is a common Go rule. A producer is code that creates and returns a value. A consumer is code that uses the value. Producers should return concrete structs. Then callers can use all fields and methods. Consumers should define small interfaces. A small interface lists only the methods the consumer calls.`,
    exercise: `Write this code:

1. Write \`NewMemCache()\`. Return a pointer to \`MemCache\`, a concrete struct.
2. Define \`Getter\` with \`Get(string) string\`.
3. Write \`readKey(c Getter, k string)\`. It accepts the \`Getter\` interface.
4. In \`main\`, call \`readKey(cache, "env")\` where \`cache\` is from \`NewMemCache()\`.`,
    hints: ["Return `*MemCache` from `NewMemCache()`.", "Write `type Getter interface { Get(string) string }`.", "Write `readKey(cache, \"env\")` in `main`."],
    keyTakeaway: "Return concrete structs from producers and accept small interfaces in consumers.",
    starterCode: `package main

import "fmt"

type Getter interface{ Get(key string) string }

type MemCache struct{ m map[string]string }

func NewMemCache() *MemCache {
	return &MemCache{m: map[string]string{"env": "prod"}}
}

func (c *MemCache) Get(key string) string { return c.m[key] }

func readKey(g Getter, k string) {
	fmt.Println(g.Get(k))
}

func main() {
	cache := NewMemCache()
	readKey(cache, "env")
}
`,
    solutionCode: `package main

import "fmt"

type Getter interface{ Get(key string) string }

type MemCache struct{ m map[string]string }

func NewMemCache() *MemCache {
	return &MemCache{m: map[string]string{"env": "prod"}}
}

func (c *MemCache) Get(key string) string { return c.m[key] }

func readKey(g Getter, k string) {
	fmt.Println(g.Get(k))
}

func main() {
	cache := NewMemCache()
	readKey(cache, "env")
}
`,
    tests: [{ id: "t1", description: "Prints prod", type: "stdout_exact", expected: "prod" }],
  },
];
