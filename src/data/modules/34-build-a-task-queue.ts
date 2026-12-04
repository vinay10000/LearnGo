import type { Lesson } from "@/types/curriculum";

export const MODULE_34_LESSONS: Lesson[] = [
  {
    id: "34-01",
    moduleId: "34-build-a-task-queue",
    title: "The Job Model and the Queue Seam",
    slug: "the-job-model-and-the-queue-seam",
    explanationMarkdown: `# The Job Model and the Queue Seam

A request comes in and you need to send a welcome email. The user should not wait for it, so you write \`go sendEmail(...)\` and move on. That works until the process restarts mid-send, or the mail server is down, or someone asks which emails failed. A goroutine has no name, no state, and no way to be retried. A job queue is how you turn the work into a value you can store, inspect, and hand back.

## The job is a record you can store

Six fields cover almost every queue you will meet:

\`\`\`go
type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}
\`\`\`

\`Type\` tells the worker which handler to call, so one pool can serve email, image resizing, and reports. \`Payload\` is the small bit of data the handler needs, usually JSON. \`Attempts\` counts failures so the queue knows when to stop. \`RunAt\` is when the job becomes eligible, which is how delays come for free. \`Status\` is the only field that changes while the job lives.

## Status moves in one direction

Four values, each with one meaning:

| Status | Meaning |
| :--- | :--- |
| \`queued\` | waiting for a worker |
| \`running\` | a worker holds it right now |
| \`done\` | finished and acknowledged |
| \`dead\` | out of attempts, parked for a person |

A job goes \`queued\` to \`running\` when a worker takes it, then to \`done\` or \`dead\`. It should never leave \`done\`. If you find yourself writing that transition, you have found a bug in your ack logic.

## The seam is an interface, not a channel

The worker needs four operations and nothing else:

\`\`\`go
type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}
\`\`\`

A channel can do the first two. It cannot do the last two, because \`Ack\` and \`Nack\` are about a job that already left the channel. The moment you need to know "did this job finish?", you need state that a channel does not keep, and the interface is where that state lives.

> **Why it matters:** a worker written against \`Queue\` does not care whether jobs sit in a channel, a Postgres table, or Redis. You start with the in-memory version and swap in a real broker later without touching the worker.

## The worker never sees the storage

\`processOne\` takes a \`Queue\`, calls \`Dequeue\`, handles one job, and calls \`Ack\`. That is the whole contract. Keep it that small and every later lesson (retries, dead letters, timeouts) slots in behind the same four methods instead of changing every call site.

An error from \`Ack\` is worth printing. It usually means the job was already reassigned, and ignoring it hides a double run. Silent acks are how duplicate emails reach customers.

Start with the interface and one honest in-memory implementation. Do not reach for a broker until the interface starts to hurt.`,
    exercise: `You are moving the email sender out of the HTTP handler. Before any worker exists, you need the job record and one queue implementation the worker can talk to.

1. Define \`Job\` with \`ID\`, \`Type\`, \`Payload\`, \`Attempts\`, \`RunAt\`, and \`Status\`.
2. Define the four status constants and the \`Queue\` interface with \`Enqueue\`, \`Dequeue\`, \`Ack\`, and \`Nack\`.
3. Implement \`MemoryQueue\` so \`Dequeue\` marks the job \`running\` and remembers it, so \`Ack\` can set it to \`done\`.
4. Queue three jobs, then process them one at a time, plus one extra call that finds the queue empty.
5. Print the final states as \`states j1=done j2=done j3=done\`.

\`\`\`
Expected output:
queued j1 email
queued j2 resize
queued j3 report
dequeued j1 running
acked j1 done
dequeued j2 running
acked j2 done
dequeued j3 running
acked j3 done
queue empty
remaining 0
states j1=done j2=done j3=done
statuses queued running done dead
\`\`\``,
    hints: [
      "`Dequeue` hands the job out, so the queue must remember which IDs are running. Keep a `map[string]string` of ID to status next to the pending slice.",
      "Set `j.Status = StatusRunning` on the copy you return, and write the same value into the map.",
      "`Ack` returns an error when `q.state[id]` is not `running`, and sets it to `StatusDone` otherwise.",
    ],
    keyTakeaway:
      "Model a job as a record with a status, and let the worker depend on a small `Queue` interface. A channel carries jobs, but it cannot remember what happened after dequeue.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type MemoryQueue struct {
	pending []Job
}

func (q *MemoryQueue) Enqueue(j Job) error {
	// TODO: default the status to queued before you store the job
	q.pending = append(q.pending, j)
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	// TODO: take the first job, mark it running, and return true
	return Job{}, false
}

func (q *MemoryQueue) Ack(id string) error              { return nil }
func (q *MemoryQueue) Nack(id string, err error) error { return nil }

func main() {
	q := &MemoryQueue{}
	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "resize", Payload: "avatar.png"},
		{ID: "j3", Type: "report", Payload: "2026-11"},
	} {
		q.Enqueue(j)
		fmt.Println("queued", j.ID, j.Type)
	}

	fmt.Println("remaining", len(q.pending))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type MemoryQueue struct {
	pending []Job
	state   map[string]string
}

func NewMemoryQueue() *MemoryQueue {
	return &MemoryQueue{state: map[string]string{}}
}

func (q *MemoryQueue) Enqueue(j Job) error {
	if j.Status == "" {
		j.Status = StatusQueued
	}
	q.state[j.ID] = j.Status
	q.pending = append(q.pending, j)
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	if len(q.pending) == 0 {
		return Job{}, false
	}
	j := q.pending[0]
	q.pending = q.pending[1:]
	j.Status = StatusRunning
	q.state[j.ID] = StatusRunning
	return j, true
}

func (q *MemoryQueue) Ack(id string) error {
	if q.state[id] != StatusRunning {
		return fmt.Errorf("job %s is not running", id)
	}
	q.state[id] = StatusDone
	return nil
}

func (q *MemoryQueue) Nack(id string, err error) error {
	if q.state[id] != StatusRunning {
		return fmt.Errorf("job %s is not running", id)
	}
	q.state[id] = StatusQueued
	return nil
}

func processOne(q Queue) {
	j, ok := q.Dequeue()
	if !ok {
		fmt.Println("queue empty")
		return
	}
	fmt.Println("dequeued", j.ID, j.Status)
	if err := q.Ack(j.ID); err != nil {
		fmt.Println("ack failed:", err)
		return
	}
	fmt.Println("acked", j.ID, StatusDone)
}

func main() {
	q := NewMemoryQueue()
	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "resize", Payload: "avatar.png"},
		{ID: "j3", Type: "report", Payload: "2026-11"},
	} {
		q.Enqueue(j)
		fmt.Println("queued", j.ID, j.Type)
	}

	processOne(q)
	processOne(q)
	processOne(q)
	processOne(q)

	fmt.Println("remaining", len(q.pending))
	fmt.Println("states", "j1="+q.state["j1"], "j2="+q.state["j2"], "j3="+q.state["j3"])
	fmt.Println("statuses", StatusQueued, StatusRunning, StatusDone, StatusDead)
}
`,
    tests: [
      {
        id: "t1",
        description: "Queues three jobs, acks them, and reports every state",
        type: "stdout_exact",
        expected: `queued j1 email
queued j2 resize
queued j3 report
dequeued j1 running
acked j1 done
dequeued j2 running
acked j2 done
dequeued j3 running
acked j3 done
queue empty
remaining 0
states j1=done j2=done j3=done
statuses queued running done dead`,
      },
    ],
  },
  {
    id: "34-02",
    moduleId: "34-build-a-task-queue",
    title: "Enqueue and Dequeue",
    slug: "enqueue-and-dequeue",
    explanationMarkdown: `# Enqueue and Dequeue

The interface asks for two operations. Go already ships a type that does both: a buffered channel. \`Queue\` is a channel with an opinion about state, and lesson one showed where the extra state goes. Now build the channel part and get the two edge cases right, because both of them can freeze your API.

## A buffered channel is a queue

\`\`\`go
type ChannelQueue struct {
	ch chan Job
}

func NewChannelQueue(size int) *ChannelQueue {
	return &ChannelQueue{ch: make(chan Job, size)}
}
\`\`\`

\`make(chan Job, 4)\` holds four jobs before anything blocks. Send on one side, receive on the other, first in first out. No index maths and no locking of your own, because the runtime owns the queue.

The size is a decision, not a default. Too small and a short burst turns into errors at the API. Too large and a slow consumer hides behind the buffer until memory is the problem instead. Pick a number you can explain.

## A blocked receive cannot say no

A worker calls \`Dequeue\` when it is ready for work. If the queue is empty, the worker should be told, not parked:

\`\`\`go
select {
case j := <-q.ch:
	return j, true
default:
	return Job{}, false
}
\`\`\`

\`select\` with \`default\` is the non-blocking receive. Go checks the channel once and runs \`default\` immediately when nothing is waiting. The \`bool\` in the return values is exactly that answer, which is why the interface uses it.

> **Gotcha:** a plain \`j := <-q.ch\` on an empty channel waits until a job arrives. That is correct in some designs, but it cannot report "empty", so it does not fit this interface and it cannot be tested with a finished queue.

## The send needs the same guard

\`Enqueue\` can block too, and this is the case people forget. Four jobs in a four-slot buffer, and the producer that keeps sending freezes the HTTP handler that called it. Guard the send:

\`\`\`go
select {
case q.ch <- j:
	return nil
default:
	return fmt.Errorf("queue full")
}
\`\`\`

A full queue is now an error the caller can handle, usually with a 503 and a retry later. The alternative is returning \`nil\` after dropping the job, which is worse: the caller believes the work was accepted and nobody ever runs it.

## Order is a promise you get for free

A channel is FIFO. Push \`j1\`, \`j2\`, \`j3\` and they are handed out in that order, even with several consumers. The order they finish in is a different story, and lesson three deals with it. The hand-out order is why a queue is easy to reason about.

The exercise shows both edges. A fifth job into a four-slot queue fails with a clear message, and the fifth dequeue finds nothing. Neither call waits.

Never let a queue method block without a way to say no.`,
    exercise: `The API handler now enqueues email jobs and a worker drains them. The queue holds four jobs, and both ends must answer immediately instead of hanging the caller.

1. Implement \`ChannelQueue\` over a buffered \`chan Job\`, with a constructor that takes the buffer size.
2. \`Enqueue\` returns an error when the buffer is full and \`nil\` when the job is accepted.
3. \`Dequeue\` returns \`(Job{}, false)\` when the buffer is empty.
4. Enqueue five jobs into a four-slot queue and print \`enqueued <id> <type>\` or \`enqueue failed: queue full\`.
5. Drain the queue, then print \`empty\` on the extra call.

\`\`\`
Expected output:
enqueued j1 email
enqueued j2 resize
enqueued j3 report
enqueued j4 audit
enqueue failed: queue full
dequeued j1 email
dequeued j2 resize
dequeued j3 report
dequeued j4 audit
empty
\`\`\``,
    hints: [
      "`select` with a `default` branch never waits. It takes the ready case, or falls through immediately.",
      "Use `select { case q.ch <- j: return nil; default: return fmt.Errorf(\"queue full\") }` in `Enqueue`, and the receive form in `Dequeue`.",
      "`NewChannelQueue(4)` gives four slots, so the fifth job, `j5`, is the one that fails.",
    ],
    keyTakeaway:
      "A buffered channel is a FIFO queue, and `select` with `default` turns a send or a receive into a non-blocking call that can report full or empty.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type ChannelQueue struct {
	ch chan Job
}

