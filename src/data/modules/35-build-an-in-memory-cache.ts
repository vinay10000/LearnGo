import type { Lesson } from "@/types/curriculum";

export const MODULE_35_LESSONS: Lesson[] = [
  {
    id: "35-01",
    moduleId: "35-build-an-in-memory-cache",
    title: "The Cache Contract",
    slug: "the-cache-contract",
    explanationMarkdown: `# The Cache Contract

A cache is a map in memory. Code stores a value under a key. Code reads the value back by key.

This lesson defines the four cache methods. Write these method signatures first. Later lessons keep the same four methods. If the signatures are wrong here, the later lessons will not fit.

| Method | Signature | Meaning |
| :--- | :--- | :--- |
| \`Set\` | \`Set(key string, value []byte, ttl time.Duration) error\` | store a value, \`0\` ttl means never expire |
| \`Get\` | \`Get(key string) ([]byte, bool)\` | value plus "did I find it" |
| \`Delete\` | \`Delete(key string) error\` | remove a key, missing is not an error |
| \`Len\` | \`Len() int\` | how many entries the map holds |

\`\`\`go
type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}
\`\`\`

## What \`Get\` returns

A cache miss means the key is not in the cache. A miss is normal. The first request for a key always misses.

So \`Get\` does not return an error. \`Get\` returns \`([]byte, bool)\`. This is the same shape as \`v, ok := m[k]\`.

The bool tells the caller if the key was found. If \`Get\` returned only a value, a missing key would return \`nil\`. The caller might then send an empty response to a user.

> **Why it matters:** If \`Get\` returned an \`error\` for a miss, every caller would need an \`if err != nil\` branch. All those branches would mean the same thing. A bool says "not found" once. The caller decides whether to log it.

## How expiry works in \`Get\`

An entry can be in three states. The key is present and not expired. The key is not present. The key is present but expired.

\`Get\` reports only two results. A missing key and an expired key both return a miss. In both cases, the caller recomputes the value.

\`\`\`go
if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
	return nil, false
}
\`\`\`

The zero time means "no deadline". \`now.Before(exp)\` is false when the current time reaches the deadline. So an entry is expired at the deadline time. It does not expire one tick later.

If you need to tell missing apart from expired, for example for a log line, ask the concrete type. The interface stays small.

## What \`Len\` counts

\`Len\` returns \`len(c.items)\`. It counts entries in the map.

Nothing in this lesson removes an expired item on a write. So an expired key from an hour ago still takes one slot in the map. This lesson only reads. Lesson 3 makes reads delete expired items. Lesson 5 adds a sweeper. The sweeper removes expired items even without reads.

## How \`Set\` copies the value

\`Set\` copies the slice that the caller passes in. Without the copy, a caller that reuses one buffer for every request would change every stored value.

The same rule applies in the other direction. \`Get\` returns the stored slice. It does not return a pointer into the map. Treat values as read-only. Do not change a value after you get it.

Write the interface first. Then write a map behind it. Later lessons add shards or a linked list behind the same interface. The caller does not change.`,
    exercise: `Write the map behind the cache interface.

1. Define \`Item\` with \`Key string\`, \`Value []byte\`, and \`ExpiresAt time.Time\`.
2. Define the \`Cache\` interface with \`Set\`, \`Get\`, \`Delete\`, and \`Len\` exactly as above.
3. Implement \`MapCache\` over a \`map[string]Item\` with an injected \`now func() time.Time\`. A ttl of \`0\` leaves \`ExpiresAt\` at its zero value.
4. Make \`Get\` return \`(nil, false)\` for a missing key and for a key whose \`ExpiresAt\` has passed. Do not delete anything yet.
5. Add \`Status(key string) string\` that returns \`"hit"\`, \`"miss"\`, or \`"expired"\`, and use it to print each lookup.

Set \`user:1\` with no ttl, \`user:2\` with one minute, and \`session:9\` with five seconds. Then run the lookups below at the times shown.

\`\`\`
Expected output:
hit user:1 value=ada
hit user:2 value=grace
miss user:3
expired session:9
expired user:2
len = 3
\`\`\``,
    hints: [
      "Use the zero `time.Time` to mean \"never expires\". Test it with `it.ExpiresAt.IsZero()` before you compare times.",
      "Use `!c.now().Before(it.ExpiresAt)` to test expiry. In `Set`, fill `ExpiresAt` only when `ttl > 0`.",
      "Write this in the print helper: `value, _ := c.Get(key)`. Then switch on `c.Status(key)`. For a hit, print `hit <key> value=<v>`.",
    ],
    keyTakeaway:
      "`Get` returns `([]byte, bool)` and never an error, because a miss is normal. An expired entry also returns a miss, and the caller recomputes the value.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	c.items[key] = Item{Key: key, Value: value}
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	// TODO: look the item up, then treat an expired item as a miss
	return nil, false
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func (c *MapCache) Status(key string) string {
	// TODO: return "hit", "miss", or "expired"
	return "miss"
}

func report(c *MapCache, key string) {
	value, _ := c.Get(key)
	switch c.Status(key) {
	case "hit":
		fmt.Printf("hit %s value=%s\\n", key, value)
	case "expired":
		fmt.Printf("expired %s\\n", key)
	default:
		fmt.Printf("miss %s\\n", key)
	}
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewMapCache(func() time.Time { return now })

	c.Set("user:1", []byte("ada"), 0)
	c.Set("user:2", []byte("grace"), time.Minute)
	c.Set("session:9", []byte("token"), 5*time.Second)

	report(c, "user:1")
	report(c, "user:2")
	report(c, "user:3")

	now = now.Add(10 * time.Second)
	report(c, "session:9")

	now = now.Add(60 * time.Second)
	report(c, "user:2")

	fmt.Println("len =", c.Len())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func (c *MapCache) Status(key string) string {
	it, ok := c.items[key]
	if !ok {
		return "miss"
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		return "expired"
	}
	return "hit"
}

func report(c *MapCache, key string) {
	value, _ := c.Get(key)
	switch c.Status(key) {
	case "hit":
		fmt.Printf("hit %s value=%s\\n", key, value)
	case "expired":
		fmt.Printf("expired %s\\n", key)
	default:
		fmt.Printf("miss %s\\n", key)
	}
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewMapCache(func() time.Time { return now })

	c.Set("user:1", []byte("ada"), 0)
	c.Set("user:2", []byte("grace"), time.Minute)
	c.Set("session:9", []byte("token"), 5*time.Second)

	report(c, "user:1")
	report(c, "user:2")
	report(c, "user:3")

	now = now.Add(10 * time.Second)
	report(c, "session:9")

	now = now.Add(60 * time.Second)
	report(c, "user:2")

	fmt.Println("len =", c.Len())
}
`,
    tests: [
      {
        id: "t1",
        description: "Reports hit, miss, and expired for the same cache",
        type: "stdout_exact",
        expected: `hit user:1 value=ada
hit user:2 value=grace
miss user:3
expired session:9
expired user:2
len = 3`,
      },
      {
        id: "t2",
        description: "Len still counts the two expired entries",
        type: "stdout_contains",
        expected: "len = 3",
      },
    ],
  },
  {
    id: "35-02",
    moduleId: "35-build-an-in-memory-cache",
    title: "A Sharded Map",
    slug: "a-sharded-map",
    explanationMarkdown: `# A Sharded Map

A sharded map splits one map into several smaller maps. Each smaller map is a shard. Each shard has its own lock.

Use shards when many goroutines write to one map. A goroutine is a function that runs at the same time as other goroutines. With one lock, every write waits for the same lock. With several shards, writes to different keys use different locks. They do not wait for each other.

## What one lock does

\`sync.RWMutex\` is a lock that lets several readers run at the same time. So many readers can run together.

Writers are the problem. Every \`Set\` takes the write lock. While \`Set\` holds the write lock, no reader can run. This is true even for a different key. Two requests for different keys still wait for each other. They wait for no reason.

Split the keys into shards. Then the requests stop waiting. A write to \`user:1\` takes shard 3's lock. A read of \`post:9\` takes shard 2's lock. Neither request waits for the other.

## What FNV-1a does

A hash function turns a key into a number. FNV-1a is a hash function in the standard library. It is fast. It gives the same number for the same key every time. It spreads keys evenly across shards:

\`\`\`go
func shardFor(key string, n int) int {
	h := fnv.New32a()
	h.Write([]byte(key))
	return int(h.Sum32() % uint32(n))
}
\`\`\`

Follow two rules. Use the same hash function for reads and for writes. If you use different functions, a key is stored in one shard and read from another shard. Never change the number of shards on a cache that is running. Every key would move to a different shard. Every entry would become unreachable.

## How to use one lock per shard

\`\`\`go
type shard struct {
	mu    sync.RWMutex
	items map[string]Item
}
\`\`\`

Each shard has its own map and its own lock. Only code for that shard touches them. \`Get\` takes \`RLock\`. \`Set\` and \`Delete\` take \`Lock\`. \`Len\` visits the shards one at a time. It takes each shard's read lock in turn.

> **Rule of thumb:** A lock should protect the smallest thing that must stay correct. With one lock per shard, four goroutines that write four different keys do not wait for each other.

## Common mistake: uneven shards and a slower \`Len\`

Hashing does not balance keys exactly. With four shards and a few keys, one shard holds more keys than another. No hash fixes that. With a thousand keys, the spread is close to even. That is the case that matters.

\`Len\` is slower with shards. \`Len\` visits every shard. It takes each lock separately. So \`Len\` reads four moments in time, not one moment. That is fine for a metric. It is wrong if you need all counts from one moment.

Print the shard number for each key before you trust the design. If one shard gets most of your traffic, the hash is fine and your keys are the problem. A prefix like \`user:\` shared by millions of keys spreads well with FNV. Sequential keys with no prefix do not spread well.

> **Gotcha:** \`h.Sum32()\` returns a \`uint32\`. So the modulo must use \`uint32(n)\`. Convert the result back to \`int\` before you use it to index a slice. If you mix the two types, the code does not compile. If you cast the wrong number, the result is too large for \`int\`.

The interface does not change. The caller still sees four methods.`,
    exercise: `Split the cache into four shards.

1. Define \`shard\` with a \`sync.RWMutex\` and a \`map[string]Item\`. Define \`ShardedCache\` with a slice of shards and the injected clock.
2. Write \`shardFor(key string, n int) int\` using \`hash/fnv\` and \`Sum32() % uint32(n)\`.
3. Give \`Set\` and \`Delete\` the shard's write lock, and \`Get\` its read lock. \`Len\` sums the shards.
4. Print \`<key> -> shard <n>\` for the eight keys below, then write 100 more keys from four goroutines and wait for all of them.
5. Print \`total keys: <n>\`, then \`shard <i>: <n> keys\` for each shard, then \`get user:1 -> v true\`.

\`\`\`
Expected output:
user:1 -> shard 3
user:2 -> shard 2
session:9 -> shard 2
cart:7 -> shard 0
rate:1.2.3.4 -> shard 3
flag:checkout -> shard 3
job:42 -> shard 0
post:9 -> shard 2
total keys: 108
shard 0: 27 keys
shard 1: 25 keys
shard 2: 28 keys
shard 3: 28 keys
get user:1 -> v true
\`\`\``,
    hints: [
      "Use `shardFor` to pick the shard. Pick it once at the top of each method. Lock only that shard: `s := c.shards[shardFor(key, len(c.shards))]`.",
      "Use `hash/fnv`. Write `h := fnv.New32a()` and `h.Write([]byte(key))`. Then write `int(h.Sum32() % uint32(n))`.",
      "Before each goroutine, write `wg.Add(1)`. Inside the goroutine, write `defer wg.Done()`. Before you print totals, write `wg.Wait()`.",
    ],
    keyTakeaway:
      "Use FNV-1a to pick a shard for each key, and give each shard its own lock. Writes to different keys then do not wait for each other. Use the same hash for reads and writes.",
    starterCode: `package main

import (
	"fmt"
	"sync"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type shard struct {
	mu    sync.RWMutex
	items map[string]Item
}

type ShardedCache struct {
	shards []*shard
	now    func() time.Time
}

func NewShardedCache(n int, now func() time.Time) *ShardedCache {
	c := &ShardedCache{shards: make([]*shard, n), now: now}
	for i := range c.shards {
		c.shards[i] = &shard{items: map[string]Item{}}
	}
	return c
}

func shardFor(key string, n int) int {
	// TODO: hash the key with FNV-1a and take the result modulo n
	return 0
}

func (c *ShardedCache) shard(key string) *shard {
	return c.shards[shardFor(key, len(c.shards))]
}

func (c *ShardedCache) Set(key string, value []byte, ttl time.Duration) error {
	s := c.shard(key)
	s.mu.Lock()
	defer s.mu.Unlock()
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	s.items[key] = it
	return nil
}

func (c *ShardedCache) Get(key string) ([]byte, bool) {
	s := c.shard(key)
	s.mu.RLock()
	defer s.mu.RUnlock()
	it, ok := s.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		return nil, false
	}
	return it.Value, true
}

func (c *ShardedCache) Delete(key string) error {
	s := c.shard(key)
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.items, key)
	return nil
}

func (c *ShardedCache) Len() int {
	total := 0
	for _, s := range c.shards {
		s.mu.RLock()
		total += len(s.items)
		s.mu.RUnlock()
	}
	return total
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewShardedCache(4, func() time.Time { return now })

	keys := []string{"user:1", "user:2", "session:9", "cart:7", "rate:1.2.3.4", "flag:checkout", "job:42", "post:9"}
	for _, k := range keys {
		c.Set(k, []byte("v"), 0)
		fmt.Printf("%s -> shard %d\\n", k, shardFor(k, 4))
	}

	var wg sync.WaitGroup
	for w := 0; w < 4; w++ {
		wg.Add(1)
		go func(w int) {
			defer wg.Done()
			for i := 0; i < 25; i++ {
				c.Set(fmt.Sprintf("w%d:%d", w, i), []byte("x"), 0)
			}
		}(w)
	}
	wg.Wait()

	fmt.Println("total keys:", c.Len())
	for i, s := range c.shards {
		s.mu.RLock()
		fmt.Printf("shard %d: %d keys\\n", i, len(s.items))
		s.mu.RUnlock()
	}

	v, ok := c.Get("user:1")
	fmt.Printf("get user:1 -> %s %v\\n", v, ok)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"hash/fnv"
	"sync"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type shard struct {
	mu    sync.RWMutex
	items map[string]Item
}

type ShardedCache struct {
	shards []*shard
	now    func() time.Time
}

func NewShardedCache(n int, now func() time.Time) *ShardedCache {
	c := &ShardedCache{shards: make([]*shard, n), now: now}
	for i := range c.shards {
		c.shards[i] = &shard{items: map[string]Item{}}
	}
	return c
}

func shardFor(key string, n int) int {
	h := fnv.New32a()
	h.Write([]byte(key))
	return int(h.Sum32() % uint32(n))
}

func (c *ShardedCache) shard(key string) *shard {
	return c.shards[shardFor(key, len(c.shards))]
}

func (c *ShardedCache) Set(key string, value []byte, ttl time.Duration) error {
	s := c.shard(key)
	s.mu.Lock()
	defer s.mu.Unlock()
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	s.items[key] = it
	return nil
}

func (c *ShardedCache) Get(key string) ([]byte, bool) {
	s := c.shard(key)
	s.mu.RLock()
	defer s.mu.RUnlock()
	it, ok := s.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		return nil, false
	}
	return it.Value, true
}

func (c *ShardedCache) Delete(key string) error {
	s := c.shard(key)
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.items, key)
	return nil
}

func (c *ShardedCache) Len() int {
	total := 0
	for _, s := range c.shards {
		s.mu.RLock()
		total += len(s.items)
		s.mu.RUnlock()
	}
	return total
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewShardedCache(4, func() time.Time { return now })

	keys := []string{"user:1", "user:2", "session:9", "cart:7", "rate:1.2.3.4", "flag:checkout", "job:42", "post:9"}
	for _, k := range keys {
		c.Set(k, []byte("v"), 0)
		fmt.Printf("%s -> shard %d\\n", k, shardFor(k, 4))
	}

	var wg sync.WaitGroup
	for w := 0; w < 4; w++ {
		wg.Add(1)
		go func(w int) {
			defer wg.Done()
			for i := 0; i < 25; i++ {
				c.Set(fmt.Sprintf("w%d:%d", w, i), []byte("x"), 0)
			}
		}(w)
	}
	wg.Wait()

	fmt.Println("total keys:", c.Len())
	for i, s := range c.shards {
		s.mu.RLock()
		fmt.Printf("shard %d: %d keys\\n", i, len(s.items))
		s.mu.RUnlock()
	}

	v, ok := c.Get("user:1")
	fmt.Printf("get user:1 -> %s %v\\n", v, ok)
}
`,
    tests: [
      {
        id: "t1",
        description: "Hashes each key to a shard and stores all 108 keys",
        type: "stdout_exact",
        expected: `user:1 -> shard 3
user:2 -> shard 2
session:9 -> shard 2
cart:7 -> shard 0
rate:1.2.3.4 -> shard 3
flag:checkout -> shard 3
job:42 -> shard 0
post:9 -> shard 2
total keys: 108
shard 0: 27 keys
shard 1: 25 keys
shard 2: 28 keys
shard 3: 28 keys
get user:1 -> v true`,
      },
    ],
  },
  {
    id: "35-03",
    moduleId: "35-build-an-in-memory-cache",
    title: "TTL and Lazy Expiry",
    slug: "ttl-and-lazy-expiry",
    explanationMarkdown: `# TTL and Lazy Expiry

TTL is the time a value stays valid. TTL means time to live.

Without a time limit, old values stay in the cache. A read can return an old value. This lesson adds a deadline to each entry. \`Get\` deletes an expired entry when it reads it. This is lazy expiry.

## What expiry means

Store the deadline time in the entry. Do not start a \`time.AfterFunc\` for each key. A timer is a function that runs after a set time. Ten thousand keys would need ten thousand timers. Each timer needs a closure that holds the key and finds the entry again. Instead, store the time when the entry expires:

\`\`\`go
type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}
\`\`\`

A zero \`ExpiresAt\` means the entry never expires. So \`Set\` fills \`ExpiresAt\` only when the ttl is greater than zero. To check expiry, compare the current time with \`ExpiresAt\`. This check needs no background goroutine. A goroutine is a function that runs at the same time as other goroutines.

## How lazy expiry works

When \`Get\` reads an entry, it checks the deadline. If the entry is expired, \`Get\` deletes it:

\`\`\`go
it, ok := c.items[key]
if !ok {
	return nil, false
}
if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
	delete(c.items, key)
	return nil, false
}
return it.Value, true
\`\`\`

This is lazy expiry. No code runs on a schedule. The read that finds an expired key pays the cost of the delete. Only keys that someone reads are cleaned up. Keys that nobody reads stay in memory forever. That is the cost of having no background work.

> **Gotcha:** Delete the entry while you hold the write lock, not the read lock. If you take \`RLock\` for the lookup and then call \`delete\`, you change the map while you hold a read lock. The race detector reports this error.

## How to inject the clock

Do not call \`time.Now()\` inside \`Get\`. Pass a clock function instead:

\`\`\`go
func NewMapCache(now func() time.Time) *MapCache
\`\`\`

In production, pass \`time.Now\`. In a test, pass a closure over a variable that the test can move forward. Then a five minute ttl takes microseconds to test. The test never sleeps. Every later lesson in this module passes the clock in the same way. The sweeper in lesson 5 also needs this clock.

## What \`Len\` counts with lazy expiry

After the read above, \`Len\` drops by one. Before the read, \`Len\` does not drop. So \`Len\` reports the number of entries in the map. It does not report the number of live keys. The two numbers differ by the number of expired keys that nobody has read.

Know this fact. Do not hide it. A dashboard that graphs \`Len\` goes up from writes. It goes down when old keys are read. If you need a true count of live keys, you need a sweeper. Lesson 5 adds a sweeper.

Rule: store the deadline in the entry. Check it on every read. Let the reader delete the expired entry. This costs one branch. It needs no background code.`,
    exercise: `Add lazy expiry. When \`Get\` finds an expired entry, it deletes the entry.

1. Keep the \`Item\` and \`Cache\` types from lesson 1.
2. Make \`Set\` store \`c.now().Add(ttl)\` in \`ExpiresAt\` when the ttl is greater than zero, and leave it zero otherwise.
3. In \`Get\`, treat a missing key and an expired key the same way, but delete the expired entry before you return.
4. Print each lookup as \`get <key> hit value=<v>\` or \`get <key> miss\`, and print \`len = <n>\` after the lookups shown.

Start at a fixed time, set \`user:1\` with no ttl, \`user:2\` with one minute, and \`session:9\` with five seconds, then move the clock forward.

\`\`\`
Expected output:
get user:2 hit value=grace
get session:9 miss
len = 2
get session:9 miss
len = 2
get user:2 miss
len = 1
\`\`\``,
    hints: [
      "Use lazy expiry: the read in `Get` does the deleting. `Get` needs a write lock around both the lookup and the `delete`.",
      "Use this check: `if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt)`. Entries with no deadline never expire.",
      "Inside that branch, write `delete(c.items, key)` right before `return nil, false`.",
    ],
    keyTakeaway:
      "Store the deadline as a `time.Time`. The zero value means never expires. Delete the entry in the read that finds it expired. Pass the clock in, so tests do not wait.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	// TODO: an expired item must read as a miss and be deleted here
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func report(c *MapCache, key string) {
	value, ok := c.Get(key)
	if ok {
		fmt.Printf("get %s hit value=%s\\n", key, value)
		return
	}
	fmt.Printf("get %s miss\\n", key)
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewMapCache(func() time.Time { return now })

	c.Set("user:1", []byte("ada"), 0)
	c.Set("user:2", []byte("grace"), time.Minute)
	c.Set("session:9", []byte("token"), 5*time.Second)

	now = now.Add(10 * time.Second)
	report(c, "user:2")
	report(c, "session:9")
	fmt.Println("len =", c.Len())

	report(c, "session:9")
	fmt.Println("len =", c.Len())

	now = now.Add(60 * time.Second)
	report(c, "user:2")
	fmt.Println("len =", c.Len())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		delete(c.items, key)
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func report(c *MapCache, key string) {
	value, ok := c.Get(key)
	if ok {
		fmt.Printf("get %s hit value=%s\\n", key, value)
		return
	}
	fmt.Printf("get %s miss\\n", key)
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewMapCache(func() time.Time { return now })

	c.Set("user:1", []byte("ada"), 0)
	c.Set("user:2", []byte("grace"), time.Minute)
	c.Set("session:9", []byte("token"), 5*time.Second)

	now = now.Add(10 * time.Second)
	report(c, "user:2")
	report(c, "session:9")
	fmt.Println("len =", c.Len())

	report(c, "session:9")
	fmt.Println("len =", c.Len())

	now = now.Add(60 * time.Second)
	report(c, "user:2")
	fmt.Println("len =", c.Len())
}
`,
    tests: [
      {
        id: "t1",
        description: "Expired reads miss and shrink Len",
        type: "stdout_exact",
        expected: `get user:2 hit value=grace
get session:9 miss
len = 2
get session:9 miss
len = 2
get user:2 miss
len = 1`,
      },
    ],
  },
  {
    id: "35-04",
    moduleId: "35-build-an-in-memory-cache",
    title: "LRU Eviction",
    slug: "lru-eviction-with-a-doubly-linked-list",
    explanationMarkdown: `# LRU Eviction

LRU eviction limits the number of entries in a cache. LRU means least recently used.

When the cache is full and you add a new key, LRU deletes the key that was used longest ago. A key that was used one second ago is more likely to be used again. So LRU keeps that key.

## What a map cannot do

A map answers "is this key here" in constant time. Constant time means the time does not grow as the map grows. A map cannot answer "which key was used longest ago". A map keeps no order. Go also changes the order of map iteration on purpose.

So keep two structures. Keep a map for lookup. Keep a list for order. The map holds a pointer to a list node. On a hit, the code jumps straight to that node. It does not scan the list.

## What \`container/list\` is

\`container/list\` is a doubly linked list. Every operation you need is O(1) because the element pointer is stored:

| Operation | Call | Cost |
| :--- | :--- | :--- |
| newest goes to the front | \`order.PushFront(key)\` | O(1) |
| touch a key | \`order.MoveToFront(elem)\` | O(1) |
| find the victim | \`order.Back()\` | O(1) |
| drop the victim | \`order.Remove(elem)\` | O(1) |

The element's \`Value\` is the key string, so the map and the list can find each other:

\`\`\`go
type entry struct {
	item Item
	elem *list.Element
}
\`\`\`

## Why \`Get\` takes the write lock

A read changes the order. Reading a key makes that key the most recently used key. So \`Get\` takes the write lock, not the read lock. \`Get\` then calls \`MoveToFront\`.

This removes the reader concurrency from lesson 2. A sharded LRU needs one lock per shard and one list per shard. \`Get\` still takes the exclusive lock on its shard. An LRU cache is a read-write cache. It is not a read-mostly cache.

> **Gotcha:** When \`Set\` uses a key that already exists, update the value and move the element. Do not push a second element. If you push a duplicate, the map points to the new element. The old element stays in the list forever. The cache grows past its limit. \`Len\` still looks correct.

## When eviction runs

Insert the new entry first. Then delete entries from the back until the list fits the capacity:

\`\`\`go
for c.order.Len() > c.capacity {
	back := c.order.Back()
	old := back.Value.(string)
	c.order.Remove(back)
	delete(c.items, old)
}
\`\`\`

Use a \`for\` loop, not an \`if\`. If the capacity shrank, the loop deletes entries until the list fits again. Print every eviction while you build this. The printed order shows whether the list and the map agree. A bug in eviction with no print looks the same as a cache that works.

> **Rule of thumb:** When two structures must stay in sync, print the structure that must stay correct. For an LRU, print the list from front to back.`,
    exercise: `Add LRU eviction with a capacity of three entries. Print the list order after each step to check the order.

1. Define \`entry\` with the \`Item\` and a \`*list.Element\`. Define \`LRUCache\` with a capacity, a \`*list.List\`, a \`map[string]*entry\`, and the injected clock.
2. In \`Set\`, update and move an existing key to the front. For a new key, push it to the front, then evict from the back while the list is longer than the capacity.
3. In \`Get\`, return a miss for a missing or expired key, and move the element to the front on every hit.
4. Add \`keys() []string\` that walks the list from front to back.
5. Print each set, each eviction as \`evict <key>\`, and the order after each step.

Capacity is three. Set \`a\`, \`b\`, \`c\`, then read \`a\`, then set \`d\`, then set \`e\`.

\`\`\`
Expected output:
set a
set b
set c
order: c b a
get a -> a true
order: a c b
set d
evict b
order: d a c
set e
evict c
order: e d a
\`\`\``,
    hints: [
      "Use `order.PushFront(key)` to store the key string in the list. The eviction loop then reads `back.Value.(string)` and deletes that key from the map.",
      "On a hit, call `c.order.MoveToFront(e.elem)` before you return the value. On an existing key in `Set`, update `e.item`, then call `c.order.MoveToFront(e.elem)`.",
      "Write this eviction loop: `for c.order.Len() > c.capacity { back := c.order.Back(); old := back.Value.(string); c.order.Remove(back); delete(c.items, old); fmt.Println(\"evict\", old) }`.",
    ],
    keyTakeaway:
      "An LRU uses a map for lookup and a list for order. A read moves the key to the front, so a read takes the write lock. Eviction deletes entries from the back after the insert.",
    starterCode: `package main

import (
	"container/list"
	"fmt"
	"strings"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type entry struct {
	item Item
	elem *list.Element
}

type LRUCache struct {
	capacity int
	order    *list.List
	items    map[string]*entry
	now      func() time.Time
}

func NewLRUCache(capacity int, now func() time.Time) *LRUCache {
	return &LRUCache{
		capacity: capacity,
		order:    list.New(),
		items:    map[string]*entry{},
		now:      now,
	}
}

func (c *LRUCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	// TODO: update and move an existing key, otherwise push front and evict from the back
	e := &entry{item: it}
	e.elem = c.order.PushBack(key)
	c.items[key] = e
	return nil
}

func (c *LRUCache) Get(key string) ([]byte, bool) {
	e, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !e.item.ExpiresAt.IsZero() && !c.now().Before(e.item.ExpiresAt) {
		c.remove(key)
		return nil, false
	}
	// TODO: move the element to the front on every hit
	return e.item.Value, true
}

func (c *LRUCache) remove(key string) {
	e, ok := c.items[key]
	if !ok {
		return
	}
	c.order.Remove(e.elem)
	delete(c.items, key)
}

func (c *LRUCache) Delete(key string) error {
	c.remove(key)
	return nil
}

func (c *LRUCache) Len() int {
	return c.order.Len()
}

func (c *LRUCache) keys() []string {
	out := make([]string, 0, c.order.Len())
	for e := c.order.Front(); e != nil; e = e.Next() {
		out = append(out, e.Value.(string))
	}
	return out
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	c := NewLRUCache(3, func() time.Time { return base })

	for _, k := range []string{"a", "b", "c"} {
		c.Set(k, []byte(k), 0)
		fmt.Println("set", k)
	}
	fmt.Println("order:", strings.Join(c.keys(), " "))

	v, ok := c.Get("a")
	fmt.Printf("get a -> %s %v\\n", v, ok)
	fmt.Println("order:", strings.Join(c.keys(), " "))

	fmt.Println("set d")
	c.Set("d", []byte("d"), 0)
	fmt.Println("order:", strings.Join(c.keys(), " "))

	fmt.Println("set e")
	c.Set("e", []byte("e"), 0)
	fmt.Println("order:", strings.Join(c.keys(), " "))
}
`,
    solutionCode: `package main

import (
	"container/list"
	"fmt"
	"strings"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type entry struct {
	item Item
	elem *list.Element
}

type LRUCache struct {
	capacity int
	order    *list.List
	items    map[string]*entry
	now      func() time.Time
}

func NewLRUCache(capacity int, now func() time.Time) *LRUCache {
	return &LRUCache{
		capacity: capacity,
		order:    list.New(),
		items:    map[string]*entry{},
		now:      now,
	}
}

func (c *LRUCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	if e, ok := c.items[key]; ok {
		e.item = it
		c.order.MoveToFront(e.elem)
		return nil
	}

	e := &entry{item: it}
	e.elem = c.order.PushFront(key)
	c.items[key] = e

	for c.order.Len() > c.capacity {
		back := c.order.Back()
		old := back.Value.(string)
		c.order.Remove(back)
		delete(c.items, old)
		fmt.Println("evict", old)
	}
	return nil
}

func (c *LRUCache) Get(key string) ([]byte, bool) {
	e, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !e.item.ExpiresAt.IsZero() && !c.now().Before(e.item.ExpiresAt) {
		c.remove(key)
		return nil, false
	}
	c.order.MoveToFront(e.elem)
	return e.item.Value, true
}

func (c *LRUCache) remove(key string) {
	e, ok := c.items[key]
	if !ok {
		return
	}
	c.order.Remove(e.elem)
	delete(c.items, key)
}

func (c *LRUCache) Delete(key string) error {
	c.remove(key)
	return nil
}

func (c *LRUCache) Len() int {
	return c.order.Len()
}

func (c *LRUCache) keys() []string {
	out := make([]string, 0, c.order.Len())
	for e := c.order.Front(); e != nil; e = e.Next() {
		out = append(out, e.Value.(string))
	}
	return out
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	c := NewLRUCache(3, func() time.Time { return base })

	for _, k := range []string{"a", "b", "c"} {
		c.Set(k, []byte(k), 0)
		fmt.Println("set", k)
	}
	fmt.Println("order:", strings.Join(c.keys(), " "))

	v, ok := c.Get("a")
	fmt.Printf("get a -> %s %v\\n", v, ok)
	fmt.Println("order:", strings.Join(c.keys(), " "))

	fmt.Println("set d")
	c.Set("d", []byte("d"), 0)
	fmt.Println("order:", strings.Join(c.keys(), " "))

	fmt.Println("set e")
	c.Set("e", []byte("e"), 0)
	fmt.Println("order:", strings.Join(c.keys(), " "))
}
`,
    tests: [
      {
        id: "t1",
        description: "Moves a to the front and evicts b then c",
        type: "stdout_exact",
        expected: `set a
set b
set c
order: c b a
get a -> a true
order: a c b
set d
evict b
order: d a c
set e
evict c
order: e d a`,
      },
    ],
  },
  {
    id: "35-05",
    moduleId: "35-build-an-in-memory-cache",
    title: "A Background Sweeper",
    slug: "a-background-sweeper",
    explanationMarkdown: `# A Background Sweeper

A sweeper is a background goroutine. A goroutine is a function that runs at the same time as other goroutines. The sweeper walks the whole cache on a schedule. It deletes expired entries. It reports what it deleted.

Use a sweeper with lazy expiry. Lazy expiry only deletes a key when someone reads that key. A key that is written once, never read, and lives five minutes stays in memory with lazy expiry. It stays until the process restarts.

## What lazy expiry and a sweeper each do

You need both. Lazy expiry keeps a read correct. An expired key never returns a value, even if the sweeper has not run yet. The sweeper removes expired keys even when nobody reads them.

Neither one replaces the other. If you remove the read check, reads return old values between sweeps. If you remove the sweeper, \`Len\` grows without a limit.

## How to pass ticks to the sweeper

Do not call \`time.NewTicker\` inside the cache. A test then waits on real time. On a slow machine, that test fails at random times.

Pass a tick channel as a parameter instead. A tick channel is a channel that sends a value on each tick:

\`\`\`go
func (c *MapCache) Run(ctx context.Context, ticks <-chan time.Time)
\`\`\`

In production, pass \`time.NewTicker(30 * time.Second).C\`. In a test, pass a plain channel. The test sends a value when it wants a sweep. The loop does not know where the ticks come from. The test runs in microseconds.

> **Why it matters:** A background loop is the hardest part of a cache to test. If the clock and the tick channel are parameters, a test can prove the sweep works. If the loop uses real time, a test sleeps for thirty seconds. It can still fail on a slow, busy machine.

## How to stop the loop, and why the clock needs a lock

A goroutine with a \`for {}\` loop and no exit runs forever. Every sweep loop needs two cases:

\`\`\`go
for {
	select {
	case <-ctx.Done():
		fmt.Println("stopped")
		return
	case <-ticks:
		// sweep
	}
}
\`\`\`

The \`select\` picks the case that is ready. When the context is cancelled, the loop prints and returns. The \`WaitGroup\` in \`main\` then continues. Without the cancel case, the program hangs on shutdown. \`go test\` also hangs.

The clock has the same race problem. The sweeper reads the clock from a goroutine. \`main\` writes the clock. That is a data race. You see it only when you run with \`-race\`. Wrap the clock in a small type with its own mutex. Pass \`clk.Now\` as the clock function. Then the order is clear: write the clock, send a tick, receive the tick, run the sweep.

## What \`Sweep\` returns

\`Sweep() (removed int, remaining int)\` returns two numbers. The loop prints these numbers. The caller also gets a metric from them. Hold the lock for the whole walk. You change the map in the walk. So the deletes and the count belong in one locked section.

> **Gotcha:** Do not call \`c.Len()\` from inside \`Sweep\` while you hold the lock. \`Len\` takes the same lock. \`sync.Mutex\` is not reentrant. Reentrant means the same goroutine can take the lock again. It cannot. So the goroutine waits for itself forever. Return the count from inside the locked section instead.`,
    exercise: `Add a sweeper. The sweeper runs on a tick channel that you control.

1. Add a \`sync.Mutex\` to \`MapCache\`. Take the lock in every method.
2. Write \`Sweep() (removed int, remaining int)\` that deletes every entry whose \`ExpiresAt\` has passed, using \`c.now()\`.
3. Write \`Run(ctx context.Context, ticks <-chan time.Time)\` that sweeps on each tick, prints \`sweep <n>: removed <r> keys=<k>\`, and prints \`stopped\` and returns when the context is cancelled.
4. Wrap the clock in a type with its own mutex, and advance it from \`main\` before each tick.
5. Join the goroutine before the final print.

Four keys, then three ticks at 6s, 12s, and 15s after the start.

\`\`\`
Expected output:
start: keys = 4
sweep 1: removed 1 keys=3
sweep 2: removed 1 keys=2
sweep 3: removed 0 keys=2
stopped
live keys: 2
\`\`\``,
    hints: [
      "Use a loop with `select` on `ctx.Done()` and `ticks`. In the cancel case, print `stopped` and return. Put the cancel case before the tick case.",
      "In `Sweep`, take the lock once. Range over the map. Call `delete` for every key where `!it.ExpiresAt.IsZero() && !now.Before(it.ExpiresAt)`.",
      "Return both numbers from inside the lock: `return removed, len(c.items)`. Do not call `Len` while you hold the mutex.",
    ],
    keyTakeaway:
      "Pass the tick channel and the clock as parameters, so a test can control both. Add a cancel case so the loop can stop. Return the count from inside the lock. Do not call `Len` there.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"sync"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	mu    sync.Mutex
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		delete(c.items, key)
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return len(c.items)
}

func (c *MapCache) Sweep() (int, int) {
	c.mu.Lock()
	defer c.mu.Unlock()
	// TODO: delete every entry whose ExpiresAt is in the past
	return 0, len(c.items)
}

func (c *MapCache) Run(ctx context.Context, ticks <-chan time.Time) {
	n := 0
	for {
		select {
		case <-ctx.Done():
			fmt.Println("stopped")
			return
		case <-ticks:
			n++
			removed, remaining := c.Sweep()
			fmt.Printf("sweep %d: removed %d keys=%d\\n", n, removed, remaining)
		}
	}
}

type Clock struct {
	mu  sync.Mutex
	now time.Time
}

func (c *Clock) Now() time.Time {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.now
}

func (c *Clock) Advance(d time.Duration) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.now = c.now.Add(d)
}

func main() {
	clk := &Clock{now: time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)}
	c := NewMapCache(clk.Now)

	c.Set("user:1", []byte("ada"), 0)
	c.Set("user:2", []byte("grace"), 10*time.Second)
	c.Set("user:3", []byte("linus"), 20*time.Second)
	c.Set("session:9", []byte("token"), 5*time.Second)
	fmt.Println("start: keys =", c.Len())

	ctx, cancel := context.WithCancel(context.Background())
	ticks := make(chan time.Time)

	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		c.Run(ctx, ticks)
	}()

	clk.Advance(6 * time.Second)
	ticks <- time.Time{}
	clk.Advance(6 * time.Second)
	ticks <- time.Time{}
	clk.Advance(3 * time.Second)
	ticks <- time.Time{}

	cancel()
	wg.Wait()

	fmt.Println("live keys:", c.Len())
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"sync"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	mu    sync.Mutex
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		delete(c.items, key)
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return len(c.items)
}

