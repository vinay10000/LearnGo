import type { Lesson } from "@/types/curriculum";

export const MODULE_32_LESSONS: Lesson[] = [
  {
    id: "32-01",
    moduleId: "32-capstone-web-crawler",
    title: "Design the System Before the Code",
    slug: "design-the-system-first",
    explanationMarkdown: `# Design the System Before the Code

A crawler sounds like one loop. Fetch a page, find the links, fetch those. Then you add workers, a seen set, retries, and a place to keep what you found, and the loop turns into a knot of shared state. The way out is the same one you would use for any service: decide the parts and the contracts between them first, then write the loop.

## Four jobs, four reasons to change

Every crawler does four things, and each one changes for its own reason:

| Part | Job | Changes when |
| :--- | :--- | :--- |
| \`fetch\` | Turn a URL into a page body | The network policy changes |
| \`frontier\` | Decide which URL is next and never repeat one | The crawl order changes |
| \`parse\` | Turn a page body into links and records | The target site changes |
| \`store\` | Keep the records and answer questions about them | Storage moves to a database |

If all four live in one function, a change to the target site forces you to read network code, and a change to storage forces you to read the parser. Split them and each part stays small enough to hold in your head.

## The contracts are three types

The whole design fits in a handful of lines. These are the seams the rest of the capstone is built on:

\`\`\`go
type Product struct {
	ID    string
	Name  string
	Price int // cents, never a float
	URL   string
}

type Fetcher interface {
	Fetch(ctx context.Context, url string) (string, error)
}

type Store interface {
	Save(p Product) error
	All() []Product
}
\`\`\`

\`Fetcher\` is the important one. Once the crawler asks for a \`Fetcher\` instead of calling \`http.Get\` directly, you can hand it a map of fake pages and test the whole crawl in milliseconds with no network.

> **Rule of thumb:** define an interface when a second implementation exists or you need a test double. One implementation and no fake means you wanted a concrete type.

## Price is an int, not a float

Money in \`float64\` loses cents the moment you add enough of them. Store cents as an \`int\` and format for display. The same rule applies to any counter you care about: keep the exact value, format at the edge.

## main only wires

In the finished project \`cmd/crawler/main.go\` reads config, builds a fetcher, builds a store, and calls \`crawl.Run\`. No parsing, no HTTP details, no business rules. If you can read \`main\` and understand what the program does, the design is right.

The exercise below builds the model and the store seam, including the duplicate rule. Dedupe has to live behind \`Save\` from day one, because the same product will appear on a listing page and on its own detail page.`,
    exercise: `You are starting the crawler project and the team wants the domain model and the storage seam in place before any network code.

1. Define a \`Product\` struct with \`ID string\`, \`Name string\`, and \`Price int\` (cents).
2. Define a \`Store\` interface with \`Save(Product) error\` and \`All() []Product\`.
3. Implement \`MemoryStore\` so a second \`Save\` with the same \`ID\` returns an error and does not overwrite the first record.
4. Save four products, where the fourth repeats ID \`"2"\`. Print \`duplicate rejected: <id>\` for the rejected one and \`saved <count>\` for the total.
5. Print each stored product as \`<id> <name> <price>\` in insertion order.

\`\`\`
Expected output:
duplicate rejected: 2
saved 3
1 USB-C Hub 2900
2 Mechanical Keyboard 8950
3 Monitor Stand 4500
\`\`\``,
    hints: [
      "A map from ID to true is enough to answer \"have I seen this?\" before appending.",
      "Have `Save` return `fmt.Errorf(\"duplicate %s\", p.ID)` and check `if err != nil` in the loop.",
      "Count only the successful saves in a separate variable, then print it after the loop.",
    ],
    keyTakeaway:
      "Decide the types and interfaces first. A crawler is four small parts joined by three types, and the storage seam is where duplicate products get handled.",
    starterCode: `package main

import "fmt"

type Product struct {
	ID    string
	Name  string
	Price int
}

type Store interface {
	Save(Product) error
	All() []Product
}

type MemoryStore struct {
	items []Product
}

func (s *MemoryStore) Save(p Product) error {
	s.items = append(s.items, p)
	return nil
}

func (s *MemoryStore) All() []Product {
	return s.items
}

func main() {
	store := &MemoryStore{}
	items := []Product{
		{ID: "1", Name: "USB-C Hub", Price: 2900},
		{ID: "2", Name: "Mechanical Keyboard", Price: 8950},
		{ID: "3", Name: "Monitor Stand", Price: 4500},
		{ID: "2", Name: "Mechanical Keyboard", Price: 8950},
	}

	for _, p := range items {
		_ = store.Save(p)
	}

	fmt.Println("saved", len(store.All()))
	for _, p := range store.All() {
		fmt.Println(p.ID, p.Name, p.Price)
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
)

type Product struct {
	ID    string
	Name  string
	Price int
}

type Store interface {
	Save(Product) error
	All() []Product
}

type MemoryStore struct {
	items []Product
	seen  map[string]bool
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{seen: map[string]bool{}}
}

func (s *MemoryStore) Save(p Product) error {
	if s.seen[p.ID] {
		return fmt.Errorf("duplicate %s", p.ID)
	}
	s.seen[p.ID] = true
	s.items = append(s.items, p)
	return nil
}

func (s *MemoryStore) All() []Product {
	out := append([]Product(nil), s.items...)
	return out
}

func main() {
	store := NewMemoryStore()
	items := []Product{
		{ID: "1", Name: "USB-C Hub", Price: 2900},
		{ID: "2", Name: "Mechanical Keyboard", Price: 8950},
		{ID: "3", Name: "Monitor Stand", Price: 4500},
		{ID: "2", Name: "Mechanical Keyboard", Price: 8950},
	}

	saved := 0
	for _, p := range items {
		if err := store.Save(p); err != nil {
			fmt.Println("duplicate rejected:", p.ID)
			continue
		}
		saved++
	}

	fmt.Println("saved", saved)
	for _, p := range store.All() {
		fmt.Println(p.ID, p.Name, p.Price)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Rejects the duplicate and keeps three products",
        type: "stdout_exact",
        expected: `duplicate rejected: 2
saved 3
1 USB-C Hub 2900
2 Mechanical Keyboard 8950
3 Monitor Stand 4500`,
      },
    ],
  },
  {
    id: "32-02",
    moduleId: "32-capstone-web-crawler",
    title: "The Frontier: Normalize and Dedupe",
    slug: "the-frontier-normalize-and-dedupe",
    explanationMarkdown: `# The Frontier: Normalize and Dedupe

The first version of a crawler visits the same page again and again. Not because your seen set is broken, but because the same page has many names. \`https://Gadget.Shop/products/\` and \`https://gadget.shop:443/products\` and \`https://gadget.shop/products#top\` all load the same HTML. Your map sees three different strings and lets all three through.

## Normalize before you compare

The frontier is the part of the crawler that owns this rule. Every URL passes through one function before it is allowed in the queue:

1. Lowercase the scheme and the host. Paths and query values stay as they are, because \`/Products\` and \`/products\` can be different pages on some servers.
2. Drop the fragment. \`#reviews\` is a position in the page, not a different page, so the server never sees it.
3. Drop the default port. \`:443\` on https and \`:80\` on http are what the client already assumes.
4. Remove a trailing slash, except on the root path. \`/products/\` and \`/products\` should be one entry.

\`net/url\` does the parsing and the rebuilding for you. Do not glue strings together with \`+\`, because \`u.String()\` handles escaping and query encoding correctly.

\`\`\`go
u, _ := url.Parse(raw)
u.Scheme = strings.ToLower(u.Scheme)
u.Host = strings.ToLower(u.Host)
u.Fragment = ""
\`\`\`

## One map behind one mutex

The frontier holds a \`map[string]bool\` of seen URLs and a slice for the queue. Workers run in parallel, so the check and the insert have to happen together:

\`\`\`go
func (f *Frontier) Push(raw string) (string, bool) {
	f.mu.Lock()
	defer f.mu.Unlock()
	// normalize, then check, then insert
}
\`\`\`

If you release the lock between the check and the insert, two workers can both see "not present" and both push the same URL. That is a race, and the race detector will find it.

> **Gotcha:** \`u.Host\` includes the port. Compare and print \`u.Host\`, not \`u.Hostname()\`, or you will lose the port when you rebuild the URL.

## Rejected is not the same as invalid

A URL that fails to parse is a different case from a URL you already have. Keep them apart in the code and in the log. A parse error means the page linked to something broken. A duplicate means the crawler is working correctly.

The exercise prints both outcomes so you can see the normalization doing its job.`,
    exercise: `The frontier keeps letting the same page in three times. You are adding normalization so each page is queued once.

1. Write \`normalize(raw string) (string, error)\` that lowercases scheme and host, drops the fragment, drops \`:443\` and \`:80\`, and removes a trailing slash unless the path is \`/\`.
2. Write a \`Frontier\` with \`Push(raw string) (string, bool)\`, where the bool reports whether the URL was new.
3. Print \`push <normalized>\` for a new URL and \`skip <normalized>\` for a repeat.
4. Push the seven URLs below in order.
5. Print \`<n> accepted, <m> skipped\` at the end.

\`\`\`
Inputs:
https://gadget.shop/products
https://Gadget.Shop/products/
https://gadget.shop:443/products/1
https://gadget.shop/products/2?ref=home
https://gadget.shop/products/2?ref=home#reviews
https://gadget.shop/about
https://gadget.shop/about/

Expected output:
push https://gadget.shop/products
skip https://gadget.shop/products
push https://gadget.shop/products/1
push https://gadget.shop/products/2?ref=home
skip https://gadget.shop/products/2?ref=home
push https://gadget.shop/about
skip https://gadget.shop/about
4 accepted, 3 skipped
\`\`\``,
    hints: [
      "`url.Parse` then `u.String()` round-trips the URL for you, so you only mutate the fields you care about.",
      "Use `strings.TrimSuffix(u.Host, \":443\")` and the same for `:80`, and `strings.TrimSuffix(u.Path, \"/\")` when the path is not `/`.",
      "Return the normalized string even when the URL is a duplicate, so the caller can print it on the `skip` line.",
    ],
    keyTakeaway:
      "Normalize a URL before you compare it. Lowercase the host, drop the fragment and default port, trim the trailing slash, then check and insert under one lock.",
    starterCode: `package main

import (
	"fmt"
	"net/url"
)

type Frontier struct {
	seen  map[string]bool
	queue []string
}

func NewFrontier() *Frontier {
	return &Frontier{seen: map[string]bool{}}
}

func (f *Frontier) Push(raw string) (string, bool) {
	u, err := url.Parse(raw)
	if err != nil {
		return raw, false
	}
	norm := u.String()
	if f.seen[norm] {
		return norm, false
	}
	f.seen[norm] = true
	f.queue = append(f.queue, norm)
	return norm, true
}

func main() {
	f := NewFrontier()
	inputs := []string{
		"https://gadget.shop/products",
		"https://Gadget.Shop/products/",
		"https://gadget.shop:443/products/1",
		"https://gadget.shop/products/2?ref=home",
		"https://gadget.shop/products/2?ref=home#reviews",
		"https://gadget.shop/about",
		"https://gadget.shop/about/",
	}

	for _, raw := range inputs {
		norm, added := f.Push(raw)
		if added {
			fmt.Println("push", norm)
		} else {
			fmt.Println("skip", norm)
		}
	}
	fmt.Printf("%d accepted, %d skipped\\n", len(f.queue), len(inputs)-len(f.queue))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/url"
	"strings"
)

func normalize(raw string) (string, error) {
	u, err := url.Parse(raw)
	if err != nil {
		return "", err
	}
	u.Scheme = strings.ToLower(u.Scheme)
	u.Host = strings.ToLower(u.Host)
	u.Host = strings.TrimSuffix(u.Host, ":443")
	u.Host = strings.TrimSuffix(u.Host, ":80")
	u.Fragment = ""
	if u.Path != "/" {
		u.Path = strings.TrimSuffix(u.Path, "/")
	}
	return u.String(), nil
}

type Frontier struct {
	seen  map[string]bool
	queue []string
}

func NewFrontier() *Frontier {
	return &Frontier{seen: map[string]bool{}}
}

func (f *Frontier) Push(raw string) (string, bool) {
	norm, err := normalize(raw)
	if err != nil {
		return raw, false
	}
	if f.seen[norm] {
		return norm, false
	}
	f.seen[norm] = true
	f.queue = append(f.queue, norm)
	return norm, true
}

func main() {
	f := NewFrontier()
	inputs := []string{
		"https://gadget.shop/products",
		"https://Gadget.Shop/products/",
		"https://gadget.shop:443/products/1",
		"https://gadget.shop/products/2?ref=home",
		"https://gadget.shop/products/2?ref=home#reviews",
		"https://gadget.shop/about",
		"https://gadget.shop/about/",
	}

	for _, raw := range inputs {
		norm, added := f.Push(raw)
		if added {
			fmt.Println("push", norm)
		} else {
			fmt.Println("skip", norm)
		}
	}
	fmt.Printf("%d accepted, %d skipped\\n", len(f.queue), len(inputs)-len(f.queue))
}
`,
    tests: [
      {
        id: "t1",
        description: "Normalizes the seven URLs and queues four of them",
        type: "stdout_exact",
        expected: `push https://gadget.shop/products
skip https://gadget.shop/products
push https://gadget.shop/products/1
push https://gadget.shop/products/2?ref=home
skip https://gadget.shop/products/2?ref=home
push https://gadget.shop/about
skip https://gadget.shop/about
4 accepted, 3 skipped`,
      },
    ],
  },
  {
    id: "32-03",
    moduleId: "32-capstone-web-crawler",
    title: "Fetch with Limits: Timeouts and Retries",
    slug: "fetch-with-timeouts-and-retries",
    explanationMarkdown: `# Fetch with Limits: Timeouts and Retries

The first time your crawler runs against a real shop, one page hangs and the whole crawl stops. The default \`http.Get\` has no timeout at all, so it waits as long as the server keeps the connection open. That is how a crawler that looks fine in testing freezes in production.

## Every request needs a deadline

Set a timeout on the client, not on each call:

\`\`\`go
client := &http.Client{Timeout: 10 * time.Second}
\`\`\`

That covers the whole request, including reading the body. A context deadline is better when you want the caller to control it, because it propagates down:

\`\`\`go
ctx, cancel := context.WithTimeout(parent, 10*time.Second)
defer cancel()
req, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
\`\`\`

> **Gotcha:** \`client.Timeout\` does not cover reading the body after \`Do\` returns. If you stream a huge page, wrap the read in a limit too, or use the context deadline, which does cover it.

## Retry only what can work twice

A retry is safe only when the same request can succeed later. That means connection errors, timeouts, and \`5xx\` responses. A \`404\` or a \`400\` will return the same answer forever, so retrying it just wastes the target's capacity and yours.

Classify the error at the fetcher, not at the retry loop. One sentinel is enough:

\`\`\`go
var ErrTemporary = errors.New("temporary")
\`\`\`

Then \`errors.Is(err, ErrTemporary)\` decides whether the loop continues. Keep the sentinel in the same package as the fetcher, so every caller agrees on what temporary means.

## Back off, and cap it

Retrying immediately turns one slow server into a hammer. Wait longer each time:

\`\`\`go
time.Sleep(backoff * time.Duration(1<<(i-1)))
\`\`\`

Three attempts with \`100ms\` backoff gives waits of 100ms and 200ms, then stops. Always cap the attempt count. A retry loop with no cap is an infinite loop that looks polite.

## Make the wait injectable

Tests should not sleep. Take the sleep function as a field or a package variable so a test can replace it with one that records the duration and returns:

\`\`\`go
sleep func(time.Duration)
\`\`\`

The exercise does exactly that, and prints each wait so you can see the backoff grow.`,
    exercise: `A page on the shop returns \`503\` twice and then succeeds. You are adding a retry wrapper that does not hang and does not hammer the server.

1. Define \`Fetcher\` with \`Fetch(ctx context.Context, url string) (string, error)\`.
2. Define sentinel errors \`ErrTemporary\` and \`ErrNotFound\`.
3. Write \`RetryFetcher\` with \`Inner Fetcher\`, \`Attempts int\`, \`Backoff time.Duration\`, and \`Sleep func(time.Duration)\`.
4. Retry only when the error matches \`ErrTemporary\`, and only while attempts remain. Print \`attempt <n>: <error>\` for each failure and \`attempt <n>: ok\` on success.
5. Print \`sleep <duration>\` inside the injected sleep, and \`giving up: <error>\` when a non-temporary error stops the loop.

\`\`\`
Expected output:
attempt 1: temporary: 503 slow down
sleep 100ms
attempt 2: temporary: 503 slow down
sleep 200ms
attempt 3: ok
attempt 1: not found: 404
giving up: not found: 404
\`\`\``,
    hints: [
      "Wrap the sentinel with `fmt.Errorf(\"%w: %v\", ErrTemporary, err)` so `errors.Is` still matches.",
      "After a failure, break when `!errors.Is(err, ErrTemporary)`, and sleep only when `i < r.Attempts`.",
      "Backoff for attempt `i` is `r.Backoff * time.Duration(1<<(i-1))`, which gives 100ms then 200ms.",
    ],
    keyTakeaway:
      "Retry only errors that can succeed on a second try, cap the attempts, and grow the wait each time. Make the sleep injectable so tests never actually wait.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"time"
)

type Fetcher interface {
	Fetch(ctx context.Context, url string) (string, error)
}

type Flaky struct {
	failures int
	calls    int
	err      error
}

func (f *Flaky) Fetch(ctx context.Context, url string) (string, error) {
	f.calls++
	if f.calls <= f.failures {
		return "", f.err
	}
	return "<html>gadget shop</html>", nil
}

func main() {
	ctx := context.Background()
	f := &Flaky{failures: 2, err: fmt.Errorf("503 slow down")}
	body, err := f.Fetch(ctx, "https://gadget.shop/products")
	fmt.Println(len(body), err)
	_ = time.Second
}
`,
    solutionCode: `package main

import (
	"context"
	"errors"
	"fmt"
	"time"
)

type Fetcher interface {
	Fetch(ctx context.Context, url string) (string, error)
}

var ErrTemporary = errors.New("temporary")
var ErrNotFound = errors.New("not found")

type Flaky struct {
	failures int
	calls    int
	err      error
}

func (f *Flaky) Fetch(ctx context.Context, url string) (string, error) {
	f.calls++
	if f.calls <= f.failures {
		return "", f.err
	}
	return "<html>gadget shop</html>", nil
}

type RetryFetcher struct {
	Inner    Fetcher
	Attempts int
	Backoff  time.Duration
	Sleep    func(time.Duration)
}

func (r *RetryFetcher) Fetch(ctx context.Context, url string) (string, error) {
	var last error
	for i := 1; i <= r.Attempts; i++ {
		body, err := r.Inner.Fetch(ctx, url)
		if err == nil {
			fmt.Printf("attempt %d: ok\\n", i)
			return body, nil
		}
		last = err
		fmt.Printf("attempt %d: %v\\n", i, err)
		if !errors.Is(err, ErrTemporary) {
			break
		}
		if i < r.Attempts {
			r.Sleep(r.Backoff * time.Duration(1<<(i-1)))
		}
	}
	fmt.Printf("giving up: %v\\n", last)
	return "", last
}

func main() {
	ctx := context.Background()
	sleep := func(d time.Duration) { fmt.Println("sleep", d) }

	flaky := &Flaky{failures: 2, err: fmt.Errorf("%w: 503 slow down", ErrTemporary)}
	retry := &RetryFetcher{Inner: flaky, Attempts: 3, Backoff: 100 * time.Millisecond, Sleep: sleep}
	retry.Fetch(ctx, "https://gadget.shop/products")

	missing := &Flaky{failures: 1, err: fmt.Errorf("%w: 404", ErrNotFound)}
	retry.Inner = missing
	retry.Fetch(ctx, "https://gadget.shop/gone")
}
`,
    tests: [
      {
        id: "t1",
        description: "Retries twice with growing backoff, then stops on a 404",
        type: "stdout_exact",
        expected: `attempt 1: temporary: 503 slow down
sleep 100ms
attempt 2: temporary: 503 slow down
sleep 200ms
attempt 3: ok
attempt 1: not found: 404
giving up: not found: 404`,
      },
    ],
  },
  {
    id: "32-04",
    moduleId: "32-capstone-web-crawler",
    title: "Parse a Product Page",
    slug: "parse-a-product-page",
    explanationMarkdown: `# Parse a Product Page

The page is now in memory as a string. You need two things out of it: the product records, and the links that tell the crawler where to go next. This is where most first crawlers get fragile, because \`strings.Split\` on \`"<h2>"\` breaks the moment the shop adds a class or reorders an attribute.

## Know your three options

| Approach | Good at | Weak at |
| :--- | :--- | :--- |
| \`strings\` search | One fixed, known format | Anything that moves |
| \`regexp\` | Predictable markup, quick extraction | Nested tags, attribute order |
| \`golang.org/x/net/html\` | Any real HTML, token by token | One more dependency to learn |

For a capstone against one shop with a known template, a regular expression is a fair trade. It is short, it is testable, and it fails loudly when the markup changes. Against arbitrary sites you want the tokenizer from \`x/net/html\`, because real HTML is not regular.

> **Gotcha:** in Go, write regexps as raw strings with backticks. \`"\\\\d+"\` is a string with an escape to process. A raw string keeps the backslash exactly as you typed it.

## Match the smallest block that holds one record

Anchor the pattern on the attributes that identify a product, then capture the fields:

\`\`\`go
var productRe = regexp.MustCompile(\`data-id="(\\d+)" data-price="(\\d+)"[^>]*>\\s*<h2>([^<]+)</h2>\`)
\`\`\`

\`FindAllStringSubmatch\` returns one slice per match, where index 0 is the whole match and 1, 2, 3 are the capture groups. \`strconv.Atoi\` turns the price into an int.

## Links need resolving, not copying

A page links to \`/products/1\`, which is not a URL you can fetch. Resolve it against the page you found it on:

\`\`\`go
base, _ := url.Parse("https://gadget.shop/catalog")
ref, _ := url.Parse("/products/1")
next := base.ResolveReference(ref).String()
\`\`\`

\`ResolveReference\` also handles \`../\`, absolute URLs, and query strings correctly. String concatenation does not.

## Parsing is a pure function

Both helpers take a string and return a slice. No network, no globals, no time. That makes them trivial to test with a page saved to a file, and it means a markup change shows up as one failing test instead of a mystery crawl.

The exercise parses a small page with two products and three links.`,
    exercise: `The shop's category page has a stable template and you need the product rows and the outbound links from it.

1. Write \`parseProducts(body string) []Product\` that finds every \`<div class="product" data-id="..." data-price="...">\` followed by \`<h2>Name</h2>\`.
2. Write \`extractLinks(base, body string) []string\` that finds every \`href\` and resolves it against \`base\`.
3. Print each product as \`product <id> <name> <price>\`.
4. Print each resolved link as \`link <url>\`.
5. Base URL is \`https://gadget.shop/catalog\`.

\`\`\`
Expected output:
product 1 USB-C Hub 2900
product 2 Mechanical Keyboard 8950
link https://gadget.shop/products/1
link https://gadget.shop/products/2
link https://gadget.shop/about
\`\`\``,
    hints: [
      "`regexp.MustCompile` at package level so the pattern is compiled once, then `FindAllStringSubmatch(body, -1)`.",
      "Capture the price digits and convert with `strconv.Atoi(m[2])`; the whole match is `m[0]`.",
      "For links, `url.Parse(base)` once, then `baseURL.ResolveReference(ref).String()` for each match.",
    ],
    keyTakeaway:
      "Parse with a pattern tied to the page template, convert numbers with strconv, and always resolve links against the page they came from. Keep parsing a pure function.",
    starterCode: `package main

import (
	"fmt"
	"regexp"
)

type Product struct {
	ID    string
	Name  string
	Price int
}

var productRe = regexp.MustCompile(\`data-id="(\\d+)" data-price="(\\d+)"[^>]*>\\s*<h2>([^<]+)</h2>\`)

const page = \`<html>
<body>
<div class="product" data-id="1" data-price="2900">
  <h2>USB-C Hub</h2>
  <a href="/products/1">details</a>
</div>
<div class="product" data-id="2" data-price="8950">
  <h2>Mechanical Keyboard</h2>
  <a href="/products/2">details</a>
</div>
<a href="/about">about</a>
</body>
</html>\`

func main() {
	matches := productRe.FindAllStringSubmatch(page, -1)
	fmt.Println(len(matches))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/url"
	"regexp"
	"strconv"
)

type Product struct {
	ID    string
	Name  string
	Price int
}

var productRe = regexp.MustCompile(\`data-id="(\\d+)" data-price="(\\d+)"[^>]*>\\s*<h2>([^<]+)</h2>\`)
var hrefRe = regexp.MustCompile(\`href="([^"]+)"\`)

const page = \`<html>
<body>
<div class="product" data-id="1" data-price="2900">
  <h2>USB-C Hub</h2>
  <a href="/products/1">details</a>
</div>
<div class="product" data-id="2" data-price="8950">
  <h2>Mechanical Keyboard</h2>
  <a href="/products/2">details</a>
</div>
<a href="/about">about</a>
</body>
</html>\`

func parseProducts(body string) []Product {
	var out []Product
	for _, m := range productRe.FindAllStringSubmatch(body, -1) {
		price, err := strconv.Atoi(m[2])
		if err != nil {
			continue
		}
		out = append(out, Product{ID: m[1], Name: m[3], Price: price})
	}
	return out
}

func extractLinks(base, body string) []string {
	var out []string
	bu, err := url.Parse(base)
	if err != nil {
		return out
	}
	for _, m := range hrefRe.FindAllStringSubmatch(body, -1) {
		ref, err := url.Parse(m[1])
		if err != nil {
			continue
		}
		out = append(out, bu.ResolveReference(ref).String())
	}
	return out
}

func main() {
	for _, p := range parseProducts(page) {
		fmt.Println("product", p.ID, p.Name, p.Price)
	}
	for _, link := range extractLinks("https://gadget.shop/catalog", page) {
		fmt.Println("link", link)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Extracts two products and resolves three links",
        type: "stdout_exact",
        expected: `product 1 USB-C Hub 2900
product 2 Mechanical Keyboard 8950
link https://gadget.shop/products/1
link https://gadget.shop/products/2
link https://gadget.shop/about`,
      },
    ],
  },
  {
    id: "32-05",
    moduleId: "32-capstone-web-crawler",
    title: "A Bounded Worker Pool",
    slug: "a-bounded-worker-pool",
    explanationMarkdown: `# A Bounded Worker Pool

A naive crawler starts one goroutine per link. That is fine for six pages and fatal for six thousand: you open thousands of connections at once, the target throttles you, and your own process runs out of file descriptors. Concurrency is not free, and the limit is not the CPU. It is the target, the network, and your memory.

## A fixed number of workers, one channel

The shape is small. Start \`n\` goroutines. They all read from the same channel. The main goroutine feeds jobs in and closes the channel when there is nothing left.

\`\`\`go
jobs := make(chan string)
for i := 0; i < workers; i++ {
	go func() {
		for u := range jobs {
			// fetch, parse, save
		}
	}()
}
\`\`\`

Now the number of requests in flight is at most \`n\`, no matter how many links you find. The channel is the throttle.

> **Rule of thumb:** bound concurrency at the channel, not with a counter. A buffered channel of size \`n\` used as a semaphore also works, but the worker pool is easier to reason about and easier to cancel.

## Collect results, then sort

Workers finish in whatever order the scheduler chooses. That means the order results arrive is not the order you sent them, and it can differ between two runs of the same program. If a test compares output line by line, it will fail at random.

The fix is not to make the workers deterministic. The fix is to sort before you compare. Every crawler report should be sorted by a stable key, usually the product ID or the URL.

## The WaitGroup has two jobs

Use one \`WaitGroup\` for the workers, so you know when they have all exited. Use a second counter for outstanding URLs if workers add new work, because closing the jobs channel while a worker still wants to send to it panics.

\`\`\`go
running.Wait() // all workers exited
\`\`\`

A send on a closed channel panics, so the closing goroutine must be the last one to touch the channel. The pattern that keeps this safe: add to the counter before you send, and only close when the counter reaches zero.

## Cancellation is part of the design

Pass a \`context.Context\` into the fetch call, and cancel it when the crawl should stop. On the first fatal error, cancel. The workers see the error from \`Fetch\` and return, the feeder stops, and the program shuts down instead of finishing a pointless crawl.`,
    exercise: `The crawler now finds dozens of links per page and you need to cap how many run at once.

1. Define \`Job{ID string, N int}\` and \`Result{ID string, Out int}\`.
2. Write \`pool(jobs []Job, workers int) []Result\` that starts exactly \`workers\` goroutines reading from one jobs channel.
3. Send every job, close the jobs channel, wait for the workers with a \`sync.WaitGroup\`, and collect the results from a results channel.
4. Sort the results by \`ID\` before returning, because worker order is not deterministic.
5. Run six jobs with three workers, where \`Out\` is \`N * N\`, and print \`processed: <n>\` then one \`<id> <out>\` line per result.

\`\`\`
Expected output:
processed: 6
job-1 1
job-2 4
job-3 9
job-4 16
job-5 25
job-6 36
\`\`\``,
    hints: [
      "Start the workers before the feeder, otherwise the first send blocks forever with no receiver.",
      "Use `sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })` before returning.",
      "Close the results channel in a goroutine that calls `wg.Wait()` first, so the range loop ends cleanly.",
    ],
    keyTakeaway:
      "Bound concurrency with a fixed number of workers reading one channel. Workers finish in any order, so sort results before you compare or report them.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

type Job struct {
	ID string
	N  int
}

type Result struct {
	ID  string
	Out int
}

func pool(jobs []Job, workers int) []Result {
	var out []Result
	var mu sync.Mutex

	jobCh := make(chan Job)
	for i := 0; i < workers; i++ {
		go func() {
			for j := range jobCh {
				mu.Lock()
				out = append(out, Result{ID: j.ID, Out: j.N * j.N})
				mu.Unlock()
			}
		}()
	}

	for _, j := range jobs {
		jobCh <- j
	}
	close(jobCh)

	return out
}

func main() {
	jobs := []Job{
		{ID: "job-1", N: 1},
		{ID: "job-2", N: 2},
		{ID: "job-3", N: 3},
		{ID: "job-4", N: 4},
		{ID: "job-5", N: 5},
		{ID: "job-6", N: 6},
	}
	results := pool(jobs, 3)
	fmt.Println("processed:", len(results))
	for _, r := range results {
		fmt.Println(r.ID, r.Out)
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"sync"
)

type Job struct {
	ID string
	N  int
}

type Result struct {
	ID  string
	Out int
}

func pool(jobs []Job, workers int) []Result {
	jobCh := make(chan Job)
	resCh := make(chan Result)

	var wg sync.WaitGroup
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobCh {
				resCh <- Result{ID: j.ID, Out: j.N * j.N}
			}
		}()
	}

	go func() {
		for _, j := range jobs {
			jobCh <- j
		}
		close(jobCh)
	}()

	go func() {
		wg.Wait()
		close(resCh)
	}()

	var out []Result
	for r := range resCh {
		out = append(out, r)
	}

	sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	return out
}