func NewChannelQueue(size int) *ChannelQueue {
	return &ChannelQueue{ch: make(chan Job, size)}
}

func (q *ChannelQueue) Enqueue(j Job) error {
	if len(q.ch) == cap(q.ch) {
		return fmt.Errorf("queue full")
	}
	q.ch <- j
	return nil
}

func (q *ChannelQueue) Dequeue() (Job, bool) {
	// TODO: take a job without blocking, and report false when empty
	return Job{}, false
}

// Ack and Nack do nothing yet. Tracking in-flight jobs arrives later.
func (q *ChannelQueue) Ack(id string) error              { return nil }
func (q *ChannelQueue) Nack(id string, err error) error { return nil }

func main() {
	q := NewChannelQueue(4)
	jobs := []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "resize", Payload: "avatar.png"},
		{ID: "j3", Type: "report", Payload: "2026-11"},
		{ID: "j4", Type: "audit", Payload: "2026-12"},
		{ID: "j5", Type: "email", Payload: "invoice"},
	}

	for _, j := range jobs {
		if err := q.Enqueue(j); err != nil {
			fmt.Println("enqueue failed:", err)
			continue
		}
		fmt.Println("enqueued", j.ID, j.Type)
	}

	for i := 0; i < 5; i++ {
		j, ok := q.Dequeue()
		if !ok {
			fmt.Println("empty")
			break
		}
		fmt.Println("dequeued", j.ID, j.Type)
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type ChannelQueue struct {
	ch chan Job
}

func NewChannelQueue(size int) *ChannelQueue {
	return &ChannelQueue{ch: make(chan Job, size)}
}

func (q *ChannelQueue) Enqueue(j Job) error {
	select {
	case q.ch <- j:
		return nil
	default:
		return fmt.Errorf("queue full")
	}
}

func (q *ChannelQueue) Dequeue() (Job, bool) {
	select {
	case j := <-q.ch:
		return j, true
	default:
		return Job{}, false
	}
}

// Ack and Nack do nothing yet. Tracking in-flight jobs arrives later.
func (q *ChannelQueue) Ack(id string) error              { return nil }
func (q *ChannelQueue) Nack(id string, err error) error { return nil }

func main() {
	q := NewChannelQueue(4)
	jobs := []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "resize", Payload: "avatar.png"},
		{ID: "j3", Type: "report", Payload: "2026-11"},
		{ID: "j4", Type: "audit", Payload: "2026-12"},
		{ID: "j5", Type: "email", Payload: "invoice"},
	}

	for _, j := range jobs {
		if err := q.Enqueue(j); err != nil {
			fmt.Println("enqueue failed:", err)
			continue
		}
		fmt.Println("enqueued", j.ID, j.Type)
	}

	for i := 0; i < 5; i++ {
		j, ok := q.Dequeue()
		if !ok {
			fmt.Println("empty")
			break
		}
		fmt.Println("dequeued", j.ID, j.Type)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Fills the four-slot queue, rejects the fifth job, drains in order",
        type: "stdout_exact",
        expected: `enqueued j1 email
enqueued j2 resize
enqueued j3 report
enqueued j4 audit
enqueue failed: queue full
dequeued j1 email
dequeued j2 resize
dequeued j3 report
dequeued j4 audit
empty`,
      },
    ],
  },
  {
    id: "34-03",
    moduleId: "34-build-a-task-queue",
    title: "A Worker Pool",
    slug: "a-worker-pool",
    explanationMarkdown: `# A Worker Pool

One worker is a queue with a person attached. It handles one job at a time, so a slow email send holds up every resize behind it. Adding goroutines fixes the throughput and creates a new problem: results arrive in a different order every run, and any check that compares output line by line fails at random.

## Fix the number of workers, not the work

Start \`n\` goroutines and let them read from one channel:

\`\`\`go
for i := 0; i < workers; i++ {
	wg.Add(1)
	go func() {
		defer wg.Done()
		for j := range jobCh {
			resCh <- handle(j)
		}
	}()
}
\`\`\`

The channel is the throttle. With three workers, at most three jobs run at once, however many are waiting. That number is a capacity decision: match it to what the downstream service can take, not to the number of CPUs.

## Three goroutines with three jobs

The pattern has a feeder, the workers, and a closer:

1. The feeder sends every job, then closes \`jobCh\`. Closing is how the workers' \`range\` loop ends.
2. Each worker reads until the channel closes, then calls \`Done\`.
3. A third goroutine waits on the \`WaitGroup\` and closes the results channel.

Without that third goroutine, the collector never learns that the workers are finished. And \`wg.Wait()\` cannot go in the collector, because the collector is busy draining results while the workers block on a full results channel. A separate goroutine that only waits and closes is the clean answer.

> **Rule of thumb:** exactly one goroutine owns closing a channel. Two candidates for that job is a panic waiting for the right interleaving.

## Results need a stable order

Workers finish whenever they finish. \`j3\` may land before \`j1\`, and the same code can produce a different order on the next run. Do not fix this with sleeps, and do not drop back to one worker. Sort at the end:

\`\`\`go
sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
\`\`\`

Every report built from concurrent work needs a sort key. The job ID is the natural one: unique, stable, and meaningful to a reader.

## Collect, then print

Do not print inside a worker. Two workers printing at once interleave partial lines, and the output changes between runs even when the work is identical. Workers produce values. One goroutine prints them after everyone has stopped.

The exercise runs six jobs on three workers and prints them in ID order. That report is byte for byte the same on every run, which is what makes it testable.`,
    exercise: `The email worker keeps up, but a batch of report jobs with image resizes behind it does not. You are adding a fixed pool and a stable report.

1. Keep \`Job\` and add \`Result\` with \`ID\` and \`Out\`.
2. Write \`run(jobs []Job, workers int) []Result\` that starts exactly \`workers\` goroutines reading from one jobs channel.
3. Use a \`sync.WaitGroup\` so the function returns only after every worker has exited, and close the results channel from a separate goroutine.
4. Sort the results by \`ID\` before returning.
5. Run six jobs on three workers, where \`Out\` is the payload in upper case, and print \`workers 3\`, \`processed 6\`, then \`<id> <out>\` per job.

\`\`\`
Expected output:
workers 3
processed 6
j1 WELCOME
j2 AVATAR.PNG
j3 2026-11
j4 RESET
j5 COVER.JPG
j6 2026-12
\`\`\``,
    hints: [
      "Send every job from its own goroutine, then `close(jobCh)`, so each worker's `range` can end.",
      "`go func() { wg.Wait(); close(resCh) }()` is the closer, and the collector ranges over `resCh`.",
      "Sort with `sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })` before returning.",
    ],
    keyTakeaway:
      "Bound concurrency with a fixed number of workers on one channel, and sort results before printing. Workers finish in any order, so the order is yours to impose.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Result struct {
	ID  string
	Out string
}

func run(jobs []Job, workers int) []Result {
	// TODO: start the requested number of goroutines on one jobs channel,
	// wait with a sync.WaitGroup, and collect the results.
	return nil
}

