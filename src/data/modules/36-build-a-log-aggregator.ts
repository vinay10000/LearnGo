import type { Lesson } from "@/types/curriculum";

export const MODULE_36_LESSONS: Lesson[] = [
  {
    id: "36-01",
    moduleId: "36-build-a-log-aggregator",
    title: "The Log Record",
    slug: "the-log-record",
    explanationMarkdown: `# The Log Record

A log line arrives as text. Before you can search it, count it, or hand it to another service, it has to become a value in memory with a fixed shape. Get that shape wrong and every feature you add later pays for it.

The whole project stands on one struct:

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

| Field | Type | Why it exists |
| :--- | :--- | :--- |
| \`ID\` | \`int\` | position in the store, and the value the index points at |
| \`Time\` | \`time.Time\` | range queries need real instants, not strings |
| \`Level\` | \`string\` | three known values, kept as text |
| \`Service\` | \`string\` | which program wrote the line |
| \`Message\` | \`string\` | the sentence a human reads |
| \`Fields\` | \`map[string]string\` | everything else the writer sent |

## The map holds what the schema does not

Services add keys without asking you. One day \`status=200\`, the next \`retry=2\` and \`region=eu-west\`. A struct with a field per key would need a code change and a redeploy every time that happens.

A map absorbs those keys. The price is that you lose compile-time checking: \`rec.Fields["statsu"]\` compiles fine and returns the empty string. So read from the map only at the edges, where you already know the key came from the line.

The second price is order. Go randomizes map iteration on purpose, so two runs of the same program print the same record differently. That breaks any test that compares output.

## ID is an int because the index stores ints

The search index maps a word to a list of record IDs. \`[]int\` sorts in a few machine instructions and compares with \`==\`. A string ID would need string comparison for every lookup and careful padding to sort correctly.

The int also makes retention cheap. When you drop old records, you renumber the survivors \`1..n\` and the index still points at valid rows. With a string ID you would carry a second mapping table.

> **Why it matters:** the index, the boolean queries, and the time window all compare IDs. Picking \`int\` on day one keeps all three simple.

## Printing must be stable or the tests lie

A record printer that ranges over \`Fields\` directly will pass locally and fail in CI, because the order changes per process. Collect the keys, sort them, then print.

\`\`\`go
keys := make([]string, 0, len(r.Fields))
for k := range r.Fields {
	keys = append(keys, k)
}
sort.Strings(keys)
\`\`\`

Do that once, inside a \`String()\` method on \`Record\`. Then \`fmt.Println(rec)\` is stable everywhere, and every later lesson can print a record without thinking about it.

> **Gotcha:** a method with a value receiver is enough here. Reach for a pointer receiver only when the method writes to the struct.

Keep the record dumb. No locking, no formatting rules beyond the one line, no parsing. It is a value that other parts read.`,
    exercise: `You are starting the aggregator and the team wants the record type in place before any parsing or search code.

1. Define \`Record\` with the six fields above, using \`time.Time\` for \`Time\` and \`map[string]string\` for \`Fields\`.
2. Add a \`String()\` method so one record prints as \`id time level service message\`, then one \`key=value\` pair per field.
3. Sort the field keys before printing, so the order never changes between runs.
4. Build the record from the expected output and print it with \`fmt.Println(rec)\`.
5. Print \`fields: <n>\` on the next line.

\`\`\`
Expected output:
7 2026-01-02T03:04:05Z error checkout payment declined region=eu-west status=402 user=u-4412
fields: 3
\`\`\``,
    hints: [
      "Build the line in a `strings.Builder` with `fmt.Fprintf`, then return `b.String()`.",
      "Collect the keys with `for k := range r.Fields`, append them to a slice, then call `sort.Strings(keys)`.",
      "Start the line with `fmt.Fprintf(&b, \"%d %s %s %s %s\", r.ID, r.Time.Format(time.RFC3339), r.Level, r.Service, r.Message)`.",
    ],
    keyTakeaway:
      "Give every log line one shape and keep the unknown keys in a map. Sort the keys before printing, because Go randomizes map order on every run.",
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

The log format looks regular: a timestamp, then a handful of \`key=value\` pairs. Then one day a message contains a space and your parser splits it in the wrong place, and a record quietly loses half its text.

Here is the line you have to handle:

\`\`\`
2026-01-02T03:04:05Z level=info service=api msg="request handled" status=200
\`\`\`

\`msg\` is quoted precisely because it can hold spaces. Everything else is a single word.

## Splitting on spaces is wrong

\`strings.Fields\` treats the quote as an ordinary character. On the line above it returns six tokens, and two of them are broken halves of the message: \`msg="request\` and \`handled"\`.

You cannot fix that with a regexp on the whole line either. Every additional quoted field makes the pattern longer, and the parser stops being readable.

What you actually need is a splitter that knows one rule: a space inside quotes is not a separator.

## A quote-aware splitter is twenty lines

Walk the line one rune at a time and keep a single bool:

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

Two details make it behave. Only split on a space when \`inQuote\` is false, and do not write the quote characters themselves into the token. The result is \`msg=request handled\` as one token, with no quotes to strip later.

That is the whole trick. It is short, it has no dependency, and you can test it with six lines of input.

## Malformed lines are data, not crashes

Real log files contain junk: a truncated write, a startup banner, a line from an older format. A parser that panics on the first bad line takes the whole aggregator down with it.

So \`parseLine\` returns \`(Record, error)\`. It fails when the first token is not a valid RFC 3339 timestamp, or when a later token has no \`=\` in it. The caller counts the failure and moves on.

\`\`\`go
rec, err := parseLine(id, line)
if err != nil {
	malformed++
	continue
}
\`\`\`

Note that the ID comes from the caller, not from the line. \`len(records)+1\` gives the next free slot, which keeps IDs dense even when a line is skipped.

> **Rule of thumb:** a parser returns an error for bad input and never panics. Panics are for programmer mistakes, and a log line is not a programmer mistake.

\`strings.Cut(token, "=")\` does the key/value split in one call and tells you whether the separator was there. Use it instead of \`strings.Split\`, which returns a one-element slice when the separator is missing and hides the failure.`,
    exercise: `A service started writing quoted messages and the current parser splits them in the middle. You are replacing it with a quote-aware one.

1. Write \`splitFields(line string) []string\` that splits on spaces outside quotes and drops the quote characters.
2. Write \`parseLine(id int, line string) (Record, error)\` that parses the timestamp with \`time.Parse(time.RFC3339, ...)\` and the remaining tokens with \`strings.Cut(token, "=")\`.
3. Map \`level\`, \`service\`, and \`msg\` onto the struct fields and put every other key in \`Fields\`.
4. Return an error for a bad timestamp or a token without \`=\`, count it as malformed, and keep going.
5. Print each parsed record as \`id time level service message\`, then \`malformed <n>\`.

\`\`\`
Expected output:
1 2026-01-02T03:04:05Z info api request handled
2 2026-01-02T03:04:06Z warn worker queue depth high
3 2026-01-02T03:04:07Z error api timeout after 30s
malformed 2
\`\`\``,
    hints: [
      "Track a single `inQuote` bool while you walk the runes. A space only ends a token when `inQuote` is false.",
      "Use `strings.Cut(token, \"=\")`; the third return value is false when the separator is missing, which is your error case.",
      "Skip a token by returning early: `if !ok { return Record{}, fmt.Errorf(\"bad field %q\", token) }`.",
    ],
    keyTakeaway:
      "Split on spaces only when you are outside quotes, and return an error for bad input instead of panicking. A log file always contains junk.",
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

Ten million records and a search box. Scanning every record for the word \`timeout\` means reading every message on every query. That is fine in a test with four records and hopeless in production.

The fix is the same one a book index uses. Do the reading once, when the record arrives, and write down where each word lives.

## An index trades memory for lookup time

The shape is a map from a word to the records that contain it:

\`\`\`go
type Index struct {
	terms map[string][]int // term -> sorted record IDs
}
\`\`\`

\`terms["timeout"]\` answers "which records mention timeout?" in one map lookup, with no scanning at all. The cost is memory: every word of every message is stored again as a key, plus an int per occurrence.

That trade is worth it here because reads outnumber writes by a wide margin. Logs are written once and searched all day. When the ratio flips, you would move the index to disk, but the shape stays the same.

## Tokens come from three places

A query like \`error AND api\` only works if \`error\` is a token even when no message contains that word. So index the fields a user is likely to filter on, not just the message:

- every word of \`Message\`
- \`Level\`
- \`Service\`

Lowercase all of them with \`strings.ToLower\` before they go in. Otherwise \`Error\` and \`error\` become two keys, and a search for one misses half the data.

\`strings.Fields\` splits on any run of spaces, which handles double spaces and tabs without extra code.

> **Why it matters:** case folding at write time is what makes the query layer small. If you fold at read time you have to fold every key of the map on every query, and the map lookup is gone.

## Sorted IDs are the contract

Each posting list is appended in record order, so it is already ascending. Keep it that way. Lessons 4 and 5 both walk two of these lists side by side, and that walk is only correct when both are sorted.

Sorting on insert costs nothing here, because IDs only increase. Sorting again before you return is cheap insurance for later, when records can be deleted and reinserted.

## Print the map in term order

A map has no order, so printing it directly gives a different result on every run. Collect the keys, sort them, then print:

\`\`\`go
terms := make([]string, 0, len(ix.terms))
for t := range ix.terms {
	terms = append(terms, t)
}
sort.Strings(terms)
\`\`\`

> **Gotcha:** printing \`ix.terms\` with \`%v\` looks sorted on your machine and is not. Go randomizes map iteration start on every range, and \`fmt\` uses the same order.

The exercise builds an index over four records and prints every term with its posting list.`,
    exercise: `Search is too slow because every query scans every message. You are adding the index that the search layer will use.

1. Define \`Index\` with one field, \`terms map[string][]int\`.
2. Write \`NewIndex()\` and an \`Add(r Record)\` method that lowercases the message words, the level, and the service, and appends \`r.ID\` to each term.
3. Index the four records below.
4. Print \`terms: <n>\` where n is the number of distinct terms.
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
      "Split the message with `strings.Fields(strings.ToLower(r.Message))` and append the level and service as two more terms.",
      "Append with `ix.terms[t] = append(ix.terms[t], r.ID)`. Reading a missing key gives a nil slice, and append handles that.",
      "Collect the keys into a slice and call `sort.Strings` before the print loop, then `fmt.Println(t+\":\", ids)`.",
    ],
    keyTakeaway:
      "An inverted index maps each term to the IDs that contain it, so a lookup costs one map access instead of a full scan. Lowercase terms on the way in and keep the posting lists sorted.",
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

One word is rarely enough. You want the errors from the api service, or anything the worker or the api wrote. That is AND and OR, and both of them come down to one operation on sorted slices.

## Two operations cover most queries

\`AND\` means "in both lists". \`OR\` means "in either list". Each posting list is already sorted by ID, so you can walk two of them together instead of building a set:

| Query | Lists | Result |
| :--- | :--- | :--- |
| \`error AND timeout\` | \`[3 4]\` and \`[3 4]\` | \`[3 4]\` |
| \`api OR worker\` | \`[1 3 5]\` and \`[2 4]\` | \`[1 2 3 4 5]\` |
| \`error AND api\` | \`[3 4]\` and \`[1 3 5]\` | \`[3]\` |

The walk uses two indexes, \`i\` and \`j\`. At each step you look at \`a[i]\` and \`b[j]\`. If they match, you emit and advance both. If \`a[i]\` is smaller, you advance \`i\`. Otherwise you advance \`j\`. That is the entire algorithm.

It runs in time proportional to the sum of the two list lengths, and it allocates only the result slice. No map, no set, no sorting at the end.

## Sorted slices make intersection cheap

The sorted order is what lets you skip. When \`a[i] < b[j]\`, every value in \`a\` before \`i\` is also smaller, so none of them can appear in \`b\`. Dropping \`a[i]\` is safe and costs one comparison.

For union the same walk applies, but you emit the smaller value as you go and append whatever is left over from both slices when one runs out.

\`\`\`go
case a[i] == b[j]:
	out = append(out, a[i])
	i++
	j++
case a[i] < b[j]:
	out = append(out, a[i])
	i++
\`\`\`

> **Gotcha:** if you break the sorted contract, both functions return wrong answers without any error. That is why the index sorts on insert and why lesson 8 rebuilds the index after renumbering.

## Unknown terms are empty sets, not errors

\`ix.terms["nonexistent"]\` returns a nil slice. That is exactly the right answer: no records contain the term. Both helpers handle a nil input because \`len(nil) == 0\` and the loop never runs.

Return \`[]int{}\` rather than \`nil\` when you want the print to read \`[]\`. \`fmt\` prints both the same way, but JSON does not: a nil slice becomes \`null\`, and lesson 7 has to send \`[]\`.

## Parsing the query

For this tool, support one operator between two terms. \`strings.Fields\` gives three parts, and \`strings.EqualFold(parts[1], "AND")\` picks the operation. Anything else is treated as OR.

That is a deliberate limit, not a shortcut. A real query language needs precedence, parentheses, and NOT. Build the two primitives first. Every richer query is a tree of them.

> **Rule of thumb:** intersect and union on sorted slices are the only two primitives you need. Everything else is how you arrange them.

The exercise runs four queries against a five record index, including one that matches nothing.`,
    exercise: `Users want to combine words: errors that mention a timeout, or anything from the api or the worker. You are adding the query layer on top of the index.

1. Write \`intersect(a, b []int) []int\` and \`union(a, b []int) []int\`, both walking two sorted slices.
2. Write \`search(ix *Index, query string) []int\` that splits the query into three fields and picks AND or OR.
3. Index the five records below.
4. Run the four queries and print \`<query> => [ids]\`.
5. The last query matches nothing and must print \`[]\`.

\`\`\`
Expected output:
error AND timeout => [3 4]
api OR worker => [1 2 3 4 5]
error AND api => [3]
error AND info => []
\`\`\``,
    hints: [
      "Both helpers need two cursors. Advance `i` when `a[i] < b[j]`, advance `j` when it is larger, and advance both on a match.",
      "For union, emit the smaller value as you advance, then `out = append(out, a[i:]...)` and the same for `b[j:]` when a cursor runs out.",
      "Start the result as `out := []int{}` so an empty match prints `[]` and not `null` in JSON later.",
    ],
    keyTakeaway:
      "AND is intersection and OR is union, and both are a single walk over two sorted slices. Keep the posting lists sorted and the query layer stays a few lines.",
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

The first question in every incident is "what happened between 03:05 and 03:07?". Terms alone cannot answer it. You need the records in time order and a way to find the two edges without scanning.

## Keep the slice in time order

A time window is a contiguous slice of a sorted list. That only works if the list is sorted by \`Time\`, so sort once, when you load:

\`\`\`go
sort.SliceStable(recs, func(i, j int) bool {
	return recs[i].Time.Before(recs[j].Time)
})
\`\`\`

\`SliceStable\` keeps records with the same timestamp in their original order. With \`sort.Slice\` those ties can swap between runs, and a test that prints both lines fails at random. Logs have many records in the same second, so stable matters here.

Note that IDs no longer run in order after a sort. That is fine. The ID is the identity, and time order is a separate view. Never renumber to make the print look tidy.

## sort.Search finds the edges in log time

\`sort.Search\` takes a length and a predicate that must be false then true. It returns the first index where the predicate flips. That is exactly the shape of "first record at or after this instant":

\`\`\`go
lo := sort.Search(len(recs), func(i int) bool {
	return !recs[i].Time.Before(from)
})
\`\`\`

Read it as "the first record whose time is not before \`from\`". The \`!\` is doing the work: \`Before\` is false for equal and later times, so negating it makes the predicate true at the boundary.

The upper edge uses the same call with \`to\`:

\`\`\`go
hi := sort.Search(len(recs), func(i int) bool {
	return !recs[i].Time.Before(to)
})
\`\`\`

Then the window is \`recs[lo:hi]\`. Two binary searches, and the size of the window does not matter.

> **Why it matters:** a linear scan over a day of logs reads millions of records to return four. Two binary searches read about 40 comparisons. Same answer, no comparison.

## from is inclusive and to is exclusive

The choice of \`!Before\` on both ends gives you \`[from, to)\`. \`from\` is included, \`to\` is not.

That is not arbitrary. Adjacent windows then fit together with no gap and no duplicate: \`[03:05, 03:07)\` and \`[03:07, 03:09)\` cover 03:05 through 03:08 exactly once. If both ends were inclusive, the record at 03:07 would appear in both windows and every count would be wrong.

The same half-open rule is used by slice bounds in Go and by almost every metrics system. Pick it once and keep it.

> **Gotcha:** \`lo\` can be greater than \`hi\` if the caller passes \`from\` after \`to\`. Guard it, or \`recs[lo:hi]\` panics. Return an empty slice for a reversed window.

## What to print

Print the window bounds and the count on one line, then one line per record. Print the time with \`Format(time.RFC3339)\`, not with \`%v\`. The default format of \`time.Time\` includes a timezone name and, for a value from \`time.Now\`, a monotonic reading. It is not stable enough to test.

The exercise runs two adjacent windows so you can see the boundary record land in the second one only.`,
    exercise: `On-call needs "show me the window" and the current code scans everything. You are replacing the scan with two binary searches.

1. Sort the five records by \`Time\` with \`sort.SliceStable\`.
2. Write \`window(recs []Record, from, to time.Time) []Record\` using two \`sort.Search\` calls.
3. Treat \`from\` as inclusive and \`to\` as exclusive.
4. Run two adjacent windows: \`03:05:00Z..03:07:00Z\` and \`03:07:00Z..03:09:00Z\`.
5. Print \`window <from>..<to> hits=<n>\`, then \`<id> <time> <level> <service>\` for each hit.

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
      "`sort.Search` wants a predicate that is false for the records before the edge and true from the edge onward.",
      "The lower edge is `!recs[i].Time.Before(from)` and the upper edge is `!recs[i].Time.Before(to)`.",
      "Return `recs[lo:hi]` and print the time with `Format(time.RFC3339)`, never with `%v`.",
    ],
    keyTakeaway:
      "Keep the records sorted by time and find the window with two `sort.Search` calls. Use `[from, to)` so adjacent windows never overlap and never leave a gap.",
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

Search answers questions about the past. The dashboard next to it shows lines as they arrive. Those are two different problems: one reads a store, the other waits for new data.

The natural fit in Go is a channel per follower.

## A follower is a channel with a buffer

Each subscriber gets its own channel. The publisher sends every new record to every channel. The follower reads from its channel in a loop and prints or forwards what it gets.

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

The buffer size is the follower's patience. A buffer of zero means the publisher blocks until the follower is ready. A buffer of eight means the follower can fall eight records behind before anything is dropped.

That number is a decision, not a default. Size it from the burst you expect and the speed of the slowest consumer you accept.

## Broadcast under a read lock

Adding and removing followers changes the slice. Publishing only reads it. That is exactly the split \`sync.RWMutex\` is for:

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

Many publishers can hold the read lock at once. \`Subscribe\` takes the write lock for the append. With a plain \`Mutex\`, two publishes would queue behind each other for no reason.

> **Gotcha:** do not hold the lock while the follower does slow work. The send is fast because the channel is buffered. If you ever call out to a network write inside the loop, every other follower now waits for the slowest one.

## Drop instead of block

The \`default\` branch is the important line. Without it, one stalled follower fills its buffer and then blocks the publisher, which stops every other follower too.

With it, a full buffer means the record is dropped for that follower only. That is the right trade for a live tail: a dashboard that misses three lines is fine, a dashboard that freezes every other dashboard is not.

Count the drops. A silent drop is a lie; a printed \`dropped 2\` is information.

> **Rule of thumb:** a live feed drops and reports. A durable queue retries and never drops. Know which one you are building.

## Closing and draining

Close every channel when the tail shuts down, or the follower loops block forever. Closing is a write operation, so it takes the write lock, and it must happen after the last publish.

The exercise drains each buffer after publishing, which is what a follower does anyway, just on a schedule you can predict. A real one runs a goroutine per subscriber, and the next lesson shows the same fan-out behind HTTP.

Print the follower name, how many records it saw, and how many it missed. Those three numbers explain the whole design.`,
    exercise: `The live dashboard needs to follow new lines without slowing down the writer. You are adding the subscriber fan-out.

1. Define \`Tail\` with an \`RWMutex\` and a slice of subscribers, and a \`subscriber\` with a name and a buffered channel.
2. Write \`Subscribe(name string, buf int) *subscriber\` and \`Subscribers() []*subscriber\`, both under the lock.
3. Write \`Publish(r Record)\` that sends to every channel with a \`select\` and a \`default\` that drops.
4. Subscribe \`A\` with a buffer of 8 and \`B\` with a buffer of 2, then publish four records.
5. Print \`follower <name>: <seen> (dropped <n>)\`, then each record it kept as \`  <id> <level> <service>\`.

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
      "A buffered channel plus a `select` with a `default` branch is the whole drop rule: send if there is room, otherwise do nothing.",
      "Take `RLock` in `Publish` and `Subscribers`, and `Lock` in `Subscribe`, because only the subscribe path changes the slice.",
      "`len(s.Ch)` gives the number of buffered records, so dropped is `sent - len(s.Ch)` and the drain loop is `for len(s.Ch) > 0 { r := <-s.Ch }`.",
    ],
    keyTakeaway:
      "Give every follower its own buffered channel, broadcast under a read lock, and drop on a full buffer so one slow reader cannot stall the writer.",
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

The index and the query layer work inside one program. Now a browser and three other teams want them over HTTP. The handler is thinner than you expect: check the method, read the query string, call the code you already have, write JSON.

## The handler is three checks and a call

\`http.HandlerFunc\` is a function with a writer and a request. There is no framework to learn:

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

The closure captures the index and the records. That keeps the handler a pure function of its inputs, which is what makes it testable without a global.

The query string arrives through \`r.URL.Query()\`. One detail matters: \`+\` in a query is a space, so \`q=error+service=api\` decodes to \`error service=api\`. \`strings.Fields\` then gives you the two parts, and the part with \`=\` is a field filter rather than a term.

## Errors need a status code and a body

A client that gets a bare 400 cannot tell which parameter was wrong. Send both:

\`\`\`go
writeJSON(w, http.StatusBadRequest, errorResult{Error: "bad from"})
\`\`\`

Order the checks so the cheapest and most obvious failure comes first. Method, then \`from\`, then \`to\`, then the search. A wrong method should never cost a timestamp parse.

The success body is one shape for every query:

\`\`\`json
{"count":1,"ids":[3]}
\`\`\`

Use a struct with tags, not a map. Struct fields marshal in declaration order, so the JSON is byte-for-byte the same on every run, and a test can compare it. A map sorts its keys and gives you less control over the shape you publish.

Start the IDs slice as \`[]int{}\`. A nil slice marshals to \`null\`, and every client then needs a null check for an empty result.

> **Why it matters:** \`null\` and \`[]\` mean the same thing to you and different things to every JSON client. Send \`[]\` and the client code stays simple.

## httptest runs the handler without a socket

\`httptest.NewRecorder\` is an \`http.ResponseWriter\` that records what you write. \`httptest.NewRequest\` builds a request from a method and a target. Together they exercise the whole handler with no port, no listener, and no flakiness:

\`\`\`go
req := httptest.NewRequest("GET", "/search?q=error", nil)
rec := httptest.NewRecorder()
h(rec, req)
fmt.Println(rec.Code, rec.Body.String())
\`\`\`

This is why the playground constraint costs you nothing. The same test works in a real repo, and it runs in microseconds.

> **Gotcha:** \`w.WriteHeader\` must come before \`w.Write\`. After the first write, the status is already sent and a later \`WriteHeader\` logs a warning and is ignored.

The exercise sends three requests: a valid search, a bad timestamp, and a POST.`,
    exercise: `Another team wants to query the aggregator from their dashboard. You are exposing the search as one GET endpoint.

1. Build the index over five records and pass it to \`newSearchHandler(ix, recs)\`.
2. Reject any method other than GET with 405 and \`{"error":"method not allowed"}\`.
3. Parse \`from\` and \`to\` as RFC 3339. On failure return 400 and \`{"error":"bad from"}\`.
4. Filter records by the half-open window and by every part of \`q\`: a plain word is an index term, a \`key=value\` part is a field filter.
5. Return \`{"count":<n>,"ids":[...]}\` with 200. Run the three requests and print \`<case>: <status> <body>\`.

\`\`\`
Expected output:
case 1: 200 {"count":1,"ids":[3]}
case 2: 400 {"error":"bad from"}
case 3: 405 {"error":"method not allowed"}
\`\`\``,
    hints: [
      "Marshal a struct, not a map. `json.Marshal` writes struct fields in declaration order, so the body is identical on every run.",
      "`q=error+service=api` arrives as `error service=api`. Split it with `strings.Fields`, then use `strings.Cut(part, \"=\")` to tell a filter from a term.",
      "Write the status first with `w.WriteHeader(status)`, then `w.Write(body)`. Starting IDs as `[]int{}` keeps an empty result as `[]`.",
    ],
    keyTakeaway:
      "A handler checks the method, validates the inputs, calls the search, and writes JSON. Test it with `httptest` so no socket is involved.",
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

A log store grows. Every day adds records, and after a month the search still answers in microseconds because the index is good, but the process holds a month of text in memory and the machine starts swapping. Retention is the part that keeps the tool alive.

## Old records cost memory forever

Decide a cutoff and drop everything before it. That is the whole policy:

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

Note the direction. \`Before(cutoff)\` is dropped, so a record exactly at the cutoff survives. That matches the half-open windows from lesson 5: if you keep everything at or after the cutoff, no window can reference a record you deleted.

Two policies exist and you must pick one out loud. Time based, which is what this does, or size based, which drops the oldest until the count fits. Time based is easier to explain to a user and easier to test.

## Renumber after the filter, not before

The ID is the row's position. After dropping rows, the positions have holes: 3, 4, 5, 6. Renumbering to 1, 2, 3, 4 keeps the index dense and keeps \`[]int\` posting lists short.

Do the renumber inside the same loop that filters. Assigning \`len(out)+1\` before the append gives exactly 1..n with no counter variable and no off-by-one.

> **Gotcha:** if you renumber first and filter second, the survivors keep the new numbers but the gaps come back. Filter, then number, in that order.

Renumbering invalidates every ID a client already holds. That is acceptable for an internal tool and not acceptable for a public API. If outside systems store your IDs, either keep them stable or give clients a separate immutable key.

## Rebuild the index from the survivors

The old index points at IDs that no longer exist, or worse, at IDs that now belong to different records. There is no cheap patch for that. Build a fresh index from the compacted slice:

\`\`\`go
ix := NewIndex()
for _, r := range after {
	ix.Add(r)
}
\`\`\`

A rebuild is O(records times words). For a daily job on a million records that is seconds, and it removes a whole class of bug. Incremental index repair is possible and rarely worth it.

> **Rule of thumb:** any operation that changes IDs must rebuild every structure that stores IDs. Renumbering without rebuilding is how a search returns the wrong line.

## Print before and after

A compaction report is four numbers: records before, terms before, records after, terms after, plus the drop count. Print them in that order so an operator can see that the term count fell too.

Also print one posting list after the rebuild. If the index still points at old IDs, that line shows it immediately, and you find the bug in a test instead of in production.

The exercise drops the two oldest records, renumbers the four survivors, and prints the rebuilt index for \`timeout\`.`,
    exercise: `The store is holding a month of logs and memory is climbing. You are adding the daily compaction job.

1. Build the index over the six records and print \`before <n> records <m> terms\`.
2. Write \`compact(recs []Record, cutoff time.Time) []Record\` that drops records before the cutoff and renumbers the survivors from 1.
3. Use a cutoff of \`2026-01-02T03:06:00Z\`, so a record exactly at the cutoff is kept.
4. Rebuild a fresh index from the compacted records and print \`dropped <n>\` and \`after <n> records <m> terms\`.
5. Print each surviving record, then the rebuilt posting list for \`timeout\`.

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
      "Filter and renumber in one pass: skip when `r.Time.Before(cutoff)`, otherwise set `r.ID = len(out)+1` before appending.",
      "Build a second `NewIndex()` from the compacted slice. Never reuse the old one, because its IDs are stale.",
      "`fmt.Println(\"timeout:\", ix.terms[\"timeout\"])` prints `timeout: [1 2]` and proves the renumbering reached the index.",
    ],
    keyTakeaway:
      "Drop by the cutoff, renumber the survivors in the same pass, then rebuild the index. Any change to IDs invalidates every structure that stores them.",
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
