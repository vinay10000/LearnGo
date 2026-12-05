import type { Lesson } from "@/types/curriculum";

export const MODULE_08_LESSONS: Lesson[] = [
  {
    id: "08-01",
    moduleId: "08-structs-and-methods",
    title: "Struct declaration",
    slug: "struct-declaration",
    explanationMarkdown: `# Struct declaration

A \`struct\` groups related fields under one name. A field is one named piece of data with a type, such as \`Host string\`. The fields sit next to each other in memory.

You declare a struct like this:

\`\`\`go
type Server struct {
    Host string
    Port int
}
\`\`\`

Go structs do not use inheritance. Inheritance means one type gets fields from another type. A struct lists all of its fields itself.`,
    exercise: `Write this code:

1. Declare a \`Server\` struct with \`Host string\` and \`Port int\`.
2. Create a \`Server\` value with \`Host\` set to \`"localhost"\` and \`Port\` set to \`8080\`.
3. Print \`localhost:8080\`.`,
    hints: ["Use a struct declaration: `type Server struct { Host string; Port int }`.", "Create the value with `s := Server{Host: \"localhost\", Port: 8080}`.", "Print it with `fmt.Printf(\"%s:%d\\\\n\", s.Host, s.Port)`."],
    keyTakeaway: "A struct groups typed fields under one name, and the fields sit next to each other in memory.",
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

Struct initialization means making a struct value and setting its fields. Use **named fields** when you do this. A named field is a field name with a colon, like \`User{Name: "Ada"}\`.

Do not use positional values instead. Positional values list values in order, with no field names. Named fields are safer:

- A field you leave out gets its zero value. The zero value is the default value for its type. For \`bool\` it is \`false\`.
- If you add a new field to the struct later, existing code with named fields still works. Code with positional values can break.` ,
    exercise: `Write this code:

1. Define \`type Config struct\` with \`Port int\` and \`Debug bool\`.
2. Create \`Config{Port: 9090}\`. Leave out \`Debug\`. It gets the zero value \`false\`.
3. Print \`port=9090 debug=false\`.`,
    hints: ["Use this struct: `type Config struct { Port int; Debug bool }`.", "Use a keyed literal with named fields: `Config{Port: 9090}`.", "Print both fields with `fmt.Printf(\"port=%d debug=%v\\\\n\", cfg.Port, cfg.Debug)`."], 
    keyTakeaway: "Use named fields when you make a struct value. A field you leave out gets its zero value.",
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

You read and change a struct field with dot notation. Dot notation is the field name after a dot, like \`u.Email\`.

A field name that starts with an uppercase letter is exported. Exported means code in other packages can use it. Code in other packages includes \`encoding/json\`.

A field name that starts with a lowercase letter is package-private. Package-private means only code in the same package can use it.`,
    exercise: `Write this code:

1. Define a \`Product\` struct with \`Name\` and \`PriceCents\`.
2. Create a \`Product\` with \`Name\` set to \`"Widget"\` and \`PriceCents\` set to \`1000\`.
3. Change \`PriceCents\` to \`1250\`.
4. Print \`Widget: 1250\`.`,
    hints: ["Create the value with `p := Product{Name: \"Widget\", PriceCents: 1000}`.", "Change the field with `p.PriceCents = 1250`.", "Print it with `fmt.Printf(\"%s: %d\\\\n\", p.Name, p.PriceCents)`."], 
    keyTakeaway: "Only exported fields, which start with an uppercase letter, are visible to other packages such as `encoding/json`.",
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

An **anonymous struct** is a struct you declare inline, in place, with no \`type\` name.

Use an anonymous struct when you need a struct only once. Common uses are table-driven tests and one-off JSON response values. A table-driven test is a test that runs the same checks on a list of cases. A one-off value is a value you use once and do not reuse.`,
    exercise: `Write this code:

1. Create an anonymous struct variable \`resp\`.
2. Give it a \`Status int\` field with value \`200\`.
3. Give it an \`OK bool\` field with value \`true\`.
4. Print \`200 true\`.`,
    hints: ["Use this line: `resp := struct { Status int; OK bool }{Status: 200, OK: true}`.", "Print the two fields with `fmt.Println(resp.Status, resp.OK)`.", "Do not write a separate `type` declaration. Write the struct type inline in the same line: `resp := struct { Status int; OK bool }{Status: 200, OK: true}`."], 
    keyTakeaway: "An anonymous struct is declared inline with no type name, which is useful for one-off test tables and JSON values.",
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

## What a nested struct is

A nested struct is a struct inside another struct. The inner struct is a named field of the outer struct.

Use a nested struct when data has levels. For example, an \`Order\` can have a \`Shipping\` field, and \`Shipping\` can have a \`City\` field. You read the city with \`Order.Shipping.City\`.`,
    exercise: `Write this code:

1. Define \`type Address struct\` with \`City string\`.
2. Define \`type Customer struct\` with \`Name string\` and an \`Addr Address\` field.
3. Create a \`Customer\` with \`Name\` set to \`"Ada"\` and \`Addr.City\` set to \`"London"\`.
4. Print \`Ada lives in London\`.`,
    hints: ["Use `type Address struct { City string }`.", "Add the field `Addr Address` inside `Customer`.", "Read the city with `c.Addr.City` and print it with `fmt.Printf(\"%s lives in %s\\\\n\", c.Name, c.Addr.City)`."], 
    keyTakeaway: "A nested struct is a named field that holds another struct, so you read fields with a path such as `c.Addr.City`.",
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

## What embedding is

Embedding means you put a struct type inside another struct with no field name.

The outer struct then gets direct access to the inner struct's fields and methods. This is called promotion. For example, \`u.ID\` works as a short form of \`u.Timestamps.ID\`.

## How to use embedding

Write the type name alone as a field. Do not give it a field name.`,
    exercise: `Write this code:

1. Define \`type Meta struct\` with \`ID int\`.
2. Define \`type Task struct\` with \`Meta\` embedded in it and a \`Title string\` field.
3. Create a \`Task\` with \`ID\` set to \`42\` and \`Title\` set to \`"Ship"\`.
4. Print \`t.ID\` directly, not \`t.Meta.ID\`.`,
    hints: ["Write `Meta` alone, with no field name, inside `Task`.", "Create the value with `Task{Meta: Meta{ID: 42}, Title: \"Ship\"}`.", "Print `t.ID` directly with `fmt.Printf(\"#%d: %s\\\\n\", t.ID, t.Title)`."], 
    keyTakeaway: "Embedding a struct with no field name promotes its fields and methods to the outer struct.",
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

A struct tag is a short text label you put on a struct field. It gives extra information about the field.

Go field names use \`MixedCaps\`. MixedCaps means each word starts with an uppercase letter, like \`UserName\` or \`CreatedAt\`.

JSON APIs and SQL tables often use \`snake_case\`. Snake case means lowercase words joined by underscores, like \`user_name\` or \`created_at\`.

A struct tag maps one name to the other. Packages such as \`encoding/json\` read the tag and use the mapped name.

\`\`\`go
type User struct {
	Name string \`json:"user_name"\`
}
\`\`\`

## How to write a struct tag

Put the tag right after the field type. Wrap it in backticks. A raw string literal is a string in backticks, written like \`...\`.

Go itself ignores the text inside a tag. Libraries read it when the program runs. They use the \`reflect\` package to read it. The \`reflect\` package lets code inspect types and struct fields while the program runs.

Common \`json\` tag options are these:

| Tag | Meaning when marshaling / unmarshaling |
| :--- | :--- |
| \`json:"user_name"\` | Use \`user_name\` as the JSON key |
| \`json:"user_name,omitempty"\` | Omit the field if it has its zero value |
| \`json:"-"\` | Always skip this field in JSON |
| \`json:"id" db:"user_id"\` | Multiple tags separated by a space |

> **Why it matters:** A typo in a struct tag does not cause a compile error. Example: \`json: "name"\` has a space after the colon. The \`encoding/json\` package ignores the bad tag and uses the Go field name instead. Run \`go vet\` or a test to find bad tags. \`go vet\` is a tool that checks Go code for common mistakes.

## Struct tags only work on exported fields

A lowercase field is not visible to \`encoding/json\`. This is true even if the field has a tag such as \`json:"secret"\`. For example, \`encoding/json\` cannot see \`secret string\`.

The \`reflect\` package cannot read an unexported field from outside your package. So \`json.Marshal\` skips lowercase fields.

> **Gotcha:** Do not put a space after the comma inside a tag. Write \`json:"id,omitempty"\`. Do not write \`json:"id, omitempty"\`. The extra space changes the option name. Then \`omitempty\` does not work.

Keep Go field names in \`MixedCaps\`. Use struct tags for the exact JSON, YAML, or database column names.`,
    exercise: `Write this code. The JSON output must use the key \`user_name\`. The Go field must stay named \`Name\`.

1. Define \`type User struct\` with \`Name string\` and the struct tag \`json:"user_name"\`.
2. In \`main\`, marshal \`User{Name: "Gopher"}\` with \`json.Marshal\`.
3. Convert the resulting \`[]byte\` to a \`string\` and print it.

\`\`\`
Expected output:
{"user_name":"Gopher"}
\`\`\``,
    hints: [
      "Put a tag in backticks after the field type in `User`.",
      "Write the field as `Name string `json:\"user_name\"``.",
      "Use `b, _ := json.Marshal(User{Name: \"Gopher\"})` and print `string(b)`.",
    ],
    keyTakeaway:
      "A struct tag is text in backticks on a field. Libraries such as `encoding/json` read it to map a Go field name to a JSON, YAML, or database name.",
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

Sometimes you need to check if two structs hold the same data. This comes up in unit tests. A unit test checks one small piece of code. It also comes up when you remove duplicate values. Deduplication means removing copies of the same value.

You do not need to compare each field by hand. Go lets you compare two structs with \`==\` and \`!=\`. \`==\` means equal. \`!=\` means not equal. You can do this only if every field inside the structs is comparable. A comparable type is a type whose values you can compare with \`==\`.

\`\`\`go
type Point struct{ X, Y int }

p1 := Point{1, 2}
p2 := Point{1, 2}
fmt.Println(p1 == p2) // true
\`\`\`

## When to use ==

You can use \`==\` on two structs only if both conditions are true:

- The structs have the **same type**.
- **All fields are comparable.**

| Field type | Comparable? | Can the struct use \`==\`? |
| :--- | :--- | :--- |
| \`int\`, \`float64\`, \`string\`, \`bool\` | Yes | Yes |
| Pointers \`*T\`, channels, interfaces | Yes | Yes |
| Arrays of comparable types \`[3]int\` | Yes | Yes |
| \`slice\`, \`map\`, \`func\` | No | No (compile error) |

If one field is a slice, map, or function, \`a == b\` does not compile. Go reports this error:

\`invalid operation: a == b (struct containing []string cannot be compared)\`

## What to do when == does not work

If a struct holds a slice or a map, you have two choices:

- **Write an \`Equal\` method.** An \`Equal\` method compares the fields one by one. It is fast. It is type-safe, which means it works only with the right type. It is easy to read.
- **Use \`reflect.DeepEqual(a, b)\` in tests.** This is easy to write. It is slower. It treats a \`nil\` slice as not equal to an empty \`[]string{}\`. \`nil\` means no value.

> **Why it matters:** You can also use a comparable struct as a **map key**. A map key is the value you use to look up data in a map. For example, \`map[Point]string\` works with no extra code. This is useful for 2D grids, caches, and combined lookup keys such as \`struct{ Tenant, UserID string }\`. A cache stores data so you can get it fast later.

> **Gotcha:** \`==\` ignores blank fields named \`_\`. You cannot compare two different struct types with \`==\`. This is true even if the fields are identical. Convert one value to the other type first.

Use \`==\` when all fields are comparable. Write an \`Equal\` method when a field is a slice or a map.`,
    exercise: `Write this code:

1. Define \`type Point struct{ X, Y int }\`.
2. Create \`p1 := Point{1, 2}\` and \`p2 := Point{1, 2}\`.
3. Compare them with \`==\` and print \`equal: true\`.

\`\`\`
Expected output:
equal: true
\`\`\``,
    hints: [
      "Use `==`. A struct with only `int` fields can use `==`.",
      "Use `p1 == p2`. This gives a `bool` value, which is `true` or `false`.",
      "Print the result with `fmt.Println(\"equal:\", p1 == p2)`.",
    ],
    keyTakeaway:
      "You can compare two structs of the same type with `==` and use them as map keys only if every field is comparable.",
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

In Go, a struct is a **value**. A value is data stored in the variable itself.

When you write \`b := a\`, Go copies the struct into \`b\`. When you pass \`a\` to a function, Go copies the struct into the function. The copy is separate. Changing \`b\` does not change \`a\`. This is different from some other languages. In those languages, \`b = a\` can make \`b\` point to the same object as \`a\`, so a change to \`b\` also changes \`a\`.

\`\`\`go
type Box struct{ Val int }

a := Box{Val: 10}
b := a     // copies a into b
b.Val = 20 // only changes b

fmt.Printf("a=%d b=%d\\n", a.Val, b.Val) // a=10 b=20
\`\`\`

## What gets copied

Go makes a **shallow copy**. A shallow copy copies the struct's fields as they are. It does not make deep copies of data that fields point to. Each field is copied into the new struct:

| Field type | What \`b := a\` copies | Independent after copy? |
| :--- | :--- | :--- |
| \`int\`, \`float64\`, \`bool\` | The value itself | Yes |
| \`string\` | The string header (pointer + length) | Yes (strings are immutable) |
| Fixed array \`[3]int\` | All elements of the array | Yes |
| \`slice\`, \`map\`, \`*T\` | The header or pointer address | No (shares backing data) |

For a plain field such as \`Val int\`, changing \`b.Val\` never changes \`a.Val\`.

## Common mistake: slices and maps after a copy

If a struct holds a slice, map, or pointer, the copy shares the same data. A copy copies the reference inside the field. It does not copy the data the reference points to.

\`\`\`go
type Team struct {
	Members []string
}

t1 := Team{Members: []string{"Ada", "Bob"}}
t2 := t1
t2.Members[0] = "Zoe" // also changes t1.Members[0]!
\`\`\`

> **Gotcha:** \`t2 := t1\` does not copy the slices or maps inside the struct. If you need a fully separate copy, write a \`Clone()\` method. A \`Clone()\` method makes new slices with \`make\` and \`copy\`. It can also copy map entries in a loop.

## When to copy and when to pass a pointer

Copying a small struct is cheap. It is safe because code that gets the copy cannot change your original data.

Pass a pointer \`*T\` instead when the struct is large. Also pass a pointer when the struct holds a field that must not be copied, such as \`sync.Mutex\`. A \`sync.Mutex\` controls which code can use shared data at one time.

Struct assignment is a shallow copy. Plain values become separate. Slices, maps, and pointers still share the same data.`,
    exercise: `Write this code. Show that copying a \`Box\` struct makes a separate copy for a plain field.

1. Define \`type Box struct{ Val int }\`.
2. Create \`a := Box{Val: 10}\` and copy it with \`b := a\`.
3. Set \`b.Val = 20\`.
4. Print both values in the format \`a=10 b=20\`.

\`\`\`
Expected output:
a=10 b=20
\`\`\``,
    hints: [
      "Use `b := a`. This copies the struct value into a new variable `b`.",
      "Set `b.Val = 20`. Do not change `a.Val`.",
      "Print both fields with `fmt.Printf(\"a=%d b=%d\\\\n\", a.Val, b.Val)`.",
    ],
    keyTakeaway:
      "Struct assignment makes a shallow copy. Plain fields become separate. Slice, map, and pointer fields still point to the same data.",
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

A method is a function that is attached to a type. You call it on a value of that type, like \`r.Area()\`.

Go attaches a function to a type with a **receiver**. A receiver is a parameter in brackets between \`func\` and the method name. It is the value the method works on.

\`\`\`go
type Rect struct{ W, H int }

func (r Rect) Area() int {
	return r.W * r.H
}

r := Rect{W: 4, H: 5}
fmt.Println(r.Area()) // 20
\`\`\`

## What a method is

A method is a function with a receiver. \`r.Area()\` is the same as a function that takes \`r\` as its first argument. Go moves that parameter in front of the method name and puts it in parentheses:

| Style | Declaration | Call site |
| :--- | :--- | :--- |
| Function | \`func Area(r Rect) int\` | \`Area(r)\` |
| Method | \`func (r Rect) Area() int\` | \`r.Area()\` |

The receiver is a normal parameter. Go does not use \`this\` or \`self\`. Use a short name with one or two letters. Use a letter from the type name. For example, use \`r\` for \`Rect\` and \`c\` for \`Client\`.

## Which types can have methods

You do not need a struct to write a method. You can put methods on any named type defined in the current package. This includes custom \`int\`, \`string\`, and slice types:

\`\`\`go
type Celsius float64

func (c Celsius) ToFahrenheit() float64 {
	return float64(c)*9/5 + 32
}
\`\`\`

> **Gotcha:** You can declare methods only on types defined in the same package. You cannot attach a method to \`int\`, \`string\`, or \`http.Request\` if that type is from another package. To add custom behavior to an external type, define a new type such as \`type MyInt int\`. Or embed the external type in a struct.

## Methods and interfaces

An interface is a list of methods a type must have. A type satisfies an interface when it has all the methods in that list.

Once \`Rect\` has an \`Area() int\` method, \`Rect\` satisfies any interface that asks for \`Area() int\`. Go needs no \`implements\` keyword.

Keep method names short and clear. Use a method when an operation belongs to one main type.`,
    exercise: `Write this code:

1. Define \`type Rect struct{ W, H int }\`.
2. Add a method \`Area() int\` on \`Rect\`. Return \`r.W * r.H\`.
3. In \`main\`, create \`r := Rect{W: 4, H: 5}\` and print \`Area: 20\`.

\`\`\`
Expected output:
Area: 20
\`\`\``,
    hints: [
      "Put the receiver `(r Rect)` between `func` and `Area()`.",
      "Return `r.W * r.H` from `Area()`.",
      "Use `r := Rect{W: 4, H: 5}` and print with `fmt.Println(\"Area:\", r.Area())`.",
    ],
    keyTakeaway:
      "A Go method is a function with a receiver between `func` and the method name. You can add methods to any named type defined in the same package.",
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

A value receiver is a receiver with no \`*\`. Example: \`(v Vec)\`.

The method gets its own copy of the struct. A change inside the method does not change the caller's struct. Use a value receiver when a method must not alter the original value. This fits types such as \`time.Time\` or a 2D coordinate.

\`\`\`go
type Vec struct{ X, Y int }

func (v Vec) ScaleCopy(f int) Vec {
	return Vec{X: v.X * f, Y: v.Y * f}
}
\`\`\`

## How a value receiver works

Inside \`func (v Vec) ScaleCopy(f int) Vec\`, \`v\` is a new copy of the caller's struct. If the method writes \`v.X = 999\`, the caller's \`Vec\` still keeps its old \`X\` value.

Use value receivers for small types that do not change. Such types are \`time.Time\`, points, colors, and money amounts. Their methods return a new value. They do not change the original in place.

## Both values and pointers can call value-receiver methods

You can call a value-receiver method on either a value \`v\` or a pointer \`p\`. Go dereferences \`p\` automatically when needed:

| Receiver | Called on \`v\` (value) | Called on \`&v\` (pointer) | Mutates caller? |
| :--- | :--- | :--- | :--- |
| \`(v Vec)\` | Works directly | Go dereferences \`(*p).ScaleCopy(3)\` | No |
| \`(v *Vec)\` | Go takes address \`(&v).Scale(3)\` | Works directly | Yes |

> **Gotcha:** If a struct has a slice or map field, a value receiver still shares data. The copy gets the struct header, not the array under the slice or the hash table under the map. If the method changes \`v.Items[0]\`, it changes the caller's slice too.

## When to use a value receiver

Every call to a value-receiver method copies the whole struct. For two or three \`int\` fields, copying is fast. For a struct with twenty fields or a large fixed array, copying on every call wastes memory bandwidth. Memory bandwidth is how fast data moves in and out of memory.

> **Rule of thumb:** Use a value receiver when the struct is small and does not change. Do not use one if the struct has a synchronization field such as \`sync.Mutex\`. Return a new struct. Do not change the original.`,
    exercise: `Write this code. The method must return a new vector. It must not change the original vector.

1. Define \`type Vec struct{ X, Y int }\`.
2. Add a value-receiver method \`ScaleCopy(f int) Vec\`. Return \`Vec{X: v.X * f, Y: v.Y * f}\`.
3. In \`main\`, create \`v := Vec{1, 2}\`. Compute \`s := v.ScaleCopy(3)\`.
4. Print both values. Show that \`v\` is unchanged.

\`\`\`
Expected output:
orig=(1,2) scaled=(3,6)
\`\`\``,
    hints: [
      "Write the receiver with no `*`: `func (v Vec) ScaleCopy(f int) Vec`.",
      "Return a new value: `Vec{X: v.X * f, Y: v.Y * f}`. Do not change `v`.",
      "Use `s := v.ScaleCopy(3)` and print with `fmt.Printf(\"orig=(%d,%d) scaled=(%d,%d)\\\\n\", v.X, v.Y, s.X, s.Y)`.",
    ],
    keyTakeaway:
      "A value receiver `(t T)` works on a copy, so it does not change the caller's value. You can call it on a value or on a pointer.",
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

A pointer receiver is a receiver with a \`*\` before the type, such as \`(v *Vec)\`. A pointer is a value that holds the address of another value.

Use a pointer receiver when a method must change the original struct. Examples are adding to a counter, resetting a buffer, and scaling a vector in place. In place means you change the same value. A value receiver would change only a copy, so the caller's struct would stay the same.

\`\`\`go
type Vec struct{ X, Y int }

func (v *Vec) Scale(f int) {
	v.X *= f
	v.Y *= f
}
\`\`\`

## When to use a pointer receiver

Use \`(t *T)\` when one of these is true:

| Reason | What happens without \`*\` | With \`(t *T)\` |
| :--- | :--- | :--- |
| Mutating state | Changes only affect a local copy | Changes stick on the caller's struct |
| Large structs | Every method call copies all fields | Only an 8-byte pointer is passed |
| Consistency | Some methods take \`T\`, others \`*T\` | Every method shares the same receiver type |

You do not need to write \`(&v).Scale(4)\` at the call site. An addressable variable is a variable whose address Go can take. If \`v\` is addressable, Go takes its address for you when you write \`v.Scale(4)\`.

## Pointer receivers can be called on nil

A pointer can be \`nil\`. \`nil\` means no value. You can call a pointer-receiver method on a \`nil\` pointer. The call itself does not panic. It panics only if the method reads or writes a field on \`nil\`.

\`\`\`go
func (v *Vec) IsZero() bool {
	if v == nil {
		return true
	}
	return v.X == 0 && v.Y == 0
}
\`\`\`

> **Gotcha:** If the method does not check \`v == nil\`, then \`v.X\` on a \`nil\` receiver causes a panic. This is called a nil pointer dereference. Dereference means follow a pointer to its value. Add a \`nil\` check when \`nil\` is a valid input, such as in linked lists or optional tree nodes.

## Use one receiver type for a type

If one method needs a pointer receiver, give all other methods on that struct pointer receivers too. Do this even for methods that only read data. Do not mix \`(v Vec)\` and \`(v *Vec)\`. Mixed receivers cause problems when callers pass the struct to an interface.

> **Rule of thumb:** Use pointer receivers \`(t *T)\` by default for a struct that holds mutable state, a synchronization tool such as \`sync.Mutex\`, or more than a few fields. Mutable means the data can be changed.`,
    exercise: `Write this code. The method must scale the vector in place. It must not make a new vector.

1. Define \`type Vec struct{ X, Y int }\`.
2. Add a pointer-receiver method \`Scale(f int)\` on \`*Vec\`. Multiply both \`v.X\` and \`v.Y\` by \`f\`.
3. In \`main\`, create \`v := Vec{2, 3}\`, call \`v.Scale(4)\`, and print \`(8,12)\`.

\`\`\`
Expected output:
(8,12)
\`\`\``,
    hints: [
      "Put `*` before the type name: `func (v *Vec) Scale(f int)`.",
      "Change both fields in place with `v.X *= f` and `v.Y *= f`.",
      "Use `v := Vec{2, 3}`, call `v.Scale(4)`, and print with `fmt.Printf(\"(%d,%d)\\\\n\", v.X, v.Y)`.",
    ],
    keyTakeaway:
      "Use a pointer receiver `(t *T)` when a method changes the receiver or the struct is large. Use the same receiver type for all methods on a struct.",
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

A method set is the set of methods a type can use. Go gives a value type and a pointer type different method sets.

A value \`T\` has only the methods with value receivers, written \`(t T)\`. A pointer \`*T\` has both value-receiver methods and pointer-receiver methods, written \`(t *T)\`.

This matters for interfaces. An interface is a list of methods a type must have. Example: you write \`(w *Worker) Run()\`. Go does not accept a plain \`Worker{Name: "w1"}\` value where an interface is expected. You must pass \`&Worker{Name: "w1"}\` instead. This is true even though \`w.Run()\` works on a variable.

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

## Why direct calls work but interfaces do not

An addressable variable is a variable whose address Go can take. If you have \`w := Worker{Name: "w1"}\` and call \`w.Run()\`, Go changes the call to \`(&w).Run()\`. This works only for direct method calls on addressable values.

The value inside an interface is not addressable. If you assign \`Worker{}\` to an interface, Go cannot take its address. Even if Go could, a change to the copy inside the interface would not change your original struct.

> **Why it matters:** If a type meets an interface only with pointer receivers, callers must pass \`&MyType{}\`. They must not pass \`MyType{}\`. The value form does not compile.

## Why a pointer has more methods

Go can dereference a pointer \`*T\` to get a \`T\`. Dereference means follow the pointer to its value. So \`*T\` has all value-receiver methods and all pointer-receiver methods.

A value \`T\` does not always have a stable address in memory. So \`T\` has only value-receiver methods.

> **Gotcha:** Do not mix value and pointer receivers on the same type without a strong reason. If one method needs \`*T\` to change state, use \`*T\` on the other methods too. Then callers always know to pass \`&T\`, not \`T\`.

If you see this error, \`T does not implement Interface (method X has pointer receiver)\`, pass \`&value\` instead of \`value\`.`,
    exercise: `Write this code. \`Worker.Run\` uses a pointer receiver, so store a pointer in the interface variable.

1. Define \`type Runner interface{ Run() }\` and \`type Worker struct{ Name string }\`.
2. Write \`func (w *Worker) Run()\`. Print \`running:\` followed by \`w.Name\`.
3. In \`main\`, assign \`&Worker{Name: "w1"}\` to \`var r Runner\` and call \`r.Run()\`.

\`\`\`
Expected output:
running: w1
\`\`\``,
    hints: [
      "Use a pointer receiver: `func (w *Worker) Run()`. Only `*Worker` meets `Runner`, not `Worker`.",
      "Store a pointer in the interface with `var r Runner = &Worker{Name: \"w1\"}`.",
      "Call `r.Run()`. It prints `running: w1`.",
    ],
    keyTakeaway:
      "A value `T` has only value-receiver methods. A pointer `*T` has both. If an interface needs a pointer-receiver method, pass `&value`.",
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

A constructor is a function that creates a value and sets up its fields. Go has no \`constructor\` keyword. Go functions named \`New<Type>\` do this job.

Use a constructor function when the zero value is not ready to use. The zero value is the default value a field gets. For example, a client with a \`0\` timeout is not ready to use. A cache with a \`nil\` map is not ready to use. \`nil\` means no value. A constructor sets defaults and checks values before you use the struct.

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

## When the zero value is not enough

Design structs so the zero value is ready to use, if you can. For example, \`bytes.Buffer\` and \`sync.Mutex\` work with no setup.

Some types cannot work that way:

- A struct with a \`map\` field panics if you write to the map before you call \`make\`. \`make\` creates a map or slice with space to hold values.
- A database pool needs a connection string.
- A client needs a sensible default timeout. Without one, callers can wait forever.

A constructor function is one place to set fields, apply defaults, and check invariants. An invariant is a rule that must always be true for the value.

## How to name a constructor

Use a name from this table. Pick the name by how many types the package exports:

| Pattern | When to use it | Example |
| :--- | :--- | :--- |
| \`NewType(...)\` | Package exports multiple types | \`NewClient(30)\`, \`NewServer(":8080")\` |
| \`New(...)\` | Package has one main type | \`http.NewRequest(...)\`, \`errors.New(...)\` |
| \`NewType(...) (*Type, error)\` | Construction can fail | \`NewConfig(path)\` |

Most constructors return a pointer \`*Type\`. This avoids copying the struct when the function returns it. It also shows that callers will share the value or change it with pointer-receiver methods.

> **Gotcha:** A constructor is a convention, not a lock the compiler enforces. Code in the same package can still write \`Client{}\` directly. Code in other packages can do this too if the struct is exported. To prevent direct use, make the struct unexported, which means its name starts with a lowercase letter. Or hide its fields and allow access only through methods.

## When to return an error from a constructor

Do not panic when a caller passes bad input. Panic means the program stops at once. Return \`(*Type, error)\` instead. Then the caller can handle the failure.

\`\`\`go
func NewPort(n int) (int, error) {
	if n < 1 || n > 65535 {
		return 0, fmt.Errorf("invalid port: %d", n)
	}
	return n, nil
}
\`\`\`

If bad input has a safe fallback, use the fallback. For example, a missing timeout can become \`30\`. Set it to \`30\` in the constructor. Do not return an \`error\` in this case.

> **Rule of thumb:** If the zero value works on its own, do not write a constructor. Write \`NewX\` only when callers need checks, defaults, or maps and channels that are already created.`,
    exercise: `Write this code. If the caller passes \`0\` or a negative timeout, use \`30\` as the timeout.

1. Define a \`Client\` struct with a \`Timeout int\` field.
2. Write \`NewClient(timeout int) *Client\`. Replace any \`timeout <= 0\` with \`30\`.
3. Return \`&Client{Timeout: timeout}\` from \`NewClient\`.
4. In \`main\`, call \`NewClient(0)\` and print \`timeout=30\`.

\`\`\`
Expected output:
timeout=30
\`\`\``,
    hints: [
      "Write a regular function named `NewClient`. Return `*Client` from it.",
      "Inside `NewClient`, write `if timeout <= 0 { timeout = 30 }`. Then return `&Client{Timeout: timeout}`.",
      "Use `c := NewClient(0)` and print with `fmt.Printf(\"timeout=%d\\\\n\", c.Timeout)`.",
    ],
    keyTakeaway:
      "Go uses `NewType(...)` functions instead of special constructor syntax. Write one only when the zero value is not ready to use.",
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
