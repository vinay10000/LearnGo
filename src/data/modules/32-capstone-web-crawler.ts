import type { Lesson } from "@/types/curriculum";

export const MODULE_32_LESSONS: Lesson[] = [
  {
    id: "32-01",
    moduleId: "32-capstone-web-crawler",
    title: "Design the System Before the Code",
    slug: "design-the-system-first",
    explanationMarkdown: `# Design the System Before the Code

A web crawler fetches a page, finds the links on that page, and fetches those pages next. A full crawler also has workers, a seen set, retries, and a store for the results. This lesson defines the main types first. You write the crawl loop after you define the types.

## What the four parts are

A crawler has four parts. Each part changes for a different reason:

| Part | Job | Changes when |
| :--- | :--- | :--- |
| \`fetch\` | Get the page body for one URL | The network rules change |
| \`frontier\` | Choose the next URL and never repeat a URL | The crawl order changes |
| \`parse\` | Turn a page body into links and records | The target site changes |
| \`store\` | Keep the records and answer questions about them | Storage moves to a database |

Keep the four parts in four separate types or functions. Then a change to the target site does not force you to read network code. A change to storage does not force you to read the parser. Each part stays small.

## What the three types are

The design uses three types. The rest of this capstone builds on these three types:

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

\`Fetcher\` is the most important type here. The crawler asks a \`Fetcher\` for a page. It does not call \`http.Get\` directly. You can pass a fake \`Fetcher\` that returns pages from a map. Then you can test the whole crawl in milliseconds with no network. A fake value used in tests is called a test double.

> **Rule of thumb:** Use an interface when you have a second implementation or you need a test double. If you have one implementation and no fake, use a concrete type.

## How to store a price

Money in \`float64\` loses cents when you add enough values. Store cents as an \`int\`. Format the price for display only when you print it. Do the same for any count where the exact value matters. Keep the exact value in code. Format it only when you print it.

## What main does

In the finished project, \`cmd/crawler/main.go\` does four things. It reads the config. It builds a fetcher. It builds a store. It calls \`crawl.Run\`. It does not parse pages. It does not contain HTTP details or business rules. You should be able to read \`main\` and understand what the program does.

The exercise defines the model and the \`Store\` interface. It also defines the duplicate rule. Put the duplicate check inside \`Save\` from the start. The same product can appear on a listing page and on its own detail page.`,
    exercise: `Write the domain model and the \`Store\` interface before you write any network code.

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
      "Use a `map[string]bool` from product ID to true. Check the map before you append a product.",
      "Return `fmt.Errorf(\"duplicate %s\", p.ID)` from `Save`. In the loop, check `if err != nil`.",
      "Count only successful saves in a separate variable. Print that count after the loop.",
    ],
    keyTakeaway:
      "Define the types and interfaces first. The crawler has four parts that use three types. The store handles duplicate products inside `Save`.",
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

The frontier is the part of the crawler that decides which URLs to visit next. It must visit each page only once. This lesson shows how to normalize a URL before you compare it. Normalizing means changing a URL to one standard form. Without normalization, the same page is added several times under different names. For example, \`https://Gadget.Shop/products/\`, \`https://gadget.shop:443/products\`, and \`https://gadget.shop/products#top\` all load the same HTML. A map sees three different strings and lets all three through.

## How to normalize a URL

The frontier owns this rule. Every URL passes through one normalization function before it enters the queue:

1. Lowercase the scheme and the host. Keep the path and the query values as they are. \`/Products\` and \`/products\` can be different pages on some servers.
2. Drop the fragment. The fragment is the part after \`#\`. \`#reviews\` names a position in the page. It does not name a different page. The server never sees the fragment.
3. Drop the default port. For https, the default port is \`:443\`. For http, the default port is \`:80\`. The client already assumes these ports.
4. Remove a trailing slash. Do this for every path except the root path \`/\`. Then \`/products/\` and \`/products\` are one entry.

Use \`net/url\` to parse the URL. Use \`u.String()\` to build the normalized URL again. Do not build a URL by joining strings with \`+\`. \`u.String()\` escapes the URL and encodes the query correctly.

\`\`\`go
u, _ := url.Parse(raw)
u.Scheme = strings.ToLower(u.Scheme)
u.Host = strings.ToLower(u.Host)
u.Fragment = ""
\`\`\`

## How the frontier stores seen URLs

A mutex is a lock. Only one goroutine can hold it at a time. The frontier holds a \`map[string]bool\` of seen URLs and a slice for the queue. Workers run at the same time. So the check and the insert must happen in one locked step:

\`\`\`go
func (f *Frontier) Push(raw string) (string, bool) {
	f.mu.Lock()
	defer f.mu.Unlock()
	// normalize, then check, then insert
}
\`\`\`

If you unlock between the check and the insert, two workers can both find that the URL is not in the map. Both workers then add the same URL. That is a race condition. Go's race detector can find it.

> **Gotcha:** \`u.Host\` includes the port. Use \`u.Host\` when you compare or print the host. Do not use \`u.Hostname()\` there, or the port is lost when you rebuild the URL.

## Duplicate and invalid are different

A URL that does not parse is not the same as a URL you already have. Keep the two cases apart in code and in the log. A parse error means a page linked to a broken URL. A duplicate means the crawler found a page it already has. That is correct behavior.

The exercise prints both outcomes. You can see the normalization result for each URL.`,
    exercise: `Add normalization to the frontier. Each page must be queued only once.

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
      "Use `url.Parse` to parse the URL. Use `u.String()` to build the normalized URL again. Change only the fields you need to change.",
      "Remove the default ports with `strings.TrimSuffix(u.Host, \":443\")` and `strings.TrimSuffix(u.Host, \":80\")`. Remove the trailing slash with `strings.TrimSuffix(u.Path, \"/\")` when the path is not `/`.",
      "Return the normalized string even if the URL is a duplicate: `return norm, false`. The caller prints that string on the `skip` line.",
    ],
    keyTakeaway:
      "Normalize the URL before you compare it. Lowercase the scheme and host, drop the fragment and the default port, and remove the trailing slash. Then check and insert under one lock.",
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

A fetcher gets the page body for one URL. This lesson shows how to set a timeout and how to retry a failed request. A timeout is a time limit. The default \`http.Get\` has no timeout. It waits as long as the server keeps the connection open. One slow page can stop the whole crawl.

## How to set a timeout

Set the timeout on the client once. Do not set it on each call:

\`\`\`go
client := &http.Client{Timeout: 10 * time.Second}
\`\`\`

This timeout covers the whole request, including reading the body. A context deadline is better when the caller must control the limit. The caller passes the context down, so the deadline applies to the request:

\`\`\`go
ctx, cancel := context.WithTimeout(parent, 10*time.Second)
defer cancel()
req, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
\`\`\`

> **Gotcha:** \`client.Timeout\` does not cover reading the body after \`Do\` returns. If you read a huge page in parts, set a limit on the read too. Or use a context deadline. A context deadline does cover the read.

## When to retry a request

Retry a request only if the same request can succeed later. Retry connection errors, timeouts, and \`5xx\` responses. Do not retry a \`404\` or a \`400\`. Those answers stay the same. A retry wastes time on the target server and on yours.

A sentinel error is a named error value that code compares against. Mark the error in the fetcher, not in the retry loop. One sentinel error is enough:

\`\`\`go
var ErrTemporary = errors.New("temporary")
\`\`\`

\`errors.Is(err, ErrTemporary)\` tells the retry loop whether to try again. Put the sentinel in the same package as the fetcher. Then all callers use the same meaning of temporary.

## How long to wait before a retry

Do not retry at once. Wait longer before each new try:

\`\`\`go
time.Sleep(backoff * time.Duration(1<<(i-1)))
\`\`\`

The wait before a retry is called backoff. Three attempts with \`100ms\` backoff wait 100ms, then 200ms, then stop. Always set a maximum number of attempts. A retry loop with no maximum never stops.

## How to let tests skip the wait

Tests must not wait in real time. Put the sleep function in a field or a package variable. A test can replace it with a function that records the duration and returns at once:

\`\`\`go
sleep func(time.Duration)
\`\`\`

The exercise uses an injected sleep function. It prints each wait, so you can see the backoff get longer.`,
    exercise: `Write a retry wrapper around a fetcher. Retry only temporary errors. Wait longer between tries.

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
      "Use a sentinel error. Wrap the error from the inner fetcher with `fmt.Errorf(\"%w: %v\", ErrTemporary, err)`.",
      "Check the error with `errors.Is(err, ErrTemporary)`. Stop the loop if the check fails. Sleep only if attempts remain.",
      "Calculate the wait for attempt `i` with `r.Backoff * time.Duration(1<<(i-1))`. With 100ms backoff, the waits are 100ms and 200ms.",
    ],
    keyTakeaway:
      "Retry only errors that can succeed on a second try. Set a maximum number of attempts. Wait longer before each retry. Inject the sleep function so tests do not wait.",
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

Parsing means reading a page body and pulling out data. From a product page, you need two things: the product records and the links to the next pages. This lesson shows three ways to parse HTML and when to use each one. \`strings.Split\` on \`"<h2>"\` breaks when the shop adds a class to the tag or changes the order of the attributes.

## What the three ways to parse are

| Approach | Good at | Weak at |
| :--- | :--- | :--- |
| \`strings\` search | One fixed format that you know | Format changes |
| \`regexp\` | Markup with a fixed shape; fast extraction | Nested tags; attribute order changes |
| \`golang.org/x/net/html\` | Any real HTML, read token by token | One more package to learn |

For this capstone, the target is one shop with a known template. A regular expression is a fair choice. A regular expression is a pattern that matches text. The pattern is short. You can test it easily. It fails clearly when the markup changes. For unknown sites, use the tokenizer from \`golang.org/x/net/html\`. A tokenizer reads the HTML one piece at a time. Real HTML does not follow one fixed pattern.

> **Gotcha:** in Go, write regexps as raw strings with backticks. \`"\\\\d+"\` is a string with an escape to process. A raw string keeps the backslash exactly as you typed it.

## How to match one product record

Use the attributes that identify a product as the start of the pattern. Then capture the fields. A capture group is the part of the pattern in parentheses. Go saves the text each group matches:

\`\`\`go
var productRe = regexp.MustCompile(\`data-id="(\\d+)" data-price="(\\d+)"[^>]*>\\s*<h2>([^<]+)</h2>\`)
\`\`\`

\`FindAllStringSubmatch\` returns one slice for each match. Index 0 is the whole match. Indexes 1, 2, and 3 are the capture groups. \`strconv.Atoi\` converts the price text to an \`int\`.

## How to resolve a link

A page can link to \`/products/1\`. That text alone is not a full URL you can fetch. Resolve it against the page where you found it:

\`\`\`go
base, _ := url.Parse("https://gadget.shop/catalog")
ref, _ := url.Parse("/products/1")
next := base.ResolveReference(ref).String()
\`\`\`

\`ResolveReference\` also handles \`../\`, absolute URLs, and query strings correctly. Joining strings with \`+\` does not handle them correctly.

## Keep parsing separate from fetching

Both helpers take a string and return a slice. They do not use the network, global values, or the time. A function with no outside effects like this is called a pure function. You can test these helpers with a page saved in a file. If the markup changes, one test fails. You do not get a crawl that fails for no clear reason.

The exercise parses one small page. The page has two products and three links.`,
    exercise: `Parse one category page. Get the product records and the links from the page.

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
      "Use `regexp.MustCompile` at package level. Compile the pattern once. Then call `productRe.FindAllStringSubmatch(body, -1)`.",
      "The price digits are in capture group 2. Convert them with `strconv.Atoi(m[2])`. The whole match is `m[0]`.",
      "For links, call `url.Parse(base)` once. For each match, call `baseURL.ResolveReference(ref).String()`.",
    ],
    keyTakeaway:
      "Match product records with a pattern for the page template. Convert the price with `strconv.Atoi`. Resolve each link against the page it came from. Keep parsing separate from fetching so you can test it alone.",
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

A worker pool runs a fixed number of workers at the same time. Each worker is a goroutine. A goroutine is a function that runs at the same time as other functions. This lesson shows how to limit how many pages are fetched at the same time. If you start one goroutine for every link, six pages are fine and six thousand pages are not. You open thousands of connections at once. The target server slows you down. Your process can run out of file descriptors. A file descriptor is a handle the operating system gives a program for an open file or connection. The limit is not only the CPU. The target server, the network, and your memory also set limits.

## How a worker pool works

Start \`n\` goroutines. All of them read from the same channel. A channel is a pipe that goroutines use to send and receive values. The main goroutine sends jobs into the channel. It closes the channel when there are no jobs left.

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

At most \`n\` requests run at the same time, no matter how many links you find. The channel limits the number of workers that can take a job.

> **Rule of thumb:** Limit the work at the channel. Do not use a counter for the limit. A buffered channel of size \`n\` can also work as a semaphore. A semaphore is a counter that limits how many goroutines can do something at once. The worker pool is easier to understand and easier to stop with a context.

## Why you sort the results

Workers finish in any order. The order results arrive is not the order you sent the jobs. The order can also change between two runs of the same program. A test that compares output line by line can fail at random.

Do not try to force the workers to finish in order. Sort the results before you compare them. Sort every crawler report by a key that does not change. Use the product ID or the URL.

## What a WaitGroup does

A \`sync.WaitGroup\` is a counter. \`Add\` increases the counter. \`Done\` decreases it. \`Wait\` blocks until the counter is zero. Use one \`WaitGroup\` for the workers. It tells you when all workers have exited. Use a second counter for URLs that are still outstanding if workers add new work. If you close the jobs channel while a worker still sends to it, the program panics.

\`\`\`go
running.Wait() // all workers exited
\`\`\`

Sending on a closed channel causes a panic. So only the last goroutine that sends to the channel may close it. Use this order. Increase the counter before you send. Close the channel only when the counter reaches zero. Decrease the counter after the work is done.

## How to stop the crawl

Pass a \`context.Context\` to the fetch call. Cancel the context when the crawl must stop. On the first fatal error, cancel the context. The workers get the error from \`Fetch\` and return. The goroutine that sends jobs stops. The program stops. It does not finish a crawl that has no point.`,
    exercise: `Limit how many jobs run at the same time. Use a fixed number of workers.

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
      "Start the workers first. Then send the jobs. If you send first, the send blocks because no worker is reading yet.",
      "Sort the results before you return them: `sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })`.",
      "Start a goroutine that calls `wg.Wait()` and then `close(resCh)`. The loop that reads results ends when you close the channel.",
    ],
    keyTakeaway:
      "Use a fixed number of workers that read from one channel to limit work that runs at the same time. Workers finish in any order, so sort the results before you compare or print them.",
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

A store keeps the products the crawler found. This lesson shows how the store removes duplicate products and returns a sorted report. Dedupe means remove duplicates. Remove a product only if the same product ID is already in the store. The same product can appear on a category page, a search page, and its own detail page. If the store saves every sighting, the report lists one hub three times with the same price.

## Dedupe by product ID

Use the shop's product ID as the key. The same product can have several URLs. The URL tells you where you found the product. It does not tell you what the product is. Save the first sighting. Ignore the rest. Or merge the fields if a later page has more detail. Choose one rule and write it down. If you sometimes keep the first and sometimes keep the last, the report does not stay consistent.

\`\`\`go
if s.index[p.ID] {
	return nil // already have it
}
\`\`\`

Return \`nil\` for a duplicate. That is a choice, not a mistake. The crawl worked. It found nothing new. Use errors only for real failures.

## Why All returns a copy

\`All()\` must return a copy of the products. If \`All()\` returns the store's own slice, a caller can append to it, sort it, or change an element. That corrupts the data inside the store. A copy costs one new slice for each call. That cost protects the store. No caller can break the store's rules from outside.

\`\`\`go
out := append([]Product(nil), s.items...)
\`\`\`

> **Gotcha:** \`copy(out, s.items)\` works only if \`out\` already has the right length. \`append([]Product(nil), ...)\` is the safe one-line way to make a copy.

## Where to sort the products

Workers save products in the order they finish. That order changes from run to run. A map also has no order. If you sort inside \`All()\`, every caller gets the same sorted list. No caller needs to remember to sort. Every test compares the same list each run.

Sort by ID. An ID is stable and unique. Sorting by name reads better, but two products can share a name. The sort then puts those two in an order you cannot predict.

## Lock the store methods

Several goroutines call \`Save\` at the same time. The check for a duplicate, the append, and the update of the index must happen as one step. If not, two workers can both decide that a product is new and save it twice. Put one \`sync.Mutex\` lock at the top of each method. That is the right default. Change it only if a profile shows a problem. A profile is a report that shows where the program spends its time.

The exercise builds this store. It also prints a report with a total price.`,
    exercise: `Fix the store so the report has no duplicate products and the total is correct.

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
      "Use a `map[string]bool` for the seen IDs. One lookup tells you if an ID is a duplicate.",
      "Return `fmt.Errorf(\"duplicate %s\", p.ID)` from `Save` when the ID is already in the map. The caller prints `skipped` and the error.",
      "Copy the items with `append([]Product(nil), s.items...)`. Then sort the copy by `ID` and return the copy.",
    ],
    keyTakeaway:
      "Dedupe by product ID, not by URL. Sort inside the store so every report is in the same order. Return a copy from `All()` so callers cannot change the saved products.",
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