func main() {
	jobs := []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "resize", Payload: "avatar.png"},
		{ID: "j3", Type: "report", Payload: "2026-11"},
		{ID: "j4", Type: "email", Payload: "reset"},
		{ID: "j5", Type: "resize", Payload: "cover.jpg"},
		{ID: "j6", Type: "report", Payload: "2026-12"},
	}

	workers := 3
	results := run(jobs, workers)

	fmt.Println("workers", workers)
	fmt.Println("processed", len(results))
	for _, r := range results {
		fmt.Println(r.ID, r.Out)
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"strings"
	"sync"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Result struct {
	ID  string
	Out string
}

func run(jobs []Job, workers int) []Result {
	jobCh := make(chan Job)
	resCh := make(chan Result)

	var wg sync.WaitGroup
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobCh {
				resCh <- Result{ID: j.ID, Out: strings.ToUpper(j.Payload)}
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
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "resize", Payload: "avatar.png"},
		{ID: "j3", Type: "report", Payload: "2026-11"},
		{ID: "j4", Type: "email", Payload: "reset"},
		{ID: "j5", Type: "resize", Payload: "cover.jpg"},
		{ID: "j6", Type: "report", Payload: "2026-12"},
	}

	workers := 3
	results := run(jobs, workers)

	fmt.Println("workers", workers)
	fmt.Println("processed", len(results))
	for _, r := range results {
		fmt.Println(r.ID, r.Out)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Processes six jobs on three workers and prints them sorted by ID",
        type: "stdout_exact",
        expected: `workers 3
processed 6
j1 WELCOME
j2 AVATAR.PNG
j3 2026-11
j4 RESET
j5 COVER.JPG
j6 2026-12`,
      },
    ],
  },
  {
    id: "34-04",
    moduleId: "34-build-a-task-queue",
    title: "Graceful Shutdown",
    slug: "graceful-shutdown",
    explanationMarkdown: `# Graceful Shutdown

You deploy at 3pm, the process gets a signal, and \`main\` returns. Whatever was half-done is gone and whatever was queued never runs. A queue that cannot stop cleanly either loses work or refuses to stop. The fix is a context, a place to check it, and a rule about work that is already in flight.

## Cancel the feed, not the workers

Cancellation should stop new work from entering. It should not cut off the job a worker is halfway through, because sending an email twice is worse than sending it late.

So the check lives at the feeder:

\`\`\`go
feed:
for _, j := range jobs {
	if ctx.Err() != nil {
		break feed
	}
	select {
	case jobCh <- j:
		fed++
	case <-ctx.Done():
		break feed
	}
}
\`\`\`

The label matters. A bare \`break\` inside a \`select\` leaves the \`select\`, not the loop, which is a quiet way to write a feeder that never stops.

## Drain means close, then wait

Once the feeder stops, close the jobs channel. Workers finish what they hold, see the closed channel, and return. \`wg.Wait()\` is the drain: when it returns, nothing is running and nothing else will start.

\`\`\`go
close(jobCh)
wg.Wait()
\`\`\`

The order is the point. Closing first means nothing can send on a closed channel, and waiting after means the counter is not read while workers are still writing to it.

> **Gotcha:** calling \`cancel()\` and then waiting for workers that only watch the channel is a deadlock in disguise. They never look at the context, so they never stop. Make long handlers check \`ctx\` between steps.

## Count what ran and what was skipped

A shutdown report needs three things: handled, skipped, and the reason. The reason comes from \`ctx.Err()\`, which is \`context.Canceled\` after \`cancel()\` and \`context.DeadlineExceeded\` after a timeout. Printing it tells the next person whether the stop was planned or forced.

The jobs nobody fed are not lost in a real system, because they are still in the broker. In an in-memory queue they are gone, which is exactly why you count them and print the number.

## Shutdown is a code path like any other

A stop path that only runs on deploy is a stop path that is never tested. The exercise cancels on a fixed count so the whole thing is reproducible: two workers, eight jobs, stop after three jobs have been fed. Same output on every run, no signals, no wall clock.

Treat it as normal code. It runs in production more often than you think.`,
    exercise: `Deploys are dropping work. You are adding a shutdown path that stops feeding new jobs, lets the running ones finish, and reports both counts.

1. Write \`run(ctx, cancel, jobs, workers, stopAfter)\` that starts \`workers\` goroutines on one jobs channel.
2. Feed jobs one at a time, and call \`cancel()\` as soon as \`stopAfter\` jobs have been sent.
3. On the next loop turn, notice the cancellation, stop feeding, close the channel, and wait for the workers.
4. Return the IDs of the handled jobs, sorted, plus how many were fed.
5. Print the skipped jobs and \`counts handled=3 skipped=5\`.

\`\`\`
Expected output:
workers 2
stop signal after 3 jobs
handled j1
handled j2
handled j3
skipped j4
skipped j5
skipped j6
skipped j7
skipped j8
stop reason: context canceled
counts handled=3 skipped=5
\`\`\``,
    hints: [
      "Check `ctx.Err()` at the top of the feed loop, before the `select`, or the select can still pick the send case after cancel.",
      "Label the loop `feed:` and use `break feed` inside the `select` to leave the loop rather than the select.",
      "`fed` counts successful sends, so `jobs[fed:]` is exactly the part that never ran.",
    ],
    keyTakeaway:
      "Cancel the feeder, close the channel, then wait for the workers. Work already in flight finishes, new work stops, and the report says how many of each.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

func run(ctx context.Context, cancel context.CancelFunc, jobs []Job, workers, stopAfter int) ([]string, int) {
	// TODO: feed jobs, cancel after stopAfter, then close and wait
	return nil, 0
}

func main() {
	jobs := []Job{
		{ID: "j1"}, {ID: "j2"}, {ID: "j3"}, {ID: "j4"},
		{ID: "j5"}, {ID: "j6"}, {ID: "j7"}, {ID: "j8"},
	}

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	workers, stopAfter := 2, 3
	done, fed := run(ctx, cancel, jobs, workers, stopAfter)

	fmt.Println("workers", workers)
	fmt.Println("stop signal after", stopAfter, "jobs")
	for _, id := range done {
		fmt.Println("handled", id)
	}
	for _, j := range jobs[fed:] {
		fmt.Println("skipped", j.ID)
	}
	fmt.Println("stop reason:", ctx.Err())
	fmt.Printf("counts handled=%d skipped=%d\\n", len(done), len(jobs)-fed)
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"sort"
	"sync"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

func run(ctx context.Context, cancel context.CancelFunc, jobs []Job, workers, stopAfter int) ([]string, int) {
	jobCh := make(chan Job)

	var wg sync.WaitGroup
	var mu sync.Mutex
	var done []string

	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobCh {
				// Work already in flight finishes even after cancel.
				mu.Lock()
				done = append(done, j.ID)
				mu.Unlock()
			}
		}()
	}

	fed := 0
feed:
	for _, j := range jobs {
		if ctx.Err() != nil {
			break feed
		}
		select {
		case jobCh <- j:
			fed++
			if fed == stopAfter {
				cancel()
			}
		case <-ctx.Done():
			break feed
		}
	}

	close(jobCh)
	wg.Wait()
	sort.Strings(done)
	return done, fed
}

func main() {
	jobs := []Job{
		{ID: "j1"}, {ID: "j2"}, {ID: "j3"}, {ID: "j4"},
		{ID: "j5"}, {ID: "j6"}, {ID: "j7"}, {ID: "j8"},
	}

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	workers, stopAfter := 2, 3
	done, fed := run(ctx, cancel, jobs, workers, stopAfter)

	fmt.Println("workers", workers)
	fmt.Println("stop signal after", stopAfter, "jobs")
	for _, id := range done {
		fmt.Println("handled", id)
	}
	for _, j := range jobs[fed:] {
		fmt.Println("skipped", j.ID)
	}
	fmt.Println("stop reason:", ctx.Err())
	fmt.Printf("counts handled=%d skipped=%d\\n", len(done), len(jobs)-fed)
}
`,
    tests: [
      {
        id: "t1",
        description: "Stops feeding after three jobs, finishes them, reports the rest",
        type: "stdout_exact",
        expected: `workers 2
stop signal after 3 jobs
handled j1
handled j2
handled j3
skipped j4
skipped j5
skipped j6
skipped j7
skipped j8
stop reason: context canceled
counts handled=3 skipped=5`,
      },
    ],
  },
  {
    id: "34-05",
    moduleId: "34-build-a-task-queue",
    title: "Retries with Backoff",
    slug: "retries-with-backoff",
    explanationMarkdown: `# Retries with Backoff

A mail server hiccups for two seconds and your job dies forever. Or worse, your retry loop calls it every millisecond and turns a hiccup into an outage. A retry needs three things: a reason to try again, a limit, and a wait that grows.

## Not every error deserves a retry

A timeout may work on the second try. A malformed payload will fail the same way a thousand times. Mark the temporary kind with a sentinel so the loop can tell them apart:

