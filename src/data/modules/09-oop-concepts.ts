import type { Lesson } from "@/types/curriculum";

export const MODULE_09_LESSONS: Lesson[] = [
  {
    id: "09-01",
    moduleId: "09-oop-concepts",
    title: "Encapsulation",
    slug: "encapsulation",
    explanationMarkdown: `# Encapsulation

A balance that any file in the program can set to -1 is not a balance. It is a number you hope nobody touches. Go has no \`private\` keyword to stop them, and it does not need one. The package boundary is the wall, and a capital letter is the door.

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

## The capital letter is the whole system

Go decides visibility by the first letter of the name, not by a modifier in front of it. \`balance\` is unexported. \`Balance\` is exported. That is the entire rule, and it applies the same way to fields, methods, functions, types and constants.

Visibility is per package, not per type. Two files in the same package can read each other's lowercase names. If you truly need to hide a field, put the type in its own package. That sounds heavy until you notice Go projects are already split by job: \`store\`, \`billing\`, \`api\`.

## Methods are the only way in

The field stays closed and the methods do the checking. \`Deposit\` refuses zero and negative amounts, so the balance cannot drift below where it should be. \`Balance\` only reads. There is no setter, so nobody can assign a bad value.

Notice the receivers. \`Deposit\` takes \`*Account\` because it changes the struct. \`Balance\` takes \`Account\` because it only reads. Get that backwards and the deposit lands on a copy, disappears, and leaves you staring at zero.

> **Gotcha:** a value receiver on a method that writes compiles fine and silently changes nothing. \`func (a Account) Deposit(...)\` updates a copy. The compiler will not warn you.

## Encapsulation is not secrecy for its own sake

You hide the field so the rules live in one place. When a rule changes, say a maximum balance, you edit \`Deposit\`. Every caller already goes through it. That is the whole payoff, and it is why the field is private and the method is public rather than the other way around.

## What the package cannot protect

The zero value is still open to the world. \`var a Account\` gives you a balance of 0, which is fine here. But a struct whose zero value is broken, like a map that was never made, needs a constructor such as \`NewAccount()\`. Hide the field, then make sure every useful object starts in a valid state.

The practical rule: keep the field lowercase, put every rule inside a method, and treat the exported method set as the API you have to support for years.`,
    exercise: `A payments team is adding a wallet. Other packages will hold an \`Account\` value, but only the methods should be allowed to change the number inside it.

1. Give \`Account\` one unexported field called \`balance\`, of type \`int\`.
2. Add \`Deposit(cents int)\` on a pointer receiver. Ignore anything that is zero or negative.
3. Add \`Balance() int\` on a value receiver that returns the field.
4. In \`main\`, deposit \`500\` into a zero-value \`Account\` and print the result.

\`\`\`
Expected output:
Balance: 500
\`\`\``,
    hints: [
      "A lowercase name is unexported, so `balance int` is invisible outside the package while `Deposit` and `Balance` stay public.",
      "Write the mutating method on a pointer: `func (a *Account) Deposit(cents int)`, and the reader on a value: `func (a Account) Balance() int`.",
      "After `acc.Deposit(500)`, print with `fmt.Println(\"Balance:\", acc.Balance())` to get `Balance: 500`.",
    ],
    keyTakeaway: "Go hides names with a lowercase first letter and the package boundary. Keep the field private and let methods enforce the rules.",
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

A checkout page should not know whether the receipt goes out by email, SMS or a webhook. It should know one thing: somebody can be told. Go expresses that with an interface, and the interface stays small.

\`\`\`go
type Notifier interface {
    Notify(msg string) string
}
\`\`\`

That is a contract with one method. Anything with a matching \`Notify\` method counts.

## An interface lists behaviour, not data

Interfaces hold method signatures only. No fields, no constructor, no state. \`Notifier\` says "this thing can notify". It does not say "this thing has a message field". That limit is why interfaces stay small, and why they are easy to satisfy.

## The caller writes the contract

\`sendAlert\` needs to send a message, so \`sendAlert\` declares what it needs:

\`\`\`go
func sendAlert(n Notifier, msg string) {
    fmt.Println(n.Notify(msg))
}
\`\`\`

The email type never mentions \`Notifier\`. It just happens to have the right method. Go checks the fit at the point of use, automatically. There is no \`implements\` line to keep in sync, and no list of types to register.

> **Why it matters:** a test can pass a fake notifier that records the message. No network, no mail server, no waiting. The function under test cannot tell the difference.

## Automatic satisfaction has one sharp edge

A type satisfies an interface when its method set matches exactly: same name, same parameters, same results. One wrong parameter type and the fit fails, even though the names look right.

\`\`\`go
var _ Notifier = EmailNotifier{} // compile-time check
\`\`\`

That blank line is worth adding when you are unsure. It fails the build instead of failing at the call site, which is a much better place to find out.

## Abstraction is a tool for the caller

Add an interface when a second implementation is likely, or when a test needs a stand-in. Do not add one just to look decoupled. A concrete struct passed to a helper is simpler to read, and it shows you every method you can call.

When you do add one, name it after the capability: \`Notifier\`, \`Reader\`, \`Clock\`. Small and named for the job beats a big interface named after a type.

One more test: can you describe the interface without saying "and"? If it takes two sentences to list the methods, the caller probably wants two interfaces. Split it and let each caller take only what it uses.`,
    exercise: `You are wiring alerts into a deploy tool. The sender will change later, so the caller should depend on the behaviour and not on the email type.

1. Declare a \`Notifier\` interface with one method: \`Notify(msg string) string\`.
2. Implement it on \`EmailNotifier\`, a struct with no fields, returning \`"Email: " + msg\`.
3. Write \`sendAlert(n Notifier, msg string)\` that prints the result of \`n.Notify(msg)\`.
4. Call \`sendAlert(EmailNotifier{}, "Deploy OK")\` from \`main\`.

\`\`\`
Expected output:
Email: Deploy OK
\`\`\``,
    hints: [
      "An interface only lists signatures. `Notifier` needs `Notify(msg string) string` and nothing else.",
      "Attach the method to the concrete type: `func (EmailNotifier) Notify(msg string) string`.",
      "Return `\"Email: \" + msg`, and have `sendAlert` print `n.Notify(msg)` so the line is `Email: Deploy OK`.",
    ],
    keyTakeaway: "An interface is the list of methods a caller needs. Any type with those methods fits, and it never has to say so.",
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

A shipping calculator that handles boxes, envelopes and pallets should be one loop, not three functions with the same body. Polymorphism is the name for that: the same call, different behaviour, chosen by the value behind it.

\`\`\`go
type Shape interface {
    Area() float64
}

shapes := []Shape{Rect{3, 4}, Square{5}}
for _, s := range shapes {
    fmt.Printf("%.0f\\n", s.Area())
}
\`\`\`

## One slice, several types

\`shapes\` is a slice of \`Shape\`, yet it holds a \`Rect\` and a \`Square\`. Each element stores two things: the value and its type. When you call \`s.Area()\`, Go looks at the type that was stored and runs that type's method.

This is dynamic dispatch, and you get it without a switch, a type tag or a registry. The compiler already checked that both types have \`Area\`, so the call is safe.

## The method set decides who fits

A type fits an interface when it has every method in it. Both types here have \`Area() float64\`, so both fit. Neither type knows the interface exists.

\`\`\`go
func (r Rect) Area() float64   { return r.W * r.H }
func (s Square) Area() float64 { return s.Side * s.Side }
\`\`\`

## Adding a shape does not touch the loop

A \`Circle\` with an \`Area() float64\` method slots into the same slice, and the loop keeps working. That is the real win: new code does not reopen old code. The loop depends on the behaviour, not on the list of types.

> **Gotcha:** a value receiver means both \`Rect\` and \`*Rect\` satisfy the interface. A pointer receiver means only \`*Rect\` does. If \`Area\` were declared on \`*Rect\`, then \`Rect{3, 4}\` inside the slice would not compile.

## Where you already meet this

\`io.Writer\` is the same idea with one method, \`Write([]byte) (int, error)\`. \`fmt.Println\`, loggers, HTTP handlers and gzip all accept one. A file, a network connection and a bytes buffer all fit, so a single function writes to all three.

That is the habit worth taking away. Name the behaviour you need, put it in one small interface, and pass values through it. The code that does the work never needs to know the concrete type.

The cost is one extra layer to read. A direct call on a struct is easier to follow than a call through an interface. Pay that cost when the flexibility buys you something: a test seam, a second implementation, or a boundary between packages. Otherwise call the method and move on.`,
    exercise: `A dashboard widget needs the area of mixed shapes. It should not care which shape it gets.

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
      "Both types satisfy `Shape` only if the signature is exactly `Area() float64`, receiver name aside.",
      "Use one slice: `[]Shape{Rect{3, 4}, Square{5}}`, then range over it with `for _, s := range shapes`.",
      "Print with `fmt.Printf(\"%.0f\\n\", s.Area())` so the output is `12` then `25`.",
    ],
    keyTakeaway: "A type satisfies an interface by having the methods. One slice of that interface can hold any number of concrete types.",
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

A car is not a kind of engine. It has one. That sentence is the whole difference between inheritance and composition, and Go picked the second one on purpose.

\`\`\`go
type Engine struct {
    HP int
}

type Car struct {
    Model  string
    Engine Engine
}
\`\`\`

\`Car\` owns an \`Engine\` as a field. The relationship is visible in the type, and you can reach the part as \`c.Engine.HP\`.

## A field is a part with a name

Named fields keep the structure honest. \`c.Engine.HP\` says exactly what it means: this car, its engine, its horsepower. There is no hidden lookup chain and no base class defined somewhere off the top of the file.

## Parts can be swapped

Because the engine is a field, you can replace it:

\`\`\`go
c.Engine = Engine{HP: 450}
\`\`\`

Try that with inheritance and you rebuild the object or write a setter on the parent. Here it is one assignment. The same move works when the field is an interface, which is how \`Car\` can take a petrol engine or an electric one without changing at all.

## Small types stay testable

\`Engine\` knows nothing about \`Car\`. You can test horsepower rules on an \`Engine\` alone: no car, no wheels, no setup. That independence is why Go code tends to be small structs wired together rather than a deep tree.

> **Why it matters:** a deep hierarchy makes every change touch the whole tree. Composition keeps changes local. New part, new field, done.

> **Gotcha:** structs are copied on assignment. \`c2 := c\` gives \`c2\` its own \`Engine\`, so changing \`c2.Engine.HP\` leaves \`c\` alone. Use a pointer when both names should point at the same car.

## When a field is not enough

If the outer type should expose the inner type's methods directly, use embedding instead of a named field. That is the next lesson. Use a named field when the part is a detail you want to keep at arm's length, with its own name in every access.

The practical rule: build the small part first, test it alone, then put it in the bigger struct as a field.

If you later find yourself writing a getter and setter for every part, stop and look at the design. Either the part should be passed in at construction and left alone, or the behaviour belongs on the part itself, not on the outer struct.`,
    exercise: `A config tool prints a summary line for each car. The car must hold its engine as a separate part, not duplicate the horsepower field.

1. Define \`Engine\` with one field, \`HP int\`.
2. Define \`Car\` with a \`Model string\` and a named field \`Engine\` of type \`Engine\`.
3. Build \`Car{Model: "GopherGT", Engine: Engine{HP: 300}}\`.
4. Print the model and the horsepower from inside the engine field, on one line, as \`GopherGT HP=300\`.

\`\`\`
Expected output:
GopherGT HP=300
\`\`\``,
    hints: [
      "A named field gives you a has-a relationship. `Engine Engine` inside `Car` means the car holds a whole engine value.",
      "Use field names when building: `Car{Model: \"GopherGT\", Engine: Engine{HP: 300}}`.",
      "Read the inner value with `c.Engine.HP` and print it: `fmt.Printf(\"%s HP=%d\\n\", c.Model, c.Engine.HP)`.",
    ],
    keyTakeaway: "Composition builds types by putting one struct inside another as a named field. The link is visible, and the parts stay independent.",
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

Every service in your app needs to log. You could add a \`log Logger\` field and type \`svc.log.Log(...)\` in twenty places. Or you could embed it and call \`svc.Log(...)\` as if the method belonged to the service.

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

\`Logger\` sits in the struct with no field name. That is embedding, and it is one word: no keyword, no annotation.

## No name means promotion

The embedded type's name becomes the field name, and its methods are promoted to the outer type. Both of these lines call the same method:

\`\`\`go
svc.Log("started")        // promoted
svc.Logger.Log("started") // explicit
\`\`\`

Promotion happens at compile time. The method still runs on the \`Logger\` value that lives inside \`Service\`, with that value as the receiver.

Promotion follows the method set. If \`Log\` had a pointer receiver, it would be promoted to \`*Service\` and not to \`Service\`. Calling it on an addressable variable still works, but a \`Service\` value placed in an interface would not have that method.

## Embedding is not inheritance

\`Logger\` has no idea \`Service\` exists. It cannot call back into the service, it cannot be overridden through a base pointer, and there is no constructor chain. You get method reuse without a parent-child link.

> **Why it matters:** you can read \`Service\` and see where \`Log\` came from. The field is \`svc.Logger\`, right there in the type. Nothing is hidden in a superclass three files away.

## Two embedded types can collide

Embed \`Logger\` and \`Tracer\`, and give both a \`Log\` method, and \`svc.Log\` stops compiling. The selector is ambiguous, so you must say which one you meant: \`svc.Logger.Log(...)\` or \`svc.Tracer.Log(...)\`.

\`\`\`go
type Service struct {
    Logger
    Tracer
}

svc.Log("x") // compile error: ambiguous selector svc.Log
\`\`\`

That error is a feature. It forces the choice into the open instead of silently picking one.

## Embed when the outer type is the inner type, plus more

A \`Service\` that logs is a \`Logger\` with extra state, so embedding reads well. A \`Car\` that has an engine is not an engine, so a named field reads better. If you would not say "is a" in a sentence, use a name.

The rule: embed for shared behaviour, name for a part you want to keep at arm's length.`,
    exercise: `A new orders service needs logging, and the team wants to call \`svc.Log(...)\` instead of reaching through a field.

1. Define an empty \`Logger\` struct with a method \`Log(msg string)\` that prints \`[LOG]\` followed by a space and the message.
2. Define \`Service\` with a \`Name string\` and an embedded \`Logger\`.
3. In \`main\`, create \`Service{Name: "orders"}\`.
4. Call \`Log\` on the service directly, passing the name plus \`" started"\`.

\`\`\`
Expected output:
[LOG] orders started
\`\`\``,
    hints: [
      "Writing the type name alone inside a struct, `Logger` with no field name, is what embeds it and promotes its methods.",
      "Build the value with the field that is left: `svc := Service{Name: \"orders\"}`.",
      "Call `svc.Log(svc.Name + \" started\")` so the promoted method prints `[LOG] orders started`.",
    ],
    keyTakeaway: "Embedding puts a type inside a struct with no field name, so its methods can be called on the outer value. The inner value is still a real field.",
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

The package that talks to a database should not be told what a database is. Your business logic knows one thing: it needs to look up a record by id. In Go, the package that needs the behaviour writes the interface.

\`\`\`go
type Store interface {
    Get(id string) string
}
\`\`\`

That interface lives next to the code that calls \`Get\`, not next to the code that implements it.

## Put the interface where it is used

If the orders package needs to load an order, the orders package declares \`Store\`. The Postgres package returns a concrete \`*PGStore\` and never imports the interface. Nothing is coupled. Swap in a memory store and the orders package does not change.

This is the opposite of the habit of writing one interface per class in its own file. Go interfaces are small and local. A package with three needs gets three tiny interfaces, not one fat one.

## Small is easier to fake

\`Store\` has one method, so a test fake is a few lines:

\`\`\`go
type FakeStore struct{}

func (FakeStore) Get(id string) string { return "test" }
\`\`\`

A ten-method interface needs a ten-method fake, most of it empty method bodies. Small interfaces keep tests short, and they say honestly what the caller uses.

> **Why it matters:** the interface is the list of things your code depends on. Every method you add is one more thing every implementation must provide, forever.

## Accept interfaces, return structs

A function that takes an interface is flexible. A constructor that returns an interface hides the concrete type and its extra methods, and pushes every caller through the narrow contract. Return \`*MemoryStore\` and let the caller assign it to a \`Store\` when that is all it needs.

> **Gotcha:** an interface holding a nil pointer is not \`nil\`. \`var s Store = (*MemoryStore)(nil)\` passes \`s != nil\` and then panics on the first method call. Check the concrete pointer, not only the interface.

## Keep the contract at the size of the need

One caller, one interface. When a second caller needs more, write a second interface or embed the first one. Do not pre-add methods for a future that may not arrive.

A good sign you got it right: the fake in the test has no unused methods, and the production type has no method that exists only to satisfy the interface. Both sides stay lean, and the seam between them is obvious to the next reader.`,
    exercise: `A profile page needs to look up users by id. The lookup will move to a real database later, so the page should depend on one small method.

1. Declare a \`Store\` interface with one method: \`Get(id string) string\`.
2. Define \`MemoryStore\` with a field \`data map[string]string\`, and implement \`Get\` by returning \`m.data[id]\`.
3. In \`main\`, build a store holding \`{"42": "Gopher"}\` and assign it to a \`Store\` variable.
4. Print the result of \`Get("42")\`.

\`\`\`
Expected output:
Gopher
\`\`\``,
    hints: [
      "The interface only needs the one method the page calls: `Get(id string) string`.",
      "Fill the map in the literal: `MemoryStore{data: map[string]string{\"42\": \"Gopher\"}}`.",
      "Assign it to the interface, then print: `var s Store = ...` and `fmt.Println(s.Get(\"42\"))`.",
    ],
    keyTakeaway: "Declare the interface in the package that calls it, keep it to the methods that package uses, and return concrete types.",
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

You embedded a printer, and now you want your own version of \`Print\`. In Go you write the method on the outer type. The outer one wins, and the inner one is still reachable by name.

\`\`\`go
type BasePrinter struct{}

func (BasePrinter) Print() string { return "base" }

type FancyPrinter struct{ BasePrinter }

func (f FancyPrinter) Print() string {
    return "fancy(" + f.BasePrinter.Print() + ")"
}
\`\`\`

\`FancyPrinter.Print()\` returns \`fancy(base)\`.

## The outer method shadows the promoted one

Go looks for a method on the outer type first. If it finds one, the promoted method is hidden for calls through the outer value. This is called shadowing, and from the outside it looks like overriding. \`p.Print()\` runs the fancy version because \`p\` is a \`FancyPrinter\`.

## There is no super, only a field

The inner method is not gone. \`f.BasePrinter.Print()\` calls it directly. That is the whole mechanism: name the embedded field, then call. No \`super\`, no \`parent\`, no virtual table.

> **Gotcha:** this is not real overriding. Suppose \`BasePrinter\` had \`Describe()\` that calls \`b.Print()\` inside. Then \`fancy.Describe()\` would call \`BasePrinter.Print\` and return \`base\`, not \`fancy(base)\`. The receiver inside the base method is the base value. Embedded structs do not dispatch on the outer type.

## Use an interface when you need real dispatch

If the behaviour must change based on the concrete type, put \`Print\` in an interface and pass the interface around. Interface calls dispatch on the stored type. Calls through an embedded field do not. Choosing the right tool here saves a confusing afternoon.

\`\`\`go
type Printer interface{ Print() string }

func render(p Printer) { fmt.Println(p.Print()) }
\`\`\`

\`render\` now picks the right \`Print\` for whatever you pass, and adding a third printer does not change it.

## Shadow deliberately

A shadow method is fine when the outer type should replace the inner behaviour for its own callers, and the inner type is shared plumbing. Keep the wrapper thin: call the inner method, adjust the result, return it. If you find yourself copying the base body, the body belongs in one place only.

Name the method on the inner type something private if you never want callers to reach it. A \`FancyPrinter\` that exposes both \`Print\` and \`BasePrinter.Print\` gives the reader two doors to the same room and no clue which one to use.`,
    exercise: `A build tool has a base printer that writes plain text. The fancy version should add a wrapper around it and still reuse the base output.

1. Define \`BasePrinter\` with a method \`Print() string\` returning \`base\`.
2. Define \`FancyPrinter\` with \`BasePrinter\` embedded.
3. Give \`FancyPrinter\` its own \`Print() string\` that calls the embedded one and wraps the result as \`fancy(...)\`.
4. In \`main\`, create a \`FancyPrinter\` and print the result of \`Print()\`.

\`\`\`
Expected output:
fancy(base)
\`\`\``,
    hints: [
      "A method with the same name on the outer type hides the promoted one for calls through the outer value.",
      "Reach the hidden method through the embedded field: `f.BasePrinter.Print()`.",
      "Build the string as `\"fancy(\" + f.BasePrinter.Print() + \")\"` and print it, which gives `fancy(base)`.",
    ],
    keyTakeaway: "A method on the outer struct shadows a promoted method. You can still call the inner one through its field name, but the inner receiver stays the inner value.",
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

A function that calls \`time.Now()\` in the middle of its body cannot be tested at 9am. It also cannot be tested tomorrow at 9am. Pass the clock in, and the problem disappears.

\`\`\`go
type Clock interface {
    Now() string
}

func NewGreeter(c Clock) *Greeter {
    return &Greeter{clock: c}
}
\`\`\`

The greeter does not build its clock. Somebody hands it one.

## Pass the dependency, do not build it

The constructor takes the interface and stores it. \`main\` decides which implementation to use: a real clock in production, a fixed one in tests. That single decision point is the whole pattern. No container, no reflection, no config file.

## A one-method interface is enough

\`Clock\` has one method because the greeter needs one thing: the current time as a string. A bigger interface would force every fake to implement methods nobody calls, and every real implementation to promise behaviour the greeter never uses.

> **Why it matters:** the test for \`Greet\` becomes pure string work. No sleeping, no time zone surprises, no flaky failure at midnight.

## Wire it once, at the top

Dependencies belong in \`main\`, built and passed down. A struct that opens its own database connection deep in a call chain is impossible to swap and hard to reason about. Keep construction at the edge and keep the middle honest about what it needs.

\`\`\`go
g := NewGreeter(FixedClock{})
fmt.Println(g.Greet()) // Good morning at 09:00
\`\`\`

> **Gotcha:** a nil dependency panics on first use. If the clock is required, check it in the constructor and return an error. A clear failure at startup beats a panic three layers deep.

## This is not a framework

People hear "dependency injection" and picture a container with XML. In Go it is usually a parameter in a constructor function, and that is enough. The compiler checks the types, and the call site shows you what the object needs.

If a type has four dependencies, that is a signal it does too much. Splitting it is usually better than hiding the length behind a container.

The habit pays off at the boundary. Your HTTP handler builds the real dependencies once, passes them into the service, and the service stays a plain struct with plain methods. Tests skip the network entirely, and production wiring is visible in one function.`,
    exercise: `A greeting service must be testable at a fixed time. If it read the system clock directly, the output would change every minute.

1. Declare a \`Clock\` interface with one method: \`Now() string\`.
2. Implement \`FixedClock\` with no fields, whose \`Now()\` returns \`"09:00"\`.
3. Give \`Greeter\` an unexported \`clock Clock\` field, and a constructor \`NewGreeter(c Clock) *Greeter\` that stores it.
4. Make \`Greet()\` return \`"Good morning at "\` plus \`g.clock.Now()\`. Call it from \`main\` and print the result.

\`\`\`
Expected output:
Good morning at 09:00
\`\`\``,
    hints: [
      "Store the dependency as an interface field, `clock Clock`, so the greeter never names a concrete type.",
      "`NewGreeter(c Clock) *Greeter` should return `&Greeter{clock: c}`, and `main` passes `FixedClock{}`.",
      "`Greet` returns `\"Good morning at \" + g.clock.Now()`, and `FixedClock.Now` returns `\"09:00\"`.",
    ],
    keyTakeaway: "Pass dependencies into a constructor as small interfaces. The caller picks the implementation, so a test can pass a fake.",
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

A file is readable and writable. A network connection is readable and writable. A buffer is both. None of them belong in one family tree, and Go does not ask them to.

\`\`\`go
type Reader interface{ Read() string }
type Writer interface{ Write(s string) }

type ReadWriter interface {
    Reader
    Writer
}
\`\`\`

\`ReadWriter\` is not a base type. It is two contracts joined together.

## Interfaces compose the same way structs do

Embedding \`Reader\` and \`Writer\` inside \`ReadWriter\` means any type with both methods fits. \`*MemBuffer\` has \`Read\` and \`Write\`, so it fits. There is no list of implementations and no registry.

This is how the standard library works. \`io.ReadWriter\` is exactly these two methods. \`os.File\`, \`bytes.Buffer\` and \`net.Conn\` all fit, so one function can accept all three.

## Build the small piece, combine on demand

\`MemBuffer\` only knows about a string. It has no idea it satisfies \`ReadWriter\`. That is the point: the type stays small and the combination happens where it is needed. Tomorrow a \`ReadCloser\` needs \`Close\` too, and you compose a third interface without touching the buffer.

## Why inheritance would struggle here

An inheritance tree gives each type one parent. A type that reads, writes and closes needs a place in that tree, and the tree grows sideways to make room. Interfaces have no such limit. A type can satisfy any number of them, and each caller picks the one it needs.

> **Why it matters:** new behaviour becomes a new small interface plus a method, not a change to a shared base class that every other type inherits.

> **Gotcha:** pointer receiver methods change who fits. \`Write\` and \`Read\` here are on \`*MemBuffer\`, so \`MemBuffer{}\` does not satisfy \`ReadWriter\`. You need \`&MemBuffer{}\`. The error says "does not implement", and the fix is usually one \`&\`.

## Keep each interface at the size of the need

Do not build a \`ReadWriteSeekClose\` interface because it might be useful one day. Each interface should exist because some function accepts it. If nothing takes it, it is a type alias with extra steps.

The practical rule: write the smallest interface the caller can use, then combine interfaces when a caller needs more than one.

The same idea works for structs. A service can embed a logger, a metrics client and a config struct, and the outer type gains their methods without any of them knowing about each other. Each piece stays testable on its own, and adding a fourth piece is one line in the struct.`,
    exercise: `A log shipper reads from a buffer and writes into the same buffer during tests. It needs one type that can do both.

1. Define \`Reader\` with \`Read() string\` and \`Writer\` with \`Write(s string)\`.
2. Define \`ReadWriter\` by embedding \`Reader\` and \`Writer\`.
3. Give \`MemBuffer\` a \`buf string\` field. Implement \`Write\` and \`Read\` on \`*MemBuffer\`.
4. In \`main\`, assign \`&MemBuffer{}\` to a \`ReadWriter\`, write \`"hello"\`, then print the result of \`Read()\`.

\`\`\`
Expected output:
hello
\`\`\``,
    hints: [
      "Embedding `Reader` and `Writer` inside `ReadWriter` gives it both method sets, and any type with both methods fits.",
      "Use pointer receivers so `Write` can change the buffer: `func (m *MemBuffer) Write(s string)`.",
      "Assign `&MemBuffer{}` to the interface, call `rw.Write(\"hello\")`, then print `rw.Read()` to get `hello`.",
    ],
    keyTakeaway: "Small interfaces combine into bigger ones by embedding. A type satisfies them by having the methods, with no declaration anywhere.",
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