func (c *MapCache) Sweep() (int, int) {
	c.mu.Lock()
	defer c.mu.Unlock()
	now := c.now()
	removed := 0
	for key, it := range c.items {
		if !it.ExpiresAt.IsZero() && !now.Before(it.ExpiresAt) {
			delete(c.items, key)
			removed++
		}
	}
	return removed, len(c.items)
}

func (c *MapCache) Run(ctx context.Context, ticks <-chan time.Time) {
	n := 0
	for {
		select {
		case <-ctx.Done():
			fmt.Println("stopped")
			return
		case <-ticks:
			n++
			removed, remaining := c.Sweep()
			fmt.Printf("sweep %d: removed %d keys=%d\\n", n, removed, remaining)
		}
	}
}

type Clock struct {
	mu  sync.Mutex
	now time.Time
}

func (c *Clock) Now() time.Time {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.now
}

func (c *Clock) Advance(d time.Duration) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.now = c.now.Add(d)
}

func main() {
	clk := &Clock{now: time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)}
	c := NewMapCache(clk.Now)

	c.Set("user:1", []byte("ada"), 0)
	c.Set("user:2", []byte("grace"), 10*time.Second)
	c.Set("user:3", []byte("linus"), 20*time.Second)
	c.Set("session:9", []byte("token"), 5*time.Second)
	fmt.Println("start: keys =", c.Len())

	ctx, cancel := context.WithCancel(context.Background())
	ticks := make(chan time.Time)

	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		c.Run(ctx, ticks)
	}()

	clk.Advance(6 * time.Second)
	ticks <- time.Time{}
	clk.Advance(6 * time.Second)
	ticks <- time.Time{}
	clk.Advance(3 * time.Second)
	ticks <- time.Time{}

	cancel()
	wg.Wait()

	fmt.Println("live keys:", c.Len())
}
`,
    tests: [
      {
        id: "t1",
        description: "Sweeps two expired keys and stops on cancel",
        type: "stdout_exact",
        expected: `start: keys = 4