func main() {
	jobs := []Job{
		{ID: "job-1", N: 1},
		{ID: "job-2", N: 2},
		{ID: "job-3", N: 3},
		{ID: "job-4", N: 4},
		{ID: "job-5", N: 5},
		{ID: "job-6", N: 6},
	}
	results := pool(jobs, 3)
	fmt.Println("processed:", len(results))
	for _, r := range results {
		fmt.Println(r.ID, r.Out)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Runs six jobs on three workers and prints sorted results",
        type: "stdout_exact",
        expected: `processed: 6
job-1 1
job-2 4
job-3 9
job-4 16
job-5 25
job-6 36`,
      },
    ],
  },
  {
    id: "32-06",
    moduleId: "32-capstone-web-crawler",
    title: "The Store: Dedupe and a Stable Report",
    slug: "the-store-and-report",
    explanationMarkdown: `# The Store: Dedupe and a Stable Report

The same product shows up on the category page, on the search page, and on its own detail page. A crawler that appends every sighting gives you a report where one hub is listed three times with the same price. The store is where that stops.

## The key is the product ID, not the URL

Dedupe by the shop's product ID, because the same item can live at several URLs. The URL is where you found it, not what it is. Save the first sighting and ignore the rest, or merge fields if a later page has more detail. Pick one rule and write it down, because "sometimes first, sometimes last" produces reports nobody trusts.

\`\`\`go
if s.index[p.ID] {
	return nil // already have it
}
\`\`\`

Returning \`nil\` for a duplicate is a decision, not an oversight. The crawl succeeded, it just found nothing new. Reserve errors for real failures.

## Return copies, not your internals

\`All()\` should hand back a copy. If it returns the internal slice, a caller can \`append\` to it, reorder it, or overwrite an element and corrupt the store's state. The cost is one allocation per call, and the benefit is that the store's invariant cannot be broken from outside.

\`\`\`go
out := append([]Product(nil), s.items...)
\`\`\`

> **Gotcha:** \`copy(out, s.items)\` only works if \`out\` is already the right length. \`append([]Product(nil), ...)\` is the safe one-liner.

## Sort in the store, not in the printer

Workers save products in whatever order they finish, and the map behind the index has no order at all. Sorting inside \`All()\` means every caller gets a stable list without remembering to sort, and every test compares the same two runs.

Sort by ID, which is stable and unique. Sorting by name is nicer to read but breaks ties unpredictably when two products share a name.

## A mutex around the whole store

The crawler calls \`Save\` from several goroutines. The index check, the append, and the index update must happen as one step, or two workers can both decide a product is new and save it twice. One \`sync.Mutex\` at the top of each method is enough, and it is the right default until a profile says otherwise.

The exercise builds that store and a report with a total.`,
    exercise: `The crawl report lists the same product twice and the totals are wrong. You are fixing the store.

1. Define \`Product\` with \`ID\`, \`Name\`, and \`Price int\` in cents.
2. Define \`Store\` with \`Save(Product) error\` and \`All() []Product\`.
3. Implement \`MemoryStore\` so a duplicate ID is ignored, and \`All()\` returns a sorted copy.
4. Save four products where the third repeats ID \`"1"\` with a different name. Print \`saved <id>\` or \`skipped duplicate <id>\`.
5. Print \`products: <n>\`, one \`<id> <name> <price>\` line per product, then \`total: <sum>\`.

\`\`\`
Expected output:
saved 1
saved 2
skipped duplicate 1
saved 3
products: 3
1 USB-C Hub 2900
2 Mechanical Keyboard 8950
3 Monitor Stand 4500
total: 16350
\`\`\``,
    hints: [
      "A `map[string]bool` of seen IDs answers the duplicate question in one lookup.",
      "Return `fmt.Errorf(\"duplicate %s\", p.ID)` from `Save` so the caller can print the reason.",
      "Copy with `append([]Product(nil), s.items...)`, then sort the copy by `ID`.",
    ],
    keyTakeaway:
      "Dedupe by the domain key, not the URL, and sort inside the store so every report is stable. Return copies so callers cannot corrupt what you saved.",
    starterCode: `package main

import (
	"fmt"
	"sort"
)

type Product struct {
	ID    string
	Name  string
	Price int
}

type Store interface {
	Save(Product) error
	All() []Product
}

type MemoryStore struct {
	items []Product
}

func (s *MemoryStore) Save(p Product) error {
	s.items = append(s.items, p)
	return nil
}

func (s *MemoryStore) All() []Product {
	sort.Slice(s.items, func(i, j int) bool { return s.items[i].ID < s.items[j].ID })
	return s.items
}

func main() {
	store := &MemoryStore{}
	items := []Product{
		{ID: "1", Name: "USB-C Hub", Price: 2900},
		{ID: "2", Name: "Mechanical Keyboard", Price: 8950},
		{ID: "1", Name: "USB-C Hub (v2)", Price: 2900},
		{ID: "3", Name: "Monitor Stand", Price: 4500},
	}

	for _, p := range items {
		_ = store.Save(p)
	}

	all := store.All()
	fmt.Println("products:", len(all))
	for _, p := range all {
		fmt.Println(p.ID, p.Name, p.Price)
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
)

type Product struct {
	ID    string
	Name  string
	Price int
}

type Store interface {
	Save(Product) error
	All() []Product
}

type MemoryStore struct {
	items []Product
	index map[string]bool
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{index: map[string]bool{}}
}

func (s *MemoryStore) Save(p Product) error {
	if s.index[p.ID] {
		return fmt.Errorf("duplicate %s", p.ID)
	}
	s.index[p.ID] = true
	s.items = append(s.items, p)
	return nil
}

func (s *MemoryStore) All() []Product {
	out := append([]Product(nil), s.items...)
	sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	return out
}

func main() {
	store := NewMemoryStore()
	items := []Product{
		{ID: "1", Name: "USB-C Hub", Price: 2900},
		{ID: "2", Name: "Mechanical Keyboard", Price: 8950},
		{ID: "1", Name: "USB-C Hub (v2)", Price: 2900},
		{ID: "3", Name: "Monitor Stand", Price: 4500},
	}

	for _, p := range items {
		if err := store.Save(p); err != nil {
			fmt.Println("skipped", err)
			continue
		}
		fmt.Println("saved", p.ID)
	}

	all := store.All()
	fmt.Println("products:", len(all))
	total := 0
	for _, p := range all {
		fmt.Println(p.ID, p.Name, p.Price)
		total += p.Price
	}
	fmt.Println("total:", total)
}
`,
    tests: [
      {
        id: "t1",
        description: "Ignores the duplicate, sorts three products, sums the prices",
        type: "stdout_exact",
        expected: `saved 1
saved 2
skipped duplicate 1
saved 3
products: 3
1 USB-C Hub 2900
2 Mechanical Keyboard 8950
3 Monitor Stand 4500
total: 16350`,
      },
    ],
  },
  {
    id: "32-07",
    moduleId: "32-capstone-web-crawler",
    title: "Wire It Together: the Crawler",
    slug: "wire-it-together",
    explanationMarkdown: `# Wire It Together: the Crawler

Every part exists now: the model, the frontier, the fetcher, the parser, the pool, and the store. None of them knows about the others. This lesson connects them, and the connection code is the part people get wrong, because it is where ownership of the jobs channel and the wait counter meet.

## The crawl loop

Start with one URL. Push it into the frontier so it is marked seen. Add one to the outstanding counter and send it to the jobs channel. Then start the workers and let them do the rest.

\`\`\`go
work.Add(1)
jobs <- start

go func() {
	work.Wait()
	close(jobs)
}()
\`\`\`

The counter counts URLs that have been queued but not finished. \`Add\` happens before the send, \`Done\` happens after the page is fully handled. That ordering is what makes the close safe.

## A worker does five things

For each URL it receives:

1. Fetch the page, with the context.
2. Count it as a page.
3. Parse products and save them.
4. Extract links and resolve them.
5. Push each link through the frontier, and for every new one, \`Add\` and send.

Step 5 is the only place that adds work. It runs inside a worker, which is why the counter has to be safe for concurrent use. \`WaitGroup\` is.

> **Gotcha:** if you \`Add\` after sending, or \`Done\` before pushing the links, the counter can reach zero while a worker is still about to send. The close then wins the race and the send panics on a closed channel.

## Counters need a lock

\`pages++\` from three goroutines is a data race. One mutex around the increment is enough, and it is cheaper than an atomic until you measure otherwise. The store has its own lock for the same reason.

## What to print

A crawler report is three numbers and a list: pages fetched, products found, workers used, then the products sorted by ID. Pages is the number of successful fetches, not the number of links found, and not the number of unique URLs in the frontier, because some links may fail.

## The real project layout

In the repository, this code lives in packages:

\`\`\`
cmd/crawler/main.go      wiring and flags
internal/model           Product
internal/fetch           Fetcher, HTTPFetcher, RetryFetcher
internal/frontier        normalize, seen set, queue
internal/parse           parseProducts, extractLinks
internal/store           Store, MemoryStore
\`\`\`

\`main\` builds the pieces and calls \`crawl\`. The single file below is the same design with the packages flattened so it runs here.

The exercise runs the whole thing against a fake shop with six pages and three products.`,
    exercise: `The pieces are written and tested on their own. Now connect them and crawl a fake shop end to end.

1. Define \`Product\`, \`Fetcher\`, and a \`MapFetcher\` that serves pages from a \`map[string]string\` and returns an error for an unknown URL.
2. Define \`Frontier\` with \`Push(url) bool\`, and \`MemoryStore\` with a mutex, a seen index, and a sorted \`All()\`.
3. Write \`crawl(ctx, start, fetcher, store, workers) int\` that runs \`workers\` goroutines over one jobs channel and returns the number of pages fetched.
4. Use a \`sync.WaitGroup\` for outstanding URLs: \`Add\` before sending a link, \`Done\` after the page is handled, and close the channel when the counter reaches zero.
5. Crawl the fake site from \`https://gadget.shop/\` with three workers and print \`pages=<n> products=<n> workers=<n>\`, then each product as \`<id> <name> <price>\`.

\`\`\`
Expected output:
pages=6 products=3 workers=3
1 USB-C Hub 2900
2 Mechanical Keyboard 8950
3 Monitor Stand 4500
\`\`\``,
    hints: [
      "Add to the counter before `jobs <- link`, and call `Done` after you have pushed that page's links.",
      "The closer goroutine is `go func() { work.Wait(); close(jobs) }()`, started after the first `Add` and send.",
      "Use a second `WaitGroup` for the workers, or a done channel, so `main` waits before it prints the report.",
    ],
    keyTakeaway:
      "Wiring is ordering. Add before send, Done after the page is fully handled, close only when the counter is zero, and wait for the workers before you print.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"sync"
)

