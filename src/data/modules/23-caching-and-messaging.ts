import type { Lesson } from "@/types/curriculum";

export const MODULE_23_LESSONS: Lesson[] = [
  {
    id: "23-01",
    moduleId: "23-caching-and-messaging",
    title: "Caching Fundamentals",
    slug: "caching-fundamentals",
    explanationMarkdown: `# Caching Fundamentals

A cache is a store in fast memory. It holds a copy of data from a slower store, such as a database. The next request can read the copy. It does not need to ask the database again.

Every database query costs time and CPU. When thousands of users request the same product page or session record, a database query for each request wastes capacity. It also slows your p99 latency. p99 latency is the response time that is slower than 99 percent of responses.

A cache lookup has two outcomes:

| Outcome | What happens | Cost |
| :--- | :--- | :--- |
| Cache hit | The key is in memory. Return the value. | Microseconds |
| Cache miss | The key is not in memory. Query the database and store the result. | Milliseconds |

\`\`\`go
cache := map[string]string{"k1": "v1"}

if val, ok := cache["k1"]; ok {
    fmt.Println("hit:", val)
} else {
    fmt.Println("miss")
}
\`\`\`

## What hit rate is

Hit rate tells you how often the cache helps. A cache helps only when the same keys are read many times.

Hit rate is the **hit ratio**: \`hits / (hits + misses)\`. If your hit rate is 90%, nine out of ten requests do not touch the database.

If your hit rate is 15%, most lookups miss. You pay for extra memory and extra code. You still send 85% of traffic to the database.

> **Why it matters:** Always track hits and misses in metrics. A low hit rate can hide bugs. For example, cache keys may change too often, or keys may expire before anyone reads them again.

## What to cache and what to skip

Cache data that is read often and is expensive to compute. Examples are user sessions, feature flags, rendered templates, and slow aggregation queries. An aggregation query combines many rows into one result.

Do not cache these types of data. Do not cache data that changes on every request. Do not cache a unique search query for each request. Do not cache small values that Go can compute cheaply.

## What a cold cache is

A cold cache is an empty cache. A service starts with an empty cache. After a restart, the cache is empty again.

Every request misses until the cache fills. If your database needs a 95% hit rate to handle the load, a sudden restart can overload the database.

**Rule:** Measure your hit rate before and after you add a cache. Cache only data that is read many times between writes.`,
    exercise: `Write code that checks three keys in a cache and prints the hit rate.

1. Start with \`cache := map[string]string{"k1": "v1"}\` and \`hits, total := 0, 3\`.
2. Look up each key in \`[]string{"k1", "k1", "k2"}\`. Increase \`hits\` by 1 when the key exists.
3. Compute the integer percentage as \`hits * 100 / total\`. Print \`hit_rate=66%\`.

\`\`\`
Expected output:
hit_rate=66%
\`\`\``,
    hints: [
      "Use the two-value lookup `_, ok := cache[k]` to check for a hit.",
      "Multiply `hits * 100` before you divide by `total`. Integer division gives 0 if you divide first.",
      "Print the result with `fmt.Printf(\"hit_rate=%d%%\\n\", hits*100/total)`.",
    ],
    keyTakeaway:
      "A cache helps only when the same keys are read many times, so measure the hit rate.",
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

Redis is a shared store that keeps data in memory. RAM is computer memory. A service sends commands to Redis over the network.

A map inside your Go binary lives only in that one process. If you run three replicas behind a load balancer, each replica has its own map. Users can see different data from different replicas. Redis gives all replicas one shared store.

In Go, use \`github.com/redis/go-redis/v9\` to talk to Redis. This library wraps commands such as \`SET\`, \`GET\`, and \`DEL\`:

| Command | Purpose | Typical use |
| :--- | :--- | :--- |
| \`SET key val\` | Store a value. You can also set a TTL. | User session or API response |
| \`GET key\` | Read a value by key | Check the cache before you query the database |
| \`DEL key\` | Remove a key now | Remove a key after an update |
| \`INCR key\` | Increase a counter by 1 in one step | Rate limiting |

\`\`\`go
// With go-redis/v9 in production:
err := rdb.Set(ctx, "session:1", "ada", 15*time.Minute).Err()
val, err := rdb.Get(ctx, "session:1").Result()
\`\`\`

## How Redis works

Redis keeps all data in RAM. It handles requests one at a time in a single-threaded event loop. It finishes most commands in less than one millisecond.

Redis also supports hashes, lists, sorted sets, and Lua scripts. A Lua script runs several commands in one step.

The cost is a network call. A call over a local network takes about 0.2ms to 1ms. You also pay for JSON or string serialization. Serialization means you convert data to a string form to send it.

That is faster than a complex SQL join. A SQL join combines rows from tables. It is much slower than reading a local Go variable.

> **Gotcha:** Do not use Redis as your only database unless you set up persistence and backups. Persistence means Redis saves data to disk. If a Redis node restarts without persistence, you lose the keys.

## How to name keys

One Redis instance can hold sessions, rate limits, and query results. Start each key with its domain and ID. For example, use \`session:1\` or \`user:42:profile\`.

This stops two uses from using the same key by mistake. It also makes debugging with Redis CLI tools easier. CLI means command-line interface.

**Rule:** Use Redis when several service replicas must share cached data, counters, or short-lived locks.`,
    exercise: `Write a small Redis-like client. Use it to store a session and read it back.

1. Define \`MockRedis\` with a \`data map[string]string\` field. Add a \`Set(k, v string)\` method and a \`Get(k string) (string, bool)\` method.
2. In \`main\`, create a \`MockRedis\` instance. Call \`rdb.Set("session:1", "ada")\`.
3. Read \`"session:1"\` back with \`rdb.Get("session:1")\`. Print the value.

\`\`\`
Expected output:
ada
\`\`\``,
    hints: [
      "Put a `map[string]string` inside a struct. That gives the client a `Set` method and a `Get` method.",
      "Use pointer receivers `(r *MockRedis)` on both methods.",
      "Use `v, _ := rdb.Get(\"session:1\")`. Then print `v` with `fmt.Println(v)`.",
    ],
    keyTakeaway:
      "Use Redis when several replicas must share a fast cache or atomic counters, and start each key with its domain.",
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

An in-memory cache keeps data inside your own Go process. It does not make a network call.

A Redis call can take 0.5ms. That is too slow for a busy endpoint that checks a value thousands of times per second. A process-local cache reads in about 100 nanoseconds. Nanosecond reading saves time. There is no network call and no serialization. The heap is the memory your Go program uses.

## How to make an in-memory cache safe

Go HTTP handlers run in separate goroutines. A goroutine is a task that Go runs at the same time as other tasks.

A plain Go \`map\` is not safe for concurrent use. It crashes if one goroutine writes while another reads.

Use a mutex to protect the map. A mutex is a lock. Only one goroutine can hold it at a time.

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

## What sync.RWMutex does

A \`sync.Mutex\` lets only one goroutine touch the map at a time. This is true even if every goroutine only reads. \`sync.RWMutex\` lets many readers in at the same time:

| Method | Who can enter | Used for |
| :--- | :--- | :--- |
| \`mu.RLock()\` | Many readers at the same time | \`Get\` lookups |
| \`mu.Lock()\` | One writer and zero readers | \`Set\` or \`Delete\` updates |

Caches are read far more often than they are written. \`RLock\` lets readers run at the same time on different CPU cores. Readers do not block each other.

> **Gotcha:** Always create the map first, as in \`m: map[string]int{}\`. If you do not, the first \`Set\` causes a nil-map panic. A panic is a crash. Create the map when you create the cache.

## When a process-local cache is a problem

Each replica has its own process-local cache. The replicas do not share it. If Replica A updates a value, Replica B still has the old value until it refreshes.

For large caches, or caches that change often, use a library such as \`ristretto\` or \`bigcache\`. These libraries limit memory use. They also remove old entries. A plain map does not do either of these things.

**Rule:** Use an in-memory cache with \`sync.RWMutex\` for small reference data that is read often. Use it only if a short delay is acceptable. Each replica may hold an old copy for a short time.`,
    exercise: `Write a thread-safe in-memory cache. Store a rate limit and read it back.

1. Build a \`MemCache\` struct with \`mu sync.RWMutex\` and \`m map[string]int\`.
2. Use \`c.mu.Lock()\` in \`Set\`. Use \`c.mu.RLock()\` in \`Get\`.
3. Store \`"rate"\` with value \`100\`. Read it with \`c.Get("rate")\` and print the result.

\`\`\`
Expected output:
100
\`\`\``,
    hints: [
      "Use `sync.RWMutex` in the struct. Many goroutines can then call `Get` at the same time.",
      "Use `c.mu.Lock()` in `Set`. Use `c.mu.RLock()` in `Get`. Unlock each one with `defer`.",
      "Create the cache with `c := &MemCache{m: map[string]int{}}`. Then call `c.Set(\"rate\", 100)`.",
    ],
    keyTakeaway:
      "A process-local cache has no network cost, but you must protect the map with `sync.RWMutex`, and each replica holds its own copy.",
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

Cache invalidation means you remove old data from the cache after the source data changes.

When a user updates their email or changes a billing plan, the database has the new value. The cache may still have the old value. If you leave the old value in the cache, the user sees old data until the key expires.

Delete the cache key right after the database write succeeds. Delete means remove the key and its value:

\`\`\`go
// After updating the database:
delete(cache, "user:1")
\`\`\`

## Why you should delete instead of update

You can write the new value directly into the cache. Do not do this. Two updates at the same time can write values in the wrong order. This problem is a race condition.

| Step | Request A (writes "alice") | Request B (writes "bob") |
| :--- | :--- | :--- |
| 1 | Writes "alice" to DB | Writes "bob" to DB |
| 2 | Pauses briefly | Writes "bob" to cache |
| 3 | Writes "alice" to cache | Done |

The database now holds \`"bob"\`. The cache holds \`"alice"\`. The cache stays wrong until the next write or expiration.

If both requests call \`delete(cache, key)\` after their database write, this does not happen. The next reader finds no key. It loads \`"bob"\` from the database.

> **Why it matters:** Updates to the cache at the same time can leave the cache out of sync with the database for a long time. Delete turns the race into a simple cache miss.

## How to check if a key exists

Reading a missing key from a map returns the zero value. For a string, the zero value is \`""\`. It does not return an error.

Use \`val, ok := cache[key]\`. The \`ok\` value tells you if the key exists. Use it to tell a missing key apart from a stored empty string.

**Rule:** When the source data changes, delete the cache key. Do not update the cache value in place.`,
    exercise: `Remove a stale cache entry and check that the key is gone.

1. Start with \`cache := map[string]string{"user:1": "old"}\`.
2. Call \`delete(cache, "user:1")\` to remove the entry.
3. Check \`_, ok := cache["user:1"]\`. Print \`present=false\`.

\`\`\`
Expected output:
present=false
\`\`\``,
    hints: [
      "Use the built-in `delete` function. It removes a key from a map.",
      "Use `_, ok := cache[\"user:1\"]` to check if the key still exists.",
      "Print the result with `fmt.Printf(\"present=%v\\n\", ok)`.",
    ],
    keyTakeaway:
      "Delete the cache key when data changes. The next read loads fresh data from the database.",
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

Cache expiration means a cached value stops being valid after a set time. After that time, you delete it or replace it.

Invalidation on write handles changes you know about. Some writes happen outside your service. A delete call can also fail over the network. Without an expiration time, old data can stay in the cache forever. Memory can also grow until the process runs out of RAM.

Give every cache entry a **TTL (Time-To-Live)**. TTL is the time the entry stays valid. Store an \`ExpiresAt\` timestamp with the value. \`ExpiresAt\` is the time when the entry expires:

\`\`\`go
type Entry struct {
    Val       string
    ExpiresAt time.Time
}

func isExpired(e Entry) bool {
    return time.Now().After(e.ExpiresAt)
}
\`\`\`

## What a TTL does

A TTL limits how old a cached value can be. If your TTL is 5 minutes, a missed invalidation corrects itself within 5 minutes. The entry expires, and the next read loads fresh data.

In Redis, you pass the TTL to \`Set\`. Redis deletes expired keys on its own. In a custom Go map cache, you must do this work yourself. On each read, check \`time.Now().After(e.ExpiresAt)\`. Also delete expired entries from time to time. This stops dead keys from using memory.

> **Gotcha:** If you add 1,000 keys at startup with the same 10-minute TTL, all 1,000 keys expire in the same second. All traffic then hits the database at once. This is a **cache stampede**. A stampede means too many requests arrive at the same time.

## How to add jitter

Jitter is a small random change. Do not use a flat \`10 * time.Minute\` TTL for every key. Add a random amount, such as plus or minus 10%.

Keys then expire over about two minutes. They do not all expire at once. Database load stays steady.

**Rule:** Give every cache entry a TTL. Add small random jitter to the TTL. Old data then clears, and expirations do not spike at the same time.`,
    exercise: `Write code that checks if a cache entry has expired.

1. Define an \`Entry\` struct with \`Val string\` and \`ExpiresAt time.Time\`.
2. Create an entry with \`ExpiresAt: time.Now().Add(-time.Second)\`.
3. Check \`time.Now().After(e.ExpiresAt)\`. Print \`expired=true\`.

\`\`\`
Expected output:
expired=true
\`\`\``,
    hints: [
      "Store the expiration time in a `time.Time` field. Name the field `ExpiresAt`.",
      "Use `time.Now().After(e.ExpiresAt)` to compare now with the expiration time.",
      "Use `time.Now().Add(-time.Second)` to make a time one second in the past.",
    ],
    keyTakeaway:
      "Give every cache entry a TTL with small random jitter, so old data clears and keys do not expire at the same time.",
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
    explanationMarkdown: `# Cache-aside pattern

Cache-aside is also called lazy loading. You load data into the cache only when a request needs it.

Use these steps:

1. Check the cache first. If the key is there, return the value now.
2. If the key is not there, query the database. Store the result in the cache. Return the result.

Use \`golang.org/x/sync/singleflight\` when many requests miss the same key at the same time. \`singleflight\` merges those requests. It sends one database query instead of many. This matters when a hot key expires. A hot key is a key that many requests read often.`,
    exercise: `Write \`getUser(id)\` with the cache-aside steps.

1. Check the cache first with \`if v, ok := cache[id]; ok\`.
2. On a miss only, increase \`dbHits\` by 1, read from the database, store the value in \`cache\`, and return it.
3. Call \`getUser("1")\` two times. Print \`dbHits\`. The first call reads the database. The second call reads the cache.`,
    hints: [
      "First use `if v, ok := cache[id]; ok`. Return `v` if `ok` is true.",
      "Increase `dbHits` by 1 only on a miss, before you read from the database.",
      "On a miss, use `v := \"user-\" + id`, then use `cache[id] = v`, then return `v`.",
    ],
    keyTakeaway: "Cache-aside checks the cache first and reads the database only on a miss; use `singleflight` to merge concurrent misses for the same key.",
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
    explanationMarkdown: `# Write-through caching

Write-through caching updates two stores on every write. You write the value to the cache and to the backing store at the same time. The backing store is the main store, such as a database.

Wait for both writes to finish before you return. This wait is synchronous. Synchronous means the caller waits.

Because of this, the cache always has the new value. Reads from the cache are warm and consistent. Warm means the value is already in the cache. Consistent means the cache and the database hold the same value.`,
    exercise: `Write \`save(k, v)\` so it writes to two maps. Then check that both maps hold \`"v1"\`.

1. Inside \`save\`, write \`v\` to \`db\` with the key \`k\`.
2. Inside \`save\`, write the same value to \`cache\` with the same key.
3. Call \`save("k1", "v1")\`. Print \`db["k1"]\` and \`cache["k1"]\`.`,
    hints: [
      "Write to `db` first with `db[k] = v`.",
      "Write the same value to `cache` with `cache[k] = v`. Put both lines inside `save`.",
      "Print the result with `fmt.Println(db[\"k1\"], cache[\"k1\"])`.",
    ],
    keyTakeaway: "Write-through writes to both the cache and the database before it returns, so reads stay warm and consistent, but writes take a little longer.",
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
    explanationMarkdown: `# Pub/Sub

Pub/Sub means Publish/Subscribe. A publisher sends a message to a topic. A topic is a named channel for messages.

Every active subscriber receives a copy of the message. A subscriber is a part of code that listens for messages on a topic.

Pub/Sub sends one message to many receivers. This is a 1-to-N send.

Use a consumer group or a queue instead when only one worker should process each message. A consumer group is a set of workers that share the work. A queue gives each message to one worker.`,
    exercise: `Send \`"deploy:v2"\` to 2 subscriber channels. Print both copies.

1. Make two channels, \`s1\` and \`s2\`.
2. Loop over \`[]chan string{s1, s2}\`. Send \`"deploy:v2"\` to each channel.
3. Read one value from \`s1\` and one value from \`s2\`. Print both values.`,
    hints: [
      "Loop over the slice `[]chan string{s1, s2}` with `for _, ch := range ...`.",
      "Send the message to each channel with `ch <- \"deploy:v2\"`.",
      "Print both values with `fmt.Println(<-s1, <-s2)`.",
    ],
    keyTakeaway: "Pub/Sub sends one message to all subscribers; use a consumer group or a queue when only one worker should process each message.",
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
    explanationMarkdown: `# Message queues

A message queue holds messages until a worker processes them. Each message goes to exactly one available worker.

Workers compete for messages from the same queue. This setup is called competing consumers.

Add more workers to process more messages at the same time. This is horizontal scaling. Horizontal scaling means you add more machines or workers. It does not mean you make one worker faster.`,
    exercise: `Write code with 2 worker goroutines that read 2 tasks from one shared channel. Print \`done=2\`.

1. Send two tasks to the \`tasks\` channel. Close \`tasks\` after you send them.
2. Start 2 goroutines. Each goroutine reads from \`tasks\` and adds 1 to \`done\` for each task.
3. Wait for both goroutines to finish with \`sync.WaitGroup\`. Print \`done=2\`.`,
    hints: [
      "Close `tasks` after you send 2 items. Use `close(tasks)`.",
      "Use `sync.WaitGroup` to wait. Call `wg.Add(1)` before each goroutine and `wg.Done()` inside it.",
      "Increase an `atomic.Int32` counter with `done.Add(1)` for each task, then print with `fmt.Printf(\"done=%d\\n\", done.Load())`.",
    ],
    keyTakeaway: "A shared queue sends each message to one worker, so background work grows as you add workers.",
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
    explanationMarkdown: `# RabbitMQ

RabbitMQ is a message broker. A broker receives messages and sends them to consumers.

RabbitMQ supports dead-letter exchanges (DLX). A dead-letter exchange sends failed messages to a separate queue. That queue is a dead-letter queue (DLQ).

When a consumer fails to process a message, it can call \`Nack(requeue=false)\`. Nack means the consumer rejects the message. \`requeue=false\` means do not put the message back on the main queue.

A poison message is a message that always fails. RabbitMQ sends it to the DLQ. You can inspect the DLQ later. The failed message does not block the main queue.`,
    exercise: `Send a failed message to a \`dlq\` slice after the maximum number of retries. Print \`dlq=1\`.

1. Set \`retries\` to \`3\`.
2. If \`retries\` is 3 or more, add \`"bad-msg"\` to \`dlq\`.
3. Print \`dlq=1\` with the length of \`dlq\`.`,
    hints: [
      "Add the failed message with `dlq = append(dlq, \"bad-msg\")`.",
      "Check the retry count first with `if retries >= 3`.",
      "Print the count with `fmt.Printf(\"dlq=%d\\n\", len(dlq))`.",
    ],
    keyTakeaway: "Always set up a Dead-Letter Queue (DLQ), so a poison message that always fails does not loop forever.",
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
    explanationMarkdown: `# Kafka

Kafka stores messages as records in partitions. A partition is one part of a topic that holds records in order.

Each consumer tracks an offset for each partition. An offset is the position of the next record to read. It is a number.

A consumer commits an offset after it processes a record. Commit means the consumer saves its position. Kafka then knows which records the consumer has read.

Because Kafka keeps old records, a consumer can replay them. Replay means read the same records again. You can start replay from any offset.`,
    exercise: `Move a partition offset from \`0\` to \`2\`. Do this as you commit 2 records.

1. Start with \`offset := 0\` and two records, \`"e1"\` and \`"e2"\`.
2. Increase \`offset\` by 1 for each committed record.
3. Print \`offset=2\`.`,
    hints: [
      "Loop over the records slice with `for range records`.",
      "Increase the offset inside the loop with `offset++`.",
      "Print the result with `fmt.Printf(\"offset=%d\\n\", offset)`.",
    ],
    keyTakeaway: "Kafka keeps an offset for each partition, so a new consumer group can replay old events from offset 0.",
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
    explanationMarkdown: `# NATS

NATS Request-Reply lets one part send a request and wait for one reply. Request-Reply uses a normal pub/sub bus. Pub/sub sends messages to subscribers.

NATS creates a short-lived inbox subject for the reply. A subject is the name of a channel for messages. Ephemeral means short-lived. The inbox exists only for this one reply.

The sender gives the inbox name with the request. The responder sends its reply to that inbox. The sender waits for the reply before it continues. This wait is synchronous.`,
    exercise: `Write a request and reply with a struct. The struct holds a \`ReplyTo chan string\` channel.

1. Define a \`Msg\` struct with \`Payload string\` and \`ReplyTo chan string\`.
2. Send a \`Msg\` with \`Payload: "ping"\` and a reply channel on a \`bus\` channel.
3. In a goroutine, read the message from \`bus\`. Send \`"reply:"\` plus the payload back on the reply channel.
4. Print the reply you read from the \`ReplyTo\` channel.`,
    hints: [
      "Read the message in the goroutine with `m := <-bus`.",
      "Send the reply with `m.ReplyTo <- \"reply:\" + m.Payload`.",
      "Print the reply with `fmt.Println(<-reply)`.",
    ],
    keyTakeaway: "NATS Request-Reply waits for one reply on a short-lived inbox, so it works like a direct call over a pub/sub bus.",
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
    explanationMarkdown: `# Asynchronous processing

Asynchronous processing means you do slow work later, in the background. The caller does not wait for the work to finish.

Move slow tasks off the HTTP handler. Examples are PDF generation, emails, and webhooks. Put each task on a queue for a background worker.

Return a response at once. Use status \`202 Accepted\`. 202 means the server accepted the request. The server will do the work later. With this setup, HTTP endpoints respond in less than 20ms.`,
    exercise: `Write an HTTP handler that queues a job and returns \`202 Accepted\` at once.

1. Make a buffered channel named \`jobs\` with space for 10 jobs.
2. In the handler, send \`"export-pdf"\` to \`jobs\`.
3. Return \`http.StatusAccepted\`, which is 202. Print the status code and the job from \`jobs\`.`,
    hints: [
      "Send the job first with `jobs <- \"export-pdf\"`.",
      "Return status 202 with `w.WriteHeader(http.StatusAccepted)`.",
      "Print the code and the job with `fmt.Println(rec.Code, <-jobs)`.",
    ],
    keyTakeaway: "Return `202 Accepted` at once, and do heavy work later in a bounded pool of background workers.",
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
    explanationMarkdown: `# Event-driven systems

An event-driven system reacts to events. An event is a record that something happened.

Services send events as typed envelopes. An envelope is a fixed structure around the data. The envelope is \`{ID, Type, Timestamp, Payload}\`. ID is the event ID. Type is the kind of event. Timestamp is when it happened. Payload is the main data.

You serialize the envelope as JSON or Protobuf. Serialize means you convert it to bytes to send it. Other services read the bytes and use the event.

Delivery is at-least-once. This means a service may receive the same event more than once. Make each consumer idempotent. Idempotent means the second run of the same event has the same result as the first run.`,
    exercise: `Write an \`EventEnvelope\` with \`Type: "invoice.paid"\`. Convert it to JSON and print it.

1. Define \`EventEnvelope\` with \`ID\` and \`Type\` string fields.
2. Create a value with \`ID: "1"\` and \`Type: "invoice.paid"\`.
3. Convert the value to JSON with \`json.Marshal\`. Print the JSON as a string.`,
    hints: [
      "Create the value with `EventEnvelope{ID: \"1\", Type: \"invoice.paid\"}`.",
      "Convert it to JSON with `json.Marshal`.",
      "Print the bytes as a string with `fmt.Println(string(b))`.",
    ],
    keyTakeaway: "Use a version such as `v1` for event envelopes, and make consumers idempotent, because delivery is at-least-once.",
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
