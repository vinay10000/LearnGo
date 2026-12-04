import type { Lesson } from "@/types/curriculum";

export const MODULE_06_LESSONS: Lesson[] = [
  {
    id: "06-01",
    moduleId: "06-strings-and-runes",
    title: "String Declaration",
    slug: "string-declaration",
    explanationMarkdown: `# String Declaration

You have a Windows path, a regex, and a block of SQL to put in a program. You paste each one into a quoted string and the backslashes and quotes start fighting you. Go gives you two literal forms so you can pick the one that needs no escaping.

| Form | Delimiters | Processes escapes | Spans lines |
| :--- | :--- | :--- | :--- |
| Interpreted | \`"..."\` | yes | no |
| Raw | backticks | no | yes |

\`\`\`go
quoted := "C:\\\\go\\\\bin" // every backslash doubled
raw := \`C:\\go\\bin\`        // written once, kept as is
\`\`\`

## Quoted strings process escapes

Inside double quotes, a backslash starts an escape sequence. The compiler turns it into one byte or one code point.

| Escape | Produces |
| :--- | :--- |
| \`\\n\` | newline |
| \`\\t\` | tab |
| \`\\"\` | a double quote |
| \`\\\\\` | one backslash |
| \`\\u00e9\` | é |

Anything else after a backslash is a compile error. \`"C:\\go\\bin"\` fails because \`\\g\` is not a valid escape. The message is "unknown escape sequence", and you will meet it more than once.

## Raw strings keep every byte you type

A raw string starts and ends with a backtick. Nothing inside is special. Backslashes, quotes, and line breaks all pass through unchanged, which makes raw strings the natural home for regex, SQL, and JSON.

\`\`\`go
pattern := \`^\\d{3}-\\d{4}$\`
query := \`SELECT id, name
FROM users
WHERE active = true\`
\`\`\`

The regex holds one backslash per \`\\d\`. In a quoted string you would have to write \`\\\\d\`. The SQL keeps its real line breaks, so you can read the query the way you would read it in a database console.

## Choose by content, not habit

- Paths and anything from Windows: raw.
- SQL or JSON that spans lines: raw.
- A sentence with a quote and no backslashes: quoted, because \`"He said \\"hi\\""\` still reads fine.
- A value that must contain a backtick: quoted, with the backtick typed as an ordinary character.

> **Gotcha:** A raw string cannot contain a backtick, not even an escaped one. It also keeps your indentation, so a SQL block nested inside a function carries those leading spaces into the query string. Some databases ignore them, and some tests do not.

The practical rule: start with double quotes, and switch to backticks the moment you catch yourself doubling a backslash.`,
    exercise: `A teammate sends you this snippet before a code review. The program is already written in the starter, so do not type it again. Trace it first.

1. Read the \`greeting\` line. It uses double quotes and contains no escape sequences. Decide what prints before you run anything.
2. Read the \`raw\` line. It uses backticks, and the value is a Windows path with two backslashes. Decide whether either backslash is removed.
3. Run the program and compare both lines with the output below.

The point of the review is the second line. If your version dropped a backslash, the raw string was not doing its job.

\`\`\`
Expected output:
Hello, Go
C:\\go\\bin
\`\`\``,
    hints: [
      "Double quotes interpret escape sequences. Backticks do not interpret anything.",
      "Nothing in `greeting` needs an escape, so it prints exactly as typed.",
      "The raw string keeps both backslashes, so the second line is `C:\\go\\bin`.",
    ],
    keyTakeaway:
      "Double quotes for escapes like `\\n` and `\\t`, backticks for paths, regex, and SQL where you do not want to double every backslash.",
    starterCode: `package main

import "fmt"

func main() {
	greeting := "Hello, Go"
	raw := \`C:\\go\\bin\`
	fmt.Println(greeting)
	fmt.Println(raw)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	greeting := "Hello, Go"
	raw := \`C:\\go\\bin\`
	fmt.Println(greeting)
	fmt.Println(raw)
}
`,
    tests: [
      { id: "t1", description: "Prints greeting and raw path", type: "stdout_contains", expected: "Hello, Go\nC:\\go\\bin" },
    ],
  },
  {
    id: "06-02",
    moduleId: "06-strings-and-runes",
    title: "String Operations",
    slug: "string-operations",
    explanationMarkdown: `# String Operations

A token arrives in a header. You need to know whether it equals the one you issued, whether one name sorts before another, and how to pull the first five characters off an ID. Strings do all three without a library.

| Operation | Syntax | Result for \`s := "LevelUpGo"\` |
| :--- | :--- | :--- |
| Equal | \`s == "LevelUpGo"\` | \`true\` |
| Not equal | \`s != "levelupgo"\` | \`true\` |
| Order | \`"alpha" < "beta"\` | \`true\` |
| Slice | \`s[0:5]\` | \`"Level"\` |
| Length | \`len(s)\` | \`9\` |

\`\`\`go
s := "LevelUpGo"

fmt.Println(s[0:5]) // Level
fmt.Println(s[5:])  // UpGo
fmt.Println(s[:5])  // Level
\`\`\`

## Equality compares the bytes

\`==\` asks whether two strings hold the same bytes. It does not ask whether they are the same variable. Two strings built in different places with the same content are equal.

Ordering is byte order, which matches the alphabet for plain ASCII. It is case sensitive, so every uppercase letter sorts before every lowercase one and \`"Z" < "a"\` is true. When you need a human-friendly comparison, lower both sides first or use \`strings.EqualFold\` for a case-insensitive equality check.

## A slice is half open

\`s[a:b]\` keeps bytes from index \`a\` up to but not including \`b\`. That is why \`s[0:5]\` gives five bytes and not six. Omitted bounds default to the start and the end of the string.

The bounds must satisfy \`0 <= a <= b <= len(s)\`. Break that rule and the program panics at runtime with a slice bounds error. A negative index does not wrap around, it fails.

Slicing does not copy. The new string shares the same read-only bytes, so it is cheap. You cannot write through it, because strings are immutable.

## Strings never change in place

There is no \`s[0] = 'X'\`. That line does not compile. To change a string you build a new one:

\`\`\`go
s := "level"
s = "L" + s[1:] // "Level"
\`\`\`

> **Gotcha:** Byte offsets are not character offsets. \`s[0:1]\` on \`"é"\` returns one byte of a two byte character, and the result is not valid UTF-8. Slice text only when you know every character is a single byte, or slice a \`[]rune\` instead.

The practical rule: compare with \`==\`, slice with half-open bounds, and remember that every offset counts bytes.`,
    exercise: `You are reviewing a small token checker before it goes into a login handler. The starter already has the program.

1. Confirm that \`"go" == "go"\` compares content, not identity.
2. Confirm that \`"alpha" < "beta"\` is true, and note why the comparison is case sensitive.
3. Check the slice. \`s[0:5]\` on \`"LevelUpGo"\` stops before index 5, so the fifth character is not included twice.
4. Run it and match all three lines.

\`\`\`
Expected output:
equal: true
order: true
slice: Level
\`\`\``,
    hints: [
      "`==` on strings compares the bytes they hold, not their memory addresses.",
      "`s[0:5]` takes indexes 0 through 4, so the upper bound is excluded.",
      "Print each result with `fmt.Println(\"equal:\", ...)` so the label and the value share a line.",
    ],
    keyTakeaway:
      "String equality compares content, ordering compares bytes, and `s[a:b]` is half open. Slicing shares memory and never copies.",
    starterCode: `package main

import "fmt"

func main() {
	s := "LevelUpGo"
	fmt.Println("equal:", "go" == "go")
	fmt.Println("order:", "alpha" < "beta")
	fmt.Println("slice:", s[0:5])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := "LevelUpGo"
	fmt.Println("equal:", "go" == "go")
	fmt.Println("order:", "alpha" < "beta")
	fmt.Println("slice:", s[0:5])
}
`,
    tests: [
      { id: "t1", description: "Prints slice: Level", type: "stdout_contains", expected: "slice: Level" },
    ],
  },
  {
    id: "06-03",
    moduleId: "06-strings-and-runes",
    title: "String Concatenation",
    slug: "string-concatenation",
    explanationMarkdown: `# String Concatenation

You are building a log line, a CSV row, or a URL. For two or three pieces, \`+\` is the clearest thing in the language. Inside a loop, the same operator quietly turns a fast program into a slow one.

| Method | Use it for | Cost |
| :--- | :--- | :--- |
| \`a + b\` | two or three fixed pieces | one new string |
| \`+=\` in a loop | almost never | copies everything so far |
| \`fmt.Sprintf\` | mixing values and labels | parsing the format |
| \`strings.Builder\` | loops and large output | amortized append |

\`\`\`go
name := "Level" + "Up" + "Go"
fmt.Println(name) // LevelUpGo
\`\`\`

## Plus builds a new string

Strings are immutable, so \`a + b\` cannot extend \`a\`. It allocates a new buffer, copies both sides in, and returns it. For a fixed join that is exactly what you want: one allocation, one line, no ceremony.

## A loop turns plus into quadratic work

This looks harmless:

\`\`\`go
out := ""
for _, w := range words {
    out += w + ","
}
\`\`\`

On the first pass Go copies 0 bytes, then 2, then 4, then 6, and so on. After N words the total copied is proportional to N squared. Ten thousand short words is fine. A million is not, and the slowdown appears suddenly because the cost grows faster than the input.

## A Builder grows one buffer

\`strings.Builder\` keeps a byte slice and appends to it. It over-allocates so most writes need no copy, which makes the whole loop linear.

\`\`\`go
var b strings.Builder

for _, w := range words {
    b.WriteString(w)
    b.WriteByte(',')
}

out := b.String()
\`\`\`

The zero value is ready to use, so \`var b strings.Builder\` is enough. Call \`String()\` once at the end. If you know the size in advance, \`b.Grow(n)\` saves a reallocation.

> **Gotcha:** A Builder must not be copied after its first write. Copying the struct copies the slice header, and both copies then write into the same buffer. Pass \`*strings.Builder\` to functions, and never store one by value in a struct you copy.

The practical rule: use \`+\` for a fixed handful of pieces, and reach for \`strings.Builder\` the moment a loop is involved.`,
    exercise: `You are assembling a short status line for a health endpoint. A previous version used \`+=\` in a loop and the reviewer asked for a Builder instead. The rewrite is in the starter.

1. Note why \`var b strings.Builder\` needs no constructor call.
2. Follow the three \`WriteString\` calls and confirm the order of the pieces.
3. Confirm that \`String()\` is called once, at the end, not inside the sequence.
4. Run it and check the exact line.

\`\`\`
Expected output:
Go Rocks
\`\`\``,
    hints: [
      "The zero value of `strings.Builder` is usable, so `var b strings.Builder` is all you need.",
      "Each `WriteString` appends at the current end. Nothing is inserted between calls.",
      "Call `b.String()` once after the last write, then print the result.",
    ],
    keyTakeaway:
      "`+` is fine for a fixed join. For anything built in a loop, use `strings.Builder` so the work stays linear instead of growing with the square of the input.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	var b strings.Builder
	b.WriteString("Go")
	b.WriteString(" ")
	b.WriteString("Rocks")
	fmt.Println(b.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	var b strings.Builder
	b.WriteString("Go")
	b.WriteString(" ")
	b.WriteString("Rocks")
	fmt.Println(b.String())
}
`,
    tests: [
      { id: "t1", description: "Prints Go Rocks", type: "stdout_exact", expected: "Go Rocks" },
    ],
  },
  {
    id: "06-04",
    moduleId: "06-strings-and-runes",
    title: "String Length",
    slug: "string-length",
    explanationMarkdown: `# String Length

You add a rule: usernames must be 20 characters or fewer. You write \`len(name) <= 20\` and ship it. Then someone signs up as \`"Ada🚀🚀🚀🚀🚀"\` and the rule rejects an eight character name. \`len\` never counted characters.

| Value | \`len\` (bytes) | Runes (characters) |
| :--- | :--- | :--- |
| \`"Go"\` | 2 | 2 |
| \`"π"\` | 2 | 1 |
| \`"世"\` | 3 | 1 |
| \`"🚀"\` | 4 | 1 |
| \`"Go🚀"\` | 6 | 3 |

\`\`\`go
s := "Go🚀"

fmt.Println(len(s))                       // 6
fmt.Println(utf8.RuneCountInString(s))    // 3
\`\`\`

## len counts bytes, and that is deliberate

A Go string is a byte slice with a promise that the bytes are usually UTF-8. \`len(s)\` reads the slice length, so it is constant time and always exact about storage. That is the number you need for a buffer, a socket, or a database \`BLOB\`.

## RuneCountInString counts characters

\`utf8.RuneCountInString(s)\` walks the bytes, decodes each UTF-8 sequence, and counts code points. It is linear in the length of the string, because there is no stored character count to read.

If the string contains invalid UTF-8, each bad byte counts as one rune. The function does not return an error. Use \`utf8.ValidString\` first when the input came from outside.

## Which number your rule needs

- A limit on characters a person sees: runes.
- A limit on bytes sent over the network: bytes.
- A database column: read the documentation. MySQL \`VARCHAR(20)\` counts characters when the charset is utf8mb4, while a \`BLOB\` limit counts bytes.
- A truncation: never cut with \`s[:20]\`. That can slice a rune in half. Convert with \`[]rune(s)\` first, or walk with \`utf8.DecodeRuneInString\`.

Put the unit in the variable name when it is not obvious. \`maxNameRunes\` and \`maxBodyBytes\` cost nothing and stop the next reader from guessing.

> **Gotcha:** \`len\` is not a character count, and \`cap\` does not exist for strings. If a UI counter shows \`len\`, an emoji costs four and the counter jumps without the user typing anything visible.

The practical rule: ask what the limit is really about. Bytes for storage and transport, runes for humans.`,
    exercise: `Your signup form caps display names at 20 characters. Before you trust the counter, you check how Go measures the same value. The starter does the two measurements.

1. Count the bytes in \`"Go🚀"\` by hand. The rocket is a four byte character.
2. Count the characters. The rocket is one rune.
3. Read the format string and confirm which call feeds \`bytes\` and which feeds \`runes\`.
4. Run it and compare.

\`\`\`
Expected output:
bytes=6 runes=3
\`\`\``,
    hints: [
      "`len(s)` is the byte count. It never decodes anything.",
      "`utf8.RuneCountInString(s)` from `unicode/utf8` counts code points.",
      "The format string is `\"bytes=%d runes=%d\\n\"`, fed by `len(s)` and then the rune count.",
    ],
    keyTakeaway:
      "`len(s)` counts UTF-8 bytes in constant time. Use `utf8.RuneCountInString(s)` when the number has to match what a person sees as characters.",
    starterCode: `package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "Go🚀"
	fmt.Printf("bytes=%d runes=%d\\n", len(s), utf8.RuneCountInString(s))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "Go🚀"
	fmt.Printf("bytes=%d runes=%d\\n", len(s), utf8.RuneCountInString(s))
}
`,
    tests: [
      { id: "t1", description: "Prints bytes=6 runes=3", type: "stdout_exact", expected: "bytes=6 runes=3" },
    ],
  },
  {
    id: "06-05",
    moduleId: "06-strings-and-runes",
    title: "String Indexing",
    slug: "string-indexing",
    explanationMarkdown: `# String Indexing

You need the first letter of a request ID, or the last character of a file name. \`s[0]\` looks like the obvious tool. It gives you a byte, and a byte is not always a character.

| Expression | Type | Value for \`s := "Gopher"\` |
| :--- | :--- | :--- |
| \`s[0]\` | \`byte\` (\`uint8\`) | \`71\` |
| \`s[len(s)-1]\` | \`byte\` | \`114\` |
| \`string(s[0])\` | \`string\` | \`"G"\` |
| \`[]rune(s)[0]\` | \`rune\` | \`'G'\` |

\`\`\`go
s := "Gopher"

fmt.Printf("%c %c\\n", s[0], s[len(s)-1]) // G r
fmt.Println(s[0])                         // 71
\`\`\`

## Indexing reads exactly one byte

\`s[i]\` returns a \`byte\`, which is an alias for \`uint8\`. It does not return a string and it does not return a rune. Printing it with \`%c\` writes that one byte to the output. Printing it with \`%d\` or \`fmt.Println\` shows the number.

The index must be in range. \`s[len(s)]\` panics, and so does any negative index. Go does not wrap around and it does not return a zero value for a bad index.

## ASCII is the easy case

For plain ASCII, one byte is one character, so byte offsets and character offsets agree. \`"Gopher"\` is six bytes and six characters, and the table above works exactly as it looks.

## Multi-byte text breaks the shortcut

\`"é"\` is two bytes. \`s[0]\` gives the first byte of the encoding, not the letter. Convert that byte to a string and you get a broken fragment, not \`"é"\`. The same happens with \`"世"\` and with every emoji.

When you need character positions, convert once and index the runes:

\`\`\`go
r := []rune("Gopher")
fmt.Printf("%c\\n", r[0]) // G
\`\`\`

> **Gotcha:** \`string(s[0])\` on a multi-byte string produces a one byte string that is not valid UTF-8. It will print as a replacement character or a question mark depending on the terminal, and the bug looks like a display problem instead of an indexing problem.

The practical rule: index bytes when you are parsing a byte format. Convert to \`[]rune\` when the position is meant to be a character.`,
    exercise: `You are checking an ID formatter that pulls the first and last character out of a short code. The starter already does it.

1. Confirm that \`s[0]\` is the first byte, which is \`G\` in this ASCII string.
2. Confirm that \`s[len(s)-1]\` is the last byte, which is \`r\`. Using \`len(s)\` as the index would panic.
3. Note the \`%c\` verbs. With \`%d\` the same values would print as 71 and 114.
4. Run it and check the line.

\`\`\`
Expected output:
first=G last=r
\`\`\``,
    hints: [
      "The first byte is `s[0]`. The last one is `s[len(s)-1]`, because indexes start at zero.",
      "`%c` prints a byte as a character. `%d` would print its numeric value.",
      "The format string is `\"first=%c last=%c\\n\"`, with `s[0]` and `s[len(s)-1]` as the arguments.",
    ],
    keyTakeaway:
      "Indexing a string returns a `byte`, not a character. That is safe for ASCII and wrong for anything multi-byte, where you should index a `[]rune`.",
    starterCode: `package main

import "fmt"

func main() {
	s := "Gopher"
	fmt.Printf("first=%c last=%c\\n", s[0], s[len(s)-1])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := "Gopher"
	fmt.Printf("first=%c last=%c\\n", s[0], s[len(s)-1])
}
`,
    tests: [
      { id: "t1", description: "Prints first=G last=r", type: "stdout_exact", expected: "first=G last=r" },
    ],
  },
  {
    id: "06-06",
    moduleId: "06-strings-and-runes",
    title: "String Iteration",
    slug: "string-iteration",
    explanationMarkdown: `# String Iteration

You want to count the letters in a comment, or find the position of a symbol. The obvious loop \`for i := 0; i < len(s); i++\` walks bytes. On accented text or emoji it hands you fragments and positions that do not match what the user sees.

| Loop | Unit | What the index means |
| :--- | :--- | :--- |
| \`for i := 0; i < len(s); i++\` | byte | byte position |
| \`for i, r := range s\` | rune | byte position where the rune starts |
| \`for _, r := range s\` | rune | not needed |

\`\`\`go
for i, r := range "Go!" {
    fmt.Printf("%d:%c ", i, r)
}
// 0:G 1:o 2:!
\`\`\`

## range decodes UTF-8 for you

Each step of a \`range\` over a string reads the next UTF-8 sequence, decodes it to a rune, and advances by its width. You get whole characters even when the source mixes scripts or emoji. This is the only loop you should normally use on text.

## The index is a byte offset, not a count

This trips people up. In \`"Gö!"\`, the \`ö\` is two bytes, so the indexes are 0, 1, and 3. There is no index 2 at the character level. The index is useful for slicing the original string at a character boundary, not for counting how many characters you have seen.

\`\`\`go
for i, r := range "Gö!" {
    fmt.Printf("%d:%c ", i, r)
}
// 0:G 1:ö 3:!
\`\`\`

If you need a running character count, keep your own counter:

\`\`\`go
count := 0
for range s {
    count++
}
\`\`\`

## Drop the index when you do not need it

Most of the time you only want the rune. Write \`for _, r := range s\` and the compiler stops complaining about an unused variable. If you only need the count, skip the loop entirely and call \`utf8.RuneCountInString\`.

> **Gotcha:** A byte loop is still correct when you are parsing a byte format, such as base64 or a wire protocol. The rule is about intent, not about banning the loop. If the data is text, range over runes.

The practical rule: \`for _, r := range s\` for text, and a byte loop only when the bytes themselves are the point.`,
    exercise: `A comment sanitizer needs to walk characters, not bytes. The starter prints each rune and its byte position.

1. Predict the three indexes before you run it. All three characters here are ASCII, so each one costs one byte.
2. Confirm that \`%d\` prints the index and \`%c\` prints the rune.
3. Notice the space after each pair and the final \`fmt.Println()\`, which ends the line cleanly.
4. Run it and compare the whole line.

\`\`\`
Expected output:
0:G 1:o 2:!
\`\`\``,
    hints: [
      "`for i, r := range s` gives you the byte offset and the decoded rune on each pass.",
      "`%d:%c ` prints the index, a colon, the character, and a trailing space.",
      "The loop covers `\"Go!\"`, so the pairs are `0:G`, `1:o`, and `2:!`.",
    ],
    keyTakeaway:
      "`for _, r := range s` is the idiomatic way to walk characters. The index from `range` is a byte offset, not a character count.",
    starterCode: `package main

import "fmt"

func main() {
	for i, r := range "Go!" {
		fmt.Printf("%d:%c ", i, r)
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	for i, r := range "Go!" {
		fmt.Printf("%d:%c ", i, r)
	}
	fmt.Println()
}
`,
    tests: [
      { id: "t1", description: "Prints 0:G 1:o 2:!", type: "stdout_contains", expected: "0:G 1:o 2:!" },
    ],
  },
  {
    id: "06-07",
    moduleId: "06-strings-and-runes",
    title: "Runes",
    slug: "runes",
    explanationMarkdown: `# Runes

A single character in Go is not a \`char\`. It is a \`rune\`, and a rune is an \`int32\` holding a Unicode code point. That one choice is why Go handles text from every language without a separate string type.

| Literal | Code point | With \`%c\` | With \`%d\` |
| :--- | :--- | :--- | :--- |
| \`'A'\` | U+0041 | \`A\` | 65 |
| \`'π'\` | U+03C0 | \`π\` | 960 |
| \`'🚀'\` | U+1F680 | \`🚀\` | 128640 |

\`\`\`go
r := 'A'

fmt.Println(r)        // 65
fmt.Printf("%c\\n", r) // A
fmt.Printf("%U\\n", r) // U+0041
\`\`\`

## Single quotes mean a rune

\`'A'\` is a rune literal. \`"A"\` is a string with one byte. \`'ab'\` does not compile, because a rune is one code point and two letters are two of them.

The distinction matters when you pass values around. A function that takes a \`rune\` cannot take a \`string\`, even a one character one. Convert with \`[]rune(s)[0]\` or \`utf8.DecodeRuneInString(s)\`.

## Convert to []rune for safe positions

\`[]rune(s)\` allocates a new slice with one \`int32\` per character. After that, \`len\` is a character count and \`r[i]\` is a character index, so slicing and reversing behave the way a human expects.

\`\`\`go
runes := []rune("π=3.14")

fmt.Println(len(runes))        // 6
fmt.Printf("%c\\n", runes[0])  // π
fmt.Printf("%U\\n", runes[0])  // U+03C0
\`\`\`

The cost is one allocation and four bytes per character. For a short label that is nothing. For a megabyte of text it is real, so convert once and reuse the slice instead of converting inside a loop.

## When the allocation is worth it

- Reversing a string.
- Indexing the same string many times.
- Truncating to a character limit.
- Comparing two strings character by character.

For a single scan, \`for _, r := range s\` gives you runes with no allocation at all.

> **Gotcha:** Converting invalid UTF-8 to \`[]rune\` replaces each bad byte with U+FFFD, the replacement character. Converting back does not restore the original bytes. Validate untrusted input with \`utf8.ValidString\` before you round trip it.

The practical rule: reach for \`[]rune\` when position or count must match characters. Otherwise range over the string and keep the allocation in your pocket.`,
    exercise: `You are building a label that shows the first character of a scientific string and its code point. The starter does the conversion.

1. Count the characters in \`"π=3.14"\` by hand. The π is one character even though it takes two bytes.
2. Read \`len(runes)\` and confirm it counts characters, because \`runes\` is a \`[]rune\`.
3. Check what \`%c\` and \`%U\` each do with \`runes[0]\`.
4. Run it and match the line exactly, including the parentheses.

\`\`\`
Expected output:
count=6 first=π (U+03C0)
\`\`\``,
    hints: [
      "A rune is one Unicode code point, so `[]rune` has one element per character.",
      "`len(runes)` is the character count. `%c` prints the character and `%U` prints `U+` plus the hex value.",
      "The first rune of `\"π=3.14\"` is π at U+03C0, and the string has six characters in total.",
    ],
    keyTakeaway:
      "A `rune` is an `int32` code point. Converting to `[]rune` gives you character-based length and indexing, at the cost of one allocation.",
    starterCode: `package main

import "fmt"

func main() {
	runes := []rune("π=3.14")
	fmt.Printf("count=%d first=%c (%U)\\n", len(runes), runes[0], runes[0])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	runes := []rune("π=3.14")
	fmt.Printf("count=%d first=%c (%U)\\n", len(runes), runes[0], runes[0])
}
`,
    tests: [
      { id: "t1", description: "Prints count=6 first=π (U+03C0)", type: "stdout_exact", expected: "count=6 first=π (U+03C0)" },
    ],
  },
  {
    id: "06-08",
    moduleId: "06-strings-and-runes",
    title: "Bytes",
    slug: "bytes",
    explanationMarkdown: `# Bytes

A request body arrives as bytes, not text. A hash eats bytes. A file you read is bytes. Go has a name for the element: \`byte\`, an alias for \`uint8\` with a value from 0 to 255.

| Conversion | Direction | Copies |
| :--- | :--- | :--- |
| \`[]byte(s)\` | string to bytes | yes |
| \`string(b)\` | bytes to string | yes |
| \`b[i] = 'H'\` | write one byte | no |
| \`len(b)\` | count bytes | no |

\`\`\`go
b := []byte("hello")
b[0] = 'H'

fmt.Println(string(b)) // Hello
\`\`\`

## A byte is a uint8 with a nicer name

\`'H'\` is a rune literal with the value 72. It fits in a \`byte\` because 72 is below 256, so the assignment compiles. \`'世'\` would not fit, and assigning it to a byte is a compile error rather than a silent truncation.

\`byte\` and \`uint8\` are the same type. You can pass a \`byte\` to a function that wants a \`uint8\` with no conversion, and the other way around. The name is there for readability.

## You convert when you need to change something

Strings are immutable, so \`s[0] = 'H'\` does not compile. A \`[]byte\` is a normal slice: you can assign, append, sort, and pass it to code that expects a mutable buffer.

\`\`\`go
s := "hello"
b := []byte(s)
b[0] = 'H'

fmt.Println(s)         // hello, unchanged
fmt.Println(string(b)) // Hello
\`\`\`

## Copy cost is the tradeoff

Both conversions copy the whole buffer. In a hot loop, convert once, do all the edits, and convert back once. If you only need to read, skip the conversion and index the string directly.

Most of the standard library speaks bytes: \`os.ReadFile\`, \`http.Request.Body\`, \`hash.Hash.Write\`, and \`encoding/json\`. Converting at the boundary is normal and cheap enough for one call.

> **Gotcha:** \`[]byte(s)\` gives you a copy. Editing \`b\` does not change \`s\`, and \`string(b)\` takes another copy, so a later edit to \`b\` does not change the string either. Code that expects shared memory will be surprised.

The practical rule: bytes for I/O and mutation, strings for text and keys. Convert at the edges, not in the middle of a loop.`,
    exercise: `You are normalizing the first letter of a command name before it goes into a log. The starter uses a byte slice because the value has to be changed in place.

1. Confirm that \`[]byte("hello")\` produces a copy the program is allowed to modify.
2. Confirm that \`b[0] = 'H'\` replaces one byte and that \`'H'\` fits in a byte.
3. Check the conversion back. \`string(b)\` is what turns the slice into printable text.
4. Run it and compare the line.

\`\`\`
Expected output:
Hello
\`\`\``,
    hints: [
      "A string is immutable, so convert it to `[]byte` before changing anything.",
      "Index the slice and assign a rune constant: `b[0] = 'H'`.",
      "Convert back with `string(b)` and print the result.",
    ],
    keyTakeaway:
      "`byte` is `uint8` with a friendlier name. `[]byte` is mutable, `string` is not, and every conversion copies the whole buffer.",
    starterCode: `package main

import "fmt"

func main() {
	b := []byte("hello")
	b[0] = 'H'
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	b := []byte("hello")
	b[0] = 'H'
	fmt.Println(string(b))
}
`,
    tests: [
      { id: "t1", description: "Prints Hello", type: "stdout_exact", expected: "Hello" },
    ],
  },
  {
    id: "06-09",
    moduleId: "06-strings-and-runes",
    title: "Unicode",
    slug: "unicode",
    explanationMarkdown: `# Unicode

You write a validation rule with \`c >= 'a' && c <= 'z'\`. It passes every English test, then rejects \`"José"\`, \`"Ω"\`, and \`"李"\`. Range checks only know ASCII, and the world does not type ASCII.

| Function | True for |
| :--- | :--- |
| \`unicode.IsLetter\` | letters in any script |
| \`unicode.IsDigit\` | decimal digits in any script |
| \`unicode.IsSpace\` | space, tab, newline, no-break space |
| \`unicode.IsUpper\` | uppercase letters |
| \`unicode.IsLower\` | lowercase letters |
| \`unicode.IsPunct\` | punctuation such as \`.\` and \`,\` |

\`\`\`go
fmt.Println(unicode.IsLetter('π')) // true
fmt.Println(unicode.IsDigit('7'))  // true
fmt.Println(unicode.IsSpace('\\t')) // true
\`\`\`

## The tables are bigger than you think

\`unicode.IsLetter\` is true for Latin, Greek, Cyrillic, Han, Arabic, and every other script in the Unicode tables. \`unicode.IsDigit\` is true for Arabic-Indic \`'٣'\` and Devanagari \`'३'\` as well as \`'3'\`. It follows the Unicode decimal digit category, not the ASCII range.

That is usually what you want for a name field. It is not what you want for a port number.

## Range gives you runes, so the two fit together

\`range\` over a string yields runes, and the \`unicode\` helpers take runes. No conversion is needed.

\`\`\`go
letters, digits := 0, 0

for _, r := range "Go123" {
    switch {
    case unicode.IsLetter(r):
        letters++
    case unicode.IsDigit(r):
        digits++
    }
}
\`\`\`

A byte loop here would be wrong. Splitting a multi-byte character across two iterations would produce two meaningless values, and neither would classify.

## Pin down ASCII when you mean ASCII

Sometimes the rule really is 0 to 9, because the value goes into a protocol field. Then check the range explicitly, or combine the checks: \`unicode.IsDigit(r) && r < 128\`. \`unicode.IsASCII(r)\` tells you whether a rune is in the ASCII range.

> **Gotcha:** \`unicode.IsDigit\` is not the same as "can be parsed by \`strconv.Atoi\`". A string of Arabic-Indic digits is made of digits, but \`Atoi\` will reject it. Classify for display with \`unicode\`, parse with \`strconv\`.

The practical rule: never write \`a-z\` range checks for user-facing text. Use the \`unicode\` tables, and narrow to ASCII only when the format demands it.`,
    exercise: `You are adding a "letters and digits" summary to a username field. The starter walks the runes and counts both.

1. Confirm that the loop ranges over runes, not bytes, so each character is classified once.
2. Read the order of the branches. The \`else if\` means a character is counted once, never twice.
3. Count by hand: two letters and three digits in \`"Go123"\`.
4. Run it and compare the line.

\`\`\`
Expected output:
letters=2 digits=3
\`\`\``,
    hints: [
      "`unicode.IsLetter` and `unicode.IsDigit` both take a rune, and `range` gives you runes.",
      "Use `for _, r := range \"Go123\"` and increment the matching counter inside each branch.",
      "`G` and `o` are letters. `1`, `2`, and `3` are digits, so the totals are 2 and 3.",
    ],
    keyTakeaway:
      "Use the `unicode` package for character classes. Hand-written ASCII ranges reject most of the world's text without warning.",
    starterCode: `package main

import (
	"fmt"
	"unicode"
)

func main() {
	letters, digits := 0, 0
	for _, r := range "Go123" {
		if unicode.IsLetter(r) {
			letters++
		} else if unicode.IsDigit(r) {
			digits++
		}
	}
	fmt.Printf("letters=%d digits=%d\\n", letters, digits)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"unicode"
)

func main() {
	letters, digits := 0, 0
	for _, r := range "Go123" {
		if unicode.IsLetter(r) {
			letters++
		} else if unicode.IsDigit(r) {
			digits++
		}
	}
	fmt.Printf("letters=%d digits=%d\\n", letters, digits)
}
`,
    tests: [
      { id: "t1", description: "Prints letters=2 digits=3", type: "stdout_exact", expected: "letters=2 digits=3" },
    ],
  },
  {
    id: "06-10",
    moduleId: "06-strings-and-runes",
    title: "UTF-8 Encoding",
    slug: "utf-8-encoding",
    explanationMarkdown: `# UTF-8 Encoding

You accept a display name, a header, or a query parameter from outside. Before you store it, you want to know the bytes are valid UTF-8. Go ships the check in the standard library, and it costs one pass over the input.

| Character | Bytes | Hex |
| :--- | :--- | :--- |
| \`A\` | 1 | \`41\` |
| \`π\` | 2 | \`CF 80\` |
| \`世\` | 3 | \`E4 B8 96\` |
| \`🚀\` | 4 | \`F0 9F 9A 80\` |

\`\`\`go
s := "世界"

fmt.Println(utf8.ValidString(s)) // true

r, size := utf8.DecodeRuneInString(s)
fmt.Printf("%c %d\\n", r, size) // 世 3
\`\`\`

## One encoding, variable width

UTF-8 uses one byte for ASCII and two to four bytes for everything else. The first byte tells you how many bytes follow. Because of that, byte N is not character N, and you cannot jump to a character without walking the ones before it.

That is the tradeoff UTF-8 makes: compact storage for English, no fixed-width indexing. Go accepts it because network traffic and source code are mostly ASCII, and the memory saving is real.

## ValidString answers one question

\`utf8.ValidString(s)\` returns a bool. It does not return an error, and it does not tell you where the problem is. An empty string is valid.

Use it at the boundary: after reading a file, before storing user input, before putting bytes into JSON. Once the value is inside your program and typed as a string, Go will not stop you from holding invalid bytes. The type does not enforce the encoding.

## DecodeRuneInString tells you the width

\`r, size := utf8.DecodeRuneInString(s)\` decodes the first rune and reports how many bytes it used. You can then advance by \`size\` and decode the next one. On invalid input it returns \`utf8.RuneError\` and a size of 1, which is how a manual decoder makes progress instead of looping forever.

> **Gotcha:** \`range\` over a string and \`fmt.Print\` both replace invalid bytes with U+FFFD, the replacement character. The output looks like a display bug, but the bytes were wrong on the way in. Validate at the edge so the corruption does not travel.

The practical rule: treat UTF-8 validity as input validation, not as something the string type will handle for you.`,
    exercise: `A filename arrives from an upload form and you want to confirm it is valid UTF-8 before writing it to disk. The starter also measures the first character.

1. Confirm that \`"世界"\` is valid UTF-8. Every character here is a normal three byte sequence.
2. Read \`DecodeRuneInString\` and note the two return values: the rune and its byte width.
3. Check that the printed width is 3. That is the size of 世, not the size of the whole string.
4. Run it and match the line.

\`\`\`
Expected output:
valid=true first=世 bytes=3
\`\`\``,
    hints: [
      "`utf8.ValidString` returns a bool, so it drops straight into a `%v` verb.",
      "`utf8.DecodeRuneInString` returns the rune and the number of bytes it occupied.",
      "The first character is 世, encoded in three bytes, so the line ends with `bytes=3`.",
    ],
    keyTakeaway:
      "UTF-8 is one to four bytes per character. `utf8.ValidString` checks untrusted input, and `DecodeRuneInString` gives you the rune plus its width.",
    starterCode: `package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "世界"
	r, size := utf8.DecodeRuneInString(s)
	fmt.Printf("valid=%v first=%c bytes=%d\\n", utf8.ValidString(s), r, size)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "世界"
	r, size := utf8.DecodeRuneInString(s)
	fmt.Printf("valid=%v first=%c bytes=%d\\n", utf8.ValidString(s), r, size)
}
`,
    tests: [
      { id: "t1", description: "Prints valid=true first=世 bytes=3", type: "stdout_exact", expected: "valid=true first=世 bytes=3" },
    ],
  },
  {
    id: "06-11",
    moduleId: "06-strings-and-runes",
    title: "String Conversion",
    slug: "string-conversion",
    explanationMarkdown: `# String Conversion

You have a status code in an \`int\` and a JSON field that needs a string. \`string(200)\` looks right. It produces \`"È"\`, because Go reads the integer as a Unicode code point. This conversion catches almost everyone once.

| Call | Result | Why |
| :--- | :--- | :--- |
| \`string(65)\` | \`"A"\` | code point 65 |
| \`string(rune(65))\` | \`"A"\` | same thing, explicit |
| \`strconv.Itoa(65)\` | \`"65"\` | decimal digits |
| \`fmt.Sprint(65)\` | \`"65"\` | default formatting |

\`\`\`go
fmt.Println(string(65))         // A
fmt.Println(strconv.Itoa(65))   // 65
\`\`\`

## string(int) means code point

A conversion from an integer to a string is defined as "take this number as a Unicode code point and encode it as UTF-8". It is not a number formatter. \`string(200)\` is \`"È"\`, and \`string(0x1F680)\` is the rocket.

This is rarely what you want. The compiler will not stop you, but \`go vet\` flags \`string(int)\` because the mistake is so common. If you truly want the character, write \`string(rune(n))\` so the intent is visible.

## Itoa and Atoi are the pair

\`strconv.Itoa\` means integer to ASCII. It takes an \`int\` and returns its decimal digits. \`strconv.Atoi\` does the reverse and returns an error when the text is not a number.

\`\`\`go
n, err := strconv.Atoi("42")
if err != nil {
    log.Fatal(err)
}
fmt.Println(n) // 42
\`\`\`

For bases other than ten, use \`strconv.FormatInt(n, 16)\` and \`strconv.ParseInt(s, 16, 64)\`.

## Sprintf when you are already formatting

If the number is part of a larger line, \`fmt.Sprintf("port=%d", 8080)\` avoids a separate conversion and reads clearly. \`strconv.Itoa\` is faster for a bare number, but both are fine outside a hot loop.

One more trap in the same area: \`fmt.Sprintf("%s", 65)\` prints \`%!s(int=65)\`, because \`%s\` wants a string and the formatter will not convert for you. Pick the verb that matches the type, or convert the value first.

> **Gotcha:** \`string(65.0)\` does not compile, because a float is not an integer type. Floats need \`strconv.FormatFloat\` or \`fmt.Sprintf("%f", v)\`. Only integer conversions carry the code point trap.

The practical rule: \`strconv.Itoa\` for numbers as text, \`string(rune(n))\` only when you mean the character.`,
    exercise: `You are writing a small demo for a code review about a bug someone shipped with \`string(200)\`. The starter shows both conversions side by side.

1. Confirm that \`string(rune(65))\` is the letter A, because 65 is the code point for uppercase A.
2. Confirm that \`strconv.Itoa(65)\` produces the two characters \`6\` and \`5\`.
3. Note why the explicit \`rune\` cast is in the first line. It tells the reader the code point was intended.
4. Run it and match both lines.

\`\`\`
Expected output:
rune: A
decimal: 65
\`\`\``,
    hints: [
      "Converting an integer to a string treats it as a Unicode code point, not as digits.",
      "`strconv.Itoa` is the integer to decimal string function.",
      "`string(rune(65))` is `A`. `strconv.Itoa(65)` is `65`.",
    ],
    keyTakeaway:
      "`string(int)` means code point, not decimal. Use `strconv.Itoa` or `fmt.Sprintf` when you want the digits.",
    starterCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	fmt.Println("rune:", string(rune(65)))
	fmt.Println("decimal:", strconv.Itoa(65))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	fmt.Println("rune:", string(rune(65)))
	fmt.Println("decimal:", strconv.Itoa(65))
}
`,
    tests: [
      { id: "t1", description: "Prints rune: A and decimal: 65", type: "stdout_contains", expected: "rune: A\ndecimal: 65" },
    ],
  },
  {
    id: "06-12",
    moduleId: "06-strings-and-runes",
    title: "The strings Package",
    slug: "strings-package",
    explanationMarkdown: `# The strings Package

A config value arrives as \`"  go,rust,zig  "\` and you need three clean tags. You could write the trimming and splitting by hand. The \`strings\` package already has every piece, tested and fast.

| Function | Does |
| :--- | :--- |
| \`strings.TrimSpace\` | removes leading and trailing whitespace |
| \`strings.Split\` | cuts on a separator, keeps empty fields |
| \`strings.Fields\` | splits on runs of whitespace, drops empties |
| \`strings.Join\` | glues a slice with a separator |
| \`strings.Contains\` | reports whether a substring is present |
| \`strings.HasPrefix\` | checks the start |
| \`strings.Index\` | byte position, or -1 |
| \`strings.Cut\` | splits at the first match into before, after, found |

\`\`\`go
raw := "  go,rust,zig  "

parts := strings.Split(strings.TrimSpace(raw), ",")
fmt.Println(strings.Join(parts, " | ")) // go | rust | zig
\`\`\`

## Trim before you split

Leading and trailing spaces become part of the first and last fields. \`"  go"\` split on a comma is one field with two leading spaces, and no amount of joining removes them.

\`TrimSpace\` removes spaces, tabs, newlines, and carriage returns from both ends. \`Trim\` takes a cutset of characters. \`TrimPrefix\` and \`TrimSuffix\` remove one exact string and only once.

## Split keeps empty fields, Fields does not

\`strings.Split("a,,b", ",")\` returns three elements, and the middle one is empty. That is correct for CSV, where an empty field is data. It is usually wrong for user input, where repeated separators are noise.

\`strings.Fields(" a  b ")\` returns two elements and splits on any run of whitespace. Use it for command lines and tags.

## Joining is the reverse, and it is cheap

\`strings.Join\` walks the slice, sums the lengths, allocates once, and fills the buffer. That is linear and hard to beat by hand. For a large number of pieces, \`strings.Builder\` gives you the same result with more control.

> **Gotcha:** \`strings.Split(s, "")\` splits into UTF-8 characters, not bytes. That is a handy trick for short strings, but \`[]rune(s)\` says the same thing more clearly and makes the cost visible.

The practical rule: trim the input, split on a real separator, and join once. Reach for a manual loop only when the library function does not fit the data.`,
    exercise: `You are parsing a list of build tags from an environment variable. The value has padding on both ends and no spaces around the commas. The starter cleans it up.

1. Confirm what \`TrimSpace\` removes, and why doing it first matters for the first and last tags.
2. Count the three fields after the split. The commas are the only separator, so no empty pieces appear.
3. Confirm that \`Join\` puts \` | \` between the pieces, with a space on each side.
4. Run it and match the line.

\`\`\`
Expected output:
go | rust | zig
\`\`\``,
    hints: [
      "`TrimSpace` removes leading and trailing whitespace. It does not touch the inside of the string.",
      "`strings.Split(trimmed, \",\")` returns a `[]string`, and `strings.Join` takes that slice plus a separator.",
      "Join the three parts with `\" | \"`, which includes the spaces around the bar.",
    ],
    keyTakeaway:
      "`TrimSpace`, `Split`, `Join`, and `Cut` cover most everyday string work. Check what the package already offers before writing a loop.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	raw := "  go,rust,zig  "
	parts := strings.Split(strings.TrimSpace(raw), ",")
	fmt.Println(strings.Join(parts, " | "))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	raw := "  go,rust,zig  "
	parts := strings.Split(strings.TrimSpace(raw), ",")
	fmt.Println(strings.Join(parts, " | "))
}
`,
    tests: [
      { id: "t1", description: "Prints go | rust | zig", type: "stdout_exact", expected: "go | rust | zig" },
    ],
  },
  {
    id: "06-13",
    moduleId: "06-strings-and-runes",
    title: "The strconv Package",
    slug: "strconv-package",
    explanationMarkdown: `# The strconv Package

