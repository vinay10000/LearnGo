import type { Lesson } from "@/types/curriculum";

export const MODULE_36_LESSONS: Lesson[] = [
  {
    id: "36-01",
    moduleId: "36-build-a-log-aggregator",
    title: "The Log Record",
    slug: "the-log-record",
    explanationMarkdown: `# The Log Record

\`Record\` is a struct that holds one log line in memory. You convert the line to a \`Record\` before you search it, count it, or send it to another service. Every record has the same six fields.

The project uses one struct:

\`\`\`go
type Record struct {
	ID      int
	Time    time.Time
	Level   string // info, warn, error
	Service string
	Message string
	Fields  map[string]string
}
\`\`\`

| Field | Type | What it holds |
| :--- | :--- | :--- |
| \`ID\` | \`int\` | Position in the store. The index stores this value. |
| \`Time\` | \`time.Time\` | A real time value. Time range searches need a real time, not a string. |
| \`Level\` | \`string\` | One of three known values, kept as text. |
| \`Service\` | \`string\` | Name of the program that wrote the line. |
| \`Message\` | \`string\` | Text a person reads. |
| \`Fields\` | \`map[string]string\` | All other keys the writer sent. |

## What the Fields map holds

Services add new keys without warning you. One line has \`status=200\`. A later line has \`retry=2\` and \`region=eu-west\`. If you add one struct field for each key, you must change code and deploy again for each new key.

A map can hold any key. You lose checking at compile time. For example, \`rec.Fields["statsu"]\` compiles and returns an empty string. Read from the map only where the key came from the log line itself.

Map order is not fixed. Go changes map iteration order on purpose. The same record can print in a different order on each run. A test that compares printed output can fail for that reason alone.

## Why ID is an int

The search index maps a word to a list of record IDs. A \`[]int\` list sorts with a few machine instructions. Code compares ints with \`==\`. A string ID needs string comparison for each lookup. Code must also pad strings so they sort in the right order.

An int ID also makes retention simple. When you remove old records, you renumber the records that stay from \`1\` to \`n\`. The index then points to valid rows. With a string ID, you need a second table that maps old IDs to new IDs.

> **Why it matters:** The index, the boolean queries, and the time window all compare IDs. Use \`int\` for ID from the start. All three stay simple.

## How to print a Record in a fixed order

If a printer reads \`Fields\` directly with \`range\`, the order changes in each process. The printout can pass a test on your machine and fail in CI. Collect the keys, sort them, then print.

\`\`\`go
keys := make([]string, 0, len(r.Fields))
for k := range r.Fields {
	keys = append(keys, k)
}
sort.Strings(keys)
\`\`\`

Do this once, inside a \`String()\` method on \`Record\`. Then \`fmt.Println(rec)\` prints the same text on each run. Later lessons can print a record without extra work.

> **Gotcha:** Use a value receiver for this method. Use a pointer receiver only when the method writes to the struct.

\`Record\` only holds data. It does not lock, parse, or format data beyond the \`String()\` method. Other parts of the program read the value.`,
    exercise: `Write the \`Record\` type and a \`String()\` method.

1. Define \`Record\` with the six fields above. Use \`time.Time\` for \`Time\` and \`map[string]string\` for \`Fields\`.
2. Add a \`String()\` method. One record prints as \`id time level service message\`, then one \`key=value\` pair for each field.
3. Sort the field keys before printing. The order must not change between runs.
4. Build the record from the expected output. Print it with \`fmt.Println(rec)\`.
5. Print \`fields: <n>\` on the next line.

\`\`\`
Expected output:
7 2026-01-02T03:04:05Z error checkout payment declined region=eu-west status=402 user=u-4412
fields: 3
\`\`\``,
    hints: [
      "Use a `strings.Builder`. Write to it with `fmt.Fprintf`, then return `b.String()`.",
      "Collect the keys with `for k := range r.Fields`. Append each key to a slice. Call `sort.Strings(keys)` before you print.",
      "Start the line with `fmt.Fprintf(&b, \"%d %s %s %s %s\", r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service, r.Message)`.",
    ],
    keyTakeaway:
      "Give each log line the `Record` shape, store unknown keys in `Fields`, and sort the field keys before printing because Go changes map order on each run.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
	Fields  map[string]string
}

func main() {
	rec := Record{
		ID:      7,
		Time:    time.Date(2026, 1, 2, 3, 4, 5, 0, time.UTC),
		Level:   "error",
		Service: "checkout",
		Message: "payment declined",
		Fields: map[string]string{
			"user":   "u-4412",
			"status": "402",
			"region": "eu-west",
		},
	}

	// TODO: add a String method and print the whole record

	fmt.Println(rec.ID, rec.Level)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"strings"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
	Fields  map[string]string
}

func (r Record) String() string {
	keys := make([]string, 0, len(r.Fields))
	for k := range r.Fields {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	var b strings.Builder
	fmt.Fprintf(&b, "%d %s %s %s %s", r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service, r.Message)
	for _, k := range keys {
		fmt.Fprintf(&b, " %s=%s", k, r.Fields[k])
	}
	return b.String()
}

func main() {
	rec := Record{
		ID:      7,
		Time:    time.Date(2026, 1, 2, 3, 4, 5, 0, time.UTC),
		Level:   "error",
		Service: "checkout",
		Message: "payment declined",
		Fields: map[string]string{
			"user":   "u-4412",
			"status": "402",
			"region": "eu-west",
		},
	}

	fmt.Println(rec)
	fmt.Println("fields:", len(rec.Fields))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the record with sorted fields and the field count",
        type: "stdout_exact",
        expected: `7 2026-01-02T03:04:05Z error checkout payment declined region=eu-west status=402 user=u-4412
fields: 3`,
      },
    ],
  },
  {
    id: "36-02",
    moduleId: "36-build-a-log-aggregator",
    title: "Parse Structured Lines",
    slug: "parse-structured-lines",
    explanationMarkdown: `# Parse Structured Lines

\`parseLine\` converts one structured log line to a \`Record\`. The line starts with a timestamp. \`key=value\` pairs follow it. The \`msg\` value is quoted because it can contain spaces.

Here is the line to handle:

\`\`\`
2026-01-02T03:04:05Z level=info service=api msg="request handled" status=200
\`\`\`

\`msg\` is quoted because the message can contain spaces. Each other part is one word.

## Why strings.Fields is wrong here

\`strings.Fields\` treats a quote as a normal character. On the line above it returns six tokens. Two tokens are broken parts of the message: \`msg="request\` and \`handled"\`. The message is cut in two.

A regexp for the whole line does not fix this. Each added quoted field makes the pattern longer. The parser becomes hard to read.

You need a splitter with one rule. A space inside quotes is not a separator.

## How to write a quote-aware splitter

Walk the line one rune at a time. Keep one bool value, \`inQuote\`:

\`\`\`go
inQuote := false
for _, r := range line {
	switch {
	case r == '"':
		inQuote = !inQuote
	case r == ' ' && !inQuote:
		// end the current token
	default:
		// add the rune to the current token
	}
}
\`\`\`

Split on a space only when \`inQuote\` is false. Do not write the quote characters into the token. The result is \`msg=request handled\` as one token, with no quotes to remove later.

This splitter is short. It needs no extra package. You can test it with six lines of input.

## How parseLine handles bad lines

Real log files contain bad lines. Examples are a write that stopped part way, a startup banner, and a line in an older format. If the parser panics on the first bad line, the whole aggregator stops.

So \`parseLine\` returns \`(Record, error)\`. It returns an error when the first token is not a valid RFC 3339 timestamp. It also returns an error when a later token has no \`=\` in it. The caller counts the failure and goes to the next line.

\`\`\`go
rec, err := parseLine(id, line)
if err != nil {
	malformed++
	continue
}
\`\`\`

The ID comes from the caller, not from the line. \`len(records)+1\` gives the next free ID. IDs have no gaps when a line is skipped.

> **Rule of thumb:** A parser returns an error for bad input. It never panics. Panics are for programmer mistakes. A log line is not a programmer mistake.

\`strings.Cut(token, "=")\` splits the key and value in one call. It tells you if the separator was there. Use it instead of \`strings.Split\`. \`strings.Split\` returns a one-element slice when the separator is missing. That hides the failure.`,
    exercise: `Write a quote-aware splitter and a parser for structured lines.

1. Write \`splitFields(line string) []string\`. Split on spaces outside quotes. Drop the quote characters.
2. Write \`parseLine(id int, line string) (Record, error)\`. Parse the timestamp with \`time.Parse(time.RFC3339, ...)\`. Parse the remaining tokens with \`strings.Cut(token, "=")\`.
3. Put \`level\`, \`service\`, and \`msg\` in the struct fields. Put every other key in \`Fields\`.
4. Return an error for a bad timestamp. Return an error for a token without \`=\`. Count each bad line as malformed and go to the next line.
5. Print each parsed record as \`id time level service message\`. Then print \`malformed <n>\`.

\`\`\`
Expected output:
1 2026-01-02T03:04:05Z info api request handled
2 2026-01-02T03:04:06Z warn worker queue depth high
3 2026-01-02T03:04:07Z error api timeout after 30s
malformed 2
\`\`\``,
    hints: [
      "Use one `inQuote` bool while you walk the runes. A space ends a token only when `inQuote` is false.",
      "Use `strings.Cut(token, \"=\")`. The third return value is `false` when the separator is missing. That is your error case.",
      "Return early on a bad token: `if !ok { return Record{}, fmt.Errorf(\"bad field %q\", token) }`.",
    ],
    keyTakeaway:
      "Split on spaces only outside quotes, and return an error for bad input instead of panicking because a log file always contains bad lines.",
    starterCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
	Fields  map[string]string
}

