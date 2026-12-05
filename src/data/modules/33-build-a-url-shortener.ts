import type { Lesson } from "@/types/curriculum";

export const MODULE_33_LESSONS: Lesson[] = [
  {
    id: "33-01",
    moduleId: "33-build-a-url-shortener",
    title: "Start With the Contract",
    slug: "start-with-the-contract",
    explanationMarkdown: `# Start With the Contract

A URL shortener takes a long URL and returns a short code. A request to the short code redirects to the long URL. Short links can also expire. Short links can count clicks. A client can also pick its own code.

Fix three parts before you write a handler. This keeps the parts separate.

| Part | Name | Its job |
| :--- | :--- | :--- |
| Record | \`Link\` | hold one link as data |
| Store interface | \`Store\` | read and write links |
| Handler | handler | turn HTTP requests into \`Store\` calls |

## What \`Link\` is

\`Link\` is a struct. A struct holds data in named fields. \`Link\` has four data fields and one counter.

- \`Code\` is the short code. The user types this code.
- \`Target\` is the long URL. The browser goes to this URL.
- \`CreatedAt\` is the time the link was made.
- \`ExpiresAt\` is the time the link stops working. A zero \`ExpiresAt\` means the link never expires.
- \`Clicks\` counts visits. It is an \`int64\`.

\`Link\` has no \`IsValid\` field. \`Link\` has no \`ShortURL\` string. \`Link\` has no lock. A lock stops two goroutines from changing the same data at the same time. A goroutine is a task that Go runs at the same time as other tasks. Rules do not belong in \`Link\`. Functions use \`Link\` and apply the rules.

Use \`time.Time\` for the dates. Do not use \`string\`. A \`string\` date must be parsed on every comparison. One wrong layout makes expiry comparisons fail with no error.

## What \`Store\` is

\`\`\`go
type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}
\`\`\`

\`Store\` is an interface. An interface lists methods that a type must have. \`Store\` has three methods. The handler needs these three methods.

- \`Save\` writes a link.
- \`Get\` reads one link by its code.
- \`AddClick\` adds one to \`Clicks\`. The caller does not read the link, change it, and write the whole link back.

Two sentinel errors go with \`Store\`. A sentinel error is one error value that code creates once and checks in many places. The sentinels are \`ErrNotFound\` and \`ErrDuplicate\`. Check them with \`errors.Is\`. The memory store now and Postgres next month then report the same conditions.

> **Why it matters:** the handler does not import a map or a mutex. A mutex is a lock for data that more than one goroutine uses. The handler imports the \`Store\` interface. You can test every HTTP case in this module with \`httptest\` and no setup. \`httptest\` is a test package for HTTP handlers.

## What the routes are

The service has three routes. A route is a method and a path that the server handles.

- \`POST /links\` creates a link.
- \`GET /{code}\` redirects to the long URL.
- \`GET /links/{code}/stats\` returns the click count.

A route table prints the routes in one list. The list stays clear when you add routes. The tests also print this list.

> **Gotcha:** \`GET /{code}\` matches every path with one part. Register the specific paths first. If you do not, \`GET /links/{code}/stats\` is treated as a short code named \`links\`.

## Names that stay the same

These names do not change in the rest of the module. Lesson 4 adds a JSON body. Lesson 7 adds a clock. Lesson 9 adds a limiter. None of these lessons renames \`Link\`, \`Store\`, or the sentinel errors.

Write the three types first. Print the routes and the interface methods. Then write the handler. When a service has more than two parts, write the types first and add code under those names.`,
    exercise: `Write the types, the route list, and the interface list. Print them.

1. Define \`Link\` with \`Code string\`, \`Target string\`, \`CreatedAt time.Time\`, \`ExpiresAt time.Time\`, and \`Clicks int64\`.
2. Define \`Store\` with \`Save(l Link) error\`, \`Get(code string) (Link, error)\`, and \`AddClick(code string) error\`. Add \`ErrNotFound\` and \`ErrDuplicate\`.
3. Write \`routes()\` returning three \`Route\` values: \`POST /links\` to \`createLink\`, \`GET /{code}\` to \`redirect\`, and \`GET /links/{code}/stats\` to \`stats\`.
4. Write \`contract()\` returning the three method signatures as strings.
5. Print \`routes:\`. Print one line per route. Pad the method to 6 columns. Pad the path to 20 columns. Then print \`store contract:\`. Print each signature with two spaces at the start.

\`\`\`
Expected output:
routes:
  POST   /links               createLink
  GET    /{code}              redirect
  GET    /links/{code}/stats  stats
store contract:
  Save(l Link) error
  Get(code string) (Link, error)
  AddClick(code string) error
\`\`\``,
    hints: [
      "Use a `[]Route` literal for the route list. Print it with a range loop.",
      "Use `fmt.Printf` with a width before the verb. A minus sign left-aligns the text. `%-6s` pads a string to six columns.",
      "Use this line: `fmt.Printf(\"  %-6s %-20s %s\\n\", r.Method, r.Path, r.Handler)`.",
    ],
    keyTakeaway: "Write `Link`, `Store`, `ErrNotFound`, and `ErrDuplicate` before the first handler, and keep these names in later lessons.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Route struct {
	Method  string
	Path    string
	Handler string
}

func routes() []Route {
	// TODO: add the redirect and stats routes.
	return []Route{
		{"POST", "/links", "createLink"},
	}
}

func contract() []string {
	// TODO: return the three Store method signatures.
	return nil
}

func main() {
	fmt.Println("routes:")
	for _, r := range routes() {
		fmt.Printf("  %-6s %-20s %s\\n", r.Method, r.Path, r.Handler)
	}

	fmt.Println("store contract:")
	for _, m := range contract() {
		fmt.Println("  " + m)
	}
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type Route struct {
	Method  string
	Path    string
	Handler string
}

func routes() []Route {
	return []Route{
		{"POST", "/links", "createLink"},
		{"GET", "/{code}", "redirect"},
		{"GET", "/links/{code}/stats", "stats"},
	}
}

func contract() []string {
	return []string{
		"Save(l Link) error",
		"Get(code string) (Link, error)",
		"AddClick(code string) error",
	}
}

func main() {
	fmt.Println("routes:")
	for _, r := range routes() {
		fmt.Printf("  %-6s %-20s %s\\n", r.Method, r.Path, r.Handler)
	}

	fmt.Println("store contract:")
	for _, m := range contract() {
		fmt.Println("  " + m)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the route table and the three Store signatures",
        type: "stdout_exact",
        expected: `routes:
  POST   /links               createLink
  GET    /{code}              redirect
  GET    /links/{code}/stats  stats
store contract:
  Save(l Link) error
  Get(code string) (Link, error)
  AddClick(code string) error`,
      },
    ],
  },
  {
    id: "33-02",
    moduleId: "33-build-a-url-shortener",
    title: "Short Codes from a Counter",
    slug: "short-codes-from-a-counter",
    explanationMarkdown: `# Short Codes from a Counter

A short code is a base 62 string made from a counter number. A counter gives a new number to each link. The encoder writes that number in base 62. The codes are \`0\`, \`1\`, \`10\`, and \`Z\`.

Two links made in the same second must not get the same code. Random strings usually avoid a repeat. Usually is not enough. Random codes need a collision check. A collision is two different links with the same code. Random codes also need a retry loop. A retry loop tries again until it finds a free code.

A counter never repeats a number. Base 62 codes from a counter therefore never collide.

## How to encode a number in base 62

The alphabet has 62 characters. It has digits, lowercase letters, and uppercase letters. Encode a number by repeated division by 62.

\`\`\`go
for n > 0 {
	buf = append(buf, alphabet[n%62])
	n /= 62
}
\`\`\`

The loop writes the least significant digit first. Reverse the buffer before you return it. If you forget the reversal, the code looks different but still decodes to the right number.

| Input | Code | Reason |
| :--- | :--- | :--- |
| 0 | \`0\` | special case. The loop does not run. |
| 61 | \`Z\` | last one-digit value |
| 62 | \`10\` | first two-digit value |
| 3843 | \`ZZ\` | largest two-digit value |
| 1000000 | \`4c92\` | four digits |

## How to handle zero

The loop runs while \`n > 0\`. For zero, the condition is false. The buffer stays empty. The function returns an empty string. Return the code for zero before the loop. Every encoder in every base needs this check.

> **Gotcha:** use \`int64\`, not \`int\`. A busy shortener creates millions of links. Fix the counter width now, before the store moves to a database column.

## What decode does

Decode runs the loop in reverse. For each character \`c\`, decode does \`n = n*62 + index(c)\`. The index is the position of \`c\` in the alphabet.

Write decode even though the service only encodes. Use it to test encode. The test \`decode(encode(n)) == n\` catches three errors in one line. It catches a typo in the alphabet. It catches the wrong base. It catches a missing reversal.

If you skip this test, an alphabet with two identical characters passes unnoticed. Two links then share a code in production. The round trip test finds this error at once.

## Limits of a plain counter

A plain counter has two problems.

1. It shows how many links you made. A user who creates a link can read the counter value from the code and count your links.
2. The codes are easy to guess. A crawler can request codes in order and visit every link.

Fix both problems in one way. Start the counter at a large number. Or scramble the number before you encode it. This module uses the plain counter. The plain counter shows the mechanics. Later lessons stay clear with codes like \`0\` and \`1\`.

A code is unique because the counter number is unique. The code does not need to look random. The counter gives uniqueness. The encoding only writes the number in base 62.`,
    exercise: `Write the encoder and the decoder. Test that the decoder reverses the encoder.

1. Write \`encode(n int64) string\`. Use the alphabet \`0-9\`, then \`a-z\`, then \`A-Z\`.
2. Write \`decode(s string) (int64, bool)\`. Return false for a character outside the alphabet.
3. Print every value in the list as \`<n> -> <code>\`.
4. Decode each code. Print \`roundtrip ok\` if every value came back unchanged. Print \`roundtrip failed\` otherwise.

\`\`\`
Expected output:
0 -> 0
61 -> Z
62 -> 10
3843 -> ZZ
1000000 -> 4c92
roundtrip ok
\`\`\``,
    hints: [
      "Use repeated division by 62. The digits come out in reverse order. Build the string, then reverse it at the end.",
      "Use `alphabet[n%62]` for the digit. Use `n /= 62` to move to the next digit. Put both lines in a `for n > 0` loop.",
      "Return for zero before the loop: `if n == 0 { return \"0\" }`.",
    ],
    keyTakeaway: "Encode a counter in base 62, handle zero before the loop, and reverse the buffer so the digits are in the right order.",
    starterCode: `package main

import "fmt"

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	// TODO: base62 encode n.
	return ""
}

func main() {
	for _, n := range []int64{0, 61, 62, 3843, 1000000} {
		fmt.Printf("%d -> %s\\n", n, encode(n))
	}
	// TODO: decode each code and print "roundtrip ok".
}
`,
    solutionCode: `package main

import "fmt"

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}

	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}

	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

func decode(s string) (int64, bool) {
	var n int64
	for i := 0; i < len(s); i++ {
		idx := -1
		for k := 0; k < len(alphabet); k++ {
			if alphabet[k] == s[i] {
				idx = k
				break
			}
		}
		if idx < 0 {
			return 0, false
		}
		n = n*62 + int64(idx)
	}
	return n, true
}

func main() {
	values := []int64{0, 61, 62, 3843, 1000000}

	ok := true
	for _, n := range values {
		code := encode(n)
		fmt.Printf("%d -> %s\\n", n, code)

		back, valid := decode(code)
		if !valid || back != n {
			ok = false
		}
	}

	if ok {
		fmt.Println("roundtrip ok")
	} else {
		fmt.Println("roundtrip failed")
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Encodes the counter values and confirms the round trip",
        type: "stdout_exact",
        expected: `0 -> 0
61 -> Z
62 -> 10
3843 -> ZZ
1000000 -> 4c92
roundtrip ok`,
      },
      {
        id: "t2",
        description: "Encodes one million as 4c92",
        type: "stdout_contains",
        expected: `1000000 -> 4c92`,
      },
    ],
  },
  {
    id: "33-03",
    moduleId: "33-build-a-url-shortener",
    title: "The Store: Save and Look Up",
    slug: "the-store-save-and-look-up",
    explanationMarkdown: `# The Store: Save and Look Up

The store saves links in memory. It uses maps. A map is a collection that finds a value by a key. A database driver would hide locks, missing keys, and duplicates. This lesson shows those three problems directly.

## What the two maps are

\`links\` maps a code to a full \`Link\`. \`Get\` uses this map to find a link in one lookup.

\`byTarget\` maps a long URL to the code for that URL.

Use both maps. If a user sends the same long URL twice, return the same short code both times. Two codes for one URL split the click count between two links. Two codes also use twice the storage. The long URL identifies the link. The code is only a shorter name for it.

\`\`\`go
if code, ok := s.byTarget[target]; ok {
	return s.links[code]
}
\`\`\`

\`Save\` must also record the target in \`byTarget\`. A custom alias arrives through \`Save\`. The next plain create for the same URL must find that alias in \`byTarget\`.

## When to use RWMutex

Reads are much more common than writes in a shortener. \`sync.RWMutex\` is a lock for shared data. It lets many \`Get\` calls run at the same time. It blocks reads only when a writer needs the lock.

\`\`\`go
s.mu.RLock()
defer s.mu.RUnlock()
\`\`\`

A plain \`sync.Mutex\` also works. It is slower under load because it allows only one \`Get\` at a time. Use \`RWMutex\` here. The read pattern is known. The change costs nothing.

> **Rule of thumb:** lock the whole method. Do not lock only the line that looks risky. A lock for the whole function is easy to check. A lock for half a function causes deadlocks and torn reads. A deadlock is when two goroutines wait for locks that each other holds. A torn read is when one goroutine reads data while another goroutine changes it halfway.

## What Get returns for a missing code

\`Get\` with an unknown code returns the zero \`Link\` and \`ErrNotFound\`. It does not return nil. It does not panic. The handler later chooses 404 or 410 for this case.

The zero \`Link\` has an empty target. If a caller ignores the error, the next step fails on the empty target. The process does not crash.

Create \`ErrNotFound\` once at package level. Check it with \`errors.Is\` in other code. Do not create the string "not found" again inside each method. When you want to add context to an error, use \`%w\`. \`%w\` works only when there is one error value to check against.

## How Create uses the counter

\`Create\` owns the next code. Two callers must not take the same counter number.

\`Create\` does four steps under one write lock. It checks \`byTarget\`. It encodes the counter. It stores the link. It returns the link. One lock keeps the no-repeat check and the counter correct at the same time.`,
    exercise: `Build the memory store. Make one long URL return one short code.

1. Build \`MemoryStore\` with \`links map[string]Link\`, \`byTarget map[string]string\`, a \`next int64\` counter, and a \`sync.RWMutex\`.
2. Make \`Save\` return \`ErrDuplicate\` for an existing code. Make \`Get\` return \`ErrNotFound\` for a missing code. Make \`AddClick\` add one to \`Clicks\`.
3. Write \`Create(target string) Link\`. Return the stored link if the target is in \`byTarget\`. Otherwise encode the counter, add one to the counter, and store the new link.
4. Create \`https://go.dev/learn\`, \`https://go.dev/blog\`, then \`https://go.dev/learn\` again.
5. Add three clicks to code \`0\`. Print the stored count. Print two lookups and one miss.

\`\`\`
Expected output:
create https://go.dev/learn -> 0
create https://go.dev/blog -> 1
create https://go.dev/learn -> 0
stored: 2
get 0 -> https://go.dev/learn clicks=3
get 1 -> https://go.dev/blog clicks=0
get zz -> not found
\`\`\``,
    hints: [
      "Check `byTarget` before you use the counter. If the target is in the map, return the stored link.",
      "Lock each method at the top. Use `s.mu.Lock()` and `defer s.mu.Unlock()` for writes. Use `s.mu.RLock()` and `defer s.mu.RUnlock()` for `Get`.",
      "Print the miss with `fmt.Println(\"get zz ->\", err)`. This prints `get zz -> not found` because the error text is `not found`.",
    ],
    keyTakeaway: "Check the target in `byTarget` first, and do the lookup, encode, and write under one lock so one long URL has one code.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"sync"
	"time"
)

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{
		links:    make(map[string]Link),
		byTarget: make(map[string]string),
	}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	// TODO: reject a code that already exists with ErrDuplicate.
	s.links[l.Code] = l
	s.byTarget[l.Target] = l.Code
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	// TODO: return ErrNotFound when the code is missing.
	return s.links[code], nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l := s.links[code]
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	// TODO: reuse the code when the target is already stored.
	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

func (s *MemoryStore) Len() int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return len(s.links)
}