\`\`\`go
var ErrRetryable = errors.New("retryable")

return fmt.Errorf("%w: timeout", ErrRetryable)
\`\`\`

\`%w\` keeps the chain intact, so \`errors.Is(err, ErrRetryable)\` still matches after wrapping. Use \`%v\` by mistake and the check quietly stops working. That is a hard bug to see, because the error message looks correct in the log.

## Cap the attempts

\`\`\`go
for i := 1; i <= r.Attempts; i++ {
\`\`\`

The loop bound is the cap. Three attempts means at most three calls, then the job goes back to the queue or to the dead letter list. An uncapped retry loop is an infinite loop with a friendly name.

> **Why it matters:** every retry is a second chance for a dependency that is already unwell. Without a cap you are not retrying, you are adding load to something that is failing.

## Double the wait, and count from zero

\`\`\`go
r.Sleep(r.Backoff * time.Duration(1<<(i-1)))
\`\`\`

Attempt 1 waits \`Backoff\`, attempt 2 waits twice that, attempt 3 four times. The \`i-1\` is the part people get wrong: \`1<<0\` is 1, so the first wait is the base value. Write \`1<<i\` and your first retry already waits twice as long as you intended.

Sleep only between attempts. After the last failure there is nothing to wait for, so guard the call with \`if i < r.Attempts\`.

## Inject the sleep

\`time.Sleep\` in a test is a test that takes real seconds and cannot be trusted in CI. Take the function as a field:

\`\`\`go
Sleep func(time.Duration)
\`\`\`

In production pass \`time.Sleep\`. In the exercise pass a function that prints the duration. The control flow is identical, nothing waits, and the printed durations prove the backoff doubles. This is the same seam that makes the clock injectable in lesson eight.

The exercise runs one job that succeeds on the third attempt and one that never succeeds, so you see both the end of the retry budget and the success.`,
    exercise: `A flaky mail server fails two calls and then works. You are adding a retry wrapper that backs off, gives up, and never sleeps during a test.

1. Define \`ErrRetryable\` and a \`Handler\` type that takes a \`Job\` and returns an error.
2. Add \`Runner\` with \`Attempts int\`, \`Backoff time.Duration\`, and \`Sleep func(time.Duration)\`.
3. On each attempt print \`<id> attempt <n>: <error>\`, or \`<id> attempt <n>: ok\` on success.
4. Sleep only between attempts, with the wait doubling each time, and print \`sleep <duration>\` from the injected function.
5. When the attempts run out, print \`<id> gave up after <n> attempts\`.

\`\`\`
Expected output:
j1 attempt 1: retryable: timeout on j1
sleep 100ms
j1 attempt 2: retryable: timeout on j1
sleep 200ms
j1 attempt 3: ok
j2 attempt 1: retryable: timeout on j2
sleep 100ms
j2 attempt 2: retryable: timeout on j2
sleep 200ms
j2 attempt 3: retryable: timeout on j2
j2 gave up after 3 attempts
\`\`\``,
    hints: [
      "Wrap the sentinel with `fmt.Errorf(\"%w: timeout on %s\", ErrRetryable, j.ID)` so `errors.Is` still matches.",
      "Guard the wait with `if i < r.Attempts`, so the last failure does not sleep before giving up.",
      "The wait for attempt `i` is `r.Backoff * time.Duration(1<<(i-1))`, which gives 100ms then 200ms.",
    ],
    keyTakeaway:
      "Retry only errors that can succeed later, cap the attempts, and double the wait each time. Take the sleep function as a dependency so tests never wait.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"time"
)

var ErrRetryable = errors.New("retryable")

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Handler func(j Job) error

type Runner struct {
	Attempts int
	Backoff  time.Duration
	Sleep    func(time.Duration)
}

func (r *Runner) Run(j Job, h Handler) error {
	// TODO: retry up to r.Attempts, waiting longer each time
	return h(j)
}

func flaky(failures map[string]int, calls map[string]int) Handler {
	return func(j Job) error {
		calls[j.ID]++
		if calls[j.ID] <= failures[j.ID] {
			return fmt.Errorf("%w: timeout on %s", ErrRetryable, j.ID)
		}
		return nil
	}
}

func main() {
	sleep := func(d time.Duration) { fmt.Println("sleep", d) }
	r := &Runner{Attempts: 3, Backoff: 100 * time.Millisecond, Sleep: sleep}

	calls := map[string]int{}
	h := flaky(map[string]int{"j1": 2, "j2": 9}, calls)

	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "email", Payload: "invoice"},
	} {
		if err := r.Run(j, h); err != nil {
			fmt.Println(j.ID, "failed:", err)
		}
	}
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"time"
)

var ErrRetryable = errors.New("retryable")

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Handler func(j Job) error

type Runner struct {
	Attempts int
	Backoff  time.Duration
	Sleep    func(time.Duration)
}

func (r *Runner) Run(j Job, h Handler) error {
	var last error
	tries := 0
	for i := 1; i <= r.Attempts; i++ {
		tries = i
		err := h(j)
		if err == nil {
			fmt.Printf("%s attempt %d: ok\\n", j.ID, i)
			return nil
		}
		last = err
		fmt.Printf("%s attempt %d: %v\\n", j.ID, i, err)
		if !errors.Is(err, ErrRetryable) {
			break
		}
		if i < r.Attempts {
			r.Sleep(r.Backoff * time.Duration(1<<(i-1)))
		}
	}
	fmt.Printf("%s gave up after %d attempts\\n", j.ID, tries)
	return last
}

func flaky(failures map[string]int, calls map[string]int) Handler {
	return func(j Job) error {
		calls[j.ID]++
		if calls[j.ID] <= failures[j.ID] {
			return fmt.Errorf("%w: timeout on %s", ErrRetryable, j.ID)
		}
		return nil
	}
}

func main() {
	sleep := func(d time.Duration) { fmt.Println("sleep", d) }
	r := &Runner{Attempts: 3, Backoff: 100 * time.Millisecond, Sleep: sleep}

	calls := map[string]int{}
	h := flaky(map[string]int{"j1": 2, "j2": 9}, calls)

	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "email", Payload: "invoice"},
	} {
		r.Run(j, h)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Retries with doubling waits, succeeds once, then exhausts the budget",
        type: "stdout_exact",
        expected: `j1 attempt 1: retryable: timeout on j1
sleep 100ms
j1 attempt 2: retryable: timeout on j1
sleep 200ms
j1 attempt 3: ok
j2 attempt 1: retryable: timeout on j2
sleep 100ms
j2 attempt 2: retryable: timeout on j2
sleep 200ms
j2 attempt 3: retryable: timeout on j2
j2 gave up after 3 attempts`,
      },
    ],
  },
  {
    id: "34-06",
    moduleId: "34-build-a-task-queue",
    title: "The Dead Letter Queue",
    slug: "the-dead-letter-queue",
    explanationMarkdown: `# The Dead Letter Queue

A job that fails forever cannot stay in the queue. It keeps coming back, burning attempts and filling logs, and one day it wakes someone at 2am with no record of why. The dead letter queue is where a job goes when the queue gives up on it.

## Dead is a status, and also a place

\`dead\` is the fourth status from lesson one, and the DLQ is the list of jobs that reached it. Keep both. The status says what the job is. The DLQ is where a person looks.

\`\`\`go
type Failed struct {
	Job Job
	Err error
}
\`\`\`

Store the final error with the job. A DLQ entry without the reason is a puzzle, not a report. You want the error from the moment it was abandoned, because the dependency may be healthy again by the time anyone reads it.

## The last attempt is the trigger

\`\`\`go
j.Attempts++
if j.Attempts >= q.maxTries {
	j.Status = StatusDead
	q.dlq = append(q.dlq, Failed{Job: j, Err: err})
	return err
}
\`\`\`

Increment first, then compare. With \`maxTries\` of 3 the job runs three times: the first two Nacks requeue it and the third parks it. Compare before the increment and you get four runs, plus a report that disagrees with the config.

## Nack carries the answer

\`Nack\` returns \`nil\` when the job went back to the queue, and the error when it was parked. That small choice matters: the caller knows whether this was an ordinary retry or the end of the line, without inspecting queue internals or counting attempts itself.

> **Gotcha:** dead lettering is not a fix. Nothing retries the job and nothing pages you. Either a person reads the DLQ, or you have built a quiet place for work to disappear.

## Retries go to the front in this queue

A real queue delays a retry, usually with \`RunAt\` and a backoff. This simplified queue puts the retried job at the front of the pending list so you can watch its attempts run back to back. When you add scheduling later, the job gets a future \`RunAt\` instead and the order stops mattering.

Replay is a separate tool, not a worker behaviour. Read the dead jobs, reset \`Attempts\`, and enqueue them again after the bug is fixed. Do not let the worker retry a dead job on its own, because a payload that fails deterministically will come straight back and fill the DLQ again.

The exercise runs two jobs. One succeeds immediately. One fails every time and ends up in the DLQ with its final error attached.`,
    exercise: `Reports keep failing with a timeout and the queue keeps handing the same job back. You are adding a dead letter queue so a hopeless job is parked with its final error.

1. Add \`Failed{Job Job, Err error}\` and a \`dlq []Failed\` field to \`MemoryQueue\`.
2. Give the queue a \`maxTries\` value. \`Nack\` increments \`Attempts\` and requeues the job while attempts remain.
3. On the last attempt, set \`Status\` to \`dead\`, append to the DLQ, and return the error from \`Nack\`.
4. Print \`<id> done after <n> attempt(s)\`, \`<id> attempt <n> failed: <error>\`, and \`<id> moved to dlq: <error>\`.
5. Print \`dlq <n>\` and one \`<id> <error> attempts=<n>\` line per dead job.

\`\`\`
Expected output:
j1 done after 1 attempt(s)
j2 attempt 1 failed: retryable: timeout
j2 attempt 2 failed: retryable: timeout
j2 attempt 3 failed: retryable: timeout
j2 moved to dlq: retryable: timeout
dlq 1
j2 retryable: timeout attempts=3
\`\`\``,
    hints: [
      "Increment `Attempts` inside `Nack`, then compare it with `maxTries`, so three tries means three runs.",
      "Return the error from `Nack` only when the job is dead lettered, and `nil` when it goes back to the queue.",
      "`q.pending = append([]Job{j}, q.pending...)` puts the retry at the front so it runs next.",
    ],
    keyTakeaway:
      "A job that runs out of attempts moves to the dead letter queue with its final error. The status says dead, the DLQ says why, and a person decides what happens next.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

var ErrRetryable = errors.New("retryable")

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type Failed struct {
	Job Job
	Err error
}

type MemoryQueue struct {
	pending  []Job
	running  map[string]Job
	dlq      []Failed
	maxTries int
}

func NewMemoryQueue(maxTries int) *MemoryQueue {
	return &MemoryQueue{running: map[string]Job{}, maxTries: maxTries}
}

func (q *MemoryQueue) Enqueue(j Job) error {
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	if len(q.pending) == 0 {
		return Job{}, false
	}
	j := q.pending[0]
	q.pending = q.pending[1:]
	j.Status = StatusRunning
	q.running[j.ID] = j
	return j, true
}

func (q *MemoryQueue) Ack(id string) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	j.Status = StatusDone
	return nil
}

