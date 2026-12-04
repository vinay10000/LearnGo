import type { Lesson } from "@/types/curriculum";

export const MODULE_35_LESSONS: Lesson[] = [
  {
    id: "35-01",
    moduleId: "35-build-an-in-memory-cache",
    title: "The Cache Contract",
    slug: "the-cache-contract",
    explanationMarkdown: `# The Cache Contract

A session lookup costs a database round trip. A rendered page costs a template pass. A rate limit counter costs nothing to compute but everything to lose. So you reach for a map, and within an hour three questions arrive: what do I get back when the key is gone, how do I know the value is stale, and how does the caller tell those two apart?

Get the contract right before you write the storage. Every lesson after this one keeps the same four methods, so a wrong shape here costs you the whole module.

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

## Get returns two values because a miss is normal

A cache miss is not a failure. It is the expected outcome the first time anyone asks for anything. So \`Get\` does not return an error. It returns \`([]byte, bool)\`, the same shape as \`v, ok := m[k]\`.

That bool forces the caller to deal with the empty case. If \`Get\` returned only a value, a missing key would hand back \`nil\` and the caller would happily send an empty response to a user.

> **Why it matters:** an interface that returns \`error\` for a miss pushes every caller into \`if err != nil\` branches that all mean the same thing. A bool says "not found" once and lets the caller decide whether that is worth logging.

## An expired entry is a miss, not a third return value

You have three states to think about: the key is there, the key was never there, and the key is there but too old to trust. The contract only reports two of them, because callers behave the same way for the last two. They recompute.

\`\`\`go
if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt) {
	return nil, false
}
\`\`\`

The zero time means "no deadline". \`now.Before(exp)\` is the exact test, so an entry is expired at the instant it reaches its deadline, not one tick later.

If you need the distinction for a log line, ask the concrete type. The interface stays small and the debugging detail stays out of the contract.

## Len counts entries, not live keys

\`Len\` returns \`len(c.items)\`. Nothing removes an expired item on a write, so a key that died an hour ago still occupies a slot. That is honest for now: this lesson only reads. Lesson 3 makes reads clean up after themselves, and lesson 5 adds a sweeper so the count converges without traffic.

## The caller owns the value

\`Set\` copies the incoming slice. Without the copy, a caller who reuses one buffer for every request would rewrite every stored value. The same rule runs the other way: return the stored slice, do not hand back a pointer into your map, and treat values as read-only.

Write the interface first, then a map behind it. When a later lesson adds shards or a linked list, the caller never notices.`,
    exercise: `You are writing the storage layer for a session service. The team agreed on the interface first, and your job is the map behind it.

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
      "The zero \`time.Time\` is the \"never expires\" marker, so test it with `it.ExpiresAt.IsZero()` before comparing anything.",
      "An entry is dead when `!c.now().Before(it.ExpiresAt)`, and `Set` only fills `ExpiresAt` when `ttl > 0`.",
      "Print from a helper: `value, _ := c.Get(key)`, then switch on `c.Status(key)` and print `hit <key> value=<v>` for a hit.",
    ],
    keyTakeaway:
      "A cache miss is a normal outcome, so `Get` returns `([]byte, bool)` and never an error. An expired entry reads as a miss, and the caller recomputes.",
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

One map with one mutex is correct and simple. It is also a single door into a room everyone wants to enter. At a few thousand reads a second the queue behind that mutex is the slowest part of your service, and adding CPU cores makes it worse, not better, because every core now waits on the same lock.

The fix is not a cleverer lock. It is more locks, each guarding a smaller map.

## One lock for everything is a queue

\`sync.RWMutex\` lets readers share, so read-heavy traffic already scales. The problem is writers. Every \`Set\` takes the write lock, and while it holds it no reader can enter, no matter which key they want. Two requests for different keys still fight, and they fight for no reason.

Split the keyspace into shards and they stop fighting. A write to \`user:1\` takes shard 3's lock. A read of \`post:9\` takes shard 2's lock. Neither waits.

## FNV-1a turns a key into a shard number

You need a hash that is fast, stable, and spreads keys evenly. FNV-1a is all three, and it lives in the standard library:

\`\`\`go
func shardFor(key string, n int) int {
	h := fnv.New32a()
	h.Write([]byte(key))
	return int(h.Sum32() % uint32(n))
}
\`\`\`

Two rules. Use the same function for reads and writes, or a key is stored in one shard and looked for in another. And never change the shard count on a live cache, because every key moves and every entry becomes unreachable.

## Two locks per shard, not one for the cache

\`\`\`go
type shard struct {
	mu    sync.RWMutex
	items map[string]Item
}
\`\`\`

Each shard owns its map and its lock. Nothing outside the shard touches either. \`Get\` takes \`RLock\`, \`Set\` and \`Delete\` take \`Lock\`, and \`Len\` walks the shards one at a time, taking each read lock in turn.

> **Rule of thumb:** a lock should protect the smallest thing that must stay consistent. One mutex per shard means four threads writing four different keys never meet.

## The tradeoff is uneven shards and a slower Len

Hashing is not balancing. With four shards and a handful of keys, one shard will hold more than another, and no hash fixes that. With a thousand keys the spread is close enough to even, which is the case that matters.

\`Len\` gets slower because it visits every shard, and it takes each lock separately, so it is a snapshot of four moments rather than one. That is fine for a metric and wrong for an invariant.

Print the shard for each key before you trust the design. If one shard takes most of your traffic, the hash is fine and your keys are not: a prefix like \`user:\` shared by millions of keys is exactly what FNV spreads well, while sequential keys with no prefix are not.

> **Gotcha:** \`h.Sum32()\` returns a \`uint32\`, so the modulo must use \`uint32(n)\` and the result must be converted back to \`int\` before indexing a slice. Mixing the two types is a compile error, and casting the wrong one overflows.

The interface does not change. The caller still sees four methods, and that is the point of starting with a contract.`,
    exercise: `Your cache is now behind an API gateway and the single mutex shows up as a flat line at the top of the latency chart. You are splitting it into four shards.

1. Define \`shard\` with a \`sync.RWMutex\` and a \`map[string]Item\`, and \`ShardedCache\` holding a slice of shards plus the injected clock.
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
      "Pick the shard once at the top of each method, then lock only that shard: `s := c.shards[shardFor(key, len(c.shards))]`.",
      "`h := fnv.New32a(); h.Write([]byte(key))` then `int(h.Sum32() % uint32(n))`, with the import `hash/fnv`.",
      "Use `wg.Add(1)` before each goroutine, `defer wg.Done()` inside it, and `wg.Wait()` before you print any totals.",
    ],
    keyTakeaway:
      "Pick the shard with a stable hash like FNV-1a and give every shard its own lock, so writes to different keys never wait on each other. Use the same hash for reads and writes.",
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

Sessions expire. Password reset tokens expire. The cached copy of a product page goes stale the moment someone edits the price. Without a time limit, your cache slowly turns into a database with worse queries, and every stale read looks like a bug in someone else's code.

The fix is one field and one comparison. The interesting part is where the cleanup happens.

## Expiry is a timestamp, not a timer

Do not start a \`time.AfterFunc\` per key. Ten thousand keys would mean ten thousand timers, and each one needs a closure that holds the key and finds the entry again. Instead, store the moment the entry dies:

\`\`\`go
type Item struct {
	Key       string
	Value     []byte
	ExpiresAt time.Time // zero means never
}
\`\`\`

A zero \`ExpiresAt\` means the entry never expires, which is why \`Set\` only fills it when the ttl is greater than zero. Comparing against a timestamp is one branch and needs no background goroutine.

## An expired read deletes the entry

The read path already checks the timestamp. While it is there, it may as well do the removal:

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

This is lazy expiry. Nothing runs on a schedule. The cost of the cleanup is paid by whoever asked for the dead key, and only for the keys that anyone still asks about. Keys nobody reads stay in memory forever, which is the price you pay for having no background work at all.

> **Gotcha:** delete the entry while you hold the write lock, not the read lock. If you take \`RLock\` for the lookup and then try to \`delete\`, you are mutating a map under a read lock, and the race detector will tell you so at the worst possible time.

## Time must be injected

Never call \`time.Now()\` inside \`Get\`. Take a function:

\`\`\`go
func NewMapCache(now func() time.Time) *MapCache
\`\`\`

Production passes \`time.Now\`. A test passes a closure over a variable it can move forward. Now a five minute ttl is testable in microseconds, and the test never sleeps. Every later lesson in this module keeps that seam, including the sweeper, which needs it even more.

## Len lies until someone looks

After the read above, \`Len\` drops by one. Before the read, it did not. So \`Len\` reports the number of entries the map holds, not the number of live keys. Those differ by however many dead keys nobody has touched.

That is not a bug to hide, it is a property to know. A dashboard that graphs \`Len\` will show a sawtooth: growth from writes, drops when old keys are read. If you need a true count, you need a sweeper, and that is the next lesson but one.

The practical rule: put the deadline in the data, check it on every read, and let the reader clean up. It costs one branch and removes an entire class of background machinery.`,
    exercise: `A login service keeps reset tokens in the cache for five minutes. Support reports that old tokens still resolve, and memory never drops after a busy hour.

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
      "Lazy expiry means the read path does the deleting, so \`Get\` needs a real lock around both the lookup and the `delete`.",
      "Guard the comparison with `if !it.ExpiresAt.IsZero() && !c.now().Before(it.ExpiresAt)` so entries without a deadline never expire.",
      "Call `delete(c.items, key)` immediately before `return nil, false` inside that branch.",
    ],
    keyTakeaway:
      "Store the deadline as a `time.Time`, treat the zero value as never, and delete the entry during the read that discovers it is dead. Inject the clock so tests never wait.",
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

A cache with no size limit is a memory leak that works. Traffic doubles, keys multiply, and one morning the process is killed by the kernel with no error in the log. You need a ceiling, and the moment you have a ceiling you need a rule for what to throw away.

Least recently used is the rule most systems pick. Throw away the key nobody has touched for the longest time, because a key touched a second ago is the one most likely to be asked for again.

## A map cannot tell you what is oldest

A map answers "is this key here" in constant time. It cannot answer "which key has gone untouched longest", because it keeps no order at all. Go randomises map iteration on purpose so you cannot even pretend.

So you keep two structures: a map for lookup, and a list for order. The map holds a pointer into the list, so a hit can jump straight to its node without scanning.

## container/list is the queue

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

## Get is a write

This is the part that surprises people. A read changes the order, because reading is what makes a key recent. So \`Get\` takes the write lock, not the read lock, and calls \`MoveToFront\`.

That kills the reader concurrency you gained in lesson 2. A sharded LRU needs a lock per shard and a list per shard, and \`Get\` still takes the exclusive lock on its shard. Honest tradeoff: an LRU is a read-write cache, not a read-mostly one.

> **Gotcha:** \`Set\` on a key that already exists must update the value and move the element, not push a second one. Push a duplicate and the map points at the new element while the old one sits in the list forever, and the cache grows past its limit while \`Len\` looks correct.

## Eviction happens after the insert

Do the insert, then trim:

\`\`\`go
for c.order.Len() > c.capacity {
	back := c.order.Back()
	old := back.Value.(string)
	c.order.Remove(back)
	delete(c.items, old)
}
\`\`\`

A \`for\` loop, not an \`if\`, so a capacity that shrank still converges. Print every eviction while you build this. The order is the only way to see whether the list and the map agree, and a silent eviction bug looks exactly like a cache that is working.

> **Rule of thumb:** when two structures must stay in sync, print the one that carries the invariant. For an LRU that is the list, front to back.`,
    exercise: `The product cache is now capped at three entries per pod. You need least recently used eviction and a way to prove the order is right.

1. Define \`entry\` with the \`Item\` and a \`*list.Element\`, and \`LRUCache\` with a capacity, a \`*list.List\`, a \`map[string]*entry\`, and the injected clock.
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
      "Keep the key string in `order.PushFront(key)` so the eviction loop can read `back.Value.(string)` and delete it from the map.",
      "On a hit, call `c.order.MoveToFront(e.elem)` before returning the value, and on an existing key call it after updating `e.item`.",
      "Evict with a loop: `for c.order.Len() > c.capacity { back := c.order.Back(); old := back.Value.(string); c.order.Remove(back); delete(c.items, old); fmt.Println(\"evict\", old) }`.",
    ],
    keyTakeaway:
      "An LRU needs a map for lookup and a list for order. A read is a write because it moves the key to the front, and eviction trims from the back after the insert.",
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

Lazy expiry has one hole. It only cleans up keys somebody asks for. A key that is written once, never read, and lives for five minutes stays in memory until the process restarts. Do that a few million times and the heap graph goes up and never comes down.

A sweeper closes the hole. It walks the whole cache on a schedule, deletes what is dead, and reports what it did.

## Lazy expiry leaves garbage

The two mechanisms do different jobs and you want both. Lazy expiry keeps a read correct: a dead key never returns a value, even if the sweeper has not run yet. The sweeper keeps the heap honest: dead keys leave even when nobody looks at them.

Neither one replaces the other. Remove the read check and you serve stale data between sweeps. Remove the sweeper and \`Len\` grows without bound.

## A tick channel, not a timer

The obvious version calls \`time.NewTicker\` inside the cache. That works, and it is untestable, because your test now waits on wall-clock time and a slow CI machine makes it flaky.

Take the channel as a parameter instead:

\`\`\`go
func (c *MapCache) Run(ctx context.Context, ticks <-chan time.Time)
\`\`\`

Production passes \`time.NewTicker(30 * time.Second).C\`. A test passes a plain channel and sends a value whenever it wants a sweep. The loop does not know or care where the ticks come from, and the test runs in microseconds.

> **Why it matters:** a background loop is the hardest part of a cache to test. Making the clock and the tick source parameters is the difference between a test that proves the sweep works and a test that sleeps for thirty seconds and still fails on a loaded machine.

## Cancel ends the loop, and the clock needs a lock

A goroutine with a \`for {}\` and no exit is a leak with extra steps. Every sweep loop needs two cases:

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

The \`select\` picks whichever case is ready. When the context is cancelled, the loop prints and returns, and the \`WaitGroup\` in \`main\` unblocks. Without the cancel case the program hangs on shutdown, and \`go test\` hangs with it.

The clock has the same problem. The sweeper reads it from a goroutine while \`main\` writes it. That is a data race, and it is invisible until you run with \`-race\`. Wrap the clock in a small type with its own mutex and pass \`clk.Now\` as the injected function. Advancing the time and sending a tick then becomes ordered: the write to the clock happens before the send, and the receive happens before the sweep.

## Sweep returns a number, not nothing

\`Sweep() (removed int, remaining int)\` gives the loop something to print, and it gives the caller a metric. It also forces you to hold the lock for the whole walk, which is correct: you are mutating the map, so the deletion and the count belong in one critical section.

> **Gotcha:** do not call \`c.Len()\` from inside \`Sweep\` while you hold the lock. \`Len\` takes the same lock and \`sync.Mutex\` is not reentrant, so the goroutine deadlocks against itself. Return the count from inside the critical section instead.`,
    exercise: `Sessions are piling up in the cache and nothing removes them. You are adding a sweeper that runs on a tick you control.

1. Add a \`sync.Mutex\` to \`MapCache\` and take it in every method.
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
      "The loop is `select` on `ctx.Done()` and `ticks`, with the cancel case printing `stopped` and returning before the tick case.",
      "In `Sweep`, take the lock once, range over the map, and `delete` every key where `!it.ExpiresAt.IsZero() && !now.Before(it.ExpiresAt)`.",
      "Return both numbers from inside the lock: `return removed, len(c.items)`, so the loop never calls `Len` while it holds the mutex.",
    ],
    keyTakeaway:
      "Take the tick channel and the clock as parameters so the sweep loop is testable, give it a cancel case so it can stop, and return the count from inside the lock instead of calling Len.",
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

A restart wipes the cache, and the next thousand requests all miss. That is usually fine, because a cache is allowed to be empty. It stops being fine when the cache holds state that is expensive to rebuild: a warm rate limit window, a rendered index page, a signed session that took three calls to assemble.

You are not building a database. You want a snapshot you can write on shutdown and read on boot, and you want it in one function.

## A snapshot is a list of live entries

Collect what is worth keeping, sort it, and encode it:

\`\`\`go
keys := make([]string, 0, len(c.items))
for k := range c.items {
	keys = append(keys, k)
}
sort.Strings(keys)
\`\`\`

Sorting is not for the reader. It is so two snapshots of the same state produce identical bytes, which makes the file diffable and the test stable. A map's iteration order is random by design, so without the sort the same cache gives you a different file each run.

Skip entries that are already dead when the snapshot is taken. Writing a corpse to disk just means the loader has to throw it away later.

## []byte becomes base64 in JSON

\`encoding/json\` treats \`[]byte\` as binary and encodes it as a base64 string. That is the right choice, because JSON has no byte type and arbitrary bytes are not valid UTF-8. The cost is that \`"ada"\` comes back as \`"YWRh"\` and the file is no longer readable by eye.

\`\`\`go
var buf bytes.Buffer
if err := json.NewEncoder(&buf).Encode(live); err != nil {
	return nil, err
}
\`\`\`

\`Encoder.Encode\` writes a trailing newline. \`Marshal\` does not. Pick one and be consistent, because the difference shows up in every test that compares output.

> **Gotcha:** \`json.NewEncoder(&buf).Encode\` appends to the buffer, it does not reset it. If you reuse one buffer across several snapshots you get every snapshot concatenated, and the decoder will read only the first one and stop.

## Time keeps moving while you are away

The snapshot stores \`ExpiresAt\` as an absolute timestamp, which is what you want. A ttl of thirty seconds is meaningless after a restart; a deadline of 12:00:30 is not.

So the loader must compare each entry against the clock it was given, not against the time the file was written:

\`\`\`go
if !it.ExpiresAt.IsZero() && !now().Before(it.ExpiresAt) {
	skipped++
	continue
}
\`\`\`

This is the same test as the read path, in a different place. A process that was down for an hour comes back with a cache that is correctly mostly empty, and the entries that survived are the ones that were meant to.

## Restore is a filter, not a copy

Count what you kept and what you dropped, and return both. That number is the only signal you get that a restore went wrong. A restore that silently loads zero entries looks exactly like a cold cache until someone notices the latency.

> **Rule of thumb:** every load path returns a count and an error. Silence is not success.

The exercise snapshots three entries, jumps the clock an hour, and restores. Two of the three are gone.`,
    exercise: `Your pods restart on every deploy and the rate limit window resets with them. You are adding a snapshot on shutdown and a restore on boot.

1. Keep the \`Item\` and \`Cache\` types, and add \`Snapshot() ([]byte, error)\` that collects live entries in key order and encodes them with \`encoding/json\` into a \`bytes.Buffer\`.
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
      "Build a sorted `[]string` of keys first, then append each live `Item` to a `[]Item` in that order so the JSON is stable.",
      "Encode with `var buf bytes.Buffer; json.NewEncoder(&buf).Encode(live)` and decode with `json.NewDecoder(bytes.NewReader(data)).Decode(&items)`.",
      "Count `skipped++` when `!it.ExpiresAt.IsZero() && !now().Before(it.ExpiresAt)`, and only add the rest to the new cache's map.",
    ],
    keyTakeaway:
      "Snapshot live entries in a stable key order and store absolute deadlines, then filter on load with the clock you were given. Return the restored and skipped counts so a silent failure is visible.",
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

You have a cache that works in Go. The next request is always the same: can I drive it from a shell, from a test script, from another language? The answer that costs the least is a line protocol. One command per line in, one reply per line out.

Redis settled this shape decades ago, and everyone already knows it. You do not need a new format, you need the same four verbs and the same reply conventions.

| Command | Form | Reply |
| :--- | :--- | :--- |
| \`SET\` | \`SET key value [EX seconds]\` | \`OK\` |
| \`GET\` | \`GET key\` | the value, or \`(nil)\` |
| \`DEL\` | \`DEL key\` | \`1\` if it existed, \`0\` if not |
| \`TTL\` | \`TTL key\` | seconds left, \`-1\` no deadline, \`-2\` missing |

## Parse once, then dispatch

\`strings.Fields\` splits on any run of spaces and drops empty pieces, which is exactly what a command line needs. No \`strings.Split(line, " ")\`, because that hands you empty arguments when the operator types two spaces.

\`\`\`go
fields := strings.Fields(line)
if len(fields) == 0 {
	return "(error) empty command"
}
cmd := strings.ToUpper(fields[0])
\`\`\`

Uppercase the command and leave the arguments alone. Keys and values are case sensitive; \`user:1\` and \`User:1\` are different entries. Then a \`switch\` on the command name, with one case per verb, keeps every reply in one place.

## Replies follow Redis conventions

\`(nil)\` is not a value and not an error. It is the protocol's way of saying the key is not there, and a client can check for it without parsing anything. \`TTL\` returns an integer, not a duration string, because clients do arithmetic on it.

\`\`\`go
left := it.ExpiresAt.Sub(c.now())
if left <= 0 {
	return -2
}
return int(left / time.Second)
\`\`\`

Truncation, not rounding. Redis reports whole seconds remaining, and an entry with 900 milliseconds left reads as \`0\`, which still means alive. \`-1\` for no deadline and \`-2\` for no key are separate on purpose: one means "this key is forever", the other means "this key is gone".

> **Rule of thumb:** errors are replies too. Prefix them with \`(error) \` and keep going. A protocol handler that panics or exits on a bad line is a server that one typo can kill.

## Arity is the first thing you check

Every command has an allowed argument count, and checking it before you touch the cache is what stops an index panic:

\`\`\`go
if len(fields) != 3 && len(fields) != 5 {
	return "(error) wrong number of arguments for 'set'"
}
\`\`\`

A \`SET\` with four fields is a client bug, and it should get a reply that names the command. The same check on \`GET\`, \`DEL\`, and \`TTL\` costs one line each and removes every "index out of range" from your logs.

\`DEL\` needs a little care. It reports whether the key existed, so ask before you delete:

\`\`\`go
_, existed := c.Get(key)
c.Delete(key)
\`\`\`

> **Gotcha:** if the key is expired but not yet swept, \`Get\` says no and \`TTL\` says \`-2\`, but the entry is still in the map. \`DEL\` returning \`0\` is correct, and the sweeper finishes the job.

## Echo the input while you build it

Printing \`> \` before each line makes the transcript readable and lets the test compare request and reply together. When the output is wrong you can see which command produced it.

The exercise runs ten lines through one cache and prints both sides.`,
    exercise: `The platform team wants to drive the cache from a shell script without writing Go. You are adding a line protocol with four verbs.

1. Write \`execute(c *MapCache, line string) string\` that splits with \`strings.Fields\`, uppercases the verb, and switches on it.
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
      "Check the argument count before indexing `fields`, so a short command returns an error instead of panicking.",
      "For `TTL`, compare `it.ExpiresAt` with `c.now()` and return `int(left / time.Second)`, with `-1` for a zero deadline and `-2` for a missing key.",
      "`DEL` needs `_, existed := c.Get(key)` before `c.Delete(key)` so it can return `1` or `0`.",
    ],
    keyTakeaway:
      "Parse with `strings.Fields`, uppercase the verb, check arity before indexing, and reply with the Redis conventions: `(nil)`, `1`/`0`, `-1`/`-2`, and `(error) ...`.",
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

A cache you cannot measure is a guess with a mutex. The question is never "does it work". It is "is it helping", and that has a number: of every lookup, how many were served from memory and how many fell through to the thing behind it.

The counter is four lines of code. The hard part is counting the right events in the right place.

## Counters live next to the data

Keep them in the same struct as the map, behind the same lock:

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

Two separate locks, one for entries and one for counters, is a deadlock waiting for someone to take them in the other order. One lock is enough until a profile says otherwise.

The rule for \`Gets\`: increment it once at the top of \`Get\`, before any branch. \`Hits\` and \`Misses\` are exclusive, so \`Hits + Misses\` must equal \`Gets\`. If those three numbers disagree, you have a branch that returns without counting.

## A hit rate without denominators is a lie

\`\`\`go
total := c.stats.Hits + c.stats.Misses
rate := 0.0
if total > 0 {
	rate = float64(c.stats.Hits) / float64(total) * 100
}
\`\`\`

Guard the division. A cache that has served zero requests has no hit rate, and \`0 / 0\` in floating point is \`NaN\`, which formats as \`NaN%\` and ruins the dashboard. Reporting \`0.0\` for "no data" is a small lie, but it is a lie every reader already understands.

Format with one decimal and a literal percent sign: \`%.1f%%\`. Two decimals suggests a precision a sample of eight lookups does not have.

> **Why it matters:** a hit rate is the only number that tells you whether the cache earns its memory. A 20 percent rate on a big cache means you are paying for storage and still hitting the database on four of every five requests.

## Evictions and expirations are different failures

They both remove an entry and they both look like a miss afterwards. They mean opposite things.

An eviction says the cache was too small: a key that was still valid got thrown out to make room. Raise the capacity or lower the ttl. An expiration says the entry reached its deadline: the cache was doing its job, and the data was simply old. A rising eviction count is a sizing problem. A rising expiration count is usually normal traffic.

Counting them separately is the difference between "we need more memory" and "this is working as designed".

> **Gotcha:** an expired entry found on a read is a miss, not a hit, and it is also an expiration. Increment both, and never increment \`Hits\` for a value you are about to throw away.

## The report must be identical every run

Every number in the report comes from counters, not from map order, so it is already stable. Keep it that way: no timestamps, no durations, no "as of" line. A report you can diff between two runs is a report you can put in a test.

Print it as one block, key equals value, one group per line. When a test compares the whole block, a single wrong counter fails loudly instead of hiding in prose.

The exercise runs a fixed script through a capacity-3 cache and prints the trace plus the block.`,
    exercise: `Your manager asks whether the cache is worth its memory. You are adding the counters and the report that answers it.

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
      "Increment `Gets` before the map lookup, then `Misses` in each miss branch and `Hits` only on the path that returns a value.",
      "For the expired branch, increment `Misses` and `Expirations` together, because an expired read is both.",
      "`Report` builds one string with `fmt.Sprintf` and `%.1f%%`, then `main` prints it with `fmt.Print`, since the string already ends in a newline.",
    ],
    keyTakeaway:
      "Count gets once, then exactly one of hits or misses, and keep evictions separate from expirations because one means the cache is too small and the other means it is working. A report built only from counters is stable enough to test.",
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