func main() {
	store := NewMemoryStore()

	for _, target := range []string{
		"https://go.dev/learn",
		"https://go.dev/blog",
		"https://go.dev/learn",
	} {
		l := store.Create(target)
		fmt.Printf("create %s -> %s\\n", target, l.Code)
	}

	for i := 0; i < 3; i++ {
		store.AddClick("0")
	}

	fmt.Println("stored:", store.Len())

	l0, _ := store.Get("0")
	fmt.Printf("get 0 -> %s clicks=%d\\n", l0.Target, l0.Clicks)

	l1, _ := store.Get("1")
	fmt.Printf("get 1 -> %s clicks=%d\\n", l1.Target, l1.Clicks)

	_, err := store.Get("zz")
	fmt.Println("get zz ->", err)
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"sync"
	"time"
)

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{
		links:    make(map[string]Link),
		byTarget: make(map[string]string),
	}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	if _, seen := s.byTarget[l.Target]; !seen {
		s.byTarget[l.Target] = l.Code
	}
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	if code, ok := s.byTarget[target]; ok {
		return s.links[code]
	}

	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

func (s *MemoryStore) Len() int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return len(s.links)
}

func main() {
	store := NewMemoryStore()

	for _, target := range []string{
		"https://go.dev/learn",
		"https://go.dev/blog",
		"https://go.dev/learn",
	} {
		l := store.Create(target)
		fmt.Printf("create %s -> %s\\n", target, l.Code)
	}

	for i := 0; i < 3; i++ {
		store.AddClick("0")
	}

	fmt.Println("stored:", store.Len())

	l0, _ := store.Get("0")
	fmt.Printf("get 0 -> %s clicks=%d\\n", l0.Target, l0.Clicks)

	l1, _ := store.Get("1")
	fmt.Printf("get 1 -> %s clicks=%d\\n", l1.Target, l1.Clicks)

	_, err := store.Get("zz")
	fmt.Println("get zz ->", err)
}
`,
    tests: [
      {
        id: "t1",
        description: "Dedupes the repeated target and answers both lookups",
        type: "stdout_exact",
        expected: `create https://go.dev/learn -> 0
create https://go.dev/blog -> 1
create https://go.dev/learn -> 0
stored: 2
get 0 -> https://go.dev/learn clicks=3
get 1 -> https://go.dev/blog clicks=0
get zz -> not found`,
      },
      {
        id: "t2",
        description: "Reports a missing code as not found",
        type: "stdout_contains",
        expected: `get zz -> not found`,
      },
    ],
  },
  {
    id: "33-04",
    moduleId: "33-build-a-url-shortener",
    title: "Create a Short Link",
    slug: "create-a-short-link",
    explanationMarkdown: `# Create a Short Link

The create handler makes a short link from an HTTP request. It reads JSON from the request body. It checks the target URL. It saves the link in the store. It sends a JSON response with a status code.

## How to read the JSON body