var lines = []string{
	\`2026-01-02T03:04:05Z level=info service=api msg="request handled" status=200\`,
	\`2026-01-02T03:04:06Z level=warn service=worker msg="queue depth high" depth=42\`,
	\`this line is not structured\`,
	\`2026-01-02T03:04:07Z level=error service=api msg="timeout after 30s" status=504\`,
	\`level=info service=api\`,
}

func splitFields(line string) []string {
	return strings.Fields(line)
}

func main() {
	// TODO: parse every line and print the records

	fmt.Println("tokens:", len(splitFields(lines[0])))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
	Fields  map[string]string
}

var lines = []string{
	\`2026-01-02T03:04:05Z level=info service=api msg="request handled" status=200\`,
	\`2026-01-02T03:04:06Z level=warn service=worker msg="queue depth high" depth=42\`,
	\`this line is not structured\`,
	\`2026-01-02T03:04:07Z level=error service=api msg="timeout after 30s" status=504\`,
	\`level=info service=api\`,
}

func splitFields(line string) []string {
	var out []string
	var b strings.Builder
	inQuote := false

	for _, r := range line {
		switch {
		case r == '"':
			inQuote = !inQuote
		case r == ' ' && !inQuote:
			if b.Len() > 0 {
				out = append(out, b.String())
				b.Reset()
			}
		default:
			b.WriteRune(r)
		}
	}
	if b.Len() > 0 {
		out = append(out, b.String())
	}
	return out
}

func parseLine(id int, line string) (Record, error) {
	parts := splitFields(line)
	if len(parts) == 0 {
		return Record{}, fmt.Errorf("empty line")
	}

	t, err := time.Parse(time.RFC3339, parts[0])
	if err != nil {
		return Record{}, fmt.Errorf("bad time %q", parts[0])
	}

	rec := Record{ID: id, Time: t, Fields: map[string]string{}}
	for _, part := range parts[1:] {
		k, v, ok := strings.Cut(part, "=")
		if !ok {
			return Record{}, fmt.Errorf("bad field %q", part)
		}
		switch k {
		case "level":
			rec.Level = v
		case "service":
			rec.Service = v
		case "msg":
			rec.Message = v
		default:
			rec.Fields[k] = v
		}
	}
	return rec, nil
}

func main() {
	var records []Record
	malformed := 0

	for _, line := range lines {
		rec, err := parseLine(len(records)+1, line)
		if err != nil {
			malformed++
			continue
		}
		records = append(records, rec)
	}

	for _, r := range records {
		fmt.Println(r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service, r.Message)
	}
	fmt.Println("malformed", malformed)
}
`,
    tests: [
      {
        id: "t1",
        description: "Parses three records and counts two malformed lines",
        type: "stdout_exact",
        expected: `1 2026-01-02T03:04:05Z info api request handled
2 2026-01-02T03:04:06Z warn worker queue depth high
3 2026-01-02T03:04:07Z error api timeout after 30s
malformed 2`,
      },
    ],
  },
  {
    id: "36-03",
    moduleId: "36-build-a-log-aggregator",
    title: "An Inverted Index",
    slug: "an-inverted-index",
    explanationMarkdown: `# An Inverted Index

An inverted index maps each term to the IDs of the records that contain that term. A term is one word you store as a key. The list of IDs for one term is called a posting list. A search for \`timeout\` reads one posting list. It does not read every message.

Scanning works for a test with four records. It does not work well for ten million records in production. In a scan, each search reads every message.

Build the index when a record arrives. Read each word once then. Write down the record ID for each word.

## What the Index holds

The index is a map from a word to the records that contain it:

\`\`\`go
type Index struct {
	terms map[string][]int // term -> sorted record IDs
}
\`\`\`

\`terms["timeout"]\` answers "which records mention timeout?" with one map lookup. No scanning is needed. The cost is memory. Each word of each message is stored again as a key. Each occurrence also stores one int.

This trade is worth it here. Reads are much more common than writes. A log line is written once. People search it all day. If writes become more common than reads, move the index to disk. The map shape stays the same.

## Which terms to index

A query such as \`error AND api\` works only if \`error\` is a term. This is true even when no message contains the word \`error\`. So index the fields a user is likely to filter on, not only the message:

- every word of \`Message\`
- \`Level\`
- \`Service\`

Convert all terms to lowercase with \`strings.ToLower\` before you store them. Otherwise \`Error\` and \`error\` are two keys. A search for one misses half the data.

\`strings.Fields\` splits on any run of spaces. It handles double spaces and tabs with no extra code.

> **Why it matters:** Convert terms to lowercase when you write them to the index. The query code then stays small. If you convert terms when you read, you must convert every key on every query. You lose the direct map lookup.

## Why posting lists must stay sorted

Each posting list is appended in record order. It is already in ascending order. Keep it sorted. Lessons 4 and 5 walk two posting lists side by side. That walk is correct only when both lists are sorted.

Sorting on insert costs nothing here because IDs only increase. Sort again before you return a list. That extra sort protects later code, when records can be deleted and inserted again.

## How to print the index in term order

A map has no set order. Print a map directly and the result changes on each run. Collect the keys, sort them, then print:

\`\`\`go
terms := make([]string, 0, len(ix.terms))
for t := range ix.terms {
	terms = append(terms, t)
}
sort.Strings(terms)
\`\`\`

> **Gotcha:** Printing \`ix.terms\` with \`%v\` can look sorted on your machine. It is not sorted. Go changes the starting point of map iteration on each \`range\`. \`fmt\` uses the same order.`,
    exercise: `Build an inverted index over four records.

1. Define \`Index\` with one field, \`terms map[string][]int\`.
2. Write \`NewIndex()\`. Write an \`Add(r Record)\` method. Lowercase the message words, the level, and the service. Append \`r.ID\` to each term.
3. Index the four records below.
4. Print \`terms: <n>\`. Here \`n\` is the number of distinct terms.
5. Print every term in sorted order as \`term: [ids]\`.

\`\`\`
Expected output:
terms: 11
api: [1 3]
depth: [2]
error: [3 4]
handled: [1]
high: [2]
info: [1]
queue: [2 4]
request: [1 3]
timeout: [3 4]
warn: [2]
worker: [2 4]
\`\`\``,
    hints: [
      "Use `strings.Fields(strings.ToLower(r.Message))` for the message words. Add the lowercased level and service as two more terms.",
      "Use `ix.terms[t] = append(ix.terms[t], r.ID)`. A missing key gives a nil slice. `append` handles a nil slice.",
      "Collect the keys into a slice. Call `sort.Strings(keys)` before the print loop. Print with `fmt.Println(t+\":\", ids)`.",
    ],
    keyTakeaway:
      "An inverted index maps each term to sorted IDs with one map lookup per search, so store terms in lowercase when you add a record.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type Record struct {
	ID      int
	Level   string
	Service string
	Message string
}

