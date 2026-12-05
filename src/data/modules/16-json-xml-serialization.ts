import type { Lesson } from "@/types/curriculum";

export const MODULE_16_LESSONS: Lesson[] = [
  {
    id: "16-01",
    moduleId: "16-json-xml-serialization",
    title: "JSON Encoding",
    slug: "json-encoding",
    explanationMarkdown: `# JSON Encoding

The \`encoding/json\` package turns a Go value into JSON bytes. JSON is a text format for structured data. Encoding means turning a Go value into JSON. The package makes valid UTF-8 JSON. UTF-8 is a way to store text as bytes.

Do not build JSON by hand with \`fmt.Sprintf\`. One unescaped quote or newline breaks the output. \`json.Marshal\` escapes quotes and newlines for you. Escaping means adding a backslash so a character does not break the JSON.

Use these two functions:

| Function | Output | Best for |
| :--- | :--- | :--- |
| \`json.Marshal(v)\` | Compact \`[]byte\` | APIs, logs, sending data over a network |
| \`json.MarshalIndent(v, "", "  ")\` | \`[]byte\` with line breaks | Config files, CLI output, debugging |

\`\`\`go
payload := map[string]any{"ok": true, "code": 200}
b, err := json.Marshal(payload)
if err != nil {
	log.Fatal(err)
}
fmt.Println(string(b)) // {"code":200,"ok":true}
\`\`\`

## How Go maps types to JSON

\`json.Marshal\` reads your Go value. It converts each type to JSON. A string, number, or bool becomes a JSON value. A slice or array becomes a JSON array. A map with string keys becomes a JSON object. A struct becomes a JSON object.

In the example above, \`"code"\` came first. \`"ok"\` was written first in the code. \`json.Marshal\` sorts map keys in alphabetical order. The output is always the same order. This helps when you hash data or compare test output.

## What json.Marshal cannot encode

Some Go values cannot become JSON. Unexported fields are ignored. An unexported field starts with a lowercase letter. Functions, channels, and complex numbers cannot be encoded. \`json.Marshal\` returns an \`*json.UnsupportedTypeError\` for these types.

\`\`\`go
type item struct {
	Name   string // exported: included
	secret string // unexported: silently skipped
}
\`\`\`

> **Gotcha:** A \`nil\` slice becomes \`null\` in JSON. An empty slice \`[]int{}\` becomes \`[]\`. If callers expect an array every time, start slices with \`make([]T, 0)\` or \`[]T{}\`. Do not leave them \`nil\`.

Always check the returned \`error\` before you convert \`b\` with \`string(b)\`.`,
    exercise: `Write code that encodes a small status map as compact JSON.

1. Create a \`map[string]any\` with \`"ok": true\` and \`"code": 200\`.
2. Encode it with \`json.Marshal\`.
3. Convert the resulting byte slice to a \`string\` and print it.

\`\`\`
Expected output:
{"code":200,"ok":true}
\`\`\``,
    hints: [
      "Use `json.Marshal` from `encoding/json`. It turns a map into JSON bytes and sorts map keys alphabetically.",
      "Call `b, _ := json.Marshal(...)` to get a `[]byte`. Convert it with `string(b)`.",
      "Run `b, _ := json.Marshal(map[string]any{\"ok\": true, \"code\": 200})` and `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "Use `json.Marshal` to turn a Go value into JSON bytes. Map keys come out in alphabetical order, and unexported fields are skipped.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	b, _ := json.Marshal(map[string]any{"ok": true, "code": 200})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	b, _ := json.Marshal(map[string]any{"ok": true, "code": 200})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints JSON object", type: "stdout_exact", expected: '{"code":200,"ok":true}' }],
  },
  {
    id: "16-02",
    moduleId: "16-json-xml-serialization",
    title: "JSON Decoding",
    slug: "json-decoding",
    explanationMarkdown: `# JSON Decoding

The \`encoding/json\` package turns JSON bytes back into Go values. This is decoding. You get JSON bytes from an HTTP body, a message queue, or a config file. You must decode the bytes before your code can read a field. \`json.Unmarshal\` does this in one call.

Use this pattern to decode JSON into a Go variable:

\`\`\`go
raw := []byte(\`{"name":"Go","year":2009}\`)
var m map[string]any
if err := json.Unmarshal(raw, &m); err != nil {
	log.Fatal(err)
}
fmt.Println(m["name"], m["year"]) // Go 2009
\`\`\`

## Why you must pass a pointer

\`json.Unmarshal(data, v)\` takes a \`[]byte\` and a target value. A pointer points to a variable. Go passes arguments by value. Value means a copy. If you pass \`m\` instead of \`&m\`, \`Unmarshal\` gets a copy. It cannot change your variable. It returns an \`InvalidUnmarshalError\`.

| Call | Result |
| :--- | :--- |
| \`json.Unmarshal(data, &m)\` | Decodes the JSON into \`m\` |
| \`json.Unmarshal(data, m)\` | Fails and returns \`InvalidUnmarshalError\` |

> **Gotcha:** When you decode into \`map[string]any\`, every JSON number becomes a \`float64\`. It does not become an \`int\`. Printing \`2009\` works. A type assertion like \`m["year"].(int)\` will panic. Panic means the program stops with an error.

## What happens with missing or extra fields

\`json.Unmarshal\` does not fail on extra or missing fields by default. If the JSON has a field that is not in your struct, Go skips that field. No error is returned. If the JSON does not have a field, the Go field keeps its zero value. The zero value is the default value, like \`0\` or \`""\`.

\`\`\`go
// Extra "debug" field is ignored; missing fields stay zero-valued
_ = json.Unmarshal([]byte(\`{"name":"Go","debug":true}\`), &m)
\`\`\`

Use \`map[string]any\` when you do not know the JSON shape in advance. Use a struct when you know the fields.`,
    exercise: `Decode a JSON object and print two fields from it.

1. Declare a \`var m map[string]any\`.
2. Unmarshal \`{"name":"Go","year":2009}\` into \`&m\`.
3. Print \`m["name"]\` and \`m["year"]\` separated by a space.

\`\`\`
Expected output:
Go 2009
\`\`\``,
    hints: [
      "Use `json.Unmarshal`. Pass a pointer to the variable, so `Unmarshal` can fill that variable.",
      "Convert the JSON string with `[]byte(...)`. Pass `&m` as the second argument.",
      "Write `_ = json.Unmarshal([]byte(\`{\"name\":\"Go\",\"year\":2009}\`), &m)` and `fmt.Println(m[\"name\"], m[\"year\"])`.",
    ],
    keyTakeaway:
      "Pass a pointer (`&target`) to `json.Unmarshal`. Numbers decoded into `map[string]any` become `float64`, not `int`.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	var m map[string]any
	_ = json.Unmarshal([]byte(\`{"name":"Go","year":2009}\`), &m)
	fmt.Println(m["name"], m["year"])
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	var m map[string]any
	_ = json.Unmarshal([]byte(\`{"name":"Go","year":2009}\`), &m)
	fmt.Println(m["name"], m["year"])
}
`,
    tests: [{ id: "t1", description: "Prints Go 2009", type: "stdout_exact", expected: "Go 2009" }],
  },
  {
    id: "16-03",
    moduleId: "16-json-xml-serialization",
    title: "Struct to JSON",
    slug: "struct-to-json",
    explanationMarkdown: `# Struct to JSON

\`json.Marshal\` turns a struct into a JSON object. A struct is a Go type with named fields. A JSON object is a set of key and value pairs. The keys here are the struct field names. Encoding a struct gives you a fixed set of fields. The compiler checks field names when you build the code.

Here is how a Go struct becomes a JSON object with \`json.Marshal\`:

\`\`\`go
type Event struct {
	ID   int
	Type string
}

b, err := json.Marshal(Event{ID: 1, Type: "signup"})
// {"ID":1,"Type":"signup"}
\`\`\`

## Exported names become JSON keys

A struct tag is a short note on a field. It starts with \`json:"..."\`. Without a tag, \`json.Marshal\` uses the exact Go field name as the JSON key. So \`ID\` becomes \`"ID"\`. \`Type\` becomes \`"Type"\`. A field that starts with a lowercase letter is unexported. \`encoding/json\` cannot see unexported fields. The package uses reflection. Reflection means the package reads type information at run time.

| Go field | Exported? | Included in JSON? |
| :--- | :--- | :--- |
| \`ID int\` | Yes | Yes (\`"ID"\`) |
| \`Type string\` | Yes | Yes (\`"Type"\`) |
| \`internal bool\` | No | No (skipped) |

## How to use json.MarshalIndent

\`json.Marshal\` removes all extra spaces. This keeps the output small. Use \`json.MarshalIndent\` when a person will read the output. Use it for a CLI tool, a config file, or debugging a large struct. A CLI tool is a program you run from a terminal.

\`\`\`go
pretty, _ := json.MarshalIndent(Event{ID: 1, Type: "signup"}, "", "  ")
fmt.Println(string(pretty))
\`\`\`

> **Rule of thumb:** Use \`json.Marshal\` for APIs, queues, and storage. Use \`json.MarshalIndent\` only when a human will read the output.

Use a struct when your data has a known shape. Add \`json:"..."\` tags later if you need lowercase keys.`,
    exercise: `Write code that turns an \`Event\` struct into JSON.

1. Define \`type Event struct\` with exported fields \`ID int\` and \`Type string\`.
2. Marshal \`Event{ID: 1, Type: "signup"}\` using \`json.Marshal\`.
3. Print the JSON string.

\`\`\`
Expected output:
{"ID":1,"Type":"signup"}
\`\`\``,
    hints: [
      "Use exported fields. An exported field starts with an uppercase letter. Without tags, JSON keys are the exact Go field names.",
      "Call `json.Marshal` on `Event{ID: 1, Type: \"signup\"}`. Convert the bytes with `string(b)`.",
      "Use `b, _ := json.Marshal(Event{ID: 1, Type: \"signup\"})` and `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "`json.Marshal` turns a struct into JSON by using exported field names as keys. Use `json.MarshalIndent` when a person will read the output.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Event struct {
	ID   int
	Type string
}

func main() {
	b, _ := json.Marshal(Event{ID: 1, Type: "signup"})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Event struct {
	ID   int
	Type string
}

func main() {
	b, _ := json.Marshal(Event{ID: 1, Type: "signup"})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints Event JSON", type: "stdout_exact", expected: '{"ID":1,"Type":"signup"}' }],
  },
  {
    id: "16-04",
    moduleId: "16-json-xml-serialization",
    title: "JSON to Struct",
    slug: "json-to-struct",
    explanationMarkdown: `# JSON to Struct

\`json.Unmarshal\` can decode JSON straight into a struct. A struct is a Go type with named fields. If you decode into \`map[string]any\`, you must write type assertions like \`m["id"].(float64)\`. A type assertion reads a value as a specific type. It panics if the field is missing or has the wrong type. Panic means the program stops with an error. Decoding into a struct checks types as it parses. You then read real fields like \`acc.ID\`.

\`\`\`go
type Account struct {
	ID     int    \`json:"id"\`
	Active bool   \`json:"active"\`
}

var acc Account
err := json.Unmarshal([]byte(\`{"id":7,"active":true}\`), &acc)
\`\`\`

## How Go matches JSON keys to fields

When \`json.Unmarshal\` reads a JSON key, it looks for a matching struct field. It checks in this order:

| Priority | Match rule | Example |
| :--- | :--- | :--- |
| 1 | Exact \`json:"..."\` tag match | \`"id"\` matches \`json:"id"\` |
| 2 | Exact Go field name match | \`"ID"\` matches \`ID\` |
| 3 | Case-insensitive field name match | \`"id"\` matches \`ID\` |

Case-insensitive means upper and lower case letters match. Use explicit \`json:"..."\` tags. Tags are notes on a field. Tags work faster. Tags also stop surprises when a field name has multiple words.

## What happens when types do not match

If the JSON sends \`"id": "seven"\` and your struct field is an \`int\`, \`json.Unmarshal\` returns a \`*json.UnmarshalTypeError\`. Your handler can return \`400 Bad Request\` at once. Bad Request is HTTP status 400. The program does not crash later on a bad type assertion.

> **Why it matters:** Decoding into a struct checks bad input early. Unlike \`map[string]any\`, it keeps integer fields as \`int\` or \`int64\`. It does not turn them into \`float64\`.

Decode JSON from outside your program into a typed struct. A typed struct is a struct with named fields and types. Do this when you know the expected fields.`,
    exercise: `Decode a JSON account object into a struct and print two fields.

1. Define \`Account\` with \`ID int\` tagged \`json:"id"\` and \`Active bool\` tagged \`json:"active"\`.
2. Unmarshal \`{"id":7,"active":true}\` into \`&acc\`.
3. Print \`acc.ID\` and \`acc.Active\`.

\`\`\`
Expected output:
7 true
\`\`\``,
    hints: [
      "Use `json.Unmarshal` into a struct. Then `id` becomes an `int` and `active` becomes a `bool`.",
      "Declare `var acc Account`. Pass `&acc` to `json.Unmarshal`.",
      "Run `_ = json.Unmarshal([]byte(\`{\"id\":7,\"active\":true}\`), &acc)` and `fmt.Println(acc.ID, acc.Active)`.",
    ],
    keyTakeaway:
      "Decode JSON into a struct with `json` tags. Go checks the field types as it parses, so numbers stay `int`, not `float64`.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Account struct {
	ID     int  \`json:"id"\`
	Active bool \`json:"active"\`
}

func main() {
	var acc Account
	_ = json.Unmarshal([]byte(\`{"id":7,"active":true}\`), &acc)
	fmt.Println(acc.ID, acc.Active)
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Account struct {
	ID     int  \`json:"id"\`
	Active bool \`json:"active"\`
}

func main() {
	var acc Account
	_ = json.Unmarshal([]byte(\`{"id":7,"active":true}\`), &acc)
	fmt.Println(acc.ID, acc.Active)
}
`,
    tests: [{ id: "t1", description: "Prints 7 true", type: "stdout_exact", expected: "7 true" }],
  },
  {
    id: "16-05",
    moduleId: "16-json-xml-serialization",
    title: "JSON Tags",
    slug: "json-tags",
    explanationMarkdown: `# JSON Tags

A struct tag controls how a field is encoded as JSON. A struct is a Go type with named fields. A tag sits at the end of a field definition. Go field names often use \`PascalCase\`, like \`FirstName\` and \`PasswordHash\`. PascalCase means each word starts with an uppercase letter. JSON APIs often expect \`snake_case\` or \`camelCase\`. Snake case uses underscores, like \`first_name\`. Camel case starts small, like \`firstName\`. Tags let you change the JSON key name. Tags also let you hide a field. Hide password hashes and internal flags. They must not leave your server.

| Tag | Effect | Example |
| :--- | :--- | :--- |
| \`json:"name"\` | Changes the JSON key to \`"name"\` | \`Name string\` becomes \`"name":"Ada"\` |
| \`json:"-"\` | Always skips the field | \`PasswordHash\` is never encoded or decoded |
| \`json:"-,"\` | Uses \`"-"\` as a literal JSON key | Rare, but possible when needed |

\`\`\`go
type User struct {
	Name         string \`json:"name"\`
	PasswordHash string \`json:"-"\`
}

b, _ := json.Marshal(User{Name: "Ada", PasswordHash: "secret"})
fmt.Println(string(b)) // {"name":"Ada"}
\`\`\`

## Why json:"-" is better than an unexported field for secrets

You can make a field unexported by starting with a lowercase letter, like \`passwordHash\`. \`encoding/json\` skips unexported fields. This hides the field from JSON. It also blocks other packages in your code. Your database layer or auth service cannot read the field.

Use \`json:"-"\` on an exported field instead. The field starts with an uppercase letter. Your Go code can read it. \`encoding/json\` never writes it to JSON. \`encoding/json\` never reads it from JSON.

> **Why it matters:** An HTTP handler can send a \`PasswordHash\`, \`APIKey\`, or \`ResetToken\` by mistake. This is a common security bug. Put \`json:"-"\` on sensitive fields as soon as you add them to a struct.

## How to write a struct tag

A tag is a raw string literal. A raw string uses backticks. The tag sits at the end of a field. Inside the tag, \`json:"..."\` is a key and a value. There is no space after the colon. If you write \`json: "name"\` with a space, Go ignores the tag. Go then uses the field name.

Run \`go vet\` to check your tags. \`go vet\` is a tool that finds wrong tag syntax when you build the code.`,
    exercise: `Write a \`User\` struct that hides the password hash from JSON.

1. Define \`User\` with \`Name string\` tagged \`json:"name"\` and \`PasswordHash string\` tagged \`json:"-"\`.
2. Marshal \`User{Name: "Ada", PasswordHash: "secret"}\` with \`json.Marshal\`.
3. Print the JSON string and confirm \`PasswordHash\` is excluded.

\`\`\`
Expected output:
{"name":"Ada"}
\`\`\``,
    hints: [
      "Use struct tags. A tag controls the JSON key name, or hides the field with `json:\"-\"`.",
      "Use `json:\"name\"` to change `Name` to `\"name\"`. Use `json:\"-\"` to skip `PasswordHash`.",
      "Tag the fields as `Name string \\`json:\"name\"\\`` and `PasswordHash string \\`json:\"-\"\\``.",
    ],
    keyTakeaway:
      "Use a `json` tag to set the JSON key name. Use `json:\"-\"` on sensitive fields so secrets never appear in JSON.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type User struct {
	Name         string \`json:"name"\`
	PasswordHash string \`json:"-"\`
}

func main() {
	b, _ := json.Marshal(User{Name: "Ada", PasswordHash: "secret"})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type User struct {
	Name         string \`json:"name"\`
	PasswordHash string \`json:"-"\`
}

func main() {
	b, _ := json.Marshal(User{Name: "Ada", PasswordHash: "secret"})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Omits PasswordHash", type: "stdout_exact", expected: '{"name":"Ada"}' }],
  },
  {
    id: "16-06",
    moduleId: "16-json-xml-serialization",
    title: "Omitting Empty Fields",
    slug: "omitting-empty-fields",
    explanationMarkdown: `# Omitting Empty Fields

\`,omitempty\` in a \`json\` tag hides a field from JSON when the field is empty. An optional field is a field you may leave unset. Without \`omitempty\`, every unset field is sent as \`""\`, \`0\`, or \`null\`. With \`,omitempty\`, \`json.Marshal\` leaves the key out completely. The key is the field name in JSON. \`json.Marshal\` checks if the field holds its zero value. The zero value is the default value, like \`""\` or \`0\`.

\`\`\`go
type Profile struct {
	Handle string \`json:"handle"\`
	Bio    string \`json:"bio,omitempty"\`
}

b, _ := json.Marshal(Profile{Handle: "gopher"})
fmt.Println(string(b)) // {"handle":"gopher"}
\`\`\`

## What counts as empty

\`encoding/json\` checks if the field is at its zero value. If it is, the field is left out of the JSON.

| Type | Omitted when | Not omitted when |
| :--- | :--- | :--- |
| \`string\` | \`""\` | \`"hello"\` |
| \`int\`, \`float64\` | \`0\` | \`42\`, \`-1\` |
| \`bool\` | \`false\` | \`true\` |
| Slice or map | \`nil\` or \`len == 0\` | At least 1 element |
| Pointer | \`nil\` | Not \`nil\` (even if it points to \`0\`) |

Notice the comma in \`json:"bio,omitempty"\`. If you write \`json:"omitempty"\` without a comma, Go uses \`"omitempty"\` as the JSON key name.

## Two common mistakes with omitempty

First, \`omitempty\` treats \`0\` and \`false\` as empty. If your API must tell apart "user set \`Retries: 0\`" from "user did not send \`Retries\`", use a pointer. Use \`*int\` or \`*bool\` with \`omitempty\`. A pointer can be \`nil\`, or it can point to \`0\`.

Second, a nested struct value is never empty. A nested struct is a struct inside a struct. It is not empty even if all its fields are zero. Use a pointer \`*Address\` if you want an empty nested struct to be left out.

> **Gotcha:** \`omitempty\` only affects encoding with \`json.Marshal\`. When decoding with \`json.Unmarshal\`, Go does not reject missing fields or zero values.

Use \`omitempty\` for optional string or slice fields. Use pointers when \`0\` or \`false\` is a real value you must send.`,
    exercise: `Write a \`Profile\` struct that omits an empty \`bio\` field from JSON.

1. Define \`Profile\` with \`Handle string\` (\`json:"handle"\`) and \`Bio string\` (\`json:"bio,omitempty"\`).
2. Marshal \`Profile{Handle: "gopher"}\` with \`Bio\` left empty.
3. Print the resulting JSON string.

\`\`\`
Expected output:
{"handle":"gopher"}
\`\`\``,
    hints: [
      "Use `,omitempty` in the `json` tag. It skips the field when the field holds its zero value.",
      "Attach `` `json:\"bio,omitempty\"` `` to the `Bio` field. Do not forget the comma.",
      "Marshal `Profile{Handle: \"gopher\"}` with `Bio string \\`json:\"bio,omitempty\"\\`` and print `string(b)`.",
    ],
    keyTakeaway:
      "Add `,omitempty` to leave zero-value fields out of the JSON. Use `*int` or `*bool` when `0` or `false` must still be sent.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Profile struct {
	Handle string \`json:"handle"\`
	Bio    string \`json:"bio,omitempty"\`
}

func main() {
	b, _ := json.Marshal(Profile{Handle: "gopher"})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Profile struct {
	Handle string \`json:"handle"\`
	Bio    string \`json:"bio,omitempty"\`
}

func main() {
	b, _ := json.Marshal(Profile{Handle: "gopher"})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints only handle", type: "stdout_exact", expected: '{"handle":"gopher"}' }],
  },
  {
    id: "16-07",
    moduleId: "16-json-xml-serialization",
    title: "Custom JSON Marshaling",
    slug: "custom-json-marshaling",
    explanationMarkdown: `# Custom JSON Marshaling

\`MarshalJSON\` lets a type choose its own JSON output. An enum is a named set of values. In Go, an enum is often an \`int\` constant. Money is often stored as \`int64\` cents. If you encode these values directly, your API sends \`1\` instead of \`"ACTIVE"\`. It sends \`1999\` instead of \`"$19.99"\`. Implementing \`json.Marshaler\` fixes this. Implement means you write the method that an interface requires.

\`\`\`go
type Marshaler interface {
	MarshalJSON() ([]byte, error)
}
\`\`\`

When \`json.Marshal\` sees a type that has a \`MarshalJSON\` method, it calls that method. It does not use the default rules for structs or numbers.

\`\`\`go
type Status int

func (s Status) MarshalJSON() ([]byte, error) {
	if s == 1 {
		return json.Marshal("ACTIVE")
	}
	return json.Marshal("UNKNOWN")
}
\`\`\`

## Why you should call json.Marshal inside MarshalJSON

\`MarshalJSON\` returns \`json.Marshal("ACTIVE")\`. It does not return \`[]byte("ACTIVE")\`. A JSON string must have double quotes, like \`"ACTIVE"\`. Special characters inside the string must be escaped. Escaping means adding a backslash so a character does not break the JSON. \`json.Marshal\` on a string adds the quotes and does the escaping for you.

> **Gotcha:** Do not call \`json.Marshal(s)\` on your own type inside \`MarshalJSON\`. This causes infinite recursion. Recursion means a function calls itself again and again. It ends in a stack overflow. Convert the value to a plain type or a string first.

## Value receiver and pointer receiver

Use a value receiver when you can, like \`func (s Status) MarshalJSON()\`. A value receiver works for \`Status\` values. It also works for \`*Status\` pointers. A pointer receiver, like \`(*Status)\`, is ignored if you pass a value like \`Status(1)\` straight to \`json.Marshal\`. You cannot take the address of that value.

Implement \`MarshalJSON\` when your Go type differs from the JSON your API needs. For example, an \`int\` enum in Go, but a string in JSON.`,
    exercise: `Write a \`Status\` type that encodes as a JSON string.

1. Define \`type Status int\`.
2. Implement \`func (s Status) MarshalJSON() ([]byte, error)\` so \`1\` encodes as \`"ACTIVE"\` and any other value encodes as \`"UNKNOWN"\`.
3. Marshal \`Status(1)\` and print the result.

\`\`\`
Expected output:
"ACTIVE"
\`\`\``,
    hints: [
      "Implement `MarshalJSON() ([]byte, error)`. Then `json.Marshaler` lets your type choose its own JSON output.",
      "Use a value receiver `func (s Status) MarshalJSON() ([]byte, error)`. Return `json.Marshal(\"ACTIVE\")` when `s == 1`.",
      "Call `b, _ := json.Marshal(Status(1))` and `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "Implement `MarshalJSON() ([]byte, error)` with a value receiver. This turns an internal type like an enum into the JSON string your API needs.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Status int

func (s Status) MarshalJSON() ([]byte, error) {
	if s == 1 {
		return json.Marshal("ACTIVE")
	}
	return json.Marshal("UNKNOWN")
}

func main() {
	b, _ := json.Marshal(Status(1))
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Status int

func (s Status) MarshalJSON() ([]byte, error) {
	if s == 1 {
		return json.Marshal("ACTIVE")
	}
	return json.Marshal("UNKNOWN")
}

func main() {
	b, _ := json.Marshal(Status(1))
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: 'Prints "ACTIVE"', type: "stdout_exact", expected: '"ACTIVE"' }],
  },
  {
    id: "16-08",
    moduleId: "16-json-xml-serialization",
    title: "Custom JSON Unmarshaling",
    slug: "custom-json-unmarshaling",
    explanationMarkdown: `# Custom JSON Unmarshaling

\`UnmarshalJSON\` lets a type control how JSON is decoded into it. Incoming JSON does not always match your Go types. A client might send a lowercase string. You might want all letters uppercase. A client might send a date in a custom layout. An enum name might need a check. Implementing \`json.Unmarshaler\` lets you read the raw JSON bytes, change them, and store them in your type.

\`\`\`go
type Unmarshaler interface {
	UnmarshalJSON([]byte) error
}
\`\`\`

This custom string type changes every decoded value to uppercase:

\`\`\`go
type Upper string

func (u *Upper) UnmarshalJSON(data []byte) error {
	var s string
	if err := json.Unmarshal(data, &s); err != nil {
		return err
	}
	*u = Upper(strings.ToUpper(s))
	return nil
}
\`\`\`

## Why UnmarshalJSON needs a pointer receiver

\`UnmarshalJSON\` must use a pointer receiver, like \`(*Upper)\`. Unlike \`MarshalJSON\`, a value receiver will not work. With a value receiver, Go passes a copy into the method. Your assignment changes the copy only. It never reaches the caller's variable. The caller's value stays empty.

## How to decode into a plain type first

\`UnmarshalJSON\` first decodes \`data\` into a plain \`var s string\`. This lets \`encoding/json\` remove the quotes. It unescapes characters. It also returns an error for inputs that are not strings, like \`123\`. Then you change or check \`s\`.

> **Gotcha:** Do not call \`json.Unmarshal(data, u)\` inside \`UnmarshalJSON\`. This causes infinite recursion. Recursion means a function calls itself again and again. Decode into a local variable of a basic type or a type alias instead.

Use \`UnmarshalJSON\` when the type itself must change or check every value it decodes.`,
    exercise: `Write an \`Upper\` type that uppercases any JSON string decoded into it.

1. Define \`type Upper string\` and implement \`func (u *Upper) UnmarshalJSON(data []byte) error\`.
2. Inside \`UnmarshalJSON\`, decode \`data\` into a \`string\`, uppercase it with \`strings.ToUpper\`, and assign it to \`*u\`.
3. Unmarshal \`"go"\` into \`&u\` and print \`u\`.

\`\`\`
Expected output:
GO
\`\`\``,
    hints: [
      "Implement `json.Unmarshaler`. Use a pointer receiver (`*Upper`) so the method can change the target value.",
      "First decode `data` into `var s string`. Then assign `*u = Upper(strings.ToUpper(s))`.",
      "In `main`, call `_ = json.Unmarshal([]byte(\`\"go\"\`), &u)` and `fmt.Println(u)`.",
    ],
    keyTakeaway:
      "Use a pointer receiver (`*T`) on `UnmarshalJSON`. Decode into a plain local variable first, or the code will call itself forever.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type Upper string

func (u *Upper) UnmarshalJSON(data []byte) error {
	var s string
	if err := json.Unmarshal(data, &s); err != nil {
		return err
	}
	*u = Upper(strings.ToUpper(s))
	return nil
}

func main() {
	var u Upper
	_ = json.Unmarshal([]byte(\`"go"\`), &u)
	fmt.Println(u)
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type Upper string

func (u *Upper) UnmarshalJSON(data []byte) error {
	var s string
	if err := json.Unmarshal(data, &s); err != nil {
		return err
	}
	*u = Upper(strings.ToUpper(s))
	return nil
}

func main() {
	var u Upper
	_ = json.Unmarshal([]byte(\`"go"\`), &u)
	fmt.Println(u)
}
`,
    tests: [{ id: "t1", description: "Prints GO", type: "stdout_exact", expected: "GO" }],
  },
  {
    id: "16-09",
    moduleId: "16-json-xml-serialization",
    title: "XML encoding and decoding",
    slug: "xml-encoding-and-decoding",
    explanationMarkdown: `# XML encoding and decoding

The \`encoding/xml\` package turns Go values into XML bytes and back. XML is a text format for structured data. Encoding means turning a Go value into XML. Decoding means turning XML bytes back into a Go value.

## How to use encoding/xml

\`encoding/xml\` works like \`encoding/json\`. Use \`xml.Marshal\` to encode. Use \`xml.Unmarshal\` to decode. Use \`xml:"tag,attr"\` struct tags on fields. A struct tag is a note on a field. \`,attr\` means the field becomes an XML attribute. An attribute is a name and value pair inside a start tag, like \`id="5"\`. Without \`,attr\`, the field becomes an XML element. An element is a tag with content, like \`<name>Book</name>\`. Nested elements are elements inside other elements.`,
    exercise: `Marshal \`Item{ID: 5, Name: "Book"}\` with \`xml:"id,attr"\` and print the XML.

1. Import \`"encoding/xml"\`.
2. Tag \`Item\` so \`ID\` is an attribute and \`Name\` is an element.
3. Call \`xml.Marshal\` on \`Item{ID: 5, Name: "Book"}\`.
4. Print \`string(b)\`.`,
    hints: ["Import `\"encoding/xml\"`.", "Add `XMLName xml.Name` or tag `Item` with `xml:\"id,attr\"` on `ID`.", "Call `b, _ := xml.Marshal(Item{ID: 5, Name: \"Book\"})` and print `string(b)`."],
    keyTakeaway: "`encoding/xml` works like `encoding/json`. Use `xml.Marshal` and `xml.Unmarshal`, and use `,attr` in a tag to make an XML attribute.",
    starterCode: `package main

import (
	"encoding/xml"
	"fmt"
)

type Item struct {
	ID   int    \`xml:"id,attr"\`
	Name string \`xml:"name"\`
}

func main() {
	b, _ := xml.Marshal(Item{ID: 5, Name: "Book"})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/xml"
	"fmt"
)

type Item struct {
	ID   int    \`xml:"id,attr"\`
	Name string \`xml:"name"\`
}

func main() {
	b, _ := xml.Marshal(Item{ID: 5, Name: "Book"})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints XML with id attribute", type: "stdout_exact", expected: '<Item id="5"><name>Book</name></Item>' }],
  },
  {
    id: "16-10",
    moduleId: "16-json-xml-serialization",
    title: "Gob encoding",
    slug: "gob-encoding",
    explanationMarkdown: `# Gob encoding

The \`encoding/gob\` package turns Go values into binary bytes and back. Binary means the data is bytes, not readable text. Serialization means turning a Go value into bytes. Gob is Go's fast binary format. It describes itself. Self-describing means the bytes carry type information. You do not need a separate schema file. A schema file is a file that lists the expected fields and types.

## When to use gob

Use gob for Go-to-Go RPC. RPC means one Go program calls a function in another Go program. Use gob for caches. A cache is stored data you can read again fast. Use gob for disk snapshots. A snapshot is saved data on disk that you load again later. Gob keeps Go types. It works without schema files.

Gob is for Go programs only. Other languages do not read gob bytes.`,
    exercise: `Encode \`Point{3, 4}\` with \`gob.NewEncoder\` into a \`bytes.Buffer\` and decode it back.

1. Declare \`var buf bytes.Buffer\`.
2. Call \`gob.NewEncoder(&buf).Encode(Point{3, 4})\`.
3. Declare \`var out Point\`.
4. Call \`gob.NewDecoder(&buf).Decode(&out)\`.
5. Print \`out.X\` and \`out.Y\`.`,
    hints: ["Import `\"encoding/gob\"` and `\"bytes\"`.", "Call `gob.NewEncoder(&buf).Encode(Point{3, 4})`.", "Decode with `gob.NewDecoder(&buf).Decode(&out)` and print `out.X, out.Y`."],
    keyTakeaway: "Use `encoding/gob` for fast Go-to-Go binary data. Do not use it when another language must read the data.",
    starterCode: `package main

import (
	"bytes"
	"encoding/gob"
	"fmt"
)

type Point struct{ X, Y int }

func main() {
	var buf bytes.Buffer
	_ = gob.NewEncoder(&buf).Encode(Point{3, 4})
	var out Point
	_ = gob.NewDecoder(&buf).Decode(&out)
	fmt.Println(out.X, out.Y)
}
`,
    solutionCode: `package main

import (
	"bytes"
	"encoding/gob"
	"fmt"
)

type Point struct{ X, Y int }

func main() {
	var buf bytes.Buffer
	_ = gob.NewEncoder(&buf).Encode(Point{3, 4})
	var out Point
	_ = gob.NewDecoder(&buf).Decode(&out)
	fmt.Println(out.X, out.Y)
}
`,
    tests: [{ id: "t1", description: "Prints 3 4", type: "stdout_exact", expected: "3 4" }],
  },
  {
    id: "16-11",
    moduleId: "16-json-xml-serialization",
    title: "Serialization",
    slug: "serialization",
    explanationMarkdown: `# Serialization

Serialization means turning a Go value into bytes so you can send or save it. Deserialization means turning bytes back into a Go value. Choose the format by who will read the bytes.

## When to use each format

- **JSON**: Public REST APIs and config files that a person reads. REST is a style of web API that uses HTTP.
- **Protobuf**: Internal microservices and gRPC that must move a lot of data fast. A microservice is a small program that does one job. gRPC is a system for Go programs to call each other over a network.
- **Gob**: Go-only caches and checkpoints. A cache is stored data you read again fast. A checkpoint is data saved so a program can resume later.`,
    exercise: `Serialize a \`[]int{10, 20, 30}\` slice to JSON and print its byte length.

1. Call \`b, _ := json.Marshal([]int{10, 20, 30})\`.
2. Print \`string(b)\` and \`len(b)\`.
3. \`len(b)\` is the byte length.`,
    hints: ["Use `json.Marshal` on `[]int{10, 20, 30}` to get `b`.", "Print `string(b)` and `len(b)`.", "Write `fmt.Printf(\"%s (%dB)\\n\", string(b), len(b))`."],
    keyTakeaway: "Pick the format for the reader. Use JSON for web APIs, Protobuf for gRPC, and Gob for Go-only storage.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	b, _ := json.Marshal([]int{10, 20, 30})
	fmt.Printf("%s (%dB)\\n", string(b), len(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	b, _ := json.Marshal([]int{10, 20, 30})
	fmt.Printf("%s (%dB)\\n", string(b), len(b))
}
`,
    tests: [{ id: "t1", description: "Prints [10,20,30] (10B)", type: "stdout_exact", expected: "[10,20,30] (10B)" }],
  },
  {
    id: "16-12",
    moduleId: "16-json-xml-serialization",
    title: "Deserialization",
    slug: "deserialization",
    explanationMarkdown: `# Deserialization

Deserialization means turning bytes back into a Go value. A payload is the data you receive. Untrusted means you do not control the data. Other people can send it.

## How to decode untrusted JSON safely

Use \`dec.DisallowUnknownFields()\` to reject unexpected keys. A key is a field name in JSON. By default, \`json.Unmarshal\` skips unknown keys with no error. With \`DisallowUnknownFields()\`, decoding fails if a key is not in your struct.

Use \`dec.UseNumber()\` to keep numbers exact. Without it, numbers decoded into \`map[string]any\` become \`float64\`. \`float64\` can lose precision on large 64-bit IDs. Precision means exact digits. With \`UseNumber()\`, the number is a \`json.Number\`. \`json.Number\` is a string form of the number. You can convert it without loss.

Use \`DisallowUnknownFields()\` on strict API endpoints. Use \`UseNumber()\` when you parse large integer IDs at run time and do not know the type in advance.`,
    exercise: `Use \`dec.DisallowUnknownFields()\` on \`'{"id":1,"extra":true}'\` and print \`rejected=true\`.

1. Create \`dec := json.NewDecoder(strings.NewReader(...))\` with the JSON text.
2. Call \`dec.DisallowUnknownFields()\`.
3. Decode into \`&p\` with \`dec.Decode(&p)\`.
4. Print \`rejected=true\` when \`err != nil\`.`,
    hints: ["Create `dec := json.NewDecoder(strings.NewReader(...))`.", "Call `dec.DisallowUnknownFields()` before `dec.Decode(&p)`.", "Check `err != nil` on `dec.Decode(&p)` and print `rejected=true`."],
    keyTakeaway: "On strict endpoints, call `DisallowUnknownFields()` to reject unknown keys. Call `UseNumber()` so large integer IDs do not lose precision.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type Payload struct {
	ID int \`json:"id"\`
}

func main() {
	dec := json.NewDecoder(strings.NewReader(\`{"id":1,"extra":true}\`))
	dec.DisallowUnknownFields()
	var p Payload
	err := dec.Decode(&p)
	fmt.Printf("rejected=%v\\n", err != nil)
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type Payload struct {
	ID int \`json:"id"\`
}

func main() {
	dec := json.NewDecoder(strings.NewReader(\`{"id":1,"extra":true}\`))
	dec.DisallowUnknownFields()
	var p Payload
	err := dec.Decode(&p)
	fmt.Printf("rejected=%v\\n", err != nil)
}
`,
    tests: [{ id: "t1", description: "Prints rejected=true", type: "stdout_exact", expected: "rejected=true" }],
  },
];
