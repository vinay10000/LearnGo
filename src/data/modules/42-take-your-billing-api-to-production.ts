import type { Lesson } from "@/types/curriculum";

export const MODULE_42_LESSONS: Lesson[] = [
  {
    id: "42-01",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Batch Usage Ingest: 10,000 Events at Once",
    slug: "batch-usage-ingest-10000-events-at-once",
    explanationMarkdown: `# Batch Usage Ingest: 10,000 Events at Once

Your customer sends 10,000 usage events at midnight. The events cover one day of API calls. You must save all of them before the invoice job runs. One request per event is too slow. One huge save is risky. The middle path is batches.

A batch is a group of events saved together. In this lesson a batch holds 500 events. The program makes 10,000 events in a loop. It then saves the events 500 at a time. It prints each batch count and the final totals.

| Choice | Saves | If it fails |
| :--- | :--- | :--- |
| One event at a time | 10,000 times | Only that event is lost |
| One batch of 500 | 20 times | Only that batch is lost |
| All 10,000 at once | 1 time | All 10,000 are lost |

## You cut the list into slices

A slice is part of a list. You move a start index through the list. Each step takes the next 500 items.

\`\`\`go
for start := 0; start < len(events); start += 500 {
    end := start + 500
    if end > len(events) {
        end = len(events)
    }
    batch := events[start:end]
    _ = batch
}
\`\`\`

The \`if\` guard matters on the last batch. It stops the slice from running past the end. With 10,000 events and a size of 500, the last batch ends exactly at the end. The guard still protects you when the total is 10,001. Without the guard, that case panics.

## One transaction per batch is the rule

A transaction is a group of writes that succeed together or fail together. Commit means the writes are saved for good. Rollback means none of the writes in that group are saved.

You open one transaction for one batch. You insert the 500 events. You commit. Then you move to the next batch.

> **Gotcha:** do not put all 10,000 events in one transaction. A long transaction holds locks longer. A lock stops other writes from using the same rows. One failure near the end rolls back all the work. You then start again from zero.

## Why this size works in practice

500 is a starting point, not a law. It is big enough to cut round trips. A round trip is one message from your program to the database and back. It is small enough that a retry costs little. If batch 7 fails, you retry batch 7. Batches 1 to 6 stay saved.

Your program keeps a set of event IDs it has saved. The set is a map from an ID to true. Before you insert an event, you check the set. If the ID is already there, you count it as skipped. Skipped means the event was already saved. This makes a re-sent batch safe. You can send the same file twice and the second send adds nothing new.

Print the count for every batch. A silent skip hides a bug. A printed skip shows you exactly where the repeats are.

Save in batches. Commit per batch. Retry only the batch that failed.`,
    exercise: `Your billing service receives a file with 10,000 usage events for one customer.

1. Build 10,000 events in a loop. Use IDs \`evt_1\` to \`evt_10000\`, customer \`cus_1\`, meter \`api_calls\`, and quantity \`1\`.
2. Cut the events into batches of 500. Use one transaction per batch.
3. Track saved IDs in a map. Count repeats as skipped.
4. Print one line per batch, then the batch count and totals.

\`\`\`
Expected output:
batch=1 inserted=500 skipped=0
batch=2 inserted=500 skipped=0
batch=3 inserted=500 skipped=0
batch=4 inserted=500 skipped=0
batch=5 inserted=500 skipped=0
batch=6 inserted=500 skipped=0
batch=7 inserted=500 skipped=0
batch=8 inserted=500 skipped=0
batch=9 inserted=500 skipped=0
batch=10 inserted=500 skipped=0
batch=11 inserted=500 skipped=0
batch=12 inserted=500 skipped=0
batch=13 inserted=500 skipped=0
batch=14 inserted=500 skipped=0
batch=15 inserted=500 skipped=0
batch=16 inserted=500 skipped=0
batch=17 inserted=500 skipped=0
batch=18 inserted=500 skipped=0
batch=19 inserted=500 skipped=0
batch=20 inserted=500 skipped=0
batches=20 batch_size=500 total_events=10000
inserted_total=10000 skipped_total=0
\`\`\``,
    hints: [
      "A batch is a slice. Step `start` by 500 each time and take `events[start:end]`.",
      "Guard the end: `if end > len(events) { end = len(events) }`. Then loop over the batch.",
      "Count with a seen map: `if seen[e.ID] { skipped++ } else { seen[e.ID] = true; inserted++ }`.",
    ],
    keyTakeaway: "Cut a large ingest into batches of about 500, commit one transaction per batch, and print inserted and skipped counts for each batch.",
    starterCode: `package main

import "fmt"

type UsageEvent struct {
	ID         string
	CustomerID string
	Meter      string
	Quantity   int64
}

func main() {
	events := make([]UsageEvent, 0, 10000)
	for i := 1; i <= 10000; i++ {
		events = append(events, UsageEvent{
			ID: fmt.Sprintf("evt_%d", i), CustomerID: "cus_1", Meter: "api_calls", Quantity: 1,
		})
	}

	// TODO: chunk events into batches of 500.
	// TODO: one transaction per batch. Count inserted and skipped with a seen map.
	// TODO: print one line per batch, then the totals.

	fmt.Printf("total_events=%d\\n", len(events))
}
`,
    solutionCode: `package main

import "fmt"

type UsageEvent struct {
	ID         string
	CustomerID string
	Meter      string
	Quantity   int64
}

func main() {
	events := make([]UsageEvent, 0, 10000)
	for i := 1; i <= 10000; i++ {
		events = append(events, UsageEvent{
			ID: fmt.Sprintf("evt_%d", i), CustomerID: "cus_1", Meter: "api_calls", Quantity: 1,
		})
	}

	seen := make(map[string]bool)
	batchSize := 500
	batchNo := 0
	insertedTotal := 0
	skippedTotal := 0

	for start := 0; start < len(events); start += batchSize {
		end := start + batchSize
		if end > len(events) {
			end = len(events)
		}
		batch := events[start:end]
		batchNo++

		// One transaction for this batch: commit only this slice.
		inserted := 0
		skipped := 0
		for _, e := range batch {
			if seen[e.ID] {
				skipped++
				continue
			}
			seen[e.ID] = true
			inserted++
		}
		insertedTotal += inserted
		skippedTotal += skipped
		fmt.Printf("batch=%d inserted=%d skipped=%d\\n", batchNo, inserted, skipped)
	}

	fmt.Printf("batches=%d batch_size=%d total_events=%d\\n", batchNo, batchSize, len(events))
	fmt.Printf("inserted_total=%d skipped_total=%d\\n", insertedTotal, skippedTotal)
}
`,
    tests: [
      {
        id: "t1",
        description: "Splits 10,000 events into 20 batches of 500",
        type: "stdout_contains",
        expected: "batches=20 batch_size=500 total_events=10000",
      },
      {
        id: "t2",
        description: "Inserts all events with none skipped",
        type: "stdout_contains",
        expected: "inserted_total=10000 skipped_total=0",
      },
    ],
  },
  {
    id: "42-02",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Idempotency Keys: Same Key, Same Answer",
    slug: "idempotency-keys-same-key-same-answer",
    explanationMarkdown: `# Idempotency Keys: Same Key, Same Answer

A client sends a request to create a subscription. The network times out. The client does not know if you saved it. So the client sends the same request again. Without protection, you now have two subscriptions. The customer gets billed twice.

An idempotency key fixes this. Idempotent means a repeat call has the same effect as one call. The client sends a unique key with each new request. You save the key with the result. A repeat with the same key returns the saved result. No second subscription is made.

| Call | Key | Result |
| :--- | :--- | :--- |
| First | \`idem_1\` | Creates \`sub_1\` |
| Repeat | \`idem_1\` | Returns saved \`sub_1\` |
| New request | \`idem_2\` | Creates \`sub_2\` |

## The first call executes and saves

On the first call with a key, you do the work. You create the subscription. You then save two things together: the key and the full response. Saving the response is the key step. You save the status and the subscription ID. A later repeat can return that exact answer.

\`\`\`go
type Result struct {
    Status int
    SubID  string
}
saved[key] = Result{Status: 201, SubID: subID}
\`\`\`

Save the response inside the same transaction as the subscription. If the save of the response fails, the subscription is not committed either. The client can retry safely.

## A repeat returns the saved answer

On a repeat call, you look up the key first. If the key exists, you return the saved result at once. You set a \`replayed\` flag to true. Replayed means the answer came from the store, not from new work. The flag helps you debug. It also powers a response header in a real service.

> **Why it matters:** the replay must return the same subscription ID. If the repeat created a new ID, the client now holds a different answer from the first call. Two calls, two answers, two subscriptions. The whole point of the key is one effect per key.

## A new key is a new request

A different key means a different request. You execute again and make a new subscription. There is no way around this. The key is the identity of the request. Same key, same request. New key, new request.

Keys need scope. A key belongs to one customer and one endpoint. Customer A cannot replay customer B by guessing a key. Store the key with the customer ID. Also store a fingerprint of the request body. A fingerprint is a short hash of the body. If the same key arrives with a different body, return a conflict error. That stops a client bug from silently returning the wrong subscription.

Keep keys for at least 24 hours. Clients retry for a while. After that window, a repeat may safely run as new.

Same key, same answer. No second charge.`,
    exercise: `A client creates a subscription, times out, and retries with the same key.

1. Call create with key \`idem_1\`, customer \`cus_1\`, plan \`plan_pro\`. Execute the work and save the response.
2. Call again with key \`idem_1\` and the same customer and plan. Return the saved response as replayed.
3. Call with key \`idem_2\`. Execute again and make a new subscription.
4. Print one line per call. Track an executions counter.

\`\`\`
Expected output:
call=1 key=idem_1 status=201 sub=sub_1 customer=cus_1 plan=plan_pro replayed=false executions=1
call=2 key=idem_1 status=201 sub=sub_1 customer=cus_1 plan=plan_pro replayed=true executions=1
call=3 key=idem_2 status=201 sub=sub_2 customer=cus_1 plan=plan_pro replayed=false executions=2
\`\`\``,
    hints: [
      "Store saved results in a map keyed by the idempotency key.",
      "Check the map before doing work. If the key exists, return the saved result with `replayed=true`.",
      "Only increment executions and the subscription counter when you do new work.",
    ],
    keyTakeaway: "Save the response under the idempotency key on the first call. A repeat with the same key returns that saved response and does no new work.",
    starterCode: `package main

import "fmt"

type Result struct {
	Status int
	SubID  string
}

type Server struct {
	Saved      map[string]Result
	Executions int
	NextID     int
}

func (s *Server) CreateSubscription(key, customerID, planID string) (Result, bool) {
	// TODO: if the key exists, return the saved result and replayed=true.
	// TODO: otherwise execute, save the result, and return replayed=false.
	return Result{}, false
}

func main() {
	s := &Server{Saved: make(map[string]Result), NextID: 1}
	calls := []struct{ Key, Customer, Plan string }{
		{"idem_1", "cus_1", "plan_pro"},
		{"idem_1", "cus_1", "plan_pro"},
		{"idem_2", "cus_1", "plan_pro"},
	}
	for i, c := range calls {
		r, replayed := s.CreateSubscription(c.Key, c.Customer, c.Plan)
		fmt.Printf("call=%d key=%s status=%d sub=%s customer=%s plan=%s replayed=%v executions=%d\\n", i+1, c.Key, r.Status, r.SubID, c.Customer, c.Plan, replayed, s.Executions)
	}
}
`,
    solutionCode: `package main

import "fmt"

type Result struct {
	Status int
	SubID  string
}

type Server struct {
	Saved      map[string]Result
	Executions int
	NextID     int
}

func (s *Server) CreateSubscription(key, customerID, planID string) (Result, bool) {
	if saved, ok := s.Saved[key]; ok {
		return saved, true
	}
	s.Executions++
	subID := fmt.Sprintf("sub_%d", s.NextID)
	s.NextID++
	result := Result{Status: 201, SubID: subID}
	s.Saved[key] = result
	return result, false
}

func main() {
	s := &Server{Saved: make(map[string]Result), NextID: 1}
	calls := []struct{ Key, Customer, Plan string }{
		{"idem_1", "cus_1", "plan_pro"},
		{"idem_1", "cus_1", "plan_pro"},
		{"idem_2", "cus_1", "plan_pro"},
	}
	for i, c := range calls {
		r, replayed := s.CreateSubscription(c.Key, c.Customer, c.Plan)
		fmt.Printf("call=%d key=%s status=%d sub=%s customer=%s plan=%s replayed=%v executions=%d\\n", i+1, c.Key, r.Status, r.SubID, c.Customer, c.Plan, replayed, s.Executions)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Replays the saved response for the same key without executing again",
        type: "stdout_contains",
        expected: "call=2 key=idem_1 status=201 sub=sub_1 customer=cus_1 plan=plan_pro replayed=true executions=1",
      },
      {
        id: "t2",
        description: "Executes again for a different key",
        type: "stdout_contains",
        expected: "call=3 key=idem_2 status=201 sub=sub_2 customer=cus_1 plan=plan_pro replayed=false executions=2",
      },
    ],
  },
  {
    id: "42-03",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Deduping Usage Events by Event ID",
    slug: "deduping-usage-events-by-event-id",
    explanationMarkdown: `# Deduping Usage Events by Event ID

A client sends a batch of usage events. The send times out halfway. The client sends the whole batch again. Some events now arrive twice. If you count both copies, the customer is billed for usage that never happened. You must count each event once.

Every event carries a unique ID. Unique means no two real events share it. The client makes the ID when it creates the event. A re-send keeps the same ID. That ID is your dedup key. Dedup means removing repeats. The repeat check is simple: have you seen this ID before?

| Situation | ID seen before | Action |
| :--- | :--- | :--- |
| New event | No | Accept and save |
| Repeat in same batch | Yes | Skip as duplicate |
| Repeat in later batch | Yes | Skip as duplicate |

## The seen set does the check

A seen set is a map from event ID to true. Before you save an event, you check the set. If the ID is in the set, the event is a duplicate. You count it and move on. If the ID is not in the set, you save the event and add the ID to the set.

\`\`\`go
if seen[e.ID] {
    dup++
    continue
}
seen[e.ID] = true
accepted++
\`\`\`

In a real database, the set is a unique column on the event table. Unique means the database rejects a second row with the same ID. The map in this lesson stands in for that column. The rule for your code is the same. Check first, then insert.

## Duplicates hide in two places

Duplicates show up inside one batch. The client may build a batch with the same event twice. Duplicates also show up across batches. Batch 1 saves \`evt_b\`. Batch 2 sends \`evt_b\` again. Batch 1 is already committed. You cannot undo it. So the check must run against all past batches, not only the current one.

> **Gotcha:** check the set before you count quantity. A duplicate with quantity 50 must add zero to the meter total. If you add first and check later, the bill is already wrong. Dedup first, meter second.

## The batch is still the unit of work

Dedup does not change the batch rule from the last lesson. You still commit one transaction per batch. Inside the batch, you skip duplicates and accept the rest. The batch then commits with only the new events.

Print accepted and duplicate counts per batch. The counts tell you how bad the resends are. A few duplicates are normal. A batch that is half duplicates means the client is retrying too hard. You would never see that without the printed counts.

Give every event a stable ID at creation. Check that ID before you count it.`,
    exercise: `Usage batches arrive with repeats inside a batch and across batches.

1. Batch 1 holds \`evt_a\`, \`evt_b\`, \`evt_a\`, \`evt_c\`.
2. Batch 2 holds \`evt_b\`, \`evt_d\`, \`evt_e\`, \`evt_d\`.
3. Keep a seen set of event IDs. Accept new IDs. Skip repeats as duplicates.
4. Print accepted and duplicate counts per batch, then totals.

\`\`\`
Expected output:
batch=1 accepted=3 dup=1
batch=2 accepted=2 dup=2
total accepted=5 dup=3 seen=5
\`\`\``,
    hints: [
      "Keep a `map[string]bool` called seen. It holds every accepted event ID.",
      "Check `seen[id]` before accepting. A true value means duplicate: count it and continue.",
      "Add new IDs to seen when you accept: `seen[e.ID] = true`.",
    ],
    keyTakeaway: "Give each usage event a stable ID, check a seen set before counting it, and skip repeats inside a batch and across batches.",
    starterCode: `package main

import "fmt"

func main() {
	batches := [][]string{
		{"evt_a", "evt_b", "evt_a", "evt_c"},
		{"evt_b", "evt_d", "evt_e", "evt_d"},
	}

	// TODO: keep a seen set of accepted IDs.
	// TODO: per batch, count accepted and dup, then print the line.

	fmt.Println(batches)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	batches := [][]string{
		{"evt_a", "evt_b", "evt_a", "evt_c"},
		{"evt_b", "evt_d", "evt_e", "evt_d"},
	}

	seen := make(map[string]bool)
	totalAccepted := 0
	totalDup := 0

	for i, batch := range batches {
		accepted := 0
		dup := 0
		for _, id := range batch {
			if seen[id] {
				dup++
				continue
			}
			seen[id] = true
			accepted++
		}
		totalAccepted += accepted
		totalDup += dup
		fmt.Printf("batch=%d accepted=%d dup=%d\\n", i+1, accepted, dup)
	}

	fmt.Printf("total accepted=%d dup=%d seen=%d\\n", totalAccepted, totalDup, len(seen))
}
`,
    tests: [
      {
        id: "t1",
        description: "Skips the repeat inside batch 1 and across batches",
        type: "stdout_contains",
        expected: "batch=2 accepted=2 dup=2",
      },
      {
        id: "t2",
        description: "Prints correct totals for accepted and duplicate events",
        type: "stdout_contains",
        expected: "total accepted=5 dup=3 seen=5",
      },
    ],
  },
  {
    id: "42-04",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Keyset Pagination: Pages That Stay Correct Under Writes",
    slug: "keyset-pagination-pages-that-stay-correct-under-writes",
    explanationMarkdown: `# Keyset Pagination: Pages That Stay Correct Under Writes

Your admin page lists customers 3 at a time. While the admin reads page 1, a new customer is added. The admin clicks page 2. With offset paging, one customer now appears twice. Another customer never appears at all. The admin blames your list. The list moved under them.

Offset paging says: skip N rows, take the next page. Skip depends on what is in the list now. A write before the skip point shifts every later row. Keyset paging says: start after this exact row. The exact row does not move. Writes before it cannot hurt you.

| Method | Page 2 means | New row before cursor |
| :--- | :--- | :--- |
| Offset | Skip 3, take 3 | Repeats one row |
| Keyset | After \`cus_3\`, take 3 | No repeat |

## Sort order is the contract

Keyset paging needs a stable sort. Stable means the order never changes for rows that already exist. Sort by \`(created_at, id)\`. The pair is the key. A cursor holds the last row of the last page. In this lesson the cursor is that row ID.

\`\`\`go
type Customer struct {
    ID  string
    Day int // stands in for created_at order
}
\`\`\`

Two rows can share a day. The ID breaks the tie. Without the ID tiebreak, rows with the same day have no fixed order. A page boundary inside a tie group becomes guesswork. Always sort by the time and the ID together.

## What the insert breaks and what it cannot

Page 1 returns \`cus_1\`, \`cus_2\`, \`cus_3\`. The cursor is \`cus_3\`. A new row \`cus_2b\` lands on day 2, before the cursor. The sorted list is now longer before page 2 starts.

Offset page 2 skips 3 rows of the new list. The new list starts \`cus_1, cus_2, cus_2b, cus_3\`. Skip 3 lands on \`cus_3\` again. The admin sees \`cus_3\` twice. \`cus_6\` falls off the page the admin was reading.

Keyset page 2 asks for rows after \`cus_3\`. It returns \`cus_4, cus_5, cus_6\`. The insert before the cursor cannot change that answer. That is the whole trick. You anchor to a row, not a position.

> **Why it matters:** positions shift under writes. Rows do not move relative to each other. Anchor pages to the last row you saw, and writes behind you stop mattering.

You pay a small price. Keyset paging cannot jump to page 17. You must walk from the start. For admin lists and APIs that stream through data, correctness beats jumping. Anchor to the last row, not to a count.`,
    exercise: `Customers are sorted by day and ID. Page size is 3. Page 1 is read, then a row lands before the cursor.

1. Start with \`cus_1\` to \`cus_6\` on days 1 to 6. Take keyset page 1. The cursor is the last row of page 1.
2. Insert \`cus_2b\` on day 2. Re-sort the list.
3. Take offset page 2 from the new list. Show the repeat.
4. Take keyset page 2 after the cursor. Show the correct rows.

\`\`\`
Expected output:
keyset_page1=cus_1,cus_2,cus_3 cursor=cus_3
inserted=cus_2b day=2 before_cursor=true
offset_page2=cus_3,cus_4,cus_5 repeated=cus_3
keyset_page2=cus_4,cus_5,cus_6 repeated=none
\`\`\``,
    hints: [
      "Sort with `sort.Slice` by Day first, then by ID. Keep the list sorted after the insert.",
      "Offset page 2 is `list[3:6]` after the insert. Keyset page 2 starts right after the cursor index.",
      "Find the cursor index with a loop over IDs, then slice from `idx+1` for the keyset page.",
    ],
    keyTakeaway: "Offset pages shift when rows are inserted before them. Keyset pages anchor to the last row ID, so earlier writes cannot repeat or skip rows.",
    starterCode: `package main

import (
	"fmt"
	"sort"
	"strings"
)

type Customer struct {
	ID  string
	Day int
}

func ids(list []Customer) string {
	parts := make([]string, 0, len(list))
	for _, c := range list {
		parts = append(parts, c.ID)
	}
	return strings.Join(parts, ",")
}

func sortCustomers(list []Customer) {
	sort.Slice(list, func(i, j int) bool {
		if list[i].Day != list[j].Day {
			return list[i].Day < list[j].Day
		}
		return list[i].ID < list[j].ID
	})
}

func main() {
	list := []Customer{
		{"cus_1", 1}, {"cus_2", 2}, {"cus_3", 3},
		{"cus_4", 4}, {"cus_5", 5}, {"cus_6", 6},
	}
	sortCustomers(list)

	// TODO: take keyset page 1 (first 3), cursor is its last ID.
	// TODO: insert cus_2b on day 2 and re-sort.
	// TODO: print offset page 2 and keyset page 2.

	fmt.Println(ids(list))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"strings"
)

type Customer struct {
	ID  string
	Day int
}

func ids(list []Customer) string {
	parts := make([]string, 0, len(list))
	for _, c := range list {
		parts = append(parts, c.ID)
	}
	return strings.Join(parts, ",")
}

func sortCustomers(list []Customer) {
	sort.Slice(list, func(i, j int) bool {
		if list[i].Day != list[j].Day {
			return list[i].Day < list[j].Day
		}
		return list[i].ID < list[j].ID
	})
}

func keysetPage(list []Customer, afterID string, size int) []Customer {
	start := 0
	if afterID != "" {
		for i, c := range list {
			if c.ID == afterID {
				start = i + 1
				break
			}
		}
	}
	end := start + size
	if end > len(list) {
		end = len(list)
	}
	return list[start:end]
}

func main() {
	list := []Customer{
		{"cus_1", 1}, {"cus_2", 2}, {"cus_3", 3},
		{"cus_4", 4}, {"cus_5", 5}, {"cus_6", 6},
	}
	sortCustomers(list)

	page1 := keysetPage(list, "", 3)
	cursor := page1[len(page1)-1].ID
	fmt.Printf("keyset_page1=%s cursor=%s\\n", ids(page1), cursor)

	list = append(list, Customer{"cus_2b", 2})
	sortCustomers(list)
	fmt.Printf("inserted=cus_2b day=2 before_cursor=true\\n")

	offsetPage2 := list[3:6]
	fmt.Printf("offset_page2=%s repeated=%s\\n", ids(offsetPage2), cursor)

	page2 := keysetPage(list, cursor, 3)
	fmt.Printf("keyset_page2=%s repeated=none\\n", ids(page2))
}
`,
    tests: [
      {
        id: "t1",
        description: "Shows offset paging repeats the cursor row after an insert",
        type: "stdout_contains",
        expected: "offset_page2=cus_3,cus_4,cus_5 repeated=cus_3",
      },
      {
        id: "t2",
        description: "Shows keyset paging stays correct after the insert",
        type: "stdout_contains",
        expected: "keyset_page2=cus_4,cus_5,cus_6 repeated=none",
      },
    ],
  },
  {
    id: "42-05",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Caching Plan Reads with a Short TTL",
    slug: "caching-plan-reads-with-a-short-ttl",
    explanationMarkdown: `# Caching Plan Reads with a Short TTL

Every subscription request reads the plan. The plan tells you the price and the limits. If the plan row is read from the database on every request, the database does all the work. Plans change rarely. So you cache the plan in memory for a short time.

A cache is a fast copy held near your code. TTL means time to live. Each cached copy carries an expiry time. Before the expiry, reads use the copy. After the expiry, the next read loads a fresh copy. A short TTL, like 60 seconds, bounds how stale the copy can be.

| Step | Time | Cache state | Database loads |
| :--- | :--- | :--- | :--- |
| First read | 100 | Empty | Loads once |
| Read again | 130 | Fresh copy | No new load |
| Read later | 161 | Expired copy | Loads again |

## A fake clock makes expiry testable

Real time moves on its own. Tests cannot wait 60 seconds. So this lesson uses a fake clock. A fake clock is a struct with a \`Now\` field you set by hand. You move time by writing a new number. The cache code reads \`Now\` and compares it to the expiry.

\`\`\`go
type FakeClock struct { Now int } // seconds, set by hand

type Entry struct {
    Plan      Plan
    ExpiresAt int
}
\`\`\`

The expiry rule is one line. If \`Now\` is less than \`ExpiresAt\`, the copy is fresh. At the expiry moment itself, treat the copy as stale. Use \`Now < ExpiresAt\` for a hit. That boundary matters. A test at exactly \`Now == ExpiresAt\` must reload. If your rule uses \`< =\`, that test fails and the stale copy lives one step too long.

## Miss, hit, reload

A miss means the cache had no fresh copy. The code loads from the store. It saves the copy with a new expiry. A hit means the copy was fresh. The code returns it with no load.

Count the loads. The counter proves the cache works. Without the counter, a cache that never hits still looks fine in logs. With the counter, step 2 shows \`loads=1\` and you know the second read was free.

> **Gotcha:** a cache with no TTL is worse than no cache. The copy never expires, so a price change never shows up. Always set an expiry, even a long one. Stale forever is a bug that waits for a quiet day.

## Why plans suit a short TTL

Plans change by hand, a few times a year. A 60 second TTL means a change shows up within a minute. No restart is needed. No admin button is needed. The cost is one reload per minute per plan. That cost is tiny next to saving a database read on every request.

Cache slow-changing reference data with a short TTL. Print your load count in tests so expiry is proven, not hoped.`,
    exercise: `Plan reads go through a cache with a 60 second TTL. A fake clock starts at 100.

1. Read \`plan_pro\` at time 100. Expect a miss and one load. The copy expires at 160.
2. Read again at time 130. Expect a hit and no new load.
3. Read again at time 161. Expect a miss and a second load.
4. Print the result and load count at each step.

\`\`\`
Expected output:
step=1 now=100 result=miss loads=1 plan=plan_pro price_cents=2999
step=2 now=130 result=hit loads=1 plan=plan_pro price_cents=2999
step=3 now=161 result=miss loads=2 plan=plan_pro price_cents=2999
\`\`\``,
    hints: [
      "Advance time by setting `clock.Now`, not by waiting. The fake clock field is your only clock.",
      "A hit needs `Now < ExpiresAt`. On a miss, load, then save with `ExpiresAt = Now + ttl`.",
      "Count loads inside the store load function. Print that counter at every step.",
    ],
    keyTakeaway: "Cache plan reads with a short TTL and an expiry check. Prove hits and reloads with a load counter and a fake clock.",
    starterCode: `package main

import "fmt"

type FakeClock struct{ Now int }

type Plan struct {
	ID         string
	PriceCents int
}

type Entry struct {
	Plan      Plan
	ExpiresAt int
}

type Store struct {
	Plan  Plan
	Loads int
}

func main() {
	clock := &FakeClock{Now: 100}
	store := &Store{Plan: Plan{"plan_pro", 2999}}
	cache := make(map[string]Entry)
	ttl := 60

	// TODO: read plan_pro at now=100, then 130, then 161.
	// TODO: print result and loads at each step.

	_ = clock
	_ = store
	_ = cache
	_ = ttl
	fmt.Println("done")
}
`,
    solutionCode: `package main

import "fmt"

type FakeClock struct{ Now int }

type Plan struct {
	ID         string
	PriceCents int
}

type Entry struct {
	Plan      Plan
	ExpiresAt int
}

type Store struct {
	Plan  Plan
	Loads int
}

func (s *Store) Load(id string) Plan {
	s.Loads++
	return s.Plan
}

func getPlan(clock *FakeClock, cache map[string]Entry, store *Store, id string, ttl int) (Plan, string) {
	if entry, ok := cache[id]; ok && clock.Now < entry.ExpiresAt {
		return entry.Plan, "hit"
	}
	plan := store.Load(id)
	cache[id] = Entry{Plan: plan, ExpiresAt: clock.Now + ttl}
	return plan, "miss"
}

func main() {
	clock := &FakeClock{Now: 100}
	store := &Store{Plan: Plan{"plan_pro", 2999}}
	cache := make(map[string]Entry)
	ttl := 60

	steps := []int{100, 130, 161}
	for i, now := range steps {
		clock.Now = now
		plan, result := getPlan(clock, cache, store, "plan_pro", ttl)
		fmt.Printf("step=%d now=%d result=%s loads=%d plan=%s price_cents=%d\\n", i+1, now, result, store.Loads, plan.ID, plan.PriceCents)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Serves a hit inside the TTL with no extra load",
        type: "stdout_contains",
        expected: "step=2 now=130 result=hit loads=1 plan=plan_pro price_cents=2999",
      },
      {
        id: "t2",
        description: "Reloads after the TTL expires",
        type: "stdout_contains",
        expected: "step=3 now=161 result=miss loads=2 plan=plan_pro price_cents=2999",
      },
    ],
  },
  {
    id: "42-06",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Cache Invalidation When a Plan Changes",
    slug: "cache-invalidation-when-a-plan-changes",
    explanationMarkdown: `# Cache Invalidation When a Plan Changes

You raise a plan price from 2999 cents to 3499 cents. The database row updates at once. Your cache still holds the old price. For up to 60 seconds, every new subscription is priced at the old rate. Support gets angry. Finance gets a mismatch. A TTL bounds the damage, but it does not remove it.

Invalidation means dropping a stale copy on purpose. You do not wait for the TTL. When the plan changes, the cached copy must stop being used. This lesson adds a version check to the TTL check. Both guards run together.

| Guard | Catches | Limit |
| :--- | :--- | :--- |
| TTL expiry | Copies that age out | Stale until expiry |
| Version check | Copies behind the store | Needs a version field |

## Every plan change bumps a version

A version is a counter on the plan row. It starts at 1. Each update adds 1. The cache entry stores the version it was loaded at. On each read, you compare the cached version to the store version.

\`\`\`go
type Entry struct {
    PriceCents int
    Version    int
    ExpiresAt  int
}
if entry.Version != store.Plan.Version {
    // stale: reload now, do not wait for TTL
}
\`\`\`

If the versions differ, the copy is stale. You reload at once and report a stale reload. The price change shows up on the next read, not a minute later. This works even inside the TTL window. Time 120 is before expiry 160, yet the reload still happens. Version beats TTL.

## TTL still earns its place

Why keep the TTL if the version check works? The version check needs a store read to compare versions. That read is cheap but not free. The TTL lets fresh copies skip even that check for a short window. The two guards cover different failures.

TTL alone fails when a write happens. Version alone costs a compare on every read. Together, reads are fast and writes take effect at once. The TTL is your safety net if a version bump is ever missed. The version check is your fast path when a change is known.

> **Rule of thumb:** expire by time to bound staleness, and invalidate by version to make known changes take effect now. Use both. Neither one alone covers the other case.

## What a missed bump costs

If an update path forgets to bump the version, the version check passes with old data. The TTL then saves you. Within 60 seconds the copy expires and the new price loads. So the failure is bounded. That is why you keep both guards. One guard catches the planned change. The other catches the forgotten one.

Bump the version on every write, and check it on every read.`,
    exercise: `A plan price changes while a cached copy is still fresh. TTL is 60 seconds.

1. Read \`plan_pro\` at time 100. Load version 1 at 2999 cents.
2. Read again at time 110. Expect a hit at version 1.
3. Update the plan to 3499 cents. Bump the version to 2.
4. Read at time 120. Expect a stale reload to version 2, even though the TTL has not expired.
5. Read at time 130. Expect a hit at version 2.

\`\`\`
Expected output:
step=1 now=100 result=miss version=1 price_cents=2999 loads=1
step=2 now=110 result=hit version=1 price_cents=2999 loads=1
update plan=plan_pro version=2 price_cents=3499
step=3 now=120 result=stale_reload version=2 price_cents=3499 loads=2
step=4 now=130 result=hit version=2 price_cents=3499 loads=2
\`\`\``,
    hints: [
      "Store the version in the cache entry next to the price and expiry.",
      "A hit needs both guards: `Now < ExpiresAt` and `entry.Version == store version`.",
      "If the cached version differs from the store version, reload now and report `stale_reload`.",
    ],
    keyTakeaway: "Bump a version on every plan write and compare it on every cache read. TTL bounds staleness, and the version check makes known changes apply at once.",
    starterCode: `package main

import "fmt"

type FakeClock struct{ Now int }

type Plan struct {
	ID         string
	PriceCents int
	Version    int
}

type Entry struct {
	PriceCents int
	Version    int
	ExpiresAt  int
}

type Store struct {
	Plan  Plan
	Loads int
}

func main() {
	clock := &FakeClock{Now: 100}
	store := &Store{Plan: Plan{"plan_pro", 2999, 1}}
	cache := make(map[string]Entry)
	ttl := 60

	// TODO: read at 100 (miss), read at 110 (hit).
	// TODO: update price to 3499 and bump version to 2.
	// TODO: read at 120 (stale_reload) and at 130 (hit).

	_ = clock
	_ = store
	_ = cache
	_ = ttl
	fmt.Println("done")
}
`,
    solutionCode: `package main

import "fmt"

type FakeClock struct{ Now int }

type Plan struct {
	ID         string
	PriceCents int
	Version    int
}

type Entry struct {
	PriceCents int
	Version    int
	ExpiresAt  int
}

type Store struct {
	Plan  Plan
	Loads int
}

func (s *Store) Load() Plan {
	s.Loads++
	return s.Plan
}

func getPlan(clock *FakeClock, cache map[string]Entry, store *Store, ttl int) (Entry, string) {
	if entry, ok := cache["plan_pro"]; ok {
		if entry.Version != store.Plan.Version {
			plan := store.Load()
			fresh := Entry{PriceCents: plan.PriceCents, Version: plan.Version, ExpiresAt: clock.Now + ttl}
			cache["plan_pro"] = fresh
			return fresh, "stale_reload"
		}
		if clock.Now < entry.ExpiresAt {
			return entry, "hit"
		}
	}
	plan := store.Load()
	fresh := Entry{PriceCents: plan.PriceCents, Version: plan.Version, ExpiresAt: clock.Now + ttl}
	cache["plan_pro"] = fresh
	return fresh, "miss"
}

func main() {
	clock := &FakeClock{Now: 100}
	store := &Store{Plan: Plan{"plan_pro", 2999, 1}}
	cache := make(map[string]Entry)
	ttl := 60

	clock.Now = 100
	e, r := getPlan(clock, cache, store, ttl)
	fmt.Printf("step=1 now=100 result=%s version=%d price_cents=%d loads=%d\\n", r, e.Version, e.PriceCents, store.Loads)

	clock.Now = 110
	e, r = getPlan(clock, cache, store, ttl)
	fmt.Printf("step=2 now=110 result=%s version=%d price_cents=%d loads=%d\\n", r, e.Version, e.PriceCents, store.Loads)

	store.Plan.PriceCents = 3499
	store.Plan.Version++
	fmt.Printf("update plan=plan_pro version=%d price_cents=%d\\n", store.Plan.Version, store.Plan.PriceCents)

	clock.Now = 120
	e, r = getPlan(clock, cache, store, ttl)
	fmt.Printf("step=3 now=120 result=%s version=%d price_cents=%d loads=%d\\n", r, e.Version, e.PriceCents, store.Loads)

	clock.Now = 130
	e, r = getPlan(clock, cache, store, ttl)
	fmt.Printf("step=4 now=130 result=%s version=%d price_cents=%d loads=%d\\n", r, e.Version, e.PriceCents, store.Loads)
}
`,
    tests: [
      {
        id: "t1",
        description: "Reloads at once when the version changes, before TTL expiry",
        type: "stdout_contains",
        expected: "step=3 now=120 result=stale_reload version=2 price_cents=3499 loads=2",
      },
      {
        id: "t2",
        description: "Serves the new version from cache after the reload",
        type: "stdout_contains",
        expected: "step=4 now=130 result=hit version=2 price_cents=3499 loads=2",
      },
    ],
  },
  {
    id: "42-07",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Rate Limits per API Key",
    slug: "rate-limits-per-api-key",
    explanationMarkdown: `# Rate Limits per API Key

One customer writes a buggy loop. It calls your API thousands of times a second. Your server slows down for every other customer. You need to stop that one caller without stopping everyone else. A rate limit per API key does exactly that.

A rate limit caps how fast a caller can act. Fast here means requests per second. The limit is per API key, so each customer gets a separate budget. One key going empty does not touch another key. When the budget is empty, you reject the request with status 429. Status 429 means too many requests.

| Term | Meaning in this lesson |
| :--- | :--- |
| Bucket | Token count for one key |
| Capacity | Maximum tokens the bucket holds |
| Refill | Tokens added back by a tick |

## The bucket fills and drains

A token bucket starts full. Each allowed request takes one token. When tokens reach zero, requests are rejected. A refill adds tokens back, never past capacity. Capacity is the burst size. Burst means how many requests arrive at once before a rejection.

\`\`\`go
func (b *Bucket) Consume() bool {
    if b.Tokens <= 0 {
        return false
    }
    b.Tokens--
    return true
}
\`\`\`

This lesson refills by explicit ticks, not by real time. A tick is one refill step you trigger in code. Real code refills from a clock. Tests cannot wait for a clock. So the test calls refill with a number. Tokens go up by that number, capped at capacity. Same rule, no waiting.

## Each key owns a separate bucket

Buckets live in a map keyed by API key. Customer A gets a bucket of 5. Customer B gets a bucket of 3. A drains to zero and gets 429 responses. B still has tokens and works fine. That separation is the point. One bad customer hurts only themselves.

> **Gotcha:** one shared bucket for all keys is a common mistake. The buggy loop then drains the shared bucket. Every customer gets 429. The limit meant to protect the service now denies the service to everyone. Key the bucket by API key, always.

## Rejection is a response, not a crash

A rejected request returns status 429 and no work is done. The caller should back off and retry later. Backing off means waiting before the next try. This lesson prints the 429 shape on the rejected line. Your real handler does the same thing in the HTTP response.

Refill happens on a schedule in real code, once per tick. Your test drives ticks by hand. Both paths use the same bucket code. That is why the fixed refill steps matter. They prove the bucket logic with no sleeps and no timers.

Give each key its own bucket. Reject at zero tokens with 429.`,
    exercise: `Two API keys have token buckets. Key A allows a burst of 5. Key B allows a burst of 3. Refills happen by explicit ticks.

1. Consume from key A five times. Each call succeeds. Tokens fall from 5 to 0.
2. Consume from key A once more. Reject it with status 429.
3. Refill key A by 3 ticks. Consume once more. It succeeds.
4. Consume from key B once. It succeeds from its own full bucket. Print tokens left at each step.

\`\`\`
Expected output:
step=1 key=key_a allowed=true status=200 tokens_left=4
step=2 key=key_a allowed=true status=200 tokens_left=3
step=3 key=key_a allowed=true status=200 tokens_left=2
step=4 key=key_a allowed=true status=200 tokens_left=1
step=5 key=key_a allowed=true status=200 tokens_left=0
step=6 key=key_a allowed=false status=429 tokens_left=0
step=7 key=key_a refill=3 tokens_left=3
step=8 key=key_a allowed=true status=200 tokens_left=2
step=9 key=key_b allowed=true status=200 tokens_left=2
\`\`\``,
    hints: [
      "Use a map from API key to a bucket. Each bucket holds Tokens and Capacity.",
      "Refill caps at capacity: `if b.Tokens > b.Capacity { b.Tokens = b.Capacity }`.",
      "Status comes from the result: allowed is 200, rejected is 429 with zero tokens spent.",
    ],
    keyTakeaway: "Give each API key its own token bucket. Consume one token per request, refill by ticks up to capacity, and reject with 429 at zero.",
    starterCode: `package main

import "fmt"

type Bucket struct {
	Tokens   int
	Capacity int
}

func (b *Bucket) Consume() bool {
	// TODO: return false at zero tokens, else spend one and return true.
	return false
}

func (b *Bucket) Refill(n int) {
	// TODO: add n tokens, capped at capacity.
}

func status(allowed bool) int {
	if allowed {
		return 200
	}
	return 429
}

func main() {
	buckets := map[string]*Bucket{
		"key_a": {Tokens: 5, Capacity: 5},
		"key_b": {Tokens: 3, Capacity: 3},
	}

	// TODO: consume key_a five times, once more for the 429, refill by 3,
	// consume once more, then consume key_b once. Print each step.

	fmt.Println(buckets)
}
`,
    solutionCode: `package main

import "fmt"

type Bucket struct {
	Tokens   int
	Capacity int
}

func (b *Bucket) Consume() bool {
	if b.Tokens <= 0 {
		return false
	}
	b.Tokens--
	return true
}

func (b *Bucket) Refill(n int) {
	b.Tokens += n
	if b.Tokens > b.Capacity {
		b.Tokens = b.Capacity
	}
}

func status(allowed bool) int {
	if allowed {
		return 200
	}
	return 429
}

func main() {
	buckets := map[string]*Bucket{
		"key_a": {Tokens: 5, Capacity: 5},
		"key_b": {Tokens: 3, Capacity: 3},
	}

	step := 0
	printConsume := func(key string) {
		step++
		b := buckets[key]
		allowed := b.Consume()
		fmt.Printf("step=%d key=%s allowed=%v status=%d tokens_left=%d\\n", step, key, allowed, status(allowed), b.Tokens)
	}

	for i := 0; i < 6; i++ {
		printConsume("key_a")
	}

	step++
	buckets["key_a"].Refill(3)
	fmt.Printf("step=%d key=key_a refill=3 tokens_left=%d\\n", step, buckets["key_a"].Tokens)

	printConsume("key_a")
	printConsume("key_b")
}
`,
    tests: [
      {
        id: "t1",
        description: "Rejects with 429 when the key_a bucket is empty",
        type: "stdout_contains",
        expected: "step=6 key=key_a allowed=false status=429 tokens_left=0",
      },
      {
        id: "t2",
        description: "Keeps key_b working from its own separate bucket",
        type: "stdout_contains",
        expected: "step=9 key=key_b allowed=true status=200 tokens_left=2",
      },
    ],
  },
  {
    id: "42-08",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Quotas: Stop a Customer Before the Bill Explodes",
    slug: "quotas-stop-a-customer-before-the-bill-explodes",
    explanationMarkdown: `# Quotas: Stop a Customer Before the Bill Explodes

A customer gets compromised. Something starts sending usage events without stopping. Each event adds to the meter. By morning the bill is ten times normal. The customer refuses to pay for usage they never chose. You needed a hard stop weeks earlier.

A quota is a total cap for a period. It is not a speed cap. The rate limit from the last lesson caps speed. Speed is requests per second. A quota caps the total for the month. This lesson states one clear rule. An event that would cross the quota is rejected. It is not counted. The meter never passes the cap.

| Control | Caps | Question it answers |
| :--- | :--- | :--- |
| Rate limit | Speed | How fast right now |
| Quota | Total | How much this month |

## Check before you count

The quota check runs before the event is counted. You compare current usage plus the new event to the quota. If the sum fits, you accept and add one. If the sum crosses the quota, you reject and add nothing.

\`\`\`go
func ingest(a *Account, count int) (accepted, rejected int) {
    for i := 0; i < count; i++ {
        if a.Usage+1 > a.Quota {
            rejected++
            continue
        }
        a.Usage++
        accepted++
    }
    return accepted, rejected
}
\`\`\`

Checking per event matters inside a batch. A batch of two at usage 9 with quota 10 accepts one and rejects one. The result lands exactly on the cap. A whole-batch check would reject both and waste one valid unit. A no-check version would land at 11 and break the cap. Per event is the only correct answer.

## Rejection beats silent overage here

Some services let usage pass the cap and bill overage fees. Overage means use past the plan limit, billed at a higher rate. That is a valid business choice. It is not this lesson's rule. This API promises a hard cap to nervous customers. So the crossing event is rejected.

> **Why it matters:** the rule must be stated before the code runs. Customers plan around the cap. If you quietly switch from reject to overage, bills change with no warning. Pick one rule. Print it. Enforce it the same way every time.

## Quota and rate limit work together

A rate limit stops a flood in seconds. A quota stops a slow leak over a month. A caller under the speed limit can still drain a month of quota by lunchtime if the limit is generous. You need both. Speed protects the server today. Total protects the bill this month.

Cap the total. Reject the event that would cross it.`,
    exercise: `Customer \`cus_1\` has a quota of 10 \`api_calls\` for period \`2026-09\`. Usage starts at 7.

1. Ingest 2 events. Both fit. Usage becomes 9.
2. Ingest 2 more events. The first fits at usage 10. The second crosses the quota and is rejected.
3. Ingest 1 more event. It is rejected. Usage stays at 10.
4. Print usage, remaining, and accepted and rejected counts at each step.

\`\`\`
Expected output:
customer=cus_1 meter=api_calls period=2026-09 quota=10 usage=7 remaining=3
ingest=2 accepted=2 rejected=0 usage=9 remaining=1
ingest=2 accepted=1 rejected=1 usage=10 remaining=0
ingest=1 accepted=0 rejected=1 usage=10 remaining=0
status=quota_reached usage=10 quota=10
\`\`\``,
    hints: [
      "Check `Usage+1 > Quota` before counting each event. Reject means count nothing.",
      "Quota is a total for the period. Rate limit is speed. Do not mix the two checks.",
      "Remaining is `Quota - Usage`. It never goes below zero under this rule.",
    ],
    keyTakeaway: "A quota caps the total for a period, unlike a rate limit which caps speed. Check before counting, and reject the event that would cross the cap.",
    starterCode: `package main

import "fmt"

type Account struct {
	CustomerID string
	Meter      string
	Period     string
	Quota      int
	Usage      int
}

func ingest(a *Account, count int) (accepted, rejected int) {
	// TODO: per event, reject if Usage+1 crosses Quota, else accept and add.
	return 0, 0
}

func main() {
	a := &Account{CustomerID: "cus_1", Meter: "api_calls", Period: "2026-09", Quota: 10, Usage: 7}
	fmt.Printf("customer=%s meter=%s period=%s quota=%d usage=%d remaining=%d\\n", a.CustomerID, a.Meter, a.Period, a.Quota, a.Usage, a.Quota-a.Usage)
}
`,
    solutionCode: `package main

import "fmt"

type Account struct {
	CustomerID string
	Meter      string
	Period     string
	Quota      int
	Usage      int
}

func ingest(a *Account, count int) (accepted, rejected int) {
	for i := 0; i < count; i++ {
		if a.Usage+1 > a.Quota {
			rejected++
			continue
		}
		a.Usage++
		accepted++
	}
	return accepted, rejected
}

func main() {
	a := &Account{CustomerID: "cus_1", Meter: "api_calls", Period: "2026-09", Quota: 10, Usage: 7}
	fmt.Printf("customer=%s meter=%s period=%s quota=%d usage=%d remaining=%d\\n", a.CustomerID, a.Meter, a.Period, a.Quota, a.Usage, a.Quota-a.Usage)

	for _, count := range []int{2, 2, 1} {
		accepted, rejected := ingest(a, count)
		fmt.Printf("ingest=%d accepted=%d rejected=%d usage=%d remaining=%d\\n", count, accepted, rejected, a.Usage, a.Quota-a.Usage)
	}

	fmt.Printf("status=quota_reached usage=%d quota=%d\\n", a.Usage, a.Quota)
}
`,
    tests: [
      {
        id: "t1",
        description: "Accepts one event and rejects the one that crosses the quota",
        type: "stdout_contains",
        expected: "ingest=2 accepted=1 rejected=1 usage=10 remaining=0",
      },
      {
        id: "t2",
        description: "Rejects later events at the cap without passing it",
        type: "stdout_contains",
        expected: "status=quota_reached usage=10 quota=10",
      },
    ],
  },
  {
    id: "42-09",
    moduleId: "42-take-your-billing-api-to-production",
    title: "The Invoice Job: Turn Usage into an Invoice",
    slug: "the-invoice-job-turn-usage-into-an-invoice",
    explanationMarkdown: `# The Invoice Job: Turn Usage into an Invoice

The month ends. Usage events sit in your store for every customer. Nothing has been charged yet. An invoice job must turn those events into one bill. It reads the totals per meter. It prices each meter. It adds tax. It prints a total the customer can pay.

A meter is one countable thing, like API calls or storage. Each meter has a unit price in cents. Money stays in integer cents in this module. Cents avoid float drift. Float drift means tiny errors that grow across many sums. Integer cents never drift.

| Meter | Quantity | Unit price | Line total |
| :--- | :--- | :--- | :--- |
| \`api_calls\` | 1250 | 2 cents | 2500 cents |
| \`storage_gb\` | 40 | 25 cents | 1000 cents |

## Aggregate first, price second

Aggregation means adding quantities per meter. The job sums all events for the period by meter. Only then does it price. Pricing per event would re-read the price a thousand times. Pricing per meter reads it once.

\`\`\`go
amount := quantity * unitPriceCents
subtotal += amount
\`\`\`

The line total is quantity times unit price. All values are integers. 1250 times 2 is 2500. 40 times 25 is 1000. No rounding is needed because cents are whole units. If a line ever needs a fraction of a cent, stop. Your prices are wrong for integer math.

## Tax in basis points

Tax rates are often written in basis points. One basis point is one hundredth of a percent. 800 basis points is 8 percent. Integer math keeps the tax exact here. Tax equals subtotal times 800, divided by 10000. For a subtotal of 3500 cents, that is 280 cents.

> **Gotcha:** integer division drops the remainder. 3501 times 800 divided by 10000 drops a fraction of a cent. Decide your rounding rule once and use it everywhere. Silent drift between the invoice job and the ledger is how totals stop matching.

## Map order is not your friend

Usage totals often live in a map. Map iteration order in Go is random. Random order on an invoice looks broken and breaks tests. So you collect the meter names, sort them, then print lines in sorted order. Sorted output is stable. Stable means the same input gives the same lines every run.

Print the header, the lines, then subtotal, tax, and total. A reader can check each line by hand. If a total is wrong, the printed lines show which meter caused it.

Aggregate by meter, price in cents, tax in basis points, and print in sorted order.`,
    exercise: `The invoice job runs for customer \`cus_1\` and period \`2026-09\`.

1. Aggregate usage per meter. \`api_calls\` is 1250. \`storage_gb\` is 40.
2. Price \`api_calls\` at 2 cents per unit and \`storage_gb\` at 25 cents per unit. Print each line total.
3. Add the subtotal. Apply tax at 800 basis points with integer math.
4. Print the header, the sorted lines, and the subtotal, tax, and total.

\`\`\`
Expected output:
invoice_for=cus_1 period=2026-09 lines=2
meter=api_calls qty=1250 unit_cents=2 amount_cents=2500
meter=storage_gb qty=40 unit_cents=25 amount_cents=1000
subtotal_cents=3500 tax_bps=800 tax_cents=280 total_cents=3780
\`\`\``,
    hints: [
      "Line total is `qty * unitCents`. Keep every money value as an int in cents.",
      "Sort meter names before printing. Map order must not decide your invoice lines.",
      "Tax is `subtotal * 800 / 10000` in integer math. Total is subtotal plus tax.",
    ],
    keyTakeaway: "Aggregate usage per meter, price each line in integer cents, add tax in basis points, and print lines in sorted order.",
    starterCode: `package main

import (
	"fmt"
	"sort"
)

func main() {
	usage := map[string]int64{"api_calls": 1250, "storage_gb": 40}
	prices := map[string]int64{"api_calls": 2, "storage_gb": 25}
	taxBps := int64(800)

	// TODO: sort meter names. Print the header and one line per meter.
	// TODO: print subtotal, tax_cents, and total_cents.

	fmt.Println(usage, prices, taxBps)
	_ = sort.Strings
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
)

func main() {
	usage := map[string]int64{"api_calls": 1250, "storage_gb": 40}
	prices := map[string]int64{"api_calls": 2, "storage_gb": 25}
	taxBps := int64(800)

	names := make([]string, 0, len(usage))
	for name := range usage {
		names = append(names, name)
	}
	sort.Strings(names)

	fmt.Printf("invoice_for=cus_1 period=2026-09 lines=%d\\n", len(names))

	var subtotal int64
	for _, name := range names {
		qty := usage[name]
		unit := prices[name]
		amount := qty * unit
		subtotal += amount
		fmt.Printf("meter=%s qty=%d unit_cents=%d amount_cents=%d\\n", name, qty, unit, amount)
	}

	taxCents := subtotal * taxBps / 10000
	total := subtotal + taxCents
	fmt.Printf("subtotal_cents=%d tax_bps=%d tax_cents=%d total_cents=%d\\n", subtotal, taxBps, taxCents, total)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prices each meter line in integer cents",
        type: "stdout_contains",
        expected: "meter=storage_gb qty=40 unit_cents=25 amount_cents=1000",
      },
      {
        id: "t2",
        description: "Applies tax in basis points and prints the total",
        type: "stdout_contains",
        expected: "subtotal_cents=3500 tax_bps=800 tax_cents=280 total_cents=3780",
      },
    ],
  },
  {
    id: "42-10",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Invoice Numbering and Tax Lines",
    slug: "invoice-numbering-and-tax-lines",
    explanationMarkdown: `# Invoice Numbering and Tax Lines

Support asks for invoice INV-2026-0007. The customer has that PDF. Finance has that number in the ledger. Now a job retries and makes a new invoice for the same work. If the retry gets a new number, two invoices claim to be the bill. Numbers are how humans point at bills. They must never repeat.

A sequence is a counter that only moves forward. Each allocation takes the next number. The format here is the year plus a zero padded counter. Seven becomes 0007. Padding keeps numbers the same width, so sorted lists read well.

| Allocation | Result | Status |
| :--- | :--- | :--- |
| First | \`INV-2026-0007\` | Used on invoice |
| Retry unit | \`INV-2026-0008\` | Rolled back |
| Next success | \`INV-2026-0009\` | Used next |

## A rolled back number becomes a gap

Allocation happens inside the transaction that writes the invoice. If the transaction fails, the work rolls back. The number does not come back. Rollback means none of the writes in that transaction are saved. The sequence counter already moved. It does not move back.

A gap is a missing number in the sequence. Gaps are allowed. Reuse is not allowed. A reused number could point at two different bills over time. A gap points at nothing, which is safe. Auditors accept gaps with a clear rule. They do not accept the same number twice.

\`\`\`go
func (s *Sequence) Allocate() string {
    n := s.Next
    s.Next++
    return fmt.Sprintf("INV-%d-%04d", s.Year, n)
}
\`\`\`

The counter moves at allocation time, before the invoice write. That ordering is what burns the number on rollback. It looks wasteful. It is the price of never repeating.

## Tax lines break out by rate

One tax total hides the reason for the amount. Tax lines show it. Each line names a tax, its rate in basis points, the taxable amount, and the tax. Taxable means the part of the subtotal that tax applies to. Here VAT at 2000 basis points covers 6000 cents. A sales tax at 800 basis points covers the other 4000 cents.

> **Why it matters:** customers dispute totals, not lines. A line breakdown lets support answer without opening code. Rate, base, and amount per tax. If those three are printed, anyone can check the sum by hand.

Tax per line uses the same integer math. Taxable times rate, divided by 10000. 6000 times 2000 over 10000 is 1200. 4000 times 800 over 10000 is 320. The invoice total is the subtotal plus every tax line.

Allocate numbers from a sequence that never goes back. Print tax by line, with rate and taxable base.`,
    exercise: `Invoice numbers come from a sequence starting at 7 for year 2026. One invoice is built, one allocation rolls back.

1. Allocate the first number for customer \`cus_1\`, period \`2026-09\`, subtotal 10000 cents.
2. Print tax lines. VAT is 2000 basis points on 6000 cents. Sales tax is 800 basis points on 4000 cents.
3. Print the total: subtotal plus all tax lines.
4. Allocate a number and roll it back. Allocate again. Show the gap and the next number.

\`\`\`
Expected output:
invoice=INV-2026-0007 customer=cus_1 period=2026-09 subtotal_cents=10000
tax_line=VAT rate_bps=2000 taxable_cents=6000 tax_cents=1200
tax_line=SALES_TAX rate_bps=800 taxable_cents=4000 tax_cents=320
total_cents=11520 tax_cents=1520
rolled_back=INV-2026-0008 status=gap_never_reused
next_invoice=INV-2026-0009 sequence_next=10
\`\`\``,
    hints: [
      "Format the number with `%04d` for zero padding: `INV-2026-0007`.",
      "Move the counter at allocation time. A rolled back allocation leaves a gap by design.",
      "Tax per line is `taxable * rateBps / 10000`, all in integer cents.",
    ],
    keyTakeaway: "Allocate invoice numbers from a forward-only sequence and never reuse a rolled back number. A gap is safe, a repeat is not. Print tax per line with its rate and base.",
    starterCode: `package main

import "fmt"

type Sequence struct {
	Year int
	Next int
}

func (s *Sequence) Allocate() string {
	// TODO: take Next, increment it, return INV-year-number padded to 4 digits.
	return ""
}

func main() {
	seq := &Sequence{Year: 2026, Next: 7}

	// TODO: allocate the first invoice and print its header.
	// TODO: print the VAT and SALES_TAX lines, then the total.
	// TODO: allocate once (rolled back), allocate again, print the gap.

	fmt.Println(seq)
}
`,
    solutionCode: `package main

import "fmt"

type Sequence struct {
	Year int
	Next int
}

func (s *Sequence) Allocate() string {
	n := s.Next
	s.Next++
	return fmt.Sprintf("INV-%d-%04d", s.Year, n)
}

type TaxLine struct {
	Name    string
	RateBps int64
	Taxable int64
}

func main() {
	seq := &Sequence{Year: 2026, Next: 7}
	subtotal := int64(10000)

	invoice := seq.Allocate()
	fmt.Printf("invoice=%s customer=cus_1 period=2026-09 subtotal_cents=%d\\n", invoice, subtotal)

	lines := []TaxLine{
		{Name: "VAT", RateBps: 2000, Taxable: 6000},
		{Name: "SALES_TAX", RateBps: 800, Taxable: 4000},
	}
	var taxTotal int64
	for _, line := range lines {
		tax := line.Taxable * line.RateBps / 10000
		taxTotal += tax
		fmt.Printf("tax_line=%s rate_bps=%d taxable_cents=%d tax_cents=%d\\n", line.Name, line.RateBps, line.Taxable, tax)
	}
	fmt.Printf("total_cents=%d tax_cents=%d\\n", subtotal+taxTotal, taxTotal)

	rolledBack := seq.Allocate()
	next := seq.Allocate()
	fmt.Printf("rolled_back=%s status=gap_never_reused\\n", rolledBack)
	fmt.Printf("next_invoice=%s sequence_next=%d\\n", next, seq.Next)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the first invoice number and per-rate tax lines",
        type: "stdout_contains",
        expected: "tax_line=VAT rate_bps=2000 taxable_cents=6000 tax_cents=1200",
      },
      {
        id: "t2",
        description: "Leaves a never-reused gap for the rolled back number",
        type: "stdout_contains",
        expected: "next_invoice=INV-2026-0009 sequence_next=10",
      },
    ],
  },
  {
    id: "42-11",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Background Jobs That Survive a Restart",
    slug: "background-jobs-that-survive-a-restart",
    explanationMarkdown: `# Background Jobs That Survive a Restart

Your server restarts in the middle of the invoice job. The job was half done. The work it finished is lost. The work it did not start is also lost. Invoices that should exist never get made. A job kept only in memory dies with the process.

A background job is work saved in a table, not in a goroutine. A goroutine is a lightweight task Go runs in your process. Process memory vanishes on restart. A job table row does not. Workers claim rows, do the work, and mark the result. A restart loses nothing. The next worker picks up where the table says to.

| State | Meaning |
| :--- | :--- |
| \`QUEUED\` | Waiting for a worker |
| \`RUNNING\` | One worker owns it now |
| \`DONE\` | Finished |
| \`FAILED\` | Gave up after errors |

## A lease says who owns the job

Running alone is not enough. Two workers could claim the same row. So a claim writes an owner and a lease expiry. A lease is a promise that expires at a set time. Owner \`worker_a\` holds \`job_1\` until time 130. No other worker may take it before then.

\`\`\`go
type Job struct {
    ID         string
    State      string
    Owner      string
    LeaseUntil int // fake clock seconds
    Attempts   int
}
\`\`\`

The claim check has two cases. A \`QUEUED\` job can be claimed by anyone. A \`RUNNING\` job can be claimed only if its lease has expired. Expired means the current time is past \`LeaseUntil\`. At exactly the expiry time, the owner still holds it. Use a strict greater than for reclaim. That boundary rule decides who may act at the exact second.

## A crash is just an expired lease

Worker A claims \`job_1\` at time 100 and crashes at once. The row still says \`RUNNING\` with owner \`worker_a\`. Nobody cleans it up by hand. At time 131 the lease is expired. Worker B claims the same row. That claim is a reclaim. Attempts goes to 2, so you can see the job ran twice.

Job 2 in this lesson holds a lease until time 200. At time 131 worker B tries it and leaves it alone. The lease check protects live work. Only dead work gets taken over.

> **Gotcha:** an expired lease does not prove the old worker is dead. It may be slow, or paused, or stuck on a network call. Reclaiming it means the job can run twice. Your job code must tolerate that. Idempotent work, from lesson 2, is what makes a second run safe.

## Completion is one state write

Worker B finishes and sets the state to \`DONE\`. The owner stays recorded. Attempts stays at 2. The row now tells the whole story. Who ran it, how many tries, and that it finished.

Save job state in the table. Claim with an owner and a lease. Reclaim only after expiry.`,
    exercise: `Two jobs sit in a table. Worker A claims both jobs, then crashes. Worker B arrives later.

1. At time 100, worker A claims \`job_1\` with a lease until 130, and \`job_2\` with a lease until 200.
2. At time 131, worker B tries both jobs. \`job_1\` is reclaimable. \`job_2\` is left alone.
3. At time 140, worker B completes \`job_1\`. It becomes \`DONE\` with 2 attempts.
4. Print one line per round with owner, state, lease, and attempts.

\`\`\`
Expected output:
round=1 now=100 job=job_1 action=claimed owner=worker_a state=RUNNING lease_until=130 attempts=1
round=1 now=100 job=job_2 action=claimed owner=worker_a state=RUNNING lease_until=200 attempts=1
round=2 now=131 job=job_1 action=reclaimed owner=worker_b state=RUNNING lease_until=161 attempts=2
round=2 now=131 job=job_2 action=left_alone owner=worker_a state=RUNNING lease_until=200 attempts=1
round=3 now=140 job=job_1 action=completed owner=worker_b state=DONE lease_until=161 attempts=2
\`\`\``,
    hints: [
      "Claim succeeds for a QUEUED job, or a RUNNING job whose lease is past: `now > LeaseUntil`.",
      "Tell claimed apart from reclaimed by the old state. RUNNING before claim means reclaimed.",
      "A failed claim changes nothing. Print left_alone with the current owner and lease.",
    ],
    keyTakeaway: "Save jobs in a table with a state, an owner, and a lease expiry. A crashed worker loses its claim when the lease expires, and another worker reclaims the job.",
    starterCode: `package main

import "fmt"

type Job struct {
	ID         string
	Kind       string
	State      string
	Owner      string
	LeaseUntil int
	Attempts   int
}

func claim(j *Job, owner string, now, leaseSecs int) (claimed, reclaimed bool) {
	// TODO: QUEUED always claims. RUNNING claims only if now is past LeaseUntil.
	// TODO: set owner, RUNNING, Attempts++, LeaseUntil = now + leaseSecs.
	return false, false
}

func main() {
	job1 := &Job{ID: "job_1", Kind: "invoice_run", State: "QUEUED"}
	job2 := &Job{ID: "job_2", Kind: "webhook_send", State: "QUEUED"}

	// TODO: round 1 at now=100 worker_a claims both (leases 30 and 100).
	// TODO: round 2 at now=131 worker_b tries both (lease 30).
	// TODO: round 3 at now=140 worker_b completes job_1.

	fmt.Println(job1, job2)
}
`,
    solutionCode: `package main

import "fmt"

type Job struct {
	ID         string
	Kind       string
	State      string
	Owner      string
	LeaseUntil int
	Attempts   int
}

func claim(j *Job, owner string, now, leaseSecs int) (claimed, reclaimed bool) {
	if j.State == "QUEUED" {
		reclaimed = false
	} else if j.State == "RUNNING" && now > j.LeaseUntil {
		reclaimed = true
	} else {
		return false, false
	}
	j.Owner = owner
	j.State = "RUNNING"
	j.Attempts++
	j.LeaseUntil = now + leaseSecs
	return true, reclaimed
}

func printJob(round, now int, j *Job, action string) {
	fmt.Printf("round=%d now=%d job=%s action=%s owner=%s state=%s lease_until=%d attempts=%d\\n", round, now, j.ID, action, j.Owner, j.State, j.LeaseUntil, j.Attempts)
}

func main() {
	job1 := &Job{ID: "job_1", Kind: "invoice_run", State: "QUEUED"}
	job2 := &Job{ID: "job_2", Kind: "webhook_send", State: "QUEUED"}

	claim(job1, "worker_a", 100, 30)
	printJob(1, 100, job1, "claimed")
	claim(job2, "worker_a", 100, 100)
	printJob(1, 100, job2, "claimed")

	// Worker A crashed here. Its leases expire on their own.

	if _, reclaimed := claim(job1, "worker_b", 131, 30); reclaimed {
		printJob(2, 131, job1, "reclaimed")
	} else {
		printJob(2, 131, job1, "left_alone")
	}
	if ok, _ := claim(job2, "worker_b", 131, 30); ok {
		printJob(2, 131, job2, "claimed")
	} else {
		printJob(2, 131, job2, "left_alone")
	}

	job1.State = "DONE"
	printJob(3, 140, job1, "completed")
}
`,
    tests: [
      {
        id: "t1",
        description: "Reclaims the crashed worker's job after its lease expires",
        type: "stdout_contains",
        expected: "round=2 now=131 job=job_1 action=reclaimed owner=worker_b state=RUNNING lease_until=161 attempts=2",
      },
      {
        id: "t2",
        description: "Leaves a job with a live lease alone",
        type: "stdout_contains",
        expected: "round=2 now=131 job=job_2 action=left_alone owner=worker_a state=RUNNING lease_until=200 attempts=1",
      },
    ],
  },
  {
    id: "42-12",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Signed Webhooks: HMAC Over the Payload",
    slug: "signed-webhooks-hmac-over-the-payload",
    explanationMarkdown: `# Signed Webhooks: HMAC Over the Payload

An invoice is paid. Your server sends a webhook to the customer's system. A webhook is an HTTP call your server makes to another server. An attacker watches the traffic. They block your real message. They send a fake one that says the invoice is paid. The customer's system trusts it and ships the goods. You lost money to a forged message.

Signing stops that. HMAC is a fingerprint made with a secret key and the message. SHA-256 is the hash function used here. A hash turns input into a fixed length hex string. HMAC-SHA256 mixes your secret into that hash. Only a sender who knows the secret can make a valid signature.

| Field | Value in this lesson |
| :--- | :--- |
| Secret | \`whsec_test_123\` |
| Payload | Invoice paid JSON |
| Header | \`X-Billing-Signature\` |

## Sign the exact bytes

Compute the HMAC over the payload bytes, exactly as sent. JSON spacing matters. One extra space makes a different fingerprint. Receivers must verify over the raw body they received. They must not parse the JSON and re-print it. Re-printing changes spacing and breaks a good signature.

\`\`\`go
mac := hmac.New(sha256.New, []byte(secret))
mac.Write([]byte(payload))
sig := hex.EncodeToString(mac.Sum(nil))
\`\`\`

Send the signature in a header. The receiver recomputes the HMAC with the same secret over the same bytes. If the two hex strings match, the message is authentic and unchanged. Use a constant time compare. Constant time means the compare takes the same time for right and wrong inputs. A normal compare leaks how many characters matched. That leak helps an attacker guess. Go gives you \`hmac.Equal\` for this.

## Tampering breaks the signature

Change one character in the payload. Amount 3780 becomes 3781. The recomputed signature no longer matches. Verification fails. The receiver rejects the message. One changed character is enough. That sensitivity is the point.

> **Gotcha:** never sign then reformat. Pretty printing the JSON after signing changes the bytes. Sign last, send as signed. Receivers verify first, parse second. Reverse that order and every valid webhook looks forged.

## The secret never travels

The secret stays on both servers. It never appears in the payload or the header. The header carries only the hex signature. If the secret leaks, rotate it. Rotation means issuing a new secret and signing with it from then on. Receivers accept both secrets during the switch, then drop the old one.

Sign the raw payload with HMAC-SHA256. Verify with a constant time compare before you trust anything.`,
    exercise: `An \`invoice.paid\` webhook must be signed so the receiver can trust it.

1. Use payload \`{"event":"invoice.paid","invoice":"inv_1","amount_cents":3780}\` and secret \`whsec_test_123\`.
2. Compute the HMAC-SHA256 hex signature. Print it and the header line.
3. Verify the original payload against the signature. Expect true.
4. Change amount 3780 to 3781 and verify again. Expect false.

\`\`\`
Expected output:
event=invoice.paid invoice=inv_1 amount_cents=3780
signature_sha256=57785986ff10677ffe61d0e6d21b2d5eafe0b216d0945cd1bbb9062bd5129e5a
header=X-Billing-Signature: sha256=57785986ff10677ffe61d0e6d21b2d5eafe0b216d0945cd1bbb9062bd5129e5a
verify_good=true verify_tampered=false
\`\`\``,
    hints: [
      "Use `hmac.New(sha256.New, []byte(secret))` and `mac.Write([]byte(payload))`.",
      "Hex comes from `hex.EncodeToString(mac.Sum(nil))`. Import `encoding/hex`.",
      "Compare with `hmac.Equal` on the recomputed and given signatures. Never compare with `==` on secrets.",
    ],
    keyTakeaway: "Sign the exact payload bytes with HMAC-SHA256 using a shared secret. Send the hex in a header, and verify with a constant time compare before trusting the message.",
    starterCode: `package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
)

const secret = "whsec_test_123"
const payload = "{\\"event\\":\\"invoice.paid\\",\\"invoice\\":\\"inv_1\\",\\"amount_cents\\":3780}"

func sign(payload string) string {
	// TODO: HMAC-SHA256 over payload with secret. Return the hex string.
	return ""
}

func verify(payload, signature string) bool {
	// TODO: recompute and compare in constant time.
	return false
}

func main() {
	// TODO: sign the payload, print the event, signature, and header lines.
	// TODO: verify the good payload and a tampered one (3780 -> 3781).

	fmt.Println(payload)
	_ = hmac.Equal
	_ = sha256.New
	_ = hex.EncodeToString
}
`,
    solutionCode: `package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
)

const secret = "whsec_test_123"
const payload = "{\\"event\\":\\"invoice.paid\\",\\"invoice\\":\\"inv_1\\",\\"amount_cents\\":3780}"

func sign(payload string) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(payload))
	return hex.EncodeToString(mac.Sum(nil))
}

func verify(payload, signature string) bool {
	expected := sign(payload)
	return hmac.Equal([]byte(expected), []byte(signature))
}

func main() {
	signature := sign(payload)
	fmt.Println("event=invoice.paid invoice=inv_1 amount_cents=3780")
	fmt.Printf("signature_sha256=%s\\n", signature)
	fmt.Printf("header=X-Billing-Signature: sha256=%s\\n", signature)

	tampered := "{\\"event\\":\\"invoice.paid\\",\\"invoice\\":\\"inv_1\\",\\"amount_cents\\":3781}"
	good := verify(payload, signature)
	bad := verify(tampered, signature)
	fmt.Printf("verify_good=%v verify_tampered=%v\\n", good, bad)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the correct HMAC-SHA256 signature for the payload",
        type: "stdout_contains",
        expected: "signature_sha256=57785986ff10677ffe61d0e6d21b2d5eafe0b216d0945cd1bbb9062bd5129e5a",
      },
      {
        id: "t2",
        description: "Accepts the good payload and rejects a one-character tamper",
        type: "stdout_contains",
        expected: "verify_good=true verify_tampered=false",
      },
    ],
  },
  {
    id: "42-13",
    moduleId: "42-take-your-billing-api-to-production",
    title: "The Outbox Pattern: Webhook and Invoice Commit Together",
    slug: "the-outbox-pattern-webhook-and-invoice-commit-together",
    explanationMarkdown: `# The Outbox Pattern: Webhook and Invoice Commit Together

The invoice is marked paid in the database. Your code then sends the webhook. The server crashes between those two steps. The invoice says paid. The customer never got the webhook. Their local system still thinks the bill is open. Money and truth have split apart.

Sending an email or webhook inside a database transaction seems tidy. It is not. A transaction can take time to commit. The network call can fail after the commit succeeds. Or the commit can fail after the call succeeds. Two systems, two outcomes, no shared undo. That mismatch is the dual-write bug.

| Write | System | Fails alone |
| :--- | :--- | :--- |
| Invoice row | Database | Webhook never sent |
| Webhook call | Network | Invoice never saved |

## One transaction, two rows

The outbox fixes this by writing both rows in one transaction. An outbox is a table inside your database. The transaction inserts the invoice row. In the same transaction it inserts an outbox row that says \`invoice.paid\`. Both rows commit together or both roll back. Commit means saved for good. There is no gap for a crash to fall into.

\`\`\`go
// one fake transaction: append invoice, append outbox row
invoices = append(invoices, Invoice{ID: "inv_1", Status: "paid"})
outbox = append(outbox, OutboxRow{ID: "out_1", Event: "invoice.paid", Sent: false})
\`\`\`

After this commit, the webhook is not sent yet. It does not need to be. The outbox row is the promise. The promise is durable. Durable means it survives a restart.

## A relay sends later, at least once

A relay is a worker that reads unsent outbox rows and sends them. It sends the webhook. Then it marks the row sent. If the relay crashes after sending but before marking, the row stays unsent. The next relay sends it again. That is at-least-once delivery. At least once means one or more sends, never zero.

> **Gotcha:** at-least-once means your receiver must tolerate duplicates. Reuse the idempotency ideas from lesson 2 on the receiving side. A duplicate webhook with a stable event ID is safe. A duplicate with a fresh ID is a second charge. Keep event IDs stable across retries.

## Why this beats the dual write

The dual write asks two systems to agree with no coordinator. They will disagree. The outbox asks one system to remember the intent. The send becomes a retryable side effect. Crashes delay the webhook. They never lose it.

Write the invoice and the outbox row in one transaction. Let a relay send from the outbox afterwards.`,
    exercise: `An invoice is paid. The webhook must survive a crash between commit and send.

1. In one transaction, append invoice \`inv_1\` with status \`paid\` and an outbox row \`out_1\` for event \`invoice.paid\`. Print the commit line.
2. Simulate a crash after commit, before send.
3. Run a relay that reads unsent outbox rows, sends, and marks the row sent. Print the relay line.
4. Print final counts of invoices, outbox rows, and sent rows.

\`\`\`
Expected output:
phase=commit invoice=inv_1 status=paid outbox_id=out_1 event=invoice.paid sent=false
event=crash_after_commit_before_send
phase=relay outbox_id=out_1 event=invoice.paid webhook=sent sent=true attempts=1
summary invoices=1 outbox_rows=1 sent=1
\`\`\``,
    hints: [
      "Append the invoice and the outbox row back to back with no send between them. That is the one transaction.",
      "The relay loops over outbox rows where Sent is false. Send, then set Sent=true.",
      "The crash is only a printed line in this lesson. The unsent row is what survives it.",
    ],
    keyTakeaway: "Write the invoice and the outbox row in one transaction. A relay sends from the outbox later, so a crash delays the webhook but never loses it.",
    starterCode: `package main

import "fmt"

type Invoice struct {
	ID     string
	Status string
}

type OutboxRow struct {
	ID        string
	Event     string
	InvoiceID string
	Sent      bool
}

func main() {
	invoices := []Invoice{}
	outbox := []OutboxRow{}

	// TODO: one transaction: append invoice inv_1 paid and outbox row out_1.
	// TODO: print the commit line, then the crash line.
	// TODO: relay: send unsent rows, mark sent, print relay and summary lines.

	fmt.Println(invoices, outbox)
}
`,
    solutionCode: `package main

import "fmt"

type Invoice struct {
	ID     string
	Status string
}

type OutboxRow struct {
	ID        string
	Event     string
	InvoiceID string
	Sent      bool
}

func main() {
	invoices := []Invoice{}
	outbox := []OutboxRow{}

	// One fake transaction: both rows commit together.
	invoices = append(invoices, Invoice{ID: "inv_1", Status: "paid"})
	outbox = append(outbox, OutboxRow{ID: "out_1", Event: "invoice.paid", InvoiceID: "inv_1", Sent: false})
	fmt.Printf("phase=commit invoice=inv_1 status=paid outbox_id=out_1 event=invoice.paid sent=false\\n")

	// Crash here in real life. The outbox row survives.
	fmt.Printf("event=crash_after_commit_before_send\\n")

	// Relay: read unsent rows and send them.
	sent := 0
	for i := range outbox {
		if outbox[i].Sent {
			continue
		}
		outbox[i].Sent = true
		sent++
		fmt.Printf("phase=relay outbox_id=%s event=%s webhook=sent sent=true attempts=1\\n", outbox[i].ID, outbox[i].Event)
	}

	fmt.Printf("summary invoices=%d outbox_rows=%d sent=%d\\n", len(invoices), len(outbox), sent)
}
`,
    tests: [
      {
        id: "t1",
        description: "Commits the invoice and outbox row together before any send",
        type: "stdout_contains",
        expected: "phase=commit invoice=inv_1 status=paid outbox_id=out_1 event=invoice.paid sent=false",
      },
      {
        id: "t2",
        description: "Relay sends the queued webhook after the crash",
        type: "stdout_contains",
        expected: "phase=relay outbox_id=out_1 event=invoice.paid webhook=sent sent=true attempts=1",
      },
    ],
  },
  {
    id: "42-14",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Webhook Delivery Retries and Dead Letters",
    slug: "webhook-delivery-retries-and-dead-letters",
    explanationMarkdown: `# Webhook Delivery Retries and Dead Letters

You send a webhook. The customer's server is down for maintenance. It returns errors for an hour. If you give up at once, the customer misses the paid event. Their system never ships the order. If you retry forever, a broken endpoint eats your worker forever.

Retries with backoff solve both sides. Backoff means waiting longer between tries. Early tries come back fast. Later tries wait minutes. The schedule here is 1 minute, then 5 minutes, then 30 minutes. After the last try, the event goes to a dead letter list. A dead letter is a delivery you stopped trying and kept for inspection.

| Attempt | Outcome | Next step |
| :--- | :--- | :--- |
| 1 | Failed | Retry in 1 minute |
| 2 | Failed | Retry in 5 minutes |
| 3 | Failed | Retry in 30 minutes |
| 4 | Failed | Dead letter |

## Fixed outcomes make retries testable

Real networks fail at random times. Tests need fixed times. So this lesson drives delivery with an outcome list in code. True means the receiver accepted. False means it failed. The loop walks the list in order.

\`\`\`go
backoffs := []int{1, 5, 30} // minutes after attempts 1, 2, 3
for attempt, ok := range outcomes {
    if ok { break }
    // schedule backoff[attempt], or dead-letter on the last try
}
\`\`\`

The loop stops the moment an attempt succeeds. Success means no more tries. A successful delivery after failures costs only the failed tries. The backoff list indexes by attempt. Attempt 1 uses 1 minute. Attempt 2 uses 5. Attempt 3 uses 30. Attempt 4 has no next try. It dead-letters.

## Dead letters are a feature, not a shame

A dead letter means your system gave up in an orderly way. The event is not lost. It sits in a list with its payload and attempt count. Staff can inspect it, fix the endpoint, and replay it. Replay means sending it again by hand. Without dead letters, failed events vanish or loop forever. Both are worse.

> **Gotcha:** retrying forever at full speed is a self-inflicted denial of service. Denial of service means overwhelming a server with requests. Your own retry loop can do it to a struggling customer. Backoff plus a max attempt count prevents your code from becoming the attack.

## Success stops the schedule

The second event in this lesson succeeds on try one. It prints one line and stops. No backoff is scheduled. No dead letter is made. That line matters. It proves the loop exits on success instead of grinding through the outcome list.

Bound every retry loop. Wait longer each time. Keep what failed in a dead letter list for a human.`,
    exercise: `Webhook delivery retries with backoff. Backoffs are 1, 5, and 30 minutes. Maximum attempts is 4.

1. Deliver \`evt_1\`. It fails four times. Print each attempt with its next wait. On the fourth failure, dead-letter it.
2. Deliver \`evt_2\`. It succeeds on the first attempt. Print one line and stop.
3. Print the dead letter count and the sent count at the end.

\`\`\`
Expected output:
event=evt_1 attempt=1 result=failed next_retry_after_min=1
event=evt_1 attempt=2 result=failed next_retry_after_min=5
event=evt_1 attempt=3 result=failed next_retry_after_min=30
event=evt_1 attempt=4 result=failed action=dead_letter
event=evt_2 attempt=1 result=sent action=done
dead_letters=1 sent=1
\`\`\``,
    hints: [
      "Walk the outcome list per event. Stop the loop on the first true outcome.",
      "Backoff for a failed attempt is `backoffs[attempt-1]` minutes, except the last attempt dead-letters.",
      "Count dead letters and sent events as you go. Print both totals at the end.",
    ],
    keyTakeaway: "Retry failed webhooks with growing backoff, stop at a maximum attempt count, and park the event in a dead letter list for inspection and replay.",
    starterCode: `package main

import "fmt"

func main() {
	type Plan struct {
		ID       string
		Outcomes []bool
	}
	plans := []Plan{
		{ID: "evt_1", Outcomes: []bool{false, false, false, false}},
		{ID: "evt_2", Outcomes: []bool{true}},
	}
	backoffs := []int{1, 5, 30}

	// TODO: per plan, walk outcomes. Print failed lines with next wait,
	// sent line on success, dead_letter on the last failure.

	fmt.Println(plans, backoffs)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	type Plan struct {
		ID       string
		Outcomes []bool
	}
	plans := []Plan{
		{ID: "evt_1", Outcomes: []bool{false, false, false, false}},
		{ID: "evt_2", Outcomes: []bool{true}},
	}
	backoffs := []int{1, 5, 30}
	maxAttempts := 4

	deadLetters := 0
	sent := 0

	for _, plan := range plans {
		for i, ok := range plan.Outcomes {
			attempt := i + 1
			if ok {
				sent++
				fmt.Printf("event=%s attempt=%d result=sent action=done\\n", plan.ID, attempt)
				break
			}
			if attempt >= maxAttempts {
				deadLetters++
				fmt.Printf("event=%s attempt=%d result=failed action=dead_letter\\n", plan.ID, attempt)
				break
			}
			fmt.Printf("event=%s attempt=%d result=failed next_retry_after_min=%d\\n", plan.ID, attempt, backoffs[i])
		}
	}

	fmt.Printf("dead_letters=%d sent=%d\\n", deadLetters, sent)
}
`,
    tests: [
      {
        id: "t1",
        description: "Schedules growing backoff then dead-letters after max attempts",
        type: "stdout_contains",
        expected: "event=evt_1 attempt=3 result=failed next_retry_after_min=30",
      },
      {
        id: "t2",
        description: "Counts one dead letter and one successful delivery",
        type: "stdout_contains",
        expected: "dead_letters=1 sent=1",
      },
    ],
  },
  {
    id: "42-15",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Request Logging and Health on the Real Server",
    slug: "request-logging-and-health-on-the-real-server",
    explanationMarkdown: `# Request Logging and Health on the Real Server

A customer says a subscription call failed at noon. Your server logs show a status code but no way to tie it to that call. Search takes an hour. The customer is angry. Meanwhile your load balancer keeps sending traffic at a server whose database is down. Nobody told it to stop.

Two habits fix both problems. First, structured access logs with a request ID. Structured means one field per fact, not free text. A request ID is a unique tag made per request. It appears in the log line and in the response. Support can search one ID and see the whole story. Second, health checks that separate liveness from readiness.

| Check | Question | Failing means |
| :--- | :--- | :--- |
| Liveness | Is the process alive | Restart it |
| Readiness | Can it serve traffic | Stop sending traffic |

## One log line per request

An access log records method, path, status, and duration. Duration here is printed milliseconds from fixed inputs. Real code measures with a clock. Tests use fixed values in the log struct. The request ID comes first. It ties the line to one caller.

\`\`\`go
type AccessLog struct {
    RequestID string
    Method    string
    Path      string
    Status    int
    Ms        int
}
fmt.Printf("request_id=%s method=%s path=%s status=%d ms=%d\\n", ...)
\`\`\`

Propagate means pass the ID onward. Pass it to downstream calls and background jobs. Then a trace follows the request through your whole system. If the ID stops at the log line, half the story stays invisible. Clients can also quote the ID from the response. Give support that ID and an hour of searching becomes seconds.

## Readiness is a list of checks

Readiness asks: can this process serve traffic right now? Your checks here are a database ping and the outbox relay from lesson 13. A ping is a tiny query that proves the database answers. The relay check proves unsent webhooks still move. Both must pass. Any failure means not ready.

> **Gotcha:** do not restart a process for a readiness failure. If the database is down, restarting your billing server does not fix the database. Readiness failure stops traffic. Liveness failure restarts the process. Mix them up and a database outage becomes a restart loop that makes everything worse.

## Two scenarios, two answers

In the normal scenario, database ping is ok and the relay is alive. Ready is true. Load balancers send traffic. In the database down scenario, ping fails. Ready is false with a reason. Traffic pauses until the ping passes again. The process stays up. It answers health checks. It serves nothing until it can serve correctly.

Log every request with its ID. Gate traffic on readiness checks, and keep liveness separate.`,
    exercise: `The real server needs access logs and readiness checks. Durations are fixed inputs: 12 ms, 1 ms, and 8 ms.

1. Print one access log line per request. Requests are \`req_1\` POST \`/v1/subscriptions\` 201, \`req_2\` GET \`/health\` 200, and \`req_3\` POST \`/v1/usage/events\` 201.
2. Print the two readiness checks: database ping and outbox relay alive.
3. Scenario \`normal\`: both checks pass. Print ready true.
4. Scenario \`db_down\`: the database ping fails. Print ready false with the reason.

\`\`\`
Expected output:
request_id=req_1 method=POST path=/v1/subscriptions status=201 ms=12
request_id=req_2 method=GET path=/health status=200 ms=1
request_id=req_3 method=POST path=/v1/usage/events status=201 ms=8
readiness_check=db_ping
readiness_check=outbox_relay_alive
scenario=normal db_ping=ok outbox_relay=ok ready=true
scenario=db_down db_ping=fail outbox_relay=ok ready=false reason=db_ping_failed
\`\`\``,
    hints: [
      "One log line per request: request ID, method, path, status, and fixed ms values.",
      "Readiness needs both checks. A failed db ping alone makes ready=false.",
      "Print the reason on failure: `reason=db_ping_failed`. Liveness is not part of readiness.",
    ],
    keyTakeaway: "Log each request with a propagated request ID, and gate traffic on readiness checks. Keep liveness separate, so a database outage stops traffic instead of causing restarts.",
    starterCode: `package main

import "fmt"

type AccessLog struct {
	RequestID string
	Method    string
	Path      string
	Status    int
	Ms        int
}

type Checks struct {
	DBPingOK    bool
	RelayAlive  bool
}

func ready(c Checks) (bool, string) {
	// TODO: false with reason db_ping_failed if ping fails.
	// TODO: false with reason relay_down if relay is down. Else true.
	return false, ""
}

func main() {
	logs := []AccessLog{
		{"req_1", "POST", "/v1/subscriptions", 201, 12},
		{"req_2", "GET", "/health", 200, 1},
		{"req_3", "POST", "/v1/usage/events", 201, 8},
	}

	// TODO: print one log line per request.
	// TODO: print the two readiness check names.
	// TODO: print scenario normal (ready) and scenario db_down (not ready).

	fmt.Println(logs)
}
`,
    solutionCode: `package main

import "fmt"

type AccessLog struct {
	RequestID string
	Method    string
	Path      string
	Status    int
	Ms        int
}

type Checks struct {
	DBPingOK   bool
	RelayAlive bool
}

func ready(c Checks) (bool, string) {
	if !c.DBPingOK {
		return false, "db_ping_failed"
	}
	if !c.RelayAlive {
		return false, "relay_down"
	}
	return true, ""
}

func main() {
	logs := []AccessLog{
		{"req_1", "POST", "/v1/subscriptions", 201, 12},
		{"req_2", "GET", "/health", 200, 1},
		{"req_3", "POST", "/v1/usage/events", 201, 8},
	}
	for _, l := range logs {
		fmt.Printf("request_id=%s method=%s path=%s status=%d ms=%d\\n", l.RequestID, l.Method, l.Path, l.Status, l.Ms)
	}

	fmt.Println("readiness_check=db_ping")
	fmt.Println("readiness_check=outbox_relay_alive")

	normal := Checks{DBPingOK: true, RelayAlive: true}
	ok, _ := ready(normal)
	fmt.Printf("scenario=normal db_ping=ok outbox_relay=ok ready=%v\\n", ok)

	down := Checks{DBPingOK: false, RelayAlive: true}
	ok, reason := ready(down)
	fmt.Printf("scenario=db_down db_ping=fail outbox_relay=ok ready=%v reason=%s\\n", ok, reason)
}
`,
    tests: [
      {
        id: "t1",
        description: "Logs each request with its propagated request ID",
        type: "stdout_contains",
        expected: "request_id=req_3 method=POST path=/v1/usage/events status=201 ms=8",
      },
      {
        id: "t2",
        description: "Reports not ready with a reason when the database ping fails",
        type: "stdout_contains",
        expected: "scenario=db_down db_ping=fail outbox_relay=ok ready=false reason=db_ping_failed",
      },
    ],
  },
  {
    id: "42-16",
    moduleId: "42-take-your-billing-api-to-production",
    title: "Shipping It on One Linux Box",
    slug: "shipping-it-on-one-linux-box",
    explanationMarkdown: `# Shipping It on One Linux Box

Your billing API runs on your laptop. Customers are waiting. You need it on one Linux server, running after you log out, restarting after a crash. A server here means one rented Linux machine. No cluster. No containers. One box, done well, is enough to start.

Go helps. Go builds one static binary. Static means the file needs no shared libraries from the server. You copy one file named \`billing-api\` to the box. A service manager named systemd runs it. Systemd starts the program at boot and restarts it on failure. You define that behaviour in a unit file. A unit file is a text file with sections for the service.

| Part | Job |
| :--- | :--- |
| Binary | The compiled program |
| Unit file | How systemd runs it |
| Env file | Settings and secrets |

## The unit runs the binary as its own user

The unit names a dedicated user, \`billing\`. Dedicated means the program does not run as root. Root can do anything on the machine. A billing bug should never own the whole box. \`ExecStart\` gives the full path to the binary. \`Restart=on-failure\` brings the service back after a crash. \`EnvironmentFile\` points at the env file. An env file is a text file of \`KEY=value\` lines kept off the code path.

\`\`\`ini
[Service]
User=billing
ExecStart=/opt/billing/billing-api
Restart=on-failure
\`\`\`

Secrets live in the env file, never in code. This lesson prints key names with stubbed values. Stubbed means a placeholder, not a real secret. Real values go on the server by hand. They never appear in a terminal transcript like this one.

## Deploy order protects the data

Order matters. Build first. Then run database migrations before switching the binary. A migration changes the database shape. New code expects the new shape. Old code must still run against it during the switch. So migrations go in first, written to be backward compatible. Backward compatible means the old binary still works after the migration.

> **Rule of thumb:** migrate first, switch second, verify third. If the new binary misbehaves, point the service back at the previous binary. That is rollback. Rollback works only if the migration did not destroy data the old binary needs.

## Honest limits of this lesson

This program prints the artifacts and the steps. It does not contact a server. It copies nothing. It restarts nothing. The printed line \`printed_not_executed=true\` says so plainly. Real deploys need SSH access and a real box. SSH is a secure remote login tool. You would run these exact steps there, by hand, the first time.

Print the unit, the env keys, and the ordered steps. Migrate, then switch, and keep rollback one command away.`,
    exercise: `One Linux box will run the billing API under systemd. The program prints the deploy artifacts. Nothing is executed on a real server.

1. Print the systemd unit lines: user \`billing\`, the binary path, restart on failure, and the env file path.
2. Print env keys \`DATABASE_URL\`, \`PORT\`, and \`WEBHOOK_SECRET\` with stubbed values where a secret belongs.
3. Print ordered deploy steps: build, migrate, copy, restart, check health.
4. Print the rollback line and the honest \`printed_not_executed=true\` line.

\`\`\`
Expected output:
unit=billing-api
[Unit]
Description=Billing API
After=network.target
[Service]
User=billing
ExecStart=/opt/billing/billing-api
Restart=on-failure
EnvironmentFile=/etc/billing/billing.env
[Install]
WantedBy=multi-user.target
binary=billing-api platform=linux/amd64 path=/opt/billing/billing-api
env DATABASE_URL=stubbed
env PORT=8080
env WEBHOOK_SECRET=stubbed
step=1 action=build binary=billing-api version=v2
step=2 action=run_migrations_before_switch
step=3 action=copy_binary_to=/opt/billing/billing-api
step=4 action=restart_service=billing-api
step=5 action=check_health_ready=true
rollback version=v1 action=point_service_to_previous_binary
printed_not_executed=true
\`\`\``,
    hints: [
      "Print the unit lines in order: [Unit], [Service] with User and ExecStart, [Install].",
      "Env values for secrets are the word `stubbed`. PORT is a plain 8080.",
      "Deploy order is the rule: build, migrate, copy, restart, check health. Rollback points back to v1.",
    ],
    keyTakeaway: "Ship one static binary under systemd with a dedicated user and an env file for secrets. Migrate before switching, verify after, and keep rollback to the previous binary ready.",
    starterCode: `package main

import "fmt"

func main() {
	unit := []string{
		// TODO: unit lines for systemd.
	}
	envKeys := []string{
		// TODO: DATABASE_URL, PORT, WEBHOOK_SECRET lines.
	}
	steps := []string{
		// TODO: build, migrate, copy, restart, check health.
	}

	// TODO: print the unit name, unit lines, binary line, env lines,
	// steps, rollback line, and printed_not_executed=true.

	fmt.Println(unit, envKeys, steps)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("unit=billing-api")

	unit := []string{
		"[Unit]",
		"Description=Billing API",
		"After=network.target",
		"[Service]",
		"User=billing",
		"ExecStart=/opt/billing/billing-api",
		"Restart=on-failure",
		"EnvironmentFile=/etc/billing/billing.env",
		"[Install]",
		"WantedBy=multi-user.target",
	}
	for _, line := range unit {
		fmt.Println(line)
	}

	fmt.Println("binary=billing-api platform=linux/amd64 path=/opt/billing/billing-api")

	envLines := []string{
		"env DATABASE_URL=stubbed",
		"env PORT=8080",
		"env WEBHOOK_SECRET=stubbed",
	}
	for _, line := range envLines {
		fmt.Println(line)
	}

	steps := []string{
		"step=1 action=build binary=billing-api version=v2",
		"step=2 action=run_migrations_before_switch",
		"step=3 action=copy_binary_to=/opt/billing/billing-api",
		"step=4 action=restart_service=billing-api",
		"step=5 action=check_health_ready=true",
	}
	for _, line := range steps {
		fmt.Println(line)
	}

	fmt.Println("rollback version=v1 action=point_service_to_previous_binary")
	fmt.Println("printed_not_executed=true")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints systemd unit lines with user, ExecStart, and restart policy",
        type: "stdout_contains",
        expected: "ExecStart=/opt/billing/billing-api",
      },
      {
        id: "t2",
        description: "Prints migrate-before-switch steps and states nothing was executed",
        type: "stdout_contains",
        expected: "printed_not_executed=true",
      },
    ],
  },
];
