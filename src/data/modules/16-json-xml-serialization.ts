import type { Lesson } from "@/types/curriculum";

export const MODULE_16_LESSONS: Lesson[] = [
  {
    id: "16-01",
    moduleId: "16-json-xml-serialization",
    title: "JSON Encoding",
    slug: "json-encoding",
    explanationMarkdown: `# JSON Encoding

Every web service, CLI tool, and webhook handler eventually needs to send structured data over the wire. If you build JSON strings with \`fmt.Sprintf\`, a single unescaped quote or newline breaks the payload. Go's \`encoding/json\` package turns Go values into valid UTF-8 JSON bytes and handles all escaping for you.

Here are the core encoding functions in \`encoding/json\`:

| Function | Output | Best for |
| :--- | :--- | :--- |
| \`json.Marshal(v)\` | Compact \`[]byte\` | APIs, logs, network payloads |
| \`json.MarshalIndent(v, "", "  ")\` | Indented \`[]byte\` | Config files, CLI output, debugging |

\`\`\`go
payload := map[string]any{"ok": true, "code": 200}
b, err := json.Marshal(payload)
if err != nil {
	log.Fatal(err)
}
fmt.Println(string(b)) // {"code":200,"ok":true}
\`\`\`

## How Go maps types to JSON

\`json.Marshal\` walks your Go value and converts each type to its JSON equivalent. Strings, numbers, and booleans become JSON primitives. Slices and arrays become JSON arrays. Maps with string keys and structs become JSON objects.

Notice that in the example above, \`"code"\` came before \`"ok"\` even though \`"ok"\` was written first. \`json.Marshal\` always sorts map keys alphabetically. That makes output deterministic, which helps when hashing payloads or comparing test output.

## What json.Marshal skips or rejects

Not every Go value can become JSON. Unexported struct fields (lowercase names) are silently ignored. Functions, channels, and complex numbers cannot be encoded at all, so \`json.Marshal\` returns an \`*json.UnsupportedTypeError\`.

\`\`\`go
type item struct {
	Name   string // exported: included
	secret string // unexported: silently skipped
}
\`\`\`

> **Gotcha:** A \`nil\` slice encodes as \`null\`, while an empty slice \`[]int{}\` encodes as \`[]\`. If your API callers expect an array every time, initialize slices with \`make([]T, 0)\` or \`[]T{}\` instead of leaving them \`nil\`.

Always check the returned \`error\` in real code before converting \`b\` with \`string(b)\`.`,
    exercise: `You are building a health-check endpoint that returns a compact JSON status object.

1. Create a \`map[string]any\` with \`"ok": true\` and \`"code": 200\`.
2. Encode it with \`json.Marshal\`.
3. Convert the resulting byte slice to a \`string\` and print it.

\`\`\`
Expected output:
{"code":200,"ok":true}
\`\`\``,
    hints: [
      "The `encoding/json` package turns Go maps and structs into UTF-8 JSON bytes, sorting map keys alphabetically.",
      "Call `b, _ := json.Marshal(...)` to get the byte slice, then convert it with `string(b)`.",
      "Run `b, _ := json.Marshal(map[string]any{\"ok\": true, \"code\": 200})` and `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "Use `json.Marshal` to encode Go values safely, and remember that map keys are sorted while unexported struct fields are ignored.",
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

Your service receives raw JSON bytes from an HTTP body, a message queue, or a config file. Before your code can inspect a field or route a request, you need to parse those bytes back into Go values. \`json.Unmarshal\` does that work in one call.

Here is the basic pattern for decoding JSON into a Go variable:

\`\`\`go
raw := []byte(\`{"name":"Go","year":2009}\`)
var m map[string]any
if err := json.Unmarshal(raw, &m); err != nil {
	log.Fatal(err)
}
fmt.Println(m["name"], m["year"]) // Go 2009
\`\`\`

## Why you must pass a pointer

\`json.Unmarshal(data, v)\` takes a \`[]byte\` and an \`any\` target. Go passes arguments by value, so if you pass \`m\` instead of \`&m\`, \`Unmarshal\` cannot modify your variable. In fact, it immediately returns an \`InvalidUnmarshalError\`.

| Call | Result |
| :--- | :--- |
| \`json.Unmarshal(data, &m)\` | Decodes into \`m\` |
| \`json.Unmarshal(data, m)\` | Fails with \`InvalidUnmarshalError\` |

> **Gotcha:** When you unmarshal into \`map[string]any\`, every JSON number becomes a \`float64\`, not an \`int\`. That works fine for printing \`2009\`, but a type assertion like \`m["year"].(int)\` will panic.

## What happens with missing or extra fields

\`json.Unmarshal\` is forgiving by default. If the JSON contains fields that do not exist in your target struct, Go skips them without an error. If the JSON is missing a field, the Go field keeps its zero value.

\`\`\`go
// Extra "debug" field is ignored; missing fields stay zero-valued
_ = json.Unmarshal([]byte(\`{"name":"Go","debug":true}\`), &m)
\`\`\`

Use \`map[string]any\` when the JSON shape is dynamic, and switch to a struct as soon as you know the fields ahead of time.`,
    exercise: `You received a JSON payload describing a programming language and need to extract two fields from it.

1. Declare a \`var m map[string]any\`.
2. Unmarshal \`{"name":"Go","year":2009}\` into \`&m\`.
3. Print \`m["name"]\` and \`m["year"]\` separated by a space.

\`\`\`
Expected output:
Go 2009
\`\`\``,
    hints: [
      "`json.Unmarshal` requires a pointer to the destination variable so it can populate it.",
      "Convert the JSON string to `[]byte(...)` and pass `&m` as the second argument.",
      "Write `_ = json.Unmarshal([]byte(\`{\"name\":\"Go\",\"year\":2009}\`), &m)` and `fmt.Println(m[\"name\"], m[\"year\"])`.",
    ],
    keyTakeaway:
      "Always pass a pointer (`&target`) to `json.Unmarshal`, and expect numbers in `map[string]any` to decode as `float64`.",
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

Maps are handy for quick scripts, but real applications model domain data with structs. Encoding a struct gives you a fixed schema, compile-time checks on field names, and cleaner code.

Here is how a Go struct maps to a JSON object when you pass it to \`json.Marshal\`:

\`\`\`go
type Event struct {
	ID   int
	Type string
}

b, err := json.Marshal(Event{ID: 1, Type: "signup"})
// {"ID":1,"Type":"signup"}
\`\`\`

## Exported names become JSON keys

Without struct tags, \`json.Marshal\` uses each exported field's exact Go name as the JSON key. So \`ID\` becomes \`"ID"\` and \`Type\` becomes \`"Type"\`. Any field starting with a lowercase letter is unexported and invisible to \`encoding/json\`, because the package uses reflection outside your package.

| Go field | Exported? | Included in JSON? |
| :--- | :--- | :--- |
| \`ID int\` | Yes | Yes (\`"ID"\`) |
| \`Type string\` | Yes | Yes (\`"Type"\`) |
| \`internal bool\` | No | No (skipped) |

## Compact vs. pretty-printed output

\`json.Marshal\` strips all extra whitespace to keep payloads small on the network. When you write a CLI tool, generate a config file, or debug a large struct, use \`json.MarshalIndent\` instead:

\`\`\`go
pretty, _ := json.MarshalIndent(Event{ID: 1, Type: "signup"}, "", "  ")
fmt.Println(string(pretty))
\`\`\`

> **Rule of thumb:** Use \`json.Marshal\` for APIs, queues, and storage where bytes cost money or bandwidth. Use \`json.MarshalIndent\` only when a human will read the output.

Start with a typed struct whenever your payload has a known shape; you can add \`json:"..."\` tags later if you need lowercase keys.`,
    exercise: `Your analytics service records user actions as \`Event\` structs before sending them to a queue.

1. Define \`type Event struct\` with exported fields \`ID int\` and \`Type string\`.
2. Marshal \`Event{ID: 1, Type: "signup"}\` using \`json.Marshal\`.
3. Print the JSON string.

\`\`\`
Expected output:
{"ID":1,"Type":"signup"}
\`\`\``,
    hints: [
      "Exported struct fields (uppercase first letter) are encoded using their exact Go names when no tags are set.",
      "Call `json.Marshal` on `Event{ID: 1, Type: \"signup\"}` and convert the bytes with `string(b)`.",
      "Use `b, _ := json.Marshal(Event{ID: 1, Type: \"signup\"})` and `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "Encoding a struct produces a predictable JSON schema using exported field names, with `json.Marshal` for compact output and `json.MarshalIndent` for readable output.",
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

Decoding JSON into \`map[string]any\` forces you to write repetitive type assertions like \`m["id"].(float64)\`, which panic if a field is missing or has the wrong type. Unmarshaling directly into a struct validates types during parsing and gives you real Go fields like \`acc.ID\`.

\`\`\`go
type Account struct {
	ID     int    \`json:"id"\`
	Active bool   \`json:"active"\`
}

var acc Account
err := json.Unmarshal([]byte(\`{"id":7,"active":true}\`), &acc)
\`\`\`

## How Go matches JSON keys to fields

When \`json.Unmarshal\` reads a JSON key, it looks for a struct field in a specific order:

| Priority | Match rule | Example |
| :--- | :--- | :--- |
| 1 | Exact \`json:"..."\` tag match | \`"id"\` matches \`json:"id"\` |
| 2 | Exact Go field name match | \`"ID"\` matches \`ID\` |
| 3 | Case-insensitive field name match | \`"id"\` matches \`ID\` |

Even though case-insensitive matching exists, explicit \`json:"..."\` tags are faster and prevent surprises when a field name has multiple words.

## Type mismatches fail fast

If the JSON sends \`"id": "seven"\` when your struct expects an \`int\`, \`json.Unmarshal\` returns a \`*json.UnmarshalTypeError\`. Your handler can return \`400 Bad Request\` right away instead of crashing later on a bad type assertion.

> **Why it matters:** Decoding into a struct is your first line of defense against malformed input. Unlike \`map[string]any\`, it keeps integer fields as \`int\` or \`int64\` instead of turning them into \`float64\`.

Always decode external JSON into a typed struct when you know the expected fields.`,
    exercise: `An external auth service sends an account payload as JSON, and you need to parse it into a typed struct.

1. Define \`Account\` with \`ID int\` tagged \`json:"id"\` and \`Active bool\` tagged \`json:"active"\`.
2. Unmarshal \`{"id":7,"active":true}\` into \`&acc\`.
3. Print \`acc.ID\` and \`acc.Active\`.

\`\`\`
Expected output:
7 true
\`\`\``,
    hints: [
      "Unmarshal into a typed struct so `id` becomes a real `int` and `active` becomes a `bool`.",
      "Declare `var acc Account` and pass `&acc` to `json.Unmarshal`.",
      "Run `_ = json.Unmarshal([]byte(\`{\"id\":7,\"active\":true}\`), &acc)` and `fmt.Println(acc.ID, acc.Active)`.",
    ],
    keyTakeaway:
      "Unmarshal JSON into typed structs with `json` tags so Go enforces field types during parsing and avoids `float64` surprises.",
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

Go conventions favor \`PascalCase\` field names like \`FirstName\` and \`PasswordHash\`, while JSON APIs usually expect \`snake_case\` or \`camelCase\`. Worse, some struct fields like password hashes or internal flags should never leave your server at all. Struct tags let you control both naming and visibility right on the type definition.

| Tag | Effect | Example |
| :--- | :--- | :--- |
| \`json:"name"\` | Renames key to \`"name"\` | \`Name string\` becomes \`"name":"Ada"\` |
| \`json:"-"\` | Always skips the field | \`PasswordHash\` is never encoded or decoded |
| \`json:"-,"\` | Encodes a literal key named \`"-"\` | Rare, but possible when needed |

\`\`\`go
type User struct {
	Name         string \`json:"name"\`
	PasswordHash string \`json:"-"\`
}

b, _ := json.Marshal(User{Name: "Ada", PasswordHash: "secret"})
fmt.Println(string(b)) // {"name":"Ada"}
\`\`\`

## Why json:"-" beats unexported fields for secrets

You might think making \`passwordHash\` lowercase is enough to hide it from JSON. It does hide it, but it also blocks other packages in your own codebase (like your database layer or auth service) from reading it.

Tagging \`PasswordHash\` with \`json:"-"\` keeps the field exported for your Go code while guaranteeing \`encoding/json\` will never serialize or populate it.

> **Why it matters:** Accidentally returning a struct with a \`PasswordHash\`, \`APIKey\`, or \`ResetToken\` field from an HTTP handler is a common security bug. Put \`json:"-"\` on sensitive fields the moment you add them to a struct.

## How tag syntax breaks down

Struct tags are raw string literals (backticks) attached to the end of a field. Inside, \`json:"..."\` is a key-value pair with no spaces after the colon. If you write \`json: "name"\` with a space, Go ignores the tag completely and falls back to the field name.

Always check your struct tags with \`go vet\`, which catches malformed tag syntax at build time.`,
    exercise: `You are building a user profile endpoint and need to make sure password hashes never appear in API responses.

1. Define \`User\` with \`Name string\` tagged \`json:"name"\` and \`PasswordHash string\` tagged \`json:"-"\`.
2. Marshal \`User{Name: "Ada", PasswordHash: "secret"}\` with \`json.Marshal\`.
3. Print the JSON string and confirm \`PasswordHash\` is excluded.

\`\`\`
Expected output:
{"name":"Ada"}
\`\`\``,
    hints: [
      "Struct tags control how `encoding/json` names or hides exported fields.",
      "Use `json:\"name\"` to rename `Name` and `json:\"-\"` to skip `PasswordHash`.",
      "Tag the fields as `Name string \\`json:\"name\"\\`` and `PasswordHash string \\`json:\"-\"\\``.",
    ],
    keyTakeaway:
      "Use `json:\"snake_case\"` to match API naming and `json:\"-\"` on every sensitive field so secrets can never leak into JSON.",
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

Optional fields bloat payloads when every unset field is sent as \`""\`, \`0\`, or \`null\`. Adding \`,omitempty\` to a \`json\` tag tells \`json.Marshal\` to leave the key out completely when the field holds its zero value.

\`\`\`go
type Profile struct {
	Handle string \`json:"handle"\`
	Bio    string \`json:"bio,omitempty"\`
}

b, _ := json.Marshal(Profile{Handle: "gopher"})
fmt.Println(string(b)) // {"handle":"gopher"}
\`\`\`

## What counts as empty

\`encoding/json\` checks whether the field is at its Go zero value before deciding to omit it:

| Type | Omitted when | Not omitted when |
| :--- | :--- | :--- |
| \`string\` | \`""\` | \`"hello"\` |
| \`int\`, \`float64\` | \`0\` | \`42\`, \`-1\` |
| \`bool\` | \`false\` | \`true\` |
| Slice or map | \`nil\` or \`len == 0\` | At least 1 element |
| Pointer | \`nil\` | Non-nil (even if pointing to \`0\`) |

Notice the comma in \`json:"bio,omitempty"\`. If you write \`json:"omitempty"\` without a comma, Go thinks you want the JSON key to literally be named \`"omitempty"\`.

## Two traps with omitempty

First, \`omitempty\` treats \`0\` and \`false\` as empty. If your API needs to distinguish "user set \`Retries: 0\`" from "user did not send \`Retries\`", use a pointer like \`*int\` or \`*bool\` with \`omitempty\`.

Second, a nested struct value (not a pointer) is never considered empty, even if all of its fields are zero. Use a pointer \`*Address\` if you want an empty nested struct to disappear.

> **Gotcha:** \`omitempty\` only affects encoding (\`json.Marshal\`). When decoding (\`json.Unmarshal\`), Go does not reject missing or zero values.

Use \`omitempty\` for optional string or slice fields, and reach for pointers when zero is a meaningful value.`,
    exercise: `Your user profile API should omit the \`bio\` field whenever a user has not written one yet.

1. Define \`Profile\` with \`Handle string\` (\`json:"handle"\`) and \`Bio string\` (\`json:"bio,omitempty"\`).
2. Marshal \`Profile{Handle: "gopher"}\` with \`Bio\` left empty.
3. Print the resulting JSON string.

\`\`\`
Expected output:
{"handle":"gopher"}
\`\`\``,
    hints: [
      "The `,omitempty` option inside a `json` tag skips a field when it holds its zero value.",
      "Attach `` `json:\"bio,omitempty\"` `` to the `Bio` field (do not forget the comma).",
      "Marshal `Profile{Handle: \"gopher\"}` with `Bio string \\`json:\"bio,omitempty\"\\`` and print `string(b)`.",
    ],
    keyTakeaway:
      "Add `,omitempty` to skip zero-valued fields during encoding, and use pointer fields (`*int`, `*bool`) when zero or false must still be sent.",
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

Go enums are often \`int\` constants under the hood, and money is often stored as \`int64\` cents. If you marshal those directly, your API sends \`1\` instead of \`"ACTIVE"\` or \`1999\` instead of \`"$19.99"\`. Implementing \`json.Marshaler\` lets a type decide its own JSON output.

\`\`\`go
type Marshaler interface {
	MarshalJSON() ([]byte, error)
}
\`\`\`

Whenever \`json.Marshal\` sees a type that implements \`MarshalJSON\`, it calls that method instead of using default struct or primitive rules:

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

Notice that \`MarshalJSON\` returns \`json.Marshal("ACTIVE")\` rather than \`[]byte("ACTIVE")\`. A JSON string must be wrapped in double quotes (\`"ACTIVE"\`), and any special characters inside it must be escaped. Calling \`json.Marshal\` on a string handles quotes and escaping automatically.

> **Gotcha:** Never call \`json.Marshal(s)\` on the receiver type itself inside \`MarshalJSON\`, or you will trigger infinite recursion and a stack overflow. Convert to a plain type or a string first.

## Value receiver vs. pointer receiver

Define \`MarshalJSON\` with a value receiver (\`func (s Status) MarshalJSON()\`) whenever possible. A value receiver works for both \`Status\` values and \`*Status\` pointers. A pointer receiver (\`*Status\`) is ignored if you pass a non-addressable value like \`Status(1)\` directly to \`json.Marshal\`.

Implement \`MarshalJSON\` when your Go representation (like an \`int\` enum) differs from the wire format your API needs.`,
    exercise: `Your API stores order statuses as integers internally, but clients expect readable string names in JSON.

1. Define \`type Status int\`.
2. Implement \`func (s Status) MarshalJSON() ([]byte, error)\` so \`1\` encodes as \`"ACTIVE"\` and any other value encodes as \`"UNKNOWN"\`.
3. Marshal \`Status(1)\` and print the result.

\`\`\`
Expected output:
"ACTIVE"
\`\`\``,
    hints: [
      "Types that implement `json.Marshaler` (`MarshalJSON() ([]byte, error)`) control their own JSON output.",
      "Use a value receiver `func (s Status) MarshalJSON() ([]byte, error)` and return `json.Marshal(\"ACTIVE\")` when `s == 1`.",
      "Call `b, _ := json.Marshal(Status(1))` and `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "Implement `MarshalJSON() ([]byte, error)` with a value receiver to turn internal types like enums into clean JSON wire formats.",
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

Incoming JSON does not always match your Go types cleanly. Clients might send lowercase strings that you want normalized, dates in a custom layout, or enum names that need validation. Implementing \`json.Unmarshaler\` lets you parse and transform raw JSON bytes as they arrive.

\`\`\`go
type Unmarshaler interface {
	UnmarshalJSON([]byte) error
}
\`\`\`

Here is a custom string type that normalizes every decoded value to uppercase:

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

Unlike \`MarshalJSON\`, \`UnmarshalJSON\` must use a pointer receiver (\`*Upper\`). If you use a value receiver (\`Upper\`), Go passes a copy of the value into the method. Your assignment never reaches the caller's variable, and \`u\` stays empty.

## Delegate parsing to standard types first

Notice how \`UnmarshalJSON\` unmarshals \`data\` into a plain \`var s string\` first. That lets \`encoding/json\` strip the surrounding quotes, unescape characters, and reject non-string inputs like \`123\` with a proper error. Then you only have to transform or validate \`s\`.

> **Gotcha:** Just like \`MarshalJSON\`, calling \`json.Unmarshal(data, u)\` inside \`UnmarshalJSON\` causes infinite recursion. Always unmarshal into a local variable of a basic type or a type alias.

Use \`UnmarshalJSON\` when you need normalization or validation baked directly into a type.`,
    exercise: `You want a custom \`Upper\` string type that automatically uppercases any JSON string decoded into it.

1. Define \`type Upper string\` and implement \`func (u *Upper) UnmarshalJSON(data []byte) error\`.
2. Inside \`UnmarshalJSON\`, decode \`data\` into a \`string\`, uppercase it with \`strings.ToUpper\`, and assign it to \`*u\`.
3. Unmarshal \`"go"\` into \`&u\` and print \`u\`.

\`\`\`
Expected output:
GO
\`\`\``,
    hints: [
      "Implementing `json.Unmarshaler` requires a pointer receiver (`*Upper`) so the method can mutate the target.",
      "First unmarshal `data` into `var s string`, then assign `*u = Upper(strings.ToUpper(s))`.",
      "In `main`, call `_ = json.Unmarshal([]byte(\`\"go\"\`), &u)` and `fmt.Println(u)`.",
    ],
    keyTakeaway:
      "Always use a pointer receiver (`*T`) on `UnmarshalJSON`, and decode into a plain local variable first to avoid infinite recursion.",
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

\`encoding/xml\` mirrors \`encoding/json\` with \`xml.Marshal\`, \`xml.Unmarshal\`, and \`xml:"tag,attr"\` struct tags for XML attributes and elements.`,
    exercise: `Marshal \`Item{ID: 5, Name: "Book"}\` with \`xml:"id,attr"\` and print the XML.`,
    hints: ["Import `\"encoding/xml\"`.", "Add `XMLName xml.Name` or tag `Item`.", "Call `xml.Marshal` and print `string(b)`."],
    keyTakeaway: "`encoding/xml` uses the same tag-driven reflection model as `encoding/json`, supporting `,attr` and nested elements.",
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

\`encoding/gob\` is Go's fast binary self-describing serialization format for Go-to-Go RPC, caches, and disk snapshots—preserving Go types without schema files.`,
    exercise: `Encode \`Point{3, 4}\` with \`gob.NewEncoder\` into a \`bytes.Buffer\` and decode it back.`,
    hints: ["Import `\"encoding/gob\"`.", "Call `gob.NewEncoder(&buf).Encode(Point{3, 4})`.", "Decode with `gob.NewDecoder(&buf).Decode(&out)`."],
    keyTakeaway: "`encoding/gob` is ideal for fast Go-to-Go binary serialization when cross-language interop isn't needed.",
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

Choosing a format in Go:
- **JSON**: Public REST APIs, human-readable configs
- **Protobuf**: High-throughput internal microservices & gRPC
- **Gob**: Go-only caches/checkpoints`,
    exercise: `Serialize a \`[]int{10, 20, 30}\` slice to JSON and print its byte length.`,
    hints: ["Call `b, _ := json.Marshal([]int{10, 20, 30})`.", "Print `string(b)` and `len(b)`."],
    keyTakeaway: "Match your serialization format to the boundary: JSON for web APIs, Protobuf for gRPC, Gob for Go-only persistence.",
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

When deserializing untrusted payloads, use \`dec.DisallowUnknownFields()\` to reject unexpected keys and \`json.Number\` (via \`dec.UseNumber()\`) to avoid \`float64\` precision loss on large 64-bit IDs!`,
    exercise: `Use \`dec.DisallowUnknownFields()\` on \`'{"id":1,"extra":true}'\` and print \`rejected=true\`.`,
    hints: ["Create `dec := json.NewDecoder(strings.NewReader(...))`.", "Call `dec.DisallowUnknownFields()`.", "Check `err != nil` on `dec.Decode(&out)`."],
    keyTakeaway: "Enable `DisallowUnknownFields()` on strict API endpoints and `UseNumber()` when parsing large integer IDs dynamically.",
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
