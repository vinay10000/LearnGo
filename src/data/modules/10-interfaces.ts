import type { Lesson } from "@/types/curriculum";

export const MODULE_10_LESSONS: Lesson[] = [
  {
    id: "10-01",
    moduleId: "10-interfaces",
    title: "Introduction to Interfaces",
    slug: "introduction-to-interfaces",
    explanationMarkdown: `# Introduction to Interfaces

You have a function that prints a report. Today it takes a \`Dog\`. Next month it needs a \`Cat\`, and after that a \`Robot\`. With a concrete type in the signature, every new type means another \`switch\` case, and every case is a place to forget a branch.

An interface removes the switch. It is a list of method signatures and nothing else. Any type that has all of those methods can be used where the interface is expected.

| Piece | Code | What it does |
| :--- | :--- | :--- |
| Interface | \`type Speaker interface { Speak() string }\` | names the behaviour |
| Concrete type | \`type Dog struct{}\` | holds the data |
| Method | \`func (d Dog) Speak() string { return "Woof!" }\` | supplies the behaviour |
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

## An interface holds no data

\`Speaker\` has no fields and no function bodies. That is not a shortcut, it is the point. The interface describes the call. The concrete type supplies everything behind it.

When you assign \`Dog{}\` to \`s\`, Go checks the method set right there. If \`Dog\` is missing \`Speak\`, or has \`Speak() (string, error)\`, the assignment does not compile. You find out at build time, not when a customer clicks.

## A type joins without asking

There is no \`implements\` keyword. \`Dog\` never mentions \`Speaker\`. It has the method, so it fits. That means you can write an interface for a type you do not own, including types in the standard library.

The cost is that satisfaction is invisible where the type is defined. Reading \`type Dog struct{}\` tells you nothing about the interfaces it matches. You have to read the methods.

## The caller stops naming types

Inside \`main\`, the only type mentioned is \`Speaker\`. The code calls \`s.Speak()\` and does not care what is underneath. Swap in a \`Cat\` and \`main\` keeps compiling, provided \`Cat\` also has \`Speak() string\`.

That is the whole trade. You lose direct access to the concrete type's other fields and methods. You gain the ability to change the implementation without editing the caller.

> **Why it matters:** a test can pass a fake speaker that returns a fixed string. No database, no network, no file. The code under test cannot tell the difference, so the test stays fast and repeatable.

## Start from the consumer

Write the interface where it is used, not where the type lives. \`main\` needs one thing: a sound. So \`Speaker\` has one method. If a second caller needs a name as well, that caller can declare its own small interface.

When a second type needs the same call, that is your signal. Put the interface at the call site, list only the methods that caller uses, and leave the concrete types concrete.`,
    exercise: `A vet clinic is building a check-in screen. The screen only needs one thing from an animal: the sound it makes. It must not care whether the animal is a dog, a cat, or a robot.

1. Keep \`Speaker\` as the only type the screen mentions. It lists one method that returns a string.
2. Give \`Dog\` that method, with \`Dog\` as the receiver and \`"Woof!"\` as the return value.
3. Hold a \`Dog\` in a \`Speaker\` variable and print the result of the call.

Before you run it, write down what \`s.Speak()\` returns and why the compiler accepts the assignment. Then check your answer against the output.

\`\`\`
Expected output:
Woof!
\`\`\``,
    hints: [
      "An interface lists method signatures with no bodies. A type fits when it has every listed method with the same signature.",
      "The method needs a receiver: `func (Dog) Speak() string { return \"Woof!\" }`.",
      "`var s Speaker = Dog{}` compiles because `Dog` has `Speak() string`. `fmt.Println(s.Speak())` prints `Woof!`.",
    ],
    keyTakeaway:
      "An interface describes behaviour, not data. A type joins it by having the methods, with no declaration of intent.",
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

You need a formatter. The first version handles uppercase. Later someone adds one that redacts secrets, then one that pads columns. If the code calls a concrete formatter type, each addition leaks into the caller.

An interface declaration is where you stop that leak. You write the method set once, give it a name, and every implementation is checked against it.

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

## Signatures have no bodies

An interface method ends at the return type. There is no function body, because an interface does not do work. It only says which calls are allowed.

The compiler compares the full signature: the name, the parameter types, the result types, and their order. Parameter names do not matter. \`Format(text string) string\` and \`Format(s string) string\` are the same method. \`Format(string) (string, error)\` is a different one, and a type with only that method does not satisfy \`Formatter\`.

## Name it after the job

The standard library uses short names that end in \`-er\`: \`Reader\`, \`Writer\`, \`Closer\`, \`Stringer\`. The convention exists so a reader can guess the method without opening the file. \`Formatter\` implies \`Format\`, and \`Saver\` implies \`Save\`.

Avoid names like \`IUserService\` or \`AbstractFormatter\`. Go has no prefix convention, and an interface is already an abstraction. Name the behaviour, not the layer.

## Declare it where it is used

A package that exports a formatter should usually export the concrete type. The interface belongs to the code that calls it. That way each caller lists only the methods it needs, and adding a method to the type never breaks anyone.

If you do export the interface, treat it as a promise. Adding a method to a published interface breaks every implementation outside your module. That is a breaking change in a minor release.

> **Gotcha:** an empty interface body, \`interface{}\`, means "no required methods", so every type satisfies it. That is not a small formatter contract. It is \`any\`, and it gives the caller no useful guarantee.

## Keep the first version tiny

Start with the method you actually call today. A one-method interface is easy to implement, easy to fake in a test, and easy to widen later at the call site.

\`\`\`go
var f Formatter = UpperFormatter{}
fmt.Println(f.Format("go")) // GO
\`\`\`

The variable holds the interface, the value holds the concrete type. The next lessons cover what is inside that pair and how to check it at runtime.

The practical rule: declare the smallest interface that the calling code needs, and give a one-method interface the name of its method plus \`-er\`.`,
    exercise: `A log pipeline needs to normalise messages before they are written. For now, normalising means uppercase. Later it may mean redaction, and the pipeline must not change when that happens.

1. Declare \`Formatter\` with exactly one method, \`Format\`, that takes a string and returns a string.
2. Implement it on \`UpperFormatter\` using \`strings.ToUpper\`.
3. Hold the value in a \`Formatter\` and print the formatted result for the input \`"go"\`.

Keep the interface body free of implementation. Only the concrete type does work.

\`\`\`
Expected output:
GO
\`\`\``,
    hints: [
      "An interface declaration lists method signatures only. The concrete type supplies the body.",
      "Write `type Formatter interface { Format(s string) string }` and `func (UpperFormatter) Format(s string) string { return strings.ToUpper(s) }`.",
      "`var f Formatter = UpperFormatter{}` then `fmt.Println(f.Format(\"go\"))` prints `GO`.",
    ],
    keyTakeaway:
      "Declare the smallest interface the caller needs, and name a one-method interface after its method with an `-er` ending.",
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

A method signature drifts during a refactor. Someone adds an error return, or renames a parameter type, and the code still compiles because nothing called it yet. Then a caller assigns the type to an interface and the build fails on a line nobody touched.

The fix is one line next to the type. It asks the compiler to check the contract on every build.

| Interface method | Implementation | Satisfies? |
| :--- | :--- | :--- |
| \`Save(data string) error\` | \`func (f *FileSaver) Save(data string) error\` | yes |
| \`Save(data string) error\` | \`func (f *FileSaver) Save(data string)\` | no, missing result |
| \`Save(data string) error\` | \`func (f *FileSaver) Save(d string) error\` | yes, names may differ |

## The signature must match exactly

Implementing an interface is not a declaration. It is a coincidence of method sets, checked by the compiler at the assignment. The method name, parameter types, and result types all have to line up. Parameter names are only documentation.

Return types matter as much as parameter types. Returning a concrete \`*MyError\` where the interface says \`error\` does not satisfy it, because the signature has to match, not just be convertible.

## Pointer receivers change the method set

This is the part that catches people. The method set of \`*FileSaver\` includes methods defined on both \`FileSaver\` and \`*FileSaver\`. The method set of \`FileSaver\` includes only the value receiver methods.

So if \`Save\` has a pointer receiver, \`*FileSaver\` satisfies \`Saver\` but \`FileSaver\` does not. Assigning a value gives you:

\`\`\`
cannot use FileSaver{} (value of type FileSaver) as Saver value:
	FileSaver does not implement Saver (method Save has pointer receiver)
\`\`\`

That error message is long, but it names the exact problem. Read the last line first.

## Lock the contract at compile time

Add this near the type:

\`\`\`go
var _ Saver = (*FileSaver)(nil)
\`\`\`

Three things happen here. \`_\` is the blank identifier, so the variable is never used and never read. \`(*FileSaver)(nil)\` is a typed nil pointer, so no struct is allocated. The assignment itself is checked at compile time.

If \`Save\` changes shape, the package stops building at this line, which is the line closest to the cause. That is much better than a failure in a handler three packages away.

> **Why it matters:** an interface check costs nothing at runtime and turns a class of production bug into a build error. Put it next to the type it guards, not in a test file.

## Keep the pointer in the assertion

If your methods use pointer receivers, assert the pointer type. If they use value receivers, either form works, because \`*FileSaver\` also has the value methods.

The practical rule: write the method on the receiver you need, then assert the same receiver shape with \`var _ Interface = (*Type)(nil)\`.`,
    exercise: `You are adding a file-backed store to a service. Before wiring it into the handler, you want the build to fail if the method signature ever drifts.

1. Implement \`Save(data string) error\` on \`*FileSaver\`. Print \`saved: \` followed by the data, then return \`nil\`.
2. Add the compile-time assertion \`var _ Saver = (*FileSaver)(nil)\` at package scope.
3. In \`main\`, call \`Save("ok")\` through a \`Saver\` value and discard the returned error.

The assertion must use the pointer type, because \`Save\` has a pointer receiver.

\`\`\`
Expected output:
saved: ok
\`\`\``,
    hints: [
      "A type satisfies an interface when every method exists with the same name, parameters, and results.",
      "Declare `func (f *FileSaver) Save(data string) error` and end it with `return nil`.",
      "`var _ Saver = (*FileSaver)(nil)` at package level. The blank name throws the value away, but the assignment is still type checked.",
    ],
    keyTakeaway:
      "Put `var _ Interface = (*Type)(nil)` next to the type so signature drift fails the build, not the caller.",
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

You need to read a string. You do not need a file handle, a close method, or a seek. The standard library type you already have does more than you need, and you cannot edit it.

Go lets you describe just the part you use. There is no \`implements\` keyword and no registration step. If the type has the method, it fits.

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

## The method set is the whole contract

\`*strings.Reader\` has a \`Len() int\` method. That is the only reason the assignment compiles. Nobody wrote a line connecting the two types. The compiler compares the method set on the spot.

This is not weaker than an explicit declaration. The check still happens at compile time. If \`Len\` were removed from \`strings.Reader\` tomorrow, your build would fail at this assignment.

## Interfaces belong to the consumer

The package that defines a type should not decide which interfaces it satisfies. A library author cannot guess whether you need a reader, a writer, or a length reporter.

So the interface lives in your package, next to the function that needs it. You get a narrow contract, and the library keeps its full type. Both sides stay independent.

This is also why you rarely need wrapper types. A wrapper adds a layer and a file. An interface declaration adds one line.

## What it costs you

Implicit satisfaction means a type can match an interface by accident. If your interface is \`Close() error\`, then files, network connections, and database handles all qualify. They probably do not mean the same thing.

The defence is naming. Call the interface after the meaning you want, not just the method. \`Flusher\` is clearer than \`Closer\` when the job is flushing a buffer.

> **Gotcha:** adding a method to a type can make it satisfy an interface somewhere else without any code change on your side. That is usually helpful. It can also change which generic constraint or library function accepts it, so a new method is not always a private change.

## Check it where you use it

Implicit implementation makes the assignment the only proof. Keep that assignment in a place the compiler visits, not in a comment.

\`\`\`go
func reportLen(r StringReader) {
	fmt.Println("len:", r.Len())
}
\`\`\`

The parameter type does the checking. Any caller that passes a type without \`Len\` gets an error before the program runs.

The practical rule: declare the interface in the package that calls it, and let the assignment prove the match.`,
    exercise: `A service logs the size of a payload before decoding it. It receives a \`*strings.Reader\` from another package, and you do not want to wrap it or copy its bytes.

1. Declare a \`StringReader\` interface with one method, \`Len() int\`.
2. Build a reader from \`"hello"\` with \`strings.NewReader\` and assign it to a \`StringReader\` variable. Do not cast or wrap it.
3. Print \`len: \` followed by the value of \`Len()\`.

The point is that the standard library type never mentions your interface. The assignment is the proof.

\`\`\`
Expected output:
len: 5
\`\`\``,
    hints: [
      "Nothing needs to declare that `*strings.Reader` implements your interface. The compiler checks its method set at the assignment.",
      "`strings.NewReader(\"hello\")` returns `*strings.Reader`, which already has `Len() int`.",
      "`var r StringReader = strings.NewReader(\"hello\")` then `fmt.Println(\"len:\", r.Len())` prints `len: 5`.",
    ],
    keyTakeaway:
      "Go interfaces are satisfied by method sets, not by declarations, so you can define one for a type you do not own.",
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

\`fmt.Println\` accepts an int, a string, a struct, and a slice all in the same call. JSON decoding gives you objects whose shape you did not declare. Something in the type system has to allow a value whose type you do not know yet.

That something is \`any\`. It is an interface with zero methods, so every type satisfies it.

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

## Zero methods means every type fits

An interface is a list of required methods. An empty list requires nothing, so nothing can fail the check. That is the only reason \`any\` works.

\`any\` and \`interface{}\` are the same type. \`any\` is an alias added in Go 1.18, so the two spellings are interchangeable and identical in every way. New code should use \`any\`.

## You get the value back with an assertion

Storing a value in \`any\` erases what the compiler knows about it. You cannot call \`len\`, add one, or read a field. The type is still inside the value at runtime, but the compiler will not let you use it without asking.

\`\`\`go
var v any = "hello"
n := len(v)      // compile error
s := v.(string)  // works
n = len(s)       // fine
\`\`\`

The assertion is a runtime check. Use the comma-ok form when the type might not match, which the next lesson covers.

## Prefer a real type when you have one

\`any\` is right at the edges: a logger, a JSON blob, a test helper that formats values. It is wrong in the middle of your domain, because every use moves a type check from compile time to runtime.

Generics solve part of the same problem with type safety kept. A function that works for any slice is better written as \`func first[T any](items []T) T\`, not with \`[]any\`.

## Spreading a slice into arguments

\`fmt.Println\` is variadic. It takes a list of arguments, so passing a slice needs \`...\`:

\`\`\`go
items := []any{42, "go", true}
fmt.Println(items)    // [42 go true]
fmt.Println(items...) // 42 go true
\`\`\`

Same values, different call shape. The brackets disappear because the elements become separate arguments.

> **Gotcha:** \`fmt.Println(items)\` prints the slice with brackets, and no amount of type knowledge changes that. If a test expects \`42 go true\`, you need the \`...\`.

## Keep the escape hatch small

Pass \`any\` across one boundary, then convert to a real type as soon as you can. A program where everything is \`any\` still runs, but the compiler can no longer help you, and you have traded one strong language for a weak one.

The practical rule: use \`any\` at boundaries, assert on the other side, and keep concrete types inside.`,
    exercise: `An audit log collects values of different types before writing them to a file. The writer takes a list of arguments, not a slice.

1. Build a slice of \`any\` holding \`42\`, \`"go"\`, and \`true\`.
2. Print all three values on one line, separated by single spaces.
3. Do not print the slice itself. The output must have no brackets.

If you see \`[42 go true]\`, you printed the slice instead of its elements.

\`\`\`
Expected output:
42 go true
\`\`\``,
    hints: [
      "A `[]any` holds values of different types. Printing it directly prints the slice, brackets included.",
      "`fmt.Println` is variadic, so `items...` spreads the slice into separate arguments.",
      "`items := []any{42, \"go\", true}` then `fmt.Println(items...)` prints `42 go true`.",
    ],
    keyTakeaway:
      "`any` accepts every value but tells you nothing about it. Use it at boundaries, then assert or switch back to a concrete type.",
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

You print a variable with \`%T\` and get \`int\`. Then you print the same variable later in the run and get \`string\`. Nothing was redeclared. The variable kept its name and its declared type, and the thing inside it changed.

That is because an interface value is not one value. It is a pair: a concrete type and a value of that type.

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

## One type word, one value word

You can think of an interface value as two slots. The first slot records which concrete type is stored. The second holds the actual data, or a pointer to it.

Assigning \`7\` fills the type slot with \`int\` and the value slot with \`7\`. Assigning \`"seven"\` replaces both slots. The variable itself is still the same \`any\` variable.

\`%T\` reads the type slot. \`%v\` reads the value slot and formats it. That is why the two verbs together tell you exactly what is inside.

## The static type never changes

The declared type of \`v\` is \`any\`, always. The compiler allows any assignment to it, and it only lets you use the methods that \`any\` lists. Since \`any\` lists none, you can print \`v\` but you cannot call a string method on it.

To use the stored value with its own methods, you need a type assertion or a type switch. The type information is there at runtime, but the compiler will not trust it without a check.

## Copying copies the pair

\`\`\`go
var a any = 7
b := a
a = "changed"

fmt.Println(a, b) // changed 7
\`\`\`

The copy took both words. Reassigning \`a\` later does not touch \`b\`. For structs, the value word may hold a copy of the struct, so changes through one interface value are not visible through the other unless the struct contains pointers.

## Comparing interface values

\`==\` on two interface values first compares the dynamic types. If the types differ, the result is \`false\`. If the types match, it compares the values.

\`\`\`go
var a any = 7
var b any = 7
fmt.Println(a == b) // true
\`\`\`

If the dynamic type is not comparable, such as a slice or a map, the comparison panics at runtime. The compiler cannot stop it, because it does not know what will be stored.

> **Gotcha:** the type slot can be filled while the value slot is nil. That is how a nil pointer inside an error makes \`err != nil\` true. A later lesson covers that trap in detail.

## Use the pair, do not guess

When debugging, print both \`%T\` and \`%v\`. The type tells you which branch of your code should have run, and the value tells you what data arrived. Guessing from the value alone is how interface bugs survive.

The practical rule: an interface value carries its concrete type at runtime, but the compiler only lets you use the interface's own methods until you assert.`,
    exercise: `A debug logger prints values as they pass through a queue. The same variable is reused for two jobs, and you need to prove that its stored type changes while its declared type does not.

1. Declare \`var v any\` and assign the integer \`7\`.
2. Print the type and the value on one line, separated by a colon. Use \`%T\` and \`%v\`.
3. Reassign \`v\` to \`"seven"\` and print the same two fields again.

The variable must be declared once. Only its contents change.

\`\`\`
Expected output:
int:7
string:seven
\`\`\``,
    hints: [
      "An interface value stores a concrete type and a value. `%T` prints the stored type, `%v` prints the value.",
      "`fmt.Printf(\"%T:%v\\n\", v, v)` passes the same variable twice, once for each verb.",
      "Assign `v = \"seven\"` before the second print, or both lines will start with `int:`.",
    ],
    keyTakeaway:
      "An interface value carries a concrete type and a value. The declared interface type only limits what you can call without an assertion.",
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

A config file loads a value as \`any\`. Your code needs the string inside it. The check seems obvious, so you write the short form, and it works for months. Then a number shows up in that field and the service panics on a line that has not changed.

The comma-ok form exists to make that impossible.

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

## The single-value form panics

A failed assertion is a runtime error, not a compile error, because the compiler cannot know what an \`any\` holds. The panic message names both types:

\`\`\`
panic: interface conversion: interface {} is string, not int
\`\`\`

That message is useful when you are debugging and terrible when it reaches a user. In a handler, a panic takes down the request and may take down the process, depending on your recovery setup.

## Comma-ok turns the panic into a bool

The two-value form never panics on a type mismatch. It returns the zero value of the requested type and \`false\`.

\`\`\`go
n, ok := x.(int)
if !ok {
	fmt.Println("not an int")
}
\`\`\`

Use this whenever the type comes from outside your code: JSON, a plugin, a cache, an environment variable. If the type is guaranteed by a line you just wrote, the single-value form is acceptable, but the two-value form still reads better in a review.

## Assert to the exact type

The assertion compares the dynamic type, not convertibility. \`int\` and \`int64\` are different. A value stored as \`float64(3)\` fails \`x.(int)\`, even though \`3\` prints the same.

Pointers matter too. If you stored \`*MyErr\`, asserting \`MyErr\` fails. You need \`x.(*MyErr)\`.

You can also assert to an interface type. \`r, ok := v.(io.Reader)\` asks whether the stored type has \`Read\`, which is the same rule the compiler uses for assignment.

> **Gotcha:** a type assertion on a nil interface always fails, including the single-value form, so it panics. Check \`v == nil\` first if nil is a legal state.

## Prefer the switch when there are several types

One assertion is fine. Three in a row is a sign you want a type switch, which the next lesson covers. It reads better and the compiler can warn about duplicate cases.

\`\`\`go
s, _ := x.(string)
_, ok := x.(int)
fmt.Printf("str=%s intOk=%v\\n", s, ok)
\`\`\`

Ignoring the \`ok\` from the first assertion is safe here because \`x\` is known to hold a string. In real code, check it.

The practical rule: use \`val, ok := iface.(T)\` whenever the type might not match, and reserve the one-value form for genuine invariants.`,
    exercise: `A feature flag service stores values as \`any\` because flags can be strings, numbers, or booleans. Your handler reads one flag and reports both a string value and whether an integer is present.

1. Start with \`var x any = "levelup"\`.
2. Assert \`x\` to \`string\` and keep the value.
3. Assert \`x\` to \`int\` and keep only the ok flag. Do not panic on the mismatch.
4. Print \`str=\` and the string, then \` intOk=\` and the bool, on one line.

The int assertion must fail, because the stored type is a string.

\`\`\`
Expected output:
str=levelup intOk=false
\`\`\``,
    hints: [
      "The two-value form `v, ok := x.(T)` never panics. On a mismatch you get the zero value and `false`.",
      "Use `s, _ := x.(string)` for the value and `_, ok := x.(int)` for the check.",
      "`fmt.Printf(\"str=%s intOk=%v\\n\", s, ok)` prints `str=levelup intOk=false`.",
    ],
    keyTakeaway:
      "Use `val, ok := iface.(T)` whenever the type might not match. The one-value form is for cases where a wrong type is a real bug.",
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

A message queue delivers a payload as \`any\`. It might be an int, a string, a bool, or a shape you have never seen. You need to handle the known types and keep going for the rest.

You could write a chain of comma-ok assertions. A type switch does the same work in one block and binds the concrete value in each branch.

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

## One switch, many shapes

The syntax is \`x.(type)\`, and it is only legal inside a switch. You are not asserting a single type. You are asking the runtime to compare the dynamic type against each case in order.

Cases are checked top to bottom and the first match wins. Unlike a normal switch, this one has no fallthrough and no expressions in the cases. Each case is a type.

## v has a different type in each branch

The bound variable \`v\` is the interesting part. In \`case int\`, \`v\` is an \`int\`. In \`case string\`, \`v\` is a \`string\`. You can pass it to functions and use its methods without another assertion.

\`\`\`go
case int:
	fmt.Println(v + 1) // v is an int here
\`\`\`

If you write \`case int, int64:\`, then \`v\` keeps the interface type \`any\`, because the compiler cannot pick one concrete type for both. You would need another assertion before doing math.

## Order matters when interfaces overlap

A case can be an interface type. \`case io.Reader:\` matches any value whose type has \`Read\`. Those cases can overlap, so put the most specific one first.

For concrete types there is no overlap. A value has exactly one dynamic type, so \`case int\` and \`case string\` can never both match, and the compiler rejects duplicate cases.

> **Gotcha:** if you use \`x\` instead of \`v\` inside a branch, you are working with the interface again. \`fmt.Printf("%d", x)\` in \`case int\` prints a formatting error, not the number, because the static type is still \`any\`.

## Use default for the unknown

Always include a default branch when the input comes from outside your program. It is the only place that catches a type you did not plan for, and it is a good spot for a metric or a log line.

If the set of types is closed and you control every caller, you can leave default out. Then an unexpected type does nothing, silently, which is rarely what you want.

## Reach for it after the second type

One type check is a comma-ok assertion. Two or more is a type switch. The switch keeps the handling in one place and makes the list of supported types readable at a glance.

The practical rule: use a type switch when an interface value can hold several known types, and always include a default at the boundary.`,
    exercise: `A small event bus delivers values as \`any\`. The first handler needs to log integers and strings differently, and print \`other\` for anything else.

1. Write \`inspect(x any)\` with a type switch on \`x.(type)\`.
2. In \`case int\`, print \`int:\` followed by the number.
3. In \`case string\`, print \`str:\` followed by the text.
4. In \`default\`, print \`other\`.
5. Call \`inspect(10)\` and \`inspect("hi")\` from \`main\`.

Use the bound variable from the switch, not the original parameter, inside the numeric branch.

\`\`\`
Expected output:
int:10
str:hi
\`\`\``,
    hints: [
      "A type switch has no operand after `switch`: you write `switch v := x.(type)`.",
      "Use `case int:` and `case string:`. In each branch, `v` already has that concrete type.",
      "`fmt.Printf(\"int:%d\\n\", v)` and `fmt.Printf(\"str:%s\\n\", v)`, then call `inspect(10)` and `inspect(\"hi\")`.",
    ],
    keyTakeaway:
      "A type switch is the readable form of many comma-ok assertions. Inside each case, the bound variable already has the concrete type.",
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

A service in production rarely does just one thing. It needs to start up, shut down cleanly, and maybe report its health. If you put every method into one giant interface, callers that only need to stop the service are forced to care about starting it too.

Go solves this with interface embedding. You define small, single-purpose interfaces and list them inside a larger interface:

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

## How embedding builds a larger contract

When you embed \`Starter\` and \`Stopper\` inside \`Lifecycle\`, Go copies all of their method signatures into \`Lifecycle\`. Any type that implements both \`Start()\` and \`Stop()\` automatically satisfies \`Lifecycle\`, \`Starter\`, and \`Stopper\` at the same time.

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

There is no \`implements\` keyword and no inheritance tree. A value of type \`Lifecycle\` can be passed to a function expecting a \`Starter\`, a \`Stopper\`, or a \`Lifecycle\`.

> **Why it matters:** the Go standard library is built this way. \`io.ReadCloser\`, \`io.ReadWriter\`, and \`io.ReadWriteCloser\` are all composed from three tiny one-method interfaces: \`Reader\`, \`Writer\`, and \`Closer\`.

## What happens when embedded methods collide

Before Go 1.14, embedding two interfaces that shared the same method name was a compile error. Since Go 1.14, overlapping method sets are allowed as long as the colliding methods have the exact same signature:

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

If the signatures differ, such as \`Name() string\` in one interface and \`Name() int\` in the other, the compiler rejects the embedded interface immediately.

## Keeping embedded interfaces focused

Embed interfaces when a caller genuinely needs the combined behavior, such as a runner that both starts and stops a worker. If a function only needs to shut something down during cleanup, ask for \`Stopper\` instead of \`Lifecycle\`.

Define small interfaces first and embed them only where a combined contract is actually needed.`,
    exercise: `You are building a service runner that manages startup and shutdown hooks for background workers.

1. Define \`Starter\` with \`Start()\` and \`Stopper\` with \`Stop()\`.
2. Embed both inside a \`Lifecycle\` interface.
3. Implement \`Start()\` (printing \`start\`) and \`Stop()\` (printing \`stop\`) on \`App\`.
4. Assign \`App{}\` to a \`Lifecycle\` variable and call both methods.

\`\`\`
Expected output:
start
stop
\`\`\``,
    hints: [
      "Interface embedding lists other interface names inside an interface block, without method bodies.",
      "Declare `type Lifecycle interface { Starter; Stopper }` and implement `Start()` and `Stop()` on `App`.",
      "In `main()`, assign `var lc Lifecycle = App{}` and call `lc.Start()` followed by `lc.Stop()`.",
    ],
    keyTakeaway:
      "Embed small interfaces inside larger ones to build multi-method contracts without duplicating method signatures.",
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

In a real codebase, different packages care about different slices of the same data. A logging package only wants an object's name. A billing package only wants its account age. You should not have to split one \`User\` struct into three types just to satisfy different callers.

In Go, one concrete type can satisfy as many interfaces as you want at the same time. You do not declare any list of interfaces on the struct. You just give the struct the methods each interface asks for:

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

Because \`User\` has both \`GetName()\` and \`GetAge()\`, it is a valid \`Named\` and a valid \`Aged\` simultaneously.

## Why implicit satisfaction scales across packages

When interfaces are implicit, the author of \`User\` does not even need to know your interface exists. A third-party package can define a brand-new \`Named\` interface tomorrow, and your existing \`User\` struct already satisfies it without a single line of change.

\`\`\`go
var n Named = User{Name: "Ada", Age: 36}
var a Aged = User{Name: "Ada", Age: 36}
\`\`\`

Each interface variable only exposes the methods in its own contract. Through \`n\`, you can call \`GetName()\` but not \`GetAge()\`. Through \`a\`, you can call \`GetAge()\` but not \`GetName()\`.

> **Gotcha:** value vs. pointer receivers still apply per method. If \`GetName()\` uses a value receiver and \`GetAge()\` uses a pointer receiver, \`User{}\` satisfies \`Named\` only, while \`&User{}\` satisfies both \`Named\` and \`Aged\`.

## Catching missing methods at compile time

If a struct is meant to satisfy an interface in another package, a typo in a method name will not fail until someone passes the struct to that interface. You can lock in the check with a blank-identifier assignment:

\`\`\`go
var _ Named = User{}
var _ Aged = (*User)(nil)
\`\`\`

This allocates nothing at runtime and forces the compiler to verify the contract right next to your struct definition.

Give a type the methods each caller needs, and let Go's implicit matching connect them without coupling.`,
    exercise: `You have a \`User\` record in an admin service that needs to satisfy two independent contracts: \`Named\` for display labels and \`Aged\` for age checks.

1. Define \`Named\` with \`GetName() string\` and \`Aged\` with \`GetAge() int\`.
2. Define \`User\` with \`Name string\` and \`Age int\`, and implement both methods.
3. Assign \`u := User{Name: "Ada", Age: 36}\` to both \`var n Named\` and \`var a Aged\`.
4. Print \`n.GetName()\` and \`a.GetAge()\` on one line separated by a space.

\`\`\`
Expected output:
Ada 36
\`\`\``,
    hints: [
      "A single struct satisfies multiple interfaces as soon as it implements all of their methods.",
      "Implement `func (u User) GetName() string` and `func (u User) GetAge() int` on `User`.",
      "Assign `var n Named = u` and `var a Aged = u`, then call `fmt.Println(n.GetName(), a.GetAge())`.",
    ],
    keyTakeaway:
      "One concrete type can satisfy any number of independent interfaces at the same time simply by implementing their methods.",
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

You write a helper that returns an \`error\`. Everything succeeds, so your helper returns a \`*MyErr\` variable that happens to be \`nil\`. Back in \`main\`, \`if err != nil\` triggers anyway and aborts a healthy request.

This happens because an interface value in Go is a two-word pair: a concrete **type** and a concrete **value**. An interface equals \`nil\` only when **both** parts are \`nil\`:

| Code | Concrete Type | Concrete Value | \`e == nil\` |
| :--- | :--- | :--- | :--- |
| \`var e error\` | \`nil\` | \`nil\` | \`true\` |
| \`var p *MyErr = nil; e = p\` | \`*MyErr\` | \`nil\` | \`false\` |
| \`e = &MyErr{}\` | \`*MyErr\` | \`&MyErr{}\` | \`false\` |

## Why a typed nil pointer is not a nil interface

When you assign \`var p *MyErr = nil\` to \`var e error\`, Go stores \`*MyErr\` in the type slot and \`nil\` in the value slot. Because the type slot is no longer empty, \`e == nil\` evaluates to \`false\`.

\`\`\`go
type MyErr struct{}

func (*MyErr) Error() string { return "err" }

func broken() error {
	var p *MyErr = nil
	return p // traps callers: err != nil is true!
}
\`\`\`

Even though \`p\` is \`nil\`, the returned \`error\` interface holds a non-nil type descriptor. Any caller checking \`if err != nil\` will think an error occurred.

> **Gotcha:** calling \`err.Error()\` on a typed nil inside an interface can also panic if \`Error()\` reads struct fields, because the receiver pointer is \`nil\`.

## How to avoid the nil-interface trap

Never store a concrete error pointer in a variable and return it blindly at the end of a function. Return the untyped \`nil\` literal directly on the success path:

\`\`\`go
func fixed() error {
	// ... work succeeds ...
	return nil
}
\`\`\`

If you are checking whether an interface holds a \`nil\` value or is completely empty, remember that \`== nil\` only tests whether the interface itself has no type and no value.

Always return untyped \`nil\` for an interface return type when there is no error.`,
    exercise: `You are debugging an error-handling bug where \`if err != nil\` fires even though no error was created. Write a small check to prove how Go treats an untyped \`nil\` interface versus a typed \`nil\` pointer.

1. Define \`MyErr\` with \`func (*MyErr) Error() string\`.
2. Declare \`var e error\` and record \`bareNil := e == nil\`.
3. Assign \`var p *MyErr = nil\` to \`e\` and record \`typedPtrNil := e == nil\`.
4. Print \`bareNil=<val> typedPtrNil=<val>\`.

\`\`\`
Expected output:
bareNil=true typedPtrNil=false
\`\`\``,
    hints: [
      "An interface is `nil` only when both its concrete type and concrete value are `nil`.",
      "Compare `e == nil` before assigning `p` (a `*MyErr` with value `nil`) and again after `e = p`.",
      "Use `fmt.Printf(\"bareNil=%v typedPtrNil=%v\\n\", bareNil, typedPtrNil)` to print the result.",
    ],
    keyTakeaway:
      "An interface is `nil` only when both its type and value are `nil`, so always return untyped `nil` instead of a typed `nil` pointer.",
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

Suppose you write a helper that logs a message to disk, so you make it accept \`*os.File\`. Next week you want to test that helper in memory without touching the filesystem, and you realize \`*os.File\` is hard to fake.

Interface composition solves this by breaking capabilities into tiny building blocks and combining them only where needed:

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

A concrete type like \`*Buf\` or \`*os.File\` can implement both \`Read\` and \`Write\`, while your logging helper only asks for \`Writer\`.

## Ask for the smallest piece you actually use

When \`logTo\` takes a \`Writer\` instead of a \`ReadWriter\` or a \`*Buf\`, it accepts anything that has a \`Write(string)\` method. A production file, a network socket, and an in-memory \`*Buf\` all work out of the box.

\`\`\`go
func logTo(w Writer, msg string) {
	w.Write(msg)
}
\`\`\`

If you had written \`func logTo(rw ReadWriter, msg string)\`, a write-only destination like a log forwarder could not be passed in unless it also implemented a dummy \`Read()\` method.

> **Rule of thumb:** compose larger interfaces like \`ReadWriter\` for types that genuinely need both sides, but keep function parameters as narrow as possible, such as \`Writer\` or \`Reader\`.

## Testing gets simpler without mocks

Because \`logTo\` only needs \`Writer\`, your unit test can pass a three-line \`*Buf\` struct instead of opening a temp file or pulling in a mocking framework. After \`logTo(b, "composed")\` runs, the test reads \`b.Read()\` directly to assert what was written.

Pointer receivers matter here. Notice that \`Write\` mutates \`Buf\`, so \`func (b *Buf) Write(s string)\` must use a pointer receiver. That means \`&Buf{}\` satisfies \`Writer\` and \`ReadWriter\`, while a value \`Buf{}\` does not.

Split capabilities into small interfaces, compose them when a caller needs more than one, and pass the narrowest slice to each function.`,
    exercise: `You are replacing a concrete file logger with a composable interface so tests can capture log output in memory.

1. Define \`Reader\` (\`Read() string\`), \`Writer\` (\`Write(string)\`), and \`ReadWriter\` embedding both.
2. Implement \`Write\` and \`Read\` on \`*Buf\` (storing a \`string\` field).
3. Write \`logTo(w Writer, msg string)\` that calls \`w.Write(msg)\`.
4. Create \`b := &Buf{}\`, call \`logTo(b, "composed")\`, and print \`b.Read()\`.

\`\`\`
Expected output:
composed
\`\`\``,
    hints: [
      "Small composed interfaces let a function accept `Writer` even when the concrete type implements `ReadWriter`.",
      "Define `func (b *Buf) Write(s string)` with a pointer receiver so the struct field updates.",
      "In `main()`, pass `&Buf{}` to `logTo(b, \"composed\")` and print `b.Read()`.",
    ],
    keyTakeaway:
      "Compose small interfaces so types can support full capabilities while functions accept only the narrowest capability they need.",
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

Imagine a \`UserStore\` interface with twelve methods: \`Find\`, \`Create\`, \`Update\`, \`Delete\`, \`List\`, \`Count\`, and six more. A read-only HTTP handler that only looks up a user name now depends on all twelve methods. Every fake you write for that handler's tests needs eleven stub methods that panic or return \`nil\`.

Interface segregation means keeping interfaces small and specific to each caller instead of sharing one fat interface across the whole app:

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

## Why big interfaces hurt maintainability

A large interface couples unrelated callers together. If the admin package adds a new method to \`UserStore\`, every mock in the profile package breaks even though the profile package never calls that method.

When you split out \`UserFinder\`, \`UserRepo\` can still implement both \`Find\` and \`Delete\`, while \`showUser\` only asks for \`UserFinder\`:

\`\`\`go
type UserRepo struct{}

func (UserRepo) Find(id int) string { return fmt.Sprintf("user-%d", id) }
func (UserRepo) Delete(id int)      {}

func showUser(f UserFinder, id int) {
	fmt.Println(f.Find(id))
}
\`\`\`

> **Why it matters:** Rob Pike's Go proverb puts it plainly: "The bigger the interface, the weaker the abstraction." Most idiomatic Go interfaces have one or two methods.

## Where the interface should live

In Go, the **consumer** defines the interface, not the producer. Your database package does not need to export a \`UserStore\` interface at all. It exports the concrete \`UserRepo\` struct, and the handler package defines \`type UserFinder interface { Find(id int) string }\` right where it is used.

That way, each package declares only the exact methods it calls, and \`UserRepo\` satisfies all of them implicitly.

Define interfaces on the caller side with one to three methods, and leave the full method set on the concrete struct.`,
    exercise: `You are refactoring a read-only profile endpoint so it no longer depends on destructive repository methods like \`Delete\`.

1. Define a one-method \`UserFinder\` interface with \`Find(id int) string\`.
2. Implement both \`Find(id int) string\` (returning \`"user-<id>"\`) and \`Delete(id int)\` on \`UserRepo\`.
3. Write \`showUser(f UserFinder, id int)\` that prints \`f.Find(id)\`.
4. Call \`showUser(UserRepo{}, 9)\` from \`main()\`.

\`\`\`
Expected output:
user-9
\`\`\``,
    hints: [
      "Interface segregation means a caller should only depend on the methods it actually invokes.",
      "Declare `type UserFinder interface { Find(id int) string }` and accept `UserFinder` in `showUser`.",
      "Implement `func (UserRepo) Find(id int) string { return fmt.Sprintf(\"user-%d\", id) }` and pass `UserRepo{}` to `showUser(..., 9)`.",
    ],
    keyTakeaway:
      "Keep interfaces to one to three methods defined by the caller, so types are easy to implement and tests stay focused.",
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

Implementing \`fmt.Stringer\` (\`String() string\`) lets any custom type control how \`fmt.Println\` and \`fmt.Printf("%v")\` format it.`,
    exercise: `Implement \`String() string\` on \`Port\` (\`type Port int\`) so \`fmt.Println(Port(8080))\` prints \`:8080\`.`,
    hints: ["Define `func (p Port) String() string`.", "Return `fmt.Sprintf(\":%d\", p)`.", "Pass `Port(8080)` to `fmt.Println`."],
    keyTakeaway: "Implementing `String() string` (`fmt.Stringer`) gives your domain types clean, human-readable formatting everywhere.",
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

Go's built-in \`error\` is simply a one-method interface: \`type error interface { Error() string }\`. Any struct with \`Error() string\` is a valid error!`,
    exercise: `Create \`ValidationError{Field string}\` implementing \`Error() string\` and print \`invalid field: email\`.`,
    hints: ["Define `func (e ValidationError) Error() string`.", "Return `\"invalid field: \" + e.Field`.", "Return it as `error` and print it."],
    keyTakeaway: "`error` is just a built-in interface (`Error() string`), so custom structs can carry rich structured context like HTTP status codes or field names.",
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

**Golden Rule of Go**: *Accept interfaces, return structs.* Producers should return concrete structs so callers have full access to fields/methods, while consumers define small interfaces for only what they need.`,
    exercise: `Follow "Accept interfaces, return structs": \`NewMemCache() *MemCache\` returns a concrete pointer, while \`readKey(c Getter, k string)\` accepts a tiny \`Getter\` interface.`,
    hints: ["Return `*MemCache` from `NewMemCache()`.", "Define `type Getter interface { Get(string) string }`.", "Pass `cache` to `readKey(cache, \"env\")`."],
    keyTakeaway: "Accept interfaces, return concrete structs—this keeps producers simple and lets consumers mock only what they actually use.",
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