type Index struct {
	terms map[string][]int
}

func NewIndex() *Index {
	return &Index{terms: map[string][]int{}}
}

func (ix *Index) Add(r Record) {
	// TODO: index the message words, the level, and the service

	ix.terms[r.Service] = append(ix.terms[r.Service], r.ID)
}

func main() {
	records := []Record{
		{ID: 1, Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Level: "error", Service: "worker", Message: "queue timeout"},
	}

	ix := NewIndex()
	for _, r := range records {
		ix.Add(r)
	}

	fmt.Println("terms:", len(ix.terms))
	_ = strings.ToLower
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"strings"
)

type Record struct {
	ID      int
	Level   string
	Service string
	Message string
}

type Index struct {
	terms map[string][]int
}

func NewIndex() *Index {
	return &Index{terms: map[string][]int{}}
}

func (ix *Index) Add(r Record) {
	for _, t := range recordTerms(r) {
		ix.terms[t] = append(ix.terms[t], r.ID)
	}
}

func recordTerms(r Record) []string {
	var out []string
	out = append(out, strings.Fields(strings.ToLower(r.Message))...)
	out = append(out, strings.ToLower(r.Level))
	out = append(out, strings.ToLower(r.Service))
	return out
}

func main() {
	records := []Record{
		{ID: 1, Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Level: "error", Service: "worker", Message: "queue timeout"},
	}

	ix := NewIndex()
	for _, r := range records {
		ix.Add(r)
	}

	terms := make([]string, 0, len(ix.terms))
	for t := range ix.terms {
		terms = append(terms, t)
	}
	sort.Strings(terms)

	fmt.Println("terms:", len(terms))
	for _, t := range terms {
		ids := ix.terms[t]
		sort.Ints(ids)
		fmt.Println(t+":", ids)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Indexes eleven terms and prints them in sorted order",
        type: "stdout_exact",
        expected: `terms: 11
api: [1 3]
depth: [2]
error: [3 4]
handled: [1]
high: [2]
info: [1]
queue: [2 4]
request: [1 3]
timeout: [3 4]
warn: [2]
worker: [2 4]`,
      },
    ],
  },
  {
    id: "36-04",
    moduleId: "36-build-a-log-aggregator",
    title: "Search with Boolean Queries",
    slug: "search-with-boolean-queries",
    explanationMarkdown: `# Search with Boolean Queries

Boolean search combines two terms with \`AND\` or \`OR\`. \`AND\` returns IDs that are in both posting lists. \`OR\` returns IDs that are in either posting list. Code gets both results by walking two sorted lists together.

## How AND and OR use sorted lists

\`AND\` means "in both lists". \`OR\` means "in either list". Each posting list is already sorted by ID. Walk two lists together. You do not need to build a set. A set is a collection that stores each value once and checks quickly if a value is present.

| Query | Lists | Result |
| :--- | :--- | :--- |
| \`error AND timeout\` | \`[3 4]\` and \`[3 4]\` | \`[3 4]\` |
| \`api OR worker\` | \`[1 3 5]\` and \`[2 4]\` | \`[1 2 3 4 5]\` |
| \`error AND api\` | \`[3 4]\` and \`[1 3 5]\` | \`[3]\` |

The walk uses two indexes, \`i\` and \`j\`. An index here is a position in a list. At each step look at \`a[i]\` and \`b[j]\`. If the values match, write the value to the result. Move both indexes forward one step. If \`a[i]\` is smaller, move \`i\` forward one step. Otherwise move \`j\` forward one step. That is the whole method.

The walk takes time proportional to the sum of the two list lengths. It creates only the result slice. It uses no map, no set, and no sorting at the end.

## How sorted order helps

Sorted order lets code skip values. When \`a[i] < b[j]\`, each value in \`a\` before \`i\` is also smaller. None of those values can appear in \`b\`. You can drop \`a[i]\` safely. The drop costs one comparison.

For union, use the same walk. Write the smaller value to the result as you go. When one list ends, append the values that are left in both lists.

\`\`\`go
case a[i] == b[j]:
	out = append(out, a[i])
	i++
	j++
case a[i] < b[j]:
	out = append(out, a[i])
	i++
\`\`\`

> **Gotcha:** If a posting list is not sorted, both functions return wrong answers with no error. The index sorts on insert for this reason. Lesson 8 rebuilds the index after renumbering for the same reason.

## How unknown terms work

\`ix.terms["nonexistent"]\` returns a nil slice. A nil slice means no value is stored here. That is the right answer. No records contain the term. Both helpers handle a nil input. \`len(nil) == 0\` is true, so the loop never runs.

Return \`[]int{}\` rather than \`nil\` when you want the print to read \`[]\`. \`fmt\` prints both the same way. JSON does not. A nil slice becomes \`null\` in JSON. Lesson 7 must send \`[]\`.

## How to parse the query

Support one operator between two terms. \`strings.Fields\` gives three parts. \`strings.EqualFold(parts[1], "AND")\` picks the operation. Treat anything else as OR.

This limit is deliberate. A full query language needs precedence, parentheses, and NOT. Precedence is the order in which operators are applied. Build the two basic operations first. Each larger query is built from them.

> **Rule of thumb:** Intersection and union on sorted slices are the only two basic operations you need. All other queries arrange these two operations.`,
    exercise: `Write AND and OR search on top of the index.

1. Write \`intersect(a, b []int) []int\` and \`union(a, b []int) []int\`. Walk two sorted slices in each function.
2. Write \`search(ix *Index, query string) []int\`. Split the query into three fields. Pick AND or OR from the middle field.
3. Index the five records below.
4. Run the four queries. Print \`<query> => [ids]\`.
5. The last query matches nothing. It must print \`[]\`.

\`\`\`
Expected output:
error AND timeout => [3 4]
api OR worker => [1 2 3 4 5]
error AND api => [3]
error AND info => []
\`\`\``,
    hints: [
      "Use two positions, `i` and `j`. Move `i` forward when `a[i] < b[j]`. Move `j` forward when it is larger. Move both forward on a match.",
      "For union, write the smaller value as you move forward. When a position reaches the end, use `out = append(out, a[i:]...)` and the same form for `b[j:]`.",
      "Start the result with `out := []int{}`. An empty match then prints `[]`, not `null` in JSON later.",
    ],
    keyTakeaway:
      "`AND` is intersection and `OR` is union on two sorted slices, so keep posting lists sorted and search stays a short walk over two lists.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type Record struct {
	ID      int
	Level   string
	Service string
	Message string
}

type Index struct {
	terms map[string][]int
}

func NewIndex() *Index {
	return &Index{terms: map[string][]int{}}
}

func (ix *Index) Add(r Record) {
	for _, t := range recordTerms(r) {
		ix.terms[t] = append(ix.terms[t], r.ID)
	}
}

func recordTerms(r Record) []string {
	var out []string
	out = append(out, strings.Fields(strings.ToLower(r.Message))...)
	out = append(out, strings.ToLower(r.Level))
	out = append(out, strings.ToLower(r.Service))
	return out
}

func intersect(a, b []int) []int {
	// TODO: walk both sorted slices
	return a
}

func union(a, b []int) []int {
	// TODO: walk both sorted slices
	return a
}