\`\`\`go
var req createRequest
if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
	// 400
}
\`\`\`

\`json.NewDecoder\` reads the body as a stream. A stream is data that arrives piece by piece. You do not need \`ReadAll\`. You do not need to guess the body size. The decoder rejects extra data after the JSON value. \`json.Unmarshal\` on a buffered body accepts that extra data with no error.

Use a separate type for the request and a separate type for the response. Do not reuse \`Link\` for both. \`Link\` has \`Clicks\` and \`CreatedAt\`. Clients do not need those fields.

## What status code to send

| Status | When | Body |
| :--- | :--- | :--- |
| 201 | Link created, or link already existed | \`{"code":...,"target":...}\` |
| 400 | JSON cannot be read, target is empty, or scheme is wrong | \`{"error":...}\` |
| 409 | The requested alias is already used | \`{"error":...}\` |

Use 201 for success. A new resource now exists. If the same target already has a code, return that code with 201. Do not use 201 in one case and 200 in the other case. The client then always expects 201 for success.

400 means the request is wrong. The same request will fail every time, no matter how often the client retries it. 409 means the request is well formed but clashes with data the server holds. A different alias will work.

> **Why it matters:** a wrong status code is a bug that a browser test does not catch. Clients retry 500s. Clients alert on 400s. Clients pass 409s to the user. Send the right status code the first time.

## How to check the target

A target with only spaces is not a URL. Run \`strings.TrimSpace\` first. Then compare the target to the empty string. If you skip this step, a target with spaces goes into the store.

Check the scheme next. The scheme is the part before \`://\`, such as \`https\`. Accept only \`http://\` and \`https://\`. A shortener that accepts \`javascript:\` or \`data:\` URLs redirects the browser to a script. Two prefix checks block those URLs.

## How to test with httptest

\`httptest.NewRecorder\` makes a fake \`ResponseWriter\`. A \`ResponseWriter\` is the object a handler writes its response to. \`httptest.NewRequest\` builds a request from a string. You need no port. You need no goroutine. You need no cleanup step.

This lesson has seven cases: success, broken JSON, empty target, bad scheme, alias, duplicate alias, and repeat target. Seven real HTTP round trips need a running server. Seven recorders need only the test process.

Build the response from a struct with \`json.Marshal\`. Do not build JSON with \`fmt.Sprintf\`. \`json.Marshal\` escapes special characters correctly. It writes struct fields in declaration order. It does not make invalid JSON for an odd value. The recorder body is a \`*bytes.Buffer\`, so \`rec.Body.String()\` is the exact text the client reads.`,
    exercise: `Write the create handler. Give each case the status code from the table.

1. Define \`createRequest\` with \`target\` and \`alias\`. Define \`createResponse\` with \`code\` and \`target\`.
2. Register \`POST /links\` on a \`http.ServeMux\`. Route it to \`createLink\`.
3. Send 400 for JSON that cannot be read. Send 400 for an empty target. Send 400 for a target that does not start with \`http\` or \`https\`. Send 409 when the alias is already used.
4. Send 201 with \`{"code":...,"target":...}\` on success. Return the existing code when the same target is posted again.
5. Send the seven requests below through \`httptest\`. Print \`<label> <status> <body>\` for each request.

\`\`\`
Expected output:
valid 201 {"code":"0","target":"https://go.dev/learn"}
bad json 400 {"error":"invalid json"}
no target 400 {"error":"target is required"}
bad scheme 400 {"error":"target must be an http or https URL"}
alias 201 {"code":"promo","target":"https://go.dev/pro"}
dup alias 409 {"error":"alias taken"}
same target 201 {"code":"0","target":"https://go.dev/learn"}
\`\`\``,
    hints: [
      "Decode the body into a request struct with `json.NewDecoder(r.Body).Decode(&req)`. Send 400 as soon as it returns an error.",
      "Write one helper that sets the content type, calls `WriteHeader(status)`, and writes the marshalled body. Each case then needs one line.",
      "Use `if err := a.store.Save(l); errors.Is(err, ErrDuplicate)` for the conflict case. Send `http.StatusConflict` with `{\"error\":\"alias taken\"}`.",
    ],
    keyTakeaway: "Read the JSON body, trim and check the target, then send 201, 400, or 409, because clients act on the status code.",
    starterCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: map[string]Link{}, byTarget: map[string]string{}}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	if _, seen := s.byTarget[l.Target]; !seen {
		s.byTarget[l.Target] = l.Code
	}
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	if code, ok := s.byTarget[target]; ok {
		return s.links[code]
	}
	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

type createRequest struct {
	Target string \`json:"target"\`
	Alias  string \`json:"alias"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

type api struct {
	store *MemoryStore
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (a *api) createLink(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	// TODO: validate the target and honour the alias.
	l := a.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/links", a.createLink)

	post := func(body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodPost, "/links", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		return rec
	}

	show := func(label string, rec *httptest.ResponseRecorder) {
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}

	show("valid", post(\`{"target":"https://go.dev/learn"}\`))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: map[string]Link{}, byTarget: map[string]string{}}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	if _, seen := s.byTarget[l.Target]; !seen {
		s.byTarget[l.Target] = l.Code
	}
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	if code, ok := s.byTarget[target]; ok {
		return s.links[code]
	}
	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

type createRequest struct {
	Target string \`json:"target"\`
	Alias  string \`json:"alias"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

type api struct {
	store *MemoryStore
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (a *api) createLink(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	req.Target = strings.TrimSpace(req.Target)
	if req.Target == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "target is required"})
		return
	}
	if !strings.HasPrefix(req.Target, "http://") && !strings.HasPrefix(req.Target, "https://") {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "target must be an http or https URL"})
		return
	}

	if req.Alias != "" {
		l := Link{Code: req.Alias, Target: req.Target}
		if err := a.store.Save(l); err != nil {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "alias taken"})
			return
		}
		writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
		return
	}

	l := a.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/links", a.createLink)

	post := func(body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodPost, "/links", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		return rec
	}

	show := func(label string, rec *httptest.ResponseRecorder) {
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}

	show("valid", post(\`{"target":"https://go.dev/learn"}\`))
	show("bad json", post(\`{"target":\`))
	show("no target", post(\`{"target":"   "}\`))
	show("bad scheme", post(\`{"target":"ftp://go.dev"}\`))
	show("alias", post(\`{"target":"https://go.dev/pro","alias":"promo"}\`))
	show("dup alias", post(\`{"target":"https://go.dev/other","alias":"promo"}\`))
	show("same target", post(\`{"target":"https://go.dev/learn"}\`))
}
`,
    tests: [
      {
        id: "t1",
        description: "Answers 201, 400, and 409 across the seven requests",
        type: "stdout_exact",
        expected: `valid 201 {"code":"0","target":"https://go.dev/learn"}
bad json 400 {"error":"invalid json"}
no target 400 {"error":"target is required"}
bad scheme 400 {"error":"target must be an http or https URL"}
alias 201 {"code":"promo","target":"https://go.dev/pro"}
dup alias 409 {"error":"alias taken"}
same target 201 {"code":"0","target":"https://go.dev/learn"}`,
      },
      {
        id: "t2",
        description: "Rejects the duplicate alias with 409",
        type: "stdout_contains",
        expected: `dup alias 409`,
      },
    ],
  },
  {
    id: "33-05",
    moduleId: "33-build-a-url-shortener",
    title: "Redirect and Status Codes",
    slug: "redirect-and-status-codes",
    explanationMarkdown: `# Redirect and Status Codes

The redirect handler sends the browser from a short code to the long URL. The browser sends \`GET /0\`. The handler sends a status code and a \`Location\` header. It does not send a page of HTML.

## When to use 302 and when to use 301

| Code | Name | Means |
| :--- | :--- | :--- |
| 301 | Moved Permanently | The target never changes. Cache this answer. |
| 302 | Found | The target may change. Ask again next time. |

Both codes send the browser to the target today. They differ in what browsers and CDNs remember. A CDN is a network of servers that store copies of responses near users. Browsers cache a 301 response hard. Some keep it for months. Some clients keep it across restarts. If you later need to point that link at a new target, you cannot do it for those clients.

Use 302 as the default. Use 301 only for links you control forever. An example is a documentation alias that must keep working after a product rename.

> **Gotcha:** set the \`Location\` header before \`WriteHeader\`. After \`WriteHeader\` writes the status line, headers cannot change. The redirect then has no \`Location\` and goes nowhere.

## How the redirect handler works

1. Read the code from the path.
2. Load the link from the store.
3. If the code is missing, send 404.
4. If the link is expired, send 410.
5. Otherwise set \`Location\` and write the status.

410 Gone is not the same as 404 Not Found. 404 means the server has never had this code. The user may have typed it wrong. 410 means the code existed and is now gone. That is true for an expired link. Search engines treat 410 as a signal to remove the page.

## When to count a click

Run \`AddClick\` after you load the link and before you redirect. If \`AddClick\` fails, log the error and still redirect. A click counter is not worth a broken link.

Check expiry first. Then count the click. An expired link sends 410. It sends no user to the target. It must not add a click.

## How to use http.Redirect

\`http.Redirect(w, r, target, code)\` does all of the steps in one call. For most services, this is the right function. The exercise sets the header by hand. You then see the two parts: the \`Location\` header and the status code. You also pick the status code yourself.

After you write it by hand, \`http.Redirect\` is plain code. It sets a header. It writes a status. You know why both parts matter.

This lesson reads the code with \`strings.TrimPrefix(r.URL.Path, "/")\`. Go 1.22 route patterns can read the code with \`r.PathValue\`. That is a good choice for a new project. The prefix version runs on every Go version. It also keeps this lesson about status codes, not routing syntax.`,
    exercise: `Write the redirect handler. Send the right status code for each case.

1. Build \`Redirector\` with \`Store *MemoryStore\`, \`Now func() time.Time\`, and \`Permanent bool\`.
2. Read the code from the path. Load the link. Send 404 when the store returns \`ErrNotFound\`.
3. Send 410 when \`ExpiresAt\` is set and is not in the future.
4. Send 301 when \`Permanent\` is true. Send 302 otherwise. Always set \`Location\` before you write the status.
5. Count the click. Run the four requests below through \`httptest\`. Print \`<label> <status> location=<value>\` for each request.

\`\`\`
Expected output:
short     302 location=https://go.dev/learn
permanent 301 location=https://go.dev/blog
unknown   404 location=
expired   410 location=
\`\`\``,
    hints: [
      "Compare times with `rd.Now().Before(l.ExpiresAt)`. A zero `ExpiresAt` means the link never expires, so check `IsZero()` first.",
      "Set the header first with `w.Header().Set(\"Location\", l.Target)`. Write the status second with `w.WriteHeader(status)`.",
      "Use `status := http.StatusFound; if rd.Permanent { status = http.StatusMovedPermanently }` to pick the status.",
    ],
    keyTakeaway: "Use 302 unless the target never changes, set `Location` before the status, send 404 for a missing code, and send 410 for an expired link.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")
var ErrExpired = errors.New("expired")

type MemoryStore struct {
	mu    sync.RWMutex
	links map[string]Link
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: make(map[string]Link)}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

type Redirector struct {
	Store     *MemoryStore
	Now       func() time.Time
	Permanent bool
}

func (rd *Redirector) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimPrefix(r.URL.Path, "/")
	l, _ := rd.Store.Get(code)

	// TODO: answer 404 for ErrNotFound and 410 for an expired link.
	// TODO: choose 301 or 302 from rd.Permanent.

	rd.Store.AddClick(code)
	w.Header().Set("Location", l.Target)
	w.WriteHeader(http.StatusFound)
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	store := NewMemoryStore()
	store.Save(Link{Code: "0", Target: "https://go.dev/learn"})
	store.Save(Link{Code: "promo", Target: "https://go.dev/blog"})
	store.Save(Link{Code: "old", Target: "https://go.dev/old", ExpiresAt: now.Add(-time.Hour)})

	normal := &Redirector{Store: store, Now: clock}
	pinned := &Redirector{Store: store, Now: clock, Permanent: true}

	show := func(label string, h http.Handler, path string) {
		req := httptest.NewRequest(http.MethodGet, path, nil)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		fmt.Printf("%-9s %d location=%s\\n", label, rec.Code, rec.Header().Get("Location"))
	}

	show("short", normal, "/0")
	show("permanent", pinned, "/promo")
	show("unknown", normal, "/zz")
	show("expired", normal, "/old")
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")
var ErrExpired = errors.New("expired")

type MemoryStore struct {
	mu    sync.RWMutex
	links map[string]Link
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: make(map[string]Link)}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

type Redirector struct {
	Store     *MemoryStore
	Now       func() time.Time
	Permanent bool
}

