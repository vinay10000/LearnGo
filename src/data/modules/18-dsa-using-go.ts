import type { Lesson } from "@/types/curriculum";

export const MODULE_18_LESSONS: Lesson[] = [
  {
    id: "18-01",
    moduleId: "18-dsa-using-go",
    title: "Time and Space Complexity",
    slug: "time-and-space-complexity",
    explanationMarkdown: `# Time and Space Complexity

**Time complexity** is how the number of operations grows when the input size grows. **Space complexity** is how the extra memory use grows when the input size grows.

With 50 rows, code can look fine in a test. With 500,000 rows in production, CPU can reach 100% and requests can time out. You measure time complexity and space complexity before you deploy. They show this problem early.

\`N\` is the input size.

\`\`\`go
// O(N) time, O(1) space: work grows with N
sum := 0
for i := 1; i <= n; i++ {
	sum += i
}

// O(1) time, O(1) space: constant work for any N
sum = n * (n + 1) / 2
\`\`\`

## What time and space complexity count

A benchmark on your laptop depends on CPU speed, background load, and Go's garbage collector. Complexity does not use machine details. It counts how operations grow as the input size \`N\` grows.

If an algorithm takes 100 steps for 10 items and 10,000 steps for 100 items, work grows much faster than input size. Doubling the input can quadruple the work. The growth rate matters more than saving 5 nanoseconds in a loop body.

| Measure | What it tracks | Typical Go trigger |
| :--- | :--- | :--- |
| Time complexity | Operations as \`N\` grows | Nested \`for\` loops, repeated scans |
| Space complexity | Extra memory past the input | \`make([]int, n)\`, growing maps, deep recursion |

## What space complexity is

Extra allocations hurt Go services too. Every slice or map you allocate inside a handler that runs many times puts pressure on the garbage collector.

Auxiliary space is the extra memory your algorithm allocates. It does not count the input itself. If you change a slice in place, auxiliary space is O(1). If you copy it to a new slice, auxiliary space is O(N). In place means you change the input slice itself. You do not make a new slice.

> **Why it matters:** An O(N) algorithm can be fast. If it allocates a large temporary map on every request, the garbage collector can still cause latency spikes. A latency spike is a sudden slow response.

## When to use more space to save time

Sometimes you should use O(N) memory to save time. If you replace a nested O(N^2) loop with a \`map[int]int\` lookup, space is O(N). You save minutes of CPU time.

Other times, a direct math formula or an in-place swap gives you O(1) time and O(1) space. A direct math formula is also called a closed-form formula. Before you allocate more memory, ask: can I drop a loop? Can I reuse the input slice?`,
    exercise: `Write code to compute the sum of invoice sequence numbers from \`1\` to \`n\`. Do not use a loop. A loop wastes CPU cycles for huge values of \`n\` when a direct formula exists.

1. Write \`sumToN(n int) int\` using Gauss's formula \`n * (n + 1) / 2\`.
2. Call \`sumToN(100)\` inside \`main\`.
3. Print the result with \`fmt.Println\`.

\`\`\`
Expected output:
5050
\`\`\``,
    hints: [
      "Use Gauss's formula. Do not use a loop.",
      "Gauss's formula for the sum of the first N integers is `n * (n + 1) / 2`.",
      "Return `n * (n + 1) / 2` from `sumToN` and call `fmt.Println(sumToN(100))`.",
    ],
    keyTakeaway:
      "Count how operations and extra memory grow with N, and use an O(1) formula instead of a loop when a formula exists.",
    starterCode: `package main

import "fmt"

func sumToN(n int) int { return n * (n + 1) / 2 }

func main() {
	fmt.Println(sumToN(100))
}
`,
    solutionCode: `package main

import "fmt"

func sumToN(n int) int { return n * (n + 1) / 2 }

func main() {
	fmt.Println(sumToN(100))
}
`,
    tests: [{ id: "t1", description: "Prints 5050", type: "stdout_exact", expected: "5050" }],
  },
  {
    id: "18-02",
    moduleId: "18-dsa-using-go",
    title: "Big O Notation",
    slug: "big-o-notation",
    explanationMarkdown: `# Big O Notation

**Big O notation** describes the upper bound of how an algorithm grows as input size \`N\` becomes large. Upper bound means the worst-case growth. You use Big O notation to say if a query can handle large traffic, such as Black Friday traffic.

| Big O | Name | Example in Go | Ops at N = 100,000 |
| :--- | :--- | :--- | :--- |
| O(1) | Constant | \`m[key]\` map lookup | ~1 |
| O(log N) | Logarithmic | \`slices.BinarySearch\` | ~17 |
| O(N) | Linear | Single \`for\` loop scan | 100,000 |
| O(N log N) | Linearithmic | \`slices.Sort\` | ~1,700,000 |
| O(N^2) | Quadratic | Nested \`for\` loops | 10,000,000,000 |

## How to simplify Big O

Big O keeps the dominant term as \`N\` grows huge. Dominant term means the part that grows fastest. A loop that does 3 operations per item is O(N). It is not O(3N). A function that runs an O(N) pass and then an O(N^2) pass is O(N^2). At large \`N\`, \`N^2\` is much larger than \`N\`.

\`\`\`go
// O(N) + O(N^2) simplifies to O(N^2)
for _, x := range items {
	_ = x
}
for i := range items {
	for j := range items {
		_ = i + j
	}
}
\`\`\`

## What O(log N) means

O(log N) means you cut the search space in half at each step. Large inputs shrink fast. Going from 1,000 items to 1,000,000 items adds only about 10 extra steps.

> **Rule of thumb:** If your Go service handles more than 10,000 items per request, an O(N^2) loop will likely use too much time. Use O(N log N) sorting or O(N) hashing instead. Hashing means using a map to look up a value by key.

## Common mistake: loops in helper calls

Not every loop looks like \`for\`. If you call \`strings.Contains\` or \`slices.Contains\` inside a loop over \`N\` items, your code can become O(N^2). Check the complexity of standard library helpers you call inside loops.`,
    exercise: `Count how many times you must halve \`1024\` to get to \`1\`. This is the number of steps for a binary-search index with \`1024\` products.

1. Start with \`n := 1024\` and \`steps := 0\`.
2. Loop while \`n > 1\`, dividing \`n\` by \`2\` and incrementing \`steps\`.
3. Print \`steps:\` followed by the step count.

\`\`\`
Expected output:
steps: 10
\`\`\``,
    hints: [
      "Use a loop. Cut `n` in half each time until `n` is 1.",
      "Use a `for n > 1` loop with `n /= 2` and `steps++`.",
      "Print the result with `fmt.Println(\"steps:\", steps)`.",
    ],
    keyTakeaway:
      "Big O shows the dominant growth rate: O(log N) works with millions of items, but O(N^2) struggles at about N = 10,000.",
    starterCode: `package main

import "fmt"

func main() {
	n, steps := 1024, 0
	for n > 1 {
		n /= 2
		steps++
	}
	fmt.Println("steps:", steps)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	n, steps := 1024, 0
	for n > 1 {
		n /= 2
		steps++
	}
	fmt.Println("steps:", steps)
}
`,
    tests: [{ id: "t1", description: "Prints steps: 10", type: "stdout_exact", expected: "steps: 10" }],
  },
  {
    id: "18-03",
    moduleId: "18-dsa-using-go",
    title: "Arrays",
    slug: "dsa-arrays",
    explanationMarkdown: `# Arrays

An array stores values side by side in one block of memory. This is contiguous memory. You can read any index at once. The CPU can also preload nearby values into cache. Cache is fast memory near the CPU.

In Go, a fixed array and a slice both use a contiguous backing array. A backing array is the array that holds the slice values.

\`\`\`go
s := []int{10, 20, 30, 40}
// O(1) random access by index
third := s[2] // 30

// O(1) in-place swap using Go's parallel assignment
s[0], s[3] = s[3], s[0]
\`\`\`

## Why contiguous memory is fast

Values sit side by side in memory. To find \`s[i]\`, the computer does one addition. You do not follow a pointer from node to node. A modern CPU also loads a full cache line at once. A cache line is a block of nearby memory. So scanning a slice in order is much faster than following linked nodes.

| Operation | Slice cost | Notes |
| :--- | :--- | :--- |
| Read or write \`s[i]\` | O(1) | Direct address math |
| Append at end | O(1) amortized | Doubles capacity when full |
| Insert or delete at front | O(N) | Must shift later elements |
| Reverse in place | O(N) time, O(1) space | Swap from both ends |

## How to reverse a slice in place

Common mistake: create a second slice and copy values backward. That wastes O(N) memory. Instead, keep one index \`l\` at the start and one index \`r\` at the end. Swap \`s[l]\` and \`s[r]\`. Move both indexes toward the middle.

> **Gotcha:** If you reverse or change a slice in place, you also change the backing array for any other slice variable that uses the same backing array. Use \`slices.Clone\` to copy first if callers still need the original order.

## When to use slices with care

If you insert or remove in the middle or at the front of a slice, you must shift every value after it. If you do that inside a loop, your code becomes O(N^2). Change values at the end when you can. Use in-place swaps when you can.`,
    exercise: `Reverse the event IDs \`[]int{1, 2, 3, 4}\` in place. Do not allocate extra memory.

1. Initialize \`s := []int{1, 2, 3, 4}\`.
2. Use two indices \`l = 0\` and \`r = len(s) - 1\` to swap elements while \`l < r\`.
3. Print the reversed slice with \`fmt.Println(s)\`.

\`\`\`
Expected output:
[4 3 2 1]
\`\`\``,
    hints: [
      "Swap values from both ends. Move inward until the two indexes meet.",
      "In Go, swap two slice values in one line: `s[l], s[r] = s[r], s[l]`.",
      "Use `for l, r := 0, len(s)-1; l < r; l, r = l+1, r-1` and print `s`.",
    ],
    keyTakeaway:
      "A contiguous slice gives O(1) access by index, and in-place swaps reorder values with O(1) extra space.",
    starterCode: `package main

import "fmt"

func main() {
	s := []int{1, 2, 3, 4}
	for l, r := 0, len(s)-1; l < r; l, r = l+1, r-1 {
		s[l], s[r] = s[r], s[l]
	}
	fmt.Println(s)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s := []int{1, 2, 3, 4}
	for l, r := 0, len(s)-1; l < r; l, r = l+1, r-1 {
		s[l], s[r] = s[r], s[l]
	}
	fmt.Println(s)
}
`,
    tests: [{ id: "t1", description: "Prints [4 3 2 1]", type: "stdout_exact", expected: "[4 3 2 1]" }],
  },
  {
    id: "18-04",
    moduleId: "18-dsa-using-go",
    title: "Strings",
    slug: "dsa-strings",
    explanationMarkdown: `# Strings

String problems include anagram checks, palindrome tests, and character counting. You often use them in parsers and validators. A parser reads text and checks its form. A validator checks if data is correct.

If you use a \`map[byte]int\` for every character, you pay for heap allocations and hashing each time. Heap allocation means Go puts data in heap memory and the garbage collector must clean it later. Hashing means computing a map key position from the value.

\`\`\`go
var freq [26]int
freq['c'-'a']++ // index 2 becomes 1
\`\`\`

## When to use a fixed array for ASCII

ASCII is the set of English letters, digits, and symbols with one byte each. If input has only lowercase letters \`'a'\` through \`'z'\`, use a fixed \`[26]int\` array. It lives on the stack. Stack memory is short-term memory that Go cleans up when a function ends. \`freq[ch - 'a']\` does one subtraction and one memory read. Heap allocation is zero.

| Approach | Space | Heap allocs | Comparable with \`==\` |
| :--- | :--- | :--- | :--- |
| \`[26]int\` array | 26 ints on stack | 0 | Yes |
| \`[256]int\` array | 256 ints on stack | 0 | Yes |
| \`map[rune]int\` | Dynamic buckets | 1+ | No |

## How to check two strings in one pass

An anagram is a word made from the same letters as another word, in a different order. To check for anagrams, first check \`len(a) != len(b)\`. If lengths match, loop once. Increment \`freq[a[i]-'a']\` and decrement \`freq[b[i]-'a']\`.

At the end, each count is zero if both strings have the same letter count. Go arrays are value types. So you can check \`freq == [26]int{}\` directly. You do not need another loop.

> **Gotcha:** Byte indexing \`s[i]\` assumes single-byte ASCII characters. If input has multi-byte Unicode text, such as emojis or accented letters, loop over \`rune\` values and use a \`map[rune]int\` instead. A rune is one Unicode character, saved as a number.

## Strings do not change in place in Go

Go strings are immutable. Immutable means you cannot change \`s[i]\` in place. If an algorithm builds or changes a string character by character, convert it to \`[]byte\` or \`[]rune\`. Do the work there. Convert back once at the end.`,
    exercise: `Write code to check if the lowercase ASCII words \`"listen"\` and \`"silent"\` are anagrams.

1. Write \`isAnagram(a, b string) bool\` that returns \`false\` immediately if \`len(a) != len(b)\`.
2. Use \`var freq [26]int\`, incrementing \`freq[a[i]-'a']\` and decrementing \`freq[b[i]-'a']\` in one loop.
3. Return \`freq == [26]int{}\` and print \`isAnagram("listen", "silent")\`.

\`\`\`
Expected output:
true
\`\`\``,
    hints: [
      "Use a `[26]int` array. Two strings are anagrams if all letter counts are the same.",
      "Map lowercase letters `'a'..'z'` to indexes `0..25` with `ch - 'a'`.",
      "Run `freq[a[i]-'a']++` and `freq[b[i]-'a']--` in one loop. Return `freq == [26]int{}`.",
    ],
    keyTakeaway:
      "For lowercase ASCII problems, a stack `[26]int` array is faster than a map and you can compare it with `==`.",
    starterCode: `package main

import "fmt"

func isAnagram(a, b string) bool {
	if len(a) != len(b) {
		return false
	}
	var freq [26]int
	for i := 0; i < len(a); i++ {
		freq[a[i]-'a']++
		freq[b[i]-'a']--
	}
	return freq == [26]int{}
}

func main() {
	fmt.Println(isAnagram("listen", "silent"))
}
`,
    solutionCode: `package main

import "fmt"

func isAnagram(a, b string) bool {
	if len(a) != len(b) {
		return false
	}
	var freq [26]int
	for i := 0; i < len(a); i++ {
		freq[a[i]-'a']++
		freq[b[i]-'a']--
	}
	return freq == [26]int{}
}

func main() {
	fmt.Println(isAnagram("listen", "silent"))
}
`,
    tests: [{ id: "t1", description: "Prints true", type: "stdout_exact", expected: "true" }],
  },
  {
    id: "18-05",
    moduleId: "18-dsa-using-go",
    title: "Hash Maps",
    slug: "dsa-hash-maps",
    explanationMarkdown: `# Hash Maps

A hash map stores key-value pairs. A key is the value you search by. Go's map type is \`map[K]V\`. \`K\` is the key type and \`V\` is the value type.

Use a map to find two values in a slice that add up to a target total. Checking every pair with nested loops takes O(N^2) time. It fails on large batches. A map uses O(N) memory. In return, lookup takes O(1) time on average.

\`\`\`go
seen := make(map[int]int, len(nums))
for i, n := range nums {
	if j, ok := seen[target-n]; ok {
		return j, i
	}
	seen[n] = i
}
\`\`\`

## How to use a map for two values that add up

For each element \`n\`, you know the partner you need: \`target - n\`. Store each visited value and its index in \`seen\`. Then you scan the slice only once.

Always use the two-value lookup \`j, ok := seen[key]\`. If you omit \`ok\`, a missing key returns \`0\`. You cannot tell that apart from index \`0\` in your slice.

| Operation | Average time | Worst-case note |
| :--- | :--- | :--- |
| \`m[k] = v\` | O(1) | Occasional bucket resize |
| \`v, ok := m[k]\` | O(1) | Safe when key is missing |
| \`delete(m, k)\` | O(1) | No-op if key is absent |

> **Gotcha:** Give the map a starting size with \`make(map[int]int, len(nums))\` when you know the approximate item count. Without a size hint, Go grows the map many times. It also rehashes buckets as the map expands. Rehash means it computes new positions for keys in larger buckets.

## Common mistake: insert before you check

In Two-Sum, check \`seen[target-n]\` before you insert \`seen[n] = i\`. If you insert first and \`target\` is \`8\` while \`n\` is \`4\`, the element matches itself. That is wrong. Check first. Insert second. Then an index never pairs with itself.`,
    exercise: `Find the indexes of two amounts in \`[]int{2, 7, 11, 15}\` that sum to \`9\`.

1. Create \`seen := make(map[int]int, len(nums))\` inside \`twoSum\`.
2. Loop over \`nums\`: if \`target - n\` is already in \`seen\`, return \`j, i\`.
3. Otherwise store \`seen[n] = i\`, and print \`twoSum([]int{2, 7, 11, 15}, 9)\`.

\`\`\`
Expected output:
0 1
\`\`\``,
    hints: [
      "Use a map. Store each number and its index. The complement is `target - n`.",
      "Use `if j, ok := seen[target-n]; ok { return j, i }` to look up the complement in O(1) time.",
      "Insert `seen[n] = i` after the check. Print `twoSum([]int{2, 7, 11, 15}, 9)`.",
    ],
    keyTakeaway:
      "A `map[K]V` changes an O(N^2) pair search to one O(N) pass if you check for the complement before you insert.",
    starterCode: `package main

import "fmt"

func twoSum(nums []int, target int) (int, int) {
	seen := make(map[int]int, len(nums))
	for i, n := range nums {
		if j, ok := seen[target-n]; ok {
			return j, i
		}
		seen[n] = i
	}
	return -1, -1
}

func main() {
	fmt.Println(twoSum([]int{2, 7, 11, 15}, 9))
}
`,
    solutionCode: `package main

import "fmt"

func twoSum(nums []int, target int) (int, int) {
	seen := make(map[int]int, len(nums))
	for i, n := range nums {
		if j, ok := seen[target-n]; ok {
			return j, i
		}
		seen[n] = i
	}
	return -1, -1
}

func main() {
	fmt.Println(twoSum([]int{2, 7, 11, 15}, 9))
}
`,
    tests: [{ id: "t1", description: "Prints 0 1", type: "stdout_exact", expected: "0 1" }],
  },
  {
    id: "18-06",
    moduleId: "18-dsa-using-go",
    title: "Hash Sets",
    slug: "dsa-hash-sets",
    explanationMarkdown: `# Hash Sets

A set is a collection that stores each value once. Go does not have a dedicated \`set\` type in the standard library. You build a set with a \`map\`.

Use a set to remove duplicate user IDs. Use a set to track visited nodes. Membership check takes O(1) time. Membership check means: is this value in the set?

\`\`\`go
set := make(map[int]struct{}, len(nums))
set[42] = struct{}{}
if _, ok := set[42]; ok {
	// 42 is in the set
}
\`\`\`

## When to use struct{} instead of bool

You can write \`map[int]bool\`. It works. But each \`bool\` value takes 1 byte of storage in the map bucket. An empty struct \`struct{}{}\` takes **0 bytes**.

| Set type | Value size | Membership check | Readability |
| :--- | :--- | :--- | :--- |
| \`map[T]struct{}\` | 0 bytes | \`_, ok := s[x]\` | Idiomatic Go |
| \`map[T]bool\` | 1 byte | \`s[x]\` | Slightly shorter |

If a set holds millions of keys, 0-byte values use less memory. The map stays smaller.

> **Rule of thumb:** Use \`map[T]struct{}\` for large sets and for library code where memory matters. Use \`map[T]bool\` only in small scripts if you want \`if visited[x]\` to read in a natural way.

## How to check membership with ok

With \`map[T]struct{}\`, you cannot write \`if set[n]\`. The value is an empty struct, not a boolean. Always check \`if _, ok := set[n]; ok\`. This check also shows readers that you use the map only as a set.

## Common mistake: write to a nil map

\`var set map[int]struct{}\` creates a nil map. Nil means no map exists yet. Reading from a nil map is safe. It returns \`ok = false\`. Writing \`set[n] = struct{}{}\` panics at runtime. Panic means the program crashes with an error. Always initialize with \`make\` before you insert.`,
    exercise: `Check if \`[]int{1, 2, 3, 2}\` has a duplicate record ID. Use a hash set with 0-byte values.

1. Write \`hasDup(nums []int) bool\` using \`set := make(map[int]struct{}, len(nums))\`.
2. Return \`true\` as soon as \`_, ok := set[n]; ok\` is true; otherwise insert \`set[n] = struct{}{}\`.
3. Print the result using \`fmt.Printf("dup=%v\\n", hasDup([]int{1, 2, 3, 2}))\`.

\`\`\`
Expected output:
dup=true
\`\`\``,
    hints: [
      "Use a `map[int]struct{}` set. Return `true` the first time a number repeats.",
      "Create `set := make(map[int]struct{}, len(nums))`. Check `if _, ok := set[n]; ok`.",
      "Insert `set[n] = struct{}{}` for new items. Print with `fmt.Printf(\"dup=%v\\n\", hasDup([]int{1, 2, 3, 2}))`.",
    ],
    keyTakeaway:
      "Use `map[T]struct{}` for an O(1) hash set in Go, because `struct{}{}` adds zero bytes for each entry.",
    starterCode: `package main

import "fmt"

func hasDup(nums []int) bool {
	set := make(map[int]struct{}, len(nums))
	for _, n := range nums {
		if _, ok := set[n]; ok {
			return true
		}
		set[n] = struct{}{}
	}
	return false
}

func main() {
	fmt.Printf("dup=%v\\n", hasDup([]int{1, 2, 3, 2}))
}
`,
    solutionCode: `package main

import "fmt"

func hasDup(nums []int) bool {
	set := make(map[int]struct{}, len(nums))
	for _, n := range nums {
		if _, ok := set[n]; ok {
			return true
		}
		set[n] = struct{}{}
	}
	return false
}

func main() {
	fmt.Printf("dup=%v\\n", hasDup([]int{1, 2, 3, 2}))
}
`,
    tests: [{ id: "t1", description: "Prints dup=true", type: "stdout_exact", expected: "dup=true" }],
  },
  {
    id: "18-07",
    moduleId: "18-dsa-using-go",
    title: "Linked Lists",
    slug: "linked-lists",
    explanationMarkdown: `# Linked Lists

A **singly linked list** stores each value in a node. A node is one item in the list. Each node points to the next node. Nodes use heap memory.

Use a linked list when you insert or remove in the middle often and you must do it in O(1) time without shifting values. A slice must shift values in that case.

\`\`\`go
type Node struct {
	Val  int
	Next *Node
}
\`\`\`

## How to reverse a linked list

To reverse a linked list in place, flip each \`Next\` pointer to point backward. A pointer is a variable that holds the address of a node. You need three pointers: \`prev\`, \`curr\`, and \`next\`.

| Step | Action | Why |
| :--- | :--- | :--- |
| 1 | \`next := curr.Next\` | Save the rest of the list before breaking the link |
| 2 | \`curr.Next = prev\` | Flip the current node's pointer backward |
| 3 | \`prev = curr; curr = next\` | Advance both pointers one node forward |

When \`curr\` becomes \`nil\`, \`prev\` points to the new head of the reversed list.

> **Gotcha:** Save \`curr.Next\` in \`next\` before you write \`curr.Next = prev\`. If you overwrite \`curr.Next\` first, you lose the rest of the list.

## What a dummy head is

When you build or filter a linked list, an empty list or a new head node creates extra \`if head == nil\` checks. To avoid them, create \`dummy := &Node{}\`. Append each kept node to \`tail.Next\` in the same way. Return \`dummy.Next\` at the end. \`dummy\` is a fake first node that makes the code simpler.

## When to use linked lists in Go

In production Go code, use slices first. Use a linked list only if you need O(1) splicing with an existing node pointer. Splicing means you cut and join the list at a node you already have. Linked lists follow pointers across heap allocations. This hurts CPU cache locality. Locality means nearby values stay in fast cache memory.`,
    exercise: `Reverse the singly linked list \`1 -> 2 -> 3\` in place.

1. Define \`Node\` with \`Val int\` and \`Next *Node\`.
2. Implement \`reverseList(head *Node) *Node\` using \`prev\`, \`curr\`, and \`next\`.
3. Build \`1 -> 2 -> 3\`, reverse it, and print each value separated by spaces.

\`\`\`
Expected output:
3 2 1 
\`\`\``,
    hints: [
      "Use three pointers: `prev`, `curr`, and `next`. Flip each node's `Next` pointer backward.",
      "Start with `var prev *Node`. Loop with `for curr := head; curr != nil;`.",
      "In the loop, write `next := curr.Next`, `curr.Next = prev`, `prev = curr`, `curr = next`. Return `prev`.",
    ],
    keyTakeaway:
      "Save `curr.Next` in `next` before you write `curr.Next = prev`; this reverses a singly linked list in O(N) time and O(1) space.",
    starterCode: `package main

import "fmt"

type Node struct {
	Val  int
	Next *Node
}

func reverseList(head *Node) *Node {
	var prev *Node
	for curr := head; curr != nil; {
		next := curr.Next
		curr.Next = prev
		prev = curr
		curr = next
	}
	return prev
}

func main() {
	h := &Node{1, &Node{2, &Node{3, nil}}}
	for p := reverseList(h); p != nil; p = p.Next {
		fmt.Print(p.Val, " ")
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import "fmt"

type Node struct {
	Val  int
	Next *Node
}

func reverseList(head *Node) *Node {
	var prev *Node
	for curr := head; curr != nil; {
		next := curr.Next
		curr.Next = prev
		prev = curr
		curr = next
	}
	return prev
}

func main() {
	h := &Node{1, &Node{2, &Node{3, nil}}}
	for p := reverseList(h); p != nil; p = p.Next {
		fmt.Print(p.Val, " ")
	}
	fmt.Println()
}
`,
    tests: [{ id: "t1", description: "Prints 3 2 1", type: "stdout_contains", expected: "3 2 1" }],
  },
  {
    id: "18-08",
    moduleId: "18-dsa-using-go",
    title: "Stacks",
    slug: "stacks",
    explanationMarkdown: `# Stacks

A **stack** is a collection where the last item you add is the first item you take out. This is Last-In, First-Out, or LIFO.

You use a stack to parse nested parentheses. You use a stack to evaluate expressions. You use a stack to undo edits. Push means add an item. Pop means remove the top item. Peek means look at the top item without removing it.

\`\`\`go
var st []int
st = append(st, 10, 20, 30) // push
top := st[len(st)-1]        // peek: 30
st = st[:len(st)-1]         // pop
\`\`\`

## How to use a slice as a stack

In Go, you do not need a wrapper struct or a linked list for a stack. Use a slice. \`append\` pushes onto the end. This takes O(1) amortized time. Amortized means the average cost is O(1), even if one push sometimes costs more. \`st[:len(st)-1]\` pops from the end in O(1) time. It shifts no elements.

| Stack operation | Go slice expression | Complexity |
| :--- | :--- | :--- |
| Push \`x\` | \`st = append(st, x)\` | O(1) amortized |
| Peek top | \`st[len(st)-1]\` | O(1) |
| Pop top | \`st = st[:len(st)-1]\` | O(1) |
| Is empty | \`len(st) == 0\` | O(1) |

## Common mistake: pop from an empty stack

If \`st\` is empty, \`st[len(st)-1]\` panics with an index-out-of-range error. Before you peek or pop, always check \`if len(st) == 0\`.

> **Gotcha:** If your stack holds pointers, or structs that hold pointers, \`st = st[:len(st)-1]\` leaves the popped value in the backing array. Set \`st[len(st)-1] = nil\` (or the zero value) before you shrink the slice. Then the garbage collector can reclaim that memory.

## When to use a stack instead of recursion

Every recursive function uses the call stack. Call stack means the memory Go uses for active function calls. If your input tree or graph is very deep, recursion can overflow the stack or slow your code. Use an explicit \`[]Node\` slice stack instead. Then you control the memory yourself.`,
    exercise: `Push operands onto a stack. Pop the top value.

1. Start with \`var st []int\` and push \`10\`, \`20\`, and \`30\`.
2. Pop the top element into \`popped\` and shrink the slice.
3. Print \`pop=<popped> top=<newTop>\` using \`fmt.Printf\`.

\`\`\`
Expected output:
pop=30 top=20
\`\`\``,
    hints: [
      "Use a slice as a LIFO stack. Push and pop at the end.",
      "Push with `append(st, 10, 20, 30)`. Read the top with `st[len(st)-1]`.",
      "Write `popped := st[len(st)-1]; st = st[:len(st)-1]`. Print `st[len(st)-1]` as `top`.",
    ],
    keyTakeaway:
      "Use a Go slice with `append` and `st[:len(st)-1]` as a fast LIFO stack with no extra wrapper.",
    starterCode: `package main

import "fmt"

func main() {
	var st []int
	st = append(st, 10, 20, 30)
	popped := st[len(st)-1]
	st = st[:len(st)-1]
	fmt.Printf("pop=%d top=%d\\n", popped, st[len(st)-1])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var st []int
	st = append(st, 10, 20, 30)
	popped := st[len(st)-1]
	st = st[:len(st)-1]
	fmt.Printf("pop=%d top=%d\\n", popped, st[len(st)-1])
}
`,
    tests: [{ id: "t1", description: "Prints pop=30 top=20", type: "stdout_exact", expected: "pop=30 top=20" }],
  },
  {
    id: "18-09",
    moduleId: "18-dsa-using-go",
    title: "Queues",
    slug: "queues",
    explanationMarkdown: `# Queues

A **queue** is a collection where the first item you add is the first item you take out. This is FIFO. FIFO means First In, First Out.

## How to use a queue

Push with \`append(q, x)\`. Push means add an item at the back. Enqueue also means add at the back.

Take from the front with \`x := q[0]; q = q[1:]\`. Take from the front is also called dequeue. Dequeue means remove the front item.

## When to use a ring buffer

For a queue that runs for a long time, do not keep reslicing one slice. The backing array grows forever. Use a ring buffer or \`container/list\` instead. A ring buffer is a fixed-size array that reuses old space. \`container/list\` is a Go standard library list.

A slice queue is simple for a bounded queue. Bounded means the size has a limit. BFS is breadth-first search. It visits nodes level by level. Use a ring buffer for a queue with no size limit that lives for a long time.`,
    exercise: `Enqueue \`"a", "b"\`. Dequeue the first item. Print the result.

1. Start with \`q := []string{"a", "b"}\`.
2. Write \`front := q[0]\` and \`q = q[1:]\`.
3. Print \`front=a rem=1\` with \`fmt.Printf("front=%s rem=%d\\n", front, len(q))\`.`,
    hints: [
      "Use a slice. Enqueue with `append`.",
      "Dequeue with `front := q[0]; q = q[1:]`.",
      "Print with `fmt.Printf(\"front=%s rem=%d\\n\", front, len(q))`.",
    ],
    keyTakeaway: "A slice queue is simple for a bounded BFS queue; use a ring buffer for a queue with no size limit that runs for a long time.",
    starterCode: `package main

import "fmt"

func main() {
	q := []string{"a", "b"}
	front := q[0]
	q = q[1:]
	fmt.Printf("front=%s rem=%d\\n", front, len(q))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	q := []string{"a", "b"}
	front := q[0]
	q = q[1:]
	fmt.Printf("front=%s rem=%d\\n", front, len(q))
}
`,
    tests: [{ id: "t1", description: "Prints front=a rem=1", type: "stdout_exact", expected: "front=a rem=1" }],
  },
  {
    id: "18-10",
    moduleId: "18-dsa-using-go",
    title: "Deques",
    slug: "deques",
    explanationMarkdown: `# Deques

A **deque** is a double-ended queue. Double-ended means you can add or remove at both ends. You support O(1) push and pop at the front and at the back. Push means add an item. Pop means remove an item.

## How to use a deque in Go

Use \`container/list\` from Go's standard library. \`container/list\` is a doubly-linked list. Doubly-linked means each node points to the node before it and the node after it. It gives you O(1) push and pop at both ends.

## When to use a deque

Use a deque for monotonic sliding-window maximum problems. Monotonic means the values stay in one order, smallest to largest or largest to smallest. A sliding window is a part of an array that moves along the array. The maximum is the largest value in the window.`,
    exercise: `Use \`container/list\` as a deque. Add items at the front and back. Print the front and back values.

1. Import \`"container/list"\` and \`"fmt"\`.
2. Create \`d := list.New()\`.
3. Call \`d.PushFront(1)\` and \`d.PushBack(2)\`.
4. Print \`d.Front().Value\` and \`d.Back().Value\`.`,
    hints: [
      "Import `\"container/list\"`. Create the deque with `d := list.New()`.",
      "Add with `d.PushFront(1)` and `d.PushBack(2)`.",
      "Print with `fmt.Println(d.Front().Value, d.Back().Value)`.",
    ],
    keyTakeaway: "`container/list` gives you a deque with O(1) push and pop at both ends in the Go standard library.",
    starterCode: `package main

import (
	"container/list"
	"fmt"
)

func main() {
	d := list.New()
	d.PushFront(1)
	d.PushBack(2)
	fmt.Println(d.Front().Value, d.Back().Value)
}
`,
    solutionCode: `package main

import (
	"container/list"
	"fmt"
)

func main() {
	d := list.New()
	d.PushFront(1)
	d.PushBack(2)
	fmt.Println(d.Front().Value, d.Back().Value)
}
`,
    tests: [{ id: "t1", description: "Prints 1 2", type: "stdout_exact", expected: "1 2" }],
  },
  {
    id: "18-11",
    moduleId: "18-dsa-using-go",
    title: "Recursion",
    slug: "recursion",
    explanationMarkdown: `# Recursion

**Recursion** is when a function calls itself. The function solves a problem by solving smaller forms of the same problem. A smaller form is a subproblem.

## How recursion works

Recursion breaks a problem into smaller subproblems. Each subproblem has the same form as the first problem. You continue until you reach a base case. A base case is the smallest problem. You answer it directly, with no more calls.

## When to use memoization

Use memoization when subproblems overlap. Memoization means you save each result. Then you reuse the saved result. Fibonacci problems overlap. In Fibonacci, \`fib(n-1)\` and \`fib(n-2)\` solve the same smaller problems again and again.`,
    exercise: `Compute \`fib(7)\` with recursion. The result is \`13\`.

1. Write the base case first: \`if n <= 1 { return n }\`.
2. Return \`fib(n-1) + fib(n-2)\` for all other values.
3. Print \`fib(7)\` with \`fmt.Println\`.`,
    hints: [
      "Use recursion. A function calls itself with a smaller value.",
      "Write the base case first: `if n <= 1 { return n }`.",
      "Return `fib(n-1) + fib(n-2)`. Print `fib(7)` with `fmt.Println(fib(7))`.",
    ],
    keyTakeaway: "Use memoization with recursion when subproblems overlap, as in Fibonacci; memoization saves each result and reuses it.",
    starterCode: `package main

import "fmt"

func fib(n int) int {
	if n <= 1 {
		return n
	}
	return fib(n-1) + fib(n-2)
}

func main() {
	fmt.Println(fib(7))
}
`,
    solutionCode: `package main

import "fmt"

func fib(n int) int {
	if n <= 1 {
		return n
	}
	return fib(n-1) + fib(n-2)
}

func main() {
	fmt.Println(fib(7))
}
`,
    tests: [{ id: "t1", description: "Prints 13", type: "stdout_exact", expected: "13" }],
  },
  {
    id: "18-12",
    moduleId: "18-dsa-using-go",
    title: "Backtracking",
    slug: "backtracking",
    explanationMarkdown: `# Backtracking

**Backtracking** is a way to explore choices with recursion. A decision tree shows all choices. Each level of the tree is one choice.

## How to use backtracking

Use three steps: choose, explore, unchoose.

1. Choose: add one item to the current list.
2. Explore: call the function again with the next index.
3. Unchoose: remove the item from the current list. Remove is also called pop.

## When to use backtracking

Use backtracking to solve subsets, permutations, and constraint puzzles. A subset is a list made from some items of the input. A permutation is one order of all items. A constraint puzzle is a problem with rules that each answer must follow.`,
    exercise: `Generate all subsets of \`[]int{1, 2}\` with backtracking. Print the subset count, \`4\`.

1. Write a recursive function \`bt(i int)\`.
2. At each step, choose \`nums[i]\`, explore with \`i+1\`, then unchoose it.
3. Count one subset when \`i == len(nums)\`. Print the count with \`fmt.Println("subsets:", count)\`.`,
    hints: [
      "Use backtracking: choose an item, explore the next index, then unchoose the item.",
      "Append `nums[i]`. Recurse with `i+1`. Then pop with `curr = curr[:len(curr)-1]`.",
      "When `i == len(nums)`, add 1 to the count. Print with `fmt.Println(\"subsets:\", count)`.",
    ],
    keyTakeaway: "Backtracking uses choose, explore, then unchoose to solve subsets, permutations, and constraint puzzles.",
    starterCode: `package main

import "fmt"

func main() {
	nums := []int{1, 2}
	count := 0
	var bt func(i int)
	bt = func(i int) {
		if i == len(nums) {
			count++
			return
		}
		bt(i + 1)
		bt(i + 1)
	}
	bt(0)
	fmt.Println("subsets:", count)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	nums := []int{1, 2}
	count := 0
	var bt func(i int)
	bt = func(i int) {
		if i == len(nums) {
			count++
			return
		}
		bt(i + 1)
		bt(i + 1)
	}
	bt(0)
	fmt.Println("subsets:", count)
}
`,
    tests: [{ id: "t1", description: "Prints subsets: 4", type: "stdout_exact", expected: "subsets: 4" }],
  },
  {
    id: "18-13",
    moduleId: "18-dsa-using-go",
    title: "Binary search",
    slug: "binary-search",
    explanationMarkdown: `# Binary search

**Binary search** finds a target value in a sorted slice. Time is **O(log N)**. Sorted means the values are in order, smallest to largest.

## How to use binary search

Write \`mid := l + (r-l)/2\` to find the middle index. \`l\` is the left index. \`r\` is the right index. \`mid\` is the middle index. This form avoids overflow. Overflow means the number grows too large for its type.

Or use \`slices.BinarySearch\` from the standard library. It does binary search for you.`,
    exercise: `Find the index of \`30\` in \`[]int{10, 20, 30, 40}\` with binary search.

1. Write \`bsearch(a []int, target int) int\`.
2. Start with \`l, r := 0, len(a)-1\`. Set \`mid := l + (r-l)/2\` in the loop.
3. Print the index of \`30\` with \`fmt.Println\`.`,
    hints: [
      "Use `l, r := 0, len(a)-1`. The slice must be sorted.",
      "Set `mid := l + (r-l)/2`. If `a[mid] == target`, return `mid`.",
      "If `a[mid] < target`, write `l = mid + 1`. Else write `r = mid - 1`. Return `-1` if not found.",
    ],
    keyTakeaway: "Use `slices.BinarySearch` in production code; when you write your own binary search, use `l + (r-l)/2` for the middle index.",
    starterCode: `package main

import "fmt"

func bsearch(a []int, target int) int {
	l, r := 0, len(a)-1
	for l <= r {
		m := l + (r-l)/2
		if a[m] == target {
			return m
		}
		if a[m] < target {
			l = m + 1
		} else {
			r = m - 1
		}
	}
	return -1
}

func main() {
	fmt.Println(bsearch([]int{10, 20, 30, 40}, 30))
}
`,
    solutionCode: `package main

import "fmt"

func bsearch(a []int, target int) int {
	l, r := 0, len(a)-1
	for l <= r {
		m := l + (r-l)/2
		if a[m] == target {
			return m
		}
		if a[m] < target {
			l = m + 1
		} else {
			r = m - 1
		}
	}
	return -1
}

func main() {
	fmt.Println(bsearch([]int{10, 20, 30, 40}, 30))
}
`,
    tests: [{ id: "t1", description: "Prints 2", type: "stdout_exact", expected: "2" }],
  },
  {
    id: "18-14",
    moduleId: "18-dsa-using-go",
    title: "Sorting algorithms",
    slug: "sorting-algorithms",
    explanationMarkdown: `# Sorting algorithms

A sorting algorithm puts values in order. Go's \`slices.Sort\` uses **pdqsort**. Pdqsort means pattern-defeating quicksort. Quicksort is a sorting method that picks a pivot value and sorts values on each side of it. Pivot means the value you compare against.

## What slices.Sort does

\`slices.Sort\` sorts in O(N log N) time. It is a hybrid. Hybrid means it mixes methods. Pdqsort mixes quicksort, heapsort, and insertion sort. Heapsort sorts with a heap. Insertion sort sorts by inserting each value into its place.

## When to use which sort

Use \`slices.Sort\` or \`slices.SortStableFunc\` in production code. Production code means code that users run. \`SortStableFunc\` keeps equal values in their first order. Learn the basic ideas of quicksort, mergesort, and insertion sort. Mergesort sorts by splitting the slice in half, sorting each half, then merging the halves.`,
    exercise: `Write insertion sort for \`[]int{4, 1, 3, 2}\`. Print \`[1 2 3 4]\`.

1. Start at the second item. Save it as \`key\`.
2. Shift each item greater than \`key\` one place to the right.
3. Insert \`key\` in the gap. Print the sorted slice with \`fmt.Println(a)\`.`,
    hints: [
      "Use insertion sort. Save each item as `key`, starting from the second item.",
      "Shift each item greater than `key` one place to the right.",
      "Write `a[j+1] = key` to insert `key`. Print with `fmt.Println(a)`.",
    ],
    keyTakeaway: "Use `slices.Sort` or `slices.SortStableFunc` in production code, and learn quicksort, mergesort, and insertion sort.",
    starterCode: `package main

import "fmt"

func main() {
	a := []int{4, 1, 3, 2}
	for i := 1; i < len(a); i++ {
		key := a[i]
		j := i - 1
		for j >= 0 && a[j] > key {
			a[j+1] = a[j]
			j--
		}
		a[j+1] = key
	}
	fmt.Println(a)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a := []int{4, 1, 3, 2}
	for i := 1; i < len(a); i++ {
		key := a[i]
		j := i - 1
		for j >= 0 && a[j] > key {
			a[j+1] = a[j]
			j--
		}
		a[j+1] = key
	}
	fmt.Println(a)
}
`,
    tests: [{ id: "t1", description: "Prints [1 2 3 4]", type: "stdout_exact", expected: "[1 2 3 4]" }],
  },
  {
    id: "18-15",
    moduleId: "18-dsa-using-go",
    title: "Two pointers",
    slug: "two-pointers",
    explanationMarkdown: `# Two pointers

The **two-pointer** technique uses two indexes in one array. A pointer here is an index variable. One pointer starts at the left end. One pointer starts at the right end.

## How to use two pointers

Write \`l, r := 0, len(a)-1\`. \`l\` is the left index. \`r\` is the right index. Move \`l++\` to go right. Move \`r--\` to go left. \`l++\` adds 1 to \`l\`. \`r--\` subtracts 1 from \`r\`.

Two pointers scan a sorted array in O(N) time and O(1) space. Sorted means the values are in order. O(1) space means you use a fixed amount of extra memory.

## When to use two pointers

Use two pointers on sorted arrays and on palindromes. A palindrome reads the same forward and backward, such as "racecar". Two pointers remove the need for nested loops. A nested loop is a loop inside another loop.`,
    exercise: `Check if two numbers in the sorted slice \`[]int{1, 3, 4, 8}\` sum to \`11\`. Use two pointers.

1. Write \`l, r := 0, len(a)-1\` and \`target := 11\`.
2. While \`l < r\`, add \`a[l] + a[r]\`. If the sum is less than \`target\`, write \`l++\`. If the sum is greater than \`target\`, write \`r--\`.
3. Print \`found:\` and the result with \`fmt.Println("found:", found)\`.`,
    hints: [
      "Start with `l, r := 0, len(a)-1`. The slice is sorted.",
      "Write `s := a[l] + a[r]`. Move `l++` if `s < target`. Move `r--` if `s > target`.",
      "If `s == target`, write `found = true` and `break`. Print `found:` with `fmt.Println(\"found:\", found)`.",
    ],
    keyTakeaway: "Two pointers use O(1) extra space and remove nested loops for sorted arrays and palindromes.",
    starterCode: `package main

import "fmt"

func main() {
	a, target := []int{1, 3, 4, 8}, 11
	l, r := 0, len(a)-1
	found := false
	for l < r {
		s := a[l] + a[r]
		if s == target {
			found = true
			break
		}
		if s < target {
			l++
		} else {
			r--
		}
	}
	fmt.Println("found:", found)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a, target := []int{1, 3, 4, 8}, 11
	l, r := 0, len(a)-1
	found := false
	for l < r {
		s := a[l] + a[r]
		if s == target {
			found = true
			break
		}
		if s < target {
			l++
		} else {
			r--
		}
	}
	fmt.Println("found:", found)
}
`,
    tests: [{ id: "t1", description: "Prints found: true", type: "stdout_exact", expected: "found: true" }],
  },
  {
    id: "18-16",
    moduleId: "18-dsa-using-go",
    title: "Sliding window",
    slug: "sliding-window",
    explanationMarkdown: `# Sliding window

**Sliding window** keeps a window of nearby items in an array. A window is a contiguous subarray \`[l..r]\`. Contiguous means the items sit side by side, with no gaps. \`l\` is the left index. \`r\` is the right index.

## How to use a sliding window

Move the window along the array in O(N) time. Add the element that enters the window. Subtract the element that leaves the window. \`N\` is the number of items.

## When to use a sliding window

Use a sliding window for subarray problems. A subarray is a part of an array. A single pass means you scan the array once. Sliding window changes an O(N*K) problem to an O(N) problem. \`K\` is the window size.`,
    exercise: `Find the maximum sum of any 2 consecutive elements in \`[]int{2, 1, 5, 1, 3}\`. The answer is \`6\`.

1. Write \`a, k := []int{2, 1, 5, 1, 3}, 2\` and \`win, best := 0, 0\`.
2. For each item, add \`a[i]\` to \`win\`. If \`i >= k\`, subtract \`a[i-k]\` from \`win\`.
3. If \`i >= k-1\` and \`win > best\`, write \`best = win\`. Print \`max:\` and \`best\`.`,
    hints: [
      "Use a sliding window with `k := 2`. Track the window sum in `win` and the best sum in `best`.",
      "Add `a[i]` to `win`. Subtract `a[i-k]` once `i >= k`.",
      "Write `if i >= k-1 && win > best { best = win }`. Print with `fmt.Println(\"max:\", best)`.",
    ],
    keyTakeaway: "A sliding window scans the array once in O(N) time instead of O(N*K) time for subarray problems.",
    starterCode: `package main

import "fmt"

func main() {
	a, k := []int{2, 1, 5, 1, 3}, 2
	win, best := 0, 0
	for i, v := range a {
		win += v
		if i >= k {
			win -= a[i-k]
		}
		if i >= k-1 && win > best {
			best = win
		}
	}
	fmt.Println("max:", best)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a, k := []int{2, 1, 5, 1, 3}, 2
	win, best := 0, 0
	for i, v := range a {
		win += v
		if i >= k {
			win -= a[i-k]
		}
		if i >= k-1 && win > best {
			best = win
		}
	}
	fmt.Println("max:", best)
}
`,
    tests: [{ id: "t1", description: "Prints max: 6", type: "stdout_exact", expected: "max: 6" }],
  },
  {
    id: "18-17",
    moduleId: "18-dsa-using-go",
    title: "Prefix sums",
    slug: "prefix-sums",
    explanationMarkdown: `# Prefix sums

A **prefix sum** array stores running totals. Each new item adds to the total so far. \`pre[i+1] = pre[i] + a[i]\` fills the array. \`a[i]\` is one item in the input. \`pre[i]\` is the total of all items before \`a[i]\`.

## How to build prefix sums

Make \`pre\` one item longer than the input. Write \`pre := make([]int, len(a)+1)\`. The extra item at the start is \`0\`. Then loop over the input. For each item, write \`pre[i+1] = pre[i] + v\`. \`v\` is the current item. Building \`pre\` takes O(N) time. \`N\` is the number of items in the input.

## How to get a range sum

A range sum \`sum(l..r)\` is the sum of items from index \`l\` to index \`r\`, including both ends. Get it with \`pre[r+1] - pre[l]\`. You subtract the total before the range. What is left is the sum of the range. This takes **O(1)** time. O(1) means the work does not grow when the range gets longer. You can answer any number of range-sum questions this way, after you build \`pre\` once.`,
    exercise: `Build prefix sums for \`[]int{2, 4, 6, 8}\`. Then get the sum of range \`[1..2]\`. The answer is \`10\`.

1. Write \`a := []int{2, 4, 6, 8}\` and \`pre := make([]int, len(a)+1)\`.
2. Loop with \`for i, v := range a\`. Write \`pre[i+1] = pre[i] + v\` in the loop.
3. Print \`pre[3] - pre[1]\` with \`fmt.Println\`.`,
    hints: [
      "Use a prefix sum array `pre`. Make it one item longer than the input.",
      "Allocate it with `pre := make([]int, len(a)+1)`. Fill it in a loop over `a`.",
      "Write `pre[i+1] = pre[i] + v` in the loop. Print `pre[3]-pre[1]`, which is `10`.",
    ],
    keyTakeaway: "Build prefix sums once in O(N) time. Then each range sum takes O(1) time with `pre[r+1] - pre[l]`.",
    starterCode: `package main

import "fmt"

func main() {
	a := []int{2, 4, 6, 8}
	pre := make([]int, len(a)+1)
	for i, v := range a {
		pre[i+1] = pre[i] + v
	}
	fmt.Println("range[1..2]:", pre[3]-pre[1])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a := []int{2, 4, 6, 8}
	pre := make([]int, len(a)+1)
	for i, v := range a {
		pre[i+1] = pre[i] + v
	}
	fmt.Println("range[1..2]:", pre[3]-pre[1])
}
`,
    tests: [{ id: "t1", description: "Prints range[1..2]: 10", type: "stdout_exact", expected: "range[1..2]: 10" }],
  },
  {
    id: "18-18",
    moduleId: "18-dsa-using-go",
    title: "Hashing",
    slug: "hashing",
    explanationMarkdown: `# Hashing

A **hash** is a number you get from data. The same data always gives the same hash number. Different data usually gives a different hash number.

## How to hash in Go

\`hash/fnv\` gives you fast FNV-1a hashes. FNV-1a is the name of one hash method. These hashes are **non-cryptographic**. Non-cryptographic means they are not made to be safe against attacks. They are fast, and that is enough for many jobs.

Create a hash with \`fnv.New32a()\`. Write your data to it as bytes. Bytes are the raw numbers that make up the data. Then call \`Sum32()\` to get the hash as a 32-bit number.

## When to use a hash

Use \`hash/fnv\` for bucketing. Bucketing means you put each item in a group based on its hash. Use it also for consistent hashing and for bloom filters. A bloom filter is a data structure that tests if an item was seen before. It can say "maybe seen" or "definitely not seen".

Use \`crypto/sha256\` when you need cryptographic integrity. Cryptographic integrity means you need to prove the data did not change, and an attacker cannot easily fake the hash.`,
    exercise: `Hash \`"levelupgo"\` with \`fnv.New32a()\`. Print \`hash!=0:true\`.

1. Import \`"fmt"\` and \`"hash/fnv"\`.
2. Write \`h := fnv.New32a()\`. Write the bytes with \`h.Write([]byte("levelupgo"))\`.
3. Print \`h.Sum32() != 0\` with \`fmt.Printf("hash!=0:%v\\n", ...)\`.`,
    hints: [
      "Use the `hash/fnv` package. Import `\"hash/fnv\"`.",
      "Create the hash with `h := fnv.New32a()`. Write bytes to it with `h.Write([]byte(\"levelupgo\"))`.",
      "Call `h.Sum32()`. Print `h.Sum32() != 0` with `fmt.Printf(\"hash!=0:%v\\n\", h.Sum32() != 0)`.",
    ],
    keyTakeaway: "Use `hash/fnv` for fast hash partitioning. Use `crypto/sha256` for cryptographic integrity.",
    starterCode: `package main

import (
	"fmt"
	"hash/fnv"
)

func main() {
	h := fnv.New32a()
	_, _ = h.Write([]byte("levelupgo"))
	fmt.Printf("hash!=0:%v\\n", h.Sum32() != 0)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"hash/fnv"
)

func main() {
	h := fnv.New32a()
	_, _ = h.Write([]byte("levelupgo"))
	fmt.Printf("hash!=0:%v\\n", h.Sum32() != 0)
}
`,
    tests: [{ id: "t1", description: "Prints hash!=0:true", type: "stdout_exact", expected: "hash!=0:true" }],
  },
  {
    id: "18-19",
    moduleId: "18-dsa-using-go",
    title: "Trees",
    slug: "trees",
    explanationMarkdown: `# Trees

A **binary tree** is a tree where each node has at most two children. A node holds \`Val\`, \`Left\`, and \`Right\`. \`Val\` is the value in the node. \`Left\` points to the left child. \`Right\` points to the right child. A child pointer can be \`nil\`, which means there is no child on that side.

## How to traverse a tree

A **traversal** visits every node. You can visit nodes in preorder, inorder, or postorder. The order changes where you handle the current node:

- Preorder: handle the node first, then go left, then go right.
- Inorder: go left first, then handle the node, then go right.
- Postorder: go left first, then go right, then handle the node.

Each traversal visits every node once. All three take O(N) time. \`N\` is the number of nodes.

## How recursion works on a tree

Most binary tree problems split into the same problem on \`Left\` and on \`Right\`. You solve the left part, solve the right part, then combine the two results. This is divide-and-conquer. Divide-and-conquer means you split a problem into smaller parts, solve each part, then join the answers.`,
    exercise: `Compute the maximum depth of a 3-node binary tree. The depth is \`2\`. Depth is the number of nodes on the longest path from the root to a leaf. The root is the top node. A leaf is a node with no children.

1. Write \`TreeNode\` with \`Val int\` and \`Left, Right *TreeNode\`.
2. Write \`depth(n *TreeNode) int\`. Return \`0\` if \`n == nil\`.
3. For other nodes, return \`1 + max(depth(n.Left), depth(n.Right))\`.
4. Build a root with value \`1\` and two children with values \`2\` and \`3\`. Print \`depth(root)\`.`,
    hints: [
      "Use recursion. A function that calls itself handles the left and right children.",
      "Return `0` if `n == nil`. That is the empty tree case.",
      "Write `return 1 + max(depth(n.Left), depth(n.Right))`.",
    ],
    keyTakeaway: "Split most binary tree problems into the left child and the right child. Solve each part with the same function, then combine the results.",
    starterCode: `package main

import "fmt"

type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

func depth(n *TreeNode) int {
	if n == nil {
		return 0
	}
	return 1 + max(depth(n.Left), depth(n.Right))
}

func main() {
	root := &TreeNode{1, &TreeNode{Val: 2}, &TreeNode{Val: 3}}
	fmt.Println("depth:", depth(root))
}
`,
    solutionCode: `package main

import "fmt"

type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

func depth(n *TreeNode) int {
	if n == nil {
		return 0
	}
	return 1 + max(depth(n.Left), depth(n.Right))
}

func main() {
	root := &TreeNode{1, &TreeNode{Val: 2}, &TreeNode{Val: 3}}
	fmt.Println("depth:", depth(root))
}
`,
    tests: [{ id: "t1", description: "Prints depth: 2", type: "stdout_exact", expected: "depth: 2" }],
  },
  {
    id: "18-20",
    moduleId: "18-dsa-using-go",
    title: "Binary search trees",
    slug: "binary-search-trees",
    explanationMarkdown: `# Binary search trees

A **binary search tree (BST)** is a binary tree with one order rule. All nodes in the left part are \`< node.Val\`. All nodes in the right part are \`> node.Val\`. A descendant is a node below the current node. \`node.Val\` is the value in the current node.

## How to search a BST

Start at the root. The root is the top node. Compare the target with \`n.Val\`. If they are equal, you found the value. If the target is smaller, go to the left child. If the target is larger, go to the right child. Repeat until you find the value or you reach \`nil\`. \`nil\` means you went past the last node, so the value is not in the tree.

Search takes O(H) time. \`H\` is the height of the tree. Height is the number of levels on the longest path from the root to a leaf.

## What inorder traversal gives you

Inorder traversal means: go left, handle the node, then go right. On a valid BST, inorder traversal gives values in ascending sorted order. Ascending means smallest first, then larger, then largest.`,
    exercise: `Search a BST for \`7\`. Print \`found=true\`.

1. Write a \`BST\` type with \`Val int\` and \`Left, Right *BST\`.
2. Write \`contains(n *BST, t int) bool\`. Loop while \`n != nil\`.
3. Return \`true\` if \`t == n.Val\`. If \`t < n.Val\`, set \`n = n.Left\`. Else set \`n = n.Right\`.
4. Build the tree with root \`5\`, left child \`2\`, and right child \`7\`. Print \`contains(root, 7)\`.`,
    hints: [
      "Use the BST order rule. Go left if the target is smaller. Go right if the target is larger.",
      "Loop while `n != nil`. Write `if t < n.Val { n = n.Left } else { n = n.Right }`.",
      "Write `if t == n.Val { return true }` first. Set `n = n.Left` for `target < n.Val`, and `n = n.Right` for `target > n.Val`.",
    ],
    keyTakeaway: "Inorder traversal of a valid BST always gives values in ascending sorted order.",
    starterCode: `package main

import "fmt"

type BST struct {
	Val         int
	Left, Right *BST
}

func contains(n *BST, t int) bool {
	for n != nil {
		if t == n.Val {
			return true
		}
		if t < n.Val {
			n = n.Left
		} else {
			n = n.Right
		}
	}
	return false
}

func main() {
	root := &BST{5, &BST{Val: 2}, &BST{Val: 7}}
	fmt.Printf("found=%v\\n", contains(root, 7))
}
`,
    solutionCode: `package main

import "fmt"

type BST struct {
	Val         int
	Left, Right *BST
}

func contains(n *BST, t int) bool {
	for n != nil {
		if t == n.Val {
			return true
		}
		if t < n.Val {
			n = n.Left
		} else {
			n = n.Right
		}
	}
	return false
}

func main() {
	root := &BST{5, &BST{Val: 2}, &BST{Val: 7}}
	fmt.Printf("found=%v\\n", contains(root, 7))
}
`,
    tests: [{ id: "t1", description: "Prints found=true", type: "stdout_exact", expected: "found=true" }],
  },
  {
    id: "18-21",
    moduleId: "18-dsa-using-go",
    title: "Binary heaps",
    slug: "binary-heaps",
    explanationMarkdown: `# Binary heaps

A **binary heap** stores items so the smallest or the largest item is easy to get first. A **min-heap** puts the smallest item first. A **max-heap** puts the largest item first. **Push** means add an item. **Pop** means remove and return the first item.

## How to use a heap in Go

\`container/heap\` gives you a min-heap or a max-heap over any slice. A slice is Go's list type. Your slice type must implement \`heap.Interface\`. That means you write five methods: \`Len\`, \`Less\`, \`Swap\`, \`Push\`, and \`Pop\`.

- \`Len\` returns the number of items.
- \`Less(i, j)\` returns \`true\` if item \`i\` should come before item \`j\`.
- \`Swap(i, j)\` swaps items \`i\` and \`j\`.
- \`Push(x)\` adds an item.
- \`Pop()\` removes and returns an item.

Push and pop take O(log N) time. \`N\` is the number of items. \`log N\` grows slowly when \`N\` grows.`,
    exercise: `Push \`5, 1, 3\` into an \`IntHeap\`. Pop the minimum. The minimum is \`1\`.

1. Write \`type IntHeap []int\`. Write the five methods of \`heap.Interface\` on it.
2. In \`Less\`, write \`return h[i] < h[j]\` for a min-heap.
3. Write \`h := &IntHeap{5, 1, 3}\`. Call \`heap.Init(h)\`.
4. Print \`heap.Pop(h)\`.`,
    hints: [
      "Use `container/heap`. Implement the 5 methods of `heap.Interface` on `IntHeap`.",
      "Write `Less` with `h[i] < h[j]` so the smallest item comes first.",
      "Write `heap.Init(h)`. Then write `fmt.Println(\"min:\", heap.Pop(h))`.",
    ],
    keyTakeaway: "Implement the 5 methods of `heap.Interface`. Then you get a min-heap or max-heap with O(log N) push and pop in Go.",
    starterCode: `package main

import (
	"container/heap"
	"fmt"
)

type IntHeap []int

func (h IntHeap) Len() int           { return len(h) }
func (h IntHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h IntHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *IntHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *IntHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func main() {
	h := &IntHeap{5, 1, 3}
	heap.Init(h)
	fmt.Println("min:", heap.Pop(h))
}
`,
    solutionCode: `package main

import (
	"container/heap"
	"fmt"
)

type IntHeap []int

func (h IntHeap) Len() int           { return len(h) }
func (h IntHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h IntHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *IntHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *IntHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func main() {
	h := &IntHeap{5, 1, 3}
	heap.Init(h)
	fmt.Println("min:", heap.Pop(h))
}
`,
    tests: [{ id: "t1", description: "Prints min: 1", type: "stdout_exact", expected: "min: 1" }],
  },
  {
    id: "18-22",
    moduleId: "18-dsa-using-go",
    title: "Priority queues",
    slug: "priority-queues",
    explanationMarkdown: `# Priority queues

A **priority queue** removes items in priority order, not in arrival order. Priority is a number you give each item. **Dequeue** means remove an item from the queue. The item with the highest priority, or the lowest cost, is dequeued first.

## How to build a priority queue in Go

A priority queue wraps \`container/heap\`. Each item holds a value and a priority, written as \`{Value, Priority}\`. \`Less\` decides the order. \`Less\` compares the priority numbers. Smaller priority number means the item comes out first in this lesson.

## When to use a priority queue

Use a priority queue for job schedulers. A job is a task to run. Use it also for rate limiters and for Dijkstra's algorithm. A rate limiter controls how many requests run at one time.`,
    exercise: `Build a priority queue with \`jobB\` at priority \`5\` and \`jobA\` at priority \`1\`. Pop one item and print \`jobA\`. \`jobA\` has the lowest priority number. It comes out first.

1. Write \`Item\` with \`Name string\` and \`Prio int\`. Write \`type PQ []Item\`.
2. Write the five methods of \`heap.Interface\` on \`PQ\`. In \`Less\`, compare \`p[i].Prio < p[j].Prio\`.
3. Write \`pq := &PQ{{"jobB", 5}, {"jobA", 1}}\`. Call \`heap.Init(pq)\`.
4. Print \`heap.Pop(pq).(Item).Name\`.`,
    hints: [
      "Use `container/heap` to build the priority queue.",
      "Compare priorities in `Less`. Write `p[i].Prio < p[j].Prio` so the lowest number comes first.",
      "Write `heap.Init(pq)`. Print with `fmt.Println(heap.Pop(pq).(Item).Name)`.",
    ],
    keyTakeaway: "Priority queues built on `container/heap` run job schedulers, rate limiters, and Dijkstra's algorithm. The first item out has the highest priority or the lowest cost.",
    starterCode: `package main

import (
	"container/heap"
	"fmt"
)

type Item struct {
	Name string
	Prio int
}
type PQ []Item

func (p PQ) Len() int           { return len(p) }
func (p PQ) Less(i, j int) bool { return p[i].Prio < p[j].Prio }
func (p PQ) Swap(i, j int)      { p[i], p[j] = p[j], p[i] }
func (p *PQ) Push(x any)        { *p = append(*p, x.(Item)) }
func (p *PQ) Pop() any {
	old := *p
	x := old[len(old)-1]
	*p = old[:len(old)-1]
	return x
}

func main() {
	pq := &PQ{{"jobB", 5}, {"jobA", 1}}
	heap.Init(pq)
	fmt.Println(heap.Pop(pq).(Item).Name)
}
`,
    solutionCode: `package main

import (
	"container/heap"
	"fmt"
)

type Item struct {
	Name string
	Prio int
}
type PQ []Item

func (p PQ) Len() int           { return len(p) }
func (p PQ) Less(i, j int) bool { return p[i].Prio < p[j].Prio }
func (p PQ) Swap(i, j int)      { p[i], p[j] = p[j], p[i] }
func (p *PQ) Push(x any)        { *p = append(*p, x.(Item)) }
func (p *PQ) Pop() any {
	old := *p
	x := old[len(old)-1]
	*p = old[:len(old)-1]
	return x
}

func main() {
	pq := &PQ{{"jobB", 5}, {"jobA", 1}}
	heap.Init(pq)
	fmt.Println(heap.Pop(pq).(Item).Name)
}
`,
    tests: [{ id: "t1", description: "Prints jobA", type: "stdout_exact", expected: "jobA" }],
  },
  {
    id: "18-23",
    moduleId: "18-dsa-using-go",
    title: "Tries",
    slug: "tries",
    explanationMarkdown: `# Tries

A **Trie (prefix tree)** stores strings character by character. A **prefix** is the start of a string. For example, \`"go"\` is a prefix of \`"golang"\`. Each character is one step down the tree.

## How a trie stores strings

Each node holds child nodes for the next character. A node also has an \`end\` marker. The marker shows that a full word ends at that node. To insert a word, follow one node per character. Make a new node if the child does not exist yet.

## When to use a trie

Use a trie for prefix autocomplete. Autocomplete means the program suggests words as the user types. To find suggestions, follow the prefix characters down the tree. Also use a trie for dictionary lookups. A lookup takes **O(L)** time. \`L\` is the length of the word or prefix. The time does not depend on how many words are in the dictionary.`,
    exercise: `Insert \`"golang"\` into a trie. Verify that \`StartsWith("go")\` is \`true\`.

1. Write \`type Trie struct\` with \`ch [26]*Trie\` and \`end bool\`. \`ch\` holds the child for each letter \`a\` to \`z\`.
2. Write \`Insert(w string)\`. For each character, use \`idx := w[i] - 'a'\` to get the child slot. Make the child if it is \`nil\`. Move to the child. At the end, set \`cur.end = true\`.
3. Write \`StartsWith(p string)\`. Follow the prefix characters. Return \`false\` if a child is \`nil\`. Else return \`true\`.
4. Insert \`"golang"\`. Print \`StartsWith("go")\`.`,
    hints: [
      "Each node holds `children [26]*TrieNode` and `end bool`. In the code here, the type is `Trie` with `ch [26]*Trie` and `end bool`.",
      "Use `idx := w[i] - 'a'` for the child slot. Make `cur.ch[idx] = &Trie{}` if it is `nil`, then move with `cur = cur.ch[idx]`.",
      "Set `cur.end = true` after the loop in `Insert`. In `StartsWith`, return `false` if `cur.ch[idx] == nil`.",
    ],
    keyTakeaway: "A trie looks up a prefix in O(word length) time, no matter how many words the dictionary holds. Use it for autocomplete and for IP/URL routing tables.",
    starterCode: `package main

import "fmt"

type Trie struct {
	ch  [26]*Trie
	end bool
}

func (t *Trie) Insert(w string) {
	cur := t
	for i := 0; i < len(w); i++ {
		idx := w[i] - 'a'
		if cur.ch[idx] == nil {
			cur.ch[idx] = &Trie{}
		}
		cur = cur.ch[idx]
	}
	cur.end = true
}

func (t *Trie) StartsWith(p string) bool {
	cur := t
	for i := 0; i < len(p); i++ {
		idx := p[i] - 'a'
		if cur.ch[idx] == nil {
			return false
		}
		cur = cur.ch[idx]
	}
	return true
}

func main() {
	tr := &Trie{}
	tr.Insert("golang")
	fmt.Println(tr.StartsWith("go"))
}
`,
    solutionCode: `package main

import "fmt"

type Trie struct {
	ch  [26]*Trie
	end bool
}

func (t *Trie) Insert(w string) {
	cur := t
	for i := 0; i < len(w); i++ {
		idx := w[i] - 'a'
		if cur.ch[idx] == nil {
			cur.ch[idx] = &Trie{}
		}
		cur = cur.ch[idx]
	}
	cur.end = true
}

func (t *Trie) StartsWith(p string) bool {
	cur := t
	for i := 0; i < len(p); i++ {
		idx := p[i] - 'a'
		if cur.ch[idx] == nil {
			return false
		}
		cur = cur.ch[idx]
	}
	return true
}

func main() {
	tr := &Trie{}
	tr.Insert("golang")
	fmt.Println(tr.StartsWith("go"))
}
`,
    tests: [{ id: "t1", description: "Prints true", type: "stdout_exact", expected: "true" }],
  },
  {
    id: "18-24",
    moduleId: "18-dsa-using-go",
    title: "Graphs",
    slug: "graphs",
    explanationMarkdown: `# Graphs

A **graph** is a set of nodes with edges between them. A node is one item in the graph. An edge is a connection from one node to another. Write \`0 -> 1\` to mean an edge from node \`0\` to node \`1\`. A **neighbor** is a node with an edge from the current node.

## How to store a graph in Go

A **sparse** graph has few edges. Sparse means most possible edges are not there. Store a sparse graph as an **adjacency list**. An adjacency list gives each node a list of its neighbors.

In Go, write an adjacency list as \`map[int][]int\` or as \`[][]int\`. A map goes from a node number to its neighbor list. A slice of slices does the same thing, in node order. \`adj[0]\` is the neighbor list for node \`0\`. Its length, \`len(adj[0])\`, is the neighbor count.

Adjacency lists use O(V + E) space. \`V\` is the number of nodes. \`E\` is the number of edges.`,
    exercise: `Build an adjacency list for \`0 -> [1, 2]\`. Print the neighbor count of node \`0\`. The count is \`2\`.

1. Write \`adj := map[int][]int{0: {1, 2}}\`.
2. Print \`len(adj[0])\` with \`fmt.Println\`.`,
    hints: [
      "Use an adjacency list. Store the neighbors of node `0` in a map.",
      "Write `adj := map[int][]int{0: {1, 2}}`.",
      "Print `len(adj[0])` with `fmt.Println(\"neighbors:\", len(adj[0]))`.",
    ],
    keyTakeaway: "Adjacency lists use O(V + E) space. They are the standard way to store a graph in Go.",
    starterCode: `package main

import "fmt"

func main() {
	adj := map[int][]int{0: {1, 2}}
	fmt.Println("neighbors:", len(adj[0]))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	adj := map[int][]int{0: {1, 2}}
	fmt.Println("neighbors:", len(adj[0]))
}
`,
    tests: [{ id: "t1", description: "Prints neighbors: 2", type: "stdout_exact", expected: "neighbors: 2" }],
  },
  {
    id: "18-25",
    moduleId: "18-dsa-using-go",
    title: "BFS",
    slug: "bfs",
    explanationMarkdown: `# BFS

**Breadth-First Search (BFS)** explores a graph level by level. A level is one step further from the start node. BFS first visits all nodes at distance \`1\`, then all nodes at distance \`2\`, and so on.

## How BFS works

BFS uses a **FIFO queue**. FIFO means first in, first out: the node that enters the queue first leaves first. Enqueue means add a node to the queue. Dequeue means remove the front node from the queue.

BFS also uses a \`visited\` set. Visited means the node is already in the queue or already done. Start by enqueuing the start node. Then take the front node out. Add each unvisited neighbor to the queue. Continue until the queue is empty.

## When to use BFS

Use BFS to find the shortest path in an unweighted graph. Unweighted means every edge has the same cost, usually \`1\`. Because BFS goes level by level, it reaches each node by a shortest path first.

## Common mistake

Mark a node visited when you enqueue it. Do not wait until you dequeue it. If you wait, the same node can enter the queue more than once.`,
    exercise: `Run BFS from node \`0\` on \`0 -> 1 -> 2\`. Print the visited count. The count is \`3\`.

1. Write \`adj := map[int][]int{0: {1}, 1: {2}}\`. Write the queue as \`q := []int{0}\`.
2. Write \`vis := map[int]bool{0: true}\`. Mark node \`0\` visited when you enqueue it.
3. Loop while the queue is not empty. Take \`u := q[0]\` and set \`q = q[1:]\`.
4. For each neighbor \`v\`: if \`!vis[v]\`, set \`vis[v] = true\` and append \`v\` to \`q\`.
5. Print \`len(vis)\`.`,
    hints: [
      "Use a FIFO queue and a `visited` set. Mark node `0` visited at the start.",
      "Write `vis := map[int]bool{0: true}` and `q := []int{0}`. Mark `visited[0] = true` when enqueuing, not when dequeuing.",
      "For each neighbor, write `if !vis[v] { vis[v] = true; q = append(q, v) }`.",
    ],
    keyTakeaway: "In BFS, mark a node visited when you enqueue it. This stops duplicate nodes from entering the queue.",
    starterCode: `package main

import "fmt"

func main() {
	adj := map[int][]int{0: {1}, 1: {2}}
	q := []int{0}
	vis := map[int]bool{0: true}
	for len(q) > 0 {
		u := q[0]
		q = q[1:]
		for _, v := range adj[u] {
			if !vis[v] {
				vis[v] = true
				q = append(q, v)
			}
		}
	}
	fmt.Println("visited:", len(vis))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	adj := map[int][]int{0: {1}, 1: {2}}
	q := []int{0}
	vis := map[int]bool{0: true}
	for len(q) > 0 {
		u := q[0]
		q = q[1:]
		for _, v := range adj[u] {
			if !vis[v] {
				vis[v] = true
				q = append(q, v)
			}
		}
	}
	fmt.Println("visited:", len(vis))
}
`,
    tests: [{ id: "t1", description: "Prints visited: 3", type: "stdout_exact", expected: "visited: 3" }],
  },
  {
    id: "18-26",
    moduleId: "18-dsa-using-go",
    title: "DFS",
    slug: "dfs",
    explanationMarkdown: `# DFS

**Depth-First Search (DFS)** explores as deep as possible along each branch. A branch is one path of edges from the start node. DFS keeps going deeper until it cannot go further. Then it **backtracks**. Backtracking means it returns to an earlier node and tries the next branch.

## How DFS works

DFS uses recursion, or it uses an explicit stack. Recursion means a function calls itself. A stack is a slice where you add and remove items at the end. The code in this lesson uses recursion.

Mark each node visited before you go to its neighbors. If you reach a visited node again, return at once. This stops the search from looping forever.

DFS takes O(V + E) time. \`V\` is the number of nodes. \`E\` is the number of edges.

## When to use DFS

Use DFS for cycle detection. A cycle is a path that comes back to a node already on the path. Use DFS also for connected components and for topological sort. A connected component is a group of nodes that are connected to each other.`,
    exercise: `Run recursive DFS from node \`0\` on \`0 -> [1, 2]\`. Print \`visited=3\`.

1. Write \`adj := map[int][]int{0: {1, 2}}\` and \`vis := map[int]bool{}\`.
2. Write a recursive function \`dfs(u int)\`. First check \`if vis[u] { return }\`.
3. Set \`vis[u] = true\`. Then call \`dfs(v)\` for each neighbor \`v\` in \`adj[u]\`.
4. Call \`dfs(0)\`. Print \`len(vis)\`.`,
    hints: [
      "Use recursion. The function calls itself on each neighbor.",
      "Check `if vis[u] { return }` first. Then set `vis[u] = true` and recurse on `adj[u]`.",
      "Write `for _, v := range adj[u] { dfs(v) }`. Print with `fmt.Printf(\"visited=%d\\n\", len(vis))`.",
    ],
    keyTakeaway: "DFS uses recursion, or an explicit slice stack. It visits each node and edge once, in O(V + E) time.",
    starterCode: `package main

import "fmt"

func main() {
	adj := map[int][]int{0: {1, 2}}
	vis := map[int]bool{}
	var dfs func(int)
	dfs = func(u int) {
		if vis[u] {
			return
		}
		vis[u] = true
		for _, v := range adj[u] {
			dfs(v)
		}
	}
	dfs(0)
	fmt.Printf("visited=%d\\n", len(vis))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	adj := map[int][]int{0: {1, 2}}
	vis := map[int]bool{}
	var dfs func(int)
	dfs = func(u int) {
		if vis[u] {
			return
		}
		vis[u] = true
		for _, v := range adj[u] {
			dfs(v)
		}
	}
	dfs(0)
	fmt.Printf("visited=%d\\n", len(vis))
}
`,
    tests: [{ id: "t1", description: "Prints visited=3", type: "stdout_exact", expected: "visited=3" }],
  },
  {
    id: "18-27",
    moduleId: "18-dsa-using-go",
    title: "Topological sorting",
    slug: "topological-sorting",
    explanationMarkdown: `# Topological sorting

**Topological sorting** puts the nodes of a directed graph in order. In this order, each node comes before the nodes it points to. A **Directed Acyclic Graph (DAG)** is a directed graph with no cycles. Directed means each edge points one way, written \`0 -> 1\`. Acyclic means no path comes back to its start node.

## How Kahn's algorithm works

**Kahn's algorithm** orders a DAG in steps:

1. Compute \`indeg\` for each node. \`indeg\` is the in-degree: the number of edges that point to the node.
2. Put every node with \`indeg == 0\` in a queue. Dequeue means remove the front node from the queue.
3. Add the dequeued node to the output order.
4. For each neighbor, subtract \`1\` from its \`indeg\`. If \`indeg\` becomes \`0\`, put the neighbor in the queue.
5. Repeat until the queue is empty.

## When to use topological sort

Use it in build systems and in package dependency resolution. A build system runs steps in an order where each step runs after the steps it depends on. Package dependency resolution picks an install order for packages the same way.

## How to check for a cycle

If Kahn's algorithm outputs fewer than \`V\` nodes, the graph has a cycle. \`V\` is the number of nodes. A cycle means a dependency loop: node A needs node B, and node B needs node A, directly or through other nodes.`,
    exercise: `Sort \`0 -> 1 -> 2\` with Kahn's algorithm. Print \`[0 1 2]\`.

1. Write \`adj := [][]int{{1}, {2}, {}}\` and \`indeg := []int{0, 1, 1}\`.
2. Write \`q := []int{0}\` for nodes with \`indeg == 0\`.
3. Loop while the queue is not empty. Take the front node \`u\`, put it in \`order\`. For each neighbor \`v\`, write \`indeg[v]--\`.
4. If \`indeg[v] == 0\`, append \`v\` to \`q\`. Print \`order\`.`,
    hints: [
      "Kahn's algorithm uses `indeg` for each node. Compute `indeg` for each node first.",
      "Put nodes with `indeg == 0` in the queue. When you pop a node, decrement the `indeg` of each neighbor.",
      "Write `q := []int{0}`. On pop, write `indeg[v]--` and append `v` to `q` if `indeg[v] == 0`.",
    ],
    keyTakeaway: "If Kahn's algorithm outputs fewer than `V` nodes, the graph contains a dependency cycle.",
    starterCode: `package main

import "fmt"

func main() {
	adj := [][]int{{1}, {2}, {}}
	indeg := []int{0, 1, 1}
	q := []int{0}
	var order []int
	for len(q) > 0 {
		u := q[0]
		q = q[1:]
		order = append(order, u)
		for _, v := range adj[u] {
			indeg[v]--
			if indeg[v] == 0 {
				q = append(q, v)
			}
		}
	}
	fmt.Println(order)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	adj := [][]int{{1}, {2}, {}}
	indeg := []int{0, 1, 1}
	q := []int{0}
	var order []int
	for len(q) > 0 {
		u := q[0]
		q = q[1:]
		order = append(order, u)
		for _, v := range adj[u] {
			indeg[v]--
			if indeg[v] == 0 {
				q = append(q, v)
			}
		}
	}
	fmt.Println(order)
}
`,
    tests: [{ id: "t1", description: "Prints [0 1 2]", type: "stdout_exact", expected: "[0 1 2]" }],
  },
  {
    id: "18-28",
    moduleId: "18-dsa-using-go",
    title: "Dijkstra's algorithm",
    slug: "dijkstras-algorithm",
    explanationMarkdown: `# Dijkstra's algorithm

**Dijkstra's algorithm** finds shortest paths from a source node. The source is the start node. A path is a chain of edges from the source to another node. The shortest path has the smallest total cost.

## How Dijkstra's algorithm works

Each edge has a weight. The weight is the cost of that edge. Write \`0->1 (2)\` to mean an edge from \`0\` to \`1\` with weight \`2\`. Dijkstra's algorithm needs **non-negative** edge weights. Non-negative means each weight is \`0\` or more. No weight is below \`0\`.

The algorithm keeps a distance for each node. \`dist[v]\` is the best distance found so far to node \`v\`. At each step, take the closest unvisited node. Mark it used. Then relax its edges. To relax an edge means: check if going through the current node gives a shorter distance. If \`dist[u]+w < dist[v]\`, set \`dist[v] = dist[u]+w\`. \`w\` is the edge weight.

Dijkstra's algorithm takes O((V + E) log V) time when it uses a **min-heap**. A min-heap gives you the smallest distance first. \`V\` is the number of nodes. \`E\` is the number of edges.

## Common mistake

Never use Dijkstra's algorithm with negative edge weights. A negative weight is a cost below \`0\`. With negative weights, the closest unvisited node is not always final. The answer can be wrong.`,
    exercise: `Compute the shortest distance from \`0\` to \`2\`. The edges are \`0->1 (2)\`, \`1->2 (3)\`, and \`0->2 (10)\`. The shortest distance is \`5\`.

1. Write \`dist := []int{0, inf, inf}\` with \`inf = 1 << 30\`. \`inf\` means a very large number: no path found yet.
2. Write \`used := make([]bool, 3)\` to mark finished nodes.
3. Repeat \`3\` times. Find the closest unused node \`u\`. Set \`used[u] = true\`.
4. For each edge \`e\` from \`u\`, relax it: if \`dist[u]+e.w < dist[e.to]\`, set \`dist[e.to] = dist[u] + e.w\`.
5. Print \`dist[2]\`.`,
    hints: [
      "Keep a `dist` value for each node. At each step, take the closest unused node.",
      "Relax each edge from that node. Check if the new distance is smaller than the stored distance.",
      "Write `if dist[u]+w < dist[v] { dist[v] = dist[u]+w }`. In the code, use `dist[u]+e.w` and `dist[e.to]`.",
    ],
    keyTakeaway: "Dijkstra's algorithm finalizes the closest unvisited node at each step. Never use it with negative edge weights.",
    starterCode: `package main

import "fmt"

func main() {
	const inf = 1 << 30
	dist := []int{0, inf, inf}
	type edge struct{ to, w int }
	adj := [][]edge{{{1, 2}, {2, 10}}, {{2, 3}}, {}}
	used := make([]bool, 3)

	for step := 0; step < 3; step++ {
		u := -1
		for i := 0; i < 3; i++ {
			if !used[i] && (u == -1 || dist[i] < dist[u]) {
				u = i
			}
		}
		used[u] = true
		for _, e := range adj[u] {
			if dist[u]+e.w < dist[e.to] {
				dist[e.to] = dist[u] + e.w
			}
		}
	}
	fmt.Println("dist[2]:", dist[2])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	const inf = 1 << 30
	dist := []int{0, inf, inf}
	type edge struct{ to, w int }
	adj := [][]edge{{{1, 2}, {2, 10}}, {{2, 3}}, {}}
	used := make([]bool, 3)

	for step := 0; step < 3; step++ {
		u := -1
		for i := 0; i < 3; i++ {
			if !used[i] && (u == -1 || dist[i] < dist[u]) {
				u = i
			}
		}
		used[u] = true
		for _, e := range adj[u] {
			if dist[u]+e.w < dist[e.to] {
				dist[e.to] = dist[u] + e.w
			}
		}
	}
	fmt.Println("dist[2]:", dist[2])
}
`,
    tests: [{ id: "t1", description: "Prints dist[2]: 5", type: "stdout_exact", expected: "dist[2]: 5" }],
  },
  {
    id: "18-29",
    moduleId: "18-dsa-using-go",
    title: "Dynamic programming",
    slug: "dynamic-programming",
    explanationMarkdown: `# Dynamic programming

**Dynamic programming (DP)** saves the results of smaller problems. A **subproblem** is a smaller form of the main problem. Overlapping subproblems means the same subproblem comes up again and again.

## How DP saves work

Without saving, recursion solves the same subproblem many times. The number of calls grows very fast. This is exponential time. Exponential means the work grows by multiplying, not by adding.

DP saves each result, then reuses the saved result. This turns exponential recursion into polynomial time. Polynomial time means the work grows like \`N\`, \`N\` squared, and similar forms. It is far slower growth than exponential.

There are two ways to save results:

- **Top-down memoization:** solve the main problem first. When a subproblem comes up, save its result in a table. Next time, reuse the saved result.
- **Bottom-up tabulation:** solve the smallest subproblems first. Fill a table in order, from small to large. Each new answer uses answers already in the table.

## When to use DP

Use DP when subproblems overlap. Bottom-up DP often reduces time to O(N) and space to O(1). O(1) space means the extra memory does not grow with the input.`,
    exercise: `Solve Climbing Stairs for \`n = 5\` with bottom-up DP. The answer is \`8\` ways. Use O(1) space.

Climbing Stairs counts the ways to climb \`n\` stairs. Each step moves up \`1\` or \`2\` stairs.

1. Write \`a, b := 1, 1\`. \`b\` holds the current answer.
2. Loop with \`for i := 2; i <= 5; i++\`. In the loop, write \`a, b = b, a+b\`.
3. Print \`b\`.`,
    hints: [
      "Use bottom-up DP. Keep only the last two values, so space stays O(1).",
      "Initialize `a, b := 1, 1`.",
      "Update `a, b = b, a+b` in a loop from `2` to `5`. Print `b` with `fmt.Println(\"ways:\", b)`.",
    ],
    keyTakeaway: "Bottom-up DP often reduces time to O(N) and space to O(1). Save each result once, then reuse it.",
    starterCode: `package main

import "fmt"

func main() {
	a, b := 1, 1
	for i := 2; i <= 5; i++ {
		a, b = b, a+b
	}
	fmt.Println("ways:", b)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	a, b := 1, 1
	for i := 2; i <= 5; i++ {
		a, b = b, a+b
	}
	fmt.Println("ways:", b)
}
`,
    tests: [{ id: "t1", description: "Prints ways: 8", type: "stdout_exact", expected: "ways: 8" }],
  },
  {
    id: "18-30",
    moduleId: "18-dsa-using-go",
    title: "Greedy algorithms",
    slug: "greedy-algorithms",
    explanationMarkdown: `# Greedy algorithms

A **greedy algorithm** makes the best choice at each step. It does not look ahead. **Locally optimal** means best right here, at this one step. It may or may not be best for the whole problem.

## Example: scheduling meetings

Sort intervals by end time. Then take each meeting that does not overlap with the last meeting you took. An interval is a start time and an end time. Non-overlapping means the meetings do not share any time. This greedy choice gives the maximum number of non-overlapping meetings.

## When a greedy algorithm works

Greedy works when a problem has two properties:

- **Optimal substructure:** the best overall answer contains the best answers for its smaller parts.
- **Greedy-choice property:** the best choice at the first step is part of the best overall answer.

Always verify a greedy algorithm with a counterexample. A counterexample is one case where the greedy choice gives the wrong answer. If you find one, greedy does not work for that problem.`,
    exercise: `Use the fewest coins from \`[25, 10, 5, 1]\` to make \`41\` cents. The answer is \`4\` coins: \`25+10+5+1\`.

1. Write \`amount, count := 41, 0\`.
2. Loop over the coins from largest to smallest: \`[]int{25, 10, 5, 1}\`.
3. For each coin \`c\`, add \`amount / c\` to \`count\`. Then write \`amount %= c\` to keep the amount left.
4. Print \`count\`.`,
    hints: [
      "Use a greedy algorithm. Take as many large coins as you can, then move to smaller coins.",
      "For each coin `c` from largest to smallest, take `amount / c` coins.",
      "Write `count += amount / c` and then `amount %= c`. Print with `fmt.Println(\"coins:\", count)`.",
    ],
    keyTakeaway: "Greedy works when a problem has optimal substructure and the greedy-choice property. Always verify with a counterexample.",
    starterCode: `package main

import "fmt"

func main() {
	amount, count := 41, 0
	for _, c := range []int{25, 10, 5, 1} {
		count += amount / c
		amount %= c
	}
	fmt.Println("coins:", count)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	amount, count := 41, 0
	for _, c := range []int{25, 10, 5, 1} {
		count += amount / c
		amount %= c
	}
	fmt.Println("coins:", count)
}
`,
    tests: [{ id: "t1", description: "Prints coins: 4", type: "stdout_exact", expected: "coins: 4" }],
  },
  {
    id: "18-31",
    moduleId: "18-dsa-using-go",
    title: "Union Find / Disjoint Set Union",
    slug: "union-find-disjoint-set-union",
    explanationMarkdown: `# Union Find / Disjoint Set Union

**Union-Find (DSU)** tracks connected components. A **connected component** is a group of nodes that are connected to each other, directly or through other nodes. **Union** means join two components into one. **Find** means: which component is this node in?

## How Union-Find works

Each node starts in its own component. \`parent[i] = i\` sets that up. The parent of a node is the next node on the path to the component's root. The root is the top node of the component. The root's parent is itself.

\`find(x)\` follows parent links to the root. **Path compression** makes later finds faster. When you find the root, you point each node on the path straight to the root. The code writes this as \`parent[x] = find(parent[x])\`.

**Union by rank** keeps trees shallow. A shallow tree has few levels, so \`find\` is fast. Rank is a number that tracks the size or height of a tree. Union joins the smaller tree under the larger one.

Each operation takes nearly O(1) **amortized** time. Amortized means the average cost over many operations is nearly O(1), even if one operation costs more. The exact cost is \`α(N)\`. \`α(N)\` grows extremely slowly. \`N\` is the number of nodes.

## When to use Union-Find

Use Union-Find for dynamic connectivity. Dynamic means the connections change over time: edges appear, and you must answer "are these two nodes connected now?" Also use it for Kruskal's MST. An MST is a minimum spanning tree: a set of edges that connects all nodes with the smallest total weight and no cycles.`,
    exercise: `In a 4-node DSU, union \`(0, 1)\` and \`(1, 2)\`. Verify that \`find(0) == find(2)\`. Print \`connected=true\`.

1. Write \`p := []int{0, 1, 2, 3}\`. Each node is its own parent at the start.
2. Write \`find(x int) int\`. If \`p[x] != x\`, set \`p[x] = find(p[x])\`. Return \`p[x]\`. This is path compression.
3. Write \`union(a, b int)\`. Set \`p[find(a)] = find(b)\`.
4. Call \`union(0, 1)\` and \`union(1, 2)\`. Print \`find(0) == find(2)\`.`,
    hints: [
      "Use Union-Find. Start with each node in its own component.",
      "Initialize `parent[i] = i` for each node. In the code, write `p := []int{0, 1, 2, 3}`.",
      "Use path compression with `parent[x] = find(parent[x])`. In the code, write `p[x] = find(p[x])`.",
    ],
    keyTakeaway: "Union-Find is the fastest structure for dynamic connectivity and Kruskal's MST, at nearly O(1) amortized time per operation.",
    starterCode: `package main

import "fmt"

func main() {
	p := []int{0, 1, 2, 3}
	var find func(int) int
	find = func(x int) int {
		if p[x] != x {
			p[x] = find(p[x])
		}
		return p[x]
	}
	union := func(a, b int) { p[find(a)] = find(b) }
	union(0, 1)
	union(1, 2)
	fmt.Printf("connected=%v\\n", find(0) == find(2))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	p := []int{0, 1, 2, 3}
	var find func(int) int
	find = func(x int) int {
		if p[x] != x {
			p[x] = find(p[x])
		}
		return p[x]
	}
	union := func(a, b int) { p[find(a)] = find(b) }
	union(0, 1)
	union(1, 2)
	fmt.Printf("connected=%v\\n", find(0) == find(2))
}
`,
    tests: [{ id: "t1", description: "Prints connected=true", type: "stdout_exact", expected: "connected=true" }],
  },
  {
    id: "18-32",
    moduleId: "18-dsa-using-go",
    title: "Bit manipulation",
    slug: "bit-manipulation",
    explanationMarkdown: `# Bit manipulation

**Bit manipulation** means you work with the individual bits of a number. A bit is one \`0\` or \`1\` inside a number. In Go, \`&\` is AND, \`|\` is OR, \`^\` is XOR, and \`~\` is NOT. Each operator works bit by bit on two numbers.

## Common bit tricks

- \`n & (n - 1)\` clears the lowest set bit. The lowest set bit is the rightmost \`1\` in the number. Clearing means setting that bit to \`0\`. You can also use this to test if \`n\` is a power of two. A power of two is \`1, 2, 4, 8, 16, ...\`. If \`n & (n-1) == 0\`, then \`n\` is a power of two.
- \`a ^ a == 0\` is always \`true\`, for any \`a\`. XOR cancels duplicate pairs. Two equal numbers XOR to \`0\`. So if every number appears twice except one, XOR of all numbers gives the single number.

## How to use math/bits

\`math/bits\` ships \`OnesCount\`, \`TrailingZeros\`, and \`LeadingZeros\`. These functions are **hardware-accelerated**. Hardware-accelerated means the CPU (the main chip) does the work with a built-in instruction. \`OnesCount\` counts the \`1\` bits. \`TrailingZeros\` counts the \`0\` bits at the low end. \`LeadingZeros\` counts the \`0\` bits at the high end.`,
    exercise: `Find the single unique number in \`[]int{4, 1, 2, 1, 2}\` using XOR. The answer is \`4\`.

In this list, every number appears twice except \`4\`. Pairs cancel out in XOR. Only \`4\` is left.

1. Write \`res := 0\`.
2. Loop over \`[]int{4, 1, 2, 1, 2}\`. For each \`n\`, write \`res ^= n\`.
3. Print \`res\`.`,
    hints: [
      "Use XOR. Duplicate pairs cancel, so only the single number is left.",
      "Start with `res := 0`. XOR every number into it.",
      "Write `res ^= n` for each `n`. Print with `fmt.Println(\"single:\", res)`.",
    ],
    keyTakeaway: "Use `math/bits` for portable bit operations that run as CPU instructions. Use XOR for O(1)-space pair cancellation.",
    starterCode: `package main

import "fmt"

func main() {
	res := 0
	for _, n := range []int{4, 1, 2, 1, 2} {
		res ^= n
	}
	fmt.Println("single:", res)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	res := 0
	for _, n := range []int{4, 1, 2, 1, 2} {
		res ^= n
	}
	fmt.Println("single:", res)
}
`,
    tests: [{ id: "t1", description: "Prints single: 4", type: "stdout_exact", expected: "single: 4" }],
  },
];