type Product struct {
	ID    string
	Name  string
	Price int
}

type Fetcher interface {
	Fetch(ctx context.Context, url string) (string, error)
}

type MapFetcher struct {
	pages map[string]string
}

func (f *MapFetcher) Fetch(ctx context.Context, url string) (string, error) {
	body, ok := f.pages[url]
	if !ok {
		return "", fmt.Errorf("404 %s", url)
	}
	return body, nil
}

func main() {
	ctx := context.Background()
	site := map[string]string{
		"https://gadget.shop/": "<a href=\\"/products\\">products</a>",
	}
	fetcher := &MapFetcher{pages: site}
	body, _ := fetcher.Fetch(ctx, "https://gadget.shop/")
	fmt.Println("pages=1 products=0 workers=1")
	fmt.Println(len(body))
	_ = sync.WaitGroup{}
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"net/url"
	"regexp"
	"sort"
	"strconv"
	"sync"
)

type Product struct {
	ID    string
	Name  string
	Price int
}

type Fetcher interface {
	Fetch(ctx context.Context, url string) (string, error)
}

type MapFetcher struct {
	pages map[string]string
	mu    sync.Mutex
	calls int
}

func (f *MapFetcher) Fetch(ctx context.Context, u string) (string, error) {
	f.mu.Lock()
	f.calls++
	f.mu.Unlock()
	body, ok := f.pages[u]
	if !ok {
		return "", fmt.Errorf("404 %s", u)
	}
	return body, nil
}