func (rd *Redirector) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimPrefix(r.URL.Path, "/")

	l, err := rd.Store.Get(code)
	if errors.Is(err, ErrNotFound) {
		http.Error(w, "link not found", http.StatusNotFound)
		return
	}
	if err != nil {
		http.Error(w, "store failed", http.StatusInternalServerError)
		return
	}

	if !l.ExpiresAt.IsZero() && !rd.Now().Before(l.ExpiresAt) {
		http.Error(w, "link expired", http.StatusGone)
		return
	}

	rd.Store.AddClick(code)

	status := http.StatusFound
	if rd.Permanent {
		status = http.StatusMovedPermanently
	}

	w.Header().Set("Location", l.Target)
	w.WriteHeader(status)
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	store := NewMemoryStore()
	store.Save(Link{Code: "0", Target: "https://go.dev/learn"})
	store.Save(Link{Code: "promo", Target: "https://go.dev/blog"})
	store.Save(Link{Code: "old", Target: "https://go.dev/old", ExpiresAt: now.Add(-time.Hour)})

	normal := &Redirector{Store: store, Now: clock}
	pinned := &Redirector{Store: store, Now: clock, Permanent: true}

	show := func(label string, h http.Handler, path string) {
		req := httptest.NewRequest(http.MethodGet, path, nil)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		fmt.Printf("%-9s %d location=%s\\n", label, rec.Code, rec.Header().Get("Location"))
	}

	show("short", normal, "/0")
	show("permanent", pinned, "/promo")
	show("unknown", normal, "/zz")
	show("expired", normal, "/old")
}
`,
    tests: [
      {
        id: "t1",
        description: "Redirects with 302, 301, 404, and 410",
        type: "stdout_exact",
        expected: `short     302 location=https://go.dev/learn
permanent 301 location=https://go.dev/blog
unknown   404 location=
expired   410 location=`,
      },
      {
        id: "t2",
        description: "Answers an expired link with 410",
        type: "stdout_contains",
        expected: `expired   410`,
      },
    ],
  },
  {
    id: "33-06",
    moduleId: "33-build-a-url-shortener",
    title: "Custom Aliases and Validation",
    slug: "custom-aliases-and-validation",
    explanationMarkdown: `# Custom Aliases and Validation

A custom alias is a short code that the user chooses. For example, \`go.example/promo\` instead of \`go.example/7f\`. The alias comes from user input. Validation means checking that user input follows your rules.

## What an alias is

The alias becomes part of a URL. It is one part of the path, after the domain name.

Some characters cause problems in a URL:

- Spaces break links.
- Slashes create new routes.
- Dots climb directories in some stacks.
- Unicode characters can look identical on screen but be different characters. This lets one word copy the look of another word.

## Allowed characters in an alias

Use one pattern to check the alias. A pattern, also called a regular expression or regex, is text that checks if a string matches a shape.

\`\`\`go
^[a-zA-Z0-9_-]{3,32}$
\`\`\`

This pattern allows letters, digits, underscore, and hyphen. It allows 3 to 32 characters. The minimum of 3 stops a user from claiming \`go\`. The maximum of 32 keeps the table predictable. The pattern anchors both ends with \`^\` and \`$\`. Without anchors, \`promo?x=1\` passes the check.

> **Rule of thumb:** Use an allow list, never a deny list. An allow list is a list of characters that are allowed. A deny list is a list of characters that are blocked. You cannot list every bad character. The one you miss is the one that gets used.

## Reserved words

Some words are reserved. A reserved word is a word that users cannot use as an alias.

The reserved words are \`api\`, \`admin\`, \`links\`, \`health\`, and \`static\`. These words collide with a route you may add later. They can also copy the operator, the person who runs the service.

Keep the reserved words in one list. Compare in lowercase. Reject a reserved word with a clear message.

Lowercase the word before you compare it. This catches \`Admin\` and \`ADMIN\` too. The alias itself can keep its case. The check cannot be case sensitive. Case sensitive means \`Admin\` and \`admin\` count as different.

## What status 422 means

Status 400 means the request is unreadable. The server cannot read it.

Status 422 means the server read the request, but a field broke a rule.

A form uses this difference. On 422, the form highlights the field that broke a rule. On 400, the form shows a generic failure message.

Return errors keyed by field. Keyed by field means each error has the field name as its key.

\`\`\`json
{"errors":{"alias":"this word is reserved"}}
\`\`\`

A map gives you this shape. A map is a collection of key and value pairs. \`json.Marshal\` sorts map keys. So the output is stable in tests.

Collect every error. Do not stop at the first error. The user then fixes all errors in one round trip. A round trip is one request and one response.

## How to validate before you save

Run cheap checks first. A regex check is cheaper than a map write. A rejected alias should never reach the store.

Put validation in its own function. The function takes the request. It returns the error map. The handler then does three steps: decode, validate, branch.

Branch means: if there are errors, return the errors. If there are no errors, continue.

Tests use the same function. A validator is a pure function. A pure function uses only its input and returns only its output. You can check twenty aliases with a validator. You do not need an HTTP request for each check.

Validate the target and the alias in the same pass. A pass is one run through the checks. A request with a broken target and a reserved alias returns both keys. The client learns everything at once.

Early returns are easier to write. They are worse to use. An early return stops at the first error and hides the rest.`,
    exercise: `Write validation for the target and the alias.

1. Write \`validate(req createRequest) map[string]string\`. Check the target and the alias. Put each error in the map under its field name.
2. Check the target. The target must be present. The target must start with \`http://\` or \`https://\`. Use the message \`target is required\` when the target is empty. Use the message \`target must start with http:// or https://\` when the target does not start with \`http://\` or \`https://\`.
3. Check the alias. The alias is optional. When the alias is set, it must match \`^[a-zA-Z0-9_-]{3,32}$\`. Use the message \`must be 3 to 32 characters of letters, digits, _ or -\` when it does not match.
4. Reject reserved words. Compare in lowercase, so the check does not depend on case. Use the message \`this word is reserved\`. The reserved words are \`api\`, \`admin\`, \`links\`, \`health\`, and \`static\`.
5. Return status 422 with \`{"errors":...}\` when a check fails. Return status 201 when all checks pass. Run the five requests. Print each result as \`<label> <status> <body>\`.

\`\`\`
Expected output:
ok 201 {"code":"promo","target":"https://go.dev/pro"}
short alias 422 {"errors":{"alias":"must be 3 to 32 characters of letters, digits, _ or -"}}
reserved 422 {"errors":{"alias":"this word is reserved"}}
bad target 422 {"errors":{"target":"target must start with http:// or https://"}}
both 422 {"errors":{"alias":"must be 3 to 32 characters of letters, digits, _ or -","target":"target is required"}}
\`\`\``,
    hints: [
      "Use `regexp.MustCompile` to compile the pattern once at package level. Then call `MatchString(alias)` on it to check the alias.",
      "Use `strings.ToLower(alias)` to lowercase the alias before you look it up in the reserved map. Keep the map as `map[string]bool`.",
      "Return the map even when it is empty. In the handler, branch with `if len(errs) > 0 { writeJSON(w, http.StatusUnprocessableEntity, map[string]any{\"errors\": errs}) }`.",
    ],
    keyTakeaway: "Check every field from user input with one anchored allow list, and return 422 with errors keyed by field so the client knows what to fix.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

var ErrDuplicate = fmt.Errorf("duplicate")

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu    sync.RWMutex
	links map[string]Link
	next  int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: make(map[string]Link)}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	return l
}