func (q *MemoryQueue) Nack(id string, err error) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	// TODO: requeue while attempts remain, dead letter on the last one
	j.Status = StatusQueued
	return nil
}

func main() {
	q := NewMemoryQueue(3)
	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "report", Payload: "2026-11"},
	} {
		q.Enqueue(j)
	}

	calls := map[string]int{}
	failures := map[string]int{"j2": 99}

	for {
		j, ok := q.Dequeue()
		if !ok {
			break
		}
		calls[j.ID]++
		var err error
		if calls[j.ID] <= failures[j.ID] {
			err = fmt.Errorf("%w: timeout", ErrRetryable)
		}
		if err == nil {
			q.Ack(j.ID)
			fmt.Printf("%s done after %d attempt(s)\\n", j.ID, j.Attempts+1)
			continue
		}
		fmt.Printf("%s attempt %d failed: %v\\n", j.ID, j.Attempts+1, err)
		if nerr := q.Nack(j.ID, err); nerr != nil {
			fmt.Printf("%s moved to dlq: %v\\n", j.ID, nerr)
		}
	}

	fmt.Println("dlq", len(q.dlq))
	for _, f := range q.dlq {
		fmt.Printf("%s %v attempts=%d\\n", f.Job.ID, f.Err, f.Job.Attempts)
	}
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

var ErrRetryable = errors.New("retryable")

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type Failed struct {
	Job Job
	Err error
}

type MemoryQueue struct {
	pending  []Job
	running  map[string]Job
	dlq      []Failed
	maxTries int
}

func NewMemoryQueue(maxTries int) *MemoryQueue {
	return &MemoryQueue{running: map[string]Job{}, maxTries: maxTries}
}

func (q *MemoryQueue) Enqueue(j Job) error {
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	if len(q.pending) == 0 {
		return Job{}, false
	}
	j := q.pending[0]
	q.pending = q.pending[1:]
	j.Status = StatusRunning
	q.running[j.ID] = j
	return j, true
}

func (q *MemoryQueue) Ack(id string) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	j.Status = StatusDone
	return nil
}

// Nack puts the job back at the front, or dead letters it on the last attempt.
func (q *MemoryQueue) Nack(id string, err error) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	j.Attempts++
	if j.Attempts >= q.maxTries {
		j.Status = StatusDead
		q.dlq = append(q.dlq, Failed{Job: j, Err: err})
		return err
	}
	j.Status = StatusQueued
	q.pending = append([]Job{j}, q.pending...)
	return nil
}