An environment variable, a query parameter, and a config file all arrive as text. \`PORT=8080\` is the string \`"8080"\`. To use it you must parse it, and parsing can fail, so the API makes you handle that.

| Function | From | To |
| :--- | :--- | :--- |
| \`Atoi\` | \`string\` | \`int\`, \`error\` |
| \`Itoa\` | \`int\` | \`string\` |
| \`ParseInt\` | \`string\`, base, bits | \`int64\`, \`error\` |
| \`ParseFloat\` | \`string\`, bits | \`float64\`, \`error\` |
| \`ParseBool\` | \`string\` | \`bool\`, \`error\` |
| \`FormatInt\` | \`int64\`, base | \`string\` |

\`\`\`go
n, err := strconv.Atoi("42")
if err != nil {
    log.Fatal(err)
}

fmt.Println(n) // 42
\`\`\`

## Atoi is the short one

\`Atoi\` is \`ParseInt(s, 10, 0)\` with the result narrowed to \`int\`. On failure it returns zero and a non-nil error. The zero is not a fallback you should quietly use, because zero is also a valid port number.

The name means ASCII to integer. \`Itoa\` is the reverse: integer to ASCII.

## Ignoring the error is a bug waiting

\`n, _ := strconv.Atoi(input)\` looks tidy until someone sends \`"abc"\` and your server starts on port 0. Decide what a bad value means before you parse:

\`\`\`go
port, err := strconv.Atoi(os.Getenv("PORT"))
if err != nil {
    port = 8080
}
\`\`\`

A default is fine. Silently accepting zero is not.

## ParseBool accepts more than true and false

\`ParseBool\` accepts \`1\`, \`t\`, \`T\`, \`TRUE\`, \`true\`, \`True\` and the matching false forms. That flexibility is useful for config files and surprising for strict APIs. If the contract says only \`"true"\` and \`"false"\`, compare the string yourself.

\`ParseInt\` takes a base from 2 to 36 and a bit size. \`ParseFloat\` takes 32 or 64. Both return the widest type, so cast after you have checked the error.

> **Gotcha:** \`Atoi(" 42")\` fails. So does \`Atoi("42 ")\` and \`Atoi("+ 1")\`. Trim user input first, and remember that a value from a URL may arrive with encoded spaces.

The practical rule: parse at the edge, handle the error on the next line, and never let a bad string turn into a silent zero.`,
    exercise: `You are loading two settings from environment variables: a port and a debug flag. The starter parses both and stops on a bad port.

1. Follow the \`Atoi\` call and note the two values it returns.
2. Read the error check. \`panic(err)\` is acceptable in a small main, because there is no sensible recovery.
3. Read the \`ParseBool\` line and note that its error is discarded. For a hard-coded \`"true"\` that is safe.
4. Run it and match the line.

\`\`\`
Expected output:
n=42 ok=true
\`\`\``,
    hints: [
      "`strconv.Atoi` returns the number and an error. Check the error before using the number.",
      "`strconv.ParseBool(\"true\")` returns `true` and a nil error.",
      "The format string prints `n` with `%d` and `ok` with `%v`, giving `n=42 ok=true`.",
    ],
    keyTakeaway:
      "`strconv` parsing always returns an error you must handle. A failed parse gives zero, and zero is often a valid value, so never ignore it.",
    starterCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	n, err := strconv.Atoi("42")
	if err != nil {
		panic(err)
	}
	ok, _ := strconv.ParseBool("true")
	fmt.Printf("n=%d ok=%v\\n", n, ok)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strconv"
)