type createRequest struct {
	Target string \`json:"target"\`
	Alias  string \`json:"alias"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

var aliasRe = regexp.MustCompile(\`^[a-zA-Z0-9_-]{3,32}$\`)

var reserved = map[string]bool{
	"api":    true,
	"admin":  true,
	"links":  true,
	"health": true,
	"static": true,
}

func validate(req createRequest) map[string]string {
	errs := map[string]string{}

	// TODO: check the target and the alias, and fill errs.

	return errs
}

type api struct {
	store *MemoryStore
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (a *api) createLink(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	req.Target = strings.TrimSpace(req.Target)

	// TODO: validate, answer 422, then honour the alias.

	l := a.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/links", a.createLink)

	post := func(label, body string) {
		req := httptest.NewRequest(http.MethodPost, "/links", strings.NewReader(body))
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}

	post("ok", \`{"target":"https://go.dev/pro","alias":"promo"}\`)
	post("short alias", \`{"target":"https://go.dev/docs","alias":"ab"}\`)
	post("reserved", \`{"target":"https://go.dev/docs","alias":"Admin"}\`)
	post("bad target", \`{"target":"ftp://go.dev","alias":"docs"}\`)
	post("both", \`{"target":"","alias":"ab"}\`)
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

var ErrDuplicate = fmt.Errorf("duplicate")

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu    sync.RWMutex
	links map[string]Link
	next  int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: make(map[string]Link)}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	return l
}

type createRequest struct {
	Target string \`json:"target"\`
	Alias  string \`json:"alias"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

var aliasRe = regexp.MustCompile(\`^[a-zA-Z0-9_-]{3,32}$\`)

var reserved = map[string]bool{
	"api":    true,
	"admin":  true,
	"links":  true,
	"health": true,
	"static": true,
}

func validate(req createRequest) map[string]string {
	errs := map[string]string{}

	if req.Target == "" {
		errs["target"] = "target is required"
	} else if !strings.HasPrefix(req.Target, "http://") && !strings.HasPrefix(req.Target, "https://") {
		errs["target"] = "target must start with http:// or https://"
	}

	if req.Alias != "" {
		if !aliasRe.MatchString(req.Alias) {
			errs["alias"] = "must be 3 to 32 characters of letters, digits, _ or -"
		} else if reserved[strings.ToLower(req.Alias)] {
			errs["alias"] = "this word is reserved"
		}
	}

	return errs
}

type api struct {
	store *MemoryStore
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (a *api) createLink(w http.ResponseWriter, r *http.Request) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	req.Target = strings.TrimSpace(req.Target)

	if errs := validate(req); len(errs) > 0 {
		writeJSON(w, http.StatusUnprocessableEntity, map[string]any{"errors": errs})
		return
	}

	if req.Alias != "" {
		l := Link{Code: req.Alias, Target: req.Target}
		if err := a.store.Save(l); err != nil {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "alias taken"})
			return
		}
		writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
		return
	}

	l := a.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func main() {
	a := &api{store: NewMemoryStore()}
	mux := http.NewServeMux()
	mux.HandleFunc("/links", a.createLink)

	post := func(label, body string) {
		req := httptest.NewRequest(http.MethodPost, "/links", strings.NewReader(body))
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		fmt.Printf("%s %d %s\\n", label, rec.Code, strings.TrimSpace(rec.Body.String()))
	}

	post("ok", \`{"target":"https://go.dev/pro","alias":"promo"}\`)
	post("short alias", \`{"target":"https://go.dev/docs","alias":"ab"}\`)
	post("reserved", \`{"target":"https://go.dev/docs","alias":"Admin"}\`)
	post("bad target", \`{"target":"ftp://go.dev","alias":"docs"}\`)
	post("both", \`{"target":"","alias":"ab"}\`)
}
`,
    tests: [
      {
        id: "t1",
        description: "Rejects short, reserved, and malformed aliases with 422",
        type: "stdout_exact",
        expected: `ok 201 {"code":"promo","target":"https://go.dev/pro"}
short alias 422 {"errors":{"alias":"must be 3 to 32 characters of letters, digits, _ or -"}}
reserved 422 {"errors":{"alias":"this word is reserved"}}
bad target 422 {"errors":{"target":"target must start with http:// or https://"}}
both 422 {"errors":{"alias":"must be 3 to 32 characters of letters, digits, _ or -","target":"target is required"}}`,
      },
      {
        id: "t2",
        description: "Returns errors keyed by field",
        type: "stdout_contains",
        expected: `"errors":{"alias"`,
      },
    ],
  },
  {
    id: "33-07",
    moduleId: "33-build-a-url-shortener",
    title: "Expiry and Cleanup",
    slug: "expiry-and-cleanup",
    explanationMarkdown: `# Expiry and Cleanup

Expiry means a link stops working after a set time. Cleanup means deleting expired links from the store. This lesson adds an expiry check on read, and a cleanup function that deletes expired links.

## What zero time means

A link that never expires can be shared by mistake. For example, a user can share a private document link by mistake. Expiry stops that link after its deadline. Cleanup also keeps the table small, if something actually deletes the rows.

In Go, the zero value of \`time.Time\` is a real time value. It is not nil. In this lesson, a zero \`ExpiresAt\` means the link never expires.

Check for the zero value with \`IsZero()\`:

\`\`\`go
if l.ExpiresAt.IsZero() {
	return false
}
return !s.now().Before(l.ExpiresAt)
\`\`\`

The last line means this: a link is expired when now is not before the deadline.

Write this check once. Name it \`isExpired\`. Call \`isExpired\` everywhere you need the check.

Do not copy the check inline in many places. Each copy is a chance to drop a \`!\`. That bug makes links never expire. It can also make links die on creation.

> **Gotcha:** Calling \`time.Now()\` inside the store makes tests flaky. A flaky test passes and fails with no code change. It also makes every output different. Take a \`now func() time.Time\` instead. Give the store a fixed clock in tests. A fixed clock always returns the same time until the test moves it.

## How to check expiry when a link is read

Check expiry on the read path. The read path is the code that runs when a user opens a link.

An expired record returns \`ErrExpired\`. It returns this error even if the sweeper has not run. The sweeper is the cleanup code that deletes expired links.

The check makes the answer correct. The cleanup schedule does not make the answer correct.

You may also delete the row during the read. Keep the expiry check either way.

Cleanup is about space. It keeps the store small. Correctness is about the answer. It decides if a link works.

If you mix the two, a link works until the sweeper runs. The sweeper may run late. Then an expired link still works for too long.

## How the sweeper deletes expired links

The sweeper is a second loop. It runs slowly, on a timer. A ticker is a timer that fires at a set interval.

\`\`\`go
for code, l := range s.links {
	if s.isExpired(l) {
		delete(s.links, code)
		removed++
	}
}
\`\`\`

The sweeper runs on a ticker. It takes the write lock. The write lock blocks other writes while the sweeper runs. It removes every link past its deadline.

Return the count of removed links. A log line can then show if the sweeper removed anything.

In production, the sweeper is one goroutine started at boot. A goroutine is a Go function that runs on its own, apart from the main code. The sweeper interval is far longer than a request. A request is one HTTP call.

In the exercise, you call \`Sweep()\` once. You move the clock forward first. This runs the same code with no waiting.

## Use one clock everywhere

The handler, the store, and the sweeper all ask the same injected function for the time. Injected means you pass the function in from outside.

If one of them calls \`time.Now()\` directly, the answers can differ. A link can be expired for the reader and alive for the sweeper in the same second.

Use one source of time. Then every part gives the same answer.

Deleting an expired row and rejecting it with status 410 must look the same from outside. Status 410 means the link is gone.

The sweeper only makes the store smaller. It frees codes for reuse.

If removing a row changes an answer, the read path trusted the sweeper to do its job. That trust breaks the first time the sweeper is late.`,
    exercise: `Add expiry and cleanup to links.

1. Build \`MemoryStore\` with a \`now func() time.Time\` field. Write a constructor that takes the clock.
2. Add \`isExpired(l Link) bool\`. Return false for a zero \`ExpiresAt\`. Return true when \`now\` is no longer before the deadline.
3. Make \`Get\` return \`ErrExpired\` for an expired record. Check expiry before you return the link.
4. Write \`Sweep() int\`. Take the write lock. Delete every expired record. Return how many records you removed.
5. Store four links. Read the live link and one expired link. Print the count before the sweep, the count the sweep removed, and the count after the sweep.

\`\`\`
Expected output:
live 1 -> https://go.dev/blog
expired 3 -> expired
before sweep: 4
sweep removed: 2
after sweep: 2
\`\`\``,
    hints: [
      "Use `!s.now().Before(l.ExpiresAt)` to compare. This is true when the deadline has passed. It is also true when now is exactly the deadline.",
      "Check `l.ExpiresAt.IsZero()` before you compare times. In `Get`, return the sentinel error with `return Link{}, ErrExpired` for an expired record. A sentinel error is a named error value that callers check for.",
      "In `Sweep`, take `s.mu.Lock()`. Range over the map. Call `delete(s.links, code)` for each expired entry. Increase a counter for each deletion, and return that counter.",
    ],
    keyTakeaway: "Pass a clock into the store, treat a zero `ExpiresAt` as never expires, and check expiry on every read so the answer is correct before cleanup runs.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")
var ErrExpired = errors.New("expired")

type MemoryStore struct {
	mu    sync.RWMutex
	links map[string]Link
	now   func() time.Time
}

func NewMemoryStore(now func() time.Time) *MemoryStore {
	return &MemoryStore{links: make(map[string]Link), now: now}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	return nil
}

func (s *MemoryStore) isExpired(l Link) bool {
	// TODO: a zero ExpiresAt never expires.
	return false
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}

	// TODO: return ErrExpired when the record is past its deadline.
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Sweep() int {
	s.mu.Lock()
	defer s.mu.Unlock()

	// TODO: delete every expired record and return how many were removed.
	return 0
}

func (s *MemoryStore) Len() int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return len(s.links)
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	store := NewMemoryStore(clock)
	store.Save(Link{Code: "0", Target: "https://go.dev/learn"})
	store.Save(Link{Code: "1", Target: "https://go.dev/blog", ExpiresAt: now.Add(time.Hour)})
	store.Save(Link{Code: "2", Target: "https://go.dev/old", ExpiresAt: now.Add(-time.Minute)})
	store.Save(Link{Code: "3", Target: "https://go.dev/older", ExpiresAt: now.Add(-2 * time.Minute)})

	live, _ := store.Get("1")
	fmt.Println("live 1 ->", live.Target)

	_, err := store.Get("3")
	fmt.Println("expired 3 ->", err)

	fmt.Println("before sweep:", store.Len())
	fmt.Println("sweep removed:", store.Sweep())
	fmt.Println("after sweep:", store.Len())
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")
var ErrExpired = errors.New("expired")

type MemoryStore struct {
	mu    sync.RWMutex
	links map[string]Link
	now   func() time.Time
}

func NewMemoryStore(now func() time.Time) *MemoryStore {
	return &MemoryStore{links: make(map[string]Link), now: now}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	return nil
}

func (s *MemoryStore) isExpired(l Link) bool {
	if l.ExpiresAt.IsZero() {
		return false
	}
	return !s.now().Before(l.ExpiresAt)
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}
	if s.isExpired(l) {
		return Link{}, ErrExpired
	}
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Sweep() int {
	s.mu.Lock()
	defer s.mu.Unlock()

	removed := 0
	for code, l := range s.links {
		if s.isExpired(l) {
			delete(s.links, code)
			removed++
		}
	}
	return removed
}

func (s *MemoryStore) Len() int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return len(s.links)
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	store := NewMemoryStore(clock)
	store.Save(Link{Code: "0", Target: "https://go.dev/learn"})
	store.Save(Link{Code: "1", Target: "https://go.dev/blog", ExpiresAt: now.Add(time.Hour)})
	store.Save(Link{Code: "2", Target: "https://go.dev/old", ExpiresAt: now.Add(-time.Minute)})
	store.Save(Link{Code: "3", Target: "https://go.dev/older", ExpiresAt: now.Add(-2 * time.Minute)})

	live, _ := store.Get("1")
	fmt.Println("live 1 ->", live.Target)

	_, err := store.Get("3")
	fmt.Println("expired 3 ->", err)

	fmt.Println("before sweep:", store.Len())
	fmt.Println("sweep removed:", store.Sweep())
	fmt.Println("after sweep:", store.Len())
}
`,
    tests: [
      {
        id: "t1",
        description: "Expires on read and removes expired rows in a sweep",
        type: "stdout_exact",
        expected: `live 1 -> https://go.dev/blog
expired 3 -> expired
before sweep: 4
sweep removed: 2
after sweep: 2`,
      },
      {
        id: "t2",
        description: "Removes both expired links",
        type: "stdout_contains",
        expected: `sweep removed: 2`,
      },
    ],
  },
  {
    id: "33-08",
    moduleId: "33-build-a-url-shortener",
    title: "Click Counting Without Losing Writes",
    slug: "click-counting-without-losing-writes",
    explanationMarkdown: `# Click Counting Without Losing Writes

A lost update happens when two requests change the same counter at the same time. The counter goes up by one, not by two. One update is lost.

## How a lost update happens

Concurrency means code runs at the same time in more than one goroutine. A goroutine is a Go function that runs on its own.

A read-modify-write is three steps. First the code reads a value. Then it changes the value. Then it writes the value back.