func main() {
	q := NewMemoryQueue(3)
	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "report", Payload: "2026-11"},
	} {
		q.Enqueue(j)
	}

	calls := map[string]int{}
	failures := map[string]int{"j2": 99}

	for {
		j, ok := q.Dequeue()
		if !ok {
			break
		}
		calls[j.ID]++
		var err error
		if calls[j.ID] <= failures[j.ID] {
			err = fmt.Errorf("%w: timeout", ErrRetryable)
		}
		if err == nil {
			q.Ack(j.ID)
			fmt.Printf("%s done after %d attempt(s)\\n", j.ID, j.Attempts+1)
			continue
		}
		fmt.Printf("%s attempt %d failed: %v\\n", j.ID, j.Attempts+1, err)
		if nerr := q.Nack(j.ID, err); nerr != nil {
			fmt.Printf("%s moved to dlq: %v\\n", j.ID, nerr)
		}
	}

	fmt.Println("dlq", len(q.dlq))
	for _, f := range q.dlq {
		fmt.Printf("%s %v attempts=%d\\n", f.Job.ID, f.Err, f.Job.Attempts)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Retries one job to its cap and parks it in the DLQ with the error",
        type: "stdout_exact",
        expected: `j1 done after 1 attempt(s)
j2 attempt 1 failed: retryable: timeout
j2 attempt 2 failed: retryable: timeout
j2 attempt 3 failed: retryable: timeout
j2 moved to dlq: retryable: timeout
dlq 1
j2 retryable: timeout attempts=3`,
      },
    ],
  },
  {
    id: "34-07",
    moduleId: "34-build-a-task-queue",
    title: "Idempotent Handlers",
    slug: "idempotent-handlers",
    explanationMarkdown: `# Idempotent Handlers

A worker takes a job, sends the email, and dies before it can ack. The lease expires, another worker picks the job up, and the customer gets the email twice. At-least-once delivery is the normal guarantee. Duplicates are not a bug in the queue. They are a fact the handler has to survive.

## The cheapest fix is a set of completed IDs

\`\`\`go
type Idempotent struct {
	done map[string]bool
}
\`\`\`

Check the ID before the work. If it is there, skip. If not, do the work and record it. Two lines, and the duplicate becomes a no-op.

The hard part is not the map, it is deciding what "done" means. Record the ID before the work and a crash mid-job loses the job forever. Record it after and a crash mid-job runs it again. Most systems pick after, accept a rare double run, and make the work itself safe.

## The check and the record must be one step

With several workers, two of them can look at the same ID at once and both see nothing:

\`\`\`go
h.mu.Lock()
defer h.mu.Unlock()
if h.done[j.ID] {
	// already finished
}
h.done[j.ID] = true
\`\`\`

One mutex around both lines. The \`defer\` keeps the unlock next to the lock, which is easier to audit than an unlock at the bottom of a long function.

> **Rule of thumb:** when the answer depends on a value changing between the read and the write, hold the lock across both.

## A skip is a success

\`skipped duplicate j2\` is not an error. The job is done. Someone else did it. Return success, ack the job, and count the skip separately so you can see how often redelivery happens.

A rising skip count usually means a worker is crashing between the work and the ack. That is a real signal. Do not log skips at error level, or the on-call person will learn to ignore the line and then miss the one that matters.

## This map has a limit

The completed set grows forever. In a long-running service you cap it with a TTL, or store the IDs in the database keyed by job ID. For a queue that drains in a minute the map is fine, and the rule is the same either way: prefer a cheap duplicate check over a customer getting the same email twice.

The exercise delivers \`j2\` twice and shows the second delivery doing nothing.`,
    exercise: `A worker crashed after sending an email but before acking, so the queue delivers the same job twice. You are making the handler safe to run twice.

1. Define an \`Idempotent\` handler with a mutex and a \`map[string]bool\` of completed IDs.
2. \`Handle\` prints \`skipped duplicate <id>\` when the ID is already present, and does not count it as work.
3. Otherwise it records the ID and prints \`handled <id> <type>\`.
4. Drain the queue, then deliver \`j2\` a second time followed by \`j3\`.
5. Print \`completed <n>\` and \`skipped <n>\`.

\`\`\`
Expected output:
handled j1 email
handled j2 resize
skipped duplicate j2
handled j3 report
completed 3
skipped 1
\`\`\``,
    hints: [
      "Check the map before the work and record the ID after the work, both inside the same lock.",
      "Use `defer h.mu.Unlock()` right after `h.mu.Lock()` so there is only one exit path.",
      "Count skips in their own field and print `skipped duplicate` followed by the job ID.",
    ],
    keyTakeaway:
      "Delivery is at least once, so the handler must be safe to run twice. Record completed IDs behind a mutex and treat a duplicate as a skipped success.",
    starterCode: `package main

import (
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type ChannelQueue struct {
	ch chan Job
}

func NewChannelQueue(size int) *ChannelQueue {
	return &ChannelQueue{ch: make(chan Job, size)}
}

func (q *ChannelQueue) Enqueue(j Job) error {
	select {
	case q.ch <- j:
		return nil
	default:
		return fmt.Errorf("queue full")
	}
}

func (q *ChannelQueue) Dequeue() (Job, bool) {
	select {
	case j := <-q.ch:
		return j, true
	default:
		return Job{}, false
	}
}

func (q *ChannelQueue) Ack(id string) error              { return nil }
func (q *ChannelQueue) Nack(id string, err error) error { return nil }

type Idempotent struct {
	mu     sync.Mutex
	done   map[string]bool
	ran    int
	repeat int
}

func NewIdempotent() *Idempotent {
	return &Idempotent{done: map[string]bool{}}
}

func (h *Idempotent) Handle(j Job) {
	h.mu.Lock()
	defer h.mu.Unlock()
	// TODO: skip when the ID is already in h.done
	h.done[j.ID] = true
	h.ran++
	fmt.Println("handled", j.ID, j.Type)
}

func drain(q Queue, h *Idempotent) {
	for {
		j, ok := q.Dequeue()
		if !ok {
			return
		}
		h.Handle(j)
	}
}

func main() {
	q := NewChannelQueue(8)
	h := NewIdempotent()

	q.Enqueue(Job{ID: "j1", Type: "email", Payload: "welcome"})
	q.Enqueue(Job{ID: "j2", Type: "resize", Payload: "avatar.png"})
	drain(q, h)
	// The queue redelivers j2 after a worker crashed before its ack landed.
	q.Enqueue(Job{ID: "j2", Type: "resize", Payload: "avatar.png"})
	q.Enqueue(Job{ID: "j3", Type: "report", Payload: "2026-11"})
	drain(q, h)

	fmt.Println("completed", h.ran)
	fmt.Println("skipped", h.repeat)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type ChannelQueue struct {
	ch chan Job
}

func NewChannelQueue(size int) *ChannelQueue {
	return &ChannelQueue{ch: make(chan Job, size)}
}

func (q *ChannelQueue) Enqueue(j Job) error {
	select {
	case q.ch <- j:
		return nil
	default:
		return fmt.Errorf("queue full")
	}
}

func (q *ChannelQueue) Dequeue() (Job, bool) {
	select {
	case j := <-q.ch:
		return j, true
	default:
		return Job{}, false
	}
}

func (q *ChannelQueue) Ack(id string) error              { return nil }
func (q *ChannelQueue) Nack(id string, err error) error { return nil }

type Idempotent struct {
	mu     sync.Mutex
	done   map[string]bool
	ran    int
	repeat int
}

func NewIdempotent() *Idempotent {
	return &Idempotent{done: map[string]bool{}}
}

func (h *Idempotent) Handle(j Job) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.done[j.ID] {
		h.repeat++
		fmt.Println("skipped duplicate", j.ID)
		return
	}
	h.done[j.ID] = true
	h.ran++
	fmt.Println("handled", j.ID, j.Type)
}

func drain(q Queue, h *Idempotent) {
	for {
		j, ok := q.Dequeue()
		if !ok {
			return
		}
		h.Handle(j)
	}
}

func main() {
	q := NewChannelQueue(8)
	h := NewIdempotent()

	q.Enqueue(Job{ID: "j1", Type: "email", Payload: "welcome"})
	q.Enqueue(Job{ID: "j2", Type: "resize", Payload: "avatar.png"})
	drain(q, h)
	// The queue redelivers j2 after a worker crashed before its ack landed.
	q.Enqueue(Job{ID: "j2", Type: "resize", Payload: "avatar.png"})
	q.Enqueue(Job{ID: "j3", Type: "report", Payload: "2026-11"})
	drain(q, h)

	fmt.Println("completed", h.ran)
	fmt.Println("skipped", h.repeat)
}
`,
    tests: [
      {
        id: "t1",
        description: "Skips the redelivered job and counts three real completions",
        type: "stdout_exact",
        expected: `handled j1 email
handled j2 resize
skipped duplicate j2
handled j3 report
completed 3
skipped 1`,
      },
    ],
  },
  {
    id: "34-08",
    moduleId: "34-build-a-task-queue",
    title: "Delayed and Scheduled Jobs",
    slug: "delayed-and-scheduled-jobs",
    explanationMarkdown: `# Delayed and Scheduled Jobs

A password reset email should go now. A reminder should wait 24 hours. A retry should wait 200ms. All three are the same job with a different \`RunAt\`, and none of them needs a goroutine sitting in a sleep.

## RunAt is the whole feature

\`\`\`go
type Job struct {
	// ...
	RunAt time.Time
}
\`\`\`

A job is eligible when \`RunAt\` is not after now. That single comparison is the entire scheduler:

\`\`\`go
if j.RunAt.After(t) {
	// not yet
}
\`\`\`

One field replaces a timer per job, survives a restart, and maps to a plain SQL query. The worker does not care whether a job is immediate, delayed, or scheduled. It only asks whether the job is ready.

## Ready is a scan, not a sleep

\`Ready\` walks the pending list, keeps the eligible jobs, and leaves the rest. Two slices, one pass:

\`\`\`go
t := q.now()
var ready, waiting []Job
for _, j := range q.jobs {
	if j.RunAt.After(t) {
		waiting = append(waiting, j)
		continue
	}
	ready = append(ready, j)
}
q.jobs = waiting
\`\`\`

The list is not sorted by time here, so a scan is the honest cost. When the list grows, keep a heap ordered by \`RunAt\` and peek at the earliest. The caller still calls \`Ready\`, so nothing else changes.

Removing a ready job from the pending slice before you return it is what stops the next tick from handing out the same job twice. That sounds obvious, and it is the first thing a hand written scheduler gets wrong.

> **Gotcha:** never call \`time.Now()\` inside the queue. Take a \`now func() time.Time\` so a test can fix the clock, and so every comparison in one scan uses the same instant. Two calls in one loop can straddle a second boundary and give a strange result.

## Time is a dependency

\`\`\`go
func NewScheduledQueue(now func() time.Time) *ScheduledQueue
\`\`\`

With a fixed clock, 09:05 is always 09:05 and the test prints the same five ticks on every run. This is the same trick as the injected sleep in lesson five. The code reads time through a seam you control, and the test never waits.

## A delay is not a retry

A delayed job has never run. A retry has run and failed. Both use \`RunAt\`, but they are different states, and mixing them up gives you a queue where nobody can tell whether a job is waiting on a schedule or backing off after an error.

The exercise queues four jobs at different times and prints the ready set at each tick, so you can see jobs appear exactly once.`,
    exercise: `Reminder emails are being sent the moment they are queued. You are adding \`RunAt\` and a ready scan driven by an injected clock.

1. Add a \`ScheduledQueue\` that takes \`now func() time.Time\` and stores jobs in a slice.
2. \`Enqueue\` sets \`RunAt\` to now when the caller leaves it zero.
3. Write \`Ready() []Job\` that returns the jobs whose \`RunAt\` is not after now, and leaves the rest in place.
4. Tick the clock at 09:00, 09:05, 09:10, 09:15, and 09:20.
5. Print \`tick <hh:mm> ready <ids>\` with \`none\` when nothing is ready, then \`pending <n>\`.

\`\`\`
Expected output:
tick 09:00 ready j1
tick 09:05 ready none
tick 09:10 ready j2 j3
tick 09:15 ready none
tick 09:20 ready j4
pending 0
\`\`\``,
    hints: [
      "`RunAt.After(t)` is the test for \"not yet\". Everything else is ready right now.",
      "Build two slices in one pass, then assign the waiting one back to `q.jobs`.",
      "`tick.Format(\"15:04\")` prints `09:10`. Join the IDs with a space, or use `none` when the slice is empty.",
    ],
    keyTakeaway:
      "A delayed job is a job with a future `RunAt`. Scan for eligible jobs against an injected clock instead of sleeping one goroutine per job.",
    starterCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type ScheduledQueue struct {
	jobs []Job
	now  func() time.Time
}

func NewScheduledQueue(now func() time.Time) *ScheduledQueue {
	return &ScheduledQueue{now: now}
}

func (q *ScheduledQueue) Enqueue(j Job) error {
	if j.RunAt.IsZero() {
		j.RunAt = q.now()
	}
	j.Status = "queued"
	q.jobs = append(q.jobs, j)
	return nil
}

func (q *ScheduledQueue) Dequeue() (Job, bool) {
	return Job{}, false
}

func (q *ScheduledQueue) Ack(id string) error              { return nil }
func (q *ScheduledQueue) Nack(id string, err error) error { return nil }

// Ready returns every job whose RunAt is not in the future.
func (q *ScheduledQueue) Ready() []Job {
	// TODO: only take jobs whose RunAt is not after now
	ready := q.jobs
	q.jobs = nil
	return ready
}

func main() {
	start := time.Date(2026, 12, 4, 9, 0, 0, 0, time.UTC)
	cur := start
	now := func() time.Time { return cur }

	at := func(h, m int) time.Time {
		return time.Date(2026, 12, 4, h, m, 0, 0, time.UTC)
	}

	q := NewScheduledQueue(now)
	q.Enqueue(Job{ID: "j1", Type: "email", RunAt: at(9, 0)})
	q.Enqueue(Job{ID: "j2", Type: "report", RunAt: at(9, 10)})
	q.Enqueue(Job{ID: "j3", Type: "resize", RunAt: at(9, 7)})
	q.Enqueue(Job{ID: "j4", Type: "audit", RunAt: at(9, 20)})

	for _, tick := range []time.Time{at(9, 0), at(9, 5), at(9, 10), at(9, 15), at(9, 20)} {
		cur = tick
		ready := q.Ready()
		ids := make([]string, 0, len(ready))
		for _, j := range ready {
			ids = append(ids, j.ID)
		}
		list := "none"
		if len(ids) > 0 {
			list = strings.Join(ids, " ")
		}
		fmt.Printf("tick %s ready %s\\n", tick.Format("15:04"), list)
	}

	fmt.Println("pending", len(q.jobs))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type ScheduledQueue struct {
	jobs []Job
	now  func() time.Time
}

func NewScheduledQueue(now func() time.Time) *ScheduledQueue {
	return &ScheduledQueue{now: now}
}

func (q *ScheduledQueue) Enqueue(j Job) error {
	if j.RunAt.IsZero() {
		j.RunAt = q.now()
	}
	j.Status = "queued"
	q.jobs = append(q.jobs, j)
	return nil
}

func (q *ScheduledQueue) Dequeue() (Job, bool) {
	if len(q.jobs) == 0 {
		return Job{}, false
	}
	j := q.jobs[0]
	q.jobs = q.jobs[1:]
	return j, true
}

func (q *ScheduledQueue) Ack(id string) error              { return nil }
func (q *ScheduledQueue) Nack(id string, err error) error { return nil }

// Ready returns every job whose RunAt is not in the future.
func (q *ScheduledQueue) Ready() []Job {
	t := q.now()
	var ready, waiting []Job
	for _, j := range q.jobs {
		if j.RunAt.After(t) {
			waiting = append(waiting, j)
			continue
		}
		ready = append(ready, j)
	}
	q.jobs = waiting
	return ready
}

func main() {
	start := time.Date(2026, 12, 4, 9, 0, 0, 0, time.UTC)
	cur := start
	now := func() time.Time { return cur }

	at := func(h, m int) time.Time {
		return time.Date(2026, 12, 4, h, m, 0, 0, time.UTC)
	}

	q := NewScheduledQueue(now)
	q.Enqueue(Job{ID: "j1", Type: "email", RunAt: at(9, 0)})
	q.Enqueue(Job{ID: "j2", Type: "report", RunAt: at(9, 10)})
	q.Enqueue(Job{ID: "j3", Type: "resize", RunAt: at(9, 7)})
	q.Enqueue(Job{ID: "j4", Type: "audit", RunAt: at(9, 20)})

	for _, tick := range []time.Time{at(9, 0), at(9, 5), at(9, 10), at(9, 15), at(9, 20)} {
		cur = tick
		ready := q.Ready()
		ids := make([]string, 0, len(ready))
		for _, j := range ready {
			ids = append(ids, j.ID)
		}
		list := "none"
		if len(ids) > 0 {
			list = strings.Join(ids, " ")
		}
		fmt.Printf("tick %s ready %s\\n", tick.Format("15:04"), list)
	}

	fmt.Println("pending", len(q.jobs))
}
`,
    tests: [
      {
        id: "t1",
        description: "Releases each scheduled job on the first tick that reaches its RunAt",
        type: "stdout_exact",
        expected: `tick 09:00 ready j1
tick 09:05 ready none
tick 09:10 ready j2 j3
tick 09:15 ready none
tick 09:20 ready j4
pending 0`,
      },
    ],
  },
  {
    id: "34-09",
    moduleId: "34-build-a-task-queue",
    title: "Visibility Timeout and Recovery",
    slug: "visibility-timeout-and-recovery",
    explanationMarkdown: `# Visibility Timeout and Recovery

A worker dequeues a job and the machine reboots. The job is no longer in the queue and nothing was done. That hole is why real queues do not delete on dequeue. They hide the job for a while and put it back if nobody acks.

## Dequeue is a lease, not a delete

When a worker takes a job, record when the lease ends:

\`\`\`go
q.deadline[j.ID] = q.now().Add(q.timeout)
\`\`\`

If \`Ack\` arrives first, clear the record. If the deadline passes with no ack, the job becomes available again. The queue does not need to know whether the worker crashed or is just slow. It only reads the clock.

That is the whole idea. The job never left the world, it was invisible for a fixed window.

## Recover scans the in-flight set

\`\`\`go
for _, id := range ids {
	if t.Before(q.deadline[id]) {
		continue
	}
	// take the lease back
}
\`\`\`

Sort the IDs before you scan. Map iteration order is random in Go, so with two expired jobs the order they return to the queue would change between runs. A report that differs run to run is not a report.

> **Why it matters:** without a visibility timeout, a crashed worker is silent data loss. With one, the only cost is a second run of the same job, which is exactly why the idempotent handler came before this lesson.

## The timeout is a tradeoff

Short timeout: a slow job is handed to a second worker while the first is still working, so it runs twice at the same time. Long timeout: a crashed job waits a long time before anyone retries it.

Pick a value above your p99 handler time and below the point where the delay hurts. It is a business decision, not a constant someone copied from a blog post.

## Attempts survive the return trip

The job goes back with \`Attempts\` already incremented, so a job that keeps crashing reaches the cap and lands in the DLQ. Reset the counter on recovery and you have built a job that can crash forever without ever being reported.

The exercise runs a fixed timeline. One job is leased at 0s, left unacked, recovered at 40s, and acked on its second attempt. Nothing sleeps, because the clock is a function you advance by hand.`,
    exercise: `A worker is rebooted while holding a job and the job vanishes. You are adding a lease so an unacked job comes back.

1. Add \`inflight map[string]Job\` and \`deadline map[string]time.Time\` to \`MemoryQueue\`, plus \`now\` and \`timeout\` fields.
2. \`Dequeue\` increments \`Attempts\`, marks the job running, and sets the deadline to now plus the timeout.
3. \`Ack\` removes the job from both maps.
4. \`Recover\` returns the IDs whose deadline has passed, puts those jobs back at the front of the queue, and clears their lease.
5. Print the timeline with \`t=<elapsed>\` prefixes, then \`recovered 1\` and \`depth 1\`.

\`\`\`
Expected output:
t=0s dequeue j1 attempt 1
t=10s expired none
t=40s expired j1
t=40s dequeue j1 attempt 2
t=40s ack j1
recovered 1
depth 1
\`\`\``,
    hints: [
      "The timeout is 30s and the lease starts at 0s, so the scan at 10s is too early and the scan at 40s is the one that finds it.",
      "`t.Before(q.deadline[id])` means the lease is still valid, so skip that job.",
      "Sort the in-flight IDs, then put the recovered jobs back with `q.pending = append(back, q.pending...)`.",
    ],
    keyTakeaway:
      "Dequeue leases a job instead of deleting it. If no ack arrives before the deadline, the job returns to the queue with its attempts intact.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type MemoryQueue struct {
	pending   []Job
	inflight  map[string]Job
	deadline  map[string]time.Time
	now       func() time.Time
	timeout   time.Duration
	recovered int
}

func NewMemoryQueue(now func() time.Time, timeout time.Duration) *MemoryQueue {
	return &MemoryQueue{
		inflight: map[string]Job{},
		deadline: map[string]time.Time{},
		now:      now,
		timeout:  timeout,
	}
}

func (q *MemoryQueue) Enqueue(j Job) error {
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	if len(q.pending) == 0 {
		return Job{}, false
	}
	j := q.pending[0]
	q.pending = q.pending[1:]
	j.Attempts++
	j.Status = StatusRunning
	q.inflight[j.ID] = j
	q.deadline[j.ID] = q.now().Add(q.timeout)
	return j, true
}

func (q *MemoryQueue) Ack(id string) error {
	delete(q.inflight, id)
	delete(q.deadline, id)
	return nil
}

func (q *MemoryQueue) Nack(id string, err error) error {
	j, ok := q.inflight[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.inflight, id)
	delete(q.deadline, id)
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	return nil
}

// Recover puts jobs whose visibility timeout ran out back at the front.
func (q *MemoryQueue) Recover() []string {
	// TODO: find expired leases and put those jobs back
	return nil
}

func join(ids []string) string {
	if len(ids) == 0 {
		return "none"
	}
	out := ids[0]
	for _, id := range ids[1:] {
		out += " " + id
	}
	return out
}

func main() {
	start := time.Date(2026, 12, 4, 9, 0, 0, 0, time.UTC)
	cur := start
	now := func() time.Time { return cur }
	elapsed := func() string { return cur.Sub(start).String() }

	q := NewMemoryQueue(now, 30*time.Second)
	q.Enqueue(Job{ID: "j1", Type: "email", Payload: "welcome"})
	q.Enqueue(Job{ID: "j2", Type: "email", Payload: "invoice"})

	j, _ := q.Dequeue()
	fmt.Printf("t=%s dequeue %s attempt %d\\n", elapsed(), j.ID, j.Attempts)

	cur = cur.Add(10 * time.Second)
	fmt.Printf("t=%s expired %s\\n", elapsed(), join(q.Recover()))

	cur = cur.Add(30 * time.Second)
	fmt.Printf("t=%s expired %s\\n", elapsed(), join(q.Recover()))

	j, _ = q.Dequeue()
	fmt.Printf("t=%s dequeue %s attempt %d\\n", elapsed(), j.ID, j.Attempts)
	q.Ack(j.ID)
	fmt.Printf("t=%s ack %s\\n", elapsed(), j.ID)

	fmt.Println("recovered", q.recovered)
	fmt.Println("depth", len(q.pending))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type MemoryQueue struct {
	pending   []Job
	inflight  map[string]Job
	deadline  map[string]time.Time
	now       func() time.Time
	timeout   time.Duration
	recovered int
}

func NewMemoryQueue(now func() time.Time, timeout time.Duration) *MemoryQueue {
	return &MemoryQueue{
		inflight: map[string]Job{},
		deadline: map[string]time.Time{},
		now:      now,
		timeout:  timeout,
	}
}

func (q *MemoryQueue) Enqueue(j Job) error {
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	if len(q.pending) == 0 {
		return Job{}, false
	}
	j := q.pending[0]
	q.pending = q.pending[1:]
	j.Attempts++
	j.Status = StatusRunning
	q.inflight[j.ID] = j
	q.deadline[j.ID] = q.now().Add(q.timeout)
	return j, true
}

func (q *MemoryQueue) Ack(id string) error {
	delete(q.inflight, id)
	delete(q.deadline, id)
	return nil
}

func (q *MemoryQueue) Nack(id string, err error) error {
	j, ok := q.inflight[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.inflight, id)
	delete(q.deadline, id)
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	return nil
}

// Recover puts jobs whose visibility timeout ran out back at the front.
func (q *MemoryQueue) Recover() []string {
	t := q.now()
	ids := make([]string, 0, len(q.inflight))
	for id := range q.inflight {
		ids = append(ids, id)
	}
	sort.Strings(ids)

	var back []Job
	var names []string
	for _, id := range ids {
		if t.Before(q.deadline[id]) {
			continue
		}
		j := q.inflight[id]
		delete(q.inflight, id)
		delete(q.deadline, id)
		j.Status = StatusQueued
		back = append(back, j)
		names = append(names, id)
		q.recovered++
	}
	q.pending = append(back, q.pending...)
	return names
}

func join(ids []string) string {
	if len(ids) == 0 {
		return "none"
	}
	out := ids[0]
	for _, id := range ids[1:] {
		out += " " + id
	}
	return out
}

func main() {
	start := time.Date(2026, 12, 4, 9, 0, 0, 0, time.UTC)
	cur := start
	now := func() time.Time { return cur }
	elapsed := func() string { return cur.Sub(start).String() }

	q := NewMemoryQueue(now, 30*time.Second)
	q.Enqueue(Job{ID: "j1", Type: "email", Payload: "welcome"})
	q.Enqueue(Job{ID: "j2", Type: "email", Payload: "invoice"})

	j, _ := q.Dequeue()
	fmt.Printf("t=%s dequeue %s attempt %d\\n", elapsed(), j.ID, j.Attempts)

	cur = cur.Add(10 * time.Second)
	fmt.Printf("t=%s expired %s\\n", elapsed(), join(q.Recover()))

	cur = cur.Add(30 * time.Second)
	fmt.Printf("t=%s expired %s\\n", elapsed(), join(q.Recover()))

	j, _ = q.Dequeue()
	fmt.Printf("t=%s dequeue %s attempt %d\\n", elapsed(), j.ID, j.Attempts)
	q.Ack(j.ID)
	fmt.Printf("t=%s ack %s\\n", elapsed(), j.ID)

	fmt.Println("recovered", q.recovered)
	fmt.Println("depth", len(q.pending))
}
`,
    tests: [
      {
        id: "t1",
        description: "Recovers the unacked job after its lease expires and reruns it",
        type: "stdout_exact",
        expected: `t=0s dequeue j1 attempt 1
t=10s expired none
t=40s expired j1
t=40s dequeue j1 attempt 2
t=40s ack j1
recovered 1
depth 1`,
      },
    ],
  },
  {
    id: "34-10",
    moduleId: "34-build-a-task-queue",
    title: "Metrics and a Queue Report",
    slug: "metrics-and-a-queue-report",
    explanationMarkdown: `# Metrics and a Queue Report

You cannot tell whether a queue is healthy by watching it print. You need five numbers: how many went in, how many finished, how many are waiting, how many were retried, and how many died. Everything else is a detail.

## Count at the transition, not at the caller

Each counter belongs to exactly one method:

| Counter | Moves in |
| :--- | :--- |
| \`enqueued\` | \`Enqueue\` |
| \`done\` | \`Ack\` |
| \`retried\` | \`Nack\`, when the job is requeued |
| \`dead\` | \`Nack\`, when the job is parked |
| \`depth\` | read from the pending slice |

Increment where the state actually changes. If \`main\` counts successes on its own, the number drifts the moment another caller uses the queue. A counter next to the transition cannot get out of sync with it.

Depth is different. It is \`len(q.pending)\`, so compute it when the report is built. A stored depth needs an increment and a decrement in four places, and one missed decrement leaves a number nobody trusts.

> **Rule of thumb:** store what you cannot recompute, and recompute what you can.

## Two branches in one Nack

\`\`\`go
if j.Attempts >= q.maxTries {
	q.stats.Dead++
	return nil
}
q.stats.Retried++
\`\`\`

A retry and a death are the same event up to the comparison and different events after it. Count at the top of \`Nack\` and every death is also a retry, which is the kind of mistake that makes a dashboard lie for a month.

## Sort the report

A map has no order, so iterating one gives a different report on every run. Collect the names, sort them, then print:

\`\`\`go
sort.Strings(names)
for _, name := range names {
	fmt.Printf("%s %d\\n", name, values[name])
}
\`\`\`

Alphabetical is not the prettiest order, but it is stable, it diffs cleanly, and a test can assert it. When you want a human order later, use a fixed slice of pairs instead. A test that asserts the sorted report also catches a counter wired to the wrong transition.

## Read the numbers together

\`depth\` rising while \`done\` stays flat means workers are not keeping up. \`dead\` climbing means a dependency is broken. \`retried\` high with \`dead\` at zero means the system is absorbing failures, which is what retries are for.

No single number tells you anything. The set tells you where to look.

The exercise runs six jobs, retries two of them, kills one, and prints the report in sorted order.`,
    exercise: `The on-call dashboard needs five numbers from the queue, printed in a stable order. You are adding the counters.

1. Add a \`Stats\` struct with \`Enqueued\`, \`Done\`, \`Retried\`, and \`Dead\`.
2. Increment \`Enqueued\` in \`Enqueue\` and \`Done\` in \`Ack\`. In \`Nack\`, increment either \`Retried\` or \`Dead\`.
3. Add \`Depth()\` returning \`len(q.pending)\`.
4. Add \`Report()\` that puts the five values in a map, sorts the names, and prints \`<name> <value>\` per line.
5. Queue six jobs, let \`j2\` fail twice before it succeeds, and let \`j3\` fail until it is dead.

\`\`\`
Expected output:
dead 1
depth 0
done 5
enqueued 6
retried 4
\`\`\``,
    hints: [
      "Put each counter next to the state change: `Enqueue`, `Ack`, and the two branches of `Nack`.",
      "`depth` is `len(q.pending)`, computed when the report is built, not stored.",
      "`sort.Strings(names)` before the loop, then `fmt.Printf(\"%s %d\\n\", name, values[name])`.",
    ],
    keyTakeaway:
      "Count at the transition that changes the state, compute depth from the pending slice, and sort the report so it reads the same on every run.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type Stats struct {
	Enqueued int
	Done     int
	Retried  int
	Dead     int
}

type Failed struct {
	Job Job
	Err error
}

type MemoryQueue struct {
	pending  []Job
	running  map[string]Job
	dlq      []Failed
	stats    Stats
	maxTries int
}

func NewMemoryQueue(maxTries int) *MemoryQueue {
	return &MemoryQueue{running: map[string]Job{}, maxTries: maxTries}
}

func (q *MemoryQueue) Enqueue(j Job) error {
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	if len(q.pending) == 0 {
		return Job{}, false
	}
	j := q.pending[0]
	q.pending = q.pending[1:]
	j.Status = StatusRunning
	q.running[j.ID] = j
	return j, true
}

func (q *MemoryQueue) Ack(id string) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	j.Status = StatusDone
	return nil
}