func main() {
	n, err := strconv.Atoi("42")
	if err != nil {
		panic(err)
	}
	ok, _ := strconv.ParseBool("true")
	fmt.Printf("n=%d ok=%v\\n", n, ok)
}
`,
    tests: [
      { id: "t1", description: "Prints n=42 ok=true", type: "stdout_exact", expected: "n=42 ok=true" },
    ],
  },
  {
    id: "06-14",
    moduleId: "06-strings-and-runes",
    title: "The bytes Package",
    slug: "bytes-package",
    explanationMarkdown: `# The bytes Package

You are assembling an HTTP request body or capturing command output, and you do not want a string in the middle. The \`bytes\` package gives you the same tools as \`strings\`, plus a buffer that grows as you write.

| Type or function | Does |
| :--- | :--- |
| \`bytes.Contains\` | substring check on \`[]byte\` |
| \`bytes.HasPrefix\` | checks the start |
| \`bytes.Split\` | cuts on a separator |
| \`bytes.Join\` | glues slices |
| \`bytes.TrimSpace\` | removes surrounding whitespace |
| \`bytes.Buffer\` | growable read and write buffer |

\`\`\`go
var buf bytes.Buffer

buf.WriteString("GET ")
buf.WriteString("/health")

fmt.Println(buf.String()) // GET /health
\`\`\`

## bytes is strings for slices

Every \`strings\` function that takes a string has a \`bytes\` twin that takes \`[]byte\`. The behaviour is the same. The difference is that \`bytes\` avoids converting your data to a string and back.

That matters when the data came from the network. A body is already \`[]byte\`, so checking \`bytes.Contains(body, []byte("error"))\` costs nothing extra.

## Buffer is a growable byte slice with methods

\`bytes.Buffer\` starts empty and grows on demand. The zero value is ready, like \`strings.Builder\`.

- \`WriteString\` appends text without converting it first.
- \`WriteByte\` appends one byte.
- \`String\` returns a copy as a string.
- \`Bytes\` returns the live slice.
- \`Len\` reports how many bytes are buffered.
- \`Reset\` empties it so you can reuse the allocation.

## Buffer is an io.Reader and an io.Writer

This is the reason it exists. \`*bytes.Buffer\` satisfies both interfaces, so you can hand it to anything that expects a stream: \`http.NewRequest\`, \`io.Copy\`, \`json.NewEncoder\`, \`gzip.NewWriter\`. No temporary files, no string conversions.

> **Gotcha:** \`Bytes()\` returns the buffer's own slice, not a copy. If you keep that slice and then write more into the buffer, the slice can change under you or share memory with the new data. Use \`String()\` when you need a stable value, and \`Bytes()\` only for an immediate read.

The practical rule: \`[]byte\` for I/O, \`bytes.Buffer\` when you are building or reading a stream, and a string only at the point where a human or a string API needs one.`,
    exercise: `You are building a raw HTTP request line in memory so a test can inspect it. The starter writes two pieces into a buffer.

1. Confirm that \`var buf bytes.Buffer\` needs no constructor, because the zero value is usable.
2. Follow the two writes. The space after \`GET\` is part of the first piece, not a separator added by the buffer.
3. Confirm that \`String()\` is called once, after both writes.
4. Run it and match the line.

\`\`\`
Expected output:
GET /health
\`\`\``,
    hints: [
      "`bytes.Buffer` works from its zero value, so `var buf bytes.Buffer` is enough.",
      "`WriteString` appends exactly the text you give it. It adds no spaces or separators.",
      "The first write ends with a space and the second starts with a slash, so the line is `GET /health`.",
    ],
    keyTakeaway:
      "`bytes.Buffer` is an in-memory `io.Reader` and `io.Writer`. It is the right tool for building request bodies and capturing streamed output.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
)

