import type { Lesson } from "@/types/curriculum";

export const MODULE_06_LESSONS: Lesson[] = [
  {
    id: "06-01",
    moduleId: "06-strings-and-runes",
    title: "String Declaration",
    slug: "string-declaration",
    explanationMarkdown: `# String Declaration

A string literal is text written directly in your code. Go has two forms: an interpreted string and a raw string. Use the interpreted form when the text needs escape sequences. Use the raw form when the text has many backslashes or quotes. An escape sequence is a backslash plus a character. The compiler replaces it with one byte or one code point. A code point is the Unicode number for a character.

| Form | Delimiters | Processes escapes | Spans lines |
| :--- | :--- | :--- | :--- |
| Interpreted | \`"..."\` | yes | no |
| Raw | backticks | no | yes |

\`\`\`go
quoted := "C:\\\\go\\\\bin" // every backslash doubled
raw := \`C:\\go\\bin\`        // written once, kept as is
\`\`\`

## What a quoted string is

Inside double quotes, a backslash starts an escape sequence. The compiler turns it into one byte or one code point.

| Escape | Produces |
| :--- | :--- |
| \`\\n\` | newline |
| \`\\t\` | tab |
| \`\\"\` | a double quote |
| \`\\\\\` | one backslash |
| \`\\u00e9\` | é |

Any other character after a backslash is a compile error. \`"C:\\go\\bin"\` fails. \`\\g\` is not a valid escape. The error message is "unknown escape sequence". You will meet this message more than once.

## What a raw string is

A raw string starts and ends with a backtick. Nothing inside is special. Backslashes, quotes, and line breaks pass through unchanged. Use raw strings for regex, SQL, and JSON. A regex is a pattern that describes text to search for. SQL is the language you use to ask a database for data.

\`\`\`go
pattern := \`^\\d{3}-\\d{4}$\`
query := \`SELECT id, name
FROM users
WHERE active = true\`
\`\`\`

The regex holds one backslash for each \`\\d\`. In a quoted string you would write \`\\\\d\`. The SQL keeps its real line breaks. You can read the query as you would read it in a database console.

## Which form to use

- Paths and anything from Windows: raw.
- SQL or JSON that spans lines: raw.
- A sentence with a quote and no backslashes: quoted. \`"He said \\"hi\\""\` reads fine.
- A value that must contain a backtick: quoted. Type the backtick as an ordinary character.

> **Gotcha:** A raw string cannot contain a backtick. An escaped backtick does not work either. A raw string also keeps your indentation. A SQL block inside a function carries its leading spaces into the query string. Some databases ignore those spaces. Some tests do not.

Start with double quotes. Switch to backticks when you start doubling backslashes.`,
    exercise: `The starter code is already written. Do not type it again.

1. Read the \`greeting\` line. It uses double quotes and contains no escape sequences. Decide what prints before you run anything.
2. Read the \`raw\` line. It uses backticks. The value is a Windows path with two backslashes. Decide whether either backslash is removed.
3. Run the program. Compare both lines with the output below.

\`\`\`
Expected output:
Hello, Go
C:\\go\\bin
\`\`\``,
    hints: [
      "Use double quotes for escapes. Use backticks for text with many backslashes.",
      "Nothing in `greeting` needs an escape. It prints exactly as typed.",
      "The raw string keeps both backslashes. The second line is `C:\\go\\bin`.",
    ],
    keyTakeaway:
      "Use double quotes for escapes like `\\n` and `\\t`, and backticks for paths, regex, and SQL, so you do not double every backslash.",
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

A string is a sequence of bytes. Go lets you compare strings and slice them. To slice a string is to take a part of it. You write the part as \`s[a:b]\`.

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

## How equality and order work

\`==\` asks whether two strings hold the same bytes. It does not ask whether they are the same variable. Two strings built in different places with the same content are equal.

Order is byte order. Byte order matches the alphabet for plain ASCII. ASCII is the standard set of English letters, digits, and symbols. Each ASCII character is one byte. Order is case sensitive. Case sensitive means \`A\` and \`a\` are different. Every uppercase letter sorts before every lowercase letter. \`"Z" < "a"\` is \`true\`. For a human-friendly comparison, lower both sides first. Or use \`strings.EqualFold\` for an equality check that ignores case.

## How slicing works

\`s[a:b]\` keeps bytes from index \`a\` up to but not including \`b\`. The range is half open. Half open means the start is included and the end is not. \`s[0:5]\` gives five bytes, not six. An omitted bound defaults to the start or the end of the string.

The bounds must satisfy \`0 <= a <= b <= len(s)\`. If you break this rule, the program panics at run time. Panics means the program stops with an error. A negative index does not wrap around. It fails.

Slicing does not copy. The new string shares the same read-only bytes. Read-only means you cannot change those bytes through the string. Slicing is cheap because no copy is made.

## Strings do not change in place

Strings are immutable. Immutable means you cannot change a string after you create it. There is no \`s[0] = 'X'\`. That line does not compile. To change a string, build a new one:

\`\`\`go
s := "level"
s = "L" + s[1:] // "Level"
\`\`\`

> **Gotcha:** Byte offsets are not character offsets. \`s[0:1]\` on \`"é"\` returns one byte of a two byte character. The result is not valid UTF-8. UTF-8 is the encoding Go uses for text. Slice text only when you know every character is a single byte. Or slice a \`[]rune\` instead. A rune is one Unicode code point.

Compare with \`==\`. Slice with half-open bounds. Remember that every offset counts bytes.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that \`"go" == "go"\` compares content, not identity. Content means the bytes in the string. Identity means the same variable.
2. Confirm that \`"alpha" < "beta"\` is \`true\`. Note that the comparison is case sensitive. Case sensitive means \`A\` and \`a\` are different.
3. Check the slice. \`s[0:5]\` on \`"LevelUpGo"\` stops before index 5. Index 5 is not included.
4. Run the program. Match all three lines.

\`\`\`
Expected output:
equal: true
order: true
slice: Level
\`\`\``,
    hints: [
      "Use `==` to compare strings. It compares the bytes the strings hold.",
      "`s[0:5]` takes indexes 0 through 4. The upper bound is excluded.",
      "Print with `fmt.Println(\"equal:\", \"go\" == \"go\")`. Print each result on its own line.",
    ],
    keyTakeaway:
      "String equality compares content, order compares bytes, and `s[a:b]` excludes the end index, and slicing shares bytes with no copy.",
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

To concatenate strings is to join them into one string. You use the \`+\` operator for two or three fixed pieces. Inside a loop, \`+\` and \`+=\` copy the string again and again. The work grows fast. Use \`strings.Builder\` in a loop instead. An allocation is memory taken for a new string.

| Method | Use it for | Cost |
| :--- | :--- | :--- |
| \`a + b\` | two or three fixed pieces | one new string |
| \`+=\` in a loop | almost never | copies everything so far |
| \`fmt.Sprintf\` | mixing values and labels | parsing the format |
| \`strings.Builder\` | loops and large output | grows in advance, so most writes need no copy |

\`\`\`go
name := "Level" + "Up" + "Go"
fmt.Println(name) // LevelUpGo
\`\`\`

## How \`+\` works

Strings are immutable. Immutable means you cannot change a string after you create it. \`a + b\` cannot extend \`a\`. Go allocates a new buffer. It copies both sides into the buffer. It returns the new string. For a fixed join this is what you want: one allocation, one line of code.

## Why \`+=\` in a loop is slow

This code looks harmless:

\`\`\`go
out := ""
for _, w := range words {
    out += w + ","
}
\`\`\`

On the first pass Go copies 0 bytes. Then it copies 2 bytes, then 4, then 6, and so on. After N words, the total copied is proportional to N squared. Proportional to N squared means the work grows with the square of the input size. Ten thousand short words is fine. A million words is not. The slowdown appears suddenly because the cost grows faster than the input.

## How \`strings.Builder\` works

A \`strings.Builder\` keeps a byte slice. A slice is part of an array. The Builder appends to the slice. It grows the slice in advance. Most writes need no copy. The whole loop is linear. Linear means the work grows in proportion to the input size.

\`\`\`go
var b strings.Builder

for _, w := range words {
    b.WriteString(w)
    b.WriteByte(',')
}

out := b.String()
\`\`\`

The zero value is ready to use. The zero value is the value a variable has before you set it. \`var b strings.Builder\` is enough. Call \`String()\` once at the end. If you know the size in advance, \`b.Grow(n)\` saves a reallocation. A reallocation is a new allocation because the buffer ran out of room.

> **Gotcha:** Do not copy a Builder after its first write. Copying the struct copies the slice header. Both copies then write into the same buffer. Pass \`*strings.Builder\` to functions. Never store a Builder by value in a struct you copy.

Use \`+\` for a fixed handful of pieces. Use \`strings.Builder\` as soon as a loop is involved.`,
    exercise: `The starter code is already written. Do not type it again.

1. Note why \`var b strings.Builder\` needs no constructor call. A constructor is a function that creates a value. The zero value is ready to use.
2. Follow the three \`WriteString\` calls. Confirm the order of the pieces.
3. Confirm that \`String()\` is called once, at the end. It is not called inside the sequence.
4. Run the program. Check the exact line.

\`\`\`
Expected output:
Go Rocks
\`\`\``,
    hints: [
      "Use `strings.Builder`. Its zero value is usable, so `var b strings.Builder` is enough.",
      "Each `WriteString` appends at the current end. Nothing is inserted between calls.",
      "Call `b.String()` once after the last write. Then print the result: `fmt.Println(b.String())`.",
    ],
    keyTakeaway:
      "Use `+` for a fixed join, and use `strings.Builder` in a loop so the work grows in proportion to the input, not with its square.",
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

\`len(s)\` returns the number of bytes in a string. It does not return the number of characters. A rune is one Unicode code point. One rune is usually one character that a person sees.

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

## What \`len\` counts

A Go string is a byte slice. The bytes are usually UTF-8. UTF-8 is the encoding Go uses for text. Each character takes one to four bytes. \`len(s)\` reads the slice length. It is constant time. Constant time means the result takes the same time for any string length. \`len\` is exact about storage. Use \`len\` for a buffer, a socket, or a database \`BLOB\`. A socket is a connection for sending data. A \`BLOB\` is database storage for raw bytes.

## What \`utf8.RuneCountInString\` counts

\`utf8.RuneCountInString(s)\` walks the bytes. It decodes each UTF-8 sequence. To decode is to turn bytes into a code point. The function counts code points. It is linear in the length of the string. Linear means the work grows in proportion to the length. There is no stored character count to read.

If the string contains invalid UTF-8, each bad byte counts as one rune. Invalid UTF-8 means bytes that are not a correct UTF-8 encoding. The function does not return an error. Use \`utf8.ValidString\` first when the input came from outside your program.

## Which number a limit needs

- A limit on characters a person sees: runes.
- A limit on bytes sent over the network: bytes.
- A database column: read the documentation. MySQL \`VARCHAR(20)\` counts characters when the character set is utf8mb4. A \`BLOB\` limit counts bytes.
- A truncation: never cut with \`s[:20]\`. That can slice a rune in half. Convert with \`[]rune(s)\` first. Or walk with \`utf8.DecodeRuneInString\`.

Put the unit in the variable name when it is not obvious. \`maxNameRunes\` and \`maxBodyBytes\` say which unit the limit uses. The names cost nothing. They stop the next reader from guessing.

> **Gotcha:** \`len\` is not a character count. \`cap\` does not exist for strings. If a user interface counter uses \`len\`, one emoji costs four. The counter jumps by four with no visible typing.

Ask what the limit is really about. Use bytes for storage and transport. Transport means sending data. Use runes for what a person sees.`,
    exercise: `The starter code is already written. Do not type it again.

1. Count the bytes in \`"Go🚀"\` by hand. The rocket is a four byte character.
2. Count the characters. The rocket is one rune.
3. Read the format string. Confirm which call feeds \`bytes\` and which call feeds \`runes\`.
4. Run the program. Compare the output.

\`\`\`
Expected output:
bytes=6 runes=3
\`\`\``,
    hints: [
      "Use `len(s)` for the byte count. It does not decode anything.",
      "Use `utf8.RuneCountInString(s)` from `unicode/utf8` for the character count.",
      "The line is `fmt.Printf(\"bytes=%d runes=%d\\n\", len(s), utf8.RuneCountInString(s))`.",
    ],
    keyTakeaway:
      "`len(s)` counts UTF-8 bytes in constant time, and `utf8.RuneCountInString(s)` counts the characters a person sees.",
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

\`s[i]\` reads one byte from a string. It returns a \`byte\`, not a character. A \`byte\` is an alias for \`uint8\`. An alias is a second name for the same type.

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

## How indexing works

\`s[i]\` returns a \`byte\`. It does not return a string. It does not return a rune. A rune is one Unicode code point. Printing the byte with \`%c\` writes that byte to the output. Printing it with \`%d\` or \`fmt.Println\` shows the number.

The index must be in range. \`s[len(s)]\` panics. Panics means the program stops with an error. Any negative index panics too. Go does not wrap around. It does not return a zero value for a bad index.

## The ASCII case

ASCII is the standard set of English letters, digits, and symbols. Each ASCII character is one byte. For ASCII, one byte is one character. Byte offsets and character offsets agree. \`"Gopher"\` is six bytes and six characters.

## The multi-byte case

Some characters take more than one byte. \`"é"\` is two bytes. \`s[0]\` gives the first byte of the encoding. It does not give the letter. Convert that byte to a string and you get a broken fragment. You do not get \`"é"\`. The same happens with \`"世"\` and with every emoji.

When you need character positions, convert once and index the runes:

\`\`\`go
r := []rune("Gopher")
fmt.Printf("%c\\n", r[0]) // G
\`\`\`

> **Gotcha:** \`string(s[0])\` on a multi-byte string gives a one byte string. The byte is not valid UTF-8. It prints as a replacement character or a question mark, depending on the terminal. The bug looks like a display problem. It is an indexing problem.

Index bytes when you parse a byte format. Parse means read data and pull out its parts. Convert to \`[]rune\` when the position means a character.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that \`s[0]\` is the first byte. In this ASCII string the first byte is \`G\`.
2. Confirm that \`s[len(s)-1]\` is the last byte. In this string the last byte is \`r\`. Using \`len(s)\` as the index would panic.
3. Note the \`%c\` verbs. With \`%d\` the same values would print as 71 and 114.
4. Run the program. Check the line.

\`\`\`
Expected output:
first=G last=r
\`\`\``,
    hints: [
      "Use `s[0]` for the first byte. Use `s[len(s)-1]` for the last byte.",
      "Use `%c` to print a byte as a character. `%d` would print its numeric value.",
      "The line is `fmt.Printf(\"first=%c last=%c\\n\", s[0], s[len(s)-1])`.",
    ],
    keyTakeaway:
      "Indexing a string returns a `byte`, not a character, so index a `[]rune` for multi-byte text.",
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

To iterate a string is to visit each character in order. A byte loop visits bytes. A \`range\` loop visits runes. A rune is one Unicode code point.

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

## What \`range\` does

Each step of a \`range\` loop reads the next UTF-8 sequence. UTF-8 is the encoding Go uses for text. The loop decodes the sequence to a rune. To decode is to turn bytes into a code point. The loop advances by the width of the sequence. You get whole characters. This works when the text mixes scripts and emoji. A script is a writing system, such as Latin or Han. Use \`range\` for text.

## What the \`range\` index means

The index is a byte offset. It is not a character count. In \`"Gö!"\`, the \`ö\` is two bytes. The indexes are 0, 1, and 3. There is no index 2. The index is useful for slicing the original string at a character boundary. A boundary is a place between two characters. The index is not useful for counting characters you have seen.

\`\`\`go
for i, r := range "Gö!" {
    fmt.Printf("%d:%c ", i, r)
}
// 0:G 1:ö 3:!
\`\`\`

If you need a character count, keep your own counter:

\`\`\`go
count := 0
for range s {
    count++
}
\`\`\`

## When to drop the index

Most of the time you only want the rune. Write \`for _, r := range s\`. The compiler stops reporting an unused variable. If you only need the count, skip the loop. Call \`utf8.RuneCountInString\`.

> **Gotcha:** A byte loop is correct when you parse a byte format. Examples are base64 and a wire protocol. Base64 is a text encoding for raw bytes. A wire protocol is a format for bytes sent over a network. The choice depends on your intent. If the data is text, range over runes.

Use \`for _, r := range s\` for text. Use a byte loop only when the bytes are the point.`,
    exercise: `The starter code is already written. Do not type it again.

1. Predict the three indexes before you run the program. All three characters are ASCII. Each character costs one byte.
2. Confirm that \`%d\` prints the index and \`%c\` prints the rune. A rune is one Unicode code point.
3. Notice the space after each pair. Notice the final \`fmt.Println()\`. It ends the line.
4. Run the program. Compare the whole line.

\`\`\`
Expected output:
0:G 1:o 2:!
\`\`\``,
    hints: [
      "Use `for i, r := range s`. It gives the byte offset and the decoded rune on each pass.",
      "Use `%d:%c `. It prints the index, a colon, the character, and a trailing space.",
      "The loop covers `\"Go!\"`. The pairs are `0:G`, `1:o`, and `2:!`.",
    ],
    keyTakeaway:
      "Use `for _, r := range s` to walk characters, and remember that the `range` index is a byte offset, not a character count.",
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

A rune is one Unicode code point stored as an \`int32\`. An \`int32\` is a 32-bit integer. A code point is the Unicode number for a character. Unicode is the standard that assigns a number to every character.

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

## What single quotes mean

\`'A'\` is a rune literal. A literal is a value written directly in your code. \`"A"\` is a string with one byte. \`'ab'\` does not compile. A rune is one code point. Two letters are two code points.

A function that takes a \`rune\` cannot take a \`string\`. This is true even for a one character string. Convert with \`[]rune(s)[0]\` or \`utf8.DecodeRuneInString(s)\`.

## How \`[]rune\` works

\`[]rune(s)\` allocates a new slice. An allocation is memory taken for new data. The slice holds one \`int32\` per character. After the conversion, \`len\` is a character count. \`r[i]\` is a character index. Slicing and reversing then work as a person expects. To reverse is to write the characters in the opposite order.

\`\`\`go
runes := []rune("π=3.14")

fmt.Println(len(runes))        // 6
fmt.Printf("%c\\n", runes[0])  // π
fmt.Printf("%U\\n", runes[0])  // U+03C0
\`\`\`

The cost is one allocation and four bytes per character. For a short label that cost is nothing. For a megabyte of text the cost is real. Convert once and reuse the slice. Do not convert inside a loop.

## When to use \`[]rune\`

- Reversing a string.
- Indexing the same string many times.
- Truncating to a character limit. Truncating means cutting the text down to a limit.
- Comparing two strings character by character.

For a single scan, \`for _, r := range s\` gives you runes with no allocation at all. A scan is one pass over the string.

> **Gotcha:** Converting invalid UTF-8 to \`[]rune\` replaces each bad byte with U+FFFD. U+FFFD is the replacement character. Converting back does not restore the original bytes. Validate untrusted input with \`utf8.ValidString\` first. Untrusted input is data from outside your program.

Use \`[]rune\` when position or count must match characters. Otherwise range over the string and avoid the allocation.`,
    exercise: `The starter code is already written. Do not type it again.

1. Count the characters in \`"π=3.14"\` by hand. The π is one character. It takes two bytes.
2. Read \`len(runes)\`. Confirm that it counts characters. \`runes\` is a \`[]rune\`.
3. Check what \`%c\` and \`%U\` each do with \`runes[0]\`.
4. Run the program. Match the line exactly, including the parentheses.

\`\`\`
Expected output:
count=6 first=π (U+03C0)
\`\`\``,
    hints: [
      "Convert with `[]rune(\"π=3.14\")`. A rune is one Unicode code point, so the slice has one element per character.",
      "Use `len(runes)` for the character count. `%c` prints the character. `%U` prints `U+` plus the hex value.",
      "The first rune is π at U+03C0. The string has six characters in total.",
    ],
    keyTakeaway:
      "A `rune` is an `int32` code point, and `[]rune` gives character-based length and indexing for the cost of one allocation.",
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

A \`byte\` is a number from 0 to 255. It is an alias for \`uint8\`. An alias is a second name for the same type. Bytes hold raw data, such as a request body, a hash, or a file. A request body is the data sent with an HTTP request. A hash is a fixed-size value computed from data.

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

## What a byte literal means

\`'H'\` is a rune literal with the value 72. A rune literal is one character in single quotes. 72 fits in a \`byte\` because 72 is below 256. The assignment compiles. \`'世'\` does not fit. Assigning it to a byte is a compile error. Go does not cut the value down in silence.

\`byte\` and \`uint8\` are the same type. You can pass a \`byte\` to a function that wants a \`uint8\`, with no conversion. You can do the same in the other direction. The name \`byte\` exists for readability.

## When to convert

Strings are immutable. Immutable means you cannot change a string after you create it. \`s[0] = 'H'\` does not compile. A \`[]byte\` is a normal slice. You can assign to it, append to it, and sort it. Append means add items at the end. You can pass a \`[]byte\` to code that expects a mutable buffer. Mutable means the code can change the buffer.

\`\`\`go
s := "hello"
b := []byte(s)
b[0] = 'H'

fmt.Println(s)         // hello, unchanged
fmt.Println(string(b)) // Hello
\`\`\`

## What conversions cost

Both conversions copy the whole buffer. In a hot loop, convert once, do all the edits, and convert back once. A hot loop is a loop that runs many times. If you only need to read, skip the conversion. Index the string directly.

Most of the standard library works with bytes. Examples are \`os.ReadFile\`, \`http.Request.Body\`, \`hash.Hash.Write\`, and \`encoding/json\`. Convert when data enters or leaves your code. One conversion per call is normal and cheap enough.

> **Gotcha:** \`[]byte(s)\` gives you a copy. Editing \`b\` does not change \`s\`. \`string(b)\` makes another copy. A later edit to \`b\` does not change the string either. Code that expects both values to share memory will break. Shared memory means both values use the same bytes.

Use bytes for input and output and for changes. Use strings for text and keys. Convert at the point where data enters or leaves your code. Do not convert in the middle of a loop.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that \`[]byte("hello")\` produces a copy. The program may modify the copy.
2. Confirm that \`b[0] = 'H'\` replaces one byte. \`'H'\` fits in a byte.
3. Check the conversion back. \`string(b)\` turns the slice into printable text.
4. Run the program. Compare the line.

\`\`\`
Expected output:
Hello
\`\`\``,
    hints: [
      "Use `[]byte(\"hello\")`. A string is immutable, so convert it before you change anything.",
      "Assign one byte of the slice: `b[0] = 'H'`.",
      "Convert back and print: `fmt.Println(string(b))`.",
    ],
    keyTakeaway:
      "A `byte` is `uint8`, a `[]byte` can change, a `string` cannot, and every conversion copies the whole buffer.",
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

The \`unicode\` package tests what kind of character a rune is. A rune is one Unicode code point. A code point is the Unicode number for a character. A range check such as \`c >= 'a' && c <= 'z'\` tests ASCII only. ASCII is the standard set of English letters, digits, and symbols. The check rejects \`"José"\`, \`"Ω"\`, and \`"李"\`.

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

A script is a writing system, such as Latin, Greek, or Han. Punctuation is marks such as \`.\` and \`,\`.

## What the functions cover

\`unicode.IsLetter\` is true for Latin, Greek, Cyrillic, Han, Arabic, and every other script in the Unicode tables. A table is the list of characters in each class. A class is a group, such as letters or digits. \`unicode.IsDigit\` is true for the Arabic-Indic digit \`'٣'\` and the Devanagari digit \`'३'\`, as well as \`'3'\`. It follows the Unicode decimal digit class. It does not follow the ASCII range.

That is usually what you want for a name field. It is not what you want for a port number.

## How \`range\` and \`unicode\` fit together

\`range\` over a string yields runes. The \`unicode\` functions take runes. No conversion is needed. To yield is to give you one value per step.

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

A byte loop here would be wrong. Splitting a multi-byte character across two steps gives two meaningless values. Neither value classifies. To classify is to say which group a character belongs to.

## How to limit a check to ASCII

Sometimes the rule really is 0 to 9. This happens when the value goes into a protocol field. A protocol is a format for data sent between programs. Then check the range explicitly. Or combine the checks: \`unicode.IsDigit(r) && r < 128\`. \`unicode.IsASCII(r)\` tells you whether a rune is in the ASCII range.

> **Gotcha:** \`unicode.IsDigit\` does not mean \`strconv.Atoi\` can parse the character. A string of Arabic-Indic digits is made of digits. \`Atoi\` still rejects it. Classify for display with \`unicode\`. Parse with \`strconv\`.

Do not write \`a-z\` range checks for user-facing text. Use the \`unicode\` tables. Narrow to ASCII only when the format demands it.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that the loop ranges over runes, not bytes. Each character is classified once. To classify is to say which group a character belongs to.
2. Read the order of the branches. The \`else if\` means a character is counted once. It is never counted twice.
3. Count by hand: two letters and three digits in \`"Go123"\`.
4. Run the program. Compare the line.

\`\`\`
Expected output:
letters=2 digits=3
\`\`\``,
    hints: [
      "Use `unicode.IsLetter` and `unicode.IsDigit`. Both take a rune. `range` gives you runes.",
      "Loop with `for _, r := range \"Go123\"`. Increment the matching counter in each branch.",
      "`G` and `o` are letters. `1`, `2`, and `3` are digits. The totals are 2 and 3.",
    ],
    keyTakeaway:
      "Use the `unicode` package to test character classes, because hand-written ASCII ranges reject letters and digits in other scripts.",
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

UTF-8 is the encoding Go uses for text. An encoding is a rule that stores each character as bytes. A character is stored as one code point. A code point is the Unicode number for a character. UTF-8 uses one byte for ASCII. It uses two to four bytes for every other character. ASCII is the standard set of English letters, digits, and symbols.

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

Hex means the bytes written as hexadecimal numbers.

## How UTF-8 width works

The first byte of a character tells you how many bytes follow. Byte N is not character N. You cannot jump to a character without walking the ones before it. UTF-8 saves space for English text. English text is mostly ASCII. UTF-8 does not give every character the same width. Equal width would let you jump straight to character N. Go uses UTF-8 because network traffic and source code are mostly ASCII. The memory saving is real.

## What \`utf8.ValidString\` does

\`utf8.ValidString(s)\` returns a bool. A bool is \`true\` or \`false\`. The function does not return an error. It does not tell you where the problem is. An empty string is valid.

Use it when data enters your program: after reading a file, before storing user input, and before putting bytes into JSON. Once the value is a string in your program, Go does not stop you from holding invalid bytes. The string type does not check that the bytes are valid UTF-8.

## What \`DecodeRuneInString\` does

\`r, size := utf8.DecodeRuneInString(s)\` decodes the first rune. It reports how many bytes the rune used. You can advance by \`size\` and decode the next rune. On invalid input it returns \`utf8.RuneError\` and a size of 1. A manual decoder is code that reads one rune at a time. Size 1 lets the manual decoder move forward. It does not loop forever on the same byte.

> **Gotcha:** \`range\` over a string and \`fmt.Print\` replace invalid bytes with U+FFFD. U+FFFD is the replacement character. The output looks like a display bug. The bytes were wrong when they entered your program. Check validity when the data enters, so your program does not keep bad bytes.

Treat UTF-8 validity as input validation. Input validation means checking data when it enters your program. The string type does not do this check for you.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that \`"世界"\` is valid UTF-8. Each character is a normal three byte sequence.
2. Read \`DecodeRuneInString\`. Note the two return values: the rune and its byte width.
3. Check that the printed width is 3. That is the size of 世. It is not the size of the whole string.
4. Run the program. Match the line.

\`\`\`
Expected output:
valid=true first=世 bytes=3
\`\`\``,
    hints: [
      "Use `utf8.ValidString(s)`. It returns a bool, so it fits a `%v` verb.",
      "Use `utf8.DecodeRuneInString(s)`. It returns the rune and the number of bytes it occupied.",
      "The first character is 世, encoded in three bytes. The line ends with `bytes=3`.",
    ],
    keyTakeaway:
      "UTF-8 uses one to four bytes per character, `utf8.ValidString` checks untrusted input, and `DecodeRuneInString` returns the rune plus its byte width.",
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

\`string(65)\` converts an integer to a string. Go reads the integer as a Unicode code point. \`string(200)\` gives \`"È"\`. To get the digits \`"200"\`, use \`strconv.Itoa\`. A code point is the Unicode number for a character.

| Call | Result | Why |
| :--- | :--- | :--- |
| \`string(65)\` | \`"A"\` | code point 65 |
| \`string(rune(65))\` | \`"A"\` | same thing, written explicitly |
| \`strconv.Itoa(65)\` | \`"65"\` | decimal digits |
| \`fmt.Sprint(65)\` | \`"65"\` | default formatting |

\`\`\`go
fmt.Println(string(65))         // A
fmt.Println(strconv.Itoa(65))   // 65
\`\`\`

## What \`string(int)\` means

A conversion from an integer to a string means this: take the number as a Unicode code point and encode it as UTF-8. To encode is to store a code point as bytes. The conversion is not a number formatter. \`string(200)\` is \`"È"\`. \`string(0x1F680)\` is the rocket emoji.

This is rarely what you want. The compiler does not stop you. \`go vet\` reports \`string(int)\` because the mistake is common. \`go vet\` is a checker tool that reports common mistakes. If you truly want the character, write \`string(rune(n))\`. The cast to \`rune\` shows your intent. A cast is a conversion written with a type name.

## How \`Itoa\` and \`Atoi\` work

\`strconv.Itoa\` means integer to ASCII. It takes an \`int\`. It returns the decimal digits as a string. \`strconv.Atoi\` does the reverse. It returns an error when the text is not a number.

\`\`\`go
n, err := strconv.Atoi("42")
if err != nil {
    log.Fatal(err)
}
fmt.Println(n) // 42
\`\`\`

For bases other than ten, use \`strconv.FormatInt(n, 16)\` and \`strconv.ParseInt(s, 16, 64)\`. A base is the counting system. Base 16 is hexadecimal.

## When to use \`Sprintf\`

If the number is part of a larger line, \`fmt.Sprintf("port=%d", 8080)\` avoids a separate conversion. \`strconv.Itoa\` is faster for a bare number. Both are fine outside a hot loop. A hot loop is a loop that runs many times.

One more mistake in the same area: \`fmt.Sprintf("%s", 65)\` prints \`%!s(int=65)\`. \`%s\` wants a string. The formatter does not convert for you. Pick the verb that matches the type. Or convert the value first.

> **Gotcha:** \`string(65.0)\` does not compile. A float is not an integer type. Floats need \`strconv.FormatFloat\` or \`fmt.Sprintf("%f", v)\`. Only the integer to string conversion has the code point meaning.

Use \`strconv.Itoa\` for numbers as text. Use \`string(rune(n))\` only when you mean the character.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that \`string(rune(65))\` is the letter A. 65 is the code point for uppercase A. A code point is the Unicode number for a character.
2. Confirm that \`strconv.Itoa(65)\` produces the two characters \`6\` and \`5\`.
3. Note why the explicit \`rune\` cast is in the first line. A cast is a conversion written with a type name. The cast tells the reader the code point was intended.
4. Run the program. Match both lines.

\`\`\`
Expected output:
rune: A
decimal: 65
\`\`\``,
    hints: [
      "Use `string(rune(65))` for the character. Converting an integer to a string treats it as a code point.",
      "Use `strconv.Itoa(65)` for the digits. It is the integer to decimal string function.",
      "`string(rune(65))` is `A`. `strconv.Itoa(65)` is `65`.",
    ],
    keyTakeaway:
      "`string(int)` means code point, not decimal digits, so use `strconv.Itoa` or `fmt.Sprintf` when you want the digits.",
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

The \`strings\` package holds functions for working with strings. Use these functions instead of writing loops by hand. A package is a library of related functions.

| Function | Does |
| :--- | :--- |
| \`strings.TrimSpace\` | removes leading and trailing whitespace |
| \`strings.Split\` | cuts on a separator, keeps empty fields |
| \`strings.Fields\` | splits on runs of whitespace, drops empties |
| \`strings.Join\` | joins a slice with a separator |
| \`strings.Contains\` | reports whether a substring is present |
| \`strings.HasPrefix\` | checks the start |
| \`strings.Index\` | byte position, or -1 |
| \`strings.Cut\` | splits at the first match into before, after, found |

Whitespace means spaces, tabs, and newlines. A separator is the text you split on. A substring is a part of a string.

\`\`\`go
raw := "  go,rust,zig  "

parts := strings.Split(strings.TrimSpace(raw), ",")
fmt.Println(strings.Join(parts, " | ")) // go | rust | zig
\`\`\`

## Trim before you split

Leading and trailing spaces become part of the first and last fields. \`"  go"\` split on a comma is one field with two leading spaces. Joining does not remove those spaces.

\`TrimSpace\` removes spaces, tabs, newlines, and carriage returns from both ends. A carriage return is a character that moves the cursor to the start of the line. \`Trim\` takes a cutset. A cutset is a list of characters to remove. \`TrimPrefix\` and \`TrimSuffix\` remove one exact string. They remove it only once, at the start or at the end.

## Split and Fields

\`strings.Split("a,,b", ",")\` returns three elements. The middle element is empty. That is correct for CSV. CSV is a text format that stores fields separated by commas. An empty field is data in CSV. Empty fields are usually wrong for user input. Repeated separators in user input are noise.

\`strings.Fields(" a  b ")\` returns two elements. It splits on any run of whitespace. Use \`Fields\` for command lines and tags.

## How Join works

\`strings.Join\` walks the slice. It sums the lengths. It allocates once. It fills the buffer. An allocation is memory taken for new data. The work is linear. Linear means the work grows in proportion to the input size. A hand-written loop is hard to beat it. For a large number of pieces, \`strings.Builder\` gives the same result with more control.

> **Gotcha:** \`strings.Split(s, "")\` splits into UTF-8 characters, not bytes. That is a handy trick for short strings. \`[]rune(s)\` says the same thing more clearly. It also shows the cost.

Trim the input. Split on a real separator. Join once. Write a manual loop only when no library function fits the data.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm what \`TrimSpace\` removes. Note why removing first matters for the first and last tags.
2. Count the three fields after the split. The commas are the only separator. No empty pieces appear.
3. Confirm that \`Join\` puts \` | \` between the pieces. There is a space on each side of the bar.
4. Run the program. Match the line.

\`\`\`
Expected output:
go | rust | zig
\`\`\``,
    hints: [
      "Use `strings.TrimSpace` first. It removes leading and trailing whitespace.",
      "Use `strings.Split(trimmed, \",\")`. It returns a `[]string`. `strings.Join` takes that slice plus a separator.",
      "Join the three parts with `\" | \"`. The separator includes the spaces around the bar.",
    ],
    keyTakeaway:
      "Use `TrimSpace`, `Split`, `Join`, and `Cut` for most string work, and check the package before you write a loop.",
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

The \`strconv\` package converts between strings and other types. Text from an environment variable, a query parameter, or a config file arrives as a string. \`PORT=8080\` is the string \`"8080"\`. You must parse it to use it as a number. To parse is to read text and turn it into a value. Parsing can fail. The functions return an error, and you must handle it.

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

## What \`Atoi\` does

\`Atoi\` is \`ParseInt(s, 10, 0)\` with the result narrowed to \`int\`. Narrowed means converted from \`int64\` to \`int\`. On failure, \`Atoi\` returns zero and a non-nil error. Non-nil means the error is present. Do not quietly use the zero. Zero is also a valid port number.

The name \`Atoi\` means ASCII to integer. \`Itoa\` is the reverse: integer to ASCII.

## Why you must handle the error

\`n, _ := strconv.Atoi(input)\` discards the error. The blank identifier \`_\` means "ignore this value". This code looks tidy. Then someone sends \`"abc"\` and your server starts on port 0. Decide what a bad value means before you parse:

\`\`\`go
port, err := strconv.Atoi(os.Getenv("PORT"))
if err != nil {
    port = 8080
}
\`\`\`

A default value is fine. Silently accepting zero is not.

## What \`ParseBool\` accepts

\`ParseBool\` accepts \`1\`, \`t\`, \`T\`, \`TRUE\`, \`true\`, and \`True\`. It accepts the matching false forms too. That flexibility is useful for config files. It is surprising for strict APIs. If your format allows only \`"true"\` and \`"false"\`, compare the string yourself.

\`ParseInt\` takes a base from 2 to 36 and a bit size. A base is the counting system. A bit size is the width of the integer type. \`ParseFloat\` takes 32 or 64. Both return the widest type. Cast to a smaller type only after you check the error. To cast is to convert a value with a type name.

> **Gotcha:** \`Atoi(" 42")\` fails. \`Atoi("42 ")\` fails too. \`Atoi("+ 1")\` fails too. Trim user input first. A value from a URL may arrive with encoded spaces. An encoded space is a space stored as \`%20\` in the URL.

Parse when data enters your program. Handle the error on the next line. Never let a bad string become a silent zero.`,
    exercise: `The starter code is already written. Do not type it again.

1. Follow the \`Atoi\` call. Note the two values it returns: the number and the error.
2. Read the error check. \`panic(err)\` is acceptable in a small \`main\`. There is no sensible recovery. Recovery means fixing the error and continuing.
3. Read the \`ParseBool\` line. Its error is discarded. For a hard-coded \`"true"\` that is safe.
4. Run the program. Match the line.

\`\`\`
Expected output:
n=42 ok=true
\`\`\``,
    hints: [
      "Use `strconv.Atoi(\"42\")`. It returns the number and an error. Check the error before you use the number.",
      "Use `strconv.ParseBool(\"true\")`. It returns `true` and a nil error.",
      "The line prints `n` with `%d` and `ok` with `%v`. The result is `n=42 ok=true`.",
    ],
    keyTakeaway:
      "Every `strconv` parse returns an error you must handle, because a failed parse returns zero and zero is often a valid value.",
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

The \`bytes\` package gives you the \`strings\` functions for \`[]byte\` data. It also gives you \`bytes.Buffer\`. A buffer is memory you write bytes into. \`[]byte\` is a slice of bytes. A slice is part of an array.

| Type or function | Does |
| :--- | :--- |
| \`bytes.Contains\` | substring check on \`[]byte\` |
| \`bytes.HasPrefix\` | checks the start |
| \`bytes.Split\` | cuts on a separator |
| \`bytes.Join\` | joins slices with a separator |
| \`bytes.TrimSpace\` | removes surrounding whitespace |
| \`bytes.Buffer\` | growable read and write buffer |

\`\`\`go
var buf bytes.Buffer

buf.WriteString("GET ")
buf.WriteString("/health")

fmt.Println(buf.String()) // GET /health
\`\`\`

## What the \`bytes\` functions do

Every \`strings\` function that takes a string has a \`bytes\` twin that takes \`[]byte\`. The behavior is the same. The difference is the input type. \`bytes\` avoids converting your data to a string and back.

That matters when the data came from the network. A body is already \`[]byte\`. Checking \`bytes.Contains(body, []byte("error"))\` costs nothing extra.

## What \`bytes.Buffer\` does

\`bytes.Buffer\` starts empty. It grows on demand. Growable means it gets bigger as you write. The zero value is ready to use, like \`strings.Builder\`. The zero value is the value before you set it.

- \`WriteString\` appends text without converting it first. Append means add at the end.
- \`WriteByte\` appends one byte.
- \`String\` returns a copy as a string.
- \`Bytes\` returns the live slice. Live means the slice shares the buffer bytes.
- \`Len\` reports how many bytes are buffered.
- \`Reset\` empties the buffer so you can reuse the allocation. An allocation is memory taken for the buffer.

## Buffer as a reader and a writer

\`*bytes.Buffer\` satisfies \`io.Reader\` and \`io.Writer\`. An \`io.Reader\` is a value code reads bytes from. An \`io.Writer\` is a value code writes bytes to. You can pass a Buffer to anything that expects a stream. A stream is data read or written in pieces. Examples are \`http.NewRequest\`, \`io.Copy\`, \`json.NewEncoder\`, and \`gzip.NewWriter\`. You need no temporary files and no string conversions.

> **Gotcha:** \`Bytes()\` returns the buffer's own slice, not a copy. If you keep that slice and write more into the buffer, the slice can change or share memory with the new data. Use \`String()\` when you need a stable value. Use \`Bytes()\` only for an immediate read.

Use \`[]byte\` for input and output. Use \`bytes.Buffer\` when you build or read a stream. Convert to a string only at the point where a person or a string function needs one.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that \`var buf bytes.Buffer\` needs no constructor. A constructor is a function that creates a value. The zero value is usable.
2. Follow the two writes. The space after \`GET\` is part of the first piece. The buffer does not add it as a separator.
3. Confirm that \`String()\` is called once, after both writes.
4. Run the program. Match the line.

\`\`\`
Expected output:
GET /health
\`\`\``,
    hints: [
      "Use `bytes.Buffer`. It works from its zero value, so `var buf bytes.Buffer` is enough.",
      "Use `WriteString` to append. It adds exactly the text you give it. It adds no spaces or separators.",
      "The first write ends with a space. The second starts with a slash. The line is `GET /health`.",
    ],
    keyTakeaway:
      "A `bytes.Buffer` is an `io.Reader` and an `io.Writer` in memory, and it is the right tool for building request bodies and capturing streamed output.",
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

\`fmt.Sprintf\` builds a string from a format string and values. A format string holds text and verbs. A verb is a placeholder such as \`%d\`. Each verb says how to print one value. \`%d\` prints an integer. \`%.2f\` prints a float with two decimals.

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

## How width and precision work

\`%8.2f\` means a field at least eight characters wide, with two decimals. The 8 is the width. The .2 is the precision. Precision is the number of digits after the decimal point for a float. \`%-10s\` left-aligns a string in a ten character field. Left-aligns means the text starts at the left of the field. \`%08d\` pads with zeros instead of spaces. Pads means fills the extra space. These options are useful in tables and fixed-width logs. They are easy to overdo.

Width is a minimum, not a maximum. A longer value prints in full. Formatted tables break when a name gets too long.

## Sprintf returns a string. Printf writes output.

\`fmt.Printf\` writes to standard output. It returns the byte count and an error. \`fmt.Sprintf\` returns the string. You can store it, compare it, or send it elsewhere. The verbs are the same. The destination is different.

For errors, use \`fmt.Errorf\` with \`%w\` when you want to wrap. To wrap is to add your text and keep the original error inside the new error.

\`\`\`go
return fmt.Errorf("parse config: %w", err)
\`\`\`

## What \`%q\` does

A string with a trailing space and a string without one look identical in a log. Trailing means at the end. \`%q\` wraps the value in quotes. It escapes the invisible parts. Escapes means it writes characters such as \`\\n\` for a newline. \`"go "\` and \`"go"\` then look different. Use \`%q\` in error messages and test failures. The difference is the whole point there.

> **Gotcha:** A mismatch between the format string and the arguments does not fail the build. It shows in the output as \`%!d(MISSING)\` or \`%!(EXTRA int=5)\`. These markers tell you what went wrong. Read them instead of guessing.

Use the narrowest verb that shows the value correctly. \`%v\` is fine in a debug line. \`%d\`, \`%s\`, and \`%.2f\` make the output stable.`,
    exercise: `The starter code is already written. Do not type it again.

1. Confirm that \`%s\` takes the service name and \`%d\` takes the port.
2. Work out the percentage. \`0.995 * 100\` is \`99.5\`. \`%.1f\` prints one decimal.
3. Note the \`%%\` at the end. A single \`%\` would start a verb. Write the literal percent sign twice.
4. Run the program. Match the line.

\`\`\`
Expected output:
api:8080 (99.5%)
\`\`\``,
    hints: [
      "Use `fmt.Sprintf`. The format string comes first. One argument follows per verb, in order.",
      "Use `%.1f`. It prints a float with exactly one digit after the decimal point.",
      "Use `%%` for the literal percent sign. Multiply `0.995` by `100` before formatting.",
    ],
    keyTakeaway:
      "`fmt.Sprintf` builds a string and `fmt.Printf` writes it, so match one argument to each verb and write `%%` for a literal percent sign.",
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
