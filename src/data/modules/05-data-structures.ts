import type { Lesson } from "@/types/curriculum";

export const MODULE_05_LESSONS: Lesson[] = [
  // --- ARRAYS (6) ---
  {
    id: "05-01",
    moduleId: "05-data-structures",
    title: "Arrays Hold a Fixed Count",
    slug: "array-declaration",
    explanationMarkdown: `# Arrays Hold a Fixed Count

A checksum is 32 bytes. An IPv4 address is 4 bytes. A colour is 3 channels. In each case the size is a fact about the data, not a choice you make at runtime. You want the compiler to know it too.

An array in Go is a numbered block of values, all the same type, with the count fixed when the program is written.

| Declaration | Meaning |
| :--- | :--- |
| \`var a [3]int\` | three ints, all zero |
| \`b := [3]int{1, 2, 3}\` | three ints with values |
| \`c := [...]int{1, 2, 3}\` | count inferred from the literal |

\`\`\`go
var ports [3]int

fmt.Println(ports)      // [0 0 0]
fmt.Println(len(ports)) // 3
\`\`\`

## The length lives in the type

\`[3]int\` and \`[4]int\` are different types. You cannot assign one to the other, and you cannot pass a \`[4]int\` where a \`[3]int\` is expected. That is the point. The check happens at compile time, before anything runs.

\`\`\`go
var a [3]int
var b [4]int

a = b // compile error: cannot use b (variable of type [4]int) as [3]int value
\`\`\`

Because the count is part of the type, a function that takes \`[3]int\` only ever accepts exactly three elements. When the count can change, you want a slice.

> **Gotcha:** a comma in a composite literal changes the count. \`[3]int{1, 2, 3,}\` and \`[3]int{1, 2, 3}\` are the same type, but \`[4]int{1, 2, 3}\` is not a \`[3]int\` with room to spare. It is a different type that will not compile where a \`[3]int\` is needed.

## Every slot starts at zero

Go never hands you uninitialized memory. Declare an array and each element holds the zero value for its type: \`0\` for numbers, \`""\` for strings, \`false\` for bools.

That removes a class of bugs from other languages, where a fresh buffer may contain whatever the last program left behind.

\`\`\`go
var names [2]string
var flags [2]bool

fmt.Println(names) // [ ]
fmt.Println(flags) // [false false]
\`\`\`

## Arrays are values, not references

An array variable holds the elements themselves. So \`b := a\` copies every element, and passing an array to a function copies it again.

For a \`[3]int\` that is cheap. For a \`[10000]int\` it is real work, and the function gets a copy it cannot use to change yours. That is why most Go code passes slices instead, and why arrays are rare outside fixed formats.

They still earn their place: hashes, protocol headers, small lookup tables, anything where the exact count is not negotiable.`,
    exercise: `You are setting up a fixed buffer for three sensor readings that arrive at boot. Nothing has been measured yet, so no slot may hold leftover data.

1. Declare \`var nums [3]int\`.
2. Print the whole array with one call.
3. Confirm all three slots hold the zero value.

\`\`\`
Expected output:
[0 0 0]
\`\`\`

The square brackets here are the output of printing an array, not part of your code.`,
    hints: [
      "An array type carries its length, so `[3]int` means exactly three ints and nothing else.",
      "Declare it with `var nums [3]int` and print the variable itself, not an element.",
      "`fmt.Println(nums)` prints `[0 0 0]` because every int in a new array starts at zero.",
    ],
    keyTakeaway:
      "The length is part of an array's type, so `[3]int` and `[4]int` are never interchangeable. Go fills a new array with zero values, never garbage.",
    starterCode: `package main

import "fmt"

func main() {
	var nums [3]int
	fmt.Println(nums)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var nums [3]int
	fmt.Println(nums)
}
`,
    tests: [{ id: "t1", description: "Prints [0 0 0]", type: "stdout_exact", expected: "[0 0 0]" }],
  },
  {
    id: "05-02",
    moduleId: "05-data-structures",
    title: "Let the Compiler Count",
    slug: "array-initialization",
    explanationMarkdown: `# Let the Compiler Count

Writing the length twice is a small chore with a real failure mode. You add a value, forget to bump the number, and the build fails with a message that points at the wrong line.

Go offers a form that counts for you. There are three ways to build an array, and they differ in who supplies the length.

| Form | Who sets the length | Example |
| :--- | :--- | :--- |
| \`[3]string{...}\` | you, in the brackets | \`[3]string{"a", "b", "c"}\` |
| \`[...]string{...}\` | the compiler, from the values | \`[...]string{"a", "b", "c"}\` |
| \`[5]string{...}\` | you, longer than the values | \`[5]string{"a", "b"}\` |

\`\`\`go
langs := [...]string{"go", "rust", "zig"}

fmt.Println(langs)      // [go rust zig]
fmt.Println(len(langs)) // 3
\`\`\`

## The ellipsis is not a slice

\`[...]\` looks like it removes the size, but it does not. After the compiler counts, the type is \`[3]string\`. You get a fixed array with the right number baked in, not a growable slice.

You can prove that with \`%T\`:

\`\`\`go
a := [...]int{1, 2, 3}
b := []int{1, 2, 3}

fmt.Printf("%T %T\\n", a, b) // [3]int []int
\`\`\`

## Too many values is a compile error

Write \`[2]int{1, 2, 3}\` and the compiler stops you. That is useful. A typo in a literal is caught before the program ships, not when a customer hits that branch.

Too few values is fine. The rest are zero:

\`\`\`go
fmt.Println([4]int{7, 8}) // [7 8 0 0]
\`\`\`

> **Gotcha:** \`[...]\` only works inside a literal. \`var a [...]int\` is a syntax error, because there is nothing for the compiler to count.

## An index can fill one slot

Sparse literals let you name positions instead of padding with empty values:

\`\`\`go
status := [3]string{1: "warn"}
fmt.Println(status) // [ warn ]
\`\`\`

This is handy for small tables where slot 0 has a meaning and you would rather not write empty strings to reach slot 1. Keep it to short tables. A literal with indexes scattered across a hundred slots is harder to read than a map.

## The count is still fixed afterwards

None of these forms make the array growable. \`append\` does not accept an array, and there is no way to add a fourth element to a \`[3]string\`. If you need that, declare a slice with \`[]string{...}\` and let it grow.

The ellipsis saves you from counting. It does not save you from the size.`,
    exercise: `You are filling the language list for a build matrix page. The list is fixed at three entries and the page shows the count beside it.

1. Build the array with \`[...]string{"go", "rust", "zig"}\` so you never type the size.
2. Print the array and \`len(langs)\` on one line.
3. Use the format \`%v len=%d\` so the line reads as shown.

\`\`\`
Expected output:
[go rust zig] len=3
\`\`\`

If you see \`[go rust zig] len=0\`, you printed a different variable than the one you filled.`,
    hints: [
      "`[...]string{...}` lets the compiler count the values, so you cannot get the number wrong.",
      "`len(langs)` gives the count, and `%v` prints an array in `[a b c]` form.",
      "Print with `fmt.Printf(\"%v len=%d\\n\", langs, len(langs))`.",
    ],
    keyTakeaway:
      "`[...]T{...}` lets the compiler infer the fixed size from the literal, but the result is still an array with a length in its type.",
    starterCode: `package main

import "fmt"

func main() {
	langs := [...]string{"go", "rust", "zig"}
	fmt.Printf("%v len=%d\\n", langs, len(langs))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	langs := [...]string{"go", "rust", "zig"}
	fmt.Printf("%v len=%d\\n", langs, len(langs))
}
`,
    tests: [{ id: "t1", description: "Prints [go rust zig] len=3", type: "stdout_exact", expected: "[go rust zig] len=3" }],
  },
  {
    id: "05-03",
    moduleId: "05-data-structures",
    title: "Reading by Index",
    slug: "accessing-array-elements",
    explanationMarkdown: `# Reading by Index

A list you cannot read from is not a list. Array access in Go is a single pair of brackets, but the rules around it are strict: where the index starts, where it stops, and what happens when you get it wrong.

The shape is always \`array[index]\`, and the index is an integer starting at zero.

| Expression | Meaning |
| :--- | :--- |
| \`days[0]\` | first element |
| \`days[1]\` | second element |
| \`days[len(days)-1]\` | last element |
| \`days[i]\` | element at a variable index |

\`\`\`go
days := [3]string{"Mon", "Tue", "Wed"}

fmt.Println(days[0]) // Mon
fmt.Println(days[2]) // Wed
\`\`\`

## Zero is the first slot

There is no version of \`days[1]\` that means "first". A three-element array has valid indexes 0, 1 and 2. The value 3 is already out of range.

That off-by-one habit is worth breaking early. In any loop over an array, the last valid index is \`len(a)-1\`.

## Out of range fails loudly

Go checks every access. With a constant index, the compiler rejects it before the program exists. With a variable index, the check happens at runtime and the program panics with a message naming the index and the length.

\`\`\`go
fmt.Println(days[3]) // compile error: index 3 out of bounds [0:3]

i := 3
fmt.Println(days[i]) // panic: runtime error: index out of range [3] with length 3
\`\`\`

> **Why it matters:** a panic is ugly, but it is honest. The alternative, reading whatever memory sits past the end of the array, is how security bugs start. Go gives you a crash instead of a leak.

## The last element without counting

Hardcoding \`days[2]\` breaks the moment the array changes size. Use the length:

\`\`\`go
last := days[len(days)-1]
\`\`\`

A fixed array with a length above zero always has at least one element, so this is safe on an array. A slice can be empty, and the same expression on an empty slice panics. Guard with \`len(s) > 0\` when the data comes from outside your code.

## Index only what you need

You can print several elements in one call. \`fmt.Println(days[0], days[2])\` puts a single space between them, which is why the expected line below has no comma.

Reading is cheap: one bounds check and a load. There is no lookup, no hashing, no scan. That is the whole reason arrays and slices are the default collection in Go.`,
    exercise: `You are building a small scheduler view that shows the first and last working day of a fixed three-day window.

1. Create \`days := [3]string{"Mon", "Tue", "Wed"}\`.
2. Read the first slot and the last slot, using indexes rather than the literal strings.
3. Print both in one call so they land on the same line.

\`\`\`
Expected output:
Mon Wed
\`\`\`

If your line has a comma in it, you used \`Printf\` with a comma in the format instead of \`Println\`.`,
    hints: [
      "Indexes start at 0, so the first element is `days[0]`.",
      "The last valid index in a three-element array is `2`, or `len(days)-1`.",
      "Print with `fmt.Println(days[0], days[2])`.",
    ],
    keyTakeaway:
      "Array indexes run from `0` to `len(a)-1`. Go checks every access, so an out-of-range index panics instead of reading past the end.",
    starterCode: `package main

import "fmt"

func main() {
	days := [3]string{"Mon", "Tue", "Wed"}
	fmt.Println(days[0], days[2])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	days := [3]string{"Mon", "Tue", "Wed"}
	fmt.Println(days[0], days[2])
}
`,
    tests: [{ id: "t1", description: "Prints Mon Wed", type: "stdout_exact", expected: "Mon Wed" }],
  },
  {
    id: "05-04",
    moduleId: "05-data-structures",
    title: "Arrays Copy on Assignment",
    slug: "modifying-array-elements",
    explanationMarkdown: `# Arrays Copy on Assignment

Here is a line that looks harmless and is not:

\`\`\`go
b := a
\`\`\`

If \`a\` is an array, that line copies every element. If \`a\` is a slice, it copies a small header and both names point at the same data. Same syntax, very different behaviour. This lesson is about the array half.

## Writing to a slot changes that array only

Indexed assignment mirrors indexed reading:

\`\`\`go
a := [2]int{1, 2}
a[0] = 99

fmt.Println(a) // [99 2]
\`\`\`

Nothing subtle yet. The interesting part starts when there are two variables.

## The copy is deep, not a reference

\`\`\`go
a := [2]int{1, 2}
b := a      // full copy
b[0] = 99

fmt.Println(a) // [1 2]
fmt.Println(b) // [99 2]
\`\`\`

\`b\` has its own storage. Changing \`b\` cannot touch \`a\`. The same happens when you pass an array to a function: the function gets a copy, so writes inside it are lost when it returns.

\`\`\`go
func zero(a [2]int) {
    a[0] = 0 // only the copy changes
}
\`\`\`

> **Gotcha:** this is the opposite of C, where an array name decays to a pointer, and the opposite of Python and JavaScript, where lists and arrays are references. Code copied from those languages will behave differently here, and the bug looks like "my function did nothing".

## Why Go chose copying

Copying makes reasoning local. If a function takes an array by value, you know it cannot change your data. No defensive copies, no hidden aliasing, no action at a distance.

The price is size. Copying a \`[1000]int\` on every call moves 8 KB. When the data is large, pass a pointer (\`*[1000]int\`) or use a slice. For the small fixed arrays where arrays make sense, the copy is cheap and the safety is worth it.

## Reading the rule from the type

The type tells you what to expect. \`[3]int\` is a value, so assignment copies. \`[]int\` is a header, so assignment shares. When you see a function signature, look for the brackets: no number means shared data, a number means a private copy.

That single glance prevents most of the surprises in this module.

A useful check when you review code: if a function seems to change an array and the caller cannot see it, look at the signature. Chances are the parameter has a number in its brackets. Changing it to a pointer makes the mutation explicit, and every caller can see that the array may change.`,
    exercise: `A bug report claims that clearing one reading also changes the original. You are writing a small reproduction to prove that arrays do not work that way.

1. Start with \`a := [2]int{1, 2}\`.
2. Copy it into \`b\` with a plain assignment.
3. Set \`b[0] = 99\`.
4. Print the first element of each array on one line.

\`\`\`
Expected output:
a[0]=1 b[0]=99
\`\`\`

If both print 99, you assigned a slice, not an array.`,
    hints: [
      "A plain `b := a` on an array copies every element, so the two variables stop sharing anything.",
      "Write to the copy with `b[0] = 99`, then read `a[0]` and `b[0]` separately.",
      "Print with `fmt.Printf(\"a[0]=%d b[0]=%d\\n\", a[0], b[0])`.",
    ],
    keyTakeaway:
      "Go arrays are value types. Assigning one or passing one to a function copies every element, so the original cannot be changed through the copy.",
    starterCode: `package main

import "fmt"

func main() {
	a := [2]int{1, 2}
	b := a
	b[0] = 99
	fmt.Printf("a[0]=%d b[0]=%d\\n", a[0], b[0])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a := [2]int{1, 2}
	b := a
	b[0] = 99
	fmt.Printf("a[0]=%d b[0]=%d\\n", a[0], b[0])
}
`,
    tests: [{ id: "t1", description: "Prints a[0]=1 b[0]=99", type: "stdout_exact", expected: "a[0]=1 b[0]=99" }],
  },
  {
    id: "05-05",
    moduleId: "05-data-structures",
    title: "Grids Made of Arrays",
    slug: "multidimensional-arrays",
    explanationMarkdown: `# Grids Made of Arrays

A board, a matrix, a pixel buffer, a seating plan. All of them are rows and columns. When the size is known, Go builds them out of arrays of arrays.

The type reads left to right: \`[2][3]int\` is an array of 2 things, each of which is a \`[3]int\`.

| Type | Shape | Valid indexes |
| :--- | :--- | :--- |
| \`[2][3]int\` | 2 rows, 3 columns | \`g[0..1][0..2]\` |
| \`[3][2]string\` | 3 rows, 2 columns | \`g[0..2][0..1]\` |

\`\`\`go
grid := [2][2]int{
    {1, 0},
    {0, 1},
}

fmt.Println(grid[1][1]) // 1
\`\`\`

## Row first, column second

The outer index picks the row. The inner index picks the column inside that row. \`grid[1][0]\` means "second row, first column".

Getting this backwards is the most common bug in grid code. It rarely crashes, because both indexes are in range. It just gives you a transposed result, and you find out when the image comes out rotated the wrong way.

## The whole grid is one block

A \`[2][3]int\` holds six ints next to each other in memory. There are no row pointers and no separate allocations. The compiler knows the total size, and iteration walks a straight line through memory.

That is what makes arrays good for image and matrix work you plan to scan in order. A slice of slices looks similar in code but can scatter rows across the heap.

## Each row must fit its own type

The braces are not decoration. Every inner literal must match the row type exactly:

\`\`\`go
ok := [2][2]int{{1, 0}, {0, 1}}     // fine
bad := [2][2]int{{1, 0}, {0, 1, 2}} // compile error: too many values
\`\`\`

If you want rows of different lengths, you do not want a 2D array. You want a slice of slices, \`[][]int\`, where each row carries its own length.

> **Gotcha:** \`len(grid)\` gives the number of rows, not the number of cells. For a \`[2][3]int\` that is 2. The cell count is \`len(grid) * len(grid[0])\`, and both numbers are fixed by the type.

## When a grid should be a slice instead

Fixed arrays only work when both dimensions are known in the source. Board games with a set board, small matrix math, colour tables: good fit. Anything loaded from a file or sized by a request: use \`[][]int\` and build the rows at runtime.

Choosing the wrong one shows up as a compile error when you try to pass a \`[2][2]int\` to a function that wants \`[][]int\`. They are not related types, even though they print the same way.`,
    exercise: `You are writing the test fixture for a 2 by 2 identity matrix used by an image rotation function.

1. Build \`grid := [2][2]int{{1, 0}, {0, 1}}\`.
2. Read the two diagonal cells, \`grid[0][0]\` and \`grid[1][1]\`.
3. Print them on one line with the label shown.

\`\`\`
Expected output:
diag: 1 1
\`\`\`

The zeros on the other diagonal are the part that proves the rotation is correct.`,
    hints: [
      "A 2D array literal nests one brace per row inside the outer braces.",
      "The diagonal cells are where the row index equals the column index.",
      "Print with `fmt.Println(\"diag:\", grid[0][0], grid[1][1])`.",
    ],
    keyTakeaway:
      "`[R][C]T` is an array of rows, each row a fixed array, stored as one contiguous block. The outer index is the row and the inner index is the column.",
    starterCode: `package main

import "fmt"

func main() {
	grid := [2][2]int{
		{1, 0},
		{0, 1},
	}
	fmt.Println("diag:", grid[0][0], grid[1][1])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	grid := [2][2]int{
		{1, 0},
		{0, 1},
	}
	fmt.Println("diag:", grid[0][0], grid[1][1])
}
`,
    tests: [{ id: "t1", description: "Prints diag: 1 1", type: "stdout_exact", expected: "diag: 1 1" }],
  },
  {
    id: "05-06",
    moduleId: "05-data-structures",
    title: "Length Is Known at Compile Time",
    slug: "array-length",
    explanationMarkdown: `# Length Is Known at Compile Time

\`len\` looks like a function call. On an array it is resolved by the compiler, so \`len(a)\` for a \`[4]int\` is the constant 4. There is no work at runtime and no way for the answer to change while the program runs.

| Call | On an array | On a slice |
| :--- | :--- | :--- |
| \`len(a)\` | a constant from the type | elements currently in it |
| \`cap(a)\` | the same number | room before reallocation |

\`\`\`go
scores := [4]int{10, 20, 30, 40}

fmt.Println(len(scores))      // 4
fmt.Println(len(scores) == 4) // true
\`\`\`

## Looping without hardcoding

\`range\` gives you the index and the value, and it stops at the array's length by itself. That keeps the loop correct if the array changes size later.

\`\`\`go
sum := 0
for _, s := range scores {
    sum += s
}

fmt.Println(sum) // 100
\`\`\`

The blank identifier matters. Go refuses to compile an unused variable, so when you ignore the index you must write \`_\` in its place.

## The count and the total belong together

Once you have the array, \`len\` costs nothing. So printing "4 scores totalling 100" is two cheap reads, not a pass over the data. The same is not true of a slice: its length is a field in the header, also cheap, but it changes as you append.

That difference is the whole reason arrays are predictable. A function that receives a \`[4]int\` knows it has four elements without a check and without trusting a caller.

> **Why it matters:** a shared buffer with a length field can be wrong. A \`[4]int\` cannot be. When the size is part of the contract, put it in the type and let the compiler hold both sides to it.

## Most collections should still be slices

In real programs, sizes come from data: lines in a file, rows in a response, items in a cart. Arrays only fit the cases where the size is a fact about the format.

A SHA-256 digest is the clean example:

\`\`\`go
var digest [32]byte
\`\`\`

Now a function that fills a digest cannot hand back 31 bytes, and one that reads one cannot be given a longer buffer. The type carries the guarantee.

> **Gotcha:** you cannot grow an array. \`append\` does not take one, and \`scores = append(scores, 50)\` is a compile error. If the count is not final, start with a slice.

## A size you can trust

Use an array when the number is part of the problem: a hash, a header, a fixed grid. Use a slice when the number comes from the world. The compiler can only defend a size it knows.`,
    exercise: `A quiz page shows four fixed scores and a summary line. The summary must not repeat the number 4 anywhere, because the question count is set by the data.

1. Start with \`scores := [4]int{10, 20, 30, 40}\`.
2. Add the elements with a \`range\` loop and a running total.
3. Print the count from \`len\` and the total in the format shown.

\`\`\`
Expected output:
len=4 sum=100
\`\`\`

If you get \`sum=0\`, you put the total inside the loop instead of before it.`,
    hints: [
      "`range` over an array gives index and value. Use `_` for the index you do not need.",
      "`len(scores)` gives the count, and `sum += s` adds each value to the running total.",
      "Print with `fmt.Printf(\"len=%d sum=%d\\n\", len(scores), sum)`.",
    ],
    keyTakeaway:
      "`len` on an array is a compile-time constant, which makes arrays safe for fixed-size data like hashes and headers. If the count can change, use a slice.",
    starterCode: `package main

import "fmt"

func main() {
	scores := [4]int{10, 20, 30, 40}
	sum := 0
	for _, s := range scores {
		sum += s
	}
	fmt.Printf("len=%d sum=%d\\n", len(scores), sum)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	scores := [4]int{10, 20, 30, 40}
	sum := 0
	for _, s := range scores {
		sum += s
	}
	fmt.Printf("len=%d sum=%d\\n", len(scores), sum)
}
`,
    tests: [{ id: "t1", description: "Prints len=4 sum=100", type: "stdout_exact", expected: "len=4 sum=100" }],
  },

  // --- SLICES (12) ---
  {
    id: "05-07",
    moduleId: "05-data-structures",
    title: "Slices Describe a Window",
    slug: "slice-declaration",
    explanationMarkdown: `# Slices Describe a Window

Most lists in real code have no fixed size. Log lines, search results, items in a cart. You do not know the count when you write the program, so an array is the wrong tool.

A slice is the answer. It is a small value that describes a window onto a larger array: where the data starts, how much of it you can see, and how much room the underlying array has.

| Part | Meaning |
| :--- | :--- |
| pointer | where the window starts |
| length | how many elements you can read and write |
| capacity | how far the window can grow before new memory is needed |

\`\`\`go
var s []int

fmt.Println(s == nil) // true
fmt.Println(len(s))   // 0
fmt.Println(cap(s))   // 0
\`\`\`

## The type has no number in it

\`[]int\` is a slice of ints. There is no count in the type, because the count changes as the program runs. An array is \`[3]int\`; a slice is \`[]int\`. That empty pair of brackets is the whole difference.

Because the size is not in the type, a function that takes \`[]int\` can accept a slice of any length. That flexibility is why slices carry almost every list in Go.

## nil is the natural zero

A slice declared with \`var\` has no backing array at all. It is \`nil\`, with length and capacity zero.

That sounds fragile, but Go makes \`nil\` slices pleasant. \`len\` returns 0, \`range\` does nothing, and \`append\` allocates on the first write. You do not need to initialise a slice before using it.

\`\`\`go
var s []int
s = append(s, 1)

fmt.Println(s) // [1]
\`\`\`

> **Gotcha:** a nil slice and an empty slice behave the same in Go but print differently in JSON. \`var s []string\` encodes as \`null\`, while \`s := []string{}\` encodes as \`[]\`. If an API contract needs an empty array, allocate one.

## Array or slice, at a glance

| Question | Array | Slice |
| :--- | :--- | :--- |
| Is the size in the type? | yes, \`[3]int\` | no, \`[]int\` |
| Can it grow? | no | yes, with \`append\` |
| Does assignment copy the data? | yes, all of it | no, just the header |
| Safe zero value? | yes, all zeros | yes, nil |

The last two rows are where most bugs live. Assignment copying is the array surprise from the previous lessons. Header copying is the slice surprise coming up.

## Start with a slice unless you cannot

Reach for \`[]T\` by default. Pick \`[N]T\` only when the count is a fact about the data and you want the compiler to enforce it. That choice keeps your functions flexible and your memory use normal.`,
    exercise: `You are writing the collector for a service health check. Before any probe has reported, the result list must exist, be empty, and cost nothing.

1. Declare \`var s []int\` with no literal and no \`make\`.
2. Print whether it is nil.
3. Print its length on the same line using \`%v\` and \`%d\`.

\`\`\`
Expected output:
nil=true len=0
\`\`\`

The word \`nil\` never appears in the output. \`%v\` prints the boolean result of the comparison.`,
    hints: [
      "A slice declared with `var` and no value is nil, with length 0.",
      "Compare with `s == nil` and read the size with `len(s)`.",
      "Print with `fmt.Printf(\"nil=%v len=%d\\n\", s == nil, len(s))`.",
    ],
    keyTakeaway:
      "A slice is a header of pointer, length and capacity. `var s []int` gives you a nil slice with length 0 that is still safe to append to.",
    starterCode: `package main

import "fmt"

func main() {
	var s []int
	fmt.Printf("nil=%v len=%d\\n", s == nil, len(s))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var s []int
	fmt.Printf("nil=%v len=%d\\n", s == nil, len(s))
}
`,
    tests: [{ id: "t1", description: "Prints nil=true len=0", type: "stdout_exact", expected: "nil=true len=0" }],
  },
  {
    id: "05-08",
    moduleId: "05-data-structures",
    title: "Make Reserves Room",
    slug: "slice-initialization",
    explanationMarkdown: `# Make Reserves Room

If you know a list will hold a thousand entries, telling Go that up front saves repeated copying. \`make\` is how you say it.

\`\`\`go
s := make([]int, 2, 5)
\`\`\`

That line reads as: a slice of ints, with 2 elements ready to use, backed by room for 5.

| Call | Length | Capacity | Elements |
| :--- | :--- | :--- | :--- |
| \`make([]int, 2)\` | 2 | 2 | two zeros |
| \`make([]int, 2, 5)\` | 2 | 5 | two zeros, room for three more |
| \`make([]int, 0, 5)\` | 0 | 5 | none, room for five |

## Length is usable now, capacity is room later

With a length of 2, \`s[0]\` and \`s[1]\` are valid. You can assign to them straight away because the elements exist and hold zeros.

\`\`\`go
s := make([]int, 2, 5)
s[0], s[1] = 10, 20

fmt.Println(s) // [10 20]
\`\`\`

With a length of 0, indexing panics. The capacity does not make \`s[0]\` valid. Capacity only tells \`append\` how far it can write before it must allocate.

> **Gotcha:** \`make([]int, 0, 5)\` followed by \`s[0] = 1\` panics with "index out of range". The room exists, but the slice says it is empty. Use \`append\` to move the length forward.

## Why the third argument exists

Every \`append\` that exceeds capacity copies the whole backing array into a bigger one. In a loop that builds a large list, that copy happens many times.

\`\`\`go
results := make([]int, 0, len(input))
for _, v := range input {
    results = append(results, v*2)
}
\`\`\`

Here the slice is empty but the buffer is sized. Every append fits, so the loop does one allocation instead of a dozen.

## Capacity is a hint, not a limit

You cannot append past capacity without allocation, but you can always reach capacity. \`cap(s)\` reports the current ceiling, and it grows when needed. Passing a capacity to \`make\` does not cap the final size; it only avoids early reallocations.

If you guess low, the code is still correct. It just copies more. If you guess high, you hold memory you may not use. For a thousand items the guess is easy. For a value you cannot predict, leave it out and let \`append\` handle it.

One constraint: the capacity must be at least the length. \`make([]int, 5, 2)\` is a compile error, and a negative size panics at runtime.`,
    exercise: `You are pre-building a fixed-size report buffer that starts with two known totals and can grow to five rows before it needs more memory.

1. Create \`s := make([]int, 2, 5)\`.
2. Fill the two existing slots with 10 and 20.
3. Print the contents, the length and the capacity in one line.

\`\`\`
Expected output:
[10 20] len=2 cap=5
\`\`\`

If you get \`len=0\`, you passed 0 as the length and then indexed a slot that did not exist yet.`,
    hints: [
      "`make([]T, len, cap)` sets both numbers, and the length is what you can index today.",
      "Assign the two slots with `s[0], s[1] = 10, 20`.",
      "Print with `fmt.Printf(\"%v len=%d cap=%d\\n\", s, len(s), cap(s))`.",
    ],
    keyTakeaway:
      "`make([]T, len, cap)` gives you `len` usable elements and `cap` total room. Pre-setting capacity avoids repeated copying when you know the final size.",
    starterCode: `package main

import "fmt"

func main() {
	s := make([]int, 2, 5)
	s[0], s[1] = 10, 20
	fmt.Printf("%v len=%d cap=%d\\n", s, len(s), cap(s))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := make([]int, 2, 5)
	s[0], s[1] = 10, 20
	fmt.Printf("%v len=%d cap=%d\\n", s, len(s), cap(s))
}
`,
    tests: [{ id: "t1", description: "Prints [10 20] len=2 cap=5", type: "stdout_exact", expected: "[10 20] len=2 cap=5" }],
  },
  {
    id: "05-09",
    moduleId: "05-data-structures",
    title: "Slice Literals Skip the Count",
    slug: "slice-literals",
    explanationMarkdown: `# Slice Literals Skip the Count

When you already know the values and the count does not matter, a slice literal is the shortest way to write them.

\`\`\`go
tags := []string{"api", "v1", "prod"}
\`\`\`

Notice what is missing: a number between the brackets, and an ellipsis. The type is \`[]string\`, a slice. Go allocates a backing array just large enough and points the slice at it.

| Literal | Type | Fixed size |
| :--- | :--- | :--- |
| \`[]string{"a", "b"}\` | \`[]string\` | no |
| \`[...]string{"a", "b"}\` | \`[2]string\` | yes |
| \`[2]string{"a", "b"}\` | \`[2]string\` | yes |

## One bracket pair decides the type

The difference between a slice literal and an array literal is only what sits inside the brackets. Nothing means slice. A number or \`...\` means array.

That one character changes assignment behaviour, function signatures, and whether \`append\` accepts the value. Read it carefully when you review code. A dropped pair of brackets in a struct field type is a real bug, and it compiles.

## A literal is already usable

You do not need \`make\` when you have the values. The slice comes with a length equal to the number of items and a capacity that matches.

\`\`\`go
tags := []string{"api", "v1", "prod"}

fmt.Println(tags)      // [api v1 prod]
fmt.Println(len(tags)) // 3
fmt.Println(cap(tags)) // 3
\`\`\`

Appending after that works normally. The first append will allocate, because the backing array is already full.

> **Gotcha:** an empty literal \`[]string{}\` is not nil. It has length 0 and a non-nil header, which is why it encodes as \`[]\` in JSON. \`var s []string\` encodes as \`null\`. Pick the one your API contract expects.

## Literals are for known, small lists

This form shines for defaults, allowed values, test fixtures and small lookup lists. It is a poor fit for data you read at runtime, because the compiler needs every element in the source.

A common pattern is a package-level table of allowed methods:

\`\`\`go
var allowedMethods = []string{"GET", "POST", "PUT"}
\`\`\`

Slices are values too, so treat that variable as read-only. Anyone in the package can append to it or overwrite a slot, and there is no \`const\` for slices in Go. If that matters, keep it unexported and hand out copies.

Treat a shared literal as a constant even though the compiler cannot enforce it. One package changing that slice is enough to break every other caller, and the bug will look random.`,
    exercise: `You are adding the default tag list for a container image. Three tags are known at build time and the list must be a slice so more can be appended later.

1. Create \`tags\` as a slice literal holding \`api\`, \`v1\` and \`prod\`, in that order.
2. Do not write a length anywhere.
3. Print the slice with one call.

\`\`\`
Expected output:
[api v1 prod]
\`\`\`

If your output has \`api v1 prod\` and no brackets, you printed the elements one by one instead of the slice.`,
    hints: [
      "A slice literal has empty brackets: `[]string{...}`. A number inside makes it an array.",
      "Write the three values in order inside the braces, separated by commas.",
      "`fmt.Println(tags)` prints a slice as `[api v1 prod]`.",
    ],
    keyTakeaway:
      "`[]T{...}` builds a slice, while `[N]T{...}` and `[...]T{...}` build fixed arrays. The brackets decide the type before the values matter.",
    starterCode: `package main

import "fmt"

func main() {
	tags := []string{"api", "v1", "prod"}
	fmt.Println(tags)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	tags := []string{"api", "v1", "prod"}
	fmt.Println(tags)
}
`,
    tests: [{ id: "t1", description: "Prints [api v1 prod]", type: "stdout_exact", expected: "[api v1 prod]" }],
  },
  {
    id: "05-10",
    moduleId: "05-data-structures",
    title: "len Counts, cap Reserves",
    slug: "len-and-cap",
    explanationMarkdown: `# len Counts, cap Reserves

Two numbers describe every slice, and they answer different questions. Mixing them up is how people write loops that skip data or panic on the last element.

| Call | Question it answers |
| :--- | :--- |
| \`len(s)\` | how many elements can I read and write right now? |
| \`cap(s)\` | how many elements fit before \`append\` needs new memory? |

\`\`\`go
s := make([]int, 0, 4)
s = append(s, 1, 2)

fmt.Println(len(s)) // 2
fmt.Println(cap(s)) // 4
\`\`\`

## Length is the safe boundary

Indexing is legal from 0 to \`len(s)-1\`. Capacity does not extend that range. A slice with length 2 and capacity 4 still panics on \`s[2]\`.

That surprises people who assume the room is usable. It is not. The elements past the length are either zero values waiting to be written by \`append\`, or leftover data from a previous use of the backing array.

> **Gotcha:** \`for i := 0; i < cap(s); i++\` is a bug when \`len(s) < cap(s)\`. Loop to \`len(s)\` and let \`append\` move the boundary when you need more.

## Appending inside capacity is cheap

When \`append\` fits in the current capacity, it writes into the existing backing array and returns a slice with a larger length. No allocation, no copy of the data.

\`\`\`go
s := make([]int, 0, 4)
fmt.Println(cap(s)) // 4

s = append(s, 10)
fmt.Println(len(s), cap(s)) // 1 4

s = append(s, 20)
fmt.Println(len(s), cap(s)) // 2 4
\`\`\`

The capacity stays put until it runs out. That is why a capacity hint pays off in a loop: every append inside the budget avoids a copy.

## Capacity growth is not a promise

Once you exceed capacity, Go allocates a new backing array and copies the elements across. The new capacity is usually larger, but the exact number is an implementation detail. It has changed between Go versions.

So never compute a result from \`cap(s)\`. Print it for teaching, use it for allocation decisions, but do not write logic that depends on it being 8 or 16.

The safe mental model is: capacity is at least the length, it may be more, and it can grow. Anything beyond that is not yours to rely on.

That is also the reason a fresh slice can panic on the first write. \`s := make([]int, 0, 4)\` followed by \`s[0] = 1\` fails even though the backing array has room. Length is the contract. Capacity is only the reserve.`,
    exercise: `You are filling a small queue with two jobs and want to confirm it never had to grow.

1. Start with \`s := make([]int, 0, 4)\`.
2. Append \`1\` and \`2\` as separate values in one call.
3. Print the length and the capacity in the format shown.

\`\`\`
Expected output:
len=2 cap=4
\`\`\`

If \`cap\` is larger than 4, you probably appended before setting the capacity, or used a literal instead of \`make\`.`,
    hints: [
      "`make([]int, 0, 4)` creates an empty slice with room for four elements.",
      "`append(s, 1, 2)` adds both values and returns the updated slice.",
      "Print with `fmt.Printf(\"len=%d cap=%d\\n\", len(s), cap(s))`.",
    ],
    keyTakeaway:
      "`len` is how much you can touch, `cap` is how much room exists before a reallocation. Index only up to `len`, and let `append` handle growth.",
    starterCode: `package main

import "fmt"

func main() {
	s := make([]int, 0, 4)
	s = append(s, 1, 2)
	fmt.Printf("len=%d cap=%d\\n", len(s), cap(s))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := make([]int, 0, 4)
	s = append(s, 1, 2)
	fmt.Printf("len=%d cap=%d\\n", len(s), cap(s))
}
`,
    tests: [{ id: "t1", description: "Prints len=2 cap=4", type: "stdout_exact", expected: "len=2 cap=4" }],
  },
  {
    id: "05-11",
    moduleId: "05-data-structures",
    title: "append Returns a New Slice",
    slug: "append",
    explanationMarkdown: `# append Returns a New Slice

This is the line that trips up every new Go programmer at least once:

\`\`\`go
s := []int{1, 2}
append(s, 3)      // result thrown away

fmt.Println(s)    // [1 2]
\`\`\`

\`append\` does not modify the variable you pass. It returns a slice, and you have to store it.

## The return value is the slice

The reason is mechanical. A slice is a header of pointer, length and capacity. \`append\` may need a bigger backing array, so it creates a new one and returns a header that points at it. Your old variable still describes the old array.

\`\`\`go
s := []int{1, 2}
s = append(s, 3)

fmt.Println(s) // [1 2 3]
\`\`\`

The idiom is always \`s = append(s, x)\`. If you see a bare \`append(...)\` with no assignment, it is a bug, even if it compiles.

> **Gotcha:** the compiler will not warn you. \`append(s, 3)\` is a valid expression, and its result is a valid value. Discarding it is legal Go, and the data silently never lands.

## Several values, then a whole slice

\`append\` accepts more than one new element:

\`\`\`go
s = append(s, 3, 4)
\`\`\`

To add every element of another slice, use \`...\` after it. That spreads the slice into individual arguments:

\`\`\`go
more := []int{5, 6}
s = append(s, more...)

fmt.Println(s) // [1 2 3 4 5 6]
\`\`\`

Without the \`...\` you get a compile error, because \`append\` would see a \`[]int\` where an \`int\` is expected. It cannot guess that you meant the elements.

## nil is a fine starting point

\`append\` works on a nil slice. The first call allocates exactly enough room, and the result is a normal slice.

\`\`\`go
var s []string
s = append(s, "ready")

fmt.Println(s) // [ready]
\`\`\`

That makes a common pattern safe: declare the result with \`var out []T\`, fill it in a loop, return it. No pre-check, no \`make\` needed. When the loop runs zero times you return nil, which ranges and len handle without complaint.

## Appending to a shared backing array

If two slices share an array and there is spare capacity, an append to one can write into space the other can see. The next lesson on backing arrays covers that. For now, remember the simple rule: own your result by assigning it, and copy when you need a true clone.

One detail that confuses people: when the append fits in spare capacity, it writes into the existing array. The returned header is still the one you must keep, because only it has the new length. That is why the assignment is never optional, even when the data looks like it is already in place.`,
    exercise: `You are assembling a list of job IDs from two sources: two known IDs, then a batch that arrives as its own slice.

1. Start with \`s := []int{1, 2}\`.
2. Append \`3\` and \`4\` in one call.
3. Put \`5\` and \`6\` in a slice called \`more\`, then append all of it with \`...\`.
4. Print the final slice.

\`\`\`
Expected output:
[1 2 3 4 5 6]
\`\`\`

If the output is \`[1 2]\`, you forgot to assign the result of \`append\` back to \`s\`.`,
    hints: [
      "`append` returns the updated slice, so it must be assigned: `s = append(s, ...)`.",
      "Several values go in one call, and a whole slice is spread with `more...`.",
      "Finish with `fmt.Println(s)` to print all six values.",
    ],
    keyTakeaway:
      "`append` never mutates your variable. It returns a slice, so always write `s = append(s, x)`, and use `other...` to add a whole slice.",
    starterCode: `package main

import "fmt"

func main() {
	s := []int{1, 2}
	s = append(s, 3, 4)
	more := []int{5, 6}
	s = append(s, more...)
	fmt.Println(s)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := []int{1, 2}
	s = append(s, 3, 4)
	more := []int{5, 6}
	s = append(s, more...)
	fmt.Println(s)
}
`,
    tests: [{ id: "t1", description: "Prints [1 2 3 4 5 6]", type: "stdout_exact", expected: "[1 2 3 4 5 6]" }],
  },
  {
    id: "05-12",
    moduleId: "05-data-structures",
    title: "Copy Makes an Independent Clone",
    slug: "copy",
    explanationMarkdown: `# Copy Makes an Independent Clone

A slice assignment does not clone. It copies the header, so both names keep pointing at the same elements. If you need a real second copy, \`copy\` is the tool.

\`\`\`go
src := []int{10, 20, 30}
dst := make([]int, len(src))
copy(dst, src)
\`\`\`

Now \`dst\` has its own backing array. Writing to one cannot change the other.

## copy stops at the shorter side

\`copy(dst, src)\` moves \`min(len(dst), len(src))\` elements and returns that count. It never panics on a length mismatch. It just copies less than you might expect.

| Lengths | Elements copied |
| :--- | :--- |
| \`len(dst) = 3\`, \`len(src) = 3\` | 3 |
| \`len(dst) = 2\`, \`len(src) = 5\` | 2 |
| \`len(dst) = 0\`, \`len(src) = 5\` | 0 |

That last row is the classic bug. \`dst := []int{}\` has length zero, so \`copy(dst, src)\` copies nothing and returns 0. You need to allocate first.

> **Gotcha:** \`copy\` fills the destination from the start. It does not append and it does not grow the destination. Size the destination with \`make([]T, len(src))\` when you want a full clone.

## The clone pattern

\`\`\`go
src := []int{10, 20, 30}
dst := make([]int, len(src))
copy(dst, src)

dst[0] = 99

fmt.Println(src[0]) // 10
fmt.Println(dst[0]) // 99
\`\`\`

That is four lines, and it is worth memorising. Since Go 1.21 there is also \`slices.Clone(src)\`, which does the same thing and reads better. \`copy\` is still everywhere in older code and in code that reuses a buffer.

## When you must copy

Three situations come up often:

- **You are keeping a small piece of a huge buffer.** A sub-slice pins the whole backing array in memory. Copy the part you need and let the big one go.
- **You are handing data to another goroutine.** Two goroutines writing the same backing array without a lock is a race. A copy gives each side its own memory.
- **You are caching a result.** If a caller can mutate the slice you returned, your cache changes underneath you. Return a copy.

## Copying part of a slice

Because \`copy\` works on ranges, you can move a section without slicing:

\`\`\`go
whole := make([]int, 5)
n := copy(whole[1:], []int{7, 8})

fmt.Println(whole, n) // [0 7 8 0 0] 2
\`\`\`

The destination window is two slots wide, so only two values move. This is how people insert into the middle of a slice without a loop.`,
    exercise: `You are returning a configuration slice from a cache. A caller mutates the first element, and the next caller gets corrupted data. Fix it by cloning.

1. Start with \`src := []int{10, 20, 30}\`.
2. Allocate \`dst\` with the same length as \`src\`.
3. Copy the values across.
4. Change \`dst[0]\` to 99 and print the first element of each slice.

\`\`\`
Expected output:
src[0]=10 dst[0]=99
\`\`\`

If both print 99, \`dst\` is an alias, not a clone. Check that you called \`make\`, not \`dst := src\`.`,
    hints: [
      "`copy(dst, src)` only works on a destination that already has length.",
      "Allocate with `dst := make([]int, len(src))` before calling `copy`.",
      "After `copy(dst, src)`, set `dst[0] = 99` and print both first elements.",
    ],
    keyTakeaway:
      "`copy(dst, src)` copies `min(len(dst), len(src))` elements into space that already exists. Allocate with `make` first, or you clone nothing.",
    starterCode: `package main

import "fmt"

func main() {
	src := []int{10, 20, 30}
	dst := make([]int, len(src))
	copy(dst, src)
	dst[0] = 99
	fmt.Printf("src[0]=%d dst[0]=%d\\n", src[0], dst[0])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	src := []int{10, 20, 30}
	dst := make([]int, len(src))
	copy(dst, src)
	dst[0] = 99
	fmt.Printf("src[0]=%d dst[0]=%d\\n", src[0], dst[0])
}
`,
    tests: [{ id: "t1", description: "Prints src[0]=10 dst[0]=99", type: "stdout_exact", expected: "src[0]=10 dst[0]=99" }],
  },
  {
    id: "05-13",
    moduleId: "05-data-structures",
    title: "Slicing Takes a Half Open Range",
    slug: "slicing-arrays-and-slices",
    explanationMarkdown: `# Slicing Takes a Half Open Range

Paging, trimming a prefix, taking the first ten results. All of that is slicing, and Go does it with one syntax: \`s[low:high]\`.

The most important thing to know is that \`high\` is excluded. \`nums[1:4]\` gives you indexes 1, 2 and 3. That half-open choice is not an accident; it makes lengths add up without plus-one arithmetic.

| Expression | Elements | Length |
| :--- | :--- | :--- |
| \`nums[1:4]\` | indexes 1, 2, 3 | 3 |
| \`nums[:2]\` | indexes 0, 1 | 2 |
| \`nums[3:]\` | indexes 3 to end | len minus 3 |
| \`nums[:]\` | the whole thing | the same length |

\`\`\`go
nums := []int{10, 20, 30, 40, 50}
mid := nums[1:4]

fmt.Println(mid)      // [20 30 40]
fmt.Println(len(mid)) // 3
\`\`\`

## Missing bounds have defaults

\`low\` defaults to 0 and \`high\` defaults to \`len(s)\`. So \`s[:2]\` means the first two elements, and \`s[2:]\` means everything from index 2 to the end.

Both are common in real code because they survive a change in length. \`s[len(s)-1:]\` still gives the last element when the slice grows.

> **Gotcha:** the bounds are checked against capacity, not against length, when you slice a slice. \`s[0:cap(s)]\` is legal even when \`len(s)\` is smaller. It re-exposes the spare room as elements, including whatever data was there before. That is useful for buffers and dangerous for data you thought was hidden.

## The result shares memory

Slicing does not copy. \`mid\` points into the same backing array as \`nums\`, just starting later and ending sooner.

That makes slicing O(1). It also means writing to \`mid[0]\` changes \`nums[1]\`. The next lessons cover that in detail, because it causes real bugs in real code.

For a slice of strings this is usually fine. For a slice of byte buffers, shared memory plus an append is how one request corrupts another.

## Cap the slice when you need isolation

The three-index form controls capacity as well:

\`\`\`go
part := nums[1:3:3]
\`\`\`

Here the length is 2 and the capacity is 2. An append to \`part\` must allocate, so it cannot overwrite \`nums[3]\`. Use this when you hand a sub-slice to code that might append to it.

## Slicing an array works too

The same syntax applies to arrays, and the result is a slice that points at the array:

\`\`\`go
var buf [8]byte
head := buf[:4]
\`\`\`

This is how you pass part of a fixed buffer to code that wants a slice. The array stays fixed; the slice is just a window onto it.`,
    exercise: `A log viewer needs the middle three events from a five-event page. You want the sub-slice, not a new copy.

1. Start with \`nums := []int{10, 20, 30, 40, 50}\`.
2. Take the range that starts at index 1 and stops before index 4.
3. Print the result.

\`\`\`
Expected output:
[20 30 40]
\`\`\`

A result of \`[20 30 40 50]\` means your upper bound was 5, not 4.`,
    hints: [
      "The lower bound is included and the upper bound is excluded, so start at 1 and stop at 4.",
      "Write `nums[1:4]` and store it in a variable.",
      "`fmt.Println(mid)` prints `[20 30 40]`.",
    ],
    keyTakeaway:
      "`s[low:high]` includes `low` and excludes `high`, costs no allocation, and shares the original backing array.",
    starterCode: `package main

import "fmt"

func main() {
	nums := []int{10, 20, 30, 40, 50}
	mid := nums[1:4]
	fmt.Println(mid)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	nums := []int{10, 20, 30, 40, 50}
	mid := nums[1:4]
	fmt.Println(mid)
}
`,
    tests: [{ id: "t1", description: "Prints [20 30 40]", type: "stdout_exact", expected: "[20 30 40]" }],
  },
  {
    id: "05-14",
    moduleId: "05-data-structures",
    title: "A Nil Slice Is Ready to Use",
    slug: "nil-slices",
    explanationMarkdown: `# A Nil Slice Is Ready to Use

Most languages make you initialise a list before you use it. Go does not. A nil slice is a working, empty slice, and \`append\` will allocate on the first write.

\`\`\`go
var s []string

fmt.Println(len(s)) // 0
s = append(s, "ready")
fmt.Println(s)      // [ready]
\`\`\`

No \`make\`, no constructor, no nil check. That is the intended way to build a slice you fill later.

## Which operations are safe

| Operation | On a nil slice |
| :--- | :--- |
| \`len(s)\` | 0 |
| \`cap(s)\` | 0 |
| \`range s\` | runs zero times |
| \`append(s, x)\` | allocates and works |
| \`copy(dst, s)\` | copies nothing, returns 0 |
| \`s[0]\` | panics |

Reading is safe because there is nothing to read. Writing by index panics because there is no backing array and no length to index into. Growing by \`append\` is safe because it allocates a new array first.

> **Gotcha:** \`append\` returns a new slice, so a nil slice only becomes usable when you assign the result. \`append(s, "x")\` on its own leaves \`s\` nil and throws the new slice away.

## nil and empty are different values

Both have length 0 and behave the same in Go code. They differ when they leave Go:

\`\`\`go
var a []string   // nil  -> JSON null
b := []string{}  // empty -> JSON []

json.Marshal(a) // null
json.Marshal(b) // []
\`\`\`

If a client expects a list, \`null\` can break it. That is the one case where the choice matters. Otherwise, prefer \`var s []T\`: it allocates nothing and reads cleanly.

\`s == nil\` is also a useful signal. Some APIs return nil to mean "not loaded" and an empty slice to mean "loaded, found nothing". Go can express both, and callers can tell them apart.

## Where the pattern shows up

The most common shape is a function that collects results:

\`\`\`go
func activeUsers(users []User) []User {
    var out []User
    for _, u := range users {
        if u.Active {
            out = append(out, u)
        }
    }
    return out
}
\`\`\`

If no user matches, \`out\` is nil. The caller can call \`len\` on it, range over it, or append to it without a check. That is a lot of safety for one \`var\`.

## Do not test for nil by reflex

Since nil slices work, a nil check before ranging or appending is noise. The one place to check is when nil versus empty carries meaning in your own API. Everywhere else, let the language handle it and keep the function shorter.`,
    exercise: `You are writing a queue that starts empty and takes its first job from a normal append. No constructor, no make call.

1. Declare \`var s []string\` with no value.
2. Append \`"ready"\` to it and assign the result back.
3. Print the slice.

\`\`\`
Expected output:
[ready]
\`\`\`

If the output is \`[]\`, you called \`append\` without assigning the result.`,
    hints: [
      "A nil slice needs no setup; `append` will allocate the backing array on the first call.",
      "Write `s = append(s, \"ready\")`, with the assignment.",
      "`fmt.Println(s)` prints `[ready]`.",
    ],
    keyTakeaway:
      "A nil slice is safe to `len`, `range` and `append`. It only becomes a problem when you index it before anything has been added.",
    starterCode: `package main

import "fmt"

func main() {
	var s []string
	s = append(s, "ready")
	fmt.Println(s)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var s []string
	s = append(s, "ready")
	fmt.Println(s)
}
`,
    tests: [{ id: "t1", description: "Prints [ready]", type: "stdout_exact", expected: "[ready]" }],
  },
  {
    id: "05-15",
    moduleId: "05-data-structures",
    title: "A Slice Is Three Words",
    slug: "slice-internals",
    explanationMarkdown: `# A Slice Is Three Words

A slice looks like a list, but it is really a tiny struct passed by value. On a 64-bit machine it is 24 bytes: a pointer, a length and a capacity.

\`\`\`go
type sliceHeader struct {
    data *T
    len  int
    cap  int
}
\`\`\`

That is not the real declaration in the runtime, but it is accurate enough to reason about every slice bug you will meet.

| Word | What it holds |
| :--- | :--- |
| pointer | address of the first visible element |
| length | how many elements you can index |
| capacity | how many fit before \`append\` reallocates |

## Passing a slice copies the header

When you call a function with a slice, Go copies those 24 bytes. The new header points at the same backing array.

\`\`\`go
func zeroFirst(s []int) {
    if len(s) > 0 {
        s[0] = 0
    }
}

nums := []int{5, 6, 7}
zeroFirst(nums)

fmt.Println(nums) // [0 6 7]
\`\`\`

The function did not receive the slice variable. It received a copy of the description, and that description points at your data. So writing \`s[0]\` lands in your array.

> **Why it matters:** this is the opposite of an array, where the call copies every element. A slice gives a function cheap access to your data, and the bill is that the function can change it. That is why the standard library documents which functions mutate their input.

## What does not travel back

The function can write elements. It cannot change your length or capacity, because those live in your copy of the header.

\`\`\`go
func addOne(s []int) {
    s = append(s, 1) // reassigns the local header only
}

nums := []int{5, 6, 7}
addOne(nums)

fmt.Println(nums) // [5 6 7]
\`\`\`

Inside the function the append may allocate a new array and fill the local header. The caller's header still points at the old array with length 3. The work is lost.

To return more data, return the slice:

\`\`\`go
func addOne(s []int) []int {
    return append(s, 1)
}

nums = addOne(nums)
\`\`\`

## Reading a signature with this in mind

When a function takes \`[]T\`, assume it may change the elements. When it returns \`[]T\`, it may have grown or replaced the slice. When you need both, take a slice and return a slice.

You cannot see the header fields directly in Go. \`len\` and \`cap\` read them for you, and there is no API to set them. The mental model is enough: element writes are shared, header changes are local.`,
    exercise: `You are testing a helper that clears the first slot of a reading buffer before reuse. The call must change the caller's slice, and you want to prove it does.

1. Define \`func zeroFirst(s []int)\` that sets \`s[0]\` to 0 when the slice is not empty.
2. Create \`nums := []int{5, 6, 7}\` in \`main\`.
3. Call the function and print \`nums\`.

\`\`\`
Expected output:
[0 6 7]
\`\`\`

If the output is \`[5 6 7]\`, you returned a new slice from the function instead of writing through the one you were given.`,
    hints: [
      "A slice argument shares the backing array, so writing `s[0]` is visible to the caller.",
      "Guard the write with `if len(s) > 0` before touching index 0.",
      "In `main`, call `zeroFirst(nums)` and then `fmt.Println(nums)`.",
    ],
    keyTakeaway:
      "A slice is a pointer, a length and a capacity passed by value. Element writes are visible to the caller, but reassigning the slice is not.",
    starterCode: `package main

import "fmt"

func zeroFirst(s []int) {
	if len(s) > 0 {
		s[0] = 0
	}
}

func main() {
	nums := []int{5, 6, 7}
	zeroFirst(nums)
	fmt.Println(nums)
}
`,
    solutionCode: `package main

import "fmt"

func zeroFirst(s []int) {
	if len(s) > 0 {
		s[0] = 0
	}
}

func main() {
	nums := []int{5, 6, 7}
	zeroFirst(nums)
	fmt.Println(nums)
}
`,
    tests: [{ id: "t1", description: "Prints [0 6 7]", type: "stdout_exact", expected: "[0 6 7]" }],
  },
  {
    id: "05-16",
    moduleId: "05-data-structures",
    title: "Sub Slices Share Memory",
    slug: "backing-arrays",
    explanationMarkdown: `# Sub Slices Share Memory

Slicing is cheap because it does not copy. The cost is that two slices can describe the same memory, and a write through one shows up in the other.

\`\`\`go
orig := []int{1, 2, 3, 4}
sub := orig[1:3]

sub[0] = 99

fmt.Println(orig) // [1 99 3 4]
fmt.Println(sub)  // [99 3]
\`\`\`

\`sub[0]\` and \`orig[1]\` are the same slot. Changing one is changing both.

## One array, two windows

Picture the backing array as a row of boxes. \`orig\` starts at box 0 and sees four. \`sub\` starts at box 1 and sees two. Neither owns the boxes; both can write to the ones they can see.

| Slice | Starts at | Length | Capacity |
| :--- | :--- | :--- | :--- |
| \`orig\` | 0 | 4 | 4 |
| \`orig[1:3]\` | 1 | 2 | 3 |

Capacity is measured from the start of the window to the end of the array, so \`sub\` has 3 slots of room even though its length is 2.

## append can write past the window

That spare capacity is where the nasty bug lives. An append to \`sub\` can write into \`orig[3]\`, because the slot is inside \`sub\`'s capacity.

\`\`\`go
orig := []int{1, 2, 3, 4}
sub := orig[1:3]

sub = append(sub, 99)

fmt.Println(sub)  // [2 3 99]
fmt.Println(orig) // [1 2 3 99]
\`\`\`

Nothing was reallocated, so the append landed in the parent array. A function that appends to a sub-slice it was given can silently change your data.

> **Gotcha:** this is why slicing to the end is safer than slicing a small piece. \`orig[1:]\` has capacity 3 and length 3, so the first append must allocate and the parent is safe.

## The three index form

You can cap the slice at the point where it ends:

\`\`\`go
safe := orig[1:3:3]
\`\`\`

The third number is the maximum index the slice may reach by slicing, which sets capacity to 2. Now an append has no room and must allocate. The parent array cannot be touched.

The rule is short: if you hand a sub-slice to code that might append, cap it.

## When sharing is the feature

Sharing is not a bug in itself. It saves memory and copies. Parsing a large buffer into fields, where each field is a sub-slice of the input, works well because the bytes are already there.

The danger is ownership. Two pieces of code think they own the same memory, and one of them changes it. Decide who owns the data, then either share deliberately or copy.`,
    exercise: `You are reproducing a report where a helper edited data the caller thought it owned. Show the shared memory in one run.

1. Start with \`orig := []int{1, 2, 3, 4}\`.
2. Take \`sub := orig[1:3]\`.
3. Set \`sub[0]\` to 99.
4. Print \`orig\` and confirm the change landed.

\`\`\`
Expected output:
[1 99 3 4]
\`\`\`

If the output is \`[1 2 3 4]\`, you copied the slice with \`make\` plus \`copy\` somewhere.`,
    hints: [
      "Slicing does not copy, so both variables describe the same backing array.",
      "`orig[1:3]` starts at index 1. Its first slot is the same slot as `orig[1]`.",
      "Set `sub[0] = 99` and print `orig`.",
    ],
    keyTakeaway:
      "Sub-slices alias the parent array. Writing through one changes the other, and an append inside spare capacity can overwrite the parent too.",
    starterCode: `package main

import "fmt"

func main() {
	orig := []int{1, 2, 3, 4}
	sub := orig[1:3]
	sub[0] = 99
	fmt.Println(orig)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	orig := []int{1, 2, 3, 4}
	sub := orig[1:3]
	sub[0] = 99
	fmt.Println(orig)
}
`,
    tests: [{ id: "t1", description: "Prints [1 99 3 4]", type: "stdout_exact", expected: "[1 99 3 4]" }],
  },
  {
    id: "05-17",
    moduleId: "05-data-structures",
    title: "Growth Happens Behind append",
    slug: "slice-capacity-and-reallocation",
    explanationMarkdown: `# Growth Happens Behind append

\`append\` looks like it just adds an item. Under the surface it may allocate a new array, copy everything, and return a new slice. Most of the time you never notice.

You should still know when it happens, because the cost is not free and the memory address changes.

## The three step reallocation

When an append needs more room than \`cap(s)\`:

1. Go allocates a new backing array with more capacity.
2. It copies the existing elements into it.
3. It writes the new value and returns a header pointing at the new array.

\`\`\`go
s := make([]int, 0, 2)
s = append(s, 1, 2) // fits, cap stays 2
s = append(s, 3)    // no room, new array

fmt.Println(len(s), cap(s)) // 3 4 or more
\`\`\`

The extra capacity is not specified by the language. It is chosen by the runtime to keep future appends cheap.

## Growth is geometric

If each append allocated exactly one more slot, building a list of a million elements would copy about half a trillion values. Growth avoids that by adding a chunk each time.

Small slices roughly double. Large slices grow by a smaller factor, around 1.25. Either way, the number of reallocations is logarithmic, so the total copying stays proportional to the final size.

That is what people mean by amortized O(1). A single append can be expensive; a million appends average out to cheap.

> **Gotcha:** old slices keep pointing at the old array after a reallocation. If two slices were sharing memory and one grows, they stop sharing. Writes through the other one will not appear in the grown slice.

## Do not hardcode the capacity

The exact capacity after growth is an implementation detail and has changed between Go releases. Code that expects 8, or 16, or exactly double, breaks on an upgrade.

\`\`\`go
fmt.Println(cap(s) >= 5) // safe: only assumes enough room
\`\`\`

Compare against a bound, not an exact number, and only for logging or allocation decisions.

## Give append a budget when you can

If you know the final size, say so:

\`\`\`go
out := make([]int, 0, len(input))
for _, v := range input {
    out = append(out, v*2)
}
\`\`\`

One allocation, no copying, no old arrays left for the garbage collector. This is the single easiest performance win in most Go programs, and it costs one extra argument.

It also changes sharing. Two slices that pointed at the same array before a growth point at different arrays afterwards. If a function kept the old slice, its view is now frozen at the old data.`,
    exercise: `You are appending five values to a nil slice one at a time, then reporting whether the slice ever had to grow.

1. Declare \`var s []int\`.
2. Loop from 0 to 4, appending the loop counter each time.
3. Print the length and whether capacity reached at least 5.

\`\`\`
Expected output:
len=5 cap>=5:true
\`\`\`

The exact capacity is not printed on purpose. It is a runtime detail and may differ between Go versions.`,
    hints: [
      "A nil slice starts with capacity 0, so the first append must allocate.",
      "Loop with `for i := 0; i < 5; i++` and call `s = append(s, i)` inside.",
      "Print with `fmt.Printf(\"len=%d cap>=5:%v\\n\", len(s), cap(s) >= 5)`.",
    ],
    keyTakeaway:
      "When `append` runs out of capacity it allocates a bigger array and copies the elements. Growth is geometric, so the average cost per append stays constant.",
    starterCode: `package main

import "fmt"

func main() {
	var s []int
	for i := 0; i < 5; i++ {
		s = append(s, i)
	}
	fmt.Printf("len=%d cap>=5:%v\\n", len(s), cap(s) >= 5)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var s []int
	for i := 0; i < 5; i++ {
		s = append(s, i)
	}
	fmt.Printf("len=%d cap>=5:%v\\n", len(s), cap(s) >= 5)
}
`,
    tests: [{ id: "t1", description: "Prints len=5 cap>=5:true", type: "stdout_exact", expected: "len=5 cap>=5:true" }],
  },
  {
    id: "05-18",
    moduleId: "05-data-structures",
    title: "Small Slices Can Pin Big Buffers",
    slug: "memory-behavior-of-slices",
    explanationMarkdown: `# Small Slices Can Pin Big Buffers

Here is a memory bug that no test will catch. You read a 10 MB file into a byte slice, keep the first three bytes as a header, and throw the rest away. The program still holds 10 MB.

\`\`\`go
big := []byte("abcdefghij")
header := big[:3]
\`\`\`

\`header\` points into \`big\`'s array. The garbage collector keeps an array alive if any slice still points at it, and it cannot free part of an array. So the whole buffer stays.

## The pointer is the reason

A slice header holds a pointer to the first element. It has no way to say "only these bytes matter, you can free the rest". As far as the collector is concerned, the pointer is a live reference to the start of the allocation.

This matters most with large buffers: request bodies, file contents, decompressed data, image pixels. Keeping a tiny piece of one is common, and the cost is invisible.

> **Why it matters:** a service that handles 10 MB uploads and stores a 20 byte ID from each one can hold gigabytes of dead weight. Memory profiles show the big arrays, but the code that allocated them is long gone.

## Copy out what you need

The fix is one allocation and one copy:

\`\`\`go
small := make([]byte, 3)
copy(small, big[:3])
\`\`\`

Now \`small\` has its own three byte array. When \`big\` goes out of scope, nothing references it and the collector can take it back.

The same rule applies to strings from a large buffer, though there is no \`copy\` shortcut. \`string(b)\` always makes a new string, so converting a sub-slice to a string already detaches it. \`string(b[:3])\` is safe; \`b[:3]\` is not.

## When not to bother

Do not copy everything by reflex. If the buffer is small, or it lives as long as the program, or you are keeping most of the data, copying just adds work.

The question is simple: will the original array be freed soon while I hold a small piece of it? If yes, copy. If no, share.

A test can help. Read the memory profile before and after, or benchmark the allocation. Guessing at memory behaviour is how people optimise the wrong loop.

## Strings have the same shape

A Go string is a pointer and a length, and a substring shares the bytes. \`s[2:5]\` on a 1 MB string keeps the whole megabyte alive. \`strings.Clone(s[2:5])\` detaches it when that matters.

The lesson is not "always copy". It is that a slice or a string is a view, and a view keeps the original alive. Know when you are holding one.`,
    exercise: `A worker reads a large payload and needs only the three byte magic header. You want the header to survive without keeping the whole payload in memory.

1. Create \`big := []byte("abcdefghij")\`.
2. Allocate \`small\` with room for exactly 3 bytes.
3. Copy the first three bytes of \`big\` into \`small\`.
4. Print the header as a string, then its length and capacity.

\`\`\`
Expected output:
abc len=3 cap=3
\`\`\`

If \`cap\` is 10, you sliced \`big\` instead of copying it, so the big array is still pinned.`,
    hints: [
      "A sub-slice keeps the whole backing array alive, so you need a fresh allocation.",
      "Allocate with `small := make([]byte, 3)` and call `copy(small, big[:3])`.",
      "Print with `fmt.Printf(\"%s len=%d cap=%d\\n\", string(small), len(small), cap(small))`.",
    ],
    keyTakeaway:
      "A sub-slice keeps its whole backing array alive. Copy the small piece you need with `copy` so the large buffer can be freed.",
    starterCode: `package main

import "fmt"

func main() {
	big := []byte("abcdefghij")
	small := make([]byte, 3)
	copy(small, big[:3])
	fmt.Printf("%s len=%d cap=%d\\n", string(small), len(small), cap(small))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	big := []byte("abcdefghij")
	small := make([]byte, 3)
	copy(small, big[:3])
	fmt.Printf("%s len=%d cap=%d\\n", string(small), len(small), cap(small))
}
`,
    tests: [{ id: "t1", description: "Prints abc len=3 cap=3", type: "stdout_exact", expected: "abc len=3 cap=3" }],
  },

  // --- MAPS (10) ---
  {
    id: "05-19",
    moduleId: "05-data-structures",
    title: "Maps Are Lookup Tables",
    slug: "map-declaration",
    explanationMarkdown: `# Maps Are Lookup Tables

A slice answers "what is at position 7". A map answers "what is stored under this name". That second question shows up everywhere: a cache keyed by URL, a count keyed by word, a config keyed by environment variable.

A map type names both sides of the lookup:

\`\`\`go
var scores map[string]int
\`\`\`

The key type is \`string\`. The value type is \`int\`. Every key in this map is a string and every value is an int. Go will not let you mix them.

| Type | Key | Value |
| :--- | :--- | :--- |
| \`map[string]int\` | string | int |
| \`map[int]string\` | int | string |
| \`map[string][]byte\` | string | byte slice |

## The zero value is nil

A map declared with \`var\` has no storage. It is nil, and its length is 0.

\`\`\`go
var m map[string]int

fmt.Println(m == nil) // true
fmt.Println(len(m))   // 0
fmt.Println(m["x"])   // 0
\`\`\`

Reading works. Looking up a key in a nil map returns the value type's zero value, which is why the last line prints 0 and does not panic.

Writing does not work. \`m["x"] = 1\` on a nil map panics with "assignment to entry in nil map". You must initialise it first, which is the next lesson.

> **Gotcha:** this is the one place where Go's friendly zero values stop being friendly. A nil slice accepts an append. A nil map rejects an assignment. The asymmetry catches everybody once.

## Keys must be comparable

Not every type can be a key. Go needs to compare keys, so the key type must support \`==\`.

| Key type | Allowed |
| :--- | :--- |
| \`string\`, \`int\`, \`bool\` | yes |
| structs of comparable fields | yes |
| arrays of comparable elements | yes |
| slices, maps, functions | no |

A \`map[[]int]string\` does not compile, because two slices are not comparable in the way a map needs.

If you need a composite key, build a comparable one. \`fmt.Sprintf("%d:%d", a, b)\` is a quick string key. A small struct with two int fields works and avoids the formatting cost.

## Values are copied on the way in and out

Assigning \`m[k] = v\` stores a copy of \`v\`. Reading \`m[k]\` gives you a copy too. That is fine for numbers and strings, and it matters for large structs.

It also means you cannot take the address of a map value. \`&m[k]\` does not compile, because the value in the table is not the same object you would be pointing at. Read, change the local copy, then write it back.

## A map is a reference type in practice

Copying a map variable does not copy the entries. Both names refer to the same table:

\`\`\`go
a := map[string]int{"x": 1}
b := a
b["x"] = 2

fmt.Println(a["x"]) // 2
\`\`\`

That is the opposite of an array and the same as a slice. Keep it in mind when you pass a map to a function: the function can add and remove entries, and you will see it.`,
    exercise: `You are writing the first step of a word frequency tool. Before any text is read, the table must exist as an empty map, and you want to confirm it is still nil.

1. Declare \`var m map[string]int\` with no literal and no \`make\`.
2. Print whether it is nil.
3. Print its length on the same line.

\`\`\`
Expected output:
nil=true len=0
\`\`\`

Do not write to the map. A write on a nil map panics, which is the point of the next lesson.`,
    hints: [
      "A map declared with `var` and no value is nil, not an empty table.",
      "Compare with `m == nil` and read the size with `len(m)`.",
      "Print with `fmt.Printf(\"nil=%v len=%d\\n\", m == nil, len(m))`.",
    ],
    keyTakeaway:
      "`var m map[K]V` gives you a nil map you can read from but not write to. Keys must be comparable, so slices, maps and functions are out.",
    starterCode: `package main

import "fmt"

func main() {
	var m map[string]int
	fmt.Printf("nil=%v len=%d\\n", m == nil, len(m))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var m map[string]int
	fmt.Printf("nil=%v len=%d\\n", m == nil, len(m))
}
`,
    tests: [{ id: "t1", description: "Prints nil=true len=0", type: "stdout_exact", expected: "nil=true len=0" }],
  },
  {
    id: "05-20",
    moduleId: "05-data-structures",
    title: "Initialize Before You Write",
    slug: "map-initialization",
    explanationMarkdown: `# Initialize Before You Write

A nil map can be read but not written. So the first real step with any map is creating it, and Go gives you two ways.

\`\`\`go
// literal: values known now
ports := map[string]int{"http": 80, "https": 443}

// make: values arrive later
counts := make(map[string]int)
\`\`\`

Both produce a usable, empty table. The difference is whether you have the data at the point of declaration.

## The literal form

A map literal lists key-value pairs inside braces, with a colon between key and value:

\`\`\`go
ports := map[string]int{
    "http":  80,
    "https": 443,
}

fmt.Println(ports["https"]) // 443
\`\`\`

The compiler counts the pairs and sizes the table for you. This is the right form for static lookup tables: status codes, port numbers, unit conversions.

## The make form

When entries come from a loop or a request, start empty:

\`\`\`go
m := make(map[string]int)
m["apples"] = 3
m["oranges"] = 5

fmt.Println(len(m)) // 2
\`\`\`

\`make\` also takes a size hint. It is not a limit, just an estimate that saves rehashing as the table grows:

\`\`\`go
m := make(map[string]int, 1000)
\`\`\`

That is worth doing when you know roughly how many keys you will add. For ten entries it makes no difference you can measure.

A map made with \`make\` still has no entries. Creating it only allocates the bucket array. \`len\` stays at 0 until you assign a key.

> **Gotcha:** \`make(map[string]int)\` with no size is not the same as \`var m map[string]int\`. The first is empty and writable. The second is nil and panics on write. If you see a panic about a nil map, find the declaration.

## Reading a missing key is safe

Once the map exists, any key you ask for returns something. Missing keys produce the value type's zero value:

\`\`\`go
fmt.Println(m["bananas"]) // 0
\`\`\`

No error, no panic, no special case. That is convenient for counters and dangerous when 0 is a real value. The lesson on the comma-ok idiom covers how to tell the difference.

## Choose by where the data comes from

| Data source | Use |
| :--- | :--- |
| known at compile time | literal |
| built in a loop | \`make(map[K]V)\` |
| size known up front | \`make(map[K]V, n)\` |

The hint is not required. It never changes behaviour, only how often the table rebuilds itself as it fills.

One last thing to notice: the value type decides what a missing key returns. Change it from \`int\` to \`string\` and every absent lookup becomes an empty string. Code that tested for 0 will now test for "" and quietly do the wrong thing.`,
    exercise: `You are adding a small port table for a service config page. The two values are known now, and the page only needs the secure one.

1. Build a map literal with \`http\` set to 80 and \`https\` set to 443.
2. Read the value stored under \`https\`.
3. Print just that value.

\`\`\`
Expected output:
443
\`\`\`

If you print \`map[http:80 https:443]\`, you printed the whole map instead of one lookup.`,
    hints: [
      "A map literal is `map[string]int{...}` with `\"key\": value` pairs inside.",
      "Look up the secure port with `ports[\"https\"]`.",
      "`fmt.Println(ports[\"https\"])` prints `443`.",
    ],
    keyTakeaway:
      "Use a literal when the entries are known now and `make` when they arrive later. A nil map must be created before the first write.",
    starterCode: `package main

import "fmt"

func main() {
	ports := map[string]int{"http": 80, "https": 443}
	fmt.Println(ports["https"])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	ports := map[string]int{"http": 80, "https": 443}
	fmt.Println(ports["https"])
}
`,
    tests: [{ id: "t1", description: "Prints 443", type: "stdout_exact", expected: "443" }],
  },
  {
    id: "05-21",
    moduleId: "05-data-structures",
    title: "Writing a Key Inserts It",
    slug: "adding-elements",
    explanationMarkdown: `# Writing a Key Inserts It

Maps have no \`add\` method and no \`push\`. You write to a key and the map figures out whether that key is new.

\`\`\`go
m := make(map[string]int)

m["apples"] = 3
m["oranges"] = 5
\`\`\`

Two new entries, two lines. It reads like assignment because it is assignment.

| Statement | Effect |
| :--- | :--- |
| \`m[k] = v\` on a new key | inserts |
| \`m[k] = v\` on an existing key | overwrites |
| \`m[k]++\` | reads, adds one, writes back |

## Insert and update are the same operation

There is no separate insert call because the syntax cannot tell the two cases apart, and it does not need to:

\`\`\`go
m["apples"] = 3
m["apples"] = 7

fmt.Println(m["apples"]) // 7
fmt.Println(len(m))      // 1
\`\`\`

The second write replaces the value. The size stays at 1. If you expected two entries, the bug is in your key, not in the map.

That behaviour is what makes maps good for counters, caches and last-write-wins state. It is also why a typo in a key creates a silent second entry instead of an error.

## Order does not exist

Printing a map does not show insertion order. Go sorts keys when it prints, so \`fmt.Println(m)\` looks tidy, but that is a printing detail.

\`\`\`go
fmt.Println(m) // map[apples:3 oranges:5] on this run
\`\`\`

Do not read that output as a guarantee. The next lesson on iteration covers why the order is deliberately unstable.

> **Gotcha:** the key expression is evaluated with the value type in mind. Writing \`m["apples"]++\` works because the missing value reads as 0. Writing \`m["apples"] += 1\` works for the same reason. Both are shorthand for a read and a write.

## Writing costs more as the table fills

A map keeps its entries in buckets. When the load gets high, it allocates more buckets and moves entries across. That rehash is invisible but not free.

If you know the count in advance, pass a size hint to \`make\`:

\`\`\`go
seen := make(map[string]bool, len(ids))
for _, id := range ids {
    seen[id] = true
}
\`\`\`

One allocation instead of several. For a handful of entries, skip the hint and keep the code simple.

## Keys are copied

The key you pass is copied into the table. For a string that is a header copy, not the bytes. For a struct it is the whole struct. Mutating the original afterwards does not change the stored key, which is good, because a changed key would be unfindable.`,
    exercise: `You are building the inventory summary for a fruit stand. Two products arrive in one request, and the page shows how many distinct products there are.

1. Create \`m := make(map[string]int)\`.
2. Add \`apples\` with 3 and \`oranges\` with 5.
3. Print the number of entries with the label shown.

\`\`\`
Expected output:
count: 2
\`\`\`

If the count is 0, you declared the map with \`var\` and never created it.`,
    hints: [
      "`make(map[string]int)` creates an empty map you can write to.",
      "Assign each pair with `m[\"apples\"] = 3` and `m[\"oranges\"] = 5`.",
      "`len(m)` gives the entry count. Print it with `fmt.Println(\"count:\", len(m))`.",
    ],
    keyTakeaway:
      "`m[k] = v` inserts a new key or overwrites an existing one, and `len(m)` counts distinct keys, not writes.",
    starterCode: `package main

import "fmt"

func main() {
	m := make(map[string]int)
	m["apples"] = 3
	m["oranges"] = 5
	fmt.Println("count:", len(m))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	m := make(map[string]int)
	m["apples"] = 3
	m["oranges"] = 5
	fmt.Println("count:", len(m))
}
`,
    tests: [{ id: "t1", description: "Prints count: 2", type: "stdout_exact", expected: "count: 2" }],
  },
  {
    id: "05-22",
    moduleId: "05-data-structures",
    title: "Count With the Zero Value",
    slug: "updating-elements",
    explanationMarkdown: `# Count With the Zero Value

Counting things is the most common map job in the world: words in a document, requests per endpoint, errors per code. Go makes it a one-liner.

\`\`\`go
counts := make(map[string]int)

for _, w := range words {
    counts[w]++
}
\`\`\`

That loop has no existence check and no special case for the first time a word appears. It still works.

## Missing keys read as zero

Reading a key that is not in the map does not fail. It returns the zero value for the value type:

| Value type | Missing key returns |
| :--- | :--- |
| \`int\` | 0 |
| \`string\` | "" |
| \`bool\` | false |
| \`[]T\` | nil |

So \`counts[w]\` is 0 the first time, and \`counts[w]++\` becomes 1 and writes that back.

\`\`\`go
words := []string{"go", "rust", "go"}
counts := make(map[string]int)

for _, w := range words {
    counts[w]++
}

fmt.Println(counts["go"]) // 2
\`\`\`

> **Why it matters:** this removes the "if not present, set to zero" branch that other languages need. The result is shorter code and one less place to get the initial value wrong.

## The same trick works for other accumulators

Any value type that supports the operator works:

\`\`\`go
totals := make(map[string]float64)
totals["cpu"] += 0.5
totals["mem"] += 0.25

fmt.Println(totals["mem"]) // 0.25
\`\`\`

Building a set of strings uses a different pattern, because there is nothing to add:

\`\`\`go
seen := make(map[string]bool)
seen[word] = true
\`\`\`

The zero value matters either way. An unset entry is false, so a membership test is just \`seen[word]\`.

## Zero is not proof of absence

Here is the catch. If 0 is a valid stored value, a read cannot tell you whether the key exists.

\`\`\`go
m := map[string]int{"retries": 0}

fmt.Println(m["retries"]) // 0
fmt.Println(m["missing"]) // 0
\`\`\`

Both lines print 0. One key exists with the value 0, the other does not exist. When that difference matters, use the two-value read from the next lesson.

## Resetting a counter

There is no "clear this key" operation, but there are two useful ones. \`delete(m, k)\` removes the entry, and Go 1.21 added \`clear(m)\` to empty the whole map. Setting the value back to 0 is a third option when you want to keep the key visible.

Decide which one you mean. Removing a key frees the slot. Setting zero keeps the key in \`len\` and in iteration.

Order matters when you rebuild a count. Setting the key to 1 and then incrementing gives 2, which is rarely what you meant. Increment alone is correct because the missing value already starts at 0.`,
    exercise: `You are counting languages in a short list of repositories. The output must show how many times \`go\` appears.

1. Create \`counts := make(map[string]int)\`.
2. Loop over \`[]string{"go", "rust", "go"}\` and increment the count for each word.
3. Print the count for \`go\` in the format shown.

\`\`\`
Expected output:
go=2
\`\`\`

If you get \`go=1\`, you reset the count on each pass instead of adding to it.`,
    hints: [
      "A missing key reads as 0, so you can increment without checking first.",
      "Inside the loop, write `counts[w]++` for each word.",
      "Print with `fmt.Printf(\"go=%d\\n\", counts[\"go\"])`.",
    ],
    keyTakeaway:
      "A missing key returns the value type's zero value, so `counts[k]++` counts from zero with no existence check.",
    starterCode: `package main

import "fmt"

func main() {
	counts := make(map[string]int)
	for _, w := range []string{"go", "rust", "go"} {
		counts[w]++
	}
	fmt.Printf("go=%d\\n", counts["go"])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	counts := make(map[string]int)
	for _, w := range []string{"go", "rust", "go"} {
		counts[w]++
	}
	fmt.Printf("go=%d\\n", counts["go"])
}
`,
    tests: [{ id: "t1", description: "Prints go=2", type: "stdout_exact", expected: "go=2" }],
  },
  {
    id: "05-23",
    moduleId: "05-data-structures",
    title: "delete Removes a Key",
    slug: "deleting-elements",
    explanationMarkdown: `# delete Removes a Key

Removing an entry from a map is one call, and it never fails.

\`\`\`go
m := map[string]int{"keep": 1, "temp": 2}
delete(m, "temp")

fmt.Println(len(m)) // 1
\`\`\`

\`delete\` takes the map and the key. There is no return value, because there is nothing to report.

## A missing key is not an error

Deleting a key that is not there is a no-op. The map is unchanged and the program continues:

\`\`\`go
delete(m, "never-existed") // fine
\`\`\`

That is deliberate. In most code you want "make sure this key is gone", not "tell me whether it was there". If you need the second question, use the two-value read before deleting.

The same applies to a nil map. \`delete\` on a nil map is safe and does nothing.

| Operation | On a nil map |
| :--- | :--- |
| \`delete(m, k)\` | safe, no-op |
| \`len(m)\` | 0 |
| \`m[k]\` read | zero value |
| \`m[k] = v\` | panic |

> **Gotcha:** \`delete\` is a built-in statement, not a function. You cannot pass it around or use its result. \`x := delete(m, k)\` does not compile, and there is no \`delete\` value to test.

## delete is not free

Removing a key marks the slot as empty. The memory for the bucket stays with the map, and the map keeps its capacity. If you add more keys later, it may reuse those slots instead of allocating.

That is good for churn: a cache that adds and removes keys all day stays roughly the same size. It is bad when you keep one key out of a million and expect the memory to drop. It will not.

To release everything, make a new map and let the old one go:

\`\`\`go
m = make(map[string]int)
\`\`\`

To release most of it, build a new map with only the entries you want. Both are O(n) work, so do it when the memory actually matters.

## Clearing the whole map

Go 1.21 added \`clear(m)\`, which removes every entry but keeps the map usable and its allocated space. Before that, people looped over the keys and deleted them.

\`\`\`go
clear(m)
fmt.Println(len(m)) // 0
\`\`\`

You cannot delete while ranging with confidence about iteration order, but deleting during a range is allowed in Go. The entry you delete simply will not be visited if it has not been reached yet. If that sounds subtle, collect the keys first and delete after the loop.

## Deleting by value

There is no "delete where value is 3". A map is keyed by key, not by value. To remove entries by value you must range, collect the matching keys, then delete each one. Two passes, and one slice to hold the keys.`,
    exercise: `A temporary feature flag was added during a migration and now needs to come out of the config map. One real flag must stay.

1. Start with \`m := map[string]int{"keep": 1, "temp": 2}\`.
2. Delete the \`temp\` key.
3. Print the remaining entry count with the label shown.

\`\`\`
Expected output:
len: 1
\`\`\`

If you print 2, the delete targeted a different key string.`,
    hints: [
      "`delete(m, key)` removes one entry and returns nothing.",
      "The key is the string `temp`: `delete(m, \"temp\")`.",
      "Print with `fmt.Println(\"len:\", len(m))`.",
    ],
    keyTakeaway:
      "`delete(m, k)` removes a key and is safe on missing keys and nil maps. It frees the slot, not the memory the map already holds.",
    starterCode: `package main

import "fmt"

func main() {
	m := map[string]int{"keep": 1, "temp": 2}
	delete(m, "temp")
	fmt.Println("len:", len(m))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	m := map[string]int{"keep": 1, "temp": 2}
	delete(m, "temp")
	fmt.Println("len:", len(m))
}
`,
    tests: [{ id: "t1", description: "Prints len: 1", type: "stdout_exact", expected: "len: 1" }],
  },
  {
    id: "05-24",
    moduleId: "05-data-structures",
    title: "The Comma Ok Idiom",
    slug: "checking-key-existence",
    explanationMarkdown: `# The Comma Ok Idiom

A map read cannot fail, and that is the problem. If a key is missing, you get the zero value, so a stored 0 and an absent key look identical.

\`\`\`go
m := map[string]int{"retries": 0}

fmt.Println(m["retries"]) // 0
fmt.Println(m["missing"]) // 0
\`\`\`

Same output, different facts. When the difference matters, ask for a second value.

## Two values from one read

Any map index expression can return a second boolean:

\`\`\`go
v, ok := m[key]
\`\`\`

\`v\` is the value, or the zero value if the key is absent. \`ok\` is true only when the key was actually in the map.

\`\`\`go
m := map[string]int{"retries": 0}

v1, ok1 := m["retries"]
v2, ok2 := m["missing"]

fmt.Println(v1, ok1) // 0 true
fmt.Println(v2, ok2) // 0 false
\`\`\`

This is called the comma-ok idiom, and it is not specific to maps. Type assertions and channel receives use the same shape.

> **Why it matters:** JSON APIs, config files and caches all use zero as a real value. Without \`ok\` you cannot tell "the user set retries to 0" from "the user never set retries". One is a decision, the other is a default.

## You can drop the value

If you only care whether the key exists, use the blank identifier:

\`\`\`go
if _, ok := m[key]; ok {
    fmt.Println("present")
}
\`\`\`

The \`if\` statement allows a short declaration before the condition, separated by a semicolon. That keeps \`ok\` scoped to the branch, which is exactly where it belongs.

## The pattern for defaults

The comma-ok read is how you apply a default without overwriting a real zero:

\`\`\`go
timeout, ok := config["timeout"]
if !ok {
    timeout = 30
}
\`\`\`

If you wrote \`if timeout == 0 { timeout = 30 }\` instead, a deliberate timeout of 0 would be replaced. For some settings 0 means "no limit", and that is a real value.

## Three-state values

Sometimes you need a third state: present with a value, present with null, absent. A map of pointers can express that:

\`\`\`go
var m = map[string]*int{"a": nil}

v, ok := m["a"] // v is nil, ok is true
\`\`\`

Here \`ok\` tells you the key was set, and \`v == nil\` tells you the value was explicitly null. That distinction shows up in patch APIs, where "do not change this field" and "clear this field" are different requests.

> **Gotcha:** do not use \`v != 0\` as an existence check. It is wrong for zero values and it hides the real question. Reach for \`ok\` and let the language answer it directly.`,
    exercise: `A retry policy stores \`0\` to mean "no retries allowed". The loader must tell that apart from a key that was never configured.

1. Build \`m := map[string]int{"retries": 0}\`.
2. Read \`retries\` with the two-value form.
3. Read \`missing\` with the two-value form.
4. Print both results in the format shown.

\`\`\`
Expected output:
retries=(0,true) missing=(0,false)
\`\`\`

If \`missing\` prints true, you checked the value instead of the ok flag.`,
    hints: [
      "`v, ok := m[key]` gives you the value and a boolean that says whether the key existed.",
      "Use two separate reads, one for `retries` and one for `missing`.",
      "Print with `fmt.Printf(\"retries=(%d,%v) missing=(%d,%v)\\n\", v1, ok1, v2, ok2)`.",
    ],
    keyTakeaway:
      "Use `v, ok := m[k]` whenever a zero value is meaningful. The boolean is the only reliable way to tell a stored zero from a missing key.",
    starterCode: `package main

import "fmt"

func main() {
	m := map[string]int{"retries": 0}
	v1, ok1 := m["retries"]
	v2, ok2 := m["missing"]
	fmt.Printf("retries=(%d,%v) missing=(%d,%v)\\n", v1, ok1, v2, ok2)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	m := map[string]int{"retries": 0}
	v1, ok1 := m["retries"]
	v2, ok2 := m["missing"]
	fmt.Printf("retries=(%d,%v) missing=(%d,%v)\\n", v1, ok1, v2, ok2)
}
`,
    tests: [{ id: "t1", description: "Prints retries=(0,true) missing=(0,false)", type: "stdout_exact", expected: "retries=(0,true) missing=(0,false)" }],
  },
  {
    id: "05-25",
    moduleId: "05-data-structures",
    title: "Map Order Is Deliberately Random",
    slug: "iterating-over-maps",
    explanationMarkdown: `# Map Order Is Deliberately Random

Loop over a map twice and you may get two different orders. That is not a bug and you cannot turn it off.

\`\`\`go
m := map[string]int{"b": 2, "a": 1}

for k, v := range m {
    fmt.Println(k, v)
}
\`\`\`

Run that a few times. Sometimes \`a\` comes first, sometimes \`b\`.

## Why Go does this on purpose

A hash table stores keys by hash, not by insertion. The order you see depends on bucket layout and on a random starting point that Go picks for each range.

That randomness is a feature. In languages where maps happen to iterate in insertion order, code silently depends on it, and then a rehash or a version change breaks it. Go removes the temptation by making the order unstable from day one.

> **Gotcha:** printing a map with \`fmt.Println(m)\` does sort the keys, because the formatting package does that for readability. Do not read that as proof that range is ordered. The two paths are different.

## Sorting keys when output must be stable

Tests, API responses, CLI output and logs all need a fixed order. The pattern is three steps: collect, sort, then loop.

\`\`\`go
keys := make([]string, 0, len(m))
for k := range m {
    keys = append(keys, k)
}
sort.Strings(keys)

for _, k := range keys {
    fmt.Printf("%s:%d ", k, m[k])
}
fmt.Println()
\`\`\`

The \`make\` with a capacity hint avoids reallocating the key slice. The final \`Println\` ends the line, because the loop prints a trailing space after each pair.

Since Go 1.21 you can replace the import and the sort call with \`slices.Sort(keys)\`, which works on any ordered type.

## Sorting other key types

\`sort.Strings\` only handles strings. For numbers, use \`sort.Ints\`. For anything else, use \`sort.Slice\` with a comparison:

\`\`\`go
sort.Slice(keys, func(i, j int) bool {
    return keys[i] < keys[j]
})
\`\`\`

That form works for structs, timestamps, or custom priority. It is slower than the typed helpers but far more flexible.

## Two loops are the cost of order

Collecting keys is a second pass over the map, and sorting is O(n log n). For a hundred entries that is nothing. For a million it is real work.

If order matters that often, ask whether a map is the right structure. A slice of structs keeps order for free and iterates in a cache-friendly way. A map earns its place when lookup by key is the main operation, not when you need a sorted walk every time.

## Deleting during a range

Go allows \`delete\` inside a \`range\` over the same map. Entries you have already visited can be deleted safely. Entries you have not reached yet will not be visited.

That rule is easy to get wrong, so the safer habit is to collect keys first and delete after the loop. Same result, no reliance on iteration details.`,
    exercise: `You are printing a small score table for a CLI. The output is checked by a test, so the order must be stable even though the data lives in a map.

1. Start with \`m := map[string]int{"b": 2, "a": 1}\`.
2. Collect the keys into a slice with enough capacity for every key.
3. Sort the keys, then print each pair as \`key:value\` followed by a space.
4. End the line with a newline.

\`\`\`
Expected output:
a:1 b:2
\`\`\`

There is a trailing space after \`b:2\` because the loop prints one after each pair. That is why the newline is printed separately.`,
    hints: [
      "Range over the map once to collect keys, because the order of that loop is random.",
      "`sort.Strings(keys)` puts the keys in ascending order before you print.",
      "Print each pair with `fmt.Printf(\"%s:%d \", k, m[k])`, then call `fmt.Println()` once after the loop.",
    ],
    keyTakeaway:
      "Map iteration order is intentionally random. Collect the keys and sort them whenever the output has to be stable.",
    starterCode: `package main

import (
	"fmt"
	"sort"
)

func main() {
	m := map[string]int{"b": 2, "a": 1}
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		fmt.Printf("%s:%d ", k, m[k])
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
)

func main() {
	m := map[string]int{"b": 2, "a": 1}
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		fmt.Printf("%s:%d ", k, m[k])
	}
	fmt.Println()
}
`,
    tests: [{ id: "t1", description: "Prints a:1 b:2", type: "stdout_contains", expected: "a:1 b:2" }],
  },
  {
    id: "05-26",
    moduleId: "05-data-structures",
    title: "Nested Maps Need Two Steps",
    slug: "nested-maps",
    explanationMarkdown: `# Nested Maps Need Two Steps

Grouping data by two keys is common: permissions by role and action, metrics by service and endpoint, stock by warehouse and SKU.

\`\`\`go
var roles map[string]map[string]bool
\`\`\`

That type reads as "a map from string to a map from string to bool". You can look up \`roles["admin"]["write"]\`.

Looks simple. It panics on the first write.

## The inner map starts nil

Reading \`roles["admin"]\` on an empty map returns the zero value for the value type. Here the value type is \`map[string]bool\`, so the zero value is nil.

Then you index that nil map and assign:

\`\`\`go
roles["admin"]["write"] = true
// panic: assignment to entry in nil map
\`\`\`

Go reads the inner map, finds nil, and tries to write to it. The outer map was never told to store anything.

## Create the inner map first

The fix is a guard before the first write:

\`\`\`go
roles := make(map[string]map[string]bool)

if roles["admin"] == nil {
    roles["admin"] = make(map[string]bool)
}

roles["admin"]["write"] = true
\`\`\`

That is the full pattern. Check the inner map, create it if missing, then write.

> **Why it matters:** the panic message names a nil map, not a missing key, so it reads like the outer map is broken. It is not. The outer map is fine; the inner one was never created.

## A small helper removes the repetition

When you write this in more than one place, wrap it:

\`\`\`go
func setRole(m map[string]map[string]bool, role, action string) {
    if m[role] == nil {
        m[role] = make(map[string]bool)
    }
    m[role][action] = true
}
\`\`\`

Then the call site is one line. That helper also documents the invariant: every role key in this map has a non-nil inner map.

If you need the same thing for a count instead of a flag, change the value type to \`int\` and increment. \`counts[svc][code]++\` needs the same guard for \`counts[svc]\`, but not for \`[code]\`, because integers read as zero.

## Flatten the key if the structure is shallow

A nested map costs one map allocation per outer key and an extra lookup per access. For small data, a single map with a joined key is simpler:

\`\`\`go
key := role + ":" + action
perms[key] = true
\`\`\`

That is faster and easier to iterate. It loses the ability to list one role without filtering, which is the point of nesting.

Use a struct key when the parts are not strings:

\`\`\`go
type pair struct {
    role   string
    action string
}

m := make(map[pair]bool)
m[pair{"admin", "write"}] = true
\`\`\`

Comparable structs make excellent keys, and you avoid string formatting entirely.`,
    exercise: `You are adding the first permission to a role system. The outer map is empty, and the write must not panic.

1. Create \`roles := make(map[string]map[string]bool)\`.
2. Check whether the \`admin\` inner map exists, and create it if it does not.
3. Set \`roles["admin"]["write"] = true\`.
4. Print the stored value.

\`\`\`
Expected output:
true
\`\`\`

If the program panics, you skipped the inner map check.`,
    hints: [
      "The outer map starts empty, so `roles[\"admin\"]` is nil until you assign an inner map.",
      "Guard with `if roles[\"admin\"] == nil` and create the inner map inside that block.",
      "Create it with `make(map[string]bool)`, then write `roles[\"admin\"][\"write\"] = true` and print it.",
    ],
    keyTakeaway:
      "In a nested map, every inner map must be created before you write to it. Check for nil, make the inner map, then assign.",
    starterCode: `package main

import "fmt"

func main() {
	roles := make(map[string]map[string]bool)
	if roles["admin"] == nil {
		roles["admin"] = make(map[string]bool)
	}
	roles["admin"]["write"] = true
	fmt.Println(roles["admin"]["write"])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	roles := make(map[string]map[string]bool)
	if roles["admin"] == nil {
		roles["admin"] = make(map[string]bool)
	}
	roles["admin"]["write"] = true
	fmt.Println(roles["admin"]["write"])
}
`,
    tests: [{ id: "t1", description: "Prints true", type: "stdout_exact", expected: "true" }],
  },
  {
    id: "05-27",
    moduleId: "05-data-structures",
    title: "Nil Maps Read but Do Not Write",
    slug: "nil-maps",
    explanationMarkdown: `# Nil Maps Read but Do Not Write

Every type in Go has a zero value, and for a map that value is nil. Reading from it is fine. Writing to it is a panic.

\`\`\`go
var m map[string]int

fmt.Println(len(m))      // 0
fmt.Println(m["missing"]) // 0
delete(m, "missing")     // no-op

m["ok"] = 1 // panic: assignment to entry in nil map
\`\`\`

Three safe operations and one fatal one. Knowing which is which saves you a debugging session.

| Operation | Nil map |
| :--- | :--- |
| \`len(m)\` | 0 |
| \`m[k]\` | returns the zero value |
| \`v, ok := m[k]\` | ok is false |
| \`for k := range m\` | runs zero times |
| \`delete(m, k)\` | does nothing |
| \`m[k] = v\` | panics |

## Why reading is allowed

A nil map is a valid empty map. There is nothing stored, so every lookup misses and returns the zero value. That is a consistent answer, so Go does not complain.

Writing is different. There is no bucket array to put the value in, and no way for a read-only nil value to grow one. Rather than silently drop the write, Go panics.

> **Gotcha:** \`make(map[K]V)\` and \`var m map[K]V\` print the same way, both look empty, and both have length 0. They behave differently on the first write. The declaration is the only clue.

## Make it before you use it

The fix is one line, placed before the first write:

\`\`\`go
var m map[string]int
m = make(map[string]int)

m["ok"] = 1
fmt.Println(m["ok"]) // 1
\`\`\`

You can also declare it with \`make\` at the top and skip the nil state entirely. Prefer that when you know you will write.

Reading a nil map has real uses. A function can accept a nil map and treat it as "no overrides":

\`\`\`go
func lookup(overrides map[string]string, key string) string {
    if v, ok := overrides[key]; ok {
        return v
    }
    return defaults[key]
}
\`\`\`

The caller can pass nil for "no overrides" and the function still works. No check needed, no empty map allocation.

## The same trap in a struct

A struct field of map type starts nil unless you set it. That is where this bug usually appears:

\`\`\`go
type Cache struct {
    items map[string]int
}

c := Cache{}
c.items["x"] = 1 // panic
\`\`\`

A constructor fixes it:

\`\`\`go
func NewCache() *Cache {
    return &Cache{items: make(map[string]int)}
}
\`\`\`

Make the constructor the only way to build the type, and the field is always ready.

## Unmarshal fills a map for you

Decoding JSON into a nil map field works, because \`encoding/json\` allocates when it sees the first key. So a nil map is not always a problem. The rule is about your own writes, not about code that knows how to create one.`,
    exercise: `You are loading a config map that may not exist yet. Read it before it is created to prove that reads are safe, then create it and write one key.

1. Declare \`var m map[string]int\`.
2. Read \`m["missing"]\` and print it with the label \`nil read:\`.
3. Create the map with \`make\`.
4. Write \`m["ok"] = 1\` and print it with the label \`after make:\`.

\`\`\`
Expected output:
nil read: 0
after make: 1
\`\`\`

The first print must happen before the \`make\` call. Moving it after changes what the line is proving.`,
    hints: [
      "A nil map answers reads with the value type's zero value, so `m[\"missing\"]` is 0.",
      "`make(map[string]int)` creates the table that the write needs.",
      "Print with `fmt.Println(\"nil read:\", m[\"missing\"])`, then make the map, set the key, and print `fmt.Println(\"after make:\", m[\"ok\"])`.",
    ],
    keyTakeaway:
      "A nil map is safe to read, range, len and delete, but any write panics. Create it with `make` before the first assignment.",
    starterCode: `package main

import "fmt"

func main() {
	var m map[string]int
	fmt.Println("nil read:", m["missing"])
	m = make(map[string]int)
	m["ok"] = 1
	fmt.Println("after make:", m["ok"])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var m map[string]int
	fmt.Println("nil read:", m["missing"])
	m = make(map[string]int)
	m["ok"] = 1
	fmt.Println("after make:", m["ok"])
}
`,
    tests: [{ id: "t1", description: "Prints nil read: 0 and after make: 1", type: "stdout_contains", expected: "nil read: 0\nafter make: 1" }],
  },
  {
    id: "05-28",
    moduleId: "05-data-structures",
    title: "Pick the Shape That Fits",
    slug: "maps-vs-slices",
    explanationMarkdown: `# Pick the Shape That Fits

Slices and maps are both collections, and choosing the wrong one is a design bug that shows up later as slow code or awkward loops.

The question is what you do most: walk the data in order, or jump straight to one item by key.

| Use a slice | Use a map |
| :--- | :--- |
| order matters and is part of the output | lookup by key is the main job |
| you iterate all of it | you fetch single entries |
| small collections, under about 20 items | large collections with frequent hits |
| stacks, queues, logs, results | caches, counters, config, sets |

## Small collections are usually slices

A linear scan over 10 items is fast. The constant factors of a hash lookup are not free, and the slice wins in practice until the count grows.

The bigger reason is clarity. A slice keeps order and prints predictably. A map has no order, so every output path needs a sort.

If your code does \`for _, item := range items { if item.ID == id { ... } }\` over a short list, that is fine. If the list is thousands of entries and the function runs per request, a map keyed by ID pays for itself.

## Sets are maps with empty values

Go has no set type. The idiom is a map with \`struct{}\` values:

\`\`\`go
seen := make(map[string]struct{})

for _, s := range input {
    seen[s] = struct{}{}
}

fmt.Println(len(seen))
\`\`\`

\`struct{}\` takes zero bytes, so the values cost nothing. Membership is \`_, ok := seen[s]\`. Deleting is the same \`delete\` call.

A \`map[string]bool\` works too and reads a little easier, at one byte per entry. Use whichever your team finds clearer. The cost difference is negligible.

> **Gotcha:** a set does not preserve the order you inserted things, because maps never do. If the output order is part of the contract, keep a slice of the unique items alongside the set.

## Neither one is safe for concurrent writes

This is the trap that reaches production. Two goroutines writing the same map without coordination is a runtime panic, not a wrong answer. Go detects the concurrent write and kills the program.

Slices have the same problem, with a quieter failure mode: two appends can both read the same length and one write is lost, or they race on the shared backing array.

The fix is a lock:

\`\`\`go
var mu sync.Mutex
mu.Lock()
m[key] = value
mu.Unlock()
\`\`\`

For read-heavy data, \`sync.RWMutex\` lets readers run together. For counters, \`sync.Map\` exists but has a narrow use case; a plain map with a mutex is usually faster and always clearer.

## Decide once, near the type

Write down why the collection is a slice or a map in a comment when it is not obvious. Six months later, the next person sees the type and not the reasoning.

The rule of thumb is short: order and small size point to a slice. Key lookup and membership point to a map. When you need both, keep a slice for order and a map for lookup, and update them together.`,
    exercise: `You are deduplicating a list of languages before writing a report. The set only needs membership checks, so the values should take no space.

1. Create \`seen := make(map[string]struct{})\`.
2. Insert each item from \`[]string{"go", "go", "rust"}\`.
3. Print the number of unique entries with the label shown.

\`\`\`
Expected output:
unique: 2
\`\`\`

If you get 3, you counted the writes instead of the distinct keys.`,
    hints: [
      "A `struct{}` value costs zero bytes, which makes it the standard set element.",
      "Insert with `seen[s] = struct{}{}` inside the range loop.",
      "`len(seen)` is the number of distinct keys. Print it with `fmt.Println(\"unique:\", len(seen))`.",
    ],
    keyTakeaway:
      "Use a slice when order and iteration matter, a map when lookup by key matters, and `map[K]struct{}` when you need a cheap set.",
    starterCode: `package main

import "fmt"

func main() {
	seen := make(map[string]struct{})
	for _, s := range []string{"go", "go", "rust"} {
		seen[s] = struct{}{}
	}
	fmt.Println("unique:", len(seen))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	seen := make(map[string]struct{})
	for _, s := range []string{"go", "go", "rust"} {
		seen[s] = struct{}{}
	}
	fmt.Println("unique:", len(seen))
}
`,
    tests: [{ id: "t1", description: "Prints unique: 2", type: "stdout_exact", expected: "unique: 2" }],
  },
];