func (q *MemoryQueue) Nack(id string, err error) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	j.Attempts++
	// TODO: count the retry or the death at the transition
	return nil
}

func (q *MemoryQueue) Depth() int {
	return len(q.pending)
}

func (q *MemoryQueue) Report() {
	// TODO: report all five values in sorted order
	fmt.Printf("depth %d\\n", q.Depth())
}

func main() {
	q := NewMemoryQueue(3)
	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "report", Payload: "2026-11"},
		{ID: "j3", Type: "resize", Payload: "cover.jpg"},
		{ID: "j4", Type: "email", Payload: "reset"},
		{ID: "j5", Type: "audit", Payload: "2026-12"},
		{ID: "j6", Type: "report", Payload: "2026-10"},
	} {
		q.Enqueue(j)
	}

	calls := map[string]int{}
	failures := map[string]int{"j2": 2, "j3": 99}

	for {
		j, ok := q.Dequeue()
		if !ok {
			break
		}
		calls[j.ID]++
		if calls[j.ID] <= failures[j.ID] {
			q.Nack(j.ID, fmt.Errorf("timeout"))
			continue
		}
		q.Ack(j.ID)
	}

	q.Report()
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
	"time"
)

type Job struct {
	ID       string
	Type     string
	Payload  string
	Attempts int
	RunAt    time.Time
	Status   string
}