type Frontier struct {
	mu   sync.Mutex
	seen map[string]bool
}

func NewFrontier() *Frontier {
	return &Frontier{seen: map[string]bool{}}
}

func (f *Frontier) Push(u string) bool {
	f.mu.Lock()
	defer f.mu.Unlock()
	if f.seen[u] {
		return false
	}
	f.seen[u] = true
	return true
}

type MemoryStore struct {
	mu    sync.Mutex
	items []Product
	index map[string]bool
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{index: map[string]bool{}}
}

func (s *MemoryStore) Save(p Product) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.index[p.ID] {
		return nil
	}
	s.index[p.ID] = true
	s.items = append(s.items, p)
	return nil
}

func (s *MemoryStore) All() []Product {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := append([]Product(nil), s.items...)
	sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	return out
}

var productRe = regexp.MustCompile(\`data-id="(\\d+)" data-price="(\\d+)"[^>]*>\\s*<h2>([^<]+)</h2>\`)
var hrefRe = regexp.MustCompile(\`href="([^"]+)"\`)

func parseProducts(body string) []Product {
	var out []Product
	for _, m := range productRe.FindAllStringSubmatch(body, -1) {
		price, err := strconv.Atoi(m[2])
		if err != nil {
			continue
		}
		out = append(out, Product{ID: m[1], Name: m[3], Price: price})
	}
	return out
}

func extractLinks(base, body string) []string {
	var out []string
	bu, err := url.Parse(base)
	if err != nil {
		return out
	}
	for _, m := range hrefRe.FindAllStringSubmatch(body, -1) {
		ref, err := url.Parse(m[1])
		if err != nil {
			continue
		}
		out = append(out, bu.ResolveReference(ref).String())
	}
	return out
}

func crawl(ctx context.Context, start string, fetcher Fetcher, store *MemoryStore, workers int) int {
	frontier := NewFrontier()
	jobs := make(chan string, 64)

	var work sync.WaitGroup
	var running sync.WaitGroup
	var mu sync.Mutex
	pages := 0

	frontier.Push(start)
	work.Add(1)
	jobs <- start

	go func() {
		work.Wait()
		close(jobs)
	}()

	for i := 0; i < workers; i++ {
		running.Add(1)
		go func() {
			defer running.Done()
			for u := range jobs {
				body, err := fetcher.Fetch(ctx, u)
				if err == nil {
					mu.Lock()
					pages++
					mu.Unlock()
					for _, p := range parseProducts(body) {
						store.Save(p)
					}
					for _, link := range extractLinks(u, body) {
						if frontier.Push(link) {
							work.Add(1)
							jobs <- link
						}
					}
				}
				work.Done()
			}
		}()
	}

	running.Wait()
	return pages
}

func main() {
	site := map[string]string{
		"https://gadget.shop/": \`<a href="/products">products</a><a href="/about">about</a>\`,
		"https://gadget.shop/products": \`<div class="product" data-id="1" data-price="2900"><h2>USB-C Hub</h2></div>
<div class="product" data-id="2" data-price="8950"><h2>Mechanical Keyboard</h2></div>
<div class="product" data-id="3" data-price="4500"><h2>Monitor Stand</h2></div>
<a href="/products/1">1</a><a href="/products/2">2</a><a href="/products/3">3</a>\`,
		"https://gadget.shop/about":      \`<a href="/">home</a>\`,
		"https://gadget.shop/products/1": \`<div class="product" data-id="1" data-price="2900"><h2>USB-C Hub</h2></div>\`,
		"https://gadget.shop/products/2": \`<div class="product" data-id="2" data-price="8950"><h2>Mechanical Keyboard</h2></div>\`,
		"https://gadget.shop/products/3": \`<div class="product" data-id="3" data-price="4500"><h2>Monitor Stand</h2></div>\`,
	}

	ctx := context.Background()
	fetcher := &MapFetcher{pages: site}
	store := NewMemoryStore()
	pages := crawl(ctx, "https://gadget.shop/", fetcher, store, 3)

	all := store.All()
	fmt.Printf("pages=%d products=%d workers=3\\n", pages, len(all))
	for _, p := range all {
		fmt.Println(p.ID, p.Name, p.Price)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Crawls six pages and stores three unique products",
        type: "stdout_exact",
        expected: `pages=6 products=3 workers=3
1 USB-C Hub 2900
2 Mechanical Keyboard 8950
3 Monitor Stand 4500`,
      },
    ],
  },
];
