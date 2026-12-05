import type { Lesson } from "@/types/curriculum";

export const MODULE_05_LESSONS: Lesson[] = [
  // --- ARRAYS (6) ---
  {
    id: "05-01",
    moduleId: "05-data-structures",
    title: "Arrays Hold a Fixed Count",
    slug: "array-declaration",
    explanationMarkdown: `# Arrays Hold a Fixed Count

An array in Go is a numbered list of values. All values have the same type. The count is fixed when you write the program.

Some data has a fixed size by nature. A checksum is 32 bytes. An IPv4 address is 4 bytes. A colour is 3 channels. The size is a fact about the data. It does not change when the program runs. An array lets the compiler know the size too.

| Declaration | Meaning |
| :--- | :--- |
| \`var a [3]int\` | three ints, all zero |
| \`b := [3]int{1, 2, 3}\` | three ints with values |
| \`c := [...]int{1, 2, 3}\` | the compiler counts the values to get the size |

\`\`\`go
var ports [3]int

fmt.Println(ports)      // [0 0 0]
fmt.Println(len(ports)) // 3
\`\`\`

## How the length works

The length is part of the type. \`[3]int\` and \`[4]int\` are different types.

You cannot assign a \`[4]int\` to a \`[3]int\`. You cannot pass a \`[4]int\` where a \`[3]int\` is expected. The compiler checks this before the program runs.

\`\`\`go
var a [3]int
var b [4]int

a = b // compile error: cannot use b (variable of type [4]int) as [3]int value
\`\`\`

A function that takes \`[3]int\` accepts exactly three elements. Use a slice when the count can change.

> **Gotcha:** \`[3]int{1, 2, 3,}\` and \`[3]int{1, 2, 3}\` are the same type. A trailing comma does not change the count. \`[4]int{1, 2, 3}\` is a different type. It does not compile where a \`[3]int\` is needed.

## What values a new array holds

Go fills a new array with zero values. The zero value is the default value for the type. It is \`0\` for numbers. It is \`""\` for strings. It is \`false\` for bools.

Go never gives you memory that holds old data. In some other languages, a new buffer can hold data left by a previous program. Go does not do that.

\`\`\`go
var names [2]string
var flags [2]bool

fmt.Println(names) // [ ]
fmt.Println(flags) // [false false]
\`\`\`

## How assignment works

An array variable holds the elements themselves. \`b := a\` copies every element. Passing an array to a function copies every element again.

Copying a \`[3]int\` is cheap. Copying a \`[10000]int\` takes real work. The function gets its own copy. It cannot use that copy to change your array.

Most Go code passes slices instead of arrays. Arrays are rare outside fixed formats. Use an array when the exact count must not change. Examples are hashes, protocol headers, and small lookup tables.`,
    exercise: `Declare an array for three int values. Print the whole array.

1. Write \`var nums [3]int\`.
2. Print the whole array with one \`fmt.Println\` call.
3. Check that all three elements hold the zero value, \`0\`.

\`\`\`
Expected output:
[0 0 0]
\`\`\`

The square brackets are part of the printed output. You do not write them in your code.`,
    hints: [
      "Use an array type with the length in it: `[3]int` means exactly three ints.",
      "Declare it with `var nums [3]int`. Print the variable itself, not one element.",
      "`fmt.Println(nums)` prints `[0 0 0]`.",
    ],
    keyTakeaway:
      "The length is part of an array type, so `[3]int` and `[4]int` are different types, and a new array holds zero values.",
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

\`[...]\` lets the compiler count the values in an array literal. A literal is the values you write in braces, like \`{1, 2, 3}\`. You do not write the length yourself.

If you write the length yourself, you can add a value and forget to change the number. The build then fails. \`[...]\` removes that problem.

There are three ways to build an array. They differ in who sets the length.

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

## How \`[...]\` works

\`[...]\` does not make a slice. A slice can grow. An array cannot grow.

After the compiler counts the values, the type is \`[3]string\`. You get a fixed array. The number is part of the type.

You can check the type with \`%T\`. \`%T\` prints the type of a value.

\`\`\`go
a := [...]int{1, 2, 3}
b := []int{1, 2, 3}

fmt.Printf("%T %T\\n", a, b) // [3]int []int
\`\`\`

## Common mistake: too many values

\`[2]int{1, 2, 3}\` is a compile error. You wrote three values for a length of two. The compiler stops the build.

Too few values is fine. Go fills the rest with zero values.

\`\`\`go
fmt.Println([4]int{7, 8}) // [7 8 0 0]
\`\`\`

> **Gotcha:** \`[...]\` only works inside a literal. \`var a [...]int\` is a syntax error. There are no values for the compiler to count.

## How to fill one slot by index

You can name a position in a literal. You write the index, a colon, and the value. The other positions stay at the zero value.

\`\`\`go
status := [3]string{1: "warn"}
fmt.Println(status) // [ warn ]
\`\`\`

Use this only in small tables. It saves you from writing empty strings to reach slot 1. A literal with indexes spread over a hundred slots is harder to read than a map. A map stores values by key instead of by position.

## What stays fixed

None of these forms let an array grow. \`append\` does not accept an array. You cannot add a fourth element to a \`[3]string\`.

Use a slice, \`[]string{...}\`, when the array must grow. \`[...]\` saves you from counting. The result is still a fixed array.`,
    exercise: `Build an array with three strings. Print the array and its length on one line.

1. Build \`langs := [...]string{"go", "rust", "zig"}\`. Do not write a size.
2. Print \`langs\` and \`len(langs)\` on one line.
3. Use the format \`%v len=%d\`.

\`\`\`
Expected output:
[go rust zig] len=3
\`\`\`

If you see \`[go rust zig] len=0\`, you printed a different variable from the one you filled.`,
    hints: [
      "Use `[...]string{...}`. The compiler counts the values, so you do not write the size.",
      "Use `len(langs)` for the count. Use `%v` to print the array.",
      "Print with `fmt.Printf(\"%v len=%d\\n\", langs, len(langs))`.",
    ],
    keyTakeaway:
      "`[...]T{...}` lets the compiler count the values to set the size, but the result is still a fixed array with the length in its type.",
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

You read an array element with \`array[index]\`. The index is an integer. It tells Go which element you want. The first index is 0.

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

## What the indexes are

Index 0 is the first element. \`days[1]\` is the second element. It never means first.

A three-element array has valid indexes 0, 1, and 2. Index 3 is out of range. Out of range means past the last valid index.

In a loop over an array, the last valid index is \`len(a)-1\`.

## Common mistake: index out of range

Go checks every index. A constant index is a fixed number written in the code. The compiler rejects a bad constant index before the program runs.

A variable index can change when the program runs. Go checks it at runtime. If it is out of range, the program panics. Panic means the program stops with an error message. The message names the index and the length.

\`\`\`go
fmt.Println(days[3]) // compile error: index 3 out of bounds [0:3]

i := 3
fmt.Println(days[i]) // panic: runtime error: index out of range [3] with length 3
\`\`\`

> **Why it matters:** a panic stops the program. That is better than reading memory past the end of the array. Reading past the end can leak data and cause security bugs. Go stops instead.

## How to get the last element

Do not write \`days[2]\` directly. That breaks if the size changes. Use \`len(days)-1\`:

\`\`\`go
last := days[len(days)-1]
\`\`\`

An array with a length above zero always has at least one element. This expression is safe on an array. A slice can be empty. This expression on an empty slice panics. Check \`len(s) > 0\` first when the data comes from outside your code.

## How to print elements by index

\`fmt.Println(days[0], days[2])\` prints two elements in one call. It puts one space between them. There is no comma in the output.

Reading by index is fast. Go does one bounds check and reads the element. There is no search and no hashing. Hashing means turning a key into a position with a formula. Arrays and slices do not need that.`,
    exercise: `Print the first and last elements of a three-element array. Print them on one line.

1. Create \`days := [3]string{"Mon", "Tue", "Wed"}\`.
2. Read \`days[0]\` and the last element by index. Do not write the strings directly.
3. Print both values in one \`fmt.Println\` call.

\`\`\`
Expected output:
Mon Wed
\`\`\`

If your line has a comma in it, you used \`Printf\` with a comma in the format. Use \`Println\` instead.`,
    hints: [
      "Indexes start at 0. The first element is `days[0]`.",
      "The last valid index is `2`, or `len(days)-1`.",
      "Print with `fmt.Println(days[0], days[2])`.",
    ],
    keyTakeaway:
      "Array indexes run from `0` to `len(a)-1`. Go checks every index, so a bad index panics instead of reading past the end.",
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

Assigning an array copies every element. Passing an array to a function copies every element.

\`\`\`go
b := a
\`\`\`

If \`a\` is an array, this line copies every element. If \`a\` is a slice, this line copies only a small header. Both names then point at the same data. The syntax is the same. The result is different. This lesson covers arrays.

## How to write to an element

You write to an element with an index. \`a[0] = 99\` sets the first element.

\`\`\`go
a := [2]int{1, 2}
a[0] = 99

fmt.Println(a) // [99 2]
\`\`\`

With two variables, the copy matters. See the next section.

## What assignment copies

\`\`\`go
a := [2]int{1, 2}
b := a      // full copy
b[0] = 99

fmt.Println(a) // [1 2]
fmt.Println(b) // [99 2]
\`\`\`

\`b\` has its own storage. Changing \`b\` does not change \`a\`.

The same rule applies to function calls. The function gets a copy. Writes inside the function change only the copy. The caller does not see those writes.

\`\`\`go
func zero(a [2]int) {
    a[0] = 0 // only the copy changes
}
\`\`\`

> **Gotcha:** in C, an array name becomes a pointer to the first element. In Python and JavaScript, lists and arrays are references. A reference means another name for the same data. Go arrays are not references. Code from those languages can behave in a different way here. The bug looks like the function did nothing.

## Why Go copies arrays

If a function takes an array by value, it cannot change your data. You do not need extra copies to protect your data. No other variable shares your storage in secret.

The cost is size. Copying a \`[1000]int\` on every call moves 8 KB. Use a pointer, \`*[1000]int\`, or a slice when the data is large. For small fixed arrays, the copy is cheap.

## How to tell from the type

\`[3]int\` is a value type. Assignment copies it. \`[]int\` is a header. Assignment copies the header and shares the data.

Look at the brackets in a function signature. A number in the brackets means a private copy. No number means shared data.

Common mistake: a function tries to change an array, but the caller sees no change. Check the parameter type. It probably has a number in its brackets. Use a pointer parameter when the function must change the caller's array. That makes the change clear at every call.`,
    exercise: `Copy an array, change the copy, and print both first elements.

1. Write \`a := [2]int{1, 2}\`.
2. Copy it with \`b := a\`.
3. Set \`b[0] = 99\`.
4. Print \`a[0]\` and \`b[0]\` on one line.

\`\`\`
Expected output:
a[0]=1 b[0]=99
\`\`\`

If both print 99, you used a slice, not an array.`,
    hints: [
      "Use `b := a`. On an array, this copies every element.",
      "Write `b[0] = 99`. Then read `a[0]` and `b[0]`.",
      "Print with `fmt.Printf(\"a[0]=%d b[0]=%d\\n\", a[0], b[0])`.",
    ],
    keyTakeaway:
      "Assigning a Go array copies every element, so changing the copy does not change the original.",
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

A two-dimensional array in Go is an array of arrays. It holds rows and columns. Use it when both sizes are known when you write the program.

Read the type from left to right. \`[2][3]int\` is an array of 2 elements. Each element is a \`[3]int\`.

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

## How to read and write a cell

The first index picks the row. The second index picks the column in that row. \`grid[1][0]\` means second row, first column.

Common mistake: write the indexes in the wrong order. This often does not crash. Both indexes can be in range. You get a result with rows and columns swapped. You find the bug later, for example when an image comes out rotated the wrong way.

## How the values are stored

A \`[2][3]int\` holds six ints next to each other in memory. There are no pointers to rows. There are no separate allocations for each row. Allocation means reserving memory.

The compiler knows the total size. A loop goes through the values in order.

Arrays fit image and matrix work that scans values in order. A slice of slices looks similar in code, but its rows can sit in different places in memory.

## How each row is checked

Every inner literal must match the row type exactly. The braces define each row.

\`\`\`go
ok := [2][2]int{{1, 0}, {0, 1}}     // fine
bad := [2][2]int{{1, 0}, {0, 1, 2}} // compile error: too many values
\`\`\`

Use \`[][]int\` when rows have different lengths. Each row in a slice of slices has its own length.

> **Gotcha:** \`len(grid)\` gives the number of rows. It does not give the number of cells. For a \`[2][3]int\`, \`len(grid)\` is 2. The cell count is \`len(grid) * len(grid[0])\`. Both numbers come from the type.

## When to use a slice instead

Use a fixed two-dimensional array only when both sizes are known in the source code. Good uses are a board game with a set board, small matrix math, and colour tables.

Use \`[][]int\` when the size comes from a file or from a request. Build the rows when the program runs.

\`[2][2]int\` and \`[][]int\` are different types. Passing one where the other is expected is a compile error, even though both print in a similar way.`,
    exercise: `Build a 2 by 2 array. Print the two diagonal cells on one line.

1. Write \`grid := [2][2]int{{1, 0}, {0, 1}}\`.
2. Read \`grid[0][0]\` and \`grid[1][1]\`.
3. Print the label \`diag:\` and both values on one line.

\`\`\`
Expected output:
diag: 1 1
\`\`\``,
    hints: [
      "Use one inner brace group for each row: `{{1, 0}, {0, 1}}`.",
      "The diagonal cells are where the row index equals the column index: `grid[0][0]` and `grid[1][1]`.",
      "Print with `fmt.Println(\"diag:\", grid[0][0], grid[1][1])`.",
    ],
    keyTakeaway:
      "`[R][C]T` is an array of fixed rows stored next to each other. The first index is the row. The second index is the column.",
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

On an array, \`len\` is a constant. A constant is a value fixed when the program is compiled. Compile time is when the compiler builds the program. For a \`[4]int\`, \`len(a)\` is always 4. The program does no work to find it at runtime. The answer cannot change while the program runs.

| Call | On an array | On a slice |
| :--- | :--- | :--- |
| \`len(a)\` | a constant from the type | elements currently in it |
| \`cap(a)\` | the same number | room before reallocation |

\`\`\`go
scores := [4]int{10, 20, 30, 40}

fmt.Println(len(scores))      // 4
fmt.Println(len(scores) == 4) // true
\`\`\`

## How to loop over an array

\`range\` gives you the index and the value. It stops at the length of the array. You do not write the length yourself.

\`\`\`go
sum := 0
for _, s := range scores {
    sum += s
}

fmt.Println(sum) // 100
\`\`\`

Use \`_\` for the index when you do not need it. \`_\` is the blank identifier. Go does not compile a variable that you do not use. \`_\` lets you ignore the index.

## What \`len\` costs

\`len\` on an array costs nothing. The length is already in the type. Printing the count and a total does not require a pass over the data.

A slice length is also cheap to read. It is a field in the slice header. A header is the small record that describes a slice. But a slice length changes when you use \`append\`.

A function that takes a \`[4]int\` knows it has four elements. It does not need a check. It does not need to trust the caller.

> **Why it matters:** a buffer with a separate length field can hold the wrong length. A \`[4]int\` cannot. Put the size in the type when the size must be exact. The compiler then checks both sides.

## When to use a slice instead

In most programs, the size comes from data. Examples are lines in a file, rows in a response, and items in a cart. Use a slice for these.

Use an array only when the size is fixed by the format. A SHA-256 digest is always 32 bytes. SHA-256 is a hash function. A hash turns data into a fixed-size value.

\`\`\`go
var digest [32]byte
\`\`\`

A function that fills a digest cannot return 31 bytes. A function that reads a digest cannot get a longer buffer. The type enforces the size.

> **Gotcha:** you cannot grow an array. \`append\` does not accept an array. \`scores = append(scores, 50)\` is a compile error. Use a slice when the count is not final.

## When to use an array

Use an array when the number is part of the problem. Examples are a hash, a header, and a fixed grid. Use a slice when the number comes from data outside the program. The compiler can check only a size that it knows.`,
    exercise: `Add the values in a four-element array. Print the length and the total. Do not write the number 4 in your print code.

1. Write \`scores := [4]int{10, 20, 30, 40}\`.
2. Use a \`range\` loop to add each value to a running total.
3. Print \`len(scores)\` and the total in the format shown.

\`\`\`
Expected output:
len=4 sum=100
\`\`\`

If you get \`sum=0\`, you set the total inside the loop. Set it to 0 before the loop.`,
    hints: [
      "Use `range` over the array. Write `_` for the index you do not need.",
      "Use `len(scores)` for the count. Use `sum += s` to add each value.",
      "Print with `fmt.Printf(\"len=%d sum=%d\\n\", len(scores), sum)`.",
    ],
    keyTakeaway:
      "`len` on an array is fixed at compile time, so arrays fit fixed data like hashes. Use a slice when the count can change.",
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

A slice is a list of values with no fixed size in its type. Use a slice when you do not know the count when you write the program. Examples are log lines, search results, and items in a cart.

A slice is a small value that describes part of a larger array. The array under the slice is called the backing array. The slice stores three things. A pointer says where the data starts. The length says how many elements you can use. The capacity says how far the slice can grow before new memory is needed. A pointer is a value that holds a memory address.

| Part | Meaning |
| :--- | :--- |
| pointer | where the data starts |
| length | how many elements you can read and write |
| capacity | how far it can grow before new memory is needed |

\`\`\`go
var s []int

fmt.Println(s == nil) // true
fmt.Println(len(s))   // 0
fmt.Println(cap(s))   // 0
\`\`\`

## What the slice type means

\`[]int\` is a slice of ints. There is no count in the type. The count changes as the program runs. An array is \`[3]int\`. A slice is \`[]int\`. The empty brackets are the difference.

A function that takes \`[]int\` accepts a slice of any length. Slices carry almost every list in Go because the size can change.

## What \`var s []int\` gives you

\`var s []int\` declares a slice with no backing array. The slice is \`nil\`. \`nil\` means no value. Its length is 0. Its capacity is 0.

A nil slice is safe to use. \`len\` returns 0. A \`range\` loop runs zero times. \`append\` allocates memory on the first write. You do not need to set up a slice before you use it.

\`\`\`go
var s []int
s = append(s, 1)

fmt.Println(s) // [1]
\`\`\`

> **Gotcha:** a nil slice and an empty slice act the same in Go. They differ in JSON. JSON is a text format for data. \`var s []string\` becomes \`null\` in JSON. \`s := []string{}\` becomes \`[]\` in JSON. If an API needs an empty array, create an empty slice, not a nil slice. An API is a set of functions or endpoints that other code calls.

## Array or slice

| Question | Array | Slice |
| :--- | :--- | :--- |
| Is the size in the type? | yes, \`[3]int\` | no, \`[]int\` |
| Can it grow? | no | yes, with \`append\` |
| Does assignment copy the data? | yes, all of it | no, just the header |
| Safe zero value? | yes, all zeros | yes, nil |

Assignment is where most bugs happen. Assigning an array copies all elements. Assigning a slice copies only the header.

## When to use a slice

Use \`[]T\` by default. Use \`[N]T\` only when the count is fixed by the data and you want the compiler to check it.`,
    exercise: `Declare an empty slice. Print whether it is nil and its length.

1. Write \`var s []int\`. Write no values. Do not use \`make\`.
2. Compare \`s\` with \`nil\`.
3. Print the comparison result and \`len(s)\` on one line with \`%v\` and \`%d\`.

\`\`\`
Expected output:
nil=true len=0
\`\`\`

The word \`nil\` does not appear in the output. \`%v\` prints \`true\` or \`false\` for the comparison.`,
    hints: [
      "Use `var s []int`. A slice declared this way is nil and has length 0.",
      "Compare with `s == nil`. Read the length with `len(s)`.",
      "Print with `fmt.Printf(\"nil=%v len=%d\\n\", s == nil, len(s))`.",
    ],
    keyTakeaway:
      "A slice stores a pointer, a length, and a capacity. `var s []int` gives a nil slice with length 0, and `append` works on it.",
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

\`make\` creates a slice with a set length and capacity. Use it when you know the final size in advance. Go then copies less often.

\`\`\`go
s := make([]int, 2, 5)
\`\`\`

This line means: a slice of ints with 2 elements ready to use, and room for 5 elements in total.

| Call | Length | Capacity | Elements |
| :--- | :--- | :--- | :--- |
| \`make([]int, 2)\` | 2 | 2 | two zeros |
| \`make([]int, 2, 5)\` | 2 | 5 | two zeros, room for three more |
| \`make([]int, 0, 5)\` | 0 | 5 | none, room for five |

## How length and capacity differ

Length is the number of elements you can use now. Capacity is the total room in the backing array.

With length 2, \`s[0]\` and \`s[1]\` are valid. The elements exist and hold zero values. You can assign to them at once.

\`\`\`go
s := make([]int, 2, 5)
s[0], s[1] = 10, 20

fmt.Println(s) // [10 20]
\`\`\`

Capacity does not make an index valid. With length 0, \`s[0]\` panics. Panic means the program stops with an error. Use \`append\` to increase the length.

> **Gotcha:** \`make([]int, 0, 5)\` then \`s[0] = 1\` panics with "index out of range". The room exists, but the length is 0. Use \`append\` to move the length forward.

## Why set a capacity

When \`append\` goes past the capacity, Go allocates a new backing array. It copies all elements into the new array. In a loop that builds a large list, this copy happens many times.

\`\`\`go
results := make([]int, 0, len(input))
for _, v := range input {
    results = append(results, v*2)
}
\`\`\`

The slice starts empty, but the backing array has enough room. Every \`append\` fits. The loop allocates once instead of many times.

## What capacity does not do

Capacity is a starting size, not a maximum size. \`cap(s)\` reports the current capacity. When \`append\` needs more room, Go allocates a larger array. The slice can always grow past the first capacity.

If you guess the capacity too low, the code still works. Go just copies more often. If you guess too high, you hold memory you may not use. Leave capacity out when you cannot predict the size. Let \`append\` handle it.

The capacity must be at least the length. \`make([]int, 5, 2)\` is a compile error. A negative size panics when the program runs.`,
    exercise: `Create a slice with length 2 and capacity 5. Fill the two elements. Print the contents, length, and capacity.

1. Write \`s := make([]int, 2, 5)\`.
2. Set \`s[0]\` to 10 and \`s[1]\` to 20.
3. Print the slice, \`len(s)\`, and \`cap(s)\` on one line.

\`\`\`
Expected output:
[10 20] len=2 cap=5
\`\`\`

If you get \`len=0\`, you passed 0 as the length. Indexing then fails because no elements exist yet.`,
    hints: [
      "Use `make([]T, len, cap)`. The length is the number of elements you can index now.",
      "Assign with `s[0], s[1] = 10, 20`.",
      "Print with `fmt.Printf(\"%v len=%d cap=%d\\n\", s, len(s), cap(s))`.",
    ],
    keyTakeaway:
      "`make([]T, len, cap)` creates `len` usable elements with `cap` total room. Set the capacity when you know the final size to avoid extra copies.",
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

A slice literal writes a slice with its values in one line. Use it when you know the values and do not need a fixed size.

\`\`\`go
tags := []string{"api", "v1", "prod"}
\`\`\`

There is no number in the brackets. There is no \`...\`. The type is \`[]string\`. Go allocates a backing array just large enough for the values. The slice points at that array.

| Literal | Type | Fixed size |
| :--- | :--- | :--- |
| \`[]string{"a", "b"}\` | \`[]string\` | no |
| \`[...]string{"a", "b"}\` | \`[2]string\` | yes |
| \`[2]string{"a", "b"}\` | \`[2]string\` | yes |

## How the brackets decide the type

Empty brackets mean slice. A number in the brackets means array. \`...\` also means array.

This one difference changes three things. It changes what assignment copies. It changes what a function accepts. It changes whether \`append\` accepts the value.

Check the brackets when you read code. If a struct field needs \`[3]int\` but you write \`[]int\`, the code still compiles. The bug appears later.

## How to use a slice literal

You do not need \`make\` when you have the values. The length equals the number of values. The capacity equals the length.

\`\`\`go
tags := []string{"api", "v1", "prod"}

fmt.Println(tags)      // [api v1 prod]
fmt.Println(len(tags)) // 3
fmt.Println(cap(tags)) // 3
\`\`\`

\`append\` works on the slice. The first \`append\` allocates new memory, because the backing array is full.

> **Gotcha:** \`[]string{}\` is an empty slice. It is not nil. Its length is 0. It becomes \`[]\` in JSON. \`var s []string\` is nil. It becomes \`null\` in JSON. Choose the one your API expects.

## When to use a slice literal

Use literals for small lists that you know in advance. Examples are default values, allowed values, test data, and small lookup lists.

Do not use a literal for data the program reads at runtime. The compiler needs every element in the source code.

A common use is a package-level list of allowed methods:

\`\`\`go
var allowedMethods = []string{"GET", "POST", "PUT"}
\`\`\`

Treat that variable as read-only. Anyone in the package can append to it or change an element. Go has no \`const\` for slices. Keep the variable unexported when other packages must not change it. Unexported means the name starts with a small letter. Other packages cannot use it. Hand out copies when callers need the values.`,
    exercise: `Create a slice literal with three strings. Print the slice.

1. Write \`tags\` as \`[]string{"api", "v1", "prod"}\`, in that order.
2. Write no length or number in the brackets.
3. Print \`tags\` with one \`fmt.Println\` call.

\`\`\`
Expected output:
[api v1 prod]
\`\`\`

If the output has no brackets, you printed the elements one by one. Print the slice itself.`,
    hints: [
      "Use empty brackets for a slice: `[]string{...}`. A number inside makes it an array.",
      "Write the three values in order in the braces, with commas between them.",
      "Print with `fmt.Println(tags)`. It prints `[api v1 prod]`.",
    ],
    keyTakeaway:
      "`[]T{...}` builds a slice. `[N]T{...}` and `[...]T{...}` build fixed arrays. The brackets decide the type.",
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

Every slice has two numbers. \`len(s)\` is the number of elements you can use now. \`cap(s)\` is the room in the backing array before \`append\` needs new memory. Do not mix them up. Mixing them up skips data in loops or panics on the last element.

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

## How far you can index

Valid indexes run from 0 to \`len(s)-1\`. Capacity does not extend that range. A slice with length 2 and capacity 4 panics on \`s[2]\`.

The room past the length is not usable elements. Those slots hold zero values, or old data from a previous use of the backing array.

> **Gotcha:** \`for i := 0; i < cap(s); i++\` is a bug when \`len(s) < cap(s)\`. Loop to \`len(s)\`. Use \`append\` when you need more elements.

## How \`append\` uses capacity

When \`append\` fits in the capacity, it writes into the existing backing array. It returns a slice with a larger length. It allocates no new memory. It copies no data.

\`\`\`go
s := make([]int, 0, 4)
fmt.Println(cap(s)) // 4

s = append(s, 10)
fmt.Println(len(s), cap(s)) // 1 4

s = append(s, 20)
fmt.Println(len(s), cap(s)) // 2 4
\`\`\`

The capacity stays the same until \`append\` runs out of room. Setting a capacity saves copies in a loop. Each \`append\` inside the capacity avoids a copy.

## What capacity growth means

When \`append\` goes past the capacity, Go allocates a new backing array. It copies the elements into the new array. The new capacity is usually larger. The exact number is an implementation detail. It has changed between Go versions.

Do not compute a result from \`cap(s)\`. Do not write logic that expects a capacity of 8 or 16. You may print \`cap(s)\` or use it to decide how much memory to reserve. The safe rule is this: capacity is at least the length. It may be more. It can grow.

Length is the limit for indexing. \`s := make([]int, 0, 4)\` then \`s[0] = 1\` panics, even though the backing array has room. Capacity is only reserve room.`,
    exercise: `Create an empty slice with capacity 4. Add two values. Print the length and capacity.

1. Write \`s := make([]int, 0, 4)\`.
2. Write \`s = append(s, 1, 2)\`.
3. Print \`len(s)\` and \`cap(s)\` in the format shown.

\`\`\`
Expected output:
len=2 cap=4
\`\`\`

If \`cap\` is larger than 4, you used a literal, or you appended before you set the capacity.`,
    hints: [
      "Use `make([]int, 0, 4)`. Length is 0. Capacity is 4.",
      "Use `s = append(s, 1, 2)`. Assign the result back to \`s\`.",
      "Print with `fmt.Printf(\"len=%d cap=%d\\n\", len(s), cap(s))`.",
    ],
    keyTakeaway:
      "`len` is the number of usable elements. `cap` is the room before \`append\` needs new memory. Index only up to `len`.",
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

\`append\` adds elements to a slice. It does not change your variable. It returns a new slice value. You must store that return value.

\`\`\`go
s := []int{1, 2}
append(s, 3)      // result thrown away

fmt.Println(s)    // [1 2]
\`\`\`

In this code, \`s\` stays \`[1 2]\`. The new slice from \`append\` is thrown away.

## How to store the result

A slice is a header with a pointer, a length, and a capacity. \`append\` may need a bigger backing array. It then creates a new array. It returns a header that points at the new array. Your variable still points at the old array until you assign the result.

\`\`\`go
s := []int{1, 2}
s = append(s, 3)

fmt.Println(s) // [1 2 3]
\`\`\`

Always write \`s = append(s, x)\`. A bare \`append(s, x)\` with no assignment is a bug, even though it compiles.

> **Gotcha:** the compiler does not warn you. \`append(s, 3)\` is legal Go. Its result is a valid value. If you discard the result, the data is never added and no error appears.

## How to add several values

\`append\` accepts more than one value in one call:

\`\`\`go
s = append(s, 3, 4)
\`\`\`

To add every element of another slice, write \`...\` after that slice. The \`...\` spreads the elements into separate arguments.

\`\`\`go
more := []int{5, 6}
s = append(s, more...)

fmt.Println(s) // [1 2 3 4 5 6]
\`\`\`

Without \`...\`, you get a compile error. \`append\` expects an \`int\` there. You gave it a \`[]int\`.

## How to append to a nil slice

\`append\` works on a nil slice. The first call allocates enough room. The result is a normal slice.

\`\`\`go
var s []string
s = append(s, "ready")

fmt.Println(s) // [ready]
\`\`\`

This pattern is common: declare \`var out []T\`, add values in a loop, and return \`out\`. You need no check first. You need no \`make\`. If the loop runs zero times, you return nil. \`len\` and \`range\` work on nil with no error.

## Common mistake with shared backing arrays

If two slices share one backing array and there is spare capacity, \`append\` on one slice can write into space the other slice can see. A later lesson covers backing arrays in detail.

For now, keep two rules. Assign the result of \`append\`. Copy the data when you need a separate clone.

When \`append\` fits in spare capacity, it writes into the existing array. You still must keep the returned header. Only that header has the new length.`,
    exercise: `Append two values, then append a whole slice. Print the result.

1. Write \`s := []int{1, 2}\`.
2. Write \`s = append(s, 3, 4)\`.
3. Write \`more := []int{5, 6}\`. Then write \`s = append(s, more...)\`.
4. Print \`s\`.

\`\`\`
Expected output:
[1 2 3 4 5 6]
\`\`\`

If the output is \`[1 2]\`, you did not assign the result of \`append\` back to \`s\`.`,
    hints: [
      "`append` returns the new slice. Assign it: `s = append(s, ...)`.",
      "Put several values in one call. Spread a whole slice with `more...`.",
      "Print with `fmt.Println(s)`.",
    ],
    keyTakeaway:
      "`append` returns a new slice instead of changing your variable. Always write `s = append(s, x)`. Use `other...` to add a whole slice.",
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

Assigning a slice does not make a clone. It copies the header. Both names point at the same elements. Use \`copy\` when you need a separate copy with its own backing array.

\`\`\`go
src := []int{10, 20, 30}
dst := make([]int, len(src))
copy(dst, src)
\`\`\`

\`dst\` now has its own backing array. Writing to \`dst\` does not change \`src\`. Writing to \`src\` does not change \`dst\`.

## How much \`copy\` copies

\`copy(dst, src)\` copies the smaller of \`len(dst)\` and \`len(src)\` elements. It returns that number. It does not panic when the lengths differ. It copies less.

| Lengths | Elements copied |
| :--- | :--- |
| \`len(dst) = 3\`, \`len(src) = 3\` | 3 |
| \`len(dst) = 2\`, \`len(src) = 5\` | 2 |
| \`len(dst) = 0\`, \`len(src) = 5\` | 0 |

Common mistake: \`dst := []int{}\` has length 0. \`copy(dst, src)\` then copies nothing and returns 0. Allocate the destination first.

> **Gotcha:** \`copy\` fills the destination from the start. It does not append. It does not grow the destination. Use \`make([]T, len(src))\` to size the destination for a full clone.

## How to make a clone

\`\`\`go
src := []int{10, 20, 30}
dst := make([]int, len(src))
copy(dst, src)

dst[0] = 99

fmt.Println(src[0]) // 10
fmt.Println(dst[0]) // 99
\`\`\`

Memorise these steps: allocate with \`make\`, then call \`copy\`. Since Go 1.21, \`slices.Clone(src)\` does the same and reads more clearly. \`copy\` is still common in older code and in code that reuses a buffer.

## When to use \`copy\`

Copy in these three cases:

- **You keep a small part of a huge buffer.** A sub-slice keeps the whole backing array in memory. Copy the part you need. Then the big buffer can be freed.
- **You pass data to another goroutine.** A goroutine is a lightweight thread of execution run by Go. Two goroutines writing the same backing array without a lock cause a data race. A race means two parts read and write the same data at the same time with no order. A copy gives each side its own memory.
- **You cache a result.** If a caller changes the slice you return, your cache changes too. Return a copy.

## How to copy part of a slice

\`copy\` works on a range of a slice. You can copy into the middle without slicing syntax for the source.

\`\`\`go
whole := make([]int, 5)
n := copy(whole[1:], []int{7, 8})

fmt.Println(whole, n) // [0 7 8 0 0] 2
\`\`\`

The destination range \`whole[1:]\` starts at index 1. Only two values move because the source has two values. This is one way to insert values in the middle of a slice without a loop.`,
    exercise: `Clone a slice with \`copy\`. Change the clone. Print both first elements.

1. Write \`src := []int{10, 20, 30}\`.
2. Allocate \`dst\` with length \`len(src)\` with \`make\`.
3. Write \`copy(dst, src)\`.
4. Set \`dst[0] = 99\`. Print \`src[0]\` and \`dst[0]\` on one line.

\`\`\`
Expected output:
src[0]=10 dst[0]=99
\`\`\`

If both print 99, \`dst\` shares the same backing array. Check that you used \`make\`. Do not write \`dst := src\`.`,
    hints: [
      "Use `copy(dst, src)`. It copies only into a destination that already has length.",
      "Allocate first with `dst := make([]int, len(src))`. Then call `copy(dst, src)`.",
      "Print with `fmt.Printf(\"src[0]=%d dst[0]=%d\\n\", src[0], dst[0])` after you set `dst[0] = 99`.",
    ],
    keyTakeaway:
      "`copy(dst, src)` copies the smaller length into space that already exists. Allocate with `make` first or it copies nothing.",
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

Slicing takes part of a slice or an array. You write \`s[low:high]\`. \`low\` is the first index. \`high\` is the stop index.

\`high\` is excluded. Excluded means not included. \`nums[1:4]\` gives indexes 1, 2, and 3. It does not give index 4. This is called a half-open range. The length is \`high - low\`, so lengths add up with no plus-one arithmetic.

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

## What missing bounds mean

\`low\` defaults to 0. \`high\` defaults to \`len(s)\`. So \`s[:2]\` means the first two elements. \`s[2:]\` means all elements from index 2 to the end.

These forms stay correct when the length changes. \`s[len(s)-1:]\` gives the last element even after the slice grows.

> **Gotcha:** when you slice a slice, Go checks the bounds against capacity, not length. \`s[0:cap(s)]\` is legal even when \`len(s)\` is smaller. It makes the spare room into elements again. Those elements hold old data. This is useful for buffers. It is dangerous when you thought the data was hidden.

## How slicing shares memory

Slicing does not copy data. \`mid\` points into the same backing array as \`nums\`. It starts later and ends sooner.

Slicing is O(1). O(1) means the work does not grow with the size of the slice. Writing to \`mid[0]\` changes \`nums[1]\`. Later lessons cover this in detail.

Shared memory is usually fine for a slice of strings. For byte buffers, shared memory plus an \`append\` can let one request change another request's data.

## How to cap a slice

The three-index form \`s[low:high:max]\` also sets capacity:

\`\`\`go
part := nums[1:3:3]
\`\`\`

Length is 2. Capacity is 2. An \`append\` to \`part\` must allocate new memory. It cannot overwrite \`nums[3]\`. Use this form when you pass a sub-slice to code that might append to it.

## How to slice an array

The same syntax works on an array. The result is a slice that points at the array:

\`\`\`go
var buf [8]byte
head := buf[:4]
\`\`\`

Use this to pass part of a fixed buffer to code that wants a slice. The array stays fixed. The slice shows part of it.`,
    exercise: `Slice indexes 1 to 3 from a five-element slice. Print the result. Do not copy the data.

1. Write \`nums := []int{10, 20, 30, 40, 50}\`.
2. Write \`mid := nums[1:4]\`.
3. Print \`mid\`.

\`\`\`
Expected output:
[20 30 40]
\`\`\`

If you get \`[20 30 40 50]\`, your upper bound was 5. Use 4.`,
    hints: [
      "The lower bound is included. The upper bound is excluded. Start at 1 and stop at 4.",
      "Write `mid := nums[1:4]`.",
      "Print with `fmt.Println(mid)`. It prints `[20 30 40]`.",
    ],
    keyTakeaway:
      "`s[low:high]` includes `low` and excludes `high`. It allocates no new memory and shares the backing array.",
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

A nil slice is an empty slice with no backing array. \`var s []T\` declares one. You can use it at once. \`append\` allocates memory on the first write.

\`\`\`go
var s []string

fmt.Println(len(s)) // 0
s = append(s, "ready")
fmt.Println(s)      // [ready]
\`\`\`

You need no \`make\`. You need no constructor. You need no nil check. This is the normal way to start a slice you fill later.

## Which operations work on a nil slice

| Operation | On a nil slice |
| :--- | :--- |
| \`len(s)\` | 0 |
| \`cap(s)\` | 0 |
| \`range s\` | runs zero times |
| \`append(s, x)\` | allocates and works |
| \`copy(dst, s)\` | copies nothing, returns 0 |
| \`s[0]\` | panics |

Reading is safe because there is nothing to read. Writing by index panics because there is no backing array and no length. Growing with \`append\` is safe because \`append\` allocates a new array first.

> **Gotcha:** \`append\` returns a new slice. Assign the result, or \`s\` stays nil. \`append(s, "x")\` alone leaves \`s\` nil and throws the new slice away.

## How nil differs from empty

Both nil and empty slices have length 0. Both act the same in Go code. They differ when data leaves Go, for example in JSON. JSON is a text format for data.

\`\`\`go
var a []string   // nil  -> JSON null
b := []string{}  // empty -> JSON []

json.Marshal(a) // null
json.Marshal(b) // []
\`\`\`

If a client expects a list, \`null\` can break it. That is the one case where the choice matters. In other cases, use \`var s []T\`. It allocates nothing.

\`s == nil\` can also carry meaning. Some APIs return nil for "not loaded". They return an empty slice for "loaded, found nothing". Go can express both. Callers can tell them apart.

## How a nil slice is used to collect values

A common pattern is a function that collects results:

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

If no user matches, \`out\` is nil. The caller can call \`len\` on it, loop over it with \`range\`, or append to it with no check first.

## When to check for nil

Do not check for nil before a \`range\` loop or an \`append\`. Nil slices work with both. Check for nil only when nil versus empty means something in your own API. In all other cases, let Go handle it.`,
    exercise: `Start with a nil slice. Append one string. Print the slice. Use no \`make\` call.

1. Write \`var s []string\`.
2. Write \`s = append(s, "ready")\`.
3. Print \`s\`.

\`\`\`
Expected output:
[ready]
\`\`\`

If the output is \`[]\`, you called \`append\` and did not assign the result back to \`s\`.`,
    hints: [
      "Use a nil slice. `append` allocates the backing array on the first call.",
      "Write `s = append(s, \"ready\")`. Include the assignment.",
      "Print with `fmt.Println(s)`. It prints `[ready]`.",
    ],
    keyTakeaway:
      "A nil slice works with `len`, `range`, and `append`. It fails only when you index it before any value has been added.",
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

A slice is a small struct passed by value. On a 64-bit machine it is 24 bytes. It holds a pointer, a length, and a capacity.

\`\`\`go
type sliceHeader struct {
    data *T
    len  int
    cap  int
}
\`\`\`

This code is not the real declaration in the runtime. It is accurate enough to reason about slice bugs.

| Word | What it holds |
| :--- | :--- |
| pointer | address of the first element you can see |
| length | number of elements you can index |
| capacity | number that fit before \`append\` allocates a new array |

## How passing a slice works

When you pass a slice to a function, Go copies those 24 bytes. The new header points at the same backing array.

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

The function gets a copy of the header. It does not get your slice variable. The copy points at your data. So writing \`s[0]\` changes your array.

> **Why it matters:** an array copies every element when you pass it. A slice does not. A function gets cheap access to your data, and it can change that data. The standard library documents which functions change their input.

## What does not change in the caller

The function can write elements. It cannot change your length or capacity. Your length and capacity stay in your copy of the header.

\`\`\`go
func addOne(s []int) {
    s = append(s, 1) // reassigns the local header only
}

nums := []int{5, 6, 7}
addOne(nums)

fmt.Println(nums) // [5 6 7]
\`\`\`

Inside the function, \`append\` may allocate a new array. It fills the local header with the new array. Your header still points at the old array with length 3. The new element is lost to the caller.

To return more data, return the slice:

\`\`\`go
func addOne(s []int) []int {
    return append(s, 1)
}

nums = addOne(nums)
\`\`\`

## What a slice parameter means

If a function takes \`[]T\`, assume it may change the elements. If it returns \`[]T\`, it may have grown or replaced the slice. If you need both, take a slice and return a slice.

You cannot see the header fields directly in Go. \`len\` and \`cap\` read them for you. There is no API to set them. Element writes are shared. Header changes are local.`,
    exercise: `Write a function that clears the first element of a slice.

1. Define \`func zeroFirst(s []int)\`. Set \`s[0]\` to 0 if the slice is not empty.
2. Create \`nums := []int{5, 6, 7}\` in \`main\`.
3. Call \`zeroFirst(nums)\`.
4. Print \`nums\`.

\`\`\`
Expected output:
[0 6 7]
\`\`\`

If the output is \`[5 6 7]\`, you returned a new slice. Write through the slice you were given.`,
    hints: [
      "Use `s[0] = 0`. A slice argument uses the same backing array, so the caller sees the write.",
      "Put the write inside `if len(s) > 0`.",
      "In `main`, write `zeroFirst(nums)` and then `fmt.Println(nums)`.",
    ],
    keyTakeaway:
      "A slice passed to a function shares its backing array, so element writes are visible to the caller, but header changes are not.",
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

Slicing a slice does not copy data. Two slices can use the same memory. A write through one slice changes the other slice.

\`\`\`go
orig := []int{1, 2, 3, 4}
sub := orig[1:3]

sub[0] = 99

fmt.Println(orig) // [1 99 3 4]
fmt.Println(sub)  // [99 3]
\`\`\`

\`sub[0]\` and \`orig[1]\` are the same slot. Change one and you change both.

## How lengths and capacities work

\`orig\` starts at index 0 and has four elements. \`sub\` starts at index 1 and has two elements. Both slices use the same backing array. Both can write to the elements they see.

| Slice | Starts at | Length | Capacity |
| :--- | :--- | :--- | :--- |
| \`orig\` | 0 | 4 | 4 |
| \`orig[1:3]\` | 1 | 2 | 3 |

Capacity starts at the first index of the slice. It ends at the end of the array. So \`sub\` has capacity 3, even though its length is 2.

## How append can change the parent slice

Extra capacity can cause a bug. \`append\` on \`sub\` can write into \`orig[3]\`. That slot is inside the capacity of \`sub\`.

\`\`\`go
orig := []int{1, 2, 3, 4}
sub := orig[1:3]

sub = append(sub, 99)

fmt.Println(sub)  // [2 3 99]
fmt.Println(orig) // [1 2 3 99]
\`\`\`

No new array was allocated. The append wrote into the parent array. A function that appends to a sub-slice can change your data without a warning.

> **Gotcha:** slicing to the end is safer than slicing a small piece. \`orig[1:]\` has length 3 and capacity 3. The first append must allocate a new array, so the parent slice stays safe.

## How to use the three index form

You can limit the capacity when you slice:

\`\`\`go
safe := orig[1:3:3]
\`\`\`

The third number sets the capacity. Here it sets capacity to 2. Now \`append\` has no room in the array. It must allocate a new array. It cannot change the parent array.

Rule: if you pass a sub-slice to code that might append, limit its capacity.

## When to share memory

Sharing memory is useful. It saves memory and copies. For example, you can parse a large buffer into fields. Each field can be a sub-slice of the input. The bytes are already there, so no copy is needed.

Sharing is a problem when two parts of your code both think they own the same memory. One part changes the memory. The other part sees the change. Decide who owns the data. Then share it on purpose, or copy it.`,
    exercise: `Write code that shows two slices sharing one array.

1. Create \`orig := []int{1, 2, 3, 4}\`.
2. Create \`sub := orig[1:3]\`.
3. Set \`sub[0]\` to 99.
4. Print \`orig\`.

\`\`\`
Expected output:
[1 99 3 4]
\`\`\`

If the output is \`[1 2 3 4]\`, you copied the slice with \`make\` and \`copy\`. Do not copy it. Slice it.`,
    hints: [
      "Use slicing. Slicing does not copy, so both variables use the same backing array.",
      "Write `sub := orig[1:3]`. This slice starts at index 1, so `sub[0]` is `orig[1]`.",
      "Write `sub[0] = 99`. Then write `fmt.Println(orig)`.",
    ],
    keyTakeaway:
      "A sub-slice uses the same backing array as its parent slice, so a write through one changes the other.",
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

\`append\` adds an item to a slice. If the slice has no room, \`append\` allocates a new array. It copies the old elements. It returns a new slice header.

\`append\` costs time and money when it allocates. The memory address also changes. You should know when this happens.

## What happens when a slice grows

When \`append\` needs more room than \`cap(s)\`, Go does three things:

1. Go allocates a new backing array with more capacity.
2. Go copies the existing elements into the new array.
3. Go writes the new value. It returns a header that points at the new array.

\`\`\`go
s := make([]int, 0, 2)
s = append(s, 1, 2) // fits, cap stays 2
s = append(s, 3)    // no room, new array

fmt.Println(len(s), cap(s)) // 3 4 or more
\`\`\`

The language does not specify the extra capacity. The runtime chooses it. The runtime chooses it to keep future appends cheap.

## How fast slices grow

If each append added exactly one slot, building a list of a million elements would copy about half a trillion values. Instead, each growth adds a chunk of space.

Small slices roughly double in size. Large slices grow by a smaller factor, around 1.25. The number of reallocations grows logarithmically. Total copying stays proportional to the final size.

This is what people mean by amortized O(1). One append can be expensive. A million appends average to a low cost per append.

> **Gotcha:** old slices keep pointing at the old array after a reallocation. If two slices shared memory and one grows, they stop sharing memory. Writes through the other slice do not appear in the grown slice.

## Common mistake: hardcoding the capacity

The exact capacity after growth is an implementation detail. It has changed between Go releases. Code that expects 8, or 16, or exactly double breaks when Go changes.

\`\`\`go
fmt.Println(cap(s) >= 5) // safe: only assumes enough room
\`\`\`

Compare capacity to a bound. Do not compare it to an exact number. Use the comparison only for logging or allocation decisions.

## How to give append enough room

If you know the final size, say so with \`make\`:

\`\`\`go
out := make([]int, 0, len(input))
for _, v := range input {
    out = append(out, v*2)
}
\`\`\`

This makes one allocation. It makes no copies. It leaves no old arrays for the garbage collector. In most Go programs, this is the easiest performance win. It costs one extra argument.

Growth also changes sharing. Two slices can point at the same array before growth. After growth, they point at different arrays. If a function kept the old slice, it still sees the old data.`,
    exercise: `Append five values to a nil slice, one at a time. Print the length. Print whether the capacity is at least 5.

1. Declare \`var s []int\`.
2. Loop from 0 to 4. Append the loop counter each time.
3. Print the length and whether \`cap(s) >= 5\`.

\`\`\`
Expected output:
len=5 cap>=5:true
\`\`\`

Do not print the exact capacity. It is a runtime detail. It may differ between Go versions.`,
    hints: [
      "Use `append` in a loop. A nil slice starts with capacity 0, so the first append must allocate.",
      "Write `for i := 0; i < 5; i++` and call `s = append(s, i)` inside the loop.",
      "Print with `fmt.Printf(\"len=%d cap>=5:%v\\n\", len(s), cap(s) >= 5)`.",
    ],
    keyTakeaway:
      "When `append` runs out of capacity, it allocates a bigger array and copies the elements, and growth is geometric so the average cost per append stays constant.",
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

A sub-slice keeps the whole backing array alive. Example: you read a 10 MB file into a byte slice. You keep the first three bytes as a header. You do not need the rest. Your program still holds 10 MB.

\`\`\`go
big := []byte("abcdefghij")
header := big[:3]
\`\`\`

\`header\` points into the array of \`big\`. The garbage collector keeps an array alive if any slice still points at it. The collector cannot free part of an array. So the whole buffer stays in memory.

## Why the pointer keeps the array alive

A slice header holds a pointer to the first element. The header cannot say that only these bytes matter. It cannot say that the rest can be freed. For the collector, the pointer is a live reference to the start of the allocation.

This problem matters most with large buffers. Examples are request bodies, file contents, decompressed data, and image pixels. Code often keeps a tiny piece of a large buffer. The cost is hidden.

> **Why it matters:** a service handles 10 MB uploads. It stores a 20 byte ID from each upload. It can hold gigabytes of dead data. Memory profiles show the big arrays. The code that allocated them may no longer be running.

## How to copy out the part you need

Fix this with one allocation and one copy:

\`\`\`go
small := make([]byte, 3)
copy(small, big[:3])
\`\`\`

Now \`small\` has its own three byte array. When \`big\` goes out of scope, nothing points at it. The collector can free it.

The same rule applies to strings made from a large buffer. There is no \`copy\` shortcut for strings. \`string(b)\` always makes a new string. So converting a sub-slice to a string already separates it. \`string(b[:3])\` is safe. \`b[:3]\` is not.

## When not to copy

Do not copy everything by habit. Copying adds work. Do not copy if the buffer is small. Do not copy if the buffer lives as long as the program. Do not copy if you keep most of the data.

Ask one question: will the original array be freed soon while I hold a small piece of it? If yes, copy. If no, share.

A test can help. Read the memory profile before and after. Benchmark the allocation. Guessing about memory use leads people to optimize the wrong loop.

## How strings keep memory alive

A Go string is a pointer and a length. A substring uses the same bytes as the original string. \`s[2:5]\` on a 1 MB string keeps the whole megabyte alive. \`strings.Clone(s[2:5])\` makes a separate copy when that matters.

Do not always copy. A slice or a string is a view of the original data. A view keeps the original data alive. Know when you hold a view.`,
    exercise: `Copy the first three bytes of a large byte slice into a new slice. Print the new slice.

1. Create \`big := []byte("abcdefghij")\`.
2. Allocate \`small\` with room for exactly 3 bytes.
3. Copy the first three bytes of \`big\` into \`small\`.
4. Print \`small\` as a string, then its length and capacity.

\`\`\`
Expected output:
abc len=3 cap=3
\`\`\`

If \`cap\` is 10, you sliced \`big\`. Copy \`big\` instead, so the big array can be freed.`,
    hints: [
      "Use a new allocation. A sub-slice keeps the whole backing array alive.",
      "Write `small := make([]byte, 3)` and then `copy(small, big[:3])`.",
      "Print with `fmt.Printf(\"%s len=%d cap=%d\\n\", string(small), len(small), cap(small))`.",
    ],
    keyTakeaway:
      "A sub-slice keeps its whole backing array alive, so copy the small piece you need with `copy` to let the large buffer be freed.",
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

A map stores values under keys. You find a value by its key. You do not find it by its position. Maps are used for a cache keyed by URL, a count keyed by word, and config keyed by environment variable name.

A map type names the key type and the value type:

\`\`\`go
var scores map[string]int
\`\`\`

The key type is \`string\`. The value type is \`int\`. Every key in this map is a string. Every value is an int. Go does not let you mix types.

| Type | Key | Value |
| :--- | :--- | :--- |
| \`map[string]int\` | string | int |
| \`map[int]string\` | int | string |
| \`map[string][]byte\` | string | byte slice |

## What a nil map is

A map declared with \`var\` has no storage. It is nil. Its length is 0.

\`\`\`go
var m map[string]int

fmt.Println(m == nil) // true
fmt.Println(len(m))   // 0
fmt.Println(m["x"])   // 0
\`\`\`

You can read a nil map. A lookup on a nil map returns the zero value of the value type. The last line prints 0. It does not panic.

You cannot write to a nil map. \`m["x"] = 1\` panics with "assignment to entry in nil map". You must create the map first. The next lesson shows how.

> **Gotcha:** a nil slice accepts \`append\`. A nil map does not accept an assignment. The zero value behaves differently for a slice and for a map.

## What types can be keys

Not every type can be a key. A map must compare keys. So the key type must support \`==\`.

| Key type | Allowed |
| :--- | :--- |
| \`string\`, \`int\`, \`bool\` | yes |
| structs of comparable fields | yes |
| arrays of comparable elements | yes |
| slices, maps, functions | no |

A \`map[[]int]string\` does not compile. Go cannot compare two slices in the way a map needs.

To make a composite key, build a comparable key. \`fmt.Sprintf("%d:%d", a, b)\` makes a string key quickly. A small struct with two int fields also makes a key. It avoids the cost of formatting.

## How values are copied

Assigning \`m[k] = v\` stores a copy of \`v\`. Reading \`m[k]\` returns a copy. This is fine for numbers and strings. It matters for large structs.

You cannot take the address of a map value. \`&m[k]\` does not compile. The value in the map is not the same object as your local copy. Read the value. Change your local copy. Write it back.

## What happens when you copy a map variable

Copying a map variable does not copy the entries. Both variables refer to the same map:

\`\`\`go
a := map[string]int{"x": 1}
b := a
b["x"] = 2

fmt.Println(a["x"]) // 2
\`\`\`

This is the opposite of an array. It is the same as a slice. Remember this when you pass a map to a function. The function can add and remove entries. You will see those changes.`,
    exercise: `Declare a nil map. Print whether it is nil. Print its length.

1. Declare \`var m map[string]int\`. Do not use a literal. Do not use \`make\`.
2. Print whether \`m\` is nil.
3. Print the length of \`m\` on the same line.

\`\`\`
Expected output:
nil=true len=0
\`\`\`

Do not write to the map. A write on a nil map panics.`,
    hints: [
      "Use `var m map[string]int`. This map is nil. It is not an empty map.",
      "Test with `m == nil`. Read the length with `len(m)`.",
      "Print with `fmt.Printf(\"nil=%v len=%d\\n\", m == nil, len(m))`.",
    ],
    keyTakeaway:
      "`var m map[K]V` declares a nil map that you can read but cannot write to, and keys must be comparable so slices, maps, and functions cannot be keys.",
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

A nil map can be read. It cannot be written to. So you must create a map before the first write. Go gives you two ways to create a map.

\`\`\`go
// literal: values known now
ports := map[string]int{"http": 80, "https": 443}

// make: values arrive later
counts := make(map[string]int)
\`\`\`

Both ways make a map you can use. Use a literal if you have the data now. Use \`make\` if the data arrives later.

## How to use a map literal

A map literal lists key-value pairs inside braces. Put a colon between each key and its value:

\`\`\`go
ports := map[string]int{
    "http":  80,
    "https": 443,
}

fmt.Println(ports["https"]) // 443
\`\`\`

The compiler counts the pairs. It sizes the map for you. Use a literal for fixed lookup tables. Examples are status codes, port numbers, and unit conversions.

## How to use make

Use \`make\` when entries come from a loop or a request. Start with an empty map:

\`\`\`go
m := make(map[string]int)
m["apples"] = 3
m["oranges"] = 5

fmt.Println(len(m)) // 2
\`\`\`

\`make\` also takes a size hint. The hint is an estimate. It is not a limit. It reduces rehashing as the map grows:

\`\`\`go
m := make(map[string]int, 1000)
\`\`\`

Use a hint when you know roughly how many keys you will add. For ten entries, the hint makes no measurable difference.

A map made with \`make\` has no entries at first. \`len\` is 0 until you assign a key.

> **Gotcha:** \`make(map[string]int)\` is not the same as \`var m map[string]int\`. The first map is empty and writable. The second map is nil and panics on write. If you see a panic about a nil map, find the declaration.

## What a missing key returns

Once the map exists, you can read any key. A missing key returns the zero value of the value type:

\`\`\`go
fmt.Println(m["bananas"]) // 0
\`\`\`

There is no error and no panic. This is convenient for counters. It is dangerous when 0 is a real value. The lesson on the comma-ok idiom shows how to tell a missing key from a stored zero.

## When to use each form

| Data source | Use |
| :--- | :--- |
| known at compile time | literal |
| built in a loop | \`make(map[K]V)\` |
| size known up front | \`make(map[K]V, n)\` |

The hint is not required. It does not change behaviour. It only changes how often the map rebuilds itself as it fills.

The value type decides what a missing key returns. If you change the value type from \`int\` to \`string\`, a missing key returns "". Code that tested for 0 now tests for "" and does the wrong thing without an error.`,
    exercise: `Write a map literal with two ports. Print the value for \`https\`.

1. Build a map literal with \`http\` set to 80 and \`https\` set to 443.
2. Read the value stored under \`https\`.
3. Print that value only.

\`\`\`
Expected output:
443
\`\`\`

If you print \`map[http:80 https:443]\`, you printed the whole map. Print one lookup instead.`,
    hints: [
      "Use a map literal: `map[string]int{...}` with `\"key\": value` pairs inside.",
      "Read the value with `ports[\"https\"]`.",
      "Write `fmt.Println(ports[\"https\"])`. This prints `443`.",
    ],
    keyTakeaway:
      "Use a literal when entries are known now and `make` when entries arrive later, and create a nil map before the first write.",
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

Maps have no \`add\` method and no \`push\` method. You write a value to a key. The map decides whether the key is new.

\`\`\`go
m := make(map[string]int)

m["apples"] = 3
m["oranges"] = 5
\`\`\`

Two new entries take two lines. Writing to a key is assignment.

| Statement | Effect |
| :--- | :--- |
| \`m[k] = v\` on a new key | inserts a new entry |
| \`m[k] = v\` on an existing key | overwrites the old value |
| \`m[k]++\` | reads the value, adds one, writes it back |

## How insert and update work

There is no separate insert call. The syntax is the same for a new key and for an existing key:

\`\`\`go
m["apples"] = 3
m["apples"] = 7

fmt.Println(m["apples"]) // 7
fmt.Println(len(m))      // 1
\`\`\`

The second write replaces the value. The size stays at 1. If you expected two entries, your key is wrong. The map is not wrong.

This behaviour makes maps good for counters, caches, and last-write-wins state. It also means a typo in a key creates a second entry. You get no error.

## What order means for maps

A map does not keep insertion order. Go sorts keys when it prints a map. So \`fmt.Println(m)\` looks tidy. That sorting is only in the printing code.

\`\`\`go
fmt.Println(m) // map[apples:3 oranges:5] on this run
\`\`\`

Do not treat printed order as a guarantee. The next lesson on iteration explains why map order is deliberately unstable.

> **Gotcha:** \`m["apples"]++\` works because a missing value reads as 0. \`m["apples"] += 1\` works for the same reason. Both forms read the value, change it, and write it back.

## What happens as a map fills

A map keeps entries in buckets. When the load gets high, the map allocates more buckets. It moves entries to the new buckets. This rehash costs time.

If you know the count in advance, pass a size hint to \`make\`:

\`\`\`go
seen := make(map[string]bool, len(ids))
for _, id := range ids {
    seen[id] = true
}
\`\`\`

A hint gives you one allocation instead of several. For a handful of entries, skip the hint. Keep the code simple.

## How keys are stored

The map copies the key you pass. For a string, it copies the header, not the bytes. For a struct, it copies the whole struct. Changing the original key later does not change the stored key. This is good. A changed key could not be found.`,
    exercise: `Write two entries to a map. Print the number of entries.

1. Create \`m := make(map[string]int)\`.
2. Write \`apples\` with value 3.
3. Write \`oranges\` with value 5.
4. Print the number of entries with the label shown.

\`\`\`
Expected output:
count: 2
\`\`\`

If the count is 0, you declared the map with \`var\`. Create it with \`make\` first.`,
    hints: [
      "Use `make(map[string]int)`. This creates an empty map you can write to.",
      "Assign each pair: `m[\"apples\"] = 3` and `m[\"oranges\"] = 5`.",
      "Print the count with `fmt.Println(\"count:\", len(m))`.",
    ],
    keyTakeaway:
      "`m[k] = v` inserts a new key or overwrites an existing key, and `len(m)` counts distinct keys, not writes.",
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

A map can count things. Examples are words in a document, requests per endpoint, and errors per code. In Go, counting takes one line in a loop.

\`\`\`go
counts := make(map[string]int)

for _, w := range words {
    counts[w]++
}
\`\`\`

The loop has no existence check. It has no special case for the first time a word appears. It still works.

## What a missing key returns

Reading a key that is not in the map does not fail. It returns the zero value of the value type:

| Value type | Missing key returns |
| :--- | :--- |
| \`int\` | 0 |
| \`string\` | "" |
| \`bool\` | false |
| \`[]T\` | nil |

So \`counts[w]\` is 0 the first time. \`counts[w]++\` makes it 1 and writes 1 back.

\`\`\`go
words := []string{"go", "rust", "go"}
counts := make(map[string]int)

for _, w := range words {
    counts[w]++
}

fmt.Println(counts["go"]) // 2
\`\`\`

> **Why it matters:** you do not need an "if not present, set to zero" branch. The code is shorter. There is one less place to set the wrong initial value.

## How to use the zero value for totals and sets

Any value type that supports the operator works:

\`\`\`go
totals := make(map[string]float64)
totals["cpu"] += 0.5
totals["mem"] += 0.25

fmt.Println(totals["mem"]) // 0.25
\`\`\`

Use a different pattern to build a set of strings. There is nothing to add:

\`\`\`go
seen := make(map[string]bool)
seen[word] = true
\`\`\`

The zero value matters here too. An unset entry is false. So \`seen[word]\` tests whether the word is in the set.

## Common mistake: treating zero as proof of absence

If 0 is a valid stored value, a read cannot tell you whether the key exists.

\`\`\`go
m := map[string]int{"retries": 0}

fmt.Println(m["retries"]) // 0
fmt.Println(m["missing"]) // 0
\`\`\`

Both lines print 0. The first key exists with value 0. The second key does not exist. When this difference matters, use the two-value read from the next lesson.

## How to reset a counter

There is no operation to clear one key to a usable empty state in one named form, but you have options. \`delete(m, k)\` removes the entry. Go 1.21 added \`clear(m)\` to empty the whole map. Setting the value back to 0 is a third option if you want to keep the key.

Choose the option you mean. Deleting a key frees the slot. Setting the value to zero keeps the key in \`len(m)\` and in iteration.

Order matters when you rebuild a count. Setting the key to 1 and then incrementing gives 2. That is rarely what you mean. Increment alone is correct because a missing value already starts at 0.`,
    exercise: `Count how many times \`go\` appears in a list. Print the count.

1. Create \`counts := make(map[string]int)\`.
2. Loop over \`[]string{"go", "rust", "go"}\`. Increment the count for each word.
3. Print the count for \`go\` in the format shown.

\`\`\`
Expected output:
go=2
\`\`\`

If you get \`go=1\`, you reset the count on each pass. Add to it instead.`,
    hints: [
      "Use `counts[w]++`. A missing key reads as 0, so you do not need to check first.",
      "Inside the loop, write `counts[w]++` for each word.",
      "Print with `fmt.Printf(\"go=%d\\n\", counts[\"go\"])`.",
    ],
    keyTakeaway:
      "A missing key returns the zero value of the value type, so `counts[k]++` counts from zero with no existence check.",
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

\`delete\` removes one entry from a map. It never fails.

\`\`\`go
m := map[string]int{"keep": 1, "temp": 2}
delete(m, "temp")

fmt.Println(len(m)) // 1
\`\`\`

\`delete\` takes the map and the key. It returns nothing. There is nothing to report.

## What happens if the key is missing

Deleting a key that is not in the map does nothing. The map does not change. The program continues:

\`\`\`go
delete(m, "never-existed") // fine
\`\`\`

This is deliberate. Most code wants "make sure this key is gone". It does not need "tell me whether it was there". If you need the second fact, use the two-value read before you delete.

The same rule applies to a nil map. \`delete\` on a nil map is safe. It does nothing.

| Operation | On a nil map |
| :--- | :--- |
| \`delete(m, k)\` | safe, does nothing |
| \`len(m)\` | 0 |
| \`m[k]\` read | zero value |
| \`m[k] = v\` | panic |

> **Gotcha:** \`delete\` is a built-in statement, not a function. You cannot pass it around. You cannot use its result. \`x := delete(m, k)\` does not compile. There is no \`delete\` value to test.

## What delete does to memory

Removing a key marks the slot as empty. The map keeps the bucket memory. The map keeps its capacity. If you add keys later, the map may reuse those slots instead of allocating new memory.

This is good for churn. A cache that adds and removes keys all day stays roughly the same size. It is bad if you keep one key out of a million and expect memory to fall. Memory will not fall.

To release all memory, make a new map. Let the old map go:

\`\`\`go
m = make(map[string]int)
\`\`\`

To release most of the memory, build a new map with only the entries you want. Both methods are O(n) work. Do them only when memory matters.

## How to clear a whole map

Go 1.21 added \`clear(m)\`. It removes every entry. The map stays usable. The map keeps its allocated space. Before Go 1.21, people looped over the keys and deleted them.

\`\`\`go
clear(m)
fmt.Println(len(m)) // 0
\`\`\`

Deleting during a \`range\` is allowed in Go. You cannot rely on the iteration order. If you delete an entry before the loop reaches it, the loop will not visit it. If this is unclear, collect the keys first. Delete them after the loop.

## How to delete by value

There is no "delete where value is 3". A map is indexed by key, not by value. To remove entries by value, range over the map. Collect the matching keys. Then delete each key. This takes two passes and one slice to hold the keys.`,
    exercise: `Delete one key from a map. Print the number of remaining entries.

1. Create \`m := map[string]int{"keep": 1, "temp": 2}\`.
2. Delete the \`temp\` key.
3. Print the remaining number of entries with the label shown.

\`\`\`
Expected output:
len: 1
\`\`\`

If you print 2, you deleted the wrong key string.`,
    hints: [
      "Use `delete(m, key)`. It removes one entry and returns nothing.",
      "Write `delete(m, \"temp\")`.",
      "Print with `fmt.Println(\"len:\", len(m))`.",
    ],
    keyTakeaway:
      "`delete(m, k)` removes a key and is safe on missing keys and nil maps, but it frees the slot, not the memory the map already holds.",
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

A map read cannot fail. A missing key returns the zero value. So a stored 0 and a missing key look the same.

\`\`\`go
m := map[string]int{"retries": 0}

fmt.Println(m["retries"]) // 0
fmt.Println(m["missing"]) // 0
\`\`\`

Both lines print 0. The facts are different. When the difference matters, read a second value.

## How to read a value and a boolean

A map index can return a second value, a boolean:

\`\`\`go
v, ok := m[key]
\`\`\`

\`v\` is the stored value. If the key is absent, \`v\` is the zero value. \`ok\` is true only if the key was in the map.

\`\`\`go
m := map[string]int{"retries": 0}

v1, ok1 := m["retries"]
v2, ok2 := m["missing"]

fmt.Println(v1, ok1) // 0 true
fmt.Println(v2, ok2) // 0 false
\`\`\`

This pattern is called the comma-ok idiom. It is not only for maps. Type assertions and channel receives use the same form.

> **Why it matters:** JSON APIs, config files, and caches use zero as a real value. Without \`ok\`, you cannot tell "the user set retries to 0" from "the user never set retries". One is a decision. The other is the absence of a decision.

## How to test only for existence

If you only need to know whether the key exists, use the blank identifier for the value:

\`\`\`go
if _, ok := m[key]; ok {
    fmt.Println("present")
}
\`\`\`

An \`if\` statement can have a short declaration before the condition. The declaration and the condition are separated by a semicolon. This keeps \`ok\` inside the branch.

## How to apply a default

Use the comma-ok read to apply a default. Do not overwrite a real zero:

\`\`\`go
timeout, ok := config["timeout"]
if !ok {
    timeout = 30
}
\`\`\`

If you wrote \`if timeout == 0 { timeout = 30 }\` instead, a deliberate timeout of 0 would be replaced. For some settings, 0 means "no limit". That is a real value.

## How to show three states

Sometimes you need three states: present with a value, present with null, and absent. A map of pointers can show all three:

\`\`\`go
var m = map[string]*int{"a": nil}

v, ok := m["a"] // v is nil, ok is true
\`\`\`

Here \`ok\` is true because the key was set. \`v == nil\` is true because the value was explicitly null. This distinction appears in patch APIs. "Do not change this field" and "clear this field" are different requests.

> **Gotcha:** do not use \`v != 0\` to test whether a key exists. It is wrong for zero values. Use \`ok\` instead.`,
    exercise: `Read two keys with the comma-ok form. Print the value and the boolean for each key.

1. Create \`m := map[string]int{"retries": 0}\`.
2. Read \`retries\` with the two-value form.
3. Read \`missing\` with the two-value form.
4. Print both results in the format shown.

\`\`\`
Expected output:
retries=(0,true) missing=(0,false)
\`\`\`

If \`missing\` prints true, you checked the value. Check the \`ok\` boolean instead.`,
    hints: [
      "Use `v, ok := m[key]`. It gives you the value and a boolean that says whether the key existed.",
      "Make two separate reads. Read `retries` once and `missing` once.",
      "Print with `fmt.Printf(\"retries=(%d,%v) missing=(%d,%v)\\n\", v1, ok1, v2, ok2)`.",
    ],
    keyTakeaway:
      "Use `v, ok := m[k]` when zero is a real value, because `ok` is the only reliable way to tell a stored zero from a missing key.",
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

Map iteration order is random. Loop over a map twice and you may get two different orders. This is not a bug. You cannot turn it off.

\`\`\`go
m := map[string]int{"b": 2, "a": 1}

for k, v := range m {
    fmt.Println(k, v)
}
\`\`\`

Run that code a few times. Sometimes \`a\` comes first. Sometimes \`b\` comes first.

## Why map order is random

A hash table stores keys by hash value. It does not store them in insertion order. The order you see depends on the bucket layout. It also depends on a random starting point that Go picks for each \`range\`.

Random order is a feature. In languages where maps iterate in insertion order by chance, code comes to depend on that order. A rehash or a version change then breaks the code. Go makes the order unstable from the start. Code cannot depend on it.

> **Gotcha:** \`fmt.Println(m)\` sorts the keys when it prints a map. The formatting package does this for readability. This does not prove that \`range\` is ordered. Printing and ranging are different operations.

## How to get a stable order

Tests, API responses, CLI output, and logs need a fixed order. Use three steps: collect the keys, sort the keys, then loop over the sorted keys.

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

The \`make\` call gives the key slice enough capacity. So the slice does not reallocate. The final \`Println\` ends the line. The loop prints a trailing space after each pair.

Since Go 1.21, you can use \`slices.Sort(keys)\` instead of the import and the sort call. \`slices.Sort\` works on any ordered type.

## How to sort other key types

\`sort.Strings\` handles strings only. For numbers, use \`sort.Ints\`. For other types, use \`sort.Slice\` with a comparison function:

\`\`\`go
sort.Slice(keys, func(i, j int) bool {
    return keys[i] < keys[j]
})
\`\`\`

This form works for structs, timestamps, and custom priority. It is slower than the typed helpers. It is more flexible.

## What stable order costs

Collecting keys is a second pass over the map. Sorting is O(n log n). For a hundred entries, this cost is small. For a million entries, it is real work.

If order matters often, ask whether a map is the right structure. A slice of structs keeps order at no extra cost. It also iterates in a cache-friendly way. Use a map when lookup by key is the main operation. Do not use a map when you need a sorted walk every time.

## How delete works during a range

Go allows \`delete\` inside a \`range\` over the same map. You can safely delete entries you have already visited. Entries you have not reached yet will not be visited.

This rule is easy to get wrong. The safer habit is to collect keys first. Delete after the loop. You get the same result. You do not depend on iteration details.`,
    exercise: `Print a map in stable order. Collect the keys. Sort the keys. Print each pair.

1. Create \`m := map[string]int{"b": 2, "a": 1}\`.
2. Collect the keys into a slice with enough capacity for every key.
3. Sort the keys.
4. Print each pair as \`key:value\` followed by a space.
5. End the line with a newline.

\`\`\`
Expected output:
a:1 b:2
\`\`\`

There is a trailing space after \`b:2\`. The loop prints a space after each pair. Print the newline separately.`,
    hints: [
      "Range over the map once to collect the keys. The order of that loop is random.",
      "Call `sort.Strings(keys)` to put the keys in ascending order.",
      "Print each pair with `fmt.Printf(\"%s:%d \", k, m[k])`. Call `fmt.Println()` once after the loop.",
    ],
    keyTakeaway:
      "Map iteration order is intentionally random, so collect the keys and sort them when the output must be stable.",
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

A nested map groups data by two keys. Examples are permissions by role and action, metrics by service and endpoint, and stock by warehouse and SKU.

\`\`\`go
var roles map[string]map[string]bool
\`\`\`

This type is a map from string to a map from string to bool. You can look up \`roles["admin"]["write"]\`.

The lookup looks simple. The first write panics.

## Why the inner map starts nil

Reading \`roles["admin"]\` on an empty map returns the zero value of the value type. Here the value type is \`map[string]bool\`. So the zero value is nil.

Then you index that nil map and assign a value:

\`\`\`go
roles["admin"]["write"] = true
// panic: assignment to entry in nil map
\`\`\`

Go reads the inner map. It finds nil. It tries to write to the nil map. The outer map never stored an inner map for \`admin\`.

## How to create the inner map

Add a guard before the first write:

\`\`\`go
roles := make(map[string]map[string]bool)

if roles["admin"] == nil {
    roles["admin"] = make(map[string]bool)
}

roles["admin"]["write"] = true
\`\`\`

The pattern has three steps. Check the inner map. Create it if it is missing. Then write to it.

> **Why it matters:** the panic message names a nil map. It does not name a missing key. The outer map is not broken. The inner map was never created.

## How to use a helper function

If you write this guard in more than one place, put it in a helper function:

\`\`\`go
func setRole(m map[string]map[string]bool, role, action string) {
    if m[role] == nil {
        m[role] = make(map[string]bool)
    }
    m[role][action] = true
}
\`\`\`

The call site is then one line. The helper also states the rule for the map: every role key has a non-nil inner map.

If you need a count instead of a flag, change the value type to \`int\` and increment it. \`counts[svc][code]++\` needs the same guard for \`counts[svc]\`. It does not need a guard for \`[code]\`, because integers read as zero.

## When to use one map with a joined key

A nested map costs one map allocation per outer key. Each access also costs an extra lookup. For small data, one map with a joined key is simpler:

\`\`\`go
key := role + ":" + action
perms[key] = true
\`\`\`

A joined key is faster. It is easier to iterate. But you lose the ability to list one role without filtering. That ability is the point of nesting.

Use a struct key when the parts are not strings:

\`\`\`go
type pair struct {
    role   string
    action string
}

m := make(map[pair]bool)
m[pair{"admin", "write"}] = true
\`\`\`

Comparable structs make good keys. You avoid string formatting entirely.`,
    exercise: `Write to a nested map without a panic. Create the inner map first.

1. Create \`roles := make(map[string]map[string]bool)\`.
2. Check whether the \`admin\` inner map exists. Create it if it does not.
3. Set \`roles["admin"]["write"] = true\`.
4. Print the stored value.

\`\`\`
Expected output:
true
\`\`\`

If the program panics, you skipped the inner map check.`,
    hints: [
      "The outer map starts empty. So `roles[\"admin\"]` is nil until you assign an inner map to it.",
      "Guard the write with `if roles[\"admin\"] == nil`. Create the inner map inside that block.",
      "Write `roles[\"admin\"] = make(map[string]bool)`. Then write `roles[\"admin\"][\"write\"] = true` and print it.",
    ],
    keyTakeaway:
      "In a nested map, create each inner map before you write to it: check for nil, make the inner map, then assign.",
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

Every type in Go has a zero value. For a map, the zero value is nil. You can read a nil map. A write to a nil map panics.

\`\`\`go
var m map[string]int

fmt.Println(len(m))      // 0
fmt.Println(m["missing"]) // 0
delete(m, "missing")     // no-op

m["ok"] = 1 // panic: assignment to entry in nil map
\`\`\`

Three operations are safe. One operation panics. This table shows which is which:

| Operation | Nil map |
| :--- | :--- |
| \`len(m)\` | 0 |
| \`m[k]\` | returns the zero value |
| \`v, ok := m[k]\` | ok is false |
| \`for k := range m\` | runs zero times |
| \`delete(m, k)\` | does nothing |
| \`m[k] = v\` | panics |

## Why reading a nil map works

A nil map is a valid empty map. Nothing is stored in it. Every lookup misses. Every lookup returns the zero value. That is a consistent answer, so Go allows it.

Writing is different. A nil map has no bucket array. A write has no place to store the value. Go panics instead of dropping the write without a warning.

> **Gotcha:** \`make(map[K]V)\` and \`var m map[K]V\` look the same when printed. Both look empty. Both have length 0. They behave differently on the first write. The declaration is the only clue.

## How to create the map before you write

Make the map before the first write:

\`\`\`go
var m map[string]int
m = make(map[string]int)

m["ok"] = 1
fmt.Println(m["ok"]) // 1
\`\`\`

You can also declare the map with \`make\` at the top. Then the map is never nil. Prefer this when you know you will write to the map.

Reading a nil map has real uses. A function can accept a nil map. It can treat nil as "no overrides":

\`\`\`go
func lookup(overrides map[string]string, key string) string {
    if v, ok := overrides[key]; ok {
        return v
    }
    return defaults[key]
}
\`\`\`

The caller can pass nil for "no overrides". The function still works. You need no nil check. You need no empty map allocation.

## Common mistake: a nil map field in a struct

A struct field of map type starts as nil unless you set it. This is where the bug usually appears:

\`\`\`go
type Cache struct {
    items map[string]int
}

c := Cache{}
c.items["x"] = 1 // panic
\`\`\`

A constructor function fixes this. A constructor is a function that builds the struct and returns it ready to use:

\`\`\`go
func NewCache() *Cache {
    return &Cache{items: make(map[string]int)}
}
\`\`\`

Make the constructor the only way to build the type. Then the field is always ready.

## How JSON decoding handles a nil map

Decoding JSON into a nil map field works. \`encoding/json\` allocates a map when it sees the first key. So a nil map is not always a problem. The rule is about your own writes. It is not about code that knows how to create a map.`,
    exercise: `Read a nil map. Create the map. Write one key. Print each step.

1. Declare \`var m map[string]int\`.
2. Read \`m["missing"]\`. Print it with the label \`nil read:\`.
3. Create the map with \`make\`.
4. Write \`m["ok"] = 1\`. Print it with the label \`after make:\`.

\`\`\`
Expected output:
nil read: 0
after make: 1
\`\`\`

The first print must happen before the \`make\` call.`,
    hints: [
      "Use `var m map[string]int` first. A nil map returns the zero value for reads, so `m[\"missing\"]` is 0.",
      "Call `make(map[string]int)` to create the map you can write to.",
      "Print `fmt.Println(\"nil read:\", m[\"missing\"])` first. Then make the map, write `m[\"ok\"] = 1`, and print `fmt.Println(\"after make:\", m[\"ok\"])`.",
    ],
    keyTakeaway:
      "A nil map is safe to read, range over, measure with `len`, and delete from, but any write panics, so create it with `make` before the first assignment.",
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

Use a slice or a map to collect data. The choice depends on what you do most. Do you walk the data in order? Do you jump straight to one item by key? The wrong choice causes slow code or awkward loops later.

| Use a slice | Use a map |
| :--- | :--- |
| order matters and is part of the output | lookup by key is the main job |
| you iterate all of it | you fetch single entries |
| small collections, under about 20 items | large collections with frequent hits |
| stacks, queues, logs, results | caches, counters, config, sets |

## When to use a slice for small collections

A linear scan over 10 items is fast. A linear scan checks each item one by one. A hash lookup has fixed costs. A slice is faster in practice until the count grows large.

The bigger reason is clarity. A slice keeps order. It prints in a predictable order. A map has no order. Every output path needs a sort.

If your code does \`for _, item := range items { if item.ID == id { ... } }\` over a short list, that is fine. If the list has thousands of entries and the function runs per request, use a map keyed by ID. The map pays for itself.

## How to make a set

Go has no set type. A set is a collection with no duplicate values. Use a map with \`struct{}\` values to make a set. \`struct{}\` is an empty struct type:

\`\`\`go
seen := make(map[string]struct{})

for _, s := range input {
    seen[s] = struct{}{}
}

fmt.Println(len(seen))
\`\`\`

\`struct{}\` takes zero bytes. So the values cost no memory. Test membership with \`_, ok := seen[s]\`. Delete an entry with the same \`delete\` call.

A \`map[string]bool\` also works. It reads a little easier. It costs one byte per entry. Use whichever your team finds clearer. The cost difference is negligible.

> **Gotcha:** a set does not preserve insertion order. Maps never preserve order. If output order is part of the contract, keep a slice of the unique items next to the set.

## Common mistake: concurrent writes

Neither slices nor maps are safe for concurrent writes without coordination. Concurrent means at the same time, in two goroutines. A goroutine is a lightweight thread managed by Go.

Two goroutines writing the same map without coordination cause a runtime panic. Go detects the concurrent write. It stops the program. The result is a panic, not a wrong answer.

Slices have the same problem. The failure is quieter. Two appends can read the same length. One write is then lost. Or both goroutines race on the shared backing array.

Fix this with a lock. A lock allows only one goroutine to write at a time:

\`\`\`go
var mu sync.Mutex
mu.Lock()
m[key] = value
mu.Unlock()
\`\`\`

For data with many reads, \`sync.RWMutex\` lets readers run together. For counters, \`sync.Map\` exists, but it has a narrow use case. A plain map with a mutex is usually faster and always clearer.

## How to choose and record the choice

Write a comment near the type. State why the collection is a slice or a map. Do this when the reason is not obvious. Six months later, the next person sees the type. They do not see your reasoning unless you write it down.

Rule of thumb: order and small size point to a slice. Key lookup and membership point to a map. When you need both, keep a slice for order and a map for lookup. Update them together.`,
    exercise: `Build a set from a list. Print the number of unique entries.

1. Create \`seen := make(map[string]struct{})\`.
2. Insert each item from \`[]string{"go", "go", "rust"}\`.
3. Print the number of unique entries with the label shown.

\`\`\`
Expected output:
unique: 2
\`\`\`

If you get 3, you counted the writes. Count the distinct keys instead.`,
    hints: [
      "Use `struct{}` as the value type. It costs zero bytes, so it is the standard set element.",
      "Insert each item with `seen[s] = struct{}{}` inside the range loop.",
      "Print the count with `fmt.Println(\"unique:\", len(seen))`.",
    ],
    keyTakeaway:
      "Use a slice when order and iteration matter, a map when lookup by key matters, and `map[K]struct{}` when you need a set with zero-byte values.",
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