\`\`\`go
n := link.Clicks   // both readers see 7
n = n + 1          // both compute 8
link.Clicks = n    // both write 8
\`\`\`

Each line is fine on its own. Together they lose an update. The second writer never saw the first writer's result. Both writers read 7. Both compute 8. Both write 8.

Under load, you do not lose one click. You lose a share of the clicks. The number still looks plausible. Nobody notices the missing clicks.

The exercise starts with this order of steps on one goroutine. One goroutine means no timing and no luck are involved. You get the same answer on every run.

## How a mutex prevents a lost update

A mutex is a lock. Only one goroutine holds the lock at a time. Other goroutines wait.

\`\`\`go
c.mu.Lock()
c.n++
c.mu.Unlock()
\`\`\`

The increment sits inside the critical section. The critical section is the part that only one goroutine runs at a time. So two calls cannot overlap.

This is the right default. It is easy to read. It is easy to reason about. It is fast enough for any counter that is not in a tight hot loop. A hot loop is code that runs very often, again and again.

The cost is waiting. Every writer waits for the lock. This is true even when the writes do not interact. Interact means one write changes what another write reads.

## How atomic.Int64 prevents a lost update

\`\`\`go
var clicks atomic.Int64
clicks.Add(1)
\`\`\`

\`atomic.Int64\` comes from \`sync/atomic\`. It is a counter type from the standard library.

It does the read, the add, and the write as one indivisible step. Indivisible means the step cannot be split into parts. No lock is used. No goroutine waits. It is correct on every architecture Go supports. Architecture means the kind of computer processor.

## When to use a mutex and when to use an atomic

Use \`atomic.Int64\` when the shared value is a single number. The number must have no related fields.

Use a mutex when a click must also update another field. Examples are \`lastSeen\` or a per-country breakdown. An atomic cannot keep two fields in agreement. Agreement means both fields change together, as one result.

> **Rule of thumb:** For one integer, use an atomic. For a struct, or two values that must agree, use a mutex. A struct is a type that groups fields together.

## Check that both versions reach the same total

The mutex version and the atomic version must reach the same total. This is the test.

Ten goroutines do one hundred increments each. The answer is one thousand either way.

If the mutex version and the atomic version disagree, one of them is wrong. The total tells you which one is wrong.

> **Gotcha:** Do not print from inside the goroutines. The order of goroutines is not guaranteed. So the output changes between runs and the test flakes. Collect the results. Wait for all goroutines to finish. Then print once.

A lost update is a correctness bug. Correctness means the result is right. This bug hides. A counter that reads 9,842 instead of 10,000 looks like traffic. It does not look like a fault.

So assert on the exact total in a test. Assert means check and fail if the value is wrong. Do not trust the dashboard. A dashboard is a page that shows numbers for people to watch.

## Where else this bug happens

The same pattern shows up in services that write a lot. It happens with any read-modify-write. Examples are a balance, a stock level, and a retry budget.

The fix is the same in every case. Make the read and the write one step.`,
    exercise: `Show the lost update, then fix the counter two ways.

1. Write the lost update on one goroutine. Two readers both load the old value. Both add one. Both store the result. Print the result as \`naive: <n> (both wrote 1, one update lost)\`.
2. Add a \`Counter\` struct with a \`sync.Mutex\` field. Add an \`Inc()\` method. The method increments the counter under the lock.
3. Run 10 goroutines. Each goroutine does 100 increments. Wait for all goroutines to finish. Then print \`mutex: <total>\`.
4. Repeat step 3 with \`atomic.Int64\` and \`Add(1)\`. Then print \`atomic: <total>\`.
5. Print only after every goroutine has finished. Then all three totals are the same on every run. Deterministic means the same result on every run.

\`\`\`
Expected output:
naive: 1 (both wrote 1, one update lost)
mutex: 1000
atomic: 1000
\`\`\``,
    hints: [
      "For the naive case, use no goroutines. Two variables both read `0`. Each variable writes `1`. The second write wins.",
      "Use a `sync.WaitGroup`. Call `Add(1)` before each goroutine. Put `defer wg.Done()` inside each goroutine. Then `wg.Wait()` tells you when all goroutines are finished.",
      "Declare the atomic as `var clicks atomic.Int64`. Increment it with `clicks.Add(1)`. Read it with `clicks.Load()`.",
    ],
    keyTakeaway: "A read-modify-write loses updates because two writers can load the same old value, so put the whole operation under one lock or use an atomic for a single integer.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

type Counter struct {
	mu sync.Mutex
	n  int64
}

func (c *Counter) Inc() {
	c.mu.Lock()
	c.n++
	c.mu.Unlock()
}

func main() {
	count := 0
	a := count
	b := count
	count = a + 1
	count = b + 1
	fmt.Printf("naive: %d (both wrote 1, one update lost)\\n", count)

	const workers = 10
	const perWorker = 100

	var m Counter
	var wg sync.WaitGroup
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < perWorker; j++ {
				m.Inc()
			}
		}()
	}
	wg.Wait()
	fmt.Println("mutex:", m.n)

	// TODO: repeat the run with an atomic.Int64.
	fmt.Println("atomic:", int64(0))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

type Counter struct {
	mu sync.Mutex
	n  int64
}

func (c *Counter) Inc() {
	c.mu.Lock()
	c.n++
	c.mu.Unlock()
}

