import type { Lesson } from "@/types/curriculum";

export const MODULE_18_LESSONS: Lesson[] = [
  {
    id: "18-01",
    moduleId: "18-dsa-using-go",
    title: "Time and Space Complexity",
    slug: "time-and-space-complexity",
    explanationMarkdown: `# Time and Space Complexity

Your endpoint works fine in local testing with 50 rows. Then production sends 500,000 rows, CPU pins at 100%, and requests time out. Measuring **time complexity** and **space complexity** lets you spot that wall before you deploy.

\`\`\`go
// O(N) time, O(1) space: work grows with N
sum := 0
for i := 1; i <= n; i++ {
	sum += i
}

// O(1) time, O(1) space: constant work for any N
sum = n * (n + 1) / 2
\`\`\`

## Why operation count beats wall-clock time

Benchmarks on your laptop depend on CPU speed, background load, and Go's garbage collector. Complexity ignores machine details and counts how operations scale as the input size \`N\` grows.

If an algorithm takes 100 steps for 10 items and 10,000 steps for 100 items, doubling the input quadruples the work. That growth rate matters far more than shaving 5 nanoseconds off a loop body.

| Measure | What it tracks | Typical Go trigger |
| :--- | :--- | :--- |
| Time complexity | Operations as \`N\` grows | Nested \`for\` loops, repeated scans |
| Space complexity | Extra memory beyond the input | \`make([]int, n)\`, growing maps, deep recursion |

## Space complexity is the hidden bill

Time gets all the attention, but extra allocations hurt Go services too. Every slice or map you allocate inside a hot handler puts pressure on the garbage collector.

Auxiliary space counts only the extra memory your algorithm allocates, not the input itself. Modifying a slice in place uses O(1) auxiliary space. Copying it into a new slice uses O(N) auxiliary space.

> **Why it matters:** A fast O(N) algorithm that allocates a giant temporary map on every request can still cause latency spikes when the garbage collector runs.

## Trade time for space intentionally

Sometimes spending O(N) memory is the right trade. Replacing a nested O(N^2) loop with a \`map[int]int\` lookup costs O(N) space and saves minutes of CPU time.

Other times, a closed-form math formula or an in-place swap gives you both O(1) time and O(1) space. Always ask whether you can drop a loop or reuse the input slice before allocating more memory.`,
    exercise: `A billing job needs the sum of invoice sequence numbers from \`1\` to \`n\`. Running a loop for huge values of \`n\` wastes CPU cycles when a direct formula exists.

1. Write \`sumToN(n int) int\` using Gauss's formula \`n * (n + 1) / 2\`.
2. Call \`sumToN(100)\` inside \`main\`.
3. Print the result with \`fmt.Println\`.

\`\`\`
Expected output:
5050
\`\`\``,
    hints: [
      "Think about how to compute the sum of 1 to N without a loop.",
      "Gauss's formula for the sum of the first N integers is `n * (n + 1) / 2`.",
      "Return `n * (n + 1) / 2` from `sumToN` and call `fmt.Println(sumToN(100))`.",
    ],
    keyTakeaway:
      "Measure how both operations and extra allocations grow with N, and replace loops with constant-time formulas when one exists.",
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

When someone asks if a query will survive Black Friday traffic, you need a shared language for worst-case growth. **Big O notation** describes the upper bound of how an algorithm scales as input size \`N\` becomes large.

| Big O | Name | Example in Go | Ops at N = 100,000 |
| :--- | :--- | :--- | :--- |
| O(1) | Constant | \`m[key]\` map lookup | ~1 |
| O(log N) | Logarithmic | \`slices.BinarySearch\` | ~17 |
| O(N) | Linear | Single \`for\` loop scan | 100,000 |
| O(N log N) | Linearithmic | \`slices.Sort\` | ~1,700,000 |
| O(N^2) | Quadratic | Nested \`for\` loops | 10,000,000,000 |

## Drop constants and smaller terms

Big O cares about the dominant term as \`N\` grows huge. A loop that does 3 operations per item is still O(N), not O(3N). A function that runs an O(N) pass followed by an O(N^2) pass is O(N^2), because \`N^2\` dwarfs \`N\` at scale.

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

## Why O(log N) feels instant

Halving the search space on each step shrinks massive inputs fast. Going from 1,000 items to 1,000,000 items only adds about 10 extra steps.

> **Rule of thumb:** If your Go service handles more than 10,000 items per request, an O(N^2) loop will likely blow your latency budget. Look for O(N log N) sorting or O(N) hashing instead.

## Watch out for hidden loops

Not every loop looks like \`for\`. Calling \`strings.Contains\` or \`slices.Contains\` inside a loop over \`N\` items can quietly turn your code into O(N^2). Always check the complexity of standard library helpers you call inside loops.`,
    exercise: `You are sizing a binary-search index for a catalog of \`1024\` products and want to see how many halvings it takes to narrow down to a single item.

1. Start with \`n := 1024\` and \`steps := 0\`.
2. Loop while \`n > 1\`, dividing \`n\` by \`2\` and incrementing \`steps\`.
3. Print \`steps:\` followed by the step count.

\`\`\`
Expected output:
steps: 10
\`\`\``,
    hints: [
      "Logarithmic time repeatedly cuts the problem size in half until only 1 element remains.",
      "Use a `for n > 1` loop with `n /= 2` and `steps++`.",
      "Print the result with `fmt.Println(\"steps:\", steps)`.",
    ],
    keyTakeaway:
      "Big O captures the dominant growth rate: O(log N) scales to millions effortlessly, while O(N^2) stalls around N = 10,000.",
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

Storing a list of numbers in a contiguous block of memory gives you instant access to any index and lets the CPU prefetch nearby elements into cache. In Go, both fixed arrays and slices sit on top of contiguous backing arrays.

\`\`\`go
s := []int{10, 20, 30, 40}
// O(1) random access by index
third := s[2] // 30

// O(1) in-place swap using Go's parallel assignment
s[0], s[3] = s[3], s[0]
\`\`\`

## Why contiguous memory is fast

Because elements sit side by side in memory, computing the address of \`s[i]\` is a single addition. You do not follow pointers from node to node. Modern CPUs also load entire cache lines at once, so scanning a slice sequentially is much faster than traversing linked nodes.

| Operation | Slice cost | Notes |
| :--- | :--- | :--- |
| Read or write \`s[i]\` | O(1) | Direct address math |
| Append at end | O(1) amortized | Doubles capacity when full |
| Insert or delete at front | O(N) | Must shift later elements |
| Reverse in place | O(N) time, O(1) space | Swap from both ends |

## Reverse without allocating a copy

A common beginner mistake is creating a second slice and copying elements backward. That wastes O(N) memory. Instead, keep one index \`l\` at the start and one index \`r\` at the end, swap \`s[l]\` and \`s[r]\`, and move them toward the middle.

> **Gotcha:** Reversing or mutating a slice in place changes the underlying array for any other slice variable sharing that backing array. Copy first with \`slices.Clone\` if callers still need the original order.

## When slices slow down

Inserting or removing from the middle or front of a slice requires shifting every trailing element. If you do that inside a loop, your code degrades to O(N^2). Keep mutations at the end or use in-place swaps whenever possible.`,
    exercise: `A log processor needs to flip a small batch of event IDs \`[]int{1, 2, 3, 4}\` into reverse order without allocating extra memory.

1. Initialize \`s := []int{1, 2, 3, 4}\`.
2. Use two indices \`l = 0\` and \`r = len(s) - 1\` to swap elements while \`l < r\`.
3. Print the reversed slice with \`fmt.Println(s)\`.

\`\`\`
Expected output:
[4 3 2 1]
\`\`\``,
    hints: [
      "Swap elements from both ends moving inward until the two indices meet.",
      "In Go you can swap two slice elements in one line: `s[l], s[r] = s[r], s[l]`.",
      "Use `for l, r := 0, len(s)-1; l < r; l, r = l+1, r-1` and print `s`.",
    ],
    keyTakeaway:
      "Contiguous slices give O(1) random access, and in-place swaps let you reorder elements in O(1) extra space.",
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

String algorithms like anagram checks, palindrome tests, and character counting show up constantly in parsers and validators. If you reach for a \`map[byte]int\` every time, you pay for heap allocations and hashing on every character.

\`\`\`go
var freq [26]int
freq['c'-'a']++ // index 2 becomes 1
\`\`\`

## Fixed arrays beat maps for ASCII

When your input only contains lowercase ASCII letters \`'a'\` through \`'z'\`, a fixed \`[26]int\` array lives on the stack. Indexing \`freq[ch - 'a']\` takes one subtraction and one memory read, with zero heap allocation.

| Approach | Space | Heap allocs | Comparable with \`==\` |
| :--- | :--- | :--- | :--- |
| \`[26]int\` array | 26 ints on stack | 0 | Yes |
| \`[256]int\` array | 256 ints on stack | 0 | Yes |
| \`map[rune]int\` | Dynamic buckets | 1+ | No |

## Compare two strings in one pass

To check whether two strings are anagrams, first check \`len(a) != len(b)\`. If the lengths match, loop once: increment \`freq[a[i]-'a']\` and decrement \`freq[b[i]-'a']\`.

At the end, every letter that appeared the same number of times cancels out to zero. Because Go arrays are value types, you can check \`freq == [26]int{}\` directly without writing another loop.

> **Gotcha:** Byte indexing \`s[i]\` assumes single-byte ASCII characters. If your input contains multi-byte Unicode text like emojis or accented letters, range over \`rune\` values and use a \`map[rune]int\` instead.

## Strings are immutable in Go

You cannot modify \`s[i]\` in place. When an algorithm builds or mutates a string character by character, convert it to \`[]byte\` or \`[]rune\`, do the work in place, and convert back once at the end.`,
    exercise: `A search normalizer needs to verify whether two lowercase ASCII words, \`"listen"\` and \`"silent"\`, are anagrams.

1. Write \`isAnagram(a, b string) bool\` that returns \`false\` immediately if \`len(a) != len(b)\`.
2. Use \`var freq [26]int\`, incrementing \`freq[a[i]-'a']\` and decrementing \`freq[b[i]-'a']\` in one loop.
3. Return \`freq == [26]int{}\` and print \`isAnagram("listen", "silent")\`.

\`\`\`
Expected output:
true
\`\`\``,
    hints: [
      "Two strings are anagrams if they have the exact same character counts.",
      "Map lowercase letters `'a'..'z'` to indices `0..25` using `ch - 'a'`.",
      "Increment `freq[a[i]-'a']++`, decrement `freq[b[i]-'a']--`, and return `freq == [26]int{}`.",
    ],
    keyTakeaway:
      "For lowercase ASCII string problems, a stack-allocated `[26]int` array beats a map in speed and can be compared directly with `==`.",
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

Suppose you need to find two transactions in a slice that add up to a target total. Checking every pair with nested loops takes O(N^2) time and chokes on large batches. Go's built-in \`map[K]V\` lets you trade O(N) memory for O(1) average lookup time.

\`\`\`go
seen := make(map[int]int, len(nums))
for i, n := range nums {
	if j, ok := seen[target-n]; ok {
		return j, i
	}
	seen[n] = i
}
\`\`\`

## Look back instead of looking ahead

For each element \`n\`, you already know the exact partner you need: \`target - n\`. By storing each visited value and its index in \`seen\`, you only scan the slice once.

Always use the two-value lookup \`j, ok := seen[key]\`. If you omit \`ok\`, a missing key returns \`0\`, which is indistinguishable from index \`0\` in your slice.

| Operation | Average time | Worst-case note |
| :--- | :--- | :--- |
| \`m[k] = v\` | O(1) | Occasional bucket resize |
| \`v, ok := m[k]\` | O(1) | Safe when key is missing |
| \`delete(m, k)\` | O(1) | No-op if key is absent |

> **Gotcha:** Pre-size your map with \`make(map[int]int, len(nums))\` when you know the approximate item count. Without a size hint, Go repeatedly grows and rehashes buckets as the map expands.

## Store before or after checking?

In Two-Sum, check \`seen[target-n]\` *before* inserting \`seen[n] = i\`. If you insert first and \`target\` is \`8\` while \`n\` is \`4\`, the element would falsely match itself. Check first, insert second, and you never pair an index with itself.`,
    exercise: `A reconciliation script needs to find the indices of two amounts in \`[]int{2, 7, 11, 15}\` that sum to \`9\`.

1. Create \`seen := make(map[int]int, len(nums))\` inside \`twoSum\`.
2. Loop over \`nums\`: if \`target - n\` is already in \`seen\`, return \`j, i\`.
3. Otherwise store \`seen[n] = i\`, and print \`twoSum([]int{2, 7, 11, 15}, 9)\`.

\`\`\`
Expected output:
0 1
\`\`\``,
    hints: [
      "Store each number's index in a map so you can look up its complement in O(1) time.",
      "Use the comma-ok idiom: `if j, ok := seen[target-n]; ok { return j, i }`.",
      "Insert `seen[n] = i` after the check, then print `twoSum([]int{2, 7, 11, 15}, 9)`.",
    ],
    keyTakeaway:
      "A `map[K]V` turns O(N^2) pair searches into O(N) single-pass lookups when you check for the complement before inserting.",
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

Go does not have a dedicated \`set\` type in the standard library. When you need to deduplicate user IDs or track visited nodes in O(1) time, you build a set using a \`map\`.

\`\`\`go
set := make(map[int]struct{}, len(nums))
set[42] = struct{}{}
if _, ok := set[42]; ok {
	// 42 is in the set
}
\`\`\`

## Why struct{} beats bool

You can write \`map[int]bool\`, and it works. However, every \`bool\` value takes 1 byte of storage in the map bucket. An empty struct \`struct{}{}\` occupies **0 bytes**.

| Set type | Value size | Membership check | Readability |
| :--- | :--- | :--- | :--- |
| \`map[T]struct{}\` | 0 bytes | \`_, ok := s[x]\` | Idiomatic Go |
| \`map[T]bool\` | 1 byte | \`s[x]\` | Slightly shorter |

When a set holds millions of keys, saving that extra value storage reduces memory usage and keeps the map compact.

> **Rule of thumb:** Use \`map[T]struct{}\` for large sets or library code where memory matters. Use \`map[T]bool\` only when you also want \`if visited[x]\` to read naturally in small scripts.

## Membership tests must use ok

With \`map[T]struct{}\`, you cannot write \`if set[n]\` because the value is an empty struct, not a boolean. You always check \`if _, ok := set[n]; ok\`. That explicit comma-ok check also signals to readers that the map is being used strictly as a set.

## Nil maps panic on write

Declaring \`var set map[int]struct{}\` creates a nil map. Reading from a nil map is safe and returns \`ok = false\`, but writing \`set[n] = struct{}{}\` panics at runtime. Always initialize with \`make\` before inserting.`,
    exercise: `An ingestion pipeline needs to reject batches that contain duplicate record IDs. Check \`[]int{1, 2, 3, 2}\` using a zero-byte hash set.

1. Write \`hasDup(nums []int) bool\` using \`set := make(map[int]struct{}, len(nums))\`.
2. Return \`true\` as soon as \`_, ok := set[n]; ok\` is true; otherwise insert \`set[n] = struct{}{}\`.
3. Print the result using \`fmt.Printf("dup=%v\\n", hasDup([]int{1, 2, 3, 2}))\`.

\`\`\`
Expected output:
dup=true
\`\`\``,
    hints: [
      "Track seen numbers in a Go set and return true the first time a number repeats.",
      "Declare `set := make(map[int]struct{}, len(nums))` and check `if _, ok := set[n]; ok`.",
      "Insert `set[n] = struct{}{}` for new items and print with `fmt.Printf(\"dup=%v\\n\", hasDup([]int{1, 2, 3, 2}))`.",
    ],
    keyTakeaway:
      "Use `map[T]struct{}` for O(1) hash sets in Go because `struct{}{}` adds zero bytes per entry.",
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

Slices are great until you need frequent O(1) insertions or removals in the middle of a sequence without shifting elements. A **singly linked list** stores each value in a heap-allocated node that points to the next node.

\`\`\`go
type Node struct {
	Val  int
	Next *Node
}
\`\`\`

## How pointer reversal works

Reversing a linked list in place means flipping every \`Next\` arrow to point backward. You only need three pointers: \`prev\`, \`curr\`, and \`next\`.

| Step | Action | Why |
| :--- | :--- | :--- |
| 1 | \`next := curr.Next\` | Save the rest of the list before breaking the link |
| 2 | \`curr.Next = prev\` | Flip the current node's pointer backward |
| 3 | \`prev = curr; curr = next\` | Advance both pointers one node forward |

When \`curr\` becomes \`nil\`, \`prev\` points to the new head of the reversed list.

> **Gotcha:** If you overwrite \`curr.Next = prev\` before saving \`curr.Next\`, you lose the rest of the list forever. Always save \`next\` first.

## Dummy heads eliminate edge cases

When building or filtering a linked list, handling an empty list or changing the head node often creates messy \`if head == nil\` branches. Creating a stack-allocated \`dummy := &Node{}\` lets you append every kept node to \`tail.Next\` uniformly, then return \`dummy.Next\` at the end.

## Linked lists vs. slices in Go

In production Go, prefer slices unless you specifically need O(1) splicing with an existing node pointer. Linked lists chase pointers across heap allocations, which hurts CPU cache locality.`,
    exercise: `Aundo stack stores actions as a singly linked list \`1 -> 2 -> 3\` and needs to flip the chain to replay them in reverse order.

1. Define \`Node\` with \`Val int\` and \`Next *Node\`.
2. Implement \`reverseList(head *Node) *Node\` using \`prev\`, \`curr\`, and \`next\`.
3. Build \`1 -> 2 -> 3\`, reverse it, and print each value separated by spaces.

\`\`\`
Expected output:
3 2 1 
\`\`\``,
    hints: [
      "Walk the list once, flipping each node's `Next` pointer to the previous node.",
      "Start with `var prev *Node` and loop `for curr := head; curr != nil;`.",
      "Inside the loop: `next := curr.Next`, `curr.Next = prev`, `prev = curr`, `curr = next`, then return `prev`.",
    ],
    keyTakeaway:
      "Save `curr.Next` before flipping `curr.Next = prev` to reverse any singly linked list in O(N) time and O(1) space.",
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

Parsing nested parentheses, evaluating expressions, and undoing edits all share the same rule: the last item you added is the first one you take out. That Last-In, First-Out (LIFO) order is a **stack**.

\`\`\`go
var st []int
st = append(st, 10, 20, 30) // push
top := st[len(st)-1]        // peek: 30
st = st[:len(st)-1]         // pop
\`\`\`

## Slices are already stacks

You do not need a wrapper struct or linked list for a stack in Go. \`append\` pushes onto the end in O(1) amortized time. Reslicing \`st[:len(st)-1]\` pops from the end in O(1) time without shifting any elements.

| Stack operation | Go slice expression | Complexity |
| :--- | :--- | :--- |
| Push \`x\` | \`st = append(st, x)\` | O(1) amortized |
| Peek top | \`st[len(st)-1]\` | O(1) |
| Pop top | \`st = st[:len(st)-1]\` | O(1) |
| Is empty | \`len(st) == 0\` | O(1) |

## Always guard against empty pops

Indexing \`st[len(st)-1]\` when \`st\` is empty panics with an index-out-of-range error. Before peeking or popping, always check \`if len(st) == 0\`.

> **Gotcha:** If your stack holds pointers or structs containing pointers, \`st = st[:len(st)-1]\` leaves the popped element sitting in the backing array. Set \`st[len(st)-1] = nil\` (or the zero value) before shrinking so the garbage collector can reclaim it.

## When a stack beats recursion

Every recursive function uses the call stack implicitly. If your input tree or graph is very deep, recursion can overflow the stack or hurt performance. Replacing recursion with an explicit \`[]Node\` slice stack gives you full control over memory.`,
    exercise: `A calculator engine pushes operands onto an evaluation stack and pops the top value for the next operation.

1. Start with \`var st []int\` and push \`10\`, \`20\`, and \`30\`.
2. Pop the top element into \`popped\` and shrink the slice.
3. Print \`pop=<popped> top=<newTop>\` using \`fmt.Printf\`.

\`\`\`
Expected output:
pop=30 top=20
\`\`\``,
    hints: [
      "A slice acts as a LIFO stack when you push and pop from the end.",
      "Push with `append(st, 10, 20, 30)` and read the top with `st[len(st)-1]`.",
      "Pop using `popped := st[len(st)-1]; st = st[:len(st)-1]` and print `st[len(st)-1]` as `top`.",
    ],
    keyTakeaway:
      "A Go slice with `append` and `st[:len(st)-1]` gives you a fast, zero-overhead LIFO stack.",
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
    explanationMarkdown: `# Queues\n\nA FIFO **queue** pushes with \`append(q, x)\` and pops from the front with \`x := q[0]; q = q[1:]\` (for long-running queues, use a ring buffer or \`container/list\` so the backing array doesn't grow forever).`,
    exercise: `Enqueue \`"a", "b"\`, dequeue the first item, and print \`front=a rem=1\`.`,
    hints: ["Enqueue with `append`.", "Dequeue `front := q[0]; q = q[1:]`."],
    keyTakeaway: "Slice queues are simple for bounded BFS; use a ring buffer for unbounded long-lived queues.",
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
    explanationMarkdown: `# Deques\n\nA **double-ended queue (deque)** supports O(1) push/pop at both front and back—ideal for monotonic sliding-window maximums and \`container/list\` in Go's standard library.`,
    exercise: `Use \`container/list\` as a deque: \`PushFront(1)\`, \`PushBack(2)\`, and print front and back values.`,
    hints: ["Import `\"container/list\"`.", "Call `d.PushFront(1)` and `d.PushBack(2)`.", "Print `d.Front().Value` and `d.Back().Value`."],
    keyTakeaway: "`container/list` provides an O(1) doubly-linked deque in the Go standard library.",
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
    explanationMarkdown: `# Recursion\n\nRecursion breaks a problem into smaller self-similar subproblems down to a base case.`,
    exercise: `Compute \`fib(7)\` recursively (\`13\`).`,
    hints: ["Base case: `if n <= 1 { return n }`.", "Return `fib(n-1) + fib(n-2)`."],
    keyTakeaway: "Always pair recursion with memoization when subproblems overlap (like Fibonacci).",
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
    explanationMarkdown: `# Backtracking\n\n**Backtracking** explores decision trees recursively: *choose -> explore -> unchoose (pop)*.`,
    exercise: `Generate all subsets of \`[]int{1, 2}\` using backtracking and print the subset count (\`4\`).`,
    hints: ["Append `nums[i]`, recurse `i+1`, then pop `curr = curr[:len(curr)-1]`."],
    keyTakeaway: "Backtracking's choose-recurse-unchoose template solves subsets, permutations, and constraint puzzles.",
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
    explanationMarkdown: `# Binary search\n\nBinary search finds a target in a sorted slice in **O(log N)** time using \`mid := l + (r-l)/2\` (avoiding overflow) or \`slices.BinarySearch\`.`,
    exercise: `Find the index of \`30\` in \`[]int{10, 20, 30, 40}\` using binary search.`,
    hints: ["Use `l, r := 0, len(a)-1` and `mid := l + (r-l)/2`."],
    keyTakeaway: "Use `slices.BinarySearch` in production, and `l + (r-l)/2` when implementing custom binary search.",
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
    explanationMarkdown: `# Sorting algorithms\n\nGo's \`slices.Sort\` uses **pdqsort** (pattern-defeating quicksort)—an O(N log N) hybrid of quicksort, heapsort, and insertion sort.`,
    exercise: `Implement insertion sort on \`[]int{4, 1, 3, 2}\` and print \`[1 2 3 4]\`.`,
    hints: ["Shift elements greater than `key` right and insert `key`."],
    keyTakeaway: "Use `slices.Sort` / `slices.SortStableFunc` in production; know quicksort/mergesort/insertion sort fundamentals.",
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
    explanationMarkdown: `# Two pointers\n\nThe **two-pointer** technique scans a sorted array from both ends (\`l++\` / \`r--\`) in O(N) time and O(1) space.`,
    exercise: `Find if two numbers in sorted \`[]int{1, 3, 4, 8}\` sum to \`11\` using two pointers.`,
    hints: ["Start `l, r := 0, len(a)-1`.", "Move `l++` if sum < target, `r--` if sum > target."],
    keyTakeaway: "Two pointers eliminate nested loops on sorted arrays and palindromes in O(1) space.",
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
    explanationMarkdown: `# Sliding window\n\n**Sliding window** maintains a contiguous subarray \`[l..r]\` in O(N) by adding the entering element and subtracting the leaving element.`,
    exercise: `Find the maximum sum of any 2 consecutive elements in \`[]int{2, 1, 5, 1, 3}\` (\`6\`).`,
    hints: ["Add `a[i]` and subtract `a[i-k]` once `i >= k`.", "Track `best`."],
    keyTakeaway: "Sliding window turns O(N*K) subarray problems into O(N) single-pass scans.",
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
    explanationMarkdown: `# Prefix sums\n\nA **prefix sum** array \`pre[i+1] = pre[i] + a[i]\` answers any range sum \`sum(l..r)\` in **O(1)** time via \`pre[r+1] - pre[l]\`.`,
    exercise: `Build prefix sums for \`[]int{2, 4, 6, 8}\` and query range \`[1..2]\` (\`10\`).`,
    hints: ["Allocate `pre := make([]int, len(a)+1)`.", "Return `pre[3] - pre[1]`."],
    keyTakeaway: "Precompute prefix sums once in O(N) to answer unlimited range-sum queries in O(1).",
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
    explanationMarkdown: `# Hashing\n\n\`hash/fnv\` provides fast non-cryptographic FNV-1a hashes for bucketing, consistent hashing, and bloom filters.`,
    exercise: `Hash \`"levelupgo"\` using \`fnv.New32a()\` and print \`hash!=0: true\`.`,
    hints: ["Import `\"hash/fnv\"`.", "Write bytes to `h := fnv.New32a()` and call `h.Sum32()`."],
    keyTakeaway: "Use `hash/fnv` for fast hash partitioning and `crypto/sha256` for cryptographic integrity.",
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
    explanationMarkdown: `# Trees\n\nA binary tree node holds \`Val\`, \`Left\`, and \`Right\`. Recursive traversals (preorder, inorder, postorder) visit every node in O(N) time.`,
    exercise: `Compute the maximum depth of a 3-node binary tree (\`2\`).`,
    hints: ["Return `0` if `n == nil`.", "Return `1 + max(depth(n.Left), depth(n.Right))`."],
    keyTakeaway: "Most binary tree problems decompose cleanly into recursive divide-and-conquer on `Left` and `Right`.",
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
    explanationMarkdown: `# Binary search trees\n\nIn a **BST**, all left descendants are \`< node.Val\` and all right descendants are \`> node.Val\`—making search O(H) and inorder traversal sorted.`,
    exercise: `Search a BST for \`7\` and print \`found=true\`.`,
    hints: ["Go left if `target < n.Val`, right if `target > n.Val`."],
    keyTakeaway: "Inorder traversal of a valid BST always yields elements in ascending sorted order.",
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
    explanationMarkdown: `# Binary heaps\n\n\`container/heap\` provides an O(log N) min-heap or max-heap over any slice implementing \`heap.Interface\` (\`Len\`, \`Less\`, \`Swap\`, \`Push\`, \`Pop\`).`,
    exercise: `Push \`5, 1, 3\` into an \`IntHeap\` using \`container/heap\` and pop the minimum (\`1\`).`,
    hints: ["Call `heap.Init(&h)` and `heap.Pop(&h)`."],
    keyTakeaway: "Implement the 5 methods of `heap.Interface` to get an O(log N) min/max heap in Go.",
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
    explanationMarkdown: `# Priority queues\n\nA **priority queue** wraps \`container/heap\` with \`{Value, Priority}\` items so the highest-priority (or lowest-cost) task is always dequeued first.`,
    exercise: `Pop tasks by lowest priority number from a priority queue and print \`jobA\`.`,
    hints: ["Compare `pq[i].Prio < pq[j].Prio` in `Less`."],
    keyTakeaway: "Priority queues built on `container/heap` power job schedulers, rate limiters, and Dijkstra's algorithm.",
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
    explanationMarkdown: `# Tries\n\nA **Trie (prefix tree)** stores strings character-by-character so prefix autocomplete and dictionary lookups run in **O(L)** time (independent of dictionary size).`,
    exercise: `Insert \`"golang"\` into a Trie and verify \`StartsWith("go") == true\`.`,
    hints: ["Each `TrieNode` holds `children [26]*TrieNode` and `end bool`."],
    keyTakeaway: "Tries give O(word length) prefix lookups—ideal for autocomplete and IP/URL routing tables.",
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
    explanationMarkdown: `# Graphs\n\nIn Go, sparse graphs are represented cleanly as **adjacency lists** (\`map[int][]int\` or \`[][]int\`).`,
    exercise: `Build an adjacency list for \`0 -> [1, 2]\` and print the neighbor count of node \`0\`.`,
    hints: ["Use `adj := map[int][]int{0: {1, 2}}`.", "Print `len(adj[0])`."],
    keyTakeaway: "Adjacency lists use O(V + E) space and are the standard graph representation in Go.",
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
    explanationMarkdown: `# BFS\n\n**Breadth-First Search** uses a FIFO queue and \`visited\` set to explore nodes level-by-level—finding the shortest path in unweighted graphs.`,
    exercise: `Run BFS from node \`0\` on \`0 -> 1 -> 2\` and print the visited count \`3\`.`,
    hints: ["Mark `visited[0] = true` when enqueuing (not when dequeuing!)."],
    keyTakeaway: "Mark nodes visited *upon enqueuing* in BFS so duplicate nodes aren't pushed into the queue.",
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
    explanationMarkdown: `# DFS\n\n**Depth-First Search** explores as deep as possible along each branch before backtracking—great for cycle detection, connected components, and topological sort.`,
    exercise: `Run recursive DFS from node \`0\` on \`0 -> [1, 2]\` and print \`visited=3\`.`,
    hints: ["Check `if vis[u] { return }`.", "Set `vis[u] = true` and recurse on `adj[u]`."],
    keyTakeaway: "DFS uses recursion (or an explicit slice stack) in O(V + E) time.",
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
    explanationMarkdown: `# Topological sorting\n\n**Kahn's algorithm** orders a Directed Acyclic Graph (DAG) by repeatedly dequeuing nodes with \`inDegree == 0\`—used in build systems and package dependency resolution.`,
    exercise: `Topologically sort \`0 -> 1 -> 2\` using Kahn's algorithm and print \`[0 1 2]\`.`,
    hints: ["Compute `indeg` for each node.", "Push `indeg == 0` nodes into queue, decrement neighbor `indeg` on pop."],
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
    explanationMarkdown: `# Dijkstra's algorithm\n\nDijkstra finds shortest paths from a source in a graph with **non-negative edge weights** in O((V + E) log V) using a min-heap.`,
    exercise: `Compute shortest distance from \`0\` to \`2\` via \`0->1 (2)\`, \`1->2 (3)\`, \`0->2 (10)\` (\`5\`).`,
    hints: ["Relax edges `if dist[u]+w < dist[v] { dist[v] = dist[u]+w }`."],
    keyTakeaway: "Dijkstra greedily finalizes the closest unvisited vertex; never use it with negative edge weights.",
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
    explanationMarkdown: `# Dynamic programming\n\n**Dynamic programming (DP)** caches overlapping subproblem results (top-down memoization or bottom-up tabulation) to turn exponential recursion into polynomial time.`,
    exercise: `Solve Climbing Stairs for \`n = 5\` (\`8\` ways) using bottom-up DP in O(1) space.`,
    hints: ["Initialize `a, b := 1, 1`.", "Update `a, b = b, a+b` in a loop."],
    keyTakeaway: "Bottom-up DP often reduces both time to O(N) and space to O(1).",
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
    explanationMarkdown: `# Greedy algorithms\n\n**Greedy algorithms** make the locally optimal choice at each step (e.g., sorting intervals by end time to schedule the maximum non-overlapping meetings).`,
    exercise: `Select the minimum coins from \`[25, 10, 5, 1]\` to make \`41\` cents (\`4\` coins: 25+10+5+1).`,
    hints: ["Take `amount / c` coins for each coin from largest to smallest."],
    keyTakeaway: "Greedy works when a problem has optimal substructure and the greedy-choice property (always verify with a counterexample!).",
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
    explanationMarkdown: `# Union Find / Disjoint Set Union\n\n**Union-Find (DSU)** tracks connected components with **path compression** and **union by rank** in nearly O(1) amortized time per operation (\`α(N)\`).`,
    exercise: `Union \`(0, 1)\` and \`(1, 2)\` in a 4-node DSU and verify \`find(0) == find(2)\`.`,
    hints: ["Initialize `parent[i] = i`.", "Use path compression `parent[x] = find(parent[x])`."],
    keyTakeaway: "Union-Find is the fastest structure for dynamic connectivity and Kruskal's MST.",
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
    explanationMarkdown: `# Bit manipulation\n\nClassic bit tricks in Go (\`math/bits\` also ships hardware-accelerated \`OnesCount\`, \`TrailingZeros\`, \`LeadingZeros\`):
- \`n & (n - 1)\` clears the lowest set bit (and tests power-of-two!)
- \`a ^ a == 0\` cancels duplicate pairs in XOR`,
    exercise: `Find the single unique number in \`[]int{4, 1, 2, 1, 2}\` using XOR (\`4\`).`,
    hints: ["XOR every number into `res := 0` (`res ^= n`)."],
    keyTakeaway: "Use `math/bits` for portable, CPU-intrinsic bit operations and XOR for O(1)-space pair cancellation.",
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