func main() {
	var buf bytes.Buffer
	buf.WriteString("GET ")
	buf.WriteString("/health")
	fmt.Println(buf.String())
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
)

func main() {
	var buf bytes.Buffer
	buf.WriteString("GET ")
	buf.WriteString("/health")
	fmt.Println(buf.String())
}
`,
    tests: [
      { id: "t1", description: "Prints GET /health", type: "stdout_exact", expected: "GET /health" },
    ],
  },
  {
    id: "06-15",
    moduleId: "06-strings-and-runes",
    title: "String Formatting",
    slug: "string-formatting",
    explanationMarkdown: `# String Formatting

A log line is half fixed text and half values. You need the latency to keep two decimals, the string to keep its quotes so you can see trailing spaces, and the whole thing to be one line. \`fmt\` verbs give you all of that.

| Verb | Prints | Example |
| :--- | :--- | :--- |
| \`%v\` | default form | \`42\` |
| \`%+v\` | struct with field names | \`{Name:Ada Age:36}\` |
| \`%#v\` | Go syntax | \`main.User{Name:"Ada"}\` |
| \`%T\` | type | \`int\` |
| \`%q\` | quoted string | \`"go"\` |
| \`%d\` | integer | \`42\` |
| \`%s\` | string | \`go\` |
| \`%.2f\` | float, two decimals | \`3.14\` |
| \`%t\` | bool | \`true\` |
| \`%c\` | rune as a character | \`A\` |
| \`%U\` | code point | \`U+0041\` |
| \`%%\` | a literal percent sign | \`%\` |

\`\`\`go
out := fmt.Sprintf("%s:%d (%.1f%%)", "api", 8080, 99.5)

fmt.Println(out) // api:8080 (99.5%)
\`\`\`

## Width and precision are part of the verb

\`%8.2f\` means a field at least eight characters wide with two decimals. \`%-10s\` left-aligns a string in a ten character field. \`%08d\` pads with zeros instead of spaces. These are useful in tables and fixed-width logs, and easy to overdo.

Width is a minimum, not a maximum. A longer value is printed in full, which is why formatted tables break when a name gets too long.

## Sprintf returns, Printf writes

\`fmt.Printf\` writes to standard output and returns the byte count and an error. \`fmt.Sprintf\` returns the string and lets you store it, compare it, or send it somewhere else. Same verbs, different destination.

For errors, prefer \`fmt.Errorf\` with the \`%w\` verb when you want to wrap:

\`\`\`go
return fmt.Errorf("parse config: %w", err)
\`\`\`

## %q shows you what you cannot see

A string with a trailing space and a string without one look identical in a log. \`%q\` wraps the value in quotes and escapes the invisible parts, so \`"go "\` and \`"go"\` stop being twins. Use it in error messages and test failures, where the difference is the whole point.

> **Gotcha:** A mismatch between the format string and the arguments does not fail the build. It shows up in the output as \`%!d(MISSING)\` or \`%!(EXTRA int=5)\`. Those markers are the formatter telling you what went wrong, so read them instead of guessing.

The practical rule: use the narrowest verb that shows the value correctly. \`%v\` is fine in a debug line, but \`%d\`, \`%s\`, and \`%.2f\` make the output stable.`,
    exercise: `You are formatting a service address for a status page. The value includes a percentage with one decimal place. The starter builds the whole line with \`Sprintf\`.

1. Confirm that \`%s\` takes the service name and \`%d\` takes the port.
2. Work out the percentage. \`0.995 * 100\` is \`99.5\`, and \`%.1f\` prints one decimal.
3. Note the \`%%\` at the end. A single \`%\` would start a verb, so the literal sign has to be doubled.
4. Run it and match the line.

\`\`\`
Expected output:
api:8080 (99.5%)
\`\`\``,
    hints: [
      "`Sprintf` takes the format string first, then one argument per verb in order.",
      "`%.1f` prints a float with exactly one digit after the decimal point.",
      "Use `%%` for the literal percent sign, and multiply `0.995` by `100` before formatting.",
    ],
    keyTakeaway:
      "`fmt.Sprintf` builds a string and `fmt.Printf` writes it. Match one argument to each verb, and write `%%` when you want a literal percent sign.",
    starterCode: `package main

import "fmt"

func main() {
	out := fmt.Sprintf("%s:%d (%.1f%%)", "api", 8080, 0.995*100)
	fmt.Println(out)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	out := fmt.Sprintf("%s:%d (%.1f%%)", "api", 8080, 0.995*100)
	fmt.Println(out)
}
`,
    tests: [
      { id: "t1", description: "Prints api:8080 (99.5%)", type: "stdout_exact", expected: "api:8080 (99.5%)" },
    ],
  },
];
