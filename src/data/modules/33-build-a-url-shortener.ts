import type { Lesson } from "@/types/curriculum";

export const MODULE_33_LESSONS: Lesson[] = [
  {
    id: "33-01",
    moduleId: "33-build-a-url-shortener",
    title: "Start With the Contract",
    slug: "start-with-the-contract",
    explanationMarkdown: `# Start With the Contract

A URL shortener looks small. Take a long string, hand back a short one, redirect. Then the requests arrive. Can a link expire? How many clicks did it get? Can I pick my own slug? Each answer adds a part, and the parts start calling each other in circles.

You avoid that by fixing three things before you write a handler.

| Part | Name | Its only job |
| :--- | :--- | :--- |
| Record | \`Link\` | hold one row of data |
| Seam | \`Store\` | read and write records |
| Edge | handler | turn HTTP into Store calls |

## The record holds facts, not rules

\`Link\` has four pieces of state and one counter. The code is what the user types. The target is where they land. \`CreatedAt\` and \`ExpiresAt\` are times, and a zero \`ExpiresAt\` means the link never dies. \`Clicks\` counts visits.

Note what is missing: no \`IsValid\` field, no \`ShortURL\` string, no lock. A struct is data. Rules live in functions that take the struct.

\`time.Time\` instead of \`string\` for the dates matters. Strings force you to parse on every comparison, and one wrong layout breaks expiry silently.

## The interface is the seam you test through

\`\`\`go
type Store interface {
	Save(l Link) error
	Get(code string) (Link, error)
	AddClick(code string) error
}
\`\`\`

Three methods, one per thing the handler needs. \`Save\` writes. \`Get\` reads one record. \`AddClick\` bumps a counter without making the caller read, change, and write the whole row back.

Two sentinels travel with the interface: \`ErrNotFound\` and \`ErrDuplicate\`. Callers test them with \`errors.Is\`, so the memory store today and Postgres next month report the same conditions.

> **Why it matters:** the handler never imports a map or a mutex. It imports the interface. That is what lets you test every HTTP case in this module with \`httptest\` and no setup.

## Routes are a table, not a pile of ifs

Three routes cover the service:

- \`POST /links\` creates a link.
- \`GET /{code}\` redirects.
- \`GET /links/{code}/stats\` returns the click count.

A table keeps the shape visible when the list grows. It also gives the tests something concrete to print.

> **Gotcha:** \`GET /{code}\` looks harmless and swallows every path. Register the specific paths first, or \`GET /links/{code}/stats\` is treated as a short code named \`links\`.

## Start with the names you will keep

These names do not change for the rest of the module. Lesson 4 adds a JSON body. Lesson 7 adds a clock. Lesson 9 adds a limiter. None of that renames \`Link\`, \`Store\`, or the sentinels.

Write the three types, print the routes and the contract, and you have a spec the team can argue with before anyone writes a handler. That is the practical rule: when a service has more than two parts, put the types on screen first and let the code grow under them.`,
    exercise: `You are starting the shortener and the team wants the contract on screen before any handler exists.

1. Define \`Link\` with \`Code string\`, \`Target string\`, \`CreatedAt time.Time\`, \`ExpiresAt time.Time\`, and \`Clicks int64\`.
2. Define \`Store\` with \`Save(l Link) error\`, \`Get(code string) (Link, error)\`, and \`AddClick(code string) error\`. Add \`ErrNotFound\` and \`ErrDuplicate\`.
3. Write \`routes()\` returning three \`Route\` values: \`POST /links\` to \`createLink\`, \`GET /{code}\` to \`redirect\`, and \`GET /links/{code}/stats\` to \`stats\`.
4. Write \`contract()\` returning the three method signatures as strings.
5. Print \`routes:\`, one line per route padded so the method takes 6 columns and the path takes 20, then \`store contract:\` and each signature indented by two spaces.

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
      "The route list is data, so a `[]Route` literal is enough. Print it with a range loop.",
      "`fmt.Printf` supports a width before the verb, and a minus sign left aligns: `%-6s` pads a string to six columns.",
      "The route line is `fmt.Printf(\"  %-6s %-20s %s\\n\", r.Method, r.Path, r.Handler)`.",
    ],
    keyTakeaway: "Fix the record, the interface, and the sentinels before the first handler. Every later lesson adds behaviour under those names rather than around them.",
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

Two links created in the same second must not get the same code. Random strings mostly avoid that, but mostly is not good enough. You end up with a collision check, a retry loop, and a test that never quite proves anything.

A counter has no collisions at all. Encode it in base 62 and you get \`0\`, \`1\`, \`10\`, \`Z\`. Short, ordered, and impossible to repeat.

## Base 62 is one loop

You have 62 characters: digits, lowercase letters, uppercase letters. Converting is repeated division.

\`\`\`go
for n > 0 {
	buf = append(buf, alphabet[n%62])
	n /= 62
}
\`\`\`

Digits come out least significant first, so reverse the buffer before you return it. That reversal is the step people forget, and the symptom is a code that looks scrambled but still decodes correctly.

| Input | Code | Reason |
| :--- | :--- | :--- |
| 0 | \`0\` | special case, the loop never runs |
| 61 | \`Z\` | last one-digit value |
| 62 | \`10\` | rolls over to two digits |
| 3843 | \`ZZ\` | largest two-digit value |
| 1000000 | \`4c92\` | four digits |

## Zero is the case the loop cannot handle

\`n > 0\` is false for zero, so the buffer stays empty and you return an empty string. Handle zero first with an explicit return. Every encoder in every base has this same hole.

> **Gotcha:** use \`int64\`, not \`int\`. A busy shortener creates millions of links, and you want the counter width fixed before the store moves to a database column.

## Decoding proves the alphabet

Decoding runs the same loop backwards: \`n = n*62 + index(c)\`. Write it even though the service only encodes. It is the cheapest test you will ever get, because \`decode(encode(n)) == n\` catches an alphabet typo, a wrong base, and a missing reversal in one line.

Skip the round trip and an alphabet with two identical characters goes unnoticed until two links share a code in production. That bug is invisible in the code and obvious in the round trip.

## The counter is not the whole story

A bare counter has two weaknesses. It leaks volume, because anyone who creates a link can read how many you have made. And it hands out guessable codes, so a crawler walks your whole table in order.

Both have the same fix: start the counter at a large offset, or scramble the number before encoding. This module keeps the plain counter because the point is the mechanics, and every later lesson stays readable with codes like \`0\` and \`1\`.

A code is unique because the input to the encoder is unique, not because the string looks random. Uniqueness comes from the counter, and the encoding only decides how the number is written.`,
    exercise: `The team wants codes generated from the sequence, and a proof that the encoding is reversible.

1. Write \`encode(n int64) string\` using the alphabet \`0-9\`, then \`a-z\`, then \`A-Z\`.
2. Write \`decode(s string) (int64, bool)\` that returns false on a character outside the alphabet.
3. Print every value in the list as \`<n> -> <code>\`.
4. Decode each code and print \`roundtrip ok\` only if every value came back unchanged, otherwise \`roundtrip failed\`.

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
      "Repeated division by 62 gives you the digits in reverse order, so build the string and flip it at the end.",
      "Use `alphabet[n%62]` for the digit and `n /= 62` to move to the next one, inside a `for n > 0` loop.",
      "Return early for zero with `if n == 0 { return \"0\" }`, before the loop.",
    ],
    keyTakeaway: "Encode a counter, never a random string. A unique integer plus a base 62 encoder gives collision free codes, as long as zero is handled before the loop.",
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

The first store is a map. That is the right choice. A real database would hide the interesting parts behind a driver, and the interesting parts here are locking, missing keys, and duplicates.

## One map for codes, one for targets

\`links\` maps a code to a full \`Link\`, which answers \`Get\` in one lookup. \`byTarget\` maps a long URL to the code that already points at it.

Why the second map? If a user pastes the same article twice, they should get the same short link back. Two codes for one page split the click count and double the storage. The target is the identity, the code is only a handle.

\`\`\`go
if code, ok := s.byTarget[target]; ok {
	return s.links[code]
}
\`\`\`

That lookup is also why \`Save\` records the target. A custom alias arrives through \`Save\`, and the next plain create for the same URL must find it.

## RWMutex, not Mutex

Reads outnumber writes in a shortener by a wide margin. \`sync.RWMutex\` lets any number of \`Get\` calls run at once and blocks only when a writer needs in.

\`\`\`go
s.mu.RLock()
defer s.mu.RUnlock()
\`\`\`

A plain \`sync.Mutex\` also works. It is just slower under load. Start with \`RWMutex\` because the access pattern is known and the change is free.

> **Rule of thumb:** guard the whole method, not the line you think is risky. A lock held for the length of a function is easy to reason about. A lock held for half of one is how deadlocks and torn reads happen.

## Missing is a value, not a panic

\`Get\` on an unknown code returns the zero \`Link\` and \`ErrNotFound\`. It does not return nil, and it does not panic. The handler decides later whether that becomes a 404 or a 410.

Returning the zero value keeps the signature honest. A caller that ignores the error gets a link with an empty target, which fails loudly on the next step instead of crashing the process.

Create the error once at package level, then compare with \`errors.Is\` everywhere else. Do not rebuild the string "not found" inside each method. The moment you want context on an error you want \`%w\`, and \`%w\` only helps when there is one canonical value to match against.

## The counter lives in the store

\`Create\` owns the next code, because two callers must not both take the same number. It checks the target map, encodes the counter, stores the row, and returns it, all under one write lock. That single lock is what keeps dedupe and uniqueness true at the same time.

The exercise builds that store and prints the dedupe in action.`,
    exercise: `Users paste the same documentation URL three times and get three different codes. You are building the store that fixes that.

1. Build \`MemoryStore\` with \`links map[string]Link\`, \`byTarget map[string]string\`, a \`next int64\` counter, and a \`sync.RWMutex\`.
2. \`Save\` returns \`ErrDuplicate\` for an existing code. \`Get\` returns \`ErrNotFound\` for a missing one. \`AddClick\` increments \`Clicks\`.
3. \`Create(target string) Link\` returns the stored link when the target is already known, otherwise it encodes the counter and moves it forward by one.
4. Create \`https://go.dev/learn\`, \`https://go.dev/blog\`, then \`https://go.dev/learn\` again.
5. Add three clicks to code \`0\`, then print the stored count and two lookups plus one miss.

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
      "Check `byTarget` before you touch the counter. A hit means the work is already done.",
      "Take the write lock at the top of each method with `s.mu.Lock()` and `defer s.mu.Unlock()`, and `s.mu.RLock()` for `Get`.",
      "The miss line is `fmt.Println(\"get zz ->\", err)`, which prints `get zz -> not found` because the error's text is `not found`.",
    ],
    keyTakeaway: "Dedupe on the target, not the code, so one long URL has one short link. Do the lookup, the encode, and the write under one lock so two callers cannot take the same code.",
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

The store works. Now a request has to reach it. This is the lesson where the service stops being a library and starts answering HTTP.

## Decode first, then judge

\`\`\`go
var req createRequest
if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
	// 400
}
\`\`\`

\`Decoder\` reads the body as a stream, so there is no \`ReadAll\` and no size guessing. It also rejects trailing garbage, which \`json.Unmarshal\` on a buffered body would quietly accept.

Request and response are separate types. Reusing \`Link\` for both leaks fields you do not want to publish, like click counts and internal timestamps.

## Status codes are part of the contract

| Status | When | Body |
| :--- | :--- | :--- |
| 201 | created, or already existed | \`{"code":...,"target":...}\` |
| 400 | unreadable JSON, empty target, bad scheme | \`{"error":...}\` |
| 409 | the requested alias is taken | \`{"error":...}\` |

201 rather than 200, because a resource now exists. If the same target already has a code, return the existing one with 201 and keep the client simple. Do not answer 200 in one case and 201 in the other, because then every client has to care about the difference.

400 means the request will never work, no matter how often it is retried. 409 means the request is fine but clashes with state the server holds, and a different alias would work.

> **Why it matters:** a wrong status code is a bug you cannot see in a browser. Clients retry 500s, alert on 400s, and pass 409s to the user. Pick the right one the first time.

## Trim before you check

A string of spaces is not a URL. Run \`strings.TrimSpace\` first, then compare against empty. Skip that step and an empty looking target lands in the store with a space in it.

Check the scheme too. A shortener that accepts \`javascript:\` or \`data:\` URLs is a redirect to a script injection. Two prefix checks close that door for good.

## Test with httptest, not curl

\`httptest.NewRecorder\` gives you a fake \`ResponseWriter\` and \`httptest.NewRequest\` builds a request from a string. No port, no goroutine, no cleanup.

That matters here because you have seven cases: success, broken JSON, empty target, bad scheme, alias, duplicate alias, and the repeat. Seven real round trips would need a server. Seven recorders need nothing.

Build the response with a struct and \`json.Marshal\`, never with \`fmt.Sprintf\`. Marshal escapes correctly, orders struct fields by declaration, and never produces invalid JSON for an odd value. The recorder body is a \`*bytes.Buffer\`, so \`rec.Body.String()\` is the exact text the client would read.`,
    exercise: `The create endpoint is the only way links enter the system, so every failure mode needs a status code.

1. Define \`createRequest\` with \`target\` and \`alias\`, and \`createResponse\` with \`code\` and \`target\`.
2. Register \`POST /links\` on a \`http.ServeMux\` and route it to \`createLink\`.
3. Reply 400 for unreadable JSON, 400 for an empty target, 400 for a target that is not \`http\` or \`https\`, and 409 when the alias is already used.
4. Reply 201 with \`{"code":...,"target":...}\` on success, and return the existing code when the same target is posted again.
5. Send the seven requests below through \`httptest\` and print \`<label> <status> <body>\` for each.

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
      "Decode into a request struct with `json.NewDecoder(r.Body).Decode(&req)` and answer 400 the moment it returns an error.",
      "Write one helper that sets the content type, calls `WriteHeader(status)`, then writes the marshalled body. Every case is then one line.",
      "The conflict case is `if err := a.store.Save(l); errors.Is(err, ErrDuplicate)`, which replies `http.StatusConflict` with `{\"error\":\"alias taken\"}`.",
    ],
    keyTakeaway: "Status codes are the API. Parse the body, trim and validate the target, then answer 201, 400, or 409 exactly, because clients act on the number and rarely read the body.",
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

A code exists in the store and someone types it into a browser. The browser sends \`GET /0\` and expects to be sent somewhere else with a status code, not a page of HTML.

## 302 is the default, 301 is a promise

| Code | Name | Means |
| :--- | :--- | :--- |
| 301 | Moved Permanently | the target never changes, cache this |
| 302 | Found | the target may change, ask again next time |

Both work today. They differ in what browsers and CDNs remember. A 301 is cached hard, sometimes for months, and some clients keep it across restarts. If you later need to repoint that link, you cannot.

So the default is 302. Use 301 only for links you control forever, like a documentation alias that must survive a product rename.

> **Gotcha:** the \`Location\` header must be set before \`WriteHeader\`. Once the status line is written the headers are gone, and the redirect silently has nowhere to go.

## The handler is a small decision tree

1. Read the code from the path.
2. Load the record.
3. A missing code is 404.
4. An expired link is 410.
5. Otherwise set \`Location\` and write the status.

410 Gone is not the same as 404. A 404 says "never heard of it", which invites the user to check their typing. A 410 says "this existed and is gone", which is the truth for an expired link, and search engines treat it as a signal to drop the page.

## Clicks belong to the redirect

\`AddClick\` runs after the record loads and before the redirect. If it fails, log it and still redirect. A counter is not worth breaking a working link.

Note the order: check expiry first, then count. An expired link that answers 410 should not add a click, because it never sent anyone anywhere.

## http.Redirect is the short version

\`http.Redirect(w, r, target, code)\` does all of the above in one call, and for most services it is the right function. The exercise writes the header by hand so you can see the two parts and pick the status yourself.

Once you have written it by hand, the helper is no longer magic. It sets a header and a status, and you already know why both matter.

This lesson pulls the code with \`strings.TrimPrefix(r.URL.Path, "/")\`. Go 1.22 route patterns can capture it with \`r.PathValue\`, and that is a fair choice for a new project. The prefix version runs on every version and keeps the lesson about status codes instead of routing syntax.`,
    exercise: `Links now exist and users are clicking them. You need the redirect path, with the right status for each case.

1. Build \`Redirector\` with \`Store *MemoryStore\`, \`Now func() time.Time\`, and \`Permanent bool\`.
2. Read the code from the path, load the record, and answer 404 when the store returns \`ErrNotFound\`.
3. Answer 410 when \`ExpiresAt\` is set and no longer in the future.
4. Answer 301 when \`Permanent\` is true, otherwise 302, and always set \`Location\` before the status.
5. Count the click, then run the four requests below through \`httptest\` and print \`<label> <status> location=<value>\`.

\`\`\`
Expected output:
short     302 location=https://go.dev/learn
permanent 301 location=https://go.dev/blog
unknown   404 location=
expired   410 location=
\`\`\``,
    hints: [
      "Compare times with `rd.Now().Before(l.ExpiresAt)` and remember that a zero `ExpiresAt` means the link never expires.",
      "Call `w.Header().Set(\"Location\", l.Target)` before `w.WriteHeader(status)`, never after.",
      "Pick the status with `status := http.StatusFound; if rd.Permanent { status = http.StatusMovedPermanently }`.",
    ],
    keyTakeaway: "Redirect with 302 unless you can promise the target forever. Set `Location` before the status line, and answer 404 for unknown codes and 410 for expired ones.",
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

Marketing wants \`go.example/promo\` instead of \`go.example/7f\`. Reasonable request. Now the code is user input, and user input needs a rule.

## A code is a path segment

Whatever you allow becomes part of a URL. Spaces break links. Slashes create new routes. Dots climb directories in some stacks. Unicode opens homograph tricks where two different characters look identical on screen.

One pattern handles it:

\`\`\`go
^[a-zA-Z0-9_-]{3,32}$
\`\`\`

Letters, digits, underscore, hyphen. Three characters minimum so nobody claims \`go\`, and 32 maximum so the table stays predictable. Anchor both ends, or \`promo?x=1\` passes the check.

> **Rule of thumb:** validate with an allow list, never a deny list. You cannot enumerate every bad character, and the one you miss is the one that gets used.

## Some words are not for sale

\`api\`, \`admin\`, \`links\`, \`health\`, \`static\`. These either collide with a route you will add later or impersonate the operator. Keep the list in one place, compare lowercase, reject with a clear message.

Lowercase the comparison so \`Admin\` and \`ADMIN\` are caught too. The alias itself can keep its case, but the check cannot be case sensitive.

## 422 means the shape was right

A 400 says the request is unreadable. A 422 says the request parsed but a field broke a rule. A form uses that difference: on 422 it highlights the field, on 400 it shows a generic failure.

Return errors keyed by field:

\`\`\`json
{"errors":{"alias":"this word is reserved"}}
\`\`\`

A map gives you that for free, and \`json.Marshal\` sorts map keys, so the output is stable in tests. Collect every error instead of stopping at the first, so the user fixes one round trip instead of three.

## Validate before you touch the store

Cheap checks first. A regex is cheaper than a map write, and a rejected alias should never reach the store, not even for a moment.

Put validation in its own function that takes the request and returns the error map. The handler then reads as: decode, validate, branch. That shape is what the tests use too, because a validator is a pure function and you can check twenty aliases without a single HTTP request.

Validate the target and the alias in the same pass. A request with a broken target and a reserved alias should return both keys, so the client learns everything at once. Early returns are easier to write and worse to use.`,
    exercise: `Marketing wants readable aliases, and support is tired of links that 404 because someone typed a space.

1. Write \`validate(req createRequest) map[string]string\` that checks the target and the alias.
2. The target must be present and must start with \`http://\` or \`https://\`. The message is \`target is required\` or \`target must start with http:// or https://\`.
3. The alias is optional. When set it must match \`^[a-zA-Z0-9_-]{3,32}$\` with the message \`must be 3 to 32 characters of letters, digits, _ or -\`.
4. Reject reserved words case insensitively with \`this word is reserved\`. The list is \`api\`, \`admin\`, \`links\`, \`health\`, \`static\`.
5. Answer 422 with \`{"errors":...}\` when anything fails, and 201 when all is well. Run the five requests and print \`<label> <status> <body>\`.

\`\`\`
Expected output:
ok 201 {"code":"promo","target":"https://go.dev/pro"}
short alias 422 {"errors":{"alias":"must be 3 to 32 characters of letters, digits, _ or -"}}
reserved 422 {"errors":{"alias":"this word is reserved"}}
bad target 422 {"errors":{"target":"target must start with http:// or https://"}}
both 422 {"errors":{"alias":"must be 3 to 32 characters of letters, digits, _ or -","target":"target is required"}}
\`\`\``,
    hints: [
      "Compile the pattern once at package level with `regexp.MustCompile` and call `MatchString(alias)` on it.",
      "Normalise the alias with `strings.ToLower(alias)` before the reserved map lookup, and keep the map as `map[string]bool`.",
      "Return the map even when it is empty, and branch in the handler on `if len(errs) > 0 { writeJSON(w, http.StatusUnprocessableEntity, map[string]any{\"errors\": errs}) }`.",
    ],
    keyTakeaway: "Validate every field from user input with one anchored allow list, and answer 422 with errors keyed by field so the client knows exactly what to fix.",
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

A link that lives forever is fine until someone shares a private document by mistake. Expiry is the undo button. It also keeps the table small, if something actually deletes the rows.

## Zero time means never

Go's zero \`time.Time\` is a real value, not a nil. Check it with \`IsZero()\`:

\`\`\`go
if l.ExpiresAt.IsZero() {
	return false
}
return !s.now().Before(l.ExpiresAt)
\`\`\`

The last line reads oddly because "expired" means "now is not before the deadline". Write it once, name it \`isExpired\`, and call it everywhere. Every inline copy is a chance to drop a \`!\`, and that bug shows up as links that never expire or die on creation.

> **Gotcha:** calling \`time.Now()\` inside the store makes every test flaky and every output different. Take a \`now func() time.Time\` and hand the store a fixed clock.

## Lazy expiry answers first

The read path checks expiry itself. An expired record returns \`ErrExpired\` even if the sweeper has not run. That is what makes the guarantee real: correctness comes from the check, not from the cleanup schedule.

You may also delete the row during the read. Keep the check either way. Cleanup is a space concern, correctness is a read concern, and mixing the two is how you get a link that works until the sweeper wakes up.

## The sweeper is a second, slow loop

\`\`\`go
for code, l := range s.links {
	if s.isExpired(l) {
		delete(s.links, code)
		removed++
	}
}
\`\`\`

It runs on a ticker, takes the write lock, and removes everything past its deadline. Return the count so a log line can tell you whether it is doing anything at all.

In production this is one goroutine started at boot, with an interval far longer than a request. In the exercise you call \`Sweep()\` once with the clock moved forward, which is the same code with none of the waiting.

## One clock, one truth

The handler, the store, and the sweeper all ask the same injected function for the time. If one of them calls \`time.Now()\` directly, a link can be expired for the reader and alive for the sweeper in the same second. One source of time keeps every answer consistent.

Deleting an expired row and rejecting it with 410 must look the same from outside. The sweeper only makes the store smaller and frees codes. If removing a row changes an answer, the read path was trusting the sweeper to do its job, and that trust breaks the first time the sweeper is late.`,
    exercise: `Links now carry an optional expiry, and the table has to stop growing forever.

1. Build \`MemoryStore\` with a \`now func() time.Time\` field and a constructor that takes the clock.
2. Add \`isExpired(l Link) bool\` that returns false for a zero \`ExpiresAt\`, and true once \`now\` is no longer before the deadline.
3. \`Get\` returns \`ErrExpired\` for an expired record, before it returns the link.
4. \`Sweep() int\` deletes every expired record under the write lock and returns how many it removed.
5. Store four links, read the live one and one expired one, then print the count before and after a sweep.

\`\`\`
Expected output:
live 1 -> https://go.dev/blog
expired 3 -> expired
before sweep: 4
sweep removed: 2
after sweep: 2
\`\`\``,
    hints: [
      "Compare with `!s.now().Before(l.ExpiresAt)`. That is true when the deadline has passed or is exactly now.",
      "Return the sentinel from `Get` with `return Link{}, ErrExpired`, and check `l.ExpiresAt.IsZero()` before comparing.",
      "`Sweep` takes `s.mu.Lock()`, ranges the map, calls `delete(s.links, code)` for expired entries, and increments a counter it returns.",
    ],
    keyTakeaway: "Inject the clock, treat a zero `ExpiresAt` as never, and check expiry on read so the answer is correct even when cleanup has not run yet.",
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

Two requests land at the same moment and the counter goes up by one. This is the smallest concurrency bug in the module and the one people ship most often.

## Read, change, write is three steps

\`\`\`go
n := link.Clicks   // both readers see 7
n = n + 1          // both compute 8
link.Clicks = n    // both write 8
\`\`\`

Each line is fine. Together they lose an update, because the second writer never saw the first writer's result. Under load you do not lose one click, you lose a share of them, and the number stays plausible enough that nobody notices.

The exercise starts with this interleaving written out on one goroutine, with no timing and no luck involved. Same answer every run.

## A mutex makes the three steps one

\`\`\`go
c.mu.Lock()
c.n++
c.mu.Unlock()
\`\`\`

The increment now sits inside the critical section, so two calls cannot overlap. This is the right default. It is easy to read, easy to reason about, and fast enough for any counter that is not in a tight hot loop.

The cost is that every writer waits, even when the writes do not interact.

## atomic.Int64 makes it one instruction

\`\`\`go
var clicks atomic.Int64
clicks.Add(1)
\`\`\`

\`atomic.Int64\` from \`sync/atomic\` performs the read, the add, and the write as one indivisible step. No lock, no waiting, and it is correct on every architecture Go supports.

Use it when the shared value is a single number with no related fields. The moment a click also has to update \`lastSeen\` or a per-country breakdown, you are back to a mutex, because an atomic cannot keep two fields in agreement.

> **Rule of thumb:** one integer, use an atomic. A struct, or two values that must agree, use a mutex.

## Both versions must reach the same total

That is the test. Ten goroutines, one hundred increments each, and the answer is one thousand either way. If the mutex version and the atomic version disagree, one of them is wrong, and the total tells you which.

> **Gotcha:** do not print from inside the goroutines. Order is not guaranteed, so the output changes between runs and the test flakes. Collect, wait, then print once.

A lost update is a correctness bug, and it hides. A counter that reads 9,842 instead of 10,000 looks like traffic, not like a fault. That is why you assert on the exact total in a test instead of trusting the dashboard.

The same pattern shows up in write-heavy services with any read-modify-write: a balance, a stock level, a retry budget. The fix is the same in every case. Make the read and the write one step.`,
    exercise: `The click counter is undercounting and nobody can reproduce it. You are proving the bug and fixing it two ways.

1. Write out the lost update on one goroutine: two readers both load the old value, both add one, both store. Print it as \`naive: <n> (both wrote 1, one update lost)\`.
2. Add a \`Counter\` struct with a \`sync.Mutex\` and an \`Inc()\` method that increments under the lock.
3. Run 10 goroutines doing 100 increments each against it, wait, then print \`mutex: <total>\`.
4. Do the same with \`atomic.Int64\` and \`Add(1)\`, then print \`atomic: <total>\`.
5. All three totals must be deterministic, so print only after every goroutine has finished.

\`\`\`
Expected output:
naive: 1 (both wrote 1, one update lost)
mutex: 1000
atomic: 1000
\`\`\``,
    hints: [
      "The naive case needs no goroutines. Two variables both read `0`, each writes `1`, and the second write wins.",
      "A `sync.WaitGroup` with `Add(1)` before each goroutine and `defer wg.Done()` inside it is enough to know when all of them are finished.",
      "Declare the atomic as `var clicks atomic.Int64`, increment with `clicks.Add(1)`, and read with `clicks.Load()`.",
    ],
    keyTakeaway: "A read-modify-write loses updates because two writers can load the same old value. Put the whole operation under one lock, or use an atomic when the shared state is a single integer.",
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

Redirects are cheap and should stay fast. Creation writes a row and hands out a code, so it is the endpoint that gets abused. A script can fill your table in a minute, and every one of those rows has to be served forever.

## A bucket of tokens, refilled by time

Each client gets a bucket. It starts full. Every request takes one token. Tokens come back at a fixed rate, up to the capacity.

| Field | Meaning |
| :--- | :--- |
| capacity | burst size, the most allowed at once |
| refill | tokens added per second |
| tokens | what is left right now |
| last | when the bucket was last touched |

Two numbers per bucket and one subtraction. That is the whole algorithm.

\`\`\`go
b.tokens += now.Sub(b.last).Seconds() * l.refill
if b.tokens > l.capacity {
	b.tokens = l.capacity
}
\`\`\`

Cap at capacity, or an idle client banks unlimited tokens and gets a burst the size of its nap.

No goroutine, no ticker, no map to walk. The bucket catches up the moment someone asks, based on the time since \`last\`. Idle clients cost nothing and you never sweep them.

> **Why it matters:** a per-client timer does not scale. Ten thousand clients means ten thousand goroutines doing nothing. Lazy refill turns all of that into one line of arithmetic per request.

## 429 needs a number

\`429 Too Many Requests\` alone tells the client to back off but not for how long, so it retries immediately and gets rejected again. Add \`Retry-After\` in seconds:

\`\`\`go
wait := math.Ceil((1 - b.tokens) / l.refill)
\`\`\`

Round up, and never send zero. Most clients read the header as an integer, and zero invites the exact retry that failed.

## The clock comes from outside

Same rule as expiry. Inject \`now func() time.Time\`, and a test moves the clock forward a second to check that the next request passes. Sleeping for a second in a test costs a second per run and still flakes on a loaded machine.

Limit first, then decode, then write. A rejected request must not create anything, and it should not cost you the parse either. The limiter is cheap, the body is not.

That ordering also keeps the test honest. If the 429 path stored a link, the next valid create would receive the wrong code and the failure would look like a counter bug instead of a limiter bug.`,
    exercise: `A script is creating links as fast as it can, and the create endpoint needs a limit before the table fills up.

1. Build \`Limiter\` with a mutex, a \`map[string]*bucket\`, a capacity, a refill rate, and an injected clock.
2. \`Allow(key string) (bool, int)\` refills the bucket from the elapsed time, caps it at capacity, and takes one token when it can.
3. When no token is available, return the whole seconds to wait, rounded up and never below one.
4. Wire it into the create handler: on rejection answer 429 with \`Retry-After\` and \`{"error":"rate limited"}\` before touching the store.
5. Use capacity 2 and one token per second, send four creates from the same client, and move the clock forward one second before the last one.

\`\`\`
Expected output:
req-1 201 {"code":"0","target":"https://go.dev/one"}
req-2 201 {"code":"1","target":"https://go.dev/two"}
req-3 429 retry-after=1 {"error":"rate limited"}
req-4 201 {"code":"2","target":"https://go.dev/three"}
\`\`\``,
    hints: [
      "Store the last time the bucket was touched. The tokens to add are `now.Sub(last).Seconds() * refill`.",
      "Guard with `l.mu.Lock()` and `defer l.mu.Unlock()` at the top of `Allow`, because the create endpoint is the one place several clients meet.",
      "The wait value is `int(math.Ceil((1 - b.tokens) / l.refill))`, and the rejection branch sets `w.Header().Set(\"Retry-After\", strconv.Itoa(wait))` before `writeJSON`.",
    ],
    keyTakeaway: "Limit creation with a token bucket that refills from the elapsed time, and answer 429 with a real `Retry-After` so the client knows when to come back.",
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

Every part has been tested alone. The handler was tested with a fake store, the limiter with a fake clock, the store with no HTTP at all. None of that proves the parts work together.

## One table, one loop

An end to end test here is a list of requests and expectations:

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

Six fields describe any case in this service. Adding a case is one line, and the diff shows exactly which behaviour you gained.

## State lives between cases

This is the part unit tests hide. A create case makes code \`0\`. The redirect case uses \`0\`. The rate limit case needs the same client to have spent its tokens. So the server, the store, and the clock are built once, outside the loop, and each case may move the clock forward.

That makes the order matter. Say so with a comment, and keep the cases in the order a real client would produce them.

> **Gotcha:** a rejected request must not change state. The rate limit case sends three creates from one client. If the 429 path also stored a link, the next valid create would get the wrong code and the failure would look like a counter bug.

## Assert on what the client sees

Status, body, and for a redirect the \`Location\` header. Not internals. A test that reaches into the store to check a count passes while the API is broken.

Compare trimmed bodies. A trailing newline from an encoder is not a behaviour change, and failing on it costs an afternoon for nothing.

## Print PASS, count, and keep going

\`\`\`go
fmt.Printf("PASS %s\\n", tc.name)
\`\`\`

One line per case, then a total. On a failure, print what you got and what you wanted, then continue, so one run shows every break. Stopping at the first failure is also fine, it just needs more runs.

This last file is the same service from lesson 1 with nothing new except the harness. Create, redirect, miss, expiry, and limit all walk through one loop with one clock.

If a case is hard to express in the table, that is information. It usually means the behaviour depends on something you cannot inject yet, and injection is the fix.`,
    exercise: `Before the shortener ships you need one table that proves the whole flow, from create to redirect to rejection.

1. Build the server with a store, a limiter, and the injected clock, and register \`POST /links\` plus the redirect handler.
2. Seed one expired link under the code \`old\`, then define \`testCase\` with name, method, path, body, client, advance, want status, and want body.
3. Run each case through \`httptest\` with an \`X-Client\` header, move the clock by \`advance\` before the request, and compare status and trimmed body.
4. Cover create, redirect, unknown code, expired link, two creates from a second client, a rejected third create, and the same create succeeding after the refill.
5. Print \`PASS <name>\` per case and \`<passed>/<total> passed\` at the end.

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
      "Build the mux once and call `mux.ServeHTTP(rec, req)` so the test goes through the real routing, not the handler function.",
      "Set `req.Header.Set(\"X-Client\", tc.client)` before serving, otherwise every case shares the same bucket.",
      "Compare with `strings.TrimSpace(rec.Body.String())`, and skip the body check when `tc.wantBody` is empty, as it is for redirects.",
    ],
    keyTakeaway: "A service is done when one table of requests walks through create, redirect, miss, expiry, and limit, and every row agrees with the code.",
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