sweep 1: removed 1 keys=3
sweep 2: removed 1 keys=2
sweep 3: removed 0 keys=2
stopped
live keys: 2`,
      },
    ],
  },
  {
    id: "35-06",
    moduleId: "35-build-an-in-memory-cache",
    title: "Persistence: Snapshot and Restore",
    slug: "persistence-snapshot-and-restore",
    explanationMarkdown: `# Persistence: Snapshot and Restore

A snapshot is a copy of the live entries in the cache. You write the snapshot when the program stops. You read it back when the program starts. This lesson writes one snapshot function and one load function.

A restart empties the cache. The next thousand requests then miss. That is usually fine. A cache is allowed to be empty. It is a problem when the cache holds values that are expensive to rebuild. Examples are a rate limit window, a rendered index page, and a signed session that took three calls to build.

This is not a database. You need one write on shutdown and one read on boot.

## How to write a snapshot

Collect the live entries. Sort them by key. Encode them as JSON:

\`\`\`go
keys := make([]string, 0, len(c.items))
for k := range c.items {
	keys = append(keys, k)
}
sort.Strings(keys)
\`\`\`

Sort for stable output. Two snapshots of the same cache then give identical bytes. You can compare two files with diff. A test gets the same result each run. Map iteration order is random by design. Without the sort, the same cache gives a different file each run.

Skip entries that are expired when you take the snapshot. If you write an expired entry to disk, the loader must discard it later.

## How \`[]byte\` is encoded in JSON

\`encoding/json\` encodes a \`[]byte\` value as a base64 string. Base64 is text that represents binary bytes. JSON has no byte type. Arbitrary bytes are not valid UTF-8 text. So base64 is the right choice. The cost is that \`"ada"\` becomes \`"YWRh"\` in the file. You cannot read the value by eye in the file.

\`\`\`go
var buf bytes.Buffer
if err := json.NewEncoder(&buf).Encode(live); err != nil {
	return nil, err
}
\`\`\`

\`Encoder.Encode\` writes a trailing newline at the end. \`Marshal\` does not. Pick one method and use it each time. The difference shows up in every test that compares output.

> **Gotcha:** \`json.NewEncoder(&buf).Encode\` appends to the buffer. It does not reset the buffer. If you reuse one buffer for several snapshots, the buffer holds all snapshots one after another. The decoder reads only the first snapshot and stops.

## Why the snapshot stores an absolute deadline

The snapshot stores \`ExpiresAt\` as an absolute time. A ttl of thirty seconds means nothing after a restart. A deadline of 12:00:30 still means something after a restart.

So the loader compares each entry against the clock it was given. It does not compare against the time when the file was written:

\`\`\`go
if !it.ExpiresAt.IsZero() && !now().Before(it.ExpiresAt) {
	skipped++
	continue
}
\`\`\`

This is the same expiry test as the read path. It runs in a different place. If the process was down for an hour, the restored cache is mostly empty. That result is correct. The entries that remain are the entries that should remain.

## How restore filters entries

Restore does not copy every entry. It filters them. Count the entries you kept. Count the entries you dropped. Return both counts. Those counts show if a restore went wrong. A restore that loads zero entries with no counts looks the same as a cold cache. Someone notices only from slow responses.

> **Rule of thumb:** Every load path returns a count and an error. No count and no error does not mean success.

The exercise snapshots three entries. It moves the clock forward one hour. It then restores. Two of the three entries are gone.`,
    exercise: `Add a snapshot on shutdown and a restore on boot.

1. Keep the \`Item\` and \`Cache\` types. Add \`Snapshot() ([]byte, error)\`. It collects live entries in key order. It encodes them with \`encoding/json\` into a \`bytes.Buffer\`.
2. Add \`Load(now func() time.Time, data []byte) (*MapCache, int, int)\` that decodes the entries and returns the cache plus the restored and skipped counts.
3. Skip any entry whose \`ExpiresAt\` has already passed, using the clock passed in.
4. Print \`snapshot: <json>\`, then \`restored: <n>\`, then \`skipped: <n>\`.
5. Print \`<key> = <value>\` for every key the restored cache still answers for.

Snapshot at the start, then advance the clock 60 seconds before loading.

\`\`\`
Expected output:
snapshot: [{"Key":"session:9","Value":"Yw==","ExpiresAt":"2024-03-01T12:00:05Z"},{"Key":"user:1","Value":"YQ==","ExpiresAt":"0001-01-01T00:00:00Z"},{"Key":"user:2","Value":"Yg==","ExpiresAt":"2024-03-01T12:00:30Z"}]
restored: 1
skipped: 2
user:1 = a
\`\`\``,
    hints: [
      "Build a sorted `[]string` of keys first. Then append each live `Item` to a `[]Item` in that order. The JSON is then stable.",
      "Encode with `var buf bytes.Buffer; json.NewEncoder(&buf).Encode(live)`. Decode with `json.NewDecoder(bytes.NewReader(data)).Decode(&items)`.",
      "When `!it.ExpiresAt.IsZero() && !now().Before(it.ExpiresAt)` is true, write `skipped++`. Add only the other entries to the new cache's map.",
    ],
    keyTakeaway:
      "Snapshot live entries in sorted key order. Store absolute deadlines. On load, filter entries with the clock you were given. Return the restored and skipped counts.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		delete(c.items, key)
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func (c *MapCache) Snapshot() ([]byte, error) {
	// TODO: collect live items in key order and encode them into a bytes.Buffer
	return []byte("[]"), nil
}

