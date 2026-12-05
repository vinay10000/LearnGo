import type { Lesson } from "@/types/curriculum";

export const MODULE_09_LESSONS: Lesson[] = [
  {
    id: "09-01",
    moduleId: "09-oop-concepts",
    title: "Encapsulation",
    slug: "encapsulation",
    explanationMarkdown: `# Encapsulation

Encapsulation means you hide a field inside a struct. Other code changes that field only through methods on the struct. Go has no \`private\` keyword. A lowercase first letter hides a name. An uppercase first letter shows a name. The package boundary controls who can see the name.

| Name | First letter | Who can see it |
| :--- | :--- | :--- |
| \`balance\` | lowercase | only code in the same package |
| \`Balance\` | uppercase | any package that imports yours |

\`\`\`go
type Account struct {
    balance int // invisible outside this package
}

func (a *Account) Deposit(cents int) {
    if cents > 0 {
        a.balance += cents
    }
}
\`\`\`

## What visibility is

Go decides visibility by the first letter of the name. \`balance\` is unexported. Unexported means code outside the package cannot see it. \`Balance\` is exported. Exported means any package that imports yours can see it. This rule applies to fields, methods, functions, types, and constants.

Visibility is per package, not per type. Two files in the same package can read each other's lowercase names. If you need to hide a field, put the type in its own package. Go projects often split packages by job, such as \`store\`, \`billing\`, and \`api\`.

## How to use methods to control a field

Keep the field unexported. Write exported methods to read or change it. \`Deposit\` refuses zero and negative amounts. The balance cannot go to an invalid value through \`Deposit\`. \`Balance\` only reads the field. There is no setter method. Outside code cannot assign a bad value directly to the field.

Use a \`*Account\` receiver for \`Deposit\`. \`Deposit\` changes the struct. Use an \`Account\` receiver for \`Balance\`. \`Balance\` only reads the struct. If you use a value receiver for \`Deposit\`, the deposit changes a copy. The change is lost, and the balance stays at zero.

> **Gotcha:** a value receiver on a method that writes compiles and changes nothing. \`func (a Account) Deposit(...)\` updates a copy. The compiler does not warn you.

## What encapsulation does

You hide the field so all rules sit in one place. When a rule changes, for example a maximum balance rule, you edit \`Deposit\`. All callers already go through \`Deposit\`. For this reason, the field is private and the method is public.

## How to start a value safely

The zero value is still usable. \`var a Account\` gives a balance of 0. That is correct here. Some structs have a zero value that does not work, such as a struct that holds a map that was never made. For those structs, write a constructor such as \`NewAccount()\`. Hide the field, and make sure every useful value starts in a valid state.

Practical rule: keep the field lowercase, put every rule inside a method, and treat the exported methods as the API you must support for years.`,
    exercise: `Write an \`Account\` type. Other packages can hold an \`Account\` value. Only the methods can change the balance field.

1. Give \`Account\` one unexported field called \`balance\`, of type \`int\`.
2. Add \`Deposit(cents int)\` on a pointer receiver. Ignore anything that is zero or negative.
3. Add \`Balance() int\` on a value receiver that returns the field.
4. In \`main\`, deposit \`500\` into a zero-value \`Account\` and print the result.

\`\`\`
Expected output:
Balance: 500
\`\`\``,
    hints: [
      "Use a lowercase field name. Write `balance int`. It is invisible outside the package. Use uppercase names for `Deposit` and `Balance` so other packages can call them.",
      "Use a pointer receiver for the method that changes the field: `func (a *Account) Deposit(cents int)`. Use a value receiver for the method that only reads: `func (a Account) Balance() int`.",
      "Call `acc.Deposit(500)`. Then print with `fmt.Println(\"Balance:\", acc.Balance())` to get `Balance: 500`.",
    ],
    keyTakeaway: "Encapsulation hides a field with a lowercase name, and exported methods control how that field changes.",
    starterCode: `package main

import "fmt"

type Account struct {
	balance int
}

func (a *Account) Deposit(cents int) {
	if cents > 0 {
		a.balance += cents
	}
}

func (a Account) Balance() int {
	return a.balance
}

func main() {
	var acc Account
	acc.Deposit(500)
	fmt.Println("Balance:", acc.Balance())
}
`,
    solutionCode: `package main

import "fmt"

type Account struct {
	balance int
}

func (a *Account) Deposit(cents int) {
	if cents > 0 {
		a.balance += cents
	}
}

func (a Account) Balance() int {
	return a.balance
}

func main() {
	var acc Account
	acc.Deposit(500)
	fmt.Println("Balance:", acc.Balance())
}
`,
    tests: [
      { id: "t1", description: "Prints Balance: 500", type: "stdout_exact", expected: "Balance: 500" },
    ],
  },
  {
    id: "09-02",
    moduleId: "09-oop-concepts",
    title: "Abstraction",
    slug: "abstraction",
    explanationMarkdown: `# Abstraction

Abstraction means code uses an interface instead of a concrete type. An interface is a list of method signatures. Code that calls those methods does not need to know the concrete type.

\`\`\`go
type Notifier interface {
    Notify(msg string) string
}
\`\`\`

This interface has one method. Any type with a matching \`Notify\` method satisfies it.

## What an interface is

An interface lists method signatures only. It has no fields. It has no constructor. It stores no values. \`Notifier\` says a type can notify with \`Notify\`. It does not say a type has a message field. This limit keeps interfaces small. Small interfaces are easy for a type to satisfy.

## How the caller uses an interface

Write the interface in the code that needs the methods. \`sendAlert\` needs to send a message. \`sendAlert\` declares the \`Notifier\` interface it needs:

\`\`\`go
func sendAlert(n Notifier, msg string) {
    fmt.Println(n.Notify(msg))
}
\`\`\`

The email type does not mention \`Notifier\`. It only needs a \`Notify\` method with the right signature. Go checks the fit at the point of use. Go does this automatically. There is no \`implements\` line to write. There is no list of types to register.

> **Why it matters:** a test can pass a fake notifier. The fake records the message. The test needs no network and no mail server. The function under test works the same way with the fake.

## Common mistake

A type satisfies an interface only when its method set matches exactly. The method name must match. The parameters must match. The results must match. One wrong parameter type makes the fit fail, even when the names look correct.

\`\`\`go
var _ Notifier = EmailNotifier{} // compile-time check
\`\`\`

Add that line when you are not sure a type fits. The compiler fails the build at that line. You find the error there, not at the call site.

## When to use an interface

Add an interface when a second implementation is likely. Add one when a test needs a fake. Do not add one only to look separate from a concrete type. A concrete struct passed to a helper is simpler to read. It shows every method you can call.

Name the interface for the job it does, such as \`Notifier\`, \`Reader\`, or \`Clock\`. Use a small interface named for the job. Do not use a large interface named after a type.

Check the size this way: can you describe the interface without saying "and"? If the method list takes two sentences, the caller probably wants two interfaces. Split it. Let each caller take only what it uses.`,
    exercise: `Write a \`Notifier\` interface. The caller uses the interface, not the email type.

1. Declare a \`Notifier\` interface with one method: \`Notify(msg string) string\`.
2. Implement it on \`EmailNotifier\`, a struct with no fields, returning \`"Email: " + msg\`.
3. Write \`sendAlert(n Notifier, msg string)\` that prints the result of \`n.Notify(msg)\`.
4. Call \`sendAlert(EmailNotifier{}, "Deploy OK")\` from \`main\`.

\`\`\`
Expected output:
Email: Deploy OK
\`\`\``,
    hints: [
      "Use only the method signature in the interface. Write `Notify(msg string) string` inside `Notifier`. Add nothing else.",
      "Write the method on the concrete type: `func (EmailNotifier) Notify(msg string) string`.",
      "Return `\"Email: \" + msg`. In `sendAlert`, print `n.Notify(msg)`. The output is `Email: Deploy OK`.",
    ],
    keyTakeaway: "An interface lists the methods a caller needs, and any type with those methods satisfies it.",
    starterCode: `package main

import "fmt"

type Notifier interface {
	Notify(msg string) string
}

type EmailNotifier struct{}

func (EmailNotifier) Notify(msg string) string {
	return "Email: " + msg
}

func sendAlert(n Notifier, msg string) {
	fmt.Println(n.Notify(msg))
}

func main() {
	sendAlert(EmailNotifier{}, "Deploy OK")
}
`,
    solutionCode: `package main

import "fmt"

type Notifier interface {
	Notify(msg string) string
}

type EmailNotifier struct{}

func (EmailNotifier) Notify(msg string) string {
	return "Email: " + msg
}

func sendAlert(n Notifier, msg string) {
	fmt.Println(n.Notify(msg))
}

func main() {
	sendAlert(EmailNotifier{}, "Deploy OK")
}
`,
    tests: [
      { id: "t1", description: "Prints Email: Deploy OK", type: "stdout_exact", expected: "Email: Deploy OK" },
    ],
  },
  {
    id: "09-03",
    moduleId: "09-oop-concepts",
    title: "Polymorphism",
    slug: "polymorphism",
    explanationMarkdown: `# Polymorphism

Polymorphism means the same call runs a different method on different types. Go does this through an interface. A call through an interface runs the method of the type stored in the interface value.

\`\`\`go
type Shape interface {
    Area() float64
}

shapes := []Shape{Rect{3, 4}, Square{5}}
for _, s := range shapes {
    fmt.Printf("%.0f\\n", s.Area())
}
\`\`\`

## How one slice holds several types

\`shapes\` is a slice of \`Shape\`. It holds a \`Rect\` and a \`Square\`. Each element stores two things: the value and its type. When you call \`s.Area()\`, Go reads the stored type and runs that type's method.

This is dynamic dispatch. Dynamic dispatch means the call picks the method from the stored type at run time. You get this without a switch, a type tag, or a registry. The compiler already checked that both types have \`Area\`, so the call is safe.

## What decides if a type fits

A type fits an interface when it has every method in the interface. Both types here have \`Area() float64\`, so both fit. Neither type needs to mention the interface.

\`\`\`go
func (r Rect) Area() float64   { return r.W * r.H }
func (s Square) Area() float64 { return s.Side * s.Side }
\`\`\`

## How to add a type

Add a \`Circle\` type with an \`Area() float64\` method. Put \`Circle\` values in the same slice. The loop keeps working and does not change. The loop depends on the behaviour, not on the list of types.

> **Gotcha:** a value receiver means both \`Rect\` and \`*Rect\` satisfy the interface. A pointer receiver means only \`*Rect\` satisfies it. If \`Area\` were declared on \`*Rect\`, then \`Rect{3, 4}\` inside the slice would not compile.

## Where you use this pattern

\`io.Writer\` uses the same idea. It has one method, \`Write([]byte) (int, error)\`. \`fmt.Println\`, loggers, HTTP handlers, and gzip all accept \`io.Writer\`. A file fits \`io.Writer\`. A network connection fits \`io.Writer\`. A bytes buffer fits \`io.Writer\`. One function can write to all three.

Name the behaviour you need. Put it in one small interface. Pass values through that interface. The code that does the work does not need to know the concrete type.

A call through an interface takes one extra step to read. A direct call on a struct is easier to follow. Use an interface call when it gives you a fake for tests, a second implementation, or a boundary between packages. Otherwise, call the method on the struct directly.

## When to use polymorphism

Use polymorphism when one loop or one function must work with several types. Do not use it when a direct call on one struct is clear and enough.`,
    exercise: `Write a \`Shape\` interface and two types that satisfy it. Print the area of each type in one loop.

1. Declare a \`Shape\` interface with one method: \`Area() float64\`.
2. Give \`Rect\` fields \`W\` and \`H\`, and implement \`Area\` as \`r.W * r.H\`.
3. Give \`Square\` a \`Side\` field, and implement \`Area\` as \`s.Side * s.Side\`.
4. Put \`Rect{3, 4}\` and \`Square{5}\` in a \`[]Shape\`, loop over it, and print each area on its own line with no decimals.

\`\`\`
Expected output:
12
25
\`\`\``,
    hints: [
      "Use the exact signature `Area() float64` on both types. Both types satisfy `Shape` only with that signature. The receiver name can differ.",
      "Use one slice: `[]Shape{Rect{3, 4}, Square{5}}`. Loop over it with `for _, s := range shapes`.",
      "Print each area with `fmt.Printf(\"%.0f\\n\", s.Area())`. The output is `12` then `25`.",
    ],
    keyTakeaway: "A type satisfies an interface by having its methods, so one slice of the interface can hold several concrete types.",
    starterCode: `package main

import "fmt"

type Shape interface {
	Area() float64
}

type Rect struct{ W, H float64 }

func (r Rect) Area() float64 { return r.W * r.H }

type Square struct{ Side float64 }

func (s Square) Area() float64 { return s.Side * s.Side }

func main() {
	shapes := []Shape{Rect{3, 4}, Square{5}}
	for _, s := range shapes {
		fmt.Printf("%.0f\\n", s.Area())
	}
}
`,
    solutionCode: `package main

import "fmt"

type Shape interface {
	Area() float64
}

type Rect struct{ W, H float64 }

func (r Rect) Area() float64 { return r.W * r.H }

type Square struct{ Side float64 }

func (s Square) Area() float64 { return s.Side * s.Side }

func main() {
	shapes := []Shape{Rect{3, 4}, Square{5}}
	for _, s := range shapes {
		fmt.Printf("%.0f\\n", s.Area())
	}
}
`,
    tests: [
      { id: "t1", description: "Prints 12 and 25", type: "stdout_contains", expected: "12\n25" },
    ],
  },
  {
    id: "09-04",
    moduleId: "09-oop-concepts",
    title: "Composition",
    slug: "composition",
    explanationMarkdown: `# Composition

Composition means a struct holds another struct as a field. The outer struct has a part of the inner type. A \`Car\` has an \`Engine\`. A \`Car\` is not a kind of \`Engine\`. Go uses composition. Go does not use inheritance.

\`\`\`go
type Engine struct {
    HP int
}

type Car struct {
    Model  string
    Engine Engine
}
\`\`\`

\`Car\` holds an \`Engine\` as a field. You can read the link in the type. You can reach the part as \`c.Engine.HP\`.

## What a named field is

A named field names the part in the outer struct. \`c.Engine.HP\` means this car, its engine, and its horsepower. There is no hidden lookup. There is no base class defined somewhere else in the file.

## How to swap a part

Because the engine is a field, you can replace it:

\`\`\`go
c.Engine = Engine{HP: 450}
\`\`\`

With inheritance, you would rebuild the object or write a setter on the parent type. Here, one assignment replaces the part. The same move works when the field is an interface. \`Car\` can hold a petrol engine or an electric engine without a change to \`Car\`.

## How small types help tests

\`Engine\` does not know about \`Car\`. You can test horsepower rules on an \`Engine\` alone. The test needs no car, no wheels, and no extra setup. This independence is why Go code often uses small structs put together as fields, instead of a deep tree of types.

> **Why it matters:** a deep hierarchy makes every change affect the whole tree. Composition keeps changes local. Add a new part as a new field.

> **Gotcha:** structs are copied on assignment. \`c2 := c\` gives \`c2\` its own \`Engine\`. Changing \`c2.Engine.HP\` leaves \`c\` unchanged. Use a pointer when both names should refer to the same car.

## When to use a named field

Use a named field when the part should keep its own name in every access. Use embedding instead of a named field when the outer type should expose the inner type's methods directly. Embedding is the next lesson.

Practical rule: build the small part first. Test it alone. Then put it in the bigger struct as a field.

If you write a getter and a setter for every part, check the design. Either pass the part in at construction and leave it alone, or put the behaviour on the part itself, not on the outer struct.`,
    exercise: `Write a \`Car\` struct that holds an \`Engine\` as a named field. Print the model and the horsepower.

1. Define \`Engine\` with one field, \`HP int\`.
2. Define \`Car\` with a \`Model string\` and a named field \`Engine\` of type \`Engine\`.
3. Build \`Car{Model: "GopherGT", Engine: Engine{HP: 300}}\`.
4. Print the model and the horsepower from inside the engine field, on one line, as \`GopherGT HP=300\`.

\`\`\`
Expected output:
GopherGT HP=300
\`\`\``,
    hints: [
      "Use a named field for a has-a link. Write `Engine Engine` inside `Car`. The car holds a whole engine value.",
      "Use field names when you build the value: `Car{Model: \"GopherGT\", Engine: Engine{HP: 300}}`.",
      "Read the inner value with `c.Engine.HP`. Print with `fmt.Printf(\"%s HP=%d\\n\", c.Model, c.Engine.HP)`.",
    ],
    keyTakeaway: "Composition puts one struct inside another as a named field, so the link is visible and each part stays independent.",
    starterCode: `package main

import "fmt"

type Engine struct {
	HP int
}

type Car struct {
	Model  string
	Engine Engine
}

func main() {
	c := Car{Model: "GopherGT", Engine: Engine{HP: 300}}
	fmt.Printf("%s HP=%d\\n", c.Model, c.Engine.HP)
}
`,
    solutionCode: `package main

import "fmt"

type Engine struct {
	HP int
}

type Car struct {
	Model  string
	Engine Engine
}

func main() {
	c := Car{Model: "GopherGT", Engine: Engine{HP: 300}}
	fmt.Printf("%s HP=%d\\n", c.Model, c.Engine.HP)
}
`,
    tests: [
      { id: "t1", description: "Prints GopherGT HP=300", type: "stdout_exact", expected: "GopherGT HP=300" },
    ],
  },
  {
    id: "09-05",
    moduleId: "09-oop-concepts",
    title: "Struct embedding",
    slug: "struct-embedding",
    explanationMarkdown: `# Struct embedding

Embedding means you put a type inside a struct with no field name. The outer value can then call the inner type's methods directly. This is called promotion.

\`\`\`go
type Logger struct{}

func (Logger) Log(msg string) {
    fmt.Println("[LOG]", msg)
}

type Service struct {
    Logger
    Name string
}
\`\`\`

\`Logger\` is in the struct with no field name. That is embedding. There is no keyword and no annotation. With a named field, you would write \`svc.log.Log(...)\` in twenty places. With embedding, you write \`svc.Log(...)\`.

## What promotion is

The embedded type's name becomes the field name. Its methods are promoted to the outer type. Both lines below call the same method:

\`\`\`go
svc.Log("started")        // promoted
svc.Logger.Log("started") // explicit
\`\`\`

Promotion happens at compile time. The method still runs on the \`Logger\` value inside \`Service\`. That \`Logger\` value is the receiver.

Promotion follows the method set. The method set is the list of methods a type has. If \`Log\` had a pointer receiver, it would be promoted to \`*Service\`, not to \`Service\`. You can still call it on an addressable variable. An addressable variable is a variable you can take the address of. But a \`Service\` value placed in an interface would not have that method.

## How embedding differs from inheritance

\`Logger\` does not know \`Service\` exists. \`Logger\` cannot call back into the service. You cannot override \`Logger\` methods through a base pointer. There is no constructor chain. You reuse methods without a parent and child link.

> **Why it matters:** you can read \`Service\` and see where \`Log\` came from. The field is \`svc.Logger\`, in the type. Nothing is hidden in a parent type in another file.

## Common mistake: two embedded types with the same method

Embed \`Logger\` and \`Tracer\`. Give both a \`Log\` method. Then \`svc.Log\` does not compile. The selector is ambiguous. Ambiguous means Go cannot tell which method you mean. You must write \`svc.Logger.Log(...)\` or \`svc.Tracer.Log(...)\`.

\`\`\`go
type Service struct {
    Logger
    Tracer
}

svc.Log("x") // compile error: ambiguous selector svc.Log
\`\`\`

This error helps you. It forces you to choose one method in the open. Go does not silently pick one.

## When to use embedding

Use embedding when the outer type is the inner type plus more. A \`Service\` that logs is a \`Logger\` with extra state, so embedding fits. A \`Car\` that has an engine is not an engine, so a named field fits better. If you would not say "is a" in a sentence, use a named field.

Rule: embed for shared behaviour. Use a named field for a part you want to access through its field name.`,
    exercise: `Write a \`Service\` struct with an embedded \`Logger\`. Call \`Log\` on the service directly.

1. Define an empty \`Logger\` struct with a method \`Log(msg string)\` that prints \`[LOG]\` followed by a space and the message.
2. Define \`Service\` with a \`Name string\` and an embedded \`Logger\`.
3. In \`main\`, create \`Service{Name: "orders"}\`.
4. Call \`Log\` on the service directly, passing the name plus \`" started"\`.

\`\`\`
Expected output:
[LOG] orders started
\`\`\``,
    hints: [
      "Write the type name alone inside the struct. Write `Logger` with no field name. This embeds `Logger` and promotes its methods.",
      "Build the value with the named field: `svc := Service{Name: \"orders\"}`.",
      "Call `svc.Log(svc.Name + \" started\")`. The promoted method prints `[LOG] orders started`.",
    ],
    keyTakeaway: "Embedding puts a type in a struct with no field name, so you can call its methods on the outer value, and the inner value is still a real field.",
    starterCode: `package main

import "fmt"

type Logger struct{}

func (Logger) Log(msg string) {
	fmt.Println("[LOG]", msg)
}

type Service struct {
	Logger
	Name string
}

func main() {
	svc := Service{Name: "orders"}
	svc.Log(svc.Name + " started")
}
`,
    solutionCode: `package main

import "fmt"

type Logger struct{}

func (Logger) Log(msg string) {
	fmt.Println("[LOG]", msg)
}

type Service struct {
	Logger
	Name string
}

func main() {
	svc := Service{Name: "orders"}
	svc.Log(svc.Name + " started")
}
`,
    tests: [
      { id: "t1", description: "Prints [LOG] orders started", type: "stdout_exact", expected: "[LOG] orders started" },
    ],
  },
  {
    id: "09-06",
    moduleId: "09-oop-concepts",
    title: "Interfaces",
    slug: "interfaces-in-oop",
    explanationMarkdown: `# Interfaces

An interface is a list of method signatures. In Go, the package that needs the behaviour writes the interface. Business logic that looks up a record by id declares the interface it needs. It does not need to know what a database is.

\`\`\`go
type Store interface {
    Get(id string) string
}
\`\`\`

This interface lives next to the code that calls \`Get\`. It does not live next to the code that implements \`Get\`.

## How to place an interface

Put the interface in the package that uses it. If the orders package needs to load an order, the orders package declares \`Store\`. The Postgres package returns a concrete \`*PGStore\`. The Postgres package never imports the interface. The two packages do not depend on each other through the interface. You can swap in a memory store, and the orders package does not change.

Do not write one interface per class in its own file. Go interfaces are small and local. A package with three needs gets three tiny interfaces, not one large interface.

## How small interfaces help tests

\`Store\` has one method. A fake for tests needs only a few lines. A fake is a test type that stands in for a real type.

\`\`\`go
type FakeStore struct{}

func (FakeStore) Get(id string) string { return "test" }
\`\`\`

A ten-method interface needs a ten-method fake. Most of that fake would be empty method bodies. Small interfaces keep tests short. They also show what the caller uses.

> **Why it matters:** the interface is the list of methods your code depends on. Every method you add is one more method every implementation must provide.

## How to use interfaces in functions and constructors

Accept interfaces in functions. A function that takes an interface can work with several types. Return structs from constructors. A constructor that returns an interface hides the concrete type and its extra methods. It also forces every caller to use only the interface methods. Return \`*MemoryStore\`. The caller can assign it to a \`Store\` when that is all it needs.

> **Gotcha:** an interface holding a nil pointer is not \`nil\`. \`var s Store = (*MemoryStore)(nil)\` passes \`s != nil\` and then panics on the first method call. Check the concrete pointer, not only the interface.

## When to use an interface

Write one interface for one caller. When a second caller needs more methods, write a second interface or embed the first interface in a new one. Do not add methods now for a future need that may not come.

You sized the interface well when the test fake has no unused methods, and the production type has no method that exists only to satisfy the interface. Both sides stay small, and the next reader can see the link between them.`,
    exercise: `Write a \`Store\` interface with one method. Write a \`MemoryStore\` type that satisfies it. Print a value from the store.

1. Declare a \`Store\` interface with one method: \`Get(id string) string\`.
2. Define \`MemoryStore\` with a field \`data map[string]string\`, and implement \`Get\` by returning \`m.data[id]\`.
3. In \`main\`, build a store holding \`{"42": "Gopher"}\` and assign it to a \`Store\` variable.
4. Print the result of \`Get("42")\`.

\`\`\`
Expected output:
Gopher
\`\`\``,
    hints: [
      "Use only the one method the caller needs in the interface: `Get(id string) string`.",
      "Fill the map in the literal: `MemoryStore{data: map[string]string{\"42\": \"Gopher\"}}`.",
      "Assign the value to the interface with `var s Store = ...`. Then print with `fmt.Println(s.Get(\"42\"))`.",
    ],
    keyTakeaway: "Declare the interface in the package that calls it, keep it to the methods that package uses, and return concrete types from constructors.",
    starterCode: `package main

import "fmt"

type Store interface {
	Get(id string) string
}

type MemoryStore struct {
	data map[string]string
}

func (m MemoryStore) Get(id string) string {
	return m.data[id]
}

func main() {
	var s Store = MemoryStore{data: map[string]string{"42": "Gopher"}}
	fmt.Println(s.Get("42"))
}
`,
    solutionCode: `package main

import "fmt"

type Store interface {
	Get(id string) string
}

type MemoryStore struct {
	data map[string]string
}

func (m MemoryStore) Get(id string) string {
	return m.data[id]
}

func main() {
	var s Store = MemoryStore{data: map[string]string{"42": "Gopher"}}
	fmt.Println(s.Get("42"))
}
`,
    tests: [
      { id: "t1", description: "Prints Gopher", type: "stdout_exact", expected: "Gopher" },
    ],
  },
  {
    id: "09-07",
    moduleId: "09-oop-concepts",
    title: "Method overriding-like behavior",
    slug: "method-overriding-like-behavior",
    explanationMarkdown: `# Method overriding-like behavior

Go does not have method overriding. Shadowing is similar. You write a method on the outer type with the same name as a promoted method from an embedded type. Calls through the outer value run the outer method. You can still call the inner method through the field name.

\`\`\`go
type BasePrinter struct{}

func (BasePrinter) Print() string { return "base" }

type FancyPrinter struct{ BasePrinter }

func (f FancyPrinter) Print() string {
    return "fancy(" + f.BasePrinter.Print() + ")"
}
\`\`\`

\`FancyPrinter.Print()\` returns \`fancy(base)\`.

## What shadowing is

Go looks for a method on the outer type first. If it finds one, the promoted method is hidden for calls through the outer value. This is shadowing. \`p.Print()\` runs the fancy version because \`p\` is a \`FancyPrinter\`. From the outside, this looks like overriding.

## How to call the inner method

The inner method is not gone. \`f.BasePrinter.Print()\` calls it directly. Name the embedded field, then call the method. There is no \`super\` and no \`parent\`. There is no virtual table.

> **Gotcha:** this is not real overriding. Suppose \`BasePrinter\` had \`Describe()\` that calls \`b.Print()\` inside. Then \`fancy.Describe()\` would call \`BasePrinter.Print\` and return \`base\`, not \`fancy(base)\`. The receiver inside the base method is the base value. Embedded structs do not dispatch on the outer type.

## When to use an interface

Use an interface when the behaviour must change based on the concrete type. Put \`Print\` in an interface. Pass the interface value around. Interface calls dispatch on the stored type. Calls through an embedded field do not dispatch on the outer type.

\`\`\`go
type Printer interface{ Print() string }

func render(p Printer) { fmt.Println(p.Print()) }
\`\`\`

\`render\` picks the right \`Print\` for the value you pass. Adding a third printer type does not change \`render\`.

## How to use shadowing well

A shadow method is fine when the outer type should replace the inner behaviour for its own callers, and the inner type is shared code. Keep the wrapper thin. Call the inner method. Adjust the result. Return it. If you copy the base method body, put the body in one place only.

Name the method on the inner type with a lowercase first letter if callers should never reach it. A \`FancyPrinter\` that exposes both \`Print\` and \`BasePrinter.Print\` gives the reader two ways to call related code, with no clue which one to use.`,
    exercise: `Write a \`BasePrinter\` type. Write a \`FancyPrinter\` type that embeds it and adds a wrapper around its output.

1. Define \`BasePrinter\` with a method \`Print() string\` returning \`base\`.
2. Define \`FancyPrinter\` with \`BasePrinter\` embedded.
3. Give \`FancyPrinter\` its own \`Print() string\` that calls the embedded one and wraps the result as \`fancy(...)\`.
4. In \`main\`, create a \`FancyPrinter\` and print the result of \`Print()\`.

\`\`\`
Expected output:
fancy(base)
\`\`\``,
    hints: [
      "Use the same method name on the outer type. Write `Print` on `FancyPrinter`. This hides the promoted `Print` for calls through a `FancyPrinter` value.",
      "Call the hidden method through the embedded field: `f.BasePrinter.Print()`.",
      "Build the string as `\"fancy(\" + f.BasePrinter.Print() + \")\"`. Print it, to get `fancy(base)`.",
    ],
    keyTakeaway: "A method on the outer struct shadows a promoted method, and you call the inner method through its field name.",
    starterCode: `package main

import "fmt"

type BasePrinter struct{}

func (BasePrinter) Print() string {
	return "base"
}

type FancyPrinter struct {
	BasePrinter
}

func (f FancyPrinter) Print() string {
	return "fancy(" + f.BasePrinter.Print() + ")"
}

func main() {
	p := FancyPrinter{}
	fmt.Println(p.Print())
}
`,
    solutionCode: `package main

import "fmt"

type BasePrinter struct{}

func (BasePrinter) Print() string {
	return "base"
}

type FancyPrinter struct {
	BasePrinter
}

func (f FancyPrinter) Print() string {
	return "fancy(" + f.BasePrinter.Print() + ")"
}

func main() {
	p := FancyPrinter{}
	fmt.Println(p.Print())
}
`,
    tests: [
      { id: "t1", description: "Prints fancy(base)", type: "stdout_exact", expected: "fancy(base)" },
    ],
  },
  {
    id: "09-08",
    moduleId: "09-oop-concepts",
    title: "Dependency injection",
    slug: "dependency-injection",
    explanationMarkdown: `# Dependency injection

Dependency injection means the caller passes the things a type needs into its constructor. The type does not build those things itself. For example, a function that calls \`time.Now()\` inside its body always uses the real current time. You cannot test it with a fixed time. Pass a clock in, and a test can use a fixed time.

\`\`\`go
type Clock interface {
    Now() string
}

func NewGreeter(c Clock) *Greeter {
    return &Greeter{clock: c}
}
\`\`\`

The greeter does not build its clock. The caller passes a clock to \`NewGreeter\`.

## How to pass a dependency

The constructor takes the interface and stores it in a field. \`main\` decides which implementation to use. Production code uses a real clock. Tests use a fixed clock. This one decision point is the whole pattern. There is no container. There is no reflection. There is no config file.

## Why a one-method interface is enough

\`Clock\` has one method. The greeter needs only the current time as a string. A larger interface would force every fake to implement methods nobody calls. It would also force every real implementation to provide behaviour the greeter never uses.

> **Why it matters:** the test for \`Greet\` does string work only. It needs no sleep. It has no time zone surprises. It does not fail at midnight.

## Where to build dependencies

Build dependencies in \`main\`. Pass them down to the types that need them. A struct that opens its own database connection deep in a call chain cannot be swapped easily. It is also hard to understand. Build the dependencies in one place at the top. The middle code states what it needs through constructor parameters and fields.

\`\`\`go
g := NewGreeter(FixedClock{})
fmt.Println(g.Greet()) // Good morning at 09:00
\`\`\`

> **Gotcha:** a nil dependency panics on first use. If the clock is required, check it in the constructor and return an error. A clear error at startup is better than a panic deep in the call chain.

## What dependency injection is not

Dependency injection in Go is not a framework. It is usually a parameter in a constructor function. That is enough. The compiler checks the types. The call site shows what the object needs.

If a type has four dependencies, it probably does too much. Split the type. Splitting is usually better than hiding the four dependencies behind a container.

An HTTP handler can build the real dependencies once. It passes them into a service. The service stays a plain struct with plain methods. Tests do not use the network. Production wiring is visible in one function.`,
    exercise: `Write a \`Greeter\` type that gets its clock through its constructor. Use a fixed clock in \`main\`.

1. Declare a \`Clock\` interface with one method: \`Now() string\`.
2. Implement \`FixedClock\` with no fields, whose \`Now()\` returns \`"09:00"\`.
3. Give \`Greeter\` an unexported \`clock Clock\` field, and a constructor \`NewGreeter(c Clock) *Greeter\` that stores it.
4. Make \`Greet()\` return \`"Good morning at "\` plus \`g.clock.Now()\`. Call it from \`main\` and print the result.

\`\`\`
Expected output:
Good morning at 09:00
\`\`\``,
    hints: [
      "Store the dependency as an interface field, `clock Clock`. The greeter does not name a concrete clock type.",
      "Write `NewGreeter(c Clock) *Greeter` to return `&Greeter{clock: c}`. In `main`, pass `FixedClock{}`.",
      "Make `Greet` return `\"Good morning at \" + g.clock.Now()`. Make `FixedClock.Now` return `\"09:00\"`.",
    ],
    keyTakeaway: "Pass dependencies into a constructor as small interfaces, so the caller picks the implementation and a test can pass a fake.",
    starterCode: `package main

import "fmt"

type Clock interface {
	Now() string
}

type FixedClock struct{}

func (FixedClock) Now() string { return "09:00" }

type Greeter struct {
	clock Clock
}

func NewGreeter(c Clock) *Greeter {
	return &Greeter{clock: c}
}

func (g *Greeter) Greet() string {
	return "Good morning at " + g.clock.Now()
}

func main() {
	g := NewGreeter(FixedClock{})
	fmt.Println(g.Greet())
}
`,
    solutionCode: `package main

import "fmt"

type Clock interface {
	Now() string
}

type FixedClock struct{}

func (FixedClock) Now() string { return "09:00" }

type Greeter struct {
	clock Clock
}

func NewGreeter(c Clock) *Greeter {
	return &Greeter{clock: c}
}

func (g *Greeter) Greet() string {
	return "Good morning at " + g.clock.Now()
}

func main() {
	g := NewGreeter(FixedClock{})
	fmt.Println(g.Greet())
}
`,
    tests: [
      { id: "t1", description: "Prints Good morning at 09:00", type: "stdout_exact", expected: "Good morning at 09:00" },
    ],
  },
  {
    id: "09-09",
    moduleId: "09-oop-concepts",
    title: "Composition over inheritance",
    slug: "composition-over-inheritance",
    explanationMarkdown: `# Composition over inheritance

Composition over inheritance means you combine small interfaces or small structs instead of putting types under one parent type. A type can have methods for reading and writing without a shared parent type. A file can read and write. A network connection can read and write. A buffer can read and write.

\`\`\`go
type Reader interface{ Read() string }
type Writer interface{ Write(s string) }

type ReadWriter interface {
    Reader
    Writer
}
\`\`\`

\`ReadWriter\` is not a parent type. It joins two interfaces together. It has the methods of \`Reader\` and the methods of \`Writer\`.

## How interfaces combine

Embedding \`Reader\` and \`Writer\` inside \`ReadWriter\` means any type with both methods fits \`ReadWriter\`. \`*MemBuffer\` has \`Read\` and \`Write\`, so it fits. There is no list of implementations. There is no registry.

The standard library works this way. \`io.ReadWriter\` has exactly these two methods. \`os.File\`, \`bytes.Buffer\`, and \`net.Conn\` all fit \`io.ReadWriter\`. One function can accept all three types.

## How to build and combine small types

\`MemBuffer\` only works with a string. It does not need to know it satisfies \`ReadWriter\`. The type stays small. The combination happens in the code that needs both abilities. If a \`ReadCloser\` also needs \`Close\`, you combine a third interface. You do not change \`MemBuffer\` to do that.

## Why inheritance does not fit here

Inheritance gives each type one parent type. A type that reads, writes, and closes needs one place in that structure. The structure must grow to make room for it. Interfaces have no such limit. A type can satisfy any number of interfaces. Each caller picks the interface it needs.

> **Why it matters:** new behaviour becomes a new small interface plus a method. You do not change a shared parent type that every other type inherits from.

> **Gotcha:** pointer receiver methods change who fits. \`Write\` and \`Read\` here are on \`*MemBuffer\`, so \`MemBuffer{}\` does not satisfy \`ReadWriter\`. You need \`&MemBuffer{}\`. The error says "does not implement", and the fix is usually one \`&\`.

## When to use a combined interface

Write the smallest interface the caller can use. Combine interfaces when a caller needs more than one ability. Do not build a \`ReadWriteSeekClose\` interface because it might be useful one day. Each interface should exist because a function accepts it. If no function takes an interface, that interface has no use yet.

Practical rule: write the smallest interface for each caller, then combine interfaces when a caller needs more than one.

The same idea works for structs. A service can embed a logger, a metrics client, and a config struct. The outer type gains their methods. None of the inner types needs to know about the others. Each piece stays testable on its own. Adding a fourth piece is one line in the struct.`,
    exercise: `Write a \`MemBuffer\` type that can read and write. Assign it to a \`ReadWriter\` interface.

1. Define \`Reader\` with \`Read() string\` and \`Writer\` with \`Write(s string)\`.
2. Define \`ReadWriter\` by embedding \`Reader\` and \`Writer\`.
3. Give \`MemBuffer\` a \`buf string\` field. Implement \`Write\` and \`Read\` on \`*MemBuffer\`.
4. In \`main\`, assign \`&MemBuffer{}\` to a \`ReadWriter\`, write \`"hello"\`, then print the result of \`Read()\`.

\`\`\`
Expected output:
hello
\`\`\``,
    hints: [
      "Embed `Reader` and `Writer` inside `ReadWriter`. `ReadWriter` gets both method sets. Any type with both methods fits it.",
      "Use pointer receivers so `Write` can change the buffer: `func (m *MemBuffer) Write(s string)`.",
      "Assign `&MemBuffer{}` to the interface. Call `rw.Write(\"hello\")`. Then print `rw.Read()` to get `hello`.",
    ],
    keyTakeaway: "Small interfaces combine into bigger ones by embedding, and a type satisfies them by having the methods.",
    starterCode: `package main

import "fmt"

type Reader interface{ Read() string }
type Writer interface{ Write(s string) }
type ReadWriter interface {
	Reader
	Writer
}

type MemBuffer struct{ buf string }

func (m *MemBuffer) Write(s string) { m.buf = s }
func (m *MemBuffer) Read() string   { return m.buf }

func main() {
	var rw ReadWriter = &MemBuffer{}
	rw.Write("hello")
	fmt.Println(rw.Read())
}
`,
    solutionCode: `package main

import "fmt"

type Reader interface{ Read() string }
type Writer interface{ Write(s string) }
type ReadWriter interface {
	Reader
	Writer
}

type MemBuffer struct{ buf string }

func (m *MemBuffer) Write(s string) { m.buf = s }
func (m *MemBuffer) Read() string   { return m.buf }

func main() {
	var rw ReadWriter = &MemBuffer{}
	rw.Write("hello")
	fmt.Println(rw.Read())
}
`,
    tests: [
      { id: "t1", description: "Prints hello", type: "stdout_exact", expected: "hello" },
    ],
  },
];