This lesson connects the parts from the earlier lessons. The parts are the model, the frontier, the fetcher, the parser, the pool, and the store. None of the parts knows about the others. The crawl function connects them. The order of the connect steps matters.

## How the crawl starts

Start with one URL. Push the URL into the frontier. The frontier marks the URL as seen. Increase the outstanding counter by one. The outstanding counter counts URLs that are queued but not finished. Send the URL to the jobs channel. Then start the workers:

\`\`\`go
work.Add(1)
jobs <- start

go func() {
	work.Wait()
	close(jobs)
}()
\`\`\`

Call \`Add\` before you send. Call \`Done\` after the page is fully handled. That order makes the close safe.

## What each worker does

For each URL it receives, a worker does five things:

1. Fetch the page, with the context.
2. Count it as a page.
3. Parse products and save them.
4. Extract links and resolve them.
5. Push each link through the frontier. For every new link, call \`Add\` and send it.

Step 5 is the only step that adds work. It runs inside a worker. So the counter must be safe for use by many goroutines at the same time. \`sync.WaitGroup\` is safe for that use.

> **Gotcha:** If you call \`Add\` after you send, or \`Done\` before you push the links, the counter can reach zero while a worker is still about to send. Closing the channel then causes a panic when the worker sends on the closed channel.

## How to update a shared counter safely

\`pages++\` from three goroutines is a data race. A data race means two goroutines change the same value at the same time with no lock. Use one mutex around the increment. A mutex is cheaper than an atomic operation until you measure a different result. An atomic operation updates a value in one step without a lock. The store has its own lock for the same reason.

## What the report shows

A crawler report has three numbers and a list. The numbers are pages fetched, products found, and workers used. The list is the products sorted by ID. Pages fetched means successful fetches. It does not mean links found. It does not mean unique URLs in the frontier. Some links can fail to fetch.

## Where the code lives in the project

In the repository, the code is split into packages:

\`\`\`
cmd/crawler/main.go      wiring and flags
internal/model           Product
internal/fetch           Fetcher, HTTPFetcher, RetryFetcher
internal/frontier        normalize, seen set, queue
internal/parse           parseProducts, extractLinks
internal/store           Store, MemoryStore
\`\`\`

\`main\` builds the parts and calls \`crawl\`. The code below uses one file. It puts all packages in one file so the code runs here. The design is the same.

The exercise runs the whole crawl on a fake shop with six pages and three products.`,
    exercise: `Connect the parts and crawl a fake shop from start to finish.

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
      "Call `work.Add(1)` before `jobs <- link`. Call `work.Done()` after you push all the links from that page.",
      "Start the closer goroutine after the first `Add` and send. Use: `go func() { work.Wait(); close(jobs) }()`.",
      "Use a second `WaitGroup` for the workers. Call `Wait` on it in `main` before you print the report. Or use a done channel for the same job.",
    ],
    keyTakeaway:
      "Call `Add` before you send a URL. Call `Done` after the page is handled. Close the jobs channel only when the counter is zero. Wait for all workers before you print the report.",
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
