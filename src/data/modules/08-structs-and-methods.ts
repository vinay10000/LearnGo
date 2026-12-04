import type { Lesson } from "@/types/curriculum";

export const MODULE_08_LESSONS: Lesson[] = [
  {
    id: "08-01",
    moduleId: "08-structs-and-methods",
    title: "Struct declaration",
    slug: "struct-declaration",
    explanationMarkdown: `# Struct declaration

A \`struct\` is a composite value type that groups related fields under a single name. Fields are laid out contiguously in memory.

\`\`\`go
type Server struct {
    Host string
    Port int
}
\`\`\``,
    exercise: `Declare a \`Server\` struct with \`Host string\` and \`Port int\`, instantiate it, and print \`localhost:8080\`.`,
    hints: ["Define `type Server struct { Host string; Port int }`.", "Create `s := Server{Host: \"localhost\", Port: 8080}`.", "Print with `fmt.Printf(\"%s:%d\\\\n\", s.Host, s.Port)`."],
    keyTakeaway: "Structs group typed fields contiguously in memory with zero inheritance overhead.",
    starterCode: `package main

import "fmt"

type Server struct {
	Host string
	Port int
}

func main() {
	s := Server{Host: "localhost", Port: 8080}
	fmt.Printf("%s:%d\\n", s.Host, s.Port)
}
`,
    solutionCode: `package main

import "fmt"

type Server struct {
	Host string
	Port int
}

func main() {
	s := Server{Host: "localhost", Port: 8080}
	fmt.Printf("%s:%d\\n", s.Host, s.Port)
}
`,
    tests: [{ id: "t1", description: "Prints localhost:8080", type: "stdout_exact", expected: "localhost:8080" }],
  },
  {
    id: "08-02",
    moduleId: "08-structs-and-methods",
    title: "Struct initialization",
    slug: "struct-initialization",
    explanationMarkdown: `# Struct initialization

Always initialize structs with **named fields** (\`User{Name: "Ada"}\`) rather than positional literals—omitted fields receive their zero value and adding new fields won't break existing call sites.`,
    exercise: `Initialize \`Config{Port: 9090}\` omitting \`Debug\` (defaults to \`false\`) and print \`port=9090 debug=false\`.`,
    hints: ["Define `type Config struct { Port int; Debug bool }`.", "Use keyed literal `Config{Port: 9090}`.", "Print both fields."],
    keyTakeaway: "Keyed struct literals make initialization resilient to future field additions and self-document omitted zero values.",
    starterCode: `package main

import "fmt"

type Config struct {
	Port  int
	Debug bool
}

func main() {
	cfg := Config{Port: 9090}
	fmt.Printf("port=%d debug=%v\\n", cfg.Port, cfg.Debug)
}
`,
    solutionCode: `package main

import "fmt"

type Config struct {
	Port  int
	Debug bool
}

func main() {
	cfg := Config{Port: 9090}
	fmt.Printf("port=%d debug=%v\\n", cfg.Port, cfg.Debug)
}
`,
    tests: [{ id: "t1", description: "Prints port=9090 debug=false", type: "stdout_exact", expected: "port=9090 debug=false" }],
  },
  {
    id: "08-03",
    moduleId: "08-structs-and-methods",
    title: "Struct fields",
    slug: "struct-fields",
    explanationMarkdown: `# Struct fields

Struct fields are accessed and mutated with dot notation (\`u.Email\`). Uppercase fields are exported (including to \`encoding/json\`), while lowercase fields are package-private.`,
    exercise: `Create a \`Product\` struct with \`Name\` and \`PriceCents\`, update \`PriceCents\` from \`1000\` to \`1250\`, and print \`Widget: 1250\`.`,
    hints: ["Initialize `p := Product{Name: \"Widget\", PriceCents: 1000}`.", "Reassign `p.PriceCents = 1250`.", "Print with `fmt.Printf`."],
    keyTakeaway: "Only exported (uppercase) struct fields are visible to external packages like `encoding/json`.",
    starterCode: `package main

import "fmt"

type Product struct {
	Name       string
	PriceCents int
}

func main() {
	p := Product{Name: "Widget", PriceCents: 1000}
	p.PriceCents = 1250
	fmt.Printf("%s: %d\\n", p.Name, p.PriceCents)
}
`,
    solutionCode: `package main

import "fmt"

type Product struct {
	Name       string
	PriceCents int
}

func main() {
	p := Product{Name: "Widget", PriceCents: 1000}
	p.PriceCents = 1250
	fmt.Printf("%s: %d\\n", p.Name, p.PriceCents)
}
`,
    tests: [{ id: "t1", description: "Prints Widget: 1250", type: "stdout_exact", expected: "Widget: 1250" }],
  },
  {
    id: "08-04",
    moduleId: "08-structs-and-methods",
    title: "Anonymous structs",
    slug: "anonymous-structs",
    explanationMarkdown: `# Anonymous structs

An **anonymous struct** is declared inline without a \`type\` name—hugely popular in Go **table-driven tests** and one-off JSON response payloads.`,
    exercise: `Create an anonymous struct \`resp\` with \`Status int\` (\`200\`) and \`OK bool\` (\`true\`) and print \`200 true\`.`,
    hints: ["Syntax: `resp := struct { Status int; OK bool }{Status: 200, OK: true}`.", "Print `resp.Status, resp.OK`.", "No `type` declaration needed."],
    keyTakeaway: "Anonymous structs keep one-off test tables and JSON envelopes concise without polluting package scope.",
    starterCode: `package main

import "fmt"

func main() {
	resp := struct {
		Status int
		OK     bool
	}{
		Status: 200,
		OK:     true,
	}
	fmt.Println(resp.Status, resp.OK)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	resp := struct {
		Status int
		OK     bool
	}{
		Status: 200,
		OK:     true,
	}
	fmt.Println(resp.Status, resp.OK)
}
`,
    tests: [{ id: "t1", description: "Prints 200 true", type: "stdout_exact", expected: "200 true" }],
  },
  {
    id: "08-05",
    moduleId: "08-structs-and-methods",
    title: "Nested structs",
    slug: "nested-structs",
    explanationMarkdown: `# Nested structs

Structs can contain other structs as named fields to model hierarchical domain data cleanly (e.g., \`Order.Shipping.City\`).`,
    exercise: `Define \`Address\` inside \`Customer\` and print \`Ada lives in London\`.`,
    hints: ["Define `type Address struct { City string }`.", "Add `Addr Address` inside `Customer`.", "Access `c.Addr.City`."],
    keyTakeaway: "Named nested structs make hierarchical field ownership explicit (`c.Addr.City`).",
    starterCode: `package main

import "fmt"

type Address struct{ City string }
type Customer struct {
	Name string
	Addr Address
}

func main() {
	c := Customer{Name: "Ada", Addr: Address{City: "London"}}
	fmt.Printf("%s lives in %s\\n", c.Name, c.Addr.City)
}
`,
    solutionCode: `package main

import "fmt"

type Address struct{ City string }
type Customer struct {
	Name string
	Addr Address
}

func main() {
	c := Customer{Name: "Ada", Addr: Address{City: "London"}}
	fmt.Printf("%s lives in %s\\n", c.Name, c.Addr.City)
}
`,
    tests: [{ id: "t1", description: "Prints Ada lives in London", type: "stdout_exact", expected: "Ada lives in London" }],
  },
  {
    id: "08-06",
    moduleId: "08-structs-and-methods",
    title: "Embedded structs",
    slug: "embedded-structs",
    explanationMarkdown: `# Embedded structs

Embedding a struct without a field name promotes its fields and methods to the outer struct, so \`u.ID\` works as shorthand for \`u.Timestamps.ID\`.`,
    exercise: `Embed \`Meta\` (holding \`ID int\`) inside \`Task\` and print \`task.ID\` directly.`,
    hints: ["Write `Meta` without a field name in `Task`.", "Initialize `Task{Meta: Meta{ID: 42}, Title: \"Ship\"}`.", "Access `t.ID` directly."],
    keyTakeaway: "Embedded structs promote fields and methods to the outer type for clean composition.",
    starterCode: `package main

import "fmt"

type Meta struct{ ID int }
type Task struct {
	Meta
	Title string
}

func main() {
	t := Task{Meta: Meta{ID: 42}, Title: "Ship"}
	fmt.Printf("#%d: %s\\n", t.ID, t.Title)
}
`,
    solutionCode: `package main

import "fmt"

type Meta struct{ ID int }
type Task struct {
	Meta
	Title string
}

func main() {
	t := Task{Meta: Meta{ID: 42}, Title: "Ship"}
	fmt.Printf("#%d: %s\\n", t.ID, t.Title)
}
`,
    tests: [{ id: "t1", description: "Prints #42: Ship", type: "stdout_exact", expected: "#42: Ship" }],
  },
  {
    id: "08-07",
    moduleId: "08-structs-and-methods",
    title: "Struct Tags",
    slug: "struct-tags",
    explanationMarkdown: `# Struct Tags

Go prefers \`MixedCaps\` field names like \`UserName\` or \`CreatedAt\`, while JSON APIs and SQL tables expect \`snake_case\` like \`user_name\` or \`created_at\`. Without a way to map between the two, your Go code ends up fighting your wire format. **Struct tags** attach metadata strings to fields so packages like \`encoding/json\` know how to translate them.

\`\`\`go
type User struct {
	Name string \`json:"user_name"\`
}
\`\`\`

## How packages read struct tags

A struct tag is a raw string literal (wrapped in backticks) placed right after a field's type. Go itself ignores the contents of the tag; libraries read it at runtime using the \`reflect\` package.

Common \`json\` tag options look like this:

| Tag | Meaning when marshaling / unmarshaling |
| :--- | :--- |
| \`json:"user_name"\` | Use \`user_name\` as the JSON key |
| \`json:"user_name,omitempty"\` | Omit the field if it has its zero value |
| \`json:"-"\` | Always skip this field in JSON |
| \`json:"id" db:"user_id"\` | Multiple tags separated by a space |

> **Why it matters:** A single typo in a struct tag - like \`json: "name"\` with a space after the colon - does not cause a compile error. Instead, \`encoding/json\` silently ignores the broken tag and falls back to the Go field name. Always run \`go vet\` or a test to catch malformed tags.

## Remember that tags only work on exported fields

Even with a \`json:"secret"\` tag, a lowercase field like \`secret string\` is invisible to \`encoding/json\`. The \`reflect\` package cannot read unexported fields from outside your package, so \`json.Marshal\` skips them completely.

> **Gotcha:** Do not put commas or extra spaces in the wrong place inside a tag. Write \`json:"id,omitempty"\`, never \`json:"id, omitempty"\`. That extra space changes the option name and breaks \`omitempty\`.

Keep your Go field names idiomatic in \`MixedCaps\`, and let struct tags handle the exact JSON, YAML, or database column names at the boundary.`,
    exercise: `You are building a user profile endpoint that must output \`user_name\` in JSON while keeping the Go field named \`Name\`.

1. Define \`type User struct\` with \`Name string\` and the struct tag \`json:"user_name"\`.
2. In \`main\`, marshal \`User{Name: "Gopher"}\` with \`json.Marshal\`.
3. Convert the resulting \`[]byte\` to a \`string\` and print it.

\`\`\`
Expected output:
{"user_name":"Gopher"}
\`\`\``,
    hints: [
      "Attach a raw string literal tag after the field type in `User`.",
      "Use `Name string `json:\"user_name\"`` (with backticks around the tag) inside the struct definition.",
      "Call `b, _ := json.Marshal(User{Name: \"Gopher\"})` and print `string(b)`.",
    ],
    keyTakeaway:
      "Struct tags are raw string metadata read by libraries like `encoding/json` to map idiomatic Go field names to external wire formats.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type User struct {
	Name string \`json:"user_name"\`
}

func main() {
	b, _ := json.Marshal(User{Name: "Gopher"})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type User struct {
	Name string \`json:"user_name"\`
}

func main() {
	b, _ := json.Marshal(User{Name: "Gopher"})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints JSON with user_name key", type: "stdout_exact", expected: '{"user_name":"Gopher"}' }],
  },
  {
    id: "08-08",
    moduleId: "08-structs-and-methods",
    title: "Struct Comparison",
    slug: "struct-comparison",
    explanationMarkdown: `# Struct Comparison

In unit tests and deduplication code, you often need to check whether two structs hold the exact same data. Instead of comparing every field by hand, Go lets you compare two structs directly with \`==\` and \`!=\`, as long as every field inside them is comparable.

\`\`\`go
type Point struct{ X, Y int }

p1 := Point{1, 2}
p2 := Point{1, 2}
fmt.Println(p1 == p2) // true
\`\`\`

## When == works and when it fails to compile

Two structs are comparable with \`==\` only if they have the **same type** and **all of their fields are comparable**:

| Field type | Comparable? | Can the struct use \`==\`? |
| :--- | :--- | :--- |
| \`int\`, \`float64\`, \`string\`, \`bool\` | Yes | Yes |
| Pointers \`*T\`, channels, interfaces | Yes | Yes |
| Arrays of comparable types \`[3]int\` | Yes | Yes |
| \`slice\`, \`map\`, \`func\` | No | No (compile error) |

If even one field is a slice, map, or function, writing \`a == b\` fails to compile with \`invalid operation: a == b (struct containing []string cannot be compared)\`.

## What to do when a struct is not comparable

When a struct holds a slice or map, you have two choices:

- **Write an \`Equal\` method** that compares the fields explicitly (fast, type-safe, and easy to read).
- **Use \`reflect.DeepEqual(a, b)\`** in tests (convenient, though slower and treats a \`nil\` slice as unequal to an empty \`[]string{}\`).

> **Why it matters:** Comparable structs can also be used as **map keys**. A \`map[Point]string\` works out of the box with zero extra code, which is great for 2D grids, caches, and composite lookup keys like \`struct{ Tenant, UserID string }\`.

> **Gotcha:** Blank fields named \`_\` are ignored during \`==\`, and two different struct types cannot be compared with \`==\` even if they have identical fields unless you convert one to the other first.

Use \`==\` whenever all fields are comparable, and reach for a custom \`Equal\` method as soon as a slice or map enters the struct.`,
    exercise: `You are writing a grid pathfinder and need to check if two coordinates represent the same cell.

1. Define \`type Point struct{ X, Y int }\`.
2. Create \`p1 := Point{1, 2}\` and \`p2 := Point{1, 2}\`.
3. Compare them with \`==\` and print \`equal: true\`.

\`\`\`
Expected output:
equal: true
\`\`\``,
    hints: [
      "Structs with only `int` fields can be compared directly using `==`.",
      "Evaluate `p1 == p2` to get a `bool`.",
      "Print the result with `fmt.Println(\"equal:\", p1 == p2)`.",
    ],
    keyTakeaway:
      "Two structs of the same type can be compared with `==` and used as map keys if and only if every field inside them is comparable.",
    starterCode: `package main

import "fmt"

type Point struct{ X, Y int }

func main() {
	p1 := Point{1, 2}
	p2 := Point{1, 2}
	fmt.Println("equal:", p1 == p2)
}
`,
    solutionCode: `package main

import "fmt"

type Point struct{ X, Y int }

func main() {
	p1 := Point{1, 2}
	p2 := Point{1, 2}
	fmt.Println("equal:", p1 == p2)
}
`,
    tests: [{ id: "t1", description: "Prints equal: true", type: "stdout_exact", expected: "equal: true" }],
  },
  {
    id: "08-09",
    moduleId: "08-structs-and-methods",
    title: "Struct Copying",
    slug: "struct-copying",
    explanationMarkdown: `# Struct Copying

In many languages, assigning \`b = a\` on an object makes \`b\` point to the same object in memory, so editing \`b\` quietly changes \`a\`. In Go, structs are **values**, not references. Assigning \`b := a\` or passing \`a\` to a function makes an independent copy of every field.

\`\`\`go
type Box struct{ Val int }

a := Box{Val: 10}
b := a     // copies a into b
b.Val = 20 // only changes b

fmt.Printf("a=%d b=%d\\n", a.Val, b.Val) // a=10 b=20
\`\`\`

## What actually gets copied

Go performs a **shallow copy** of the struct's memory. Every field is copied byte for byte into the new struct:

| Field type | What \`b := a\` copies | Independent after copy? |
| :--- | :--- | :--- |
| \`int\`, \`float64\`, \`bool\` | The value itself | Yes |
| \`string\` | The string header (pointer + length) | Yes (strings are immutable) |
| Fixed array \`[3]int\` | All elements of the array | Yes |
| \`slice\`, \`map\`, \`*T\` | The header or pointer address | No (shares backing data) |

For plain scalar fields like \`Val int\`, changing \`b.Val\` never touches \`a.Val\`.

## The shallow copy trap with slices and maps

When a struct holds a slice, map, or pointer, copying the struct copies the reference inside that field, not the data it points to.

\`\`\`go
type Team struct {
	Members []string
}

t1 := Team{Members: []string{"Ada", "Bob"}}
t2 := t1
t2.Members[0] = "Zoe" // also changes t1.Members[0]!
\`\`\`

> **Gotcha:** Assigning \`t2 := t1\` does not clone slices or maps inside the struct. If you need true isolation, write a \`Clone()\` method that allocates new slices with \`make\` and \`copy\`, or copies map entries in a loop.

## When to copy vs. when to pass a pointer

Copying small structs is cheap and prevents accidental bugs because callers cannot mutate your data. Once a struct grows large or holds fields that must not be copied (like \`sync.Mutex\`), pass a pointer \`*T\` instead.

Treat struct assignment as a shallow copy: safe for plain values, shared for slices, maps, and pointers.`,
    exercise: `You are testing a state snapshot helper and want to verify that copying a \`Box\` struct creates an independent copy for scalar fields.

1. Define \`type Box struct{ Val int }\`.
2. Create \`a := Box{Val: 10}\` and copy it with \`b := a\`.
3. Update \`b.Val = 20\`.
4. Print both values in the format \`a=10 b=20\`.

\`\`\`
Expected output:
a=10 b=20
\`\`\``,
    hints: [
      "Assigning `b := a` copies the struct value into a separate variable `b`.",
      "Set `b.Val = 20` and leave `a.Val` untouched.",
      "Print both fields with `fmt.Printf(\"a=%d b=%d\\\\n\", a.Val, b.Val)`.",
    ],
    keyTakeaway:
      "Struct assignment makes a shallow copy: scalar fields become independent, while slice, map, and pointer fields still point to the same backing data.",
    starterCode: `package main

import "fmt"

type Box struct{ Val int }

func main() {
	a := Box{Val: 10}
	b := a
	b.Val = 20
	fmt.Printf("a=%d b=%d\\n", a.Val, b.Val)
}
`,
    solutionCode: `package main

import "fmt"

type Box struct{ Val int }

func main() {
	a := Box{Val: 10}
	b := a
	b.Val = 20
	fmt.Printf("a=%d b=%d\\n", a.Val, b.Val)
}
`,
    tests: [{ id: "t1", description: "Prints a=10 b=20", type: "stdout_exact", expected: "a=10 b=20" }],
  },
  {
    id: "08-10",
    moduleId: "08-structs-and-methods",
    title: "Methods",
    slug: "methods",
    explanationMarkdown: `# Methods

Free functions like \`Area(r)\` work fine until a package grows to twenty functions and you want callers to discover \`r.Area()\` through autocomplete. Go lets you attach functions directly to a type by adding a **receiver** parameter between \`func\` and the method name.

\`\`\`go
type Rect struct{ W, H int }

func (r Rect) Area() int {
	return r.W * r.H
}

r := Rect{W: 4, H: 5}
fmt.Println(r.Area()) // 20
\`\`\`

## A method is just a function with a receiver

Under the hood, \`r.Area()\` is the same as a function that takes \`r\` as its first argument. Go simply moves that parameter in front of the method name and wraps it in parentheses:

| Style | Declaration | Call site |
| :--- | :--- | :--- |
| Function | \`func Area(r Rect) int\` | \`Area(r)\` |
| Method | \`func (r Rect) Area() int\` | \`r.Area()\` |

Because the receiver is an ordinary parameter, Go does not use \`this\` or \`self\`. By convention, pick a short one- or two-letter name from the type itself, like \`r\` for \`Rect\` or \`c\` for \`Client\`.

## Methods work on any local named type

You do not need a struct to write a method. Any named type defined in the current package can have methods, including custom integer, string, or slice types:

\`\`\`go
type Celsius float64

func (c Celsius) ToFahrenheit() float64 {
	return float64(c)*9/5 + 32
}
\`\`\`

> **Gotcha:** You can only declare methods on types defined in the same package. You cannot attach a method directly to \`int\`, \`string\`, or \`http.Request\` from another package. If you need custom behavior on an external type, define a new type like \`type MyInt int\` or embed it in a struct.

## Why methods matter for interfaces

Methods are also how a type satisfies a Go interface. Once \`Rect\` has an \`Area() int\` method, it automatically satisfies any interface asking for \`Area() int\`, with no \`implements\` keyword needed.

Keep method names short and clear, and attach a function as a method whenever the operation belongs to one primary type.`,
    exercise: `You are building a layout engine that needs to calculate bounding box areas for UI rectangles.

1. Define \`type Rect struct{ W, H int }\`.
2. Attach a method \`Area() int\` to \`Rect\` that returns \`r.W * r.H\`.
3. In \`main\`, create \`r := Rect{W: 4, H: 5}\` and print \`Area: 20\`.

\`\`\`
Expected output:
Area: 20
\`\`\``,
    hints: [
      "Place the receiver `(r Rect)` between `func` and `Area()`.",
      "Return `r.W * r.H` from `Area()`.",
      "Call `fmt.Println(\"Area:\", r.Area())` for `r := Rect{W: 4, H: 5}`.",
    ],
    keyTakeaway:
      "A Go method is a function with a receiver between `func` and the method name, and it can be attached to any named type defined in the same package.",
    starterCode: `package main

import "fmt"

type Rect struct{ W, H int }

func (r Rect) Area() int {
	return r.W * r.H
}

func main() {
	r := Rect{W: 4, H: 5}
	fmt.Println("Area:", r.Area())
}
`,
    solutionCode: `package main

import "fmt"

type Rect struct{ W, H int }

func (r Rect) Area() int {
	return r.W * r.H
}

func main() {
	r := Rect{W: 4, H: 5}
	fmt.Println("Area:", r.Area())
}
`,
    tests: [{ id: "t1", description: "Prints Area: 20", type: "stdout_exact", expected: "Area: 20" }],
  },
  {
    id: "08-11",
    moduleId: "08-structs-and-methods",
    title: "Value Receivers",
    slug: "value-receivers",
    explanationMarkdown: `# Value Receivers

When you share a \`time.Time\` or a 2D coordinate across functions, you do not want a helper method to accidentally alter the original value. Go gives you **value receivers** \`(v Vec)\` for exactly that: the method receives its own copy of the struct, so the caller's copy cannot be touched.

\`\`\`go
type Vec struct{ X, Y int }

func (v Vec) ScaleCopy(f int) Vec {
	return Vec{X: v.X * f, Y: v.Y * f}
}
\`\`\`

## How value receivers protect the caller

Inside \`func (v Vec) ScaleCopy(f int) Vec\`, \`v\` is a brand-new copy of the struct passed by the caller. Even if you wrote \`v.X = 999\` inside that method, the caller's \`Vec\` would still have its original \`X\`.

This makes value receivers a natural fit for small, immutable value types like \`time.Time\`, points, colors, or money amounts. Methods on those types return a new value instead of mutating in place.

## Both values and pointers can call value-receiver methods

You can call a value-receiver method on either a value \`v\` or a pointer \`p\`. Go dereferences \`p\` automatically when needed:

| Receiver | Called on \`v\` (value) | Called on \`&v\` (pointer) | Mutates caller? |
| :--- | :--- | :--- | :--- |
| \`(v Vec)\` | Works directly | Go dereferences \`(*p).ScaleCopy(3)\` | No |
| \`(v *Vec)\` | Go takes address \`(&v).Scale(3)\` | Works directly | Yes |

> **Gotcha:** If a struct contains a slice or map field, a value receiver still copies the struct header, not the underlying array or hash table. Modifying \`v.Items[0]\` inside a value-receiver method still mutates the caller's slice elements.

## Keep value receivers small

Every call to a value-receiver method copies the entire struct. For two or three \`int\` fields, copying is faster than chasing a pointer. For a struct with twenty fields or a large fixed array, copying on every call wastes memory bandwidth.

> **Rule of thumb:** Use a value receiver when the struct is small, immutable, and has no synchronization fields like \`sync.Mutex\`. Return a new struct instead of mutating.`,
    exercise: `You are writing a geometry utility where vectors should behave like immutable values, returning a new vector instead of modifying the original.

1. Define \`type Vec struct{ X, Y int }\`.
2. Add a value-receiver method \`ScaleCopy(f int) Vec\` that returns \`Vec{X: v.X * f, Y: v.Y * f}\`.
3. In \`main\`, create \`v := Vec{1, 2}\`, compute \`s := v.ScaleCopy(3)\`, and print both to verify \`v\` is unchanged.

\`\`\`
Expected output:
orig=(1,2) scaled=(3,6)
\`\`\``,
    hints: [
      "A value receiver omits `*` before the type: `func (v Vec) ScaleCopy(f int) Vec`.",
      "Inside `ScaleCopy`, return a new `Vec{X: v.X * f, Y: v.Y * f}` without changing `v`.",
      "Call `s := v.ScaleCopy(3)` and print with `fmt.Printf(\"orig=(%d,%d) scaled=(%d,%d)\\\\n\", v.X, v.Y, s.X, s.Y)`.",
    ],
    keyTakeaway:
      "A value receiver `(t T)` works on a copy of the struct, so it never mutates the caller's value and works on both values and pointers.",
    starterCode: `package main

import "fmt"

type Vec struct{ X, Y int }

func (v Vec) ScaleCopy(f int) Vec {
	return Vec{X: v.X * f, Y: v.Y * f}
}

func main() {
	v := Vec{1, 2}
	s := v.ScaleCopy(3)
	fmt.Printf("orig=(%d,%d) scaled=(%d,%d)\\n", v.X, v.Y, s.X, s.Y)
}
`,
    solutionCode: `package main

import "fmt"

type Vec struct{ X, Y int }

func (v Vec) ScaleCopy(f int) Vec {
	return Vec{X: v.X * f, Y: v.Y * f}
}

func main() {
	v := Vec{1, 2}
	s := v.ScaleCopy(3)
	fmt.Printf("orig=(%d,%d) scaled=(%d,%d)\\n", v.X, v.Y, s.X, s.Y)
}
`,
    tests: [{ id: "t1", description: "Prints orig=(1,2) scaled=(3,6)", type: "stdout_exact", expected: "orig=(1,2) scaled=(3,6)" }],
  },
  {
    id: "08-12",
    moduleId: "08-structs-and-methods",
    title: "Pointer Receivers",
    slug: "pointer-receivers-methods",
    explanationMarkdown: `# Pointer Receivers

When a method needs to update a struct field - like incrementing a counter, resetting a buffer, or scaling a vector in place - a value receiver silently edits a throwaway copy. Your caller's struct stays unchanged. A **pointer receiver** \`(v *Vec)\` gives the method direct access to the original struct.

\`\`\`go
type Vec struct{ X, Y int }

func (v *Vec) Scale(f int) {
	v.X *= f
	v.Y *= f
}
\`\`\`

## When to reach for a pointer receiver

Use \`(t *T)\` in two situations:

| Reason | What happens without \`*\` | With \`(t *T)\` |
| :--- | :--- | :--- |
| Mutating state | Changes only affect a local copy | Changes stick on the caller's struct |
| Large structs | Every method call copies all fields | Only an 8-byte pointer is passed |
| Consistency | Some methods take \`T\`, others \`*T\` | Every method shares the same receiver type |

You do not need to write \`(&v).Scale(4)\` at the call site. As long as \`v\` is an addressable variable, Go automatically takes its address for you when you write \`v.Scale(4)\`.

## Pointer receivers can be called on nil

Because a pointer can be \`nil\`, a pointer-receiver method can be called on a \`nil\` pointer without panicking on the call itself. It only panics if the method dereferences a field on \`nil\`.

\`\`\`go
func (v *Vec) IsZero() bool {
	if v == nil {
		return true
	}
	return v.X == 0 && v.Y == 0
}
\`\`\`

> **Gotcha:** If your method does not check \`v == nil\`, accessing \`v.X\` on a \`nil\` receiver causes a nil pointer dereference panic. Guard against \`nil\` when \`nil\` is a valid input, such as in linked lists or optional tree nodes.

## Keep all receivers on a type consistent

If one method on a struct needs a pointer receiver, give the other methods on that struct pointer receivers too, even the read-only ones. Mixing \`(v Vec)\` and \`(v *Vec)\` surprises callers when they pass the struct to an interface.

> **Rule of thumb:** Default to pointer receivers \`(t *T)\` for any struct that holds mutable state, synchronization primitives like \`sync.Mutex\`, or more than a few fields.`,
    exercise: `You are writing a 2D physics helper where vectors are scaled in place to avoid extra allocations inside a tight loop.

1. Define \`type Vec struct{ X, Y int }\`.
2. Add a pointer-receiver method \`Scale(f int)\` on \`*Vec\` that multiplies both \`v.X\` and \`v.Y\` by \`f\`.
3. In \`main\`, create \`v := Vec{2, 3}\`, call \`v.Scale(4)\`, and print \`(8,12)\`.

\`\`\`
Expected output:
(8,12)
\`\`\``,
    hints: [
      "A pointer receiver puts `*` before the type name: `func (v *Vec) Scale(f int)`.",
      "Multiply both fields in place with `v.X *= f` and `v.Y *= f`.",
      "Call `v.Scale(4)` on `v := Vec{2, 3}` and print with `fmt.Printf(\"(%d,%d)\\\\n\", v.X, v.Y)`.",
    ],
    keyTakeaway:
      "Use a pointer receiver `(t *T)` whenever a method mutates the receiver or works on a large struct, and keep receiver types consistent across a struct.",
    starterCode: `package main

import "fmt"

type Vec struct{ X, Y int }

func (v *Vec) Scale(f int) {
	v.X *= f
	v.Y *= f
}

func main() {
	v := Vec{2, 3}
	v.Scale(4)
	fmt.Printf("(%d,%d)\\n", v.X, v.Y)
}
`,
    solutionCode: `package main

import "fmt"

type Vec struct{ X, Y int }

func (v *Vec) Scale(f int) {
	v.X *= f
	v.Y *= f
}

func main() {
	v := Vec{2, 3}
	v.Scale(4)
	fmt.Printf("(%d,%d)\\n", v.X, v.Y)
}
`,
    tests: [{ id: "t1", description: "Prints (8,12)", type: "stdout_exact", expected: "(8,12)" }],
  },
  {
    id: "08-13",
    moduleId: "08-structs-and-methods",
    title: "Method Sets",
    slug: "method-sets",
    explanationMarkdown: `# Method Sets

You write a method with a pointer receiver \`(w *Worker) Run()\`, then pass \`Worker{Name: "w1"}\` to a function expecting an interface. Suddenly the compiler rejects your code, even though \`w.Run()\` worked fine a line earlier. The reason is Go's **method set** rules.

| Value type | Methods in its method set | Satisfies interface with \`(T)\`? | Satisfies interface with \`(*T)\`? |
| :--- | :--- | :--- | :--- |
| \`T\` (value) | Only \`(T)\` value receivers | Yes | No |
| \`*T\` (pointer) | Both \`(T)\` and \`(*T)\` receivers | Yes | Yes |

\`\`\`go
type Runner interface {
	Run()
}

type Worker struct{ Name string }

func (w *Worker) Run() {
	fmt.Println("running:", w.Name)
}

// var r Runner = Worker{Name: "w1"} // compile error!
var r Runner = &Worker{Name: "w1"}    // works
\`\`\`

## Why direct calls work when interfaces fail

When you have an addressable variable \`w := Worker{Name: "w1"}\` and call \`w.Run()\`, Go silently rewrites it as \`(&w).Run()\`. That convenience only applies to direct method calls on addressable values.

When you assign \`Worker{}\` to an interface, the value inside the interface is not addressable. Go cannot take its address behind your back, and even if it could, mutating a copy inside an interface would throw away the changes you expected on the original struct.

> **Why it matters:** If a type implements an interface using pointer receivers, callers must pass \`&MyType{}\` (a pointer), not \`MyType{}\` (a value). Otherwise the code will not compile.

## Why pointers get everything

A pointer \`*T\` can always be dereferenced to get a \`T\`. Because of that, Go gives \`*T\` all value-receiver methods in addition to all pointer-receiver methods.

The reverse is not true: a \`T\` does not always have a stable memory address, so \`T\` only gets value-receiver methods.

> **Gotcha:** Do not mix value and pointer receivers on the same type unless you have a strong reason. If one method needs \`*T\` to mutate state, put \`*T\` on the rest too so callers never wonder whether to pass \`T\` or \`&T\`.

When you see a compiler error saying \`T does not implement Interface (method X has pointer receiver)\`, pass \`&value\` instead of \`value\`.`,
    exercise: `You are building a job runner that executes any task implementing the \`Runner\` interface. Because \`Worker.Run\` uses a pointer receiver, you must store a pointer in the interface variable.

1. Define \`type Runner interface{ Run() }\` and \`type Worker struct{ Name string }\`.
2. Implement \`func (w *Worker) Run()\` to print \`running:\` followed by \`w.Name\`.
3. In \`main\`, assign \`&Worker{Name: "w1"}\` to \`var r Runner\` and call \`r.Run()\`.

\`\`\`
Expected output:
running: w1
\`\`\``,
    hints: [
      "Because `Run()` has a pointer receiver `*Worker`, only `*Worker` (not `Worker`) satisfies `Runner`.",
      "Declare `var r Runner = &Worker{Name: \"w1\"}` to store a pointer in the interface.",
      "Call `r.Run()` so `Worker.Run` prints `running: w1`.",
    ],
    keyTakeaway:
      "A value `T` only has value-receiver methods, while a pointer `*T` has both value and pointer-receiver methods. When an interface requires a pointer-receiver method, pass `&value`.",
    starterCode: `package main

import "fmt"

type Runner interface{ Run() }
type Worker struct{ Name string }

func (w *Worker) Run() {
	fmt.Println("running:", w.Name)
}

func main() {
	var r Runner = &Worker{Name: "w1"}
	r.Run()
}
`,
    solutionCode: `package main

import "fmt"

type Runner interface{ Run() }
type Worker struct{ Name string }

func (w *Worker) Run() {
	fmt.Println("running:", w.Name)
}

func main() {
	var r Runner = &Worker{Name: "w1"}
	r.Run()
}
`,
    tests: [{ id: "t1", description: "Prints running: w1", type: "stdout_exact", expected: "running: w1" }],
  },
  {
    id: "08-14",
    moduleId: "08-structs-and-methods",
    title: "Constructor Patterns",
    slug: "constructor-patterns",
    explanationMarkdown: `# Constructor Patterns

Go has no \`constructor\` keyword and no \`class\` block to put one in. When a struct's zero value is unsafe or meaningless, like a network client with a \`0\` timeout or a cache with a \`nil\` map, you need a way to enforce defaults before anyone uses it. Go solves this with a plain package-level function named \`New<Type>\`.

\`\`\`go
type Client struct {
	Timeout int
}

func NewClient(timeout int) *Client {
	if timeout <= 0 {
		timeout = 30
	}
	return &Client{Timeout: timeout}
}
\`\`\`

## Why zero values are not always enough

Go encourages you to design structs whose zero value is ready to use. A \`bytes.Buffer\` or \`sync.Mutex\` works without any setup.

Many real types cannot work that way. A struct that holds a \`map\` panics if you write to it before calling \`make\`. A database pool needs a connection string. A client needs a sensible default timeout so callers do not accidentally wait forever.

A constructor function gives you one place to initialize fields, apply defaults, and check invariants before handing the value back.

## Naming constructors the Go way

Go uses a few predictable naming patterns depending on how many types live in the package:

| Pattern | When to use it | Example |
| :--- | :--- | :--- |
| \`NewType(...)\` | Package exports multiple types | \`NewClient(30)\`, \`NewServer(":8080")\` |
| \`New(...)\` | Package has one main type | \`http.NewRequest(...)\`, \`errors.New(...)\` |
| \`NewType(...) (*Type, error)\` | Construction can fail | \`NewConfig(path)\` |

Most constructors return a pointer \`*Type\`. That avoids copying the struct on return and signals that callers will share or mutate the instance through pointer-receiver methods.

> **Gotcha:** Constructors are a convention, not a compiler lock. Someone in the same package (or outside it, if the struct is exported) can still write \`Client{}\` directly. If you must prevent that, make the struct unexported or hide its fields behind methods.

## When a constructor should return an error

Do not panic inside a constructor when a caller passes bad input. Return \`(*Type, error)\` instead so the caller can handle the failure cleanly.

\`\`\`go
func NewPort(n int) (int, error) {
	if n < 1 || n > 65535 {
		return 0, fmt.Errorf("invalid port: %d", n)
	}
	return n, nil
}
\`\`\`

If bad input has a safe fallback, like a missing timeout defaulting to \`30\`, clamp it in the constructor and skip the \`error\` return.

> **Rule of thumb:** If the zero value of a struct works fine on its own, skip the constructor. Add \`NewX\` only when callers need validation, defaults, or initialized maps and channels.`,
    exercise: `You are writing an HTTP client wrapper for a backend service. If a caller passes \`0\` or a negative timeout, the client should fall back to a safe 30-second default instead of waiting forever.

1. Define a \`Client\` struct with a \`Timeout int\` field.
2. Write \`NewClient(timeout int) *Client\` so that any \`timeout <= 0\` is replaced with \`30\`.
3. Return \`&Client{Timeout: timeout}\` from \`NewClient\`.
4. In \`main\`, call \`NewClient(0)\` and print \`timeout=30\`.

\`\`\`
Expected output:
timeout=30
\`\`\``,
    hints: [
      "A Go constructor is a regular function named `NewClient` that returns `*Client`.",
      "Inside `NewClient`, check `if timeout <= 0 { timeout = 30 }` before returning `&Client{Timeout: timeout}`.",
      "Call `c := NewClient(0)` and print with `fmt.Printf(\"timeout=%d\\\\n\", c.Timeout)`.",
    ],
    keyTakeaway:
      "Go uses `NewType(...)` functions instead of special constructor syntax. Only write one when a struct's zero value is not ready to use on its own.",
    starterCode: `package main

import "fmt"

type Client struct{ Timeout int }

func NewClient(timeout int) *Client {
	if timeout <= 0 {
		timeout = 30
	}
	return &Client{Timeout: timeout}
}

func main() {
	c := NewClient(0)
	fmt.Printf("timeout=%d\\n", c.Timeout)
}
`,
    solutionCode: `package main

import "fmt"

type Client struct{ Timeout int }

func NewClient(timeout int) *Client {
	if timeout <= 0 {
		timeout = 30
	}
	return &Client{Timeout: timeout}
}

func main() {
	c := NewClient(0)
	fmt.Printf("timeout=%d\\n", c.Timeout)
}
`,
    tests: [{ id: "t1", description: "Prints timeout=30", type: "stdout_exact", expected: "timeout=30" }],
  },
];