func Load(now func() time.Time, data []byte) (*MapCache, int, int) {
	// TODO: decode the entries, skip the ones that expired while away
	return NewMapCache(now), 0, 0
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	clk := func() time.Time { return now }

	c := NewMapCache(clk)
	c.Set("user:1", []byte("a"), 0)
	c.Set("user:2", []byte("b"), 30*time.Second)
	c.Set("session:9", []byte("c"), 5*time.Second)

	data, err := c.Snapshot()
	if err != nil {
		fmt.Println("snapshot failed:", err)
		return
	}
	fmt.Printf("snapshot: %s", data)

	now = now.Add(60 * time.Second)
	restored, kept, skipped := Load(clk, data)
	fmt.Println("restored:", kept)
	fmt.Println("skipped:", skipped)

	for _, k := range []string{"session:9", "user:1", "user:2"} {
		v, ok := restored.Get(k)
		if ok {
			fmt.Printf("%s = %s\\n", k, v)
		}
	}
}
`,
    solutionCode: `package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"sort"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		delete(c.items, key)
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func (c *MapCache) Snapshot() ([]byte, error) {
	keys := make([]string, 0, len(c.items))
	for k := range c.items {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	live := make([]Item, 0, len(keys))
	for _, k := range keys {
		it := c.items[k]
		if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
			continue
		}
		live = append(live, it)
	}

	var buf bytes.Buffer
	if err := json.NewEncoder(&buf).Encode(live); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

func Load(now func() time.Time, data []byte) (*MapCache, int, int) {
	c := NewMapCache(now)

	var items []Item
	if err := json.NewDecoder(bytes.NewReader(data)).Decode(&items); err != nil {
		return c, 0, 0
	}

	restored := 0
	skipped := 0
	for _, it := range items {
		if !it.ExpiresAt.IsZero() && !now().Before(it.ExpiresAt) {
			skipped++
			continue
		}
		c.items[it.Key] = it
		restored++
	}
	return c, restored, skipped
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	clk := func() time.Time { return now }

	c := NewMapCache(clk)
	c.Set("user:1", []byte("a"), 0)
	c.Set("user:2", []byte("b"), 30*time.Second)
	c.Set("session:9", []byte("c"), 5*time.Second)

	data, err := c.Snapshot()
	if err != nil {
		fmt.Println("snapshot failed:", err)
		return
	}
	fmt.Printf("snapshot: %s", data)

	now = now.Add(60 * time.Second)
	restored, kept, skipped := Load(clk, data)
	fmt.Println("restored:", kept)
	fmt.Println("skipped:", skipped)

	for _, k := range []string{"session:9", "user:1", "user:2"} {
		v, ok := restored.Get(k)
		if ok {
			fmt.Printf("%s = %s\\n", k, v)
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Snapshots three entries and restores only the live one",
        type: "stdout_exact",
        expected: `snapshot: [{"Key":"session:9","Value":"Yw==","ExpiresAt":"2024-03-01T12:00:05Z"},{"Key":"user:1","Value":"YQ==","ExpiresAt":"0001-01-01T00:00:00Z"},{"Key":"user:2","Value":"Yg==","ExpiresAt":"2024-03-01T12:00:30Z"}]
restored: 1
skipped: 2
user:1 = a`,
      },
    ],
  },
  {
    id: "35-07",
    moduleId: "35-build-an-in-memory-cache",
    title: "A Command Protocol",
    slug: "a-command-protocol",
    explanationMarkdown: `# A Command Protocol

A command protocol is a text format for cache commands. This lesson uses a line protocol. You send one command per line. The cache sends one reply per line.

Use this protocol when a shell, a test script, or code in another language must drive the cache. Redis uses the same four verbs and the same reply forms. Use those forms here.

| Command | Form | Reply |
| :--- | :--- | :--- |
| \`SET\` | \`SET key value [EX seconds]\` | \`OK\` |
| \`GET\` | \`GET key\` | the value, or \`(nil)\` |
| \`DEL\` | \`DEL key\` | \`1\` if it existed, \`0\` if not |
| \`TTL\` | \`TTL key\` | seconds left, \`-1\` no deadline, \`-2\` missing |

## How to parse a command line

\`strings.Fields\` splits a line on any run of spaces. It drops empty pieces. Use \`strings.Fields\` for a command line. Do not use \`strings.Split(line, " ")\`. That function gives empty arguments when the line has two spaces in a row.

\`\`\`go
fields := strings.Fields(line)
if len(fields) == 0 {
	return "(error) empty command"
}
cmd := strings.ToUpper(fields[0])
\`\`\`

Make the command uppercase. Leave the arguments as they are. Keys and values are case sensitive. \`user:1\` and \`User:1\` are different entries. Then use a \`switch\` on the command name. Write one case per verb. All replies stay in one place.

## What each reply means

\`(nil)\` is not a value. It is not an error. It means the key is not there. A client can check for \`(nil)\` without parsing other text. \`TTL\` returns an integer. It does not return a duration string. Clients do arithmetic on the TTL value.

\`\`\`go
left := it.ExpiresAt.Sub(c.now())
if left <= 0 {
	return -2
}
return int(left / time.Second)
\`\`\`

Truncate the seconds. Do not round. Redis reports whole seconds left. An entry with 900 milliseconds left reports \`0\`. \`0\` still means the entry is alive. \`-1\` means no deadline. \`-2\` means no key. The two codes are different on purpose. One means "this key has no deadline". The other means "this key is gone".

> **Rule of thumb:** Send errors as replies too. Start each error reply with \`(error) \`. Then keep going. Do not panic and do not exit on a bad line. One typo must not stop the server.

## When to check the argument count

Arity is the number of arguments a command needs. Each command allows a fixed count. Check the count before you touch the cache. This check stops an index panic:

\`\`\`go
if len(fields) != 3 && len(fields) != 5 {
	return "(error) wrong number of arguments for 'set'"
}
\`\`\`

A \`SET\` with four fields is a client bug. Reply with an error that names the command. Do the same check for \`GET\`, \`DEL\`, and \`TTL\`. Each check costs one line. The checks stop all "index out of range" errors.

\`DEL\` needs care. It reports whether the key existed. So check first, then delete:

\`\`\`go
_, existed := c.Get(key)
c.Delete(key)
\`\`\`

> **Gotcha:** If the key is expired but the sweeper has not deleted it yet, \`Get\` says no and \`TTL\` says \`-2\`. The entry is still in the map. \`DEL\` returns \`0\`. That result is correct. The sweeper deletes the entry later.

## How to print the input and the reply

Print \`> \` before each input line. Then print the reply. The output then shows each request with its reply. A test can compare request and reply together. When output is wrong, you can see which command caused it.

The exercise runs ten lines through one cache. It prints both the input and the reply for each line.`,
    exercise: `Add a line protocol with four verbs. A shell script can then drive the cache without Go code.

1. Write \`execute(c *MapCache, line string) string\`. Split the line with \`strings.Fields\`. Make the verb uppercase. Switch on the verb.
2. Support \`SET key value\` and \`SET key value EX seconds\`, replying \`OK\`.
3. Support \`GET\` (the value or \`(nil)\`), \`DEL\` (\`1\` or \`0\`), and \`TTL\` (seconds, \`-1\`, or \`-2\`).
4. Return \`(error) wrong number of arguments for '<verb>'\` for a bad arity and \`(error) unknown command '<verb>'\` for anything else.
5. Print \`> <line>\` then the reply, for each line in the script.

\`\`\`
Expected output:
> SET user:1 ada EX 60
OK
> GET user:1
ada
> TTL user:1
60
> SET user:2 grace
OK
> TTL user:2
-1
> DEL user:1
1
> GET user:1
(nil)
> TTL user:1
-2
> SET user:3
(error) wrong number of arguments for 'set'
> FLUSHALL
(error) unknown command 'flushall'
\`\`\``,
    hints: [
      "Check the argument count before you index `fields`. A short command then returns an error. It does not panic.",
      "For `TTL`, compare `it.ExpiresAt` with `c.now()`. Return `int(left / time.Second)`. Return `-1` for a zero deadline. Return `-2` for a missing key.",
      "For `DEL`, write `_, existed := c.Get(key)` before `c.Delete(key)`. Then return `1` if `existed` is true, and `0` if it is false.",
    ],
    keyTakeaway:
      "Parse with `strings.Fields`. Make the verb uppercase. Check the argument count before you index. Reply with `(nil)`, `1`/`0`, `-1`/`-2`, and `(error) ...`.",
    starterCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		delete(c.items, key)
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func execute(c *MapCache, line string) string {
	fields := strings.Fields(line)
	if len(fields) == 0 {
		return "(error) empty command"
	}
	cmd := strings.ToUpper(fields[0])

	if cmd == "GET" && len(fields) == 2 {
		v, ok := c.Get(fields[1])
		if !ok {
			return "(nil)"
		}
		return string(v)
	}

	// TODO: handle SET with an optional EX, DEL, and TTL
	return "(error) unknown command '" + strings.ToLower(cmd) + "'"
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	c := NewMapCache(func() time.Time { return base })

	script := []string{
		"SET user:1 ada EX 60",
		"GET user:1",
		"TTL user:1",
		"SET user:2 grace",
		"TTL user:2",
		"DEL user:1",
		"GET user:1",
		"TTL user:1",
		"SET user:3",
		"FLUSHALL",
	}

	for _, line := range script {
		fmt.Println(">", line)
		fmt.Println(execute(c, line))
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strconv"
	"strings"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type MapCache struct {
	items map[string]Item
	now   func() time.Time
}

func NewMapCache(now func() time.Time) *MapCache {
	return &MapCache{items: map[string]Item{}, now: now}
}

func (c *MapCache) Set(key string, value []byte, ttl time.Duration) error {
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	c.items[key] = it
	return nil
}

func (c *MapCache) Get(key string) ([]byte, bool) {
	it, ok := c.items[key]
	if !ok {
		return nil, false
	}
	if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
		delete(c.items, key)
		return nil, false
	}
	return it.Value, true
}

func (c *MapCache) Delete(key string) error {
	delete(c.items, key)
	return nil
}

func (c *MapCache) Len() int {
	return len(c.items)
}

func (c *MapCache) TTL(key string) int {
	it, ok := c.items[key]
	if !ok {
		return -2
	}
	if it.ExpiresAt.IsZero() {
		return -1
	}
	left := it.ExpiresAt.Sub(c.now())
	if left <= 0 {
		return -2
	}
	return int(left / time.Second)
}

func execute(c *MapCache, line string) string {
	fields := strings.Fields(line)
	if len(fields) == 0 {
		return "(error) empty command"
	}
	cmd := strings.ToUpper(fields[0])

	switch cmd {
	case "SET":
		if len(fields) != 3 && len(fields) != 5 {
			return "(error) wrong number of arguments for 'set'"
		}
		var ttl time.Duration
		if len(fields) == 5 {
			if strings.ToUpper(fields[3]) != "EX" {
				return "(error) syntax error"
			}
			secs, err := strconv.Atoi(fields[4])
			if err != nil || secs <= 0 {
				return "(error) invalid expire time"
			}
			ttl = time.Duration(secs) * time.Second
		}
		if err := c.Set(fields[1], []byte(fields[2]), ttl); err != nil {
			return "(error) " + err.Error()
		}
		return "OK"

	case "GET":
		if len(fields) != 2 {
			return "(error) wrong number of arguments for 'get'"
		}
		v, ok := c.Get(fields[1])
		if !ok {
			return "(nil)"
		}
		return string(v)

	case "DEL":
		if len(fields) != 2 {
			return "(error) wrong number of arguments for 'del'"
		}
		_, existed := c.Get(fields[1])
		c.Delete(fields[1])
		if existed {
			return "1"
		}
		return "0"

	case "TTL":
		if len(fields) != 2 {
			return "(error) wrong number of arguments for 'ttl'"
		}
		return strconv.Itoa(c.TTL(fields[1]))
	}

	return "(error) unknown command '" + strings.ToLower(cmd) + "'"
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	c := NewMapCache(func() time.Time { return base })

	script := []string{
		"SET user:1 ada EX 60",
		"GET user:1",
		"TTL user:1",
		"SET user:2 grace",
		"TTL user:2",
		"DEL user:1",
		"GET user:1",
		"TTL user:1",
		"SET user:3",
		"FLUSHALL",
	}

	for _, line := range script {
		fmt.Println(">", line)
		fmt.Println(execute(c, line))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Runs ten protocol lines and prints the Redis-style replies",
        type: "stdout_exact",
        expected: `> SET user:1 ada EX 60
OK
> GET user:1
ada
> TTL user:1
60
> SET user:2 grace
OK
> TTL user:2
-1
> DEL user:1
1
> GET user:1
(nil)
> TTL user:1
-2
> SET user:3
(error) wrong number of arguments for 'set'
> FLUSHALL
(error) unknown command 'flushall'`,
      },
    ],
  },
  {
    id: "35-08",
    moduleId: "35-build-an-in-memory-cache",
    title: "Stats and a Cache Report",
    slug: "benchmark-and-report",
    explanationMarkdown: `# Stats and a Cache Report

Stats are counts of cache events. This lesson counts sets, gets, hits, misses, evictions, and expirations. A hit means a read found a live value in memory. A miss means a read did not find a live value.

The key number is the hit rate. The hit rate says how many reads memory served, and how many reads fell through to the code behind the cache.

## Where the counters live

Keep the counters in the same struct as the map. Protect the counters with the same lock:

\`\`\`go
type Stats struct {
	Sets        int
	Gets        int
	Hits        int
	Misses      int
	Evictions   int
	Expirations int
}
\`\`\`

Do not use two separate locks. One lock for entries and one lock for counters can deadlock. Deadlock means each goroutine waits for a lock that the other goroutine holds. Someone must take the two locks in the other order. One lock is enough until a profile says otherwise.

For \`Gets\`: increment it once at the top of \`Get\`, before any branch. \`Hits\` and \`Misses\` are exclusive. Exclusive means each read counts in one of them, not both. So \`Hits + Misses\` must equal \`Gets\`. If the three numbers disagree, a branch returns without counting.

## How to compute the hit rate

\`\`\`go
total := c.stats.Hits + c.stats.Misses
rate := 0.0
if total > 0 {
	rate = float64(c.stats.Hits) / float64(total) * 100
}
\`\`\`

Guard the division. A cache that has served zero requests has no hit rate. \`0 / 0\` in floating point is \`NaN\`. \`NaN\` formats as \`NaN%\`. That output breaks a dashboard. Report \`0.0\` for "no data". It is not exact, but every reader understands it.

Format the rate with one decimal and a percent sign: \`%.1f%%\`. Two decimals suggests more precision than a sample of eight lookups has.

> **Why it matters:** The hit rate tells you if the cache earns its memory. A 20 percent rate on a big cache means you pay for storage and you still read from the database on four of every five requests.

## Evictions and expirations are different

Both remove an entry. Both look like a miss on the next read. They mean different things.

An eviction means the cache was too small. A valid key was deleted to make room. Raise the capacity or lower the ttl. An expiration means the entry reached its deadline. The cache did its job. The data was old. A rising eviction count is a sizing problem. A rising expiration count is usually normal traffic.

Count them apart. Then you can tell "we need more memory" apart from "this is working as designed".

> **Gotcha:** An expired entry found on a read is a miss, not a hit. It is also an expiration. Increment both counters. Never increment \`Hits\` for a value that you are about to delete.

## How to print the report

Every number in the report comes from counters. No number comes from map order. So the report is stable. Keep it stable. Add no timestamps. Add no durations. Add no "as of" line. You can compare two reports with diff. You can put the report in a test.

Print the report as one block. Print each group on one line as key equals value. A test compares the whole block. One wrong counter then fails the test at once.

The exercise runs a fixed script through a capacity-3 cache. It prints the trace and the report block.`,
    exercise: `Add the counters and the report. The report shows if the cache is worth its memory.

1. Add a \`Stats\` struct with \`Sets\`, \`Gets\`, \`Hits\`, \`Misses\`, \`Evictions\`, and \`Expirations\`.
2. Increment \`Gets\` once at the top of \`Get\`, then exactly one of \`Hits\` or \`Misses\`. Count an expired read as a miss and an expiration.
3. Increment \`Evictions\` in the trim loop and \`Sets\` at the top of \`Set\`.
4. Add \`Report() string\` printing \`sets\`/\`gets\`, \`hits\`/\`misses\`/\`hitrate\`, \`evictions\`/\`expirations\`, and \`keys\`, in that order.
5. Add \`Status(key) string\` returning \`"hit"\`, \`"miss"\`, or \`"miss expired"\`, and print \`get <key> <status>\` before each read.

Capacity is three. Set five keys, read six, and let one ttl expire.

\`\`\`
Expected output:
get user:1 hit
get user:2 miss
get user:5 miss expired
get user:4 hit
get user:1 hit
get user:9 miss
report
sets=5 gets=6
hits=3 misses=3 hitrate=50.0%
evictions=2 expirations=1
keys=2
\`\`\``,
    hints: [
      "Increment `Gets` before the map lookup. Increment `Misses` in each miss branch. Increment `Hits` only on the path that returns a value.",
      "In the expired branch, increment `Misses` and `Expirations` together. An expired read is both a miss and an expiration.",
      "In `Report`, build one string with `fmt.Sprintf` and `%.1f%%`. In `main`, print it with `fmt.Print`. The string already ends in a newline.",
    ],
    keyTakeaway:
      "Count each get once, then count it as a hit or a miss. Keep evictions apart from expirations. Evictions mean the cache is too small. Expirations mean the cache is working. A report from counters only is stable enough for a test.",
    starterCode: `package main

import (
	"container/list"
	"fmt"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type Stats struct {
	Sets        int
	Gets        int
	Hits        int
	Misses      int
	Evictions   int
	Expirations int
}

type entry struct {
	item Item
	elem *list.Element
}

type StatsCache struct {
	capacity int
	order    *list.List
	items    map[string]*entry
	now      func() time.Time
	stats    Stats
}

func NewStatsCache(capacity int, now func() time.Time) *StatsCache {
	return &StatsCache{
		capacity: capacity,
		order:    list.New(),
		items:    map[string]*entry{},
		now:      now,
	}
}

func (c *StatsCache) Set(key string, value []byte, ttl time.Duration) error {
	// TODO: count the set
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	if e, ok := c.items[key]; ok {
		e.item = it
		c.order.MoveToFront(e.elem)
		return nil
	}

	e := &entry{item: it}
	e.elem = c.order.PushFront(key)
	c.items[key] = e

	for c.order.Len() > c.capacity {
		back := c.order.Back()
		old := back.Value.(string)
		c.order.Remove(back)
		delete(c.items, old)
		// TODO: count the eviction
	}
	return nil
}

func (c *StatsCache) Get(key string) ([]byte, bool) {
	// TODO: count the get
	e, ok := c.items[key]
	if !ok {
		// TODO: count the miss
		return nil, false
	}
	if !e.item.ExpiresAt.IsZero() && !c.now().Before(e.item.ExpiresAt) {
		c.order.Remove(e.elem)
		delete(c.items, key)
		// TODO: count the miss and the expiration
		return nil, false
	}
	c.order.MoveToFront(e.elem)
	// TODO: count the hit
	return e.item.Value, true
}

func (c *StatsCache) Delete(key string) error {
	e, ok := c.items[key]
	if !ok {
		return nil
	}
	c.order.Remove(e.elem)
	delete(c.items, key)
	return nil
}

func (c *StatsCache) Len() int {
	return c.order.Len()
}

func (c *StatsCache) Status(key string) string {
	e, ok := c.items[key]
	if !ok {
		return "miss"
	}
	if !e.item.ExpiresAt.IsZero() && !c.now().Before(e.item.ExpiresAt) {
		return "miss expired"
	}
	return "hit"
}

func (c *StatsCache) Report() string {
	total := c.stats.Hits + c.stats.Misses
	rate := 0.0
	if total > 0 {
		rate = float64(c.stats.Hits) / float64(total) * 100
	}
	return fmt.Sprintf("sets=%d gets=%d\\nhits=%d misses=%d hitrate=%.1f%%\\nevictions=%d expirations=%d\\nkeys=%d\\n",
		c.stats.Sets, c.stats.Gets, c.stats.Hits, c.stats.Misses, rate,
		c.stats.Evictions, c.stats.Expirations, c.order.Len())
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewStatsCache(3, func() time.Time { return now })

	trace := func(key string) {
		status := c.Status(key)
		c.Get(key)
		fmt.Printf("get %s %s\\n", key, status)
	}

	c.Set("user:1", []byte("a"), 0)
	c.Set("user:2", []byte("b"), 0)
	c.Set("user:3", []byte("c"), 0)

	trace("user:1")
	c.Set("user:4", []byte("d"), 0)
	trace("user:2")
	c.Set("user:5", []byte("e"), 5*time.Second)
	now = now.Add(10 * time.Second)
	trace("user:5")
	trace("user:4")
	trace("user:1")
	trace("user:9")

	fmt.Println("report")
	fmt.Print(c.Report())
}
`,
    solutionCode: `package main

import (
	"container/list"
	"fmt"
	"time"
)

type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}

type Cache interface {
	Set(key string, value []byte, ttl time.Duration) error
	Get(key string) ([]byte, bool)
	Delete(key string) error
	Len() int
}

type Stats struct {
	Sets        int
	Gets        int
	Hits        int
	Misses      int
	Evictions   int
	Expirations int
}

type entry struct {
	item Item
	elem *list.Element
}

type StatsCache struct {
	capacity int
	order    *list.List
	items    map[string]*entry
	now      func() time.Time
	stats    Stats
}

func NewStatsCache(capacity int, now func() time.Time) *StatsCache {
	return &StatsCache{
		capacity: capacity,
		order:    list.New(),
		items:    map[string]*entry{},
		now:      now,
	}
}

func (c *StatsCache) Set(key string, value []byte, ttl time.Duration) error {
	c.stats.Sets++
	it := Item{Key: key, Value: append([]byte(nil), value...)}
	if ttl > 0 {
		it.ExpiresAt = c.now().Add(ttl)
	}
	if e, ok := c.items[key]; ok {
		e.item = it
		c.order.MoveToFront(e.elem)
		return nil
	}

	e := &entry{item: it}
	e.elem = c.order.PushFront(key)
	c.items[key] = e

	for c.order.Len() > c.capacity {
		back := c.order.Back()
		old := back.Value.(string)
		c.order.Remove(back)
		delete(c.items, old)
		c.stats.Evictions++
	}
	return nil
}

func (c *StatsCache) Get(key string) ([]byte, bool) {
	c.stats.Gets++
	e, ok := c.items[key]
	if !ok {
		c.stats.Misses++
		return nil, false
	}
	if !e.item.ExpiresAt.IsZero() && !c.now().Before(e.item.ExpiresAt) {
		c.order.Remove(e.elem)
		delete(c.items, key)
		c.stats.Misses++
		c.stats.Expirations++
		return nil, false
	}
	c.order.MoveToFront(e.elem)
	c.stats.Hits++
	return e.item.Value, true
}

func (c *StatsCache) Delete(key string) error {
	e, ok := c.items[key]
	if !ok {
		return nil
	}
	c.order.Remove(e.elem)
	delete(c.items, key)
	return nil
}

func (c *StatsCache) Len() int {
	return c.order.Len()
}

func (c *StatsCache) Status(key string) string {
	e, ok := c.items[key]
	if !ok {
		return "miss"
	}
	if !e.item.ExpiresAt.IsZero() && !c.now().Before(e.item.ExpiresAt) {
		return "miss expired"
	}
	return "hit"
}

func (c *StatsCache) Report() string {
	total := c.stats.Hits + c.stats.Misses
	rate := 0.0
	if total > 0 {
		rate = float64(c.stats.Hits) / float64(total) * 100
	}
	return fmt.Sprintf("sets=%d gets=%d\\nhits=%d misses=%d hitrate=%.1f%%\\nevictions=%d expirations=%d\\nkeys=%d\\n",
		c.stats.Sets, c.stats.Gets, c.stats.Hits, c.stats.Misses, rate,
		c.stats.Evictions, c.stats.Expirations, c.order.Len())
}

func main() {
	base := time.Date(2024, 3, 1, 12, 0, 0, 0, time.UTC)
	now := base
	c := NewStatsCache(3, func() time.Time { return now })

	trace := func(key string) {
		status := c.Status(key)
		c.Get(key)
		fmt.Printf("get %s %s\\n", key, status)
	}

	c.Set("user:1", []byte("a"), 0)
	c.Set("user:2", []byte("b"), 0)
	c.Set("user:3", []byte("c"), 0)

	trace("user:1")
	c.Set("user:4", []byte("d"), 0)
	trace("user:2")
	c.Set("user:5", []byte("e"), 5*time.Second)
	now = now.Add(10 * time.Second)
	trace("user:5")
	trace("user:4")
	trace("user:1")
	trace("user:9")

	fmt.Println("report")
	fmt.Print(c.Report())
}
`,
    tests: [
      {
        id: "t1",
        description: "Traces six lookups and prints the counter report",
        type: "stdout_exact",
        expected: `get user:1 hit
get user:2 miss
get user:5 miss expired
get user:4 hit
get user:1 hit
get user:9 miss
report
sets=5 gets=6
hits=3 misses=3 hitrate=50.0%
evictions=2 expirations=1
keys=2`,
      },
    ],
  },
];