func main() {
	count := 0
	a := count
	b := count
	count = a + 1
	count = b + 1
	fmt.Printf("naive: %d (both wrote 1, one update lost)\\n", count)

	const workers = 10
	const perWorker = 100

	var m Counter
	var wg sync.WaitGroup
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < perWorker; j++ {
				m.Inc()
			}
		}()
	}
	wg.Wait()
	fmt.Println("mutex:", m.n)

	var clicks atomic.Int64
	var wg2 sync.WaitGroup
	for i := 0; i < workers; i++ {
		wg2.Add(1)
		go func() {
			defer wg2.Done()
			for j := 0; j < perWorker; j++ {
				clicks.Add(1)
			}
		}()
	}
	wg2.Wait()
	fmt.Println("atomic:", clicks.Load())
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows the lost update and fixes it with a mutex and an atomic",
        type: "stdout_exact",
        expected: `naive: 1 (both wrote 1, one update lost)
mutex: 1000
atomic: 1000`,
      },
      {
        id: "t2",
        description: "Reaches the full total with an atomic",
        type: "stdout_contains",
        expected: `atomic: 1000`,
      },
    ],
  },
  {
    id: "33-09",
    moduleId: "33-build-a-url-shortener",
    title: "Rate Limiting the Create Endpoint",
    slug: "rate-limiting-the-create-endpoint",
    explanationMarkdown: `# Rate Limiting the Create Endpoint

Rate limiting means the server rejects requests that come too fast. A token bucket is one way to rate limit. Each client has a bucket of tokens. Each request takes one token.

## Why limit the create endpoint

Redirects are cheap. A redirect only reads a link. Redirects should stay fast.

Creation writes a new row and hands out a code. Creation is the endpoint that gets abused. Abused means a script uses it in a harmful way.

A script can fill your table in a minute. Every one of those rows then has to be served forever. Rate limiting stops this.

## How a token bucket works

Each client gets a bucket. The bucket starts full.

Every request takes one token. Tokens come back at a fixed rate. Tokens come back up to the capacity. Capacity is the maximum number of tokens in the bucket.

| Field | Meaning |
| :--- | :--- |
| capacity | The largest burst allowed. A burst is many requests at once. |
| refill | Tokens added back per second. |
| tokens | Tokens left right now. |
| last | The last time the bucket was touched. Touched means a request checked the bucket. |

Two numbers per bucket and one subtraction do the work. That is the whole algorithm. An algorithm is a set of steps to solve a problem.

\`\`\`go
b.tokens += now.Sub(b.last).Seconds() * l.refill
if b.tokens > l.capacity {
	b.tokens = l.capacity
}
\`\`\`

Cap the tokens at capacity. Cap means set a maximum.

Without a cap, an idle client collects unlimited tokens. Idle means the client sends no requests for a long time. That client then gets a burst as large as its wait. A burst is many requests sent at once.

## How lazy refill works

This design uses lazy refill. Lazy refill means the bucket refills only when a request arrives. It does not refill by itself.

There is no goroutine. There is no ticker. There is no map to walk through to clean up old buckets. A ticker is a timer that fires at a set interval. A map is a collection of key and value pairs.

The bucket catches up the moment someone asks. It uses the time since \`last\`. Idle clients cost nothing. You never sweep them. Sweep means delete old buckets. This design does not need to delete them.

> **Why it matters:** A timer per client does not scale. Scale means the design still works with many clients. Ten thousand clients means ten thousand goroutines doing nothing. Lazy refill turns all of that into one line of arithmetic per request.

## What to send with status 429

Status \`429 Too Many Requests\` tells the client to back off. Back off means slow down and wait.

Status 429 alone does not tell the client how long to wait. So the client retries at once. It gets rejected again.

Add a \`Retry-After\` header. A header is a name and value pair in an HTTP response. \`Retry-After\` gives the wait time in seconds:

\`\`\`go
wait := math.Ceil((1 - b.tokens) / l.refill)
\`\`\`

Round up. Never send zero. Most clients read the header as an integer. An integer is a whole number. Zero invites the exact retry that failed.

## How to use an injected clock

Use the same rule as expiry. Inject \`now func() time.Time\`. Injected means you pass the function in from outside.

A test can then move the clock forward one second. The test checks that the next request passes.

Sleeping for one second in a test is worse. It costs one second per run. It still flakes on a loaded machine. A flaky test passes and fails with no code change.

Run the limiter first. Then decode the request. Then write to the store. Decode means read the request body and turn it into Go values.

A rejected request must not create anything. It should not cost you the parse either. Parse means decode the body. The limiter check is cheap. The body is not cheap.

That order also keeps the test honest. If the 429 path stored a link, the next valid create gets the wrong code. The failure then looks like a counter bug. It is a limiter bug instead.`,
    exercise: `Limit the create endpoint with a token bucket.

1. Build \`Limiter\` with a mutex, a \`map[string]*bucket\`, a capacity, a refill rate, and an injected clock. A mutex is a lock that only one goroutine holds at a time.
2. Write \`Allow(key string) (bool, int)\`. Refill the bucket from the elapsed time. Cap the tokens at capacity. Take one token when a token is available. Return true when you take a token.
3. When no token is available, return false. Also return the whole seconds to wait. Round the wait up. Never return a wait below one.
4. Wire the limiter into the create handler. On rejection, answer status 429 with the \`Retry-After\` header and \`{"error":"rate limited"}\`. Do this before you touch the store.
5. Use capacity 2 and one token per second. Send four creates from the same client. Move the clock forward one second before the last create.

\`\`\`
Expected output:
req-1 201 {"code":"0","target":"https://go.dev/one"}
req-2 201 {"code":"1","target":"https://go.dev/two"}
req-3 429 retry-after=1 {"error":"rate limited"}
req-4 201 {"code":"2","target":"https://go.dev/three"}
\`\`\``,
    hints: [
      "Store the last time in `last` each time the bucket is touched. Add this many tokens: `now.Sub(last).Seconds() * refill`.",
      "At the top of `Allow`, use `l.mu.Lock()` and `defer l.mu.Unlock()`. Guard means hold the lock while you change the bucket. Several clients meet at the create endpoint, so it must be safe.",
      "Calculate the wait as `int(math.Ceil((1 - b.tokens) / l.refill))`. In the rejection branch, set the header with `w.Header().Set(\"Retry-After\", strconv.Itoa(wait))` before you call `writeJSON`.",
    ],
    keyTakeaway: "Limit link creation with a token bucket that refills from the elapsed time, and answer 429 with a real `Retry-After` value so the client knows when to retry.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: map[string]Link{}, byTarget: map[string]string{}}
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	if code, ok := s.byTarget[target]; ok {
		return s.links[code]
	}
	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

type bucket struct {
	tokens float64
	last   time.Time
}

type Limiter struct {
	mu       sync.Mutex
	buckets  map[string]*bucket
	capacity float64
	refill   float64
	now      func() time.Time
}

func NewLimiter(capacity, refill float64, now func() time.Time) *Limiter {
	return &Limiter{
		buckets:  make(map[string]*bucket),
		capacity: capacity,
		refill:   refill,
		now:      now,
	}
}

func (l *Limiter) Allow(key string) (bool, int) {
	// TODO: refill the bucket from the elapsed time, then take a token.
	return true, 0
}

type createRequest struct {
	Target string \`json:"target"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

type Server struct {
	store   *MemoryStore
	limiter *Limiter
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (s *Server) createLink(w http.ResponseWriter, r *http.Request) {
	client := r.Header.Get("X-Client")
	if client == "" {
		client = "anonymous"
	}

	ok, wait := s.limiter.Allow(client)
	if !ok {
		w.Header().Set("Retry-After", strconv.Itoa(wait))
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "rate limited"})
		return
	}

	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	req.Target = strings.TrimSpace(req.Target)
	if req.Target == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "target is required"})
		return
	}

	l := s.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	srv := &Server{store: NewMemoryStore(), limiter: NewLimiter(2, 1, clock)}
	mux := http.NewServeMux()
	mux.HandleFunc("/links", srv.createLink)

	post := func(label, target string) {
		body := fmt.Sprintf(\`{"target":%q}\`, target)
		req := httptest.NewRequest(http.MethodPost, "/links", strings.NewReader(body))
		req.Header.Set("X-Client", "demo")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)

		detail := ""
		if rec.Code == http.StatusTooManyRequests {
			detail = " retry-after=" + rec.Header().Get("Retry-After")
		}
		fmt.Printf("%s %d%s %s\\n", label, rec.Code, detail, strings.TrimSpace(rec.Body.String()))
	}

	post("req-1", "https://go.dev/one")
	post("req-2", "https://go.dev/two")
	post("req-3", "https://go.dev/three")
	now = now.Add(time.Second)
	post("req-4", "https://go.dev/three")
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{links: map[string]Link{}, byTarget: map[string]string{}}
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	if code, ok := s.byTarget[target]; ok {
		return s.links[code]
	}
	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

type bucket struct {
	tokens float64
	last   time.Time
}

type Limiter struct {
	mu       sync.Mutex
	buckets  map[string]*bucket
	capacity float64
	refill   float64
	now      func() time.Time
}

func NewLimiter(capacity, refill float64, now func() time.Time) *Limiter {
	return &Limiter{
		buckets:  make(map[string]*bucket),
		capacity: capacity,
		refill:   refill,
		now:      now,
	}
}

func (l *Limiter) Allow(key string) (bool, int) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.now()

	b, ok := l.buckets[key]
	if !ok {
		b = &bucket{tokens: l.capacity, last: now}
		l.buckets[key] = b
	}

	elapsed := now.Sub(b.last).Seconds()
	if elapsed > 0 {
		b.tokens += elapsed * l.refill
		if b.tokens > l.capacity {
			b.tokens = l.capacity
		}
	}
	b.last = now

	if b.tokens >= 1 {
		b.tokens--
		return true, 0
	}

	wait := int(math.Ceil((1 - b.tokens) / l.refill))
	if wait < 1 {
		wait = 1
	}
	return false, wait
}

type createRequest struct {
	Target string \`json:"target"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

type Server struct {
	store   *MemoryStore
	limiter *Limiter
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (s *Server) createLink(w http.ResponseWriter, r *http.Request) {
	client := r.Header.Get("X-Client")
	if client == "" {
		client = "anonymous"
	}

	ok, wait := s.limiter.Allow(client)
	if !ok {
		w.Header().Set("Retry-After", strconv.Itoa(wait))
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "rate limited"})
		return
	}

	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	req.Target = strings.TrimSpace(req.Target)
	if req.Target == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "target is required"})
		return
	}

	l := s.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	srv := &Server{store: NewMemoryStore(), limiter: NewLimiter(2, 1, clock)}
	mux := http.NewServeMux()
	mux.HandleFunc("/links", srv.createLink)

	post := func(label, target string) {
		body := fmt.Sprintf(\`{"target":%q}\`, target)
		req := httptest.NewRequest(http.MethodPost, "/links", strings.NewReader(body))
		req.Header.Set("X-Client", "demo")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)

		detail := ""
		if rec.Code == http.StatusTooManyRequests {
			detail = " retry-after=" + rec.Header().Get("Retry-After")
		}
		fmt.Printf("%s %d%s %s\\n", label, rec.Code, detail, strings.TrimSpace(rec.Body.String()))
	}

	post("req-1", "https://go.dev/one")
	post("req-2", "https://go.dev/two")
	post("req-3", "https://go.dev/three")
	now = now.Add(time.Second)
	post("req-4", "https://go.dev/three")
}
`,
    tests: [
      {
        id: "t1",
        description: "Limits the third create and recovers after the refill",
        type: "stdout_exact",
        expected: `req-1 201 {"code":"0","target":"https://go.dev/one"}
req-2 201 {"code":"1","target":"https://go.dev/two"}
req-3 429 retry-after=1 {"error":"rate limited"}
req-4 201 {"code":"2","target":"https://go.dev/three"}`,
      },
      {
        id: "t2",
        description: "Sends a Retry-After of one second",
        type: "stdout_contains",
        expected: `retry-after=1`,
      },
    ],
  },
  {
    id: "33-10",
    moduleId: "33-build-a-url-shortener",
    title: "Test the Whole Service",
    slug: "test-the-whole-service",
    explanationMarkdown: `# Test the Whole Service

An end-to-end test checks the whole service together. It sends real HTTP requests through the real routing. It checks the responses that a client sees.

## What was tested before this lesson

Every part was tested alone before this lesson:

- The handler was tested with a fake store.
- The limiter was tested with a fake clock.
- The store was tested with no HTTP at all.

None of those tests proves the parts work together. This lesson tests the parts together.

## What an end-to-end test is

An end-to-end test here is a table. The table is a list of requests. Each request has an expected result.

\`\`\`go
type testCase struct {
	name       string
	method     string
	path       string
	body       string
	client     string
	advance    time.Duration
	wantStatus int
	wantBody   string
}
\`\`\`

The fields describe any case in this service. \`name\` is the case name. \`method\`, \`path\`, \`body\`, and \`client\` describe the request. \`advance\` moves the clock forward. \`wantStatus\` and \`wantBody\` describe the expected result.

Adding a case is one line. The diff then shows exactly which behaviour you gained. A diff is the list of lines that changed.

## Why cases share state

State means the data stored in the server, the store, and the clock. Cases in this test share state. Unit tests hide this point. A unit test checks one part alone.

For example, a create case makes code \`0\`. The redirect case then uses \`0\`. The rate limit case needs the same client to have spent its tokens.

So build the server, the store, and the clock once. Build them outside the loop. Each case may move the clock forward.

The order of cases matters because cases share state. Say so with a comment. Keep the cases in the order a real client would produce them.

> **Gotcha:** A rejected request must not change state. The rate limit case sends three creates from one client. If the 429 path also stored a link, the next valid create gets the wrong code. The failure then looks like a counter bug.

## What to check in each case

Check what the client sees. Check the status. Check the body. For a redirect, check the \`Location\` header and the status code.

Do not check internals. Internals are the private data inside the store and the server.

A test that reaches into the store to check a count can pass while the API is broken. The API is the interface that clients use.

Compare trimmed bodies. Trim means remove leading and trailing spaces and newlines. A trailing newline from an encoder is not a behaviour change. Failing on it wastes time for no gain.

## How to print results

\`\`\`go
fmt.Printf("PASS %s\\n", tc.name)
\`\`\`

Print one line per case. Then print a total.

On a failure, print what you got. Print what you wanted. Then continue to the next case. One run then shows every break. Break means a case that failed.

Stopping at the first failure is also fine. It just needs more runs to show every failure.

This file uses the same service from lesson 1. It adds nothing new except the harness. The harness is the test code that runs the cases and checks the results.

Create, redirect, unknown code, expiry, and limit all run through one loop with one clock. Unknown code means a request for a code that does not exist.

If a case is hard to express in the table, that tells you something. It usually means the behaviour depends on something you cannot inject yet. Inject means pass a value in from outside, like a clock. Injection is the fix. Pass the value in, then the test can control it.`,
    exercise: `Write one table of test cases for the whole service.

1. Build the server with a store, a limiter, and the injected clock. Register \`POST /links\` and the redirect handler.
2. Add one expired link with the code \`old\`. This is seeded data for the tests. Then define \`testCase\` with name, method, path, body, client, advance, want status, and want body.
3. Run each case through \`httptest\`. Set an \`X-Client\` header for each case. Move the clock by \`advance\` before the request. Compare the status. Compare the trimmed body.
4. Write cases for create, redirect, unknown code, and expired link. Write cases for two creates from a second client. Write a case for a rejected third create. Write a case where the same create succeeds after the refill.
5. Print \`PASS <name>\` for each case that passes. At the end, print \`<passed>/<total> passed\`.

\`\`\`
Expected output:
PASS create
PASS redirect
PASS unknown code
PASS expired link
PASS second client create
PASS second client create again
PASS third create rejected
PASS refill allows again
8/8 passed
\`\`\``,
    hints: [
      "Build the mux once. Call `mux.ServeHTTP(rec, req)` for each case. Then the test goes through the real routing, not the handler function alone.",
      "Call `req.Header.Set(\"X-Client\", tc.client)` before you serve the request. Without it, every case shares the same bucket.",
      "Compare the body with `strings.TrimSpace(rec.Body.String())`. Skip the body check when `tc.wantBody` is empty. Redirect cases have an empty want body.",
    ],
    keyTakeaway: "The service is done when one table of requests covers create, redirect, unknown code, expiry, and limit, and every case matches the expected result.",
    starterCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")
var ErrExpired = errors.New("expired")

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
	now      func() time.Time
}

func NewMemoryStore(now func() time.Time) *MemoryStore {
	return &MemoryStore{
		links:    make(map[string]Link),
		byTarget: make(map[string]string),
		now:      now,
	}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	if _, seen := s.byTarget[l.Target]; !seen {
		s.byTarget[l.Target] = l.Code
	}
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}

	// TODO: return ErrExpired when the record is past its deadline.
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	if code, ok := s.byTarget[target]; ok {
		return s.links[code]
	}
	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

type createRequest struct {
	Target string \`json:"target"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

type Server struct {
	store *MemoryStore
	now   func() time.Time
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (s *Server) createLink(w http.ResponseWriter, r *http.Request) {
	// TODO: apply the rate limiter here.

	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	req.Target = strings.TrimSpace(req.Target)
	if req.Target == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "target is required"})
		return
	}

	l := s.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func (s *Server) redirect(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimPrefix(r.URL.Path, "/")
	l, err := s.store.Get(code)

	switch {
	case errors.Is(err, ErrNotFound):
		http.Error(w, "link not found", http.StatusNotFound)
		return
	case errors.Is(err, ErrExpired):
		http.Error(w, "link expired", http.StatusGone)
		return
	case err != nil:
		http.Error(w, "store failed", http.StatusInternalServerError)
		return
	}

	s.store.AddClick(code)
	w.Header().Set("Location", l.Target)
	w.WriteHeader(http.StatusFound)
}

type testCase struct {
	name       string
	method     string
	path       string
	body       string
	client     string
	advance    time.Duration
	wantStatus int
	wantBody   string
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	store := NewMemoryStore(clock)
	srv := &Server{store: store, now: clock}

	mux := http.NewServeMux()
	mux.HandleFunc("/links", srv.createLink)
	mux.HandleFunc("/", srv.redirect)

	// TODO: seed the expired link, then add the missing cases.
	cases := []testCase{
		{"create", http.MethodPost, "/links", \`{"target":"https://go.dev/learn"}\`, "alice", 0, 201, \`{"code":"0","target":"https://go.dev/learn"}\`},
		{"redirect", http.MethodGet, "/0", "", "alice", 0, 302, ""},
		{"unknown code", http.MethodGet, "/zz", "", "bob", 0, 404, "link not found"},
	}

	passed := 0
	for _, tc := range cases {
		now = now.Add(tc.advance)

		req := httptest.NewRequest(tc.method, tc.path, strings.NewReader(tc.body))
		req.Header.Set("X-Client", tc.client)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)

		if rec.Code != tc.wantStatus {
			fmt.Printf("FAIL %s: status %d, want %d\\n", tc.name, rec.Code, tc.wantStatus)
			continue
		}
		if tc.wantBody != "" && strings.TrimSpace(rec.Body.String()) != tc.wantBody {
			fmt.Printf("FAIL %s: body %s\\n", tc.name, strings.TrimSpace(rec.Body.String()))
			continue
		}

		passed++
		fmt.Printf("PASS %s\\n", tc.name)
	}

	fmt.Printf("%d/%d passed\\n", passed, len(cases))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Link struct {
	Code      string
	Target    string
	CreatedAt time.Time
	ExpiresAt time.Time // zero means never
	Clicks    int64
}

type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}

var ErrNotFound = errors.New("not found")
var ErrDuplicate = errors.New("duplicate")
var ErrExpired = errors.New("expired")

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

func encode(n int64) string {
	if n == 0 {
		return "0"
	}
	var buf []byte
	for n > 0 {
		buf = append(buf, alphabet[n%62])
		n /= 62
	}
	for i, j := 0, len(buf)-1; i < j; i, j = i+1, j-1 {
		buf[i], buf[j] = buf[j], buf[i]
	}
	return string(buf)
}

type MemoryStore struct {
	mu       sync.RWMutex
	links    map[string]Link
	byTarget map[string]string
	next     int64
	now      func() time.Time
}

func NewMemoryStore(now func() time.Time) *MemoryStore {
	return &MemoryStore{
		links:    make(map[string]Link),
		byTarget: make(map[string]string),
		now:      now,
	}
}

func (s *MemoryStore) Save(l Link) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.links[l.Code]; exists {
		return ErrDuplicate
	}
	s.links[l.Code] = l
	if _, seen := s.byTarget[l.Target]; !seen {
		s.byTarget[l.Target] = l.Code
	}
	return nil
}

func (s *MemoryStore) Get(code string) (Link, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	l, ok := s.links[code]
	if !ok {
		return Link{}, ErrNotFound
	}
	if !l.ExpiresAt.IsZero() && !s.now().Before(l.ExpiresAt) {
		return Link{}, ErrExpired
	}
	return l, nil
}

func (s *MemoryStore) AddClick(code string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	l, ok := s.links[code]
	if !ok {
		return ErrNotFound
	}
	l.Clicks++
	s.links[code] = l
	return nil
}

func (s *MemoryStore) Create(target string) Link {
	s.mu.Lock()
	defer s.mu.Unlock()

	if code, ok := s.byTarget[target]; ok {
		return s.links[code]
	}
	code := encode(s.next)
	s.next++
	l := Link{Code: code, Target: target}
	s.links[code] = l
	s.byTarget[target] = code
	return l
}

type bucket struct {
	tokens float64
	last   time.Time
}

type Limiter struct {
	mu       sync.Mutex
	buckets  map[string]*bucket
	capacity float64
	refill   float64
	now      func() time.Time
}

func NewLimiter(capacity, refill float64, now func() time.Time) *Limiter {
	return &Limiter{
		buckets:  make(map[string]*bucket),
		capacity: capacity,
		refill:   refill,
		now:      now,
	}
}

func (l *Limiter) Allow(key string) (bool, int) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.now()

	b, ok := l.buckets[key]
	if !ok {
		b = &bucket{tokens: l.capacity, last: now}
		l.buckets[key] = b
	}

	elapsed := now.Sub(b.last).Seconds()
	if elapsed > 0 {
		b.tokens += elapsed * l.refill
		if b.tokens > l.capacity {
			b.tokens = l.capacity
		}
	}
	b.last = now

	if b.tokens >= 1 {
		b.tokens--
		return true, 0
	}

	wait := int(math.Ceil((1 - b.tokens) / l.refill))
	if wait < 1 {
		wait = 1
	}
	return false, wait
}

type createRequest struct {
	Target string \`json:"target"\`
}

type createResponse struct {
	Code   string \`json:"code"\`
	Target string \`json:"target"\`
}

type Server struct {
	store   *MemoryStore
	limiter *Limiter
	now     func() time.Time
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func (s *Server) createLink(w http.ResponseWriter, r *http.Request) {
	client := r.Header.Get("X-Client")
	if client == "" {
		client = "anonymous"
	}

	ok, wait := s.limiter.Allow(client)
	if !ok {
		w.Header().Set("Retry-After", strconv.Itoa(wait))
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "rate limited"})
		return
	}

	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	req.Target = strings.TrimSpace(req.Target)
	if req.Target == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "target is required"})
		return
	}

	l := s.store.Create(req.Target)
	writeJSON(w, http.StatusCreated, createResponse{Code: l.Code, Target: l.Target})
}

func (s *Server) redirect(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimPrefix(r.URL.Path, "/")
	l, err := s.store.Get(code)

	switch {
	case errors.Is(err, ErrNotFound):
		http.Error(w, "link not found", http.StatusNotFound)
		return
	case errors.Is(err, ErrExpired):
		http.Error(w, "link expired", http.StatusGone)
		return
	case err != nil:
		http.Error(w, "store failed", http.StatusInternalServerError)
		return
	}

	s.store.AddClick(code)
	w.Header().Set("Location", l.Target)
	w.WriteHeader(http.StatusFound)
}

type testCase struct {
	name       string
	method     string
	path       string
	body       string
	client     string
	advance    time.Duration
	wantStatus int
	wantBody   string
}

func main() {
	now := time.Date(2026, 3, 1, 12, 0, 0, 0, time.UTC)
	clock := func() time.Time { return now }

	store := NewMemoryStore(clock)
	store.Save(Link{Code: "old", Target: "https://go.dev/old", ExpiresAt: now.Add(-time.Minute)})

	srv := &Server{store: store, limiter: NewLimiter(2, 1, clock), now: clock}

	mux := http.NewServeMux()
	mux.HandleFunc("/links", srv.createLink)
	mux.HandleFunc("/", srv.redirect)

	// Order matters: each case sees the state the previous ones left behind.
	cases := []testCase{
		{"create", http.MethodPost, "/links", \`{"target":"https://go.dev/learn"}\`, "alice", 0, 201, \`{"code":"0","target":"https://go.dev/learn"}\`},
		{"redirect", http.MethodGet, "/0", "", "alice", 0, 302, ""},
		{"unknown code", http.MethodGet, "/zz", "", "bob", 0, 404, "link not found"},
		{"expired link", http.MethodGet, "/old", "", "bob", 0, 410, "link expired"},
		{"second client create", http.MethodPost, "/links", \`{"target":"https://go.dev/docs"}\`, "carol", 0, 201, \`{"code":"1","target":"https://go.dev/docs"}\`},
		{"second client create again", http.MethodPost, "/links", \`{"target":"https://go.dev/pricing"}\`, "carol", 0, 201, \`{"code":"2","target":"https://go.dev/pricing"}\`},
		{"third create rejected", http.MethodPost, "/links", \`{"target":"https://go.dev/jobs"}\`, "carol", 0, 429, \`{"error":"rate limited"}\`},
		{"refill allows again", http.MethodPost, "/links", \`{"target":"https://go.dev/jobs"}\`, "carol", time.Second, 201, \`{"code":"3","target":"https://go.dev/jobs"}\`},
	}

	passed := 0
	for _, tc := range cases {
		now = now.Add(tc.advance)

		req := httptest.NewRequest(tc.method, tc.path, strings.NewReader(tc.body))
		req.Header.Set("X-Client", tc.client)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)

		if rec.Code != tc.wantStatus {
			fmt.Printf("FAIL %s: status %d, want %d\\n", tc.name, rec.Code, tc.wantStatus)
			continue
		}
		if tc.wantBody != "" && strings.TrimSpace(rec.Body.String()) != tc.wantBody {
			fmt.Printf("FAIL %s: body %s\\n", tc.name, strings.TrimSpace(rec.Body.String()))
			continue
		}

		passed++
		fmt.Printf("PASS %s\\n", tc.name)
	}

	fmt.Printf("%d/%d passed\\n", passed, len(cases))
}
`,
    tests: [
      {
        id: "t1",
        description: "Walks the whole service through eight table driven cases",
        type: "stdout_exact",
        expected: `PASS create
PASS redirect
PASS unknown code
PASS expired link
PASS second client create
PASS second client create again
PASS third create rejected
PASS refill allows again
8/8 passed`,
      },
      {
        id: "t2",
        description: "Reports all eight cases as passed",
        type: "stdout_contains",
        expected: `8/8 passed`,
      },
    ],
  },
];
