import type { Lesson } from "@/types/curriculum";

export const MODULE_23_LESSONS: Lesson[] = [
  {
    id: "23-01",
    moduleId: "23-caching-and-messaging",
    title: "Caching Fundamentals",
    slug: "caching-fundamentals",
    explanationMarkdown: `# Caching Fundamentals

Every database query costs time and CPU. When thousands of users request the same product page or session record, hitting the database every time wastes capacity and slows down your p99 latency. A cache stores the result in fast memory so the next request skips the slow work.

Here is the basic loop behind every cache lookup:

| Outcome | What happens | Cost |
| :--- | :--- | :--- |
| Cache hit | Key exists in memory, return value | Microseconds |
| Cache miss | Key is missing, query database and store result | Milliseconds |

\`\`\`go
cache := map[string]string{"k1": "v1"}

if val, ok := cache["k1"]; ok {
    fmt.Println("hit:", val)
} else {
    fmt.Println("miss")
}
\`\`\`

## Why hit rate decides if a cache helps

A cache only pays off when the same keys are read over and over. You measure that with the **hit ratio**: \`hits / (hits + misses)\`. If your hit rate is 90%, nine out of ten requests never touch the database.

If your hit rate is 15%, the cache is mostly missing. You are paying for extra memory and extra code while still sending 85% of traffic to the database.

> **Why it matters:** always track hits and misses in metrics. A cache with a low hit rate hides bugs like unstable cache keys or keys that expire before anyone reads them again.

## What to cache and what to skip

Good candidates are hot, read-heavy, and expensive to compute: user sessions, feature flags, rendered templates, or slow aggregation queries.

Bad candidates are data that changes on every request, unique per-request search queries, or small values that are already cheap to compute in Go.

## Beware the cold cache

When a service restarts, its cache is empty. Every request is a miss until the cache warms up. If your database depends on a 95% hit rate to stay upright, a sudden restart can overload it.

**Rule:** measure your hit rate before and after adding a cache, and only cache data that is read many times between writes.`,
    exercise: `Your API gateway caches popular config keys in memory and logs cache efficiency at startup.

1. Start with \`cache := map[string]string{"k1": "v1"}\` and \`hits, total := 0, 3\`.
2. Look up each key in \`[]string{"k1", "k1", "k2"}\` and increment \`hits\` when a key exists.
3. Compute the integer percentage as \`hits * 100 / total\` and print \`hit_rate=66%\`.

\`\`\`
Expected output:
hit_rate=66%
\`\`\``,
    hints: [
      "A cache hit in a Go map uses the two-value lookup `_, ok := cache[k]`.",
      "Multiply `hits * 100` before dividing by `total` so integer division does not truncate to zero.",
      "Use `fmt.Printf(\"hit_rate=%d%%\\n\", hits*100/total)` to print the percentage sign literally.",
    ],
    keyTakeaway:
      "A cache only helps when keys are read repeatedly. Always measure hit rate so you know the cache is actually taking load off your backing store.",
    starterCode: `package main

import "fmt"

func main() {
	cache := map[string]string{"k1": "v1"}
	hits, total := 0, 3
	for _, k := range []string{"k1", "k1", "k2"} {
		if _, ok := cache[k]; ok {
			hits++
		}
	}
	fmt.Printf("hit_rate=%d%%\\n", hits*100/total)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	cache := map[string]string{"k1": "v1"}
	hits, total := 0, 3
	for _, k := range []string{"k1", "k1", "k2"} {
		if _, ok := cache[k]; ok {
			hits++
		}
	}
	fmt.Printf("hit_rate=%d%%\\n", hits*100/total)
}
`,
    tests: [{ id: "t1", description: "Prints hit_rate=66%", type: "stdout_exact", expected: "hit_rate=66%" }],
  },
  {
    id: "23-02",
    moduleId: "23-caching-and-messaging",
    title: "Redis",
    slug: "redis",
    explanationMarkdown: `# Redis

A map inside your Go binary only lives in that one process. As soon as you run three replicas behind a load balancer, each replica has its own separate cache and users see inconsistent state. Redis solves this by giving all replicas one shared, in-memory store over the network.

In Go, services talk to Redis using \`github.com/redis/go-redis/v9\`, which wraps commands like \`SET\`, \`GET\`, and \`DEL\`:

| Command | Purpose | Typical use |
| :--- | :--- | :--- |
| \`SET key val\` | Store a value (optionally with TTL) | User session or API response |
| \`GET key\` | Read a value by key | Check cache before hitting DB |
| \`DEL key\` | Remove a key immediately | Invalidate after an update |
| \`INCR key\` | Atomic counter increment | Rate limiting |

\`\`\`go
// With go-redis/v9 in production:
err := rdb.Set(ctx, "session:1", "ada", 15*time.Minute).Err()
val, err := rdb.Get(ctx, "session:1").Result()
\`\`\`

## Why Redis is fast and where it costs you

Redis keeps its entire dataset in RAM and serves requests from a single-threaded event loop, so commands finish in sub-millisecond time. It also supports hashes, lists, sorted sets, and atomic Lua scripts.

The tradeoff is the network hop. Calling Redis across a local network takes roughly 0.2ms to 1ms, plus JSON or string serialization. That is much faster than a complex SQL join, but much slower than reading a local Go variable.

> **Gotcha:** never treat Redis as a durable database unless you configure persistence and backups. If a Redis node restarts without persistence, your keys vanish.

## Name your keys with prefixes

A shared Redis instance often holds sessions, rate limits, and query results at the same time. Prefix every key with its domain and ID, such as \`session:1\` or \`user:42:profile\`. That prevents key collisions and makes debugging with Redis CLI tools straightforward.

**Rule:** use Redis when multiple service replicas must share cached state, counters, or short-lived locks.`,
    exercise: `Your auth service needs a small Redis-like client wrapper so handlers can store and read user sessions by key.

1. Define \`MockRedis\` with a \`data map[string]string\` field and \`Set(k, v string)\` and \`Get(k string) (string, bool)\` methods.
2. In \`main\`, create a \`MockRedis\` instance and call \`rdb.Set("session:1", "ada")\`.
3. Read \`"session:1"\` back with \`rdb.Get("session:1")\` and print the value.

\`\`\`
Expected output:
ada
\`\`\``,
    hints: [
      "Wrap a `map[string]string` inside a struct so the client interface matches `Set` and `Get`.",
      "Use pointer receivers `(r *MockRedis)` on both methods.",
      "Call `v, _ := rdb.Get(\"session:1\")` and pass `v` to `fmt.Println(v)`.",
    ],
    keyTakeaway:
      "Use Redis when multiple Go service replicas need a shared, low-latency cache or atomic counters, and prefix keys by domain to avoid collisions.",
    starterCode: `package main

import "fmt"

type MockRedis struct{ data map[string]string }

func (r *MockRedis) Set(k, v string)          { r.data[k] = v }
func (r *MockRedis) Get(k string) (string, bool) { v, ok := r.data[k]; return v, ok }

func main() {
	rdb := &MockRedis{data: map[string]string{}}
	rdb.Set("session:1", "ada")
	v, _ := rdb.Get("session:1")
	fmt.Println(v)
}
`,
    solutionCode: `package main

import "fmt"

type MockRedis struct{ data map[string]string }

func (r *MockRedis) Set(k, v string)          { r.data[k] = v }
func (r *MockRedis) Get(k string) (string, bool) { v, ok := r.data[k]; return v, ok }

func main() {
	rdb := &MockRedis{data: map[string]string{}}
	rdb.Set("session:1", "ada")
	v, _ := rdb.Get("session:1")
	fmt.Println(v)
}
`,
    tests: [{ id: "t1", description: "Prints ada", type: "stdout_exact", expected: "ada" }],
  },
  {
    id: "23-03",
    moduleId: "23-caching-and-messaging",
    title: "In-Memory Caching",
    slug: "in-memory-caching",
    explanationMarkdown: `# In-Memory Caching

Even a 0.5ms Redis call is too slow when a hot endpoint checks a value thousands of times per second. A process-local cache keeps the data right inside your Go service's heap, cutting read time to around 100 nanoseconds with zero network or serialization overhead.

The catch is concurrency. Go HTTP handlers run on separate goroutines, and a plain Go \`map\` crashes if one goroutine writes while another reads:

\`\`\`go
type MemCache struct {
    mu sync.RWMutex
    m  map[string]int
}

func (c *MemCache) Set(k string, v int) {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.m[k] = v
}
\`\`\`

## Why RWMutex beats a plain Mutex

A \`sync.Mutex\` lets only one goroutine touch the map at a time, even when everyone is just reading. \`sync.RWMutex\` fixes that:

| Method | Who can enter | Used for |
| :--- | :--- | :--- |
| \`mu.RLock()\` | Many readers at once | \`Get\` lookups |
| \`mu.Lock()\` | One writer, zero readers | \`Set\` or \`Delete\` updates |

Because caches are read far more often than they are written, \`RLock\` lets your read path scale across CPU cores without blocking readers on each other.

> **Gotcha:** forgetting to initialize the map (\`m: map[string]int{}\`) causes a nil-map panic on the first \`Set\`. Always initialize the map in your constructor.

## Know when local memory hurts

Process-local caches are not shared across replicas. If Replica A updates a value, Replica B still holds the old one until it refreshes. For large or high-churn caches, libraries like \`ristretto\` or \`bigcache\` also add bounded memory and eviction, which a plain map lacks.

**Rule:** use an in-memory cache with \`sync.RWMutex\` for small, read-heavy reference data where short per-replica staleness is acceptable.`,
    exercise: `Your rate limiter stores per-tier request limits in process memory so every incoming request can read them without a network call.

1. Build a \`MemCache\` struct with \`mu sync.RWMutex\` and \`m map[string]int\`.
2. Protect \`Set\` with \`c.mu.Lock()\` and \`Get\` with \`c.mu.RLock()\`.
3. Store \`"rate"\` with value \`100\`, then read and print \`c.Get("rate")\`.

\`\`\`
Expected output:
100
\`\`\``,
    hints: [
      "Use `sync.RWMutex` so multiple goroutines can call `Get` concurrently.",
      "Acquire `c.mu.Lock()` in `Set` and `c.mu.RLock()` in `Get`, releasing each with `defer`.",
      "Initialize the map with `c := &MemCache{m: map[string]int{}}` before calling `c.Set(\"rate\", 100)`.",
    ],
    keyTakeaway:
      "Process-local caches eliminate network hops, but you must guard Go maps with `sync.RWMutex` and accept that each replica holds its own copy.",
    starterCode: `package main

import (
	"fmt"
	"sync"
)

type MemCache struct {
	mu sync.RWMutex
	m  map[string]int
}

func (c *MemCache) Set(k string, v int) { c.mu.Lock(); defer c.mu.Unlock(); c.m[k] = v }
func (c *MemCache) Get(k string) int    { c.mu.RLock(); defer c.mu.RUnlock(); return c.m[k] }

func main() {
	c := &MemCache{m: map[string]int{}}
	c.Set("rate", 100)
	fmt.Println(c.Get("rate"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
)

type MemCache struct {
	mu sync.RWMutex
	m  map[string]int
}

func (c *MemCache) Set(k string, v int) { c.mu.Lock(); defer c.mu.Unlock(); c.m[k] = v }
func (c *MemCache) Get(k string) int    { c.mu.RLock(); defer c.mu.RUnlock(); return c.m[k] }

func main() {
	c := &MemCache{m: map[string]int{}}
	c.Set("rate", 100)
	fmt.Println(c.Get("rate"))
}
`,
    tests: [{ id: "t1", description: "Prints 100", type: "stdout_exact", expected: "100" }],
  },
  {
    id: "23-04",
    moduleId: "23-caching-and-messaging",
    title: "Cache Invalidation",
    slug: "cache-invalidation",
    explanationMarkdown: `# Cache Invalidation

When a user updates their email or changes a billing plan in your database, the old value in your cache becomes a lie. If you leave it there, the user sees stale data until the key expires.

The simplest fix is to delete the cache key right after the database write succeeds:

\`\`\`go
// After updating the database:
delete(cache, "user:1")
\`\`\`

## Why deleting beats updating in place

It is tempting to write the new value directly into the cache instead of deleting it. That creates a subtle race condition when two updates happen at the same time:

| Step | Request A (writes "alice") | Request B (writes "bob") |
| :--- | :--- | :--- |
| 1 | Writes "alice" to DB | Writes "bob" to DB |
| 2 | Pauses briefly | Writes "bob" to cache |
| 3 | Writes "alice" to cache | Done |

Now the database holds \`"bob"\`, but the cache holds \`"alice"\` until the next write or expiration. If both requests simply call \`delete(cache, key)\` after their DB write, the next reader reloads \`"bob"\` cleanly from the database.

> **Why it matters:** concurrent cache updates can leave your cache permanently out of sync with your database. Deletion turns a race into a harmless cache miss.

## Always check the comma-ok flag

In Go, reading a missing key from a map returns the zero value (like \`""\` for strings), not an error. Always use \`val, ok := cache[key]\` so you can tell a missing key apart from a stored empty string.

**Rule:** when underlying data changes, delete the cache key rather than trying to update it in place.`,
    exercise: `A user profile was just updated in the database, so your service must evict the stale cached entry and confirm it is gone.

1. Start with \`cache := map[string]string{"user:1": "old"}\`.
2. Call \`delete(cache, "user:1")\` to invalidate the entry.
3. Check \`_, ok := cache["user:1"]\` and print \`present=false\`.

\`\`\`
Expected output:
present=false
\`\`\``,
    hints: [
      "Use Go's built-in `delete` function to remove a key from a map.",
      "Use the two-value map lookup `_, ok := cache[\"user:1\"]` to check if the key still exists.",
      "Print the result with `fmt.Printf(\"present=%v\\n\", ok)`.",
    ],
    keyTakeaway:
      "Delete cache keys on write instead of updating them concurrently. The next read will reload fresh data cleanly.",
    starterCode: `package main

import "fmt"

func main() {
	cache := map[string]string{"user:1": "old"}
	delete(cache, "user:1")
	_, ok := cache["user:1"]
	fmt.Printf("present=%v\\n", ok)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	cache := map[string]string{"user:1": "old"}
	delete(cache, "user:1")
	_, ok := cache["user:1"]
	fmt.Printf("present=%v\\n", ok)
}
`,
    tests: [{ id: "t1", description: "Prints present=false", type: "stdout_exact", expected: "present=false" }],
  },
  {
    id: "23-05",
    moduleId: "23-caching-and-messaging",
    title: "Cache Expiration",
    slug: "cache-expiration",
    explanationMarkdown: `# Cache Expiration

Invalidation on write handles changes you know about, but some writes happen outside your service, or a delete call fails over the network. Without an expiration time, stale data can sit in your cache forever and memory can grow until the process runs out of RAM.

Every cached entry should carry a **TTL (Time-To-Live)** by storing an \`ExpiresAt\` timestamp alongside the value:

\`\`\`go
type Entry struct {
    Val       string
    ExpiresAt time.Time
}

func isExpired(e Entry) bool {
    return time.Now().After(e.ExpiresAt)
}
\`\`\`

## How TTL bounds both staleness and memory

A TTL guarantees a ceiling on how stale any read can be. If your TTL is 5 minutes, even a missed invalidation heals itself within 5 minutes.

In Redis, you pass the TTL directly to \`Set\`, and Redis sweeps expired keys automatically. In a custom Go map cache, you check \`time.Now().After(e.ExpiresAt)\` on read and periodically delete expired entries so dead keys do not leak memory.

> **Gotcha:** if a thousand keys are populated at startup with the exact same 10-minute TTL, they all expire at the exact same second. That triggers a **cache stampede** where all traffic hits the database at once.

## Add jitter to spread out expirations

Instead of using a flat \`10 * time.Minute\` TTL, add a small random offset such as plus or minus 10%. Keys expire smoothly over two minutes instead of all at once, keeping database load steady.

**Rule:** attach a TTL with small random jitter to every cache entry so stale data heals and expirations never spike together.`,
    exercise: `Your local cache stores an \`ExpiresAt\` timestamp on each entry and must treat past timestamps as expired.

1. Define an \`Entry\` struct with \`Val string\` and \`ExpiresAt time.Time\`.
2. Create an entry with \`ExpiresAt: time.Now().Add(-time.Second)\`.
3. Check \`time.Now().After(e.ExpiresAt)\` and print \`expired=true\`.

\`\`\`
Expected output:
expired=true
\`\`\``,
    hints: [
      "Store the expiration deadline as a `time.Time` field rather than a duration.",
      "Compare the current time against the deadline with `time.Now().After(e.ExpiresAt)`.",
      "Use `time.Now().Add(-time.Second)` to create a timestamp one second in the past.",
    ],
    keyTakeaway:
      "Always attach a TTL to cached entries to bound staleness, and add small random jitter so keys do not expire in a simultaneous stampede.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Entry struct {
	Val       string
	ExpiresAt time.Time
}

func main() {
	e := Entry{Val: "x", ExpiresAt: time.Now().Add(-time.Second)}
	fmt.Printf("expired=%v\\n", time.Now().After(e.ExpiresAt))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

type Entry struct {
	Val       string
	ExpiresAt time.Time
}

func main() {
	e := Entry{Val: "x", ExpiresAt: time.Now().Add(-time.Second)}
	fmt.Printf("expired=%v\\n", time.Now().After(e.ExpiresAt))
}
`,
    tests: [{ id: "t1", description: "Prints expired=true", type: "stdout_exact", expected: "expired=true" }],
  },
  {
    id: "23-06",
    moduleId: "23-caching-and-messaging",
    title: "Cache-aside pattern",
    slug: "cache-aside-pattern",
    explanationMarkdown: `# Cache-aside pattern\n\nIn **cache-aside (lazy loading)**:
1. Check cache; on hit, return immediately.
2. On miss, query DB, store in cache, and return.
(Use \`golang.org/x/sync/singleflight\` to coalesce concurrent misses for the same key!)`,
    exercise: `Implement \`getUser(id)\` with cache-aside: first call hits DB and populates cache; second call hits cache.`,
    hints: ["Check `if v, ok := cache[id]; ok` first.", "Increment `dbHits` only on miss."],
    keyTakeaway: "Cache-aside + `singleflight` prevents thundering herds when a hot cache key expires.",
    starterCode: `package main

import "fmt"

func main() {
	cache := map[string]string{}
	dbHits := 0
	getUser := func(id string) string {
		if v, ok := cache[id]; ok {
			return v
		}
		dbHits++
		v := "user-" + id
		cache[id] = v
		return v
	}
	_ = getUser("1")
	_ = getUser("1")
	fmt.Println("dbHits:", dbHits)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	cache := map[string]string{}
	dbHits := 0
	getUser := func(id string) string {
		if v, ok := cache[id]; ok {
			return v
		}
		dbHits++
		v := "user-" + id
		cache[id] = v
		return v
	}
	_ = getUser("1")
	_ = getUser("1")
	fmt.Println("dbHits:", dbHits)
}
`,
    tests: [{ id: "t1", description: "Prints dbHits: 1", type: "stdout_exact", expected: "dbHits: 1" }],
  },
  {
    id: "23-07",
    moduleId: "23-caching-and-messaging",
    title: "Write-through caching",
    slug: "write-through-caching",
    explanationMarkdown: `# Write-through caching\n\nIn **write-through**, every write updates **both** the cache and the backing store synchronously—ensuring reads are always warm and consistent.`,
    exercise: `Write \`save(k, v)\` that writes to both \`db\` and \`cache\` maps and verify both contain \`"v1"\`.`,
    hints: ["Set `db[k] = v` and `cache[k] = v` inside `save`."],
    keyTakeaway: "Write-through keeps cache and DB consistent at the cost of slightly higher write latency.",
    starterCode: `package main

import "fmt"

func main() {
	db, cache := map[string]string{}, map[string]string{}
	save := func(k, v string) {
		db[k] = v
		cache[k] = v
	}
	save("k1", "v1")
	fmt.Println(db["k1"], cache["k1"])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	db, cache := map[string]string{}, map[string]string{}
	save := func(k, v string) {
		db[k] = v
		cache[k] = v
	}
	save("k1", "v1")
	fmt.Println(db["k1"], cache["k1"])
}
`,
    tests: [{ id: "t1", description: "Prints v1 v1", type: "stdout_exact", expected: "v1 v1" }],
  },
  {
    id: "23-08",
    moduleId: "23-caching-and-messaging",
    title: "Pub/Sub",
    slug: "pub-sub",
    explanationMarkdown: `# Pub/Sub\n\nIn **Publish/Subscribe**, publishers broadcast messages to a topic and **all** active subscribers receive a copy.`,
    exercise: `Fan out \`"deploy:v2"\` to 2 subscriber channels and print both receipts.`,
    hints: ["Loop over `subs` slice of channels and send `msg` to each."],
    keyTakeaway: "Pub/Sub broadcasts 1-to-N; use consumer groups or queues when only 1 worker should process each message.",
    starterCode: `package main

import "fmt"

func main() {
	s1, s2 := make(chan string, 1), make(chan string, 1)
	for _, ch := range []chan string{s1, s2} {
		ch <- "deploy:v2"
	}
	fmt.Println(<-s1, <-s2)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	s1, s2 := make(chan string, 1), make(chan string, 1)
	for _, ch := range []chan string{s1, s2} {
		ch <- "deploy:v2"
	}
	fmt.Println(<-s1, <-s2)
}
`,
    tests: [{ id: "t1", description: "Prints deploy:v2 deploy:v2", type: "stdout_exact", expected: "deploy:v2 deploy:v2" }],
  },
  {
    id: "23-09",
    moduleId: "23-caching-and-messaging",
    title: "Message queues",
    slug: "caching-message-queues",
    explanationMarkdown: `# Message queues\n\nA competing-consumer **message queue** delivers each message to **exactly one** available worker, enabling horizontal scaling.`,
    exercise: `Have 2 worker goroutines pull 2 tasks from one shared channel and print \`done=2\`.`,
    hints: ["Close `tasks` after sending 2 items.", "Use `sync.WaitGroup`."],
    keyTakeaway: "Competing consumers on a shared queue scale background processing linearly with worker count.",
    starterCode: `package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	tasks := make(chan int, 2)
	tasks <- 1
	tasks <- 2
	close(tasks)

	var done atomic.Int32
	var wg sync.WaitGroup
	for w := 0; w < 2; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for range tasks {
				done.Add(1)
			}
		}()
	}
	wg.Wait()
	fmt.Printf("done=%d\\n", done.Load())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	tasks := make(chan int, 2)
	tasks <- 1
	tasks <- 2
	close(tasks)

	var done atomic.Int32
	var wg sync.WaitGroup
	for w := 0; w < 2; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for range tasks {
				done.Add(1)
			}
		}()
	}
	wg.Wait()
	fmt.Printf("done=%d\\n", done.Load())
}
`,
    tests: [{ id: "t1", description: "Prints done=2", type: "stdout_exact", expected: "done=2" }],
  },
  {
    id: "23-10",
    moduleId: "23-caching-and-messaging",
    title: "RabbitMQ",
    slug: "caching-rabbitmq",
    explanationMarkdown: `# RabbitMQ\n\nRabbitMQ supports dead-letter exchanges (DLX): if a consumer \`Nack(requeue=false)\`s a poison message, it routes to a DLQ for inspection instead of blocking the queue.`,
    exercise: `Route a failed message to a \`dlq\` slice after max retries and print \`dlq=1\`.`,
    hints: ["Append failed message to `dlq`.", "Print `len(dlq)`."],
    keyTakeaway: "Always configure a Dead-Letter Queue (DLQ) so poison-pill messages never loop infinitely.",
    starterCode: `package main

import "fmt"

func main() {
	var dlq []string
	retries := 3
	if retries >= 3 {
		dlq = append(dlq, "bad-msg")
	}
	fmt.Printf("dlq=%d\\n", len(dlq))
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	var dlq []string
	retries := 3
	if retries >= 3 {
		dlq = append(dlq, "bad-msg")
	}
	fmt.Printf("dlq=%d\\n", len(dlq))
}
`,
    tests: [{ id: "t1", description: "Prints dlq=1", type: "stdout_exact", expected: "dlq=1" }],
  },
  {
    id: "23-11",
    moduleId: "23-caching-and-messaging",
    title: "Kafka",
    slug: "caching-kafka",
    explanationMarkdown: `# Kafka\n\nKafka consumers track **offsets** per partition—allowing replay of historical events from any offset.`,
    exercise: `Advance a simulated partition offset from \`0\` to \`2\` as 2 records are committed.`,
    hints: ["Increment `offset` for each committed record.", "Print `offset=2`."],
    keyTakeaway: "Kafka's offset log lets new consumer groups replay historical events from offset 0.",
    starterCode: `package main

import "fmt"

func main() {
	records := []string{"e1", "e2"}
	offset := 0
	for range records {
		offset++
	}
	fmt.Printf("offset=%d\\n", offset)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	records := []string{"e1", "e2"}
	offset := 0
	for range records {
		offset++
	}
	fmt.Printf("offset=%d\\n", offset)
}
`,
    tests: [{ id: "t1", description: "Prints offset=2", type: "stdout_exact", expected: "offset=2" }],
  },
  {
    id: "23-12",
    moduleId: "23-caching-and-messaging",
    title: "NATS",
    slug: "caching-nats",
    explanationMarkdown: `# NATS\n\nNATS **Request-Reply** creates an ephemeral inbox subject so a publisher can wait synchronously for a single responder's reply.`,
    exercise: `Simulate NATS Request-Reply using a request struct carrying a \`ReplyTo chan string\` channel.`,
    hints: ["Send `\"pong\"` onto `req.ReplyTo`.", "Print `<-req.ReplyTo`."],
    keyTakeaway: "NATS Request-Reply gives synchronous RPC semantics over a lightweight pub/sub bus.",
    starterCode: `package main

import "fmt"

type Msg struct {
	Payload string
	ReplyTo chan string
}

func main() {
	bus := make(chan Msg, 1)
	go func() {
		m := <-bus
		m.ReplyTo <- "reply:" + m.Payload
	}()
	reply := make(chan string, 1)
	bus <- Msg{Payload: "ping", ReplyTo: reply}
	fmt.Println(<-reply)
}
`,
    solutionCode: `package main

import "fmt"

type Msg struct {
	Payload string
	ReplyTo chan string
}

func main() {
	bus := make(chan Msg, 1)
	go func() {
		m := <-bus
		m.ReplyTo <- "reply:" + m.Payload
	}()
	reply := make(chan string, 1)
	bus <- Msg{Payload: "ping", ReplyTo: reply}
	fmt.Println(<-reply)
}
`,
    tests: [{ id: "t1", description: "Prints reply:ping", type: "stdout_exact", expected: "reply:ping" }],
  },
  {
    id: "23-13",
    moduleId: "23-caching-and-messaging",
    title: "Asynchronous processing",
    slug: "asynchronous-processing",
    explanationMarkdown: `# Asynchronous processing\n\nOffload slow tasks (PDF generation, emails, webhooks) to background workers so HTTP endpoints respond in <20ms with \`202 Accepted\`.`,
    exercise: `Enqueue a job onto a buffered channel and return \`202 Accepted\` immediately.`,
    hints: ["Return `http.StatusAccepted` (202) after pushing to `jobs`."],
    keyTakeaway: "Return `202 Accepted` and process heavy work asynchronously in bounded worker pools.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	jobs := make(chan string, 10)
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		jobs <- "export-pdf"
		w.WriteHeader(http.StatusAccepted)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("POST", "/export", nil))
	fmt.Println(rec.Code, <-jobs)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	jobs := make(chan string, 10)
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		jobs <- "export-pdf"
		w.WriteHeader(http.StatusAccepted)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("POST", "/export", nil))
	fmt.Println(rec.Code, <-jobs)
}
`,
    tests: [{ id: "t1", description: "Prints 202 export-pdf", type: "stdout_exact", expected: "202 export-pdf" }],
  },
  {
    id: "23-14",
    moduleId: "23-caching-and-messaging",
    title: "Event-driven systems",
    slug: "event-driven-systems",
    explanationMarkdown: `# Event-driven systems\n\nEvent-driven systems serialize typed event envelopes (\`{ID, Type, Timestamp, Payload}\`) as JSON or Protobuf for reliable cross-service consumption.`,
    exercise: `Marshal an \`EventEnvelope\` with \`Type: "invoice.paid"\` and print it.`,
    hints: ["Marshal `EventEnvelope` with `json.Marshal`."],
    keyTakeaway: "Version your event envelopes (`v1`) and keep consumers idempotent in case of at-least-once delivery.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type EventEnvelope struct {
	ID   string \`json:"id"\`
	Type string \`json:"type"\`
}

func main() {
	b, _ := json.Marshal(EventEnvelope{ID: "1", Type: "invoice.paid"})
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type EventEnvelope struct {
	ID   string \`json:"id"\`
	Type string \`json:"type"\`
}

func main() {
	b, _ := json.Marshal(EventEnvelope{ID: "1", Type: "invoice.paid"})
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints EventEnvelope JSON", type: "stdout_exact", expected: '{"id":"1","type":"invoice.paid"}' }],
  },
];