const (
	StatusQueued  = "queued"
	StatusRunning = "running"
	StatusDone    = "done"
	StatusDead    = "dead"
)

type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}

type Stats struct {
	Enqueued int
	Done     int
	Retried  int
	Dead     int
}

type Failed struct {
	Job Job
	Err error
}

type MemoryQueue struct {
	pending  []Job
	running  map[string]Job
	dlq      []Failed
	stats    Stats
	maxTries int
}

func NewMemoryQueue(maxTries int) *MemoryQueue {
	return &MemoryQueue{running: map[string]Job{}, maxTries: maxTries}
}

func (q *MemoryQueue) Enqueue(j Job) error {
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	q.stats.Enqueued++
	return nil
}

func (q *MemoryQueue) Dequeue() (Job, bool) {
	if len(q.pending) == 0 {
		return Job{}, false
	}
	j := q.pending[0]
	q.pending = q.pending[1:]
	j.Status = StatusRunning
	q.running[j.ID] = j
	return j, true
}

func (q *MemoryQueue) Ack(id string) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	j.Status = StatusDone
	q.stats.Done++
	return nil
}

func (q *MemoryQueue) Nack(id string, err error) error {
	j, ok := q.running[id]
	if !ok {
		return fmt.Errorf("job %s is not running", id)
	}
	delete(q.running, id)
	j.Attempts++
	if j.Attempts >= q.maxTries {
		j.Status = StatusDead
		q.dlq = append(q.dlq, Failed{Job: j, Err: err})
		q.stats.Dead++
		return nil
	}
	j.Status = StatusQueued
	q.pending = append(q.pending, j)
	q.stats.Retried++
	return nil
}

func (q *MemoryQueue) Depth() int {
	return len(q.pending)
}

func (q *MemoryQueue) Report() {
	values := map[string]int{
		"enqueued": q.stats.Enqueued,
		"done":     q.stats.Done,
		"retried":  q.stats.Retried,
		"dead":     q.stats.Dead,
		"depth":    q.Depth(),
	}
	names := make([]string, 0, len(values))
	for name := range values {
		names = append(names, name)
	}
	sort.Strings(names)
	for _, name := range names {
		fmt.Printf("%s %d\\n", name, values[name])
	}
}

func main() {
	q := NewMemoryQueue(3)
	for _, j := range []Job{
		{ID: "j1", Type: "email", Payload: "welcome"},
		{ID: "j2", Type: "report", Payload: "2026-11"},
		{ID: "j3", Type: "resize", Payload: "cover.jpg"},
		{ID: "j4", Type: "email", Payload: "reset"},
		{ID: "j5", Type: "audit", Payload: "2026-12"},
		{ID: "j6", Type: "report", Payload: "2026-10"},
	} {
		q.Enqueue(j)
	}

	calls := map[string]int{}
	failures := map[string]int{"j2": 2, "j3": 99}

	for {
		j, ok := q.Dequeue()
		if !ok {
			break
		}
		calls[j.ID]++
		if calls[j.ID] <= failures[j.ID] {
			q.Nack(j.ID, fmt.Errorf("timeout"))
			continue
		}
		q.Ack(j.ID)
	}

	q.Report()
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the five counters in sorted order after the queue drains",
        type: "stdout_exact",
        expected: `dead 1
depth 0
done 5
enqueued 6
retried 4`,
      },
    ],
  },
];