func search(ix *Index, query string) []int {
	parts := strings.Fields(query)
	if len(parts) != 3 {
		return []int{}
	}
	left := ix.terms[strings.ToLower(parts[0])]
	right := ix.terms[strings.ToLower(parts[2])]
	if strings.EqualFold(parts[1], "AND") {
		return intersect(left, right)
	}
	return union(left, right)
}

func main() {
	records := []Record{
		{ID: 1, Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Level: "error", Service: "worker", Message: "queue timeout"},
		{ID: 5, Level: "info", Service: "api", Message: "health check ok"},
	}

	ix := NewIndex()
	for _, r := range records {
		ix.Add(r)
	}

	queries := []string{
		"error AND timeout",
		"api OR worker",
		"error AND api",
		"error AND info",
	}
	for _, q := range queries {
		fmt.Println(q, "=>", search(ix, q))
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type Record struct {
	ID      int
	Level   string
	Service string
	Message string
}

type Index struct {
	terms map[string][]int
}

func NewIndex() *Index {
	return &Index{terms: map[string][]int{}}
}

func (ix *Index) Add(r Record) {
	for _, t := range recordTerms(r) {
		ix.terms[t] = append(ix.terms[t], r.ID)
	}
}

func recordTerms(r Record) []string {
	var out []string
	out = append(out, strings.Fields(strings.ToLower(r.Message))...)
	out = append(out, strings.ToLower(r.Level))
	out = append(out, strings.ToLower(r.Service))
	return out
}

func intersect(a, b []int) []int {
	out := []int{}
	i, j := 0, 0
	for i < len(a) && j < len(b) {
		switch {
		case a[i] == b[j]:
			out = append(out, a[i])
			i++
			j++
		case a[i] < b[j]:
			i++
		default:
			j++
		}
	}
	return out
}

func union(a, b []int) []int {
	out := []int{}
	i, j := 0, 0
	for i < len(a) && j < len(b) {
		switch {
		case a[i] == b[j]:
			out = append(out, a[i])
			i++
			j++
		case a[i] < b[j]:
			out = append(out, a[i])
			i++
		default:
			out = append(out, b[j])
			j++
		}
	}
	out = append(out, a[i:]...)
	out = append(out, b[j:]...)
	return out
}

func search(ix *Index, query string) []int {
	parts := strings.Fields(query)
	if len(parts) != 3 {
		return []int{}
	}
	left := ix.terms[strings.ToLower(parts[0])]
	right := ix.terms[strings.ToLower(parts[2])]
	if strings.EqualFold(parts[1], "AND") {
		return intersect(left, right)
	}
	return union(left, right)
}

func main() {
	records := []Record{
		{ID: 1, Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Level: "error", Service: "worker", Message: "queue timeout"},
		{ID: 5, Level: "info", Service: "api", Message: "health check ok"},
	}

	ix := NewIndex()
	for _, r := range records {
		ix.Add(r)
	}

	queries := []string{
		"error AND timeout",
		"api OR worker",
		"error AND api",
		"error AND info",
	}
	for _, q := range queries {
		fmt.Println(q, "=>", search(ix, q))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Runs four boolean queries and prints the matching IDs",
        type: "stdout_exact",
        expected: `error AND timeout => [3 4]
api OR worker => [1 2 3 4 5]
error AND api => [3]
error AND info => []`,
      },
    ],
  },
  {
    id: "36-05",
    moduleId: "36-build-a-log-aggregator",
    title: "Time-Range Queries",
    slug: "time-range-queries",
    explanationMarkdown: `# Time-Range Queries

A time-range query returns the records whose \`Time\` is from \`from\` to \`to\`. Term search cannot answer "what happened between 03:05 and 03:07?" You need records in time order. You also need a fast way to find the first and last positions in the window.

## How to keep records in time order

A time window is one part of a sorted list, from a start position to an end position. This works only if the list is sorted by \`Time\`. Sort once when you load the records:

\`\`\`go
sort.SliceStable(recs, func(i, j int) bool {
	return recs[i].Time.Before(recs[j].Time)
})
\`\`\`

\`SliceStable\` keeps records with the same timestamp in their original order. With \`sort.Slice\`, records with the same time can swap positions between runs. A test that prints both lines can then fail at random. Logs have many records in the same second, so stable order matters here.

IDs no longer run in order after a sort. That is fine. The ID names the record. Time order is a separate ordering. Never renumber records to make the print look tidy.

## How sort.Search finds the window start and end

\`sort.Search\` does a binary search. A binary search on a sorted list checks the middle value. It then searches the left half or the right half. \`sort.Search\` takes a length and a predicate. A predicate is a function that returns true or false. The predicate must return false first, then true. \`sort.Search\` returns the first index where the predicate is true. That is the shape of "first record at or after this instant":

\`\`\`go
lo := sort.Search(len(recs), func(i int) bool {
	return !recs[i].Time.Before(from)
})
\`\`\`

Read it as "the first record whose time is not before \`from\`". The \`!\` does the work. \`Before\` returns false for equal times and later times. Negating it makes the predicate true at the start of the window.

Find the end with the same call and \`to\`:

\`\`\`go
hi := sort.Search(len(recs), func(i int) bool {
	return !recs[i].Time.Before(to)
})
\`\`\`

The window is \`recs[lo:hi]\`. Two binary searches find it. The size of the window does not matter.

> **Why it matters:** A linear scan is a check of each record in order. A scan over a day of logs reads millions of records to return four. Two binary searches use about 40 comparisons. Both give the same answer.

## What from and to mean

Using \`!Before\` at both ends gives \`[from, to)\`. \`from\` is included. \`to\` is not included. This form is called half-open. The start is included and the end is excluded.

Adjacent windows then fit together with no gap and no duplicate record. \`[03:05, 03:07)\` and \`[03:07, 03:09)\` cover 03:05 through 03:08 exactly once. If both ends were included, the record at 03:07 would appear in both windows. Each count would be wrong.

Go slice bounds use the same half-open rule. Almost every metrics system uses it too. Pick it once and keep it.

> **Gotcha:** \`lo\` can be greater than \`hi\` if the caller passes \`from\` after \`to\`. Guard this case, or \`recs[lo:hi]\` panics. Return an empty slice for a reversed window.

## What to print

Print the window bounds and the count on one line. Then print one line per record. Print the time with \`Format(time.RFC3339)\`, not with \`%v\`. The default format of \`time.Time\` includes a timezone name. For a value from \`time.Now\`, it also includes a monotonic reading. A monotonic reading is an extra counter Go adds to that time. The default format is not stable enough for a test.`,
    exercise: `Replace the scan with two binary searches.

1. Sort the five records by \`Time\` with \`sort.SliceStable\`.
2. Write \`window(recs []Record, from, to time.Time) []Record\`. Use two \`sort.Search\` calls.
3. Include \`from\`. Exclude \`to\`.
4. Run two adjacent windows: \`03:05:00Z..03:07:00Z\` and \`03:07:00Z..03:09:00Z\`.
5. Print \`window <from>..<to> hits=<n>\`. Then print \`<id> <time> <level> <service>\` for each hit.

\`\`\`
Expected output:
window 2026-01-02T03:05:00Z..2026-01-02T03:07:00Z hits=2
2 2026-01-02T03:05:00Z warn worker
3 2026-01-02T03:06:00Z error api
window 2026-01-02T03:07:00Z..2026-01-02T03:09:00Z hits=2
4 2026-01-02T03:07:00Z error worker
5 2026-01-02T03:08:00Z info api
\`\`\``,
    hints: [
      "Use a predicate that is false for records before the window start and true from the start onward: `sort.Search` needs this form.",
      "Use `!recs[i].Time.Before(from)` for the start. Use `!recs[i].Time.Before(to)` for the end.",
      "Return `recs[lo:hi]`. Print the time with `Format(time.RFC3339)`, never with `%v`.",
    ],
    keyTakeaway:
      "Keep records sorted by time, find the window with two `sort.Search` calls, and use `[from, to)` so adjacent windows do not overlap or leave a gap.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
}

func at(hh, mm, ss int) time.Time {
	return time.Date(2026, 1, 2, hh, mm, ss, 0, time.UTC)
}

func window(recs []Record, from, to time.Time) []Record {
	var out []Record
	for _, r := range recs {
		if r.Time.After(from) && r.Time.Before(to) {
			out = append(out, r)
		}
	}
	return out
}

func main() {
	recs := []Record{
		{ID: 1, Time: at(3, 4, 0), Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Time: at(3, 5, 0), Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Time: at(3, 6, 0), Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Time: at(3, 7, 0), Level: "error", Service: "worker", Message: "queue timeout"},
		{ID: 5, Time: at(3, 8, 0), Level: "info", Service: "api", Message: "health check ok"},
	}

	windows := [][2]time.Time{
		{at(3, 5, 0), at(3, 7, 0)},
		{at(3, 7, 0), at(3, 9, 0)},
	}
	for _, w := range windows {
		hits := window(recs, w[0], w[1])
		fmt.Printf("window %s..%s hits=%d\\n", w[0].Format(time.RFC3339), w[1].Format(time.RFC3339), len(hits))
		for _, r := range hits {
			fmt.Println(r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service)
		}
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
}

func at(hh, mm, ss int) time.Time {
	return time.Date(2026, 1, 2, hh, mm, ss, 0, time.UTC)
}

func window(recs []Record, from, to time.Time) []Record {
	if to.Before(from) {
		return nil
	}
	lo := sort.Search(len(recs), func(i int) bool {
		return !recs[i].Time.Before(from)
	})
	hi := sort.Search(len(recs), func(i int) bool {
		return !recs[i].Time.Before(to)
	})
	return recs[lo:hi]
}

func main() {
	recs := []Record{
		{ID: 1, Time: at(3, 4, 0), Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Time: at(3, 5, 0), Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Time: at(3, 6, 0), Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Time: at(3, 7, 0), Level: "error", Service: "worker", Message: "queue timeout"},
		{ID: 5, Time: at(3, 8, 0), Level: "info", Service: "api", Message: "health check ok"},
	}

	sort.SliceStable(recs, func(i, j int) bool {
		return recs[i].Time.Before(recs[j].Time)
	})

	windows := [][2]time.Time{
		{at(3, 5, 0), at(3, 7, 0)},
		{at(3, 7, 0), at(3, 9, 0)},
	}
	for _, w := range windows {
		hits := window(recs, w[0], w[1])
		fmt.Printf("window %s..%s hits=%d\\n", w[0].Format(time.RFC3339), w[1].Format(time.RFC3339), len(hits))
		for _, r := range hits {
			fmt.Println(r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service)
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Returns two records per window with no overlap at the boundary",
        type: "stdout_exact",
        expected: `window 2026-01-02T03:05:00Z..2026-01-02T03:07:00Z hits=2
2 2026-01-02T03:05:00Z warn worker
3 2026-01-02T03:06:00Z error api
window 2026-01-02T03:07:00Z..2026-01-02T03:09:00Z hits=2
4 2026-01-02T03:07:00Z error worker
5 2026-01-02T03:08:00Z info api`,
      },
    ],
  },
  {
    id: "36-06",
    moduleId: "36-build-a-log-aggregator",
    title: "Real-Time Tail",
    slug: "real-time-tail",
    explanationMarkdown: `# Real-Time Tail

A real-time tail sends each new record to followers as it arrives. Search reads records that are already stored. A tail waits for new records. The publisher sends each new record to each follower channel.

## What a follower is

Each subscriber gets its own channel. A channel carries \`Record\` values from the publisher to one follower. The publisher sends every new record to every channel. The follower reads from its channel in a loop. It prints or forwards each value it gets.

\`\`\`go
type Tail struct {
	mu   sync.RWMutex
	subs []*subscriber
}

type subscriber struct {
	Name string
	Ch   chan Record
}
\`\`\`

The buffer size is the number of records a channel can hold before a send must wait. A buffer of zero means the publisher blocks until the follower is ready. "Blocks" means the send waits and does no other work. A buffer of eight means the follower can fall eight records behind before a record is dropped. A dropped record is not sent to that follower.

Choose this number for your case. Do not use it as a default. Size it from the burst you expect. A burst is a short period with many records at once. Also consider the slowest reader you accept.

## How Publish sends one record to all followers

Adding and removing followers changes the slice. Publishing only reads the slice. \`sync.RWMutex\` fits this split. An \`RWMutex\` is a lock with two modes. Many readers can hold the read lock at the same time. Only one writer can hold the write lock at a time.

\`\`\`go
func (t *Tail) Publish(r Record) {
	t.mu.RLock()
	defer t.mu.RUnlock()
	for _, s := range t.subs {
		select {
		case s.Ch <- r:
		default:
		}
	}
}
\`\`\`

Many publishers can hold the read lock at once. \`Subscribe\` takes the write lock to append a follower. With a plain \`Mutex\`, two publishes wait behind each other for no reason. A plain \`Mutex\` allows only one holder at a time.

> **Gotcha:** Do not hold the lock while a follower does slow work. The send is fast because the channel has a buffer. If your code writes to a network inside the loop, each other follower waits for the slowest follower.

## Why Publish drops a record when a buffer is full

The \`default\` branch is the important line. Without it, one follower that does not read fills its buffer. The publisher then blocks on that channel. No other follower gets later records.

With \`default\`, a full buffer means the record is dropped for that follower only. This is the right trade for a live tail. A dashboard can miss three lines. A dashboard must not stop each other dashboard.

Count the drops. Print the count. A printed \`dropped 2\` gives you clear information.

> **Rule of thumb:** A live feed drops records and reports the count. A durable queue retries and never drops records. Durable means the records stay stored until they are read. Know which kind you are building.

## How closing and draining work

Close each channel when the tail shuts down. If you do not close them, follower loops block forever. Closing is a write operation. It takes the write lock. Close the channels after the last publish.

In the exercise, code drains each buffer after publishing. A real follower reads its channel in a loop. A real tail runs one goroutine for each subscriber. A goroutine is a function that runs at the same time as other code. The next lesson uses the same send-to-many-followers pattern behind HTTP.

Print the follower name. Print how many records it saw. Print how many it missed.`,
    exercise: `Write the subscriber send code for the live tail.

1. Define \`Tail\` with an \`RWMutex\` and a slice of subscribers. Define a \`subscriber\` with a name and a buffered channel.
2. Write \`Subscribe(name string, buf int) *subscriber\` and \`Subscribers() []*subscriber\`. Use the lock in both methods.
3. Write \`Publish(r Record)\`. Send to each channel with a \`select\`. Use a \`default\` branch that drops the record for that follower.
4. Subscribe \`A\` with a buffer of 8. Subscribe \`B\` with a buffer of 2. Publish four records.
5. Print \`follower <name>: <seen> (dropped <n>)\`. Then print each record the follower kept as \`  <id> <level> <service>\`.

\`\`\`
Expected output:
follower A: 4 (dropped 0)
  1 info api
  2 info api
  3 info api
  4 info api
follower B: 2 (dropped 2)
  1 info api
  2 info api
\`\`\``,
    hints: [
      "Use a buffered channel and a `select` with a `default` branch. Send if there is room. Do nothing if there is no room.",
      "Use `RLock` in `Publish` and `Subscribers`. Use `Lock` in `Subscribe`. Only the subscribe path changes the slice.",
      "Use `len(s.Ch)` for the number of buffered records. Dropped is `sent - len(s.Ch)`. Drain with `for len(s.Ch) > 0 { r := <-s.Ch }`.",
    ],
    keyTakeaway:
      "Give each follower its own buffered channel, publish under a read lock, and drop on a full buffer so one slow reader cannot stop the writer.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

type Record struct {
	ID      int
	Level   string
	Service string
	Message string
}

type Tail struct {
	mu   sync.RWMutex
	subs []*subscriber
}

type subscriber struct {
	Name string
	Ch   chan Record
}

func NewTail() *Tail {
	return &Tail{}
}

func (t *Tail) Subscribe(name string, buf int) *subscriber {
	t.mu.Lock()
	defer t.mu.Unlock()
	s := &subscriber{Name: name, Ch: make(chan Record, buf)}
	t.subs = append(t.subs, s)
	return s
}

func (t *Tail) Subscribers() []*subscriber {
	t.mu.RLock()
	defer t.mu.RUnlock()
	return append([]*subscriber(nil), t.subs...)
}

func (t *Tail) Publish(r Record) {
	t.mu.RLock()
	defer t.mu.RUnlock()

	// TODO: send to every subscriber, drop when the buffer is full

	if len(t.subs) > 0 {
		t.subs[0].Ch <- r
	}
}

func main() {
	tail := NewTail()
	tail.Subscribe("A", 8)
	tail.Subscribe("B", 2)

	sent := 0
	for i := 1; i <= 4; i++ {
		tail.Publish(Record{ID: i, Level: "info", Service: "api", Message: "line"})
		sent++
	}

	for _, s := range tail.Subscribers() {
		fmt.Printf("follower %s: %d (dropped %d)\\n", s.Name, len(s.Ch), sent-len(s.Ch))
		for len(s.Ch) > 0 {
			r := <-s.Ch
			fmt.Printf("  %d %s %s\\n", r.ID, r.Level, r.Service)
		}
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

type Record struct {
	ID      int
	Level   string
	Service string
	Message string
}

type Tail struct {
	mu   sync.RWMutex
	subs []*subscriber
}

type subscriber struct {
	Name string
	Ch   chan Record
}

func NewTail() *Tail {
	return &Tail{}
}

func (t *Tail) Subscribe(name string, buf int) *subscriber {
	t.mu.Lock()
	defer t.mu.Unlock()
	s := &subscriber{Name: name, Ch: make(chan Record, buf)}
	t.subs = append(t.subs, s)
	return s
}

func (t *Tail) Subscribers() []*subscriber {
	t.mu.RLock()
	defer t.mu.RUnlock()
	return append([]*subscriber(nil), t.subs...)
}

func (t *Tail) Publish(r Record) {
	t.mu.RLock()
	defer t.mu.RUnlock()

	for _, s := range t.subs {
		select {
		case s.Ch <- r:
		default:
		}
	}
}

func main() {
	tail := NewTail()
	tail.Subscribe("A", 8)
	tail.Subscribe("B", 2)

	sent := 0
	for i := 1; i <= 4; i++ {
		tail.Publish(Record{ID: i, Level: "info", Service: "api", Message: "line"})
		sent++
	}

	for _, s := range tail.Subscribers() {
		fmt.Printf("follower %s: %d (dropped %d)\\n", s.Name, len(s.Ch), sent-len(s.Ch))
		for len(s.Ch) > 0 {
			r := <-s.Ch
			fmt.Printf("  %d %s %s\\n", r.ID, r.Level, r.Service)
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Follower A keeps all four records and B drops two",
        type: "stdout_exact",
        expected: `follower A: 4 (dropped 0)
  1 info api
  2 info api
  3 info api
  4 info api
follower B: 2 (dropped 2)
  1 info api
  2 info api`,
      },
    ],
  },
  {
    id: "36-07",
    moduleId: "36-build-a-log-aggregator",
    title: "A REST Search API",
    slug: "a-rest-search-api",
    explanationMarkdown: `# A REST Search API

A REST search API runs search over HTTP and returns the result as JSON. HTTP is the protocol browsers use to send requests and get responses. JSON is a text format for structured data. A handler is a function that handles one HTTP request. This handler checks the method. It reads the query string. It calls the search code you already have. It writes JSON.

## How the handler works

\`http.HandlerFunc\` is a function with a writer and a request. You do not need a framework:

\`\`\`go
func newSearchHandler(ix *Index, recs []Record) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			// 405
			return
		}
		// parse, search, write
	}
}
\`\`\`

The returned function keeps the index and the records from the outer function. This is called capturing the values. The handler then uses only the values passed to it. You can test it with no global variables.

The query string arrives through \`r.URL.Query()\`. One detail matters. A \`+\` in a query means a space. So \`q=error+service=api\` decodes to \`error service=api\`. \`strings.Fields\` then gives you two parts. The part with \`=\` is a field filter. It is not a search term.

## What an error response contains

A status code is a number in an HTTP response. It says if the request succeeded or failed. A client that gets only \`400\` cannot tell which parameter was wrong. Send both a status code and a body. The body is the text of the response.

\`\`\`go
writeJSON(w, http.StatusBadRequest, errorResult{Error: "bad from"})
\`\`\`

Order the checks. Put the cheapest and most obvious failure first. Check the method first. Then check \`from\`. Then check \`to\`. Then run the search. A wrong method must not cost a timestamp parse.

The success body has one shape for each query:

\`\`\`json
{"count":1,"ids":[3]}
\`\`\`

Use a struct with tags, not a map. A tag is text after a struct field that controls JSON output. Struct fields are converted to JSON in declaration order. To marshal means to convert a Go value to JSON bytes. The JSON is the same on each run, byte for byte. A test can compare it. A map sorts its keys. You have less control over the shape you send with a map.

Start the IDs slice as \`[]int{}\`. A nil slice becomes \`null\` in JSON. Each client then needs a null check for an empty result.

> **Why it matters:** \`null\` and \`[]\` mean the same thing to you. They mean different things to JSON clients. Send \`[]\` and client code stays simple.

## How httptest tests a handler

\`httptest.NewRecorder\` is an \`http.ResponseWriter\` that records what you write. \`httptest.NewRequest\` builds a request from a method and a target. Together they run the whole handler with no port and no listener. A port is a numbered endpoint for network traffic. A listener is code that waits for network requests. With no port or listener, the test is stable:

\`\`\`go
req := httptest.NewRequest("GET", "/search?q=error", nil)
rec := httptest.NewRecorder()
h(rec, req)
fmt.Println(rec.Code, rec.Body.String())
\`\`\`

This test works in the playground and in a real repo. It runs in microseconds. A microsecond is one millionth of a second.

> **Gotcha:** \`w.WriteHeader\` must come before \`w.Write\`. After the first write, the status is already sent. A later call to \`WriteHeader\` logs a warning and does nothing.`,
    exercise: `Expose search as one GET endpoint.

1. Build the index over five records. Pass it to \`newSearchHandler(ix, recs)\`.
2. Reject each method other than GET. Return 405 and \`{"error":"method not allowed"}\`.
3. Parse \`from\` and \`to\` as RFC 3339. On failure, return 400 and \`{"error":"bad from"}\`.
4. Filter records by the half-open window \`[from, to)\`. Filter by each part of \`q\`. A plain word is an index term. A \`key=value\` part is a field filter.
5. Return \`{"count":<n>,"ids":[...]}\` with 200. Run the three requests. Print \`<case>: <status> <body>\`.

\`\`\`
Expected output:
case 1: 200 {"count":1,"ids":[3]}
case 2: 400 {"error":"bad from"}
case 3: 405 {"error":"method not allowed"}
\`\`\``,
    hints: [
      "Marshal a struct, not a map. Use `json.Marshal`. It writes struct fields in declaration order, so the body is the same on each run.",
      "`q=error+service=api` arrives as `error service=api`. Split it with `strings.Fields`. Use `strings.Cut(part, \"=\")` to tell a filter from a term.",
      "Write the status first with `w.WriteHeader(status)`. Then write the body with `w.Write(body)`. Start IDs as `[]int{}` so an empty result stays `[]`.",
    ],
    keyTakeaway:
      "A handler checks the method, checks the inputs, calls the search, and writes JSON, and `httptest` tests it with no port or listener.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
	Fields  map[string]string
}

type searchResult struct {
	Count int   \`json:"count"\`
	IDs   []int \`json:"ids"\`
}

func newSearchHandler(recs []Record) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// TODO: check the method, parse from and to, filter, write JSON

		body, _ := json.Marshal(searchResult{IDs: []int{}})
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		w.Write(body)
	}
}

func at(hh, mm, ss int) time.Time {
	return time.Date(2026, 1, 2, hh, mm, ss, 0, time.UTC)
}

func main() {
	recs := []Record{
		{ID: 1, Time: at(3, 4, 0), Level: "info", Service: "api", Message: "request handled", Fields: map[string]string{}},
		{ID: 2, Time: at(3, 5, 0), Level: "warn", Service: "worker", Message: "queue depth high", Fields: map[string]string{}},
		{ID: 3, Time: at(3, 6, 0), Level: "error", Service: "api", Message: "request timeout", Fields: map[string]string{}},
		{ID: 4, Time: at(3, 7, 0), Level: "error", Service: "worker", Message: "queue timeout", Fields: map[string]string{}},
		{ID: 5, Time: at(3, 8, 0), Level: "info", Service: "api", Message: "health check ok", Fields: map[string]string{}},
	}

	h := newSearchHandler(recs)

	cases := []struct {
		name   string
		method string
		target string
	}{
		{"case 1", http.MethodGet, "/search?q=error+service=api&from=2026-01-02T03:00:00Z&to=2026-01-02T04:00:00Z"},
		{"case 2", http.MethodGet, "/search?q=error&from=yesterday&to=2026-01-02T04:00:00Z"},
		{"case 3", http.MethodPost, "/search?q=error&from=2026-01-02T03:00:00Z&to=2026-01-02T04:00:00Z"},
	}

	for _, c := range cases {
		req := httptest.NewRequest(c.method, c.target, nil)
		rec := httptest.NewRecorder()
		h(rec, req)
		fmt.Printf("%s: %d %s\\n", c.name, rec.Code, rec.Body.String())
	}
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
	Fields  map[string]string
}

type Index struct {
	terms map[string][]int
}

func NewIndex() *Index {
	return &Index{terms: map[string][]int{}}
}

func (ix *Index) Add(r Record) {
	for _, t := range recordTerms(r) {
		ix.terms[t] = append(ix.terms[t], r.ID)
	}
}

func recordTerms(r Record) []string {
	var out []string
	out = append(out, strings.Fields(strings.ToLower(r.Message))...)
	out = append(out, strings.ToLower(r.Level))
	out = append(out, strings.ToLower(r.Service))
	return out
}

func hasID(ids []int, id int) bool {
	for _, v := range ids {
		if v == id {
			return true
		}
	}
	return false
}

type searchResult struct {
	Count int   \`json:"count"\`
	IDs   []int \`json:"ids"\`
}

type errorResult struct {
	Error string \`json:"error"\`
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	body, err := json.Marshal(v)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(body)
}

func matches(ix *Index, rec Record, q string) bool {
	for _, part := range strings.Fields(q) {
		if k, v, ok := strings.Cut(part, "="); ok {
			switch k {
			case "service":
				if rec.Service != v {
					return false
				}
			case "level":
				if rec.Level != v {
					return false
				}
			default:
				if rec.Fields[k] != v {
					return false
				}
			}
			continue
		}
		if !hasID(ix.terms[strings.ToLower(part)], rec.ID) {
			return false
		}
	}
	return true
}

func newSearchHandler(ix *Index, recs []Record) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			writeJSON(w, http.StatusMethodNotAllowed, errorResult{Error: "method not allowed"})
			return
		}

		values := r.URL.Query()

		from, err := time.Parse(time.RFC3339, values.Get("from"))
		if err != nil {
			writeJSON(w, http.StatusBadRequest, errorResult{Error: "bad from"})
			return
		}
		to, err := time.Parse(time.RFC3339, values.Get("to"))
		if err != nil {
			writeJSON(w, http.StatusBadRequest, errorResult{Error: "bad to"})
			return
		}

		ids := []int{}
		for _, rec := range recs {
			if rec.Time.Before(from) || !rec.Time.Before(to) {
				continue
			}
			if matches(ix, rec, values.Get("q")) {
				ids = append(ids, rec.ID)
			}
		}
		writeJSON(w, http.StatusOK, searchResult{Count: len(ids), IDs: ids})
	}
}

func at(hh, mm, ss int) time.Time {
	return time.Date(2026, 1, 2, hh, mm, ss, 0, time.UTC)
}

func main() {
	recs := []Record{
		{ID: 1, Time: at(3, 4, 0), Level: "info", Service: "api", Message: "request handled", Fields: map[string]string{}},
		{ID: 2, Time: at(3, 5, 0), Level: "warn", Service: "worker", Message: "queue depth high", Fields: map[string]string{}},
		{ID: 3, Time: at(3, 6, 0), Level: "error", Service: "api", Message: "request timeout", Fields: map[string]string{}},
		{ID: 4, Time: at(3, 7, 0), Level: "error", Service: "worker", Message: "queue timeout", Fields: map[string]string{}},
		{ID: 5, Time: at(3, 8, 0), Level: "info", Service: "api", Message: "health check ok", Fields: map[string]string{}},
	}

	ix := NewIndex()
	for _, r := range recs {
		ix.Add(r)
	}
	h := newSearchHandler(ix, recs)

	cases := []struct {
		name   string
		method string
		target string
	}{
		{"case 1", http.MethodGet, "/search?q=error+service=api&from=2026-01-02T03:00:00Z&to=2026-01-02T04:00:00Z"},
		{"case 2", http.MethodGet, "/search?q=error&from=yesterday&to=2026-01-02T04:00:00Z"},
		{"case 3", http.MethodPost, "/search?q=error&from=2026-01-02T03:00:00Z&to=2026-01-02T04:00:00Z"},
	}

	for _, c := range cases {
		req := httptest.NewRequest(c.method, c.target, nil)
		rec := httptest.NewRecorder()
		h(rec, req)
		fmt.Printf("%s: %d %s\\n", c.name, rec.Code, rec.Body.String())
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Returns one match, rejects a bad timestamp, rejects POST",
        type: "stdout_exact",
        expected: `case 1: 200 {"count":1,"ids":[3]}
case 2: 400 {"error":"bad from"}
case 3: 405 {"error":"method not allowed"}`,
      },
    ],
  },
  {
    id: "36-08",
    moduleId: "36-build-a-log-aggregator",
    title: "Retention and Compaction",
    slug: "retention-and-compaction",
    explanationMarkdown: `# Retention and Compaction

Retention is the removal of old records after a cutoff time. Compaction is the job that drops old records, renumbers the records that stay, and rebuilds the index.

A log store grows each day. After a month, search still answers in microseconds because the index is good. But the process holds a month of text in memory. The machine starts swapping. Swapping means the machine moves memory data to disk because physical memory is full. Retention stops memory use from growing without end.

## How to drop old records

Choose a cutoff time. Drop each record before that time. That is the whole policy:

\`\`\`go
func compact(recs []Record, cutoff time.Time) []Record {
	var out []Record
	for _, r := range recs {
		if r.Time.Before(cutoff) {
			continue
		}
		r.ID = len(out) + 1
		out = append(out, r)
	}
	return out
}
\`\`\`

Note the direction. A record with \`Before(cutoff)\` is true is dropped. A record exactly at the cutoff stays. This matches the half-open windows from lesson 5. You keep each record at or after the cutoff. No window can then refer to a record you deleted.

Two policies exist. You must pick one and state it clearly. The time-based policy drops records before a cutoff time. This lesson uses that policy. The size-based policy drops the oldest records until the count fits a limit. The time-based policy is easier to explain to a user. It is also easier to test.

## How to renumber the records that stay

The ID is the position of a record in the store. After you drop records, the positions have gaps. For example, the IDs can be 3, 4, 5, 6. Renumber them to 1, 2, 3, 4. The IDs then have no gaps. The \`[]int\` posting lists stay short.

Renumber inside the same loop that filters the records. Set \`len(out)+1\` before the append. This gives IDs from 1 to n. You need no counter variable. You also avoid an off-by-one error. An off-by-one error is a count that is wrong by one.

> **Gotcha:** If you renumber first and filter second, the records that stay keep the new numbers. The gaps come back. Filter first. Then number. Keep that order.

Renumbering makes each old ID invalid. A client can no longer use an ID it saved earlier. This is acceptable for an internal tool. It is not acceptable for a public API. If outside systems store your IDs, keep the IDs stable. Or give clients a separate immutable key. Immutable means the key never changes.

## How to rebuild the index after renumbering

The old index points to IDs that no longer exist. Worse, some IDs now belong to different records. You cannot patch this cheaply. Build a fresh index from the compacted records:

\`\`\`go
ix := NewIndex()
for _, r := range after {
	ix.Add(r)
}
\`\`\`

A rebuild costs time proportional to records times words. In notation: O(records times words). For a daily job on a million records, a rebuild takes seconds. It also removes a whole class of bug. You can repair the index a little at a time as records change. That work is rarely worth it.

> **Rule of thumb:** Each operation that changes IDs must rebuild each structure that stores IDs. If you renumber without rebuilding, a search can return the wrong line.

## What to print before and after compaction

Print these values in this order: records before, terms before, records after, terms after, and the drop count. An operator can then see that the term count fell too.

Also print one posting list after the rebuild. If the index still points to old IDs, that line shows the problem at once. You find the bug in a test. You do not find it in production.`,
    exercise: `Write the daily compaction job.

1. Build the index over the six records. Print \`before <n> records <m> terms\`.
2. Write \`compact(recs []Record, cutoff time.Time) []Record\`. Drop records before the cutoff. Renumber the records that stay from 1.
3. Use a cutoff of \`2026-01-02T03:06:00Z\`. Keep a record exactly at the cutoff.
4. Build a fresh index from the compacted records. Print \`dropped <n>\`. Print \`after <n> records <m> terms\`.
5. Print each record that stayed. Then print the rebuilt posting list for \`timeout\`.

\`\`\`
Expected output:
before 6 records 14 terms
dropped 2
after 4 records 10 terms
1 2026-01-02T03:06:00Z error api request timeout
2 2026-01-02T03:07:00Z error worker queue timeout
3 2026-01-02T03:08:00Z info api health check ok
4 2026-01-02T03:09:00Z info api health check ok
timeout: [1 2]
\`\`\``,
    hints: [
      "Filter and renumber in one loop. Skip a record when `r.Time.Before(cutoff)` is true. Otherwise set `r.ID = len(out)+1` before you append it.",
      "Build a second index with `NewIndex()` from the compacted records. Do not reuse the old index. Its IDs are stale. Stale means the IDs are old and no longer correct.",
      "Print `fmt.Println(\"timeout:\", ix.terms[\"timeout\"])`. It prints `timeout: [1 2]` and shows that the renumbering reached the index.",
    ],
    keyTakeaway:
      "Drop records before the cutoff, renumber the records that stay in the same loop, then rebuild the index because each ID change invalidates each structure that stores IDs.",
    starterCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
}

type Index struct {
	terms map[string][]int
}

func NewIndex() *Index {
	return &Index{terms: map[string][]int{}}
}

func (ix *Index) Add(r Record) {
	for _, t := range recordTerms(r) {
		ix.terms[t] = append(ix.terms[t], r.ID)
	}
}

func recordTerms(r Record) []string {
	var out []string
	out = append(out, strings.Fields(strings.ToLower(r.Message))...)
	out = append(out, strings.ToLower(r.Level))
	out = append(out, strings.ToLower(r.Service))
	return out
}

func at(hh, mm, ss int) time.Time {
	return time.Date(2026, 1, 2, hh, mm, ss, 0, time.UTC)
}

func compact(recs []Record, cutoff time.Time) []Record {
	var out []Record
	for _, r := range recs {
		// TODO: drop old records and renumber the survivors

		if r.Time.After(cutoff) {
			out = append(out, r)
		}
	}
	return out
}

func main() {
	recs := []Record{
		{ID: 1, Time: at(3, 4, 0), Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Time: at(3, 5, 0), Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Time: at(3, 6, 0), Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Time: at(3, 7, 0), Level: "error", Service: "worker", Message: "queue timeout"},
		{ID: 5, Time: at(3, 8, 0), Level: "info", Service: "api", Message: "health check ok"},
		{ID: 6, Time: at(3, 9, 0), Level: "info", Service: "api", Message: "health check ok"},
	}

	before := NewIndex()
	for _, r := range recs {
		before.Add(r)
	}

	after := compact(recs, at(3, 6, 0))

	ix := NewIndex()
	for _, r := range after {
		ix.Add(r)
	}

	fmt.Printf("before %d records %d terms\\n", len(recs), len(before.terms))
	fmt.Printf("dropped %d\\n", len(recs)-len(after))
	fmt.Printf("after %d records %d terms\\n", len(after), len(ix.terms))
	for _, r := range after {
		fmt.Println(r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service, r.Message)
	}
	fmt.Println("timeout:", ix.terms["timeout"])
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

type Record struct {
	ID      int
	Time    time.Time
	Level   string
	Service string
	Message string
}

type Index struct {
	terms map[string][]int
}

func NewIndex() *Index {
	return &Index{terms: map[string][]int{}}
}

func (ix *Index) Add(r Record) {
	for _, t := range recordTerms(r) {
		ix.terms[t] = append(ix.terms[t], r.ID)
	}
}

func recordTerms(r Record) []string {
	var out []string
	out = append(out, strings.Fields(strings.ToLower(r.Message))...)
	out = append(out, strings.ToLower(r.Level))
	out = append(out, strings.ToLower(r.Service))
	return out
}

func at(hh, mm, ss int) time.Time {
	return time.Date(2026, 1, 2, hh, mm, ss, 0, time.UTC)
}

func compact(recs []Record, cutoff time.Time) []Record {
	var out []Record
	for _, r := range recs {
		if r.Time.Before(cutoff) {
			continue
		}
		r.ID = len(out) + 1
		out = append(out, r)
	}
	return out
}

func main() {
	recs := []Record{
		{ID: 1, Time: at(3, 4, 0), Level: "info", Service: "api", Message: "request handled"},
		{ID: 2, Time: at(3, 5, 0), Level: "warn", Service: "worker", Message: "queue depth high"},
		{ID: 3, Time: at(3, 6, 0), Level: "error", Service: "api", Message: "request timeout"},
		{ID: 4, Time: at(3, 7, 0), Level: "error", Service: "worker", Message: "queue timeout"},
		{ID: 5, Time: at(3, 8, 0), Level: "info", Service: "api", Message: "health check ok"},
		{ID: 6, Time: at(3, 9, 0), Level: "info", Service: "api", Message: "health check ok"},
	}

	before := NewIndex()
	for _, r := range recs {
		before.Add(r)
	}

	after := compact(recs, at(3, 6, 0))

	ix := NewIndex()
	for _, r := range after {
		ix.Add(r)
	}

	fmt.Printf("before %d records %d terms\\n", len(recs), len(before.terms))
	fmt.Printf("dropped %d\\n", len(recs)-len(after))
	fmt.Printf("after %d records %d terms\\n", len(after), len(ix.terms))
	for _, r := range after {
		fmt.Println(r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service, r.Message)
	}
	fmt.Println("timeout:", ix.terms["timeout"])
}
`,
    tests: [
      {
        id: "t1",
        description: "Drops two records, renumbers four, and rebuilds the index",
        type: "stdout_exact",
        expected: `before 6 records 14 terms
dropped 2
after 4 records 10 terms
1 2026-01-02T03:06:00Z error api request timeout
2 2026-01-02T03:07:00Z error worker queue timeout
3 2026-01-02T03:08:00Z info api health check ok
4 2026-01-02T03:09:00Z info api health check ok
timeout: [1 2]`,
      },
    ],
  },
];
