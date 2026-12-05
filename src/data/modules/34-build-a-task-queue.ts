import type { Lesson } from "@/types/curriculum";

export const MODULE_34_LESSONS: Lesson[] = [
  {
    id: "34-01",
    moduleId: "34-build-a-task-queue",
    title: "The Job Model and the Queue Seam",
    slug: "the-job-model-and-the-queue-seam",
    explanationMarkdown: `# The Job Model and the Queue Seam

A job queue stores work as a record. A worker reads the record and does the work. You can store the record, inspect it, and retry it if the work fails.

A goroutine is a function that runs at the same time as other work. If you start work in a goroutine, you cannot store it, inspect it, or retry it easily. A goroutine has no name and no saved state. If the process restarts during the work, the work is lost. If the work fails, you cannot tell which work failed.

## What a Job is

A \`Job\` struct has six fields:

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

\`Type\` tells the worker which handler to call. One worker pool can handle email jobs, image resize jobs, and report jobs this way. \`Payload\` is the small data the handler needs. It is usually JSON. \`Attempts\` counts how many times the job has failed. The queue uses it to know when to stop. \`RunAt\` is the time when the job can start. This is how you delay a job. \`Status\` is the only field that changes while the job exists.

## How status moves

A job has one of four statuses. Each status has one meaning:

| Status | Meaning |
| :--- | :--- |
| \`queued\` | waiting for a worker |
| \`running\` | a worker is working on it now |
| \`done\` | finished and acknowledged |
| \`dead\` | no attempts left; a person must check it |

A worker takes a job when its status is \`queued\`. The status becomes \`running\`. When the work finishes, the status becomes \`done\`. If the job uses all attempts, the status becomes \`dead\`. A job must never leave \`done\`. If you write code that moves a job out of \`done\`, check your Ack logic. There is a bug there.

## The Queue interface

The worker uses four operations. It needs no other operations:

\`\`\`go
type Queue interface {
	Enqueue(j Job) error
	Dequeue() (Job, bool)
	Ack(id string) error
	Nack(id string, err error) error
}
\`\`\`

A channel can do \`Enqueue\` and \`Dequeue\`. A channel cannot do \`Ack\` and \`Nack\`. \`Ack\` and \`Nack\` refer to a job after it has left the channel. To answer "did this job finish?", the queue must save state for jobs that are running. A channel does not save that state. The \`Queue\` interface is where you add that state.

> **Why it matters:** A worker that uses \`Queue\` does not care if jobs are stored in a channel, a Postgres table, or Redis. You can start with the in-memory queue. Later, you can use a real broker. You do not need to change the worker.

## What processOne uses

\`processOne\` takes a \`Queue\` value. It calls \`Dequeue\` to get one job. It handles that job. It calls \`Ack\`. Keep \`processOne\` this small. Later lessons add retries, dead letters, and timeouts behind the same four methods. You do not need to change every place that calls \`processOne\`.

Print an error from \`Ack\`. The error usually means the job was already given to another worker. If you ignore the error, you can run the job two times. That can send duplicate emails to customers.

Start with the \`Queue\` interface and one in-memory implementation. Do not use a real broker until you need one.`,
    exercise: `Write the job types and one queue that a worker can use.

1. Define \`Job\` with \`ID\`, \`Type\`, \`Payload\`, \`Attempts\`, \`RunAt\`, and \`Status\`.
2. Define the four status constants. Define the \`Queue\` interface with \`Enqueue\`, \`Dequeue\`, \`Ack\`, and \`Nack\`.
3. Implement \`MemoryQueue\`. \`Dequeue\` must mark the job \`running\` and remember it. Then \`Ack\` can set the job to \`done\`.
4. Add three jobs to the queue. Process them one at a time. Call the worker one more time. The queue is empty then.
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
      "`Dequeue` gives a job to a worker. The queue must remember which job IDs are running. Use a `map[string]string` to store ID and status, next to the pending slice.",
      "In `Dequeue`, set `j.Status = StatusRunning` on the copy you return. Write the same value to the map.",
      "In `Ack`, return an error when `q.state[id]` is not `StatusRunning`. Otherwise, set `q.state[id] = StatusDone`.",
    ],
    keyTakeaway:
      "Store each job as a `Job` record with a status, and make the worker use the four-method `Queue` interface, because a channel cannot save state after `Dequeue`.",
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

\`Enqueue\` adds a job to the queue. \`Dequeue\` takes a job from the queue. Go has a buffered channel that can do both jobs. A buffered channel holds a fixed number of values before a send has to wait. The \`Queue\` interface also needs saved state for jobs that are running. Lesson 1 showed where that state goes.

## What a buffered channel queue is

\`\`\`go
type ChannelQueue struct {
	ch chan Job
}

func NewChannelQueue(size int) *ChannelQueue {
	return &ChannelQueue{ch: make(chan Job, size)}
}
\`\`\`

\`make(chan Job, 4)\` holds four jobs before a send has to wait. You send jobs on one side of the channel. You receive jobs on the other side. Jobs come out in the order they went in. This order is first in, first out. You do not need index maths. You do not need your own locks. The Go runtime manages the queue.

Choose the buffer size. Do not use a default size without thinking. If the size is too small, a short burst of many jobs causes errors at the API. If the size is too large, a slow worker hides behind the buffer. Then memory use becomes the problem. Pick a number you can explain.

## How Dequeue reports an empty queue

A worker calls \`Dequeue\` when it is ready for work. If the queue is empty, the worker must get an answer at once. It must not wait:

\`\`\`go
select {
case j := <-q.ch:
	return j, true
default:
	return Job{}, false
}
\`\`\`

\`select\` with \`default\` is a receive that does not wait. Go checks the channel one time. If no job is waiting, Go runs \`default\` at once. The \`bool\` in the return values gives that answer. That is why the interface has a \`bool\` return value.

> **Gotcha:** A plain \`j := <-q.ch\` waits on an empty channel until a job arrives. That is correct in some designs. It cannot report "empty". So it does not fit this interface. You also cannot test it with an empty queue.

## How Enqueue reports a full queue

\`Enqueue\` can also wait. People often forget this case. Put four jobs in a four-slot buffer. Send a fifth job. The send waits, and it stops the HTTP handler that called \`Enqueue\`. Guard the send like this:

\`\`\`go
select {
case q.ch <- j:
	return nil
default:
	return fmt.Errorf("queue full")
}
\`\`\`

Now a full queue returns an error. The caller can handle the error. Usually the caller sends a 503 response and tries again later. Do not return \`nil\` and drop the job. That is worse. The caller thinks the job was accepted. Nobody runs the job.

## In what order jobs come out

A channel gives jobs out in first in, first out order. This order is called FIFO. Add \`j1\`, \`j2\`, and \`j3\`. Workers get them in that order, even if several workers read from the channel. Workers may finish them in a different order. Lesson 3 covers that case. The order of the hand-out makes a queue easy to understand.

In the exercise, a fifth job in a four-slot queue fails with a clear message. The fifth \`Dequeue\` call finds no job. Neither call waits.

Never let a queue method wait with no way to report full or empty.`,
    exercise: `Implement a channel queue with four slots. Both \`Enqueue\` and \`Dequeue\` must answer at once. Neither call may wait for the caller.

1. Implement \`ChannelQueue\` with a buffered \`chan Job\`. Write a constructor that takes the buffer size.
2. Make \`Enqueue\` return an error when the buffer is full. Make it return \`nil\` when the job is accepted.
3. Make \`Dequeue\` return \`(Job{}, false)\` when the buffer is empty.
4. Add five jobs to the four-slot queue. Print \`enqueued <id> <type>\` for each accepted job. Print \`enqueue failed: queue full\` for the job that fails.
5. Take all jobs out of the queue. Print \`empty\` on the extra call.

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
      "Use `select` with a `default` branch. It never waits. It takes the ready case, or it goes to `default` at once.",
      "In `Enqueue`, use `select { case q.ch <- j: return nil; default: return fmt.Errorf(\"queue full\") }`. In `Dequeue`, use the receive form of `select`.",
      "Use `NewChannelQueue(4)`. It gives four slots. So the fifth job, `j5`, fails.",
    ],
    keyTakeaway:
      "A buffered channel is a first in, first out queue, and `select` with `default` makes a send or a receive answer at once with full or empty.",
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

A worker pool is a fixed number of goroutines. The goroutines read jobs from one channel. Each goroutine does the work for a job. The pool limits how many jobs run at the same time.

One worker handles one job at a time. A slow email job holds up a resize job behind it. Add more goroutines, and more jobs finish per second. Results come back in a different order on each run. A test that compares output line by line can fail at random.

## How many workers to start

Start \`n\` goroutines. Let them read jobs from one channel:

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

The channel limits the work. With three workers, at most three jobs run at once. Other jobs wait in the channel. Choose the number of workers to match what the service after the workers can take. Do not choose the number only from the number of CPUs.

## How sending, workers, and closing work

The code has three parts. One goroutine sends the jobs. The workers do the jobs. Study these steps:

1. One goroutine sends every job to \`jobCh\`. Then it closes \`jobCh\`. Closing the channel ends the \`range\` loop in each worker.
2. Each worker reads jobs until the channel closes. Then the worker calls \`Done\` on the \`sync.WaitGroup\`. A \`WaitGroup\` counts running workers. \`Add\` raises the count. \`Done\` lowers the count.
3. Another goroutine waits on the \`WaitGroup\`. When the count reaches zero, that goroutine closes the results channel.

Without that third goroutine, the code that collects results does not learn that the workers finished. Do not put \`wg.Wait()\` in the collector. The collector reads results from the results channel. Workers send results to the same channel. If the results channel is full, workers wait to send. The collector must keep reading results. A separate goroutine can wait and close the channel.

> **Rule of thumb:** Exactly one goroutine closes a channel. If two goroutines can close the same channel, the program can panic. A panic is a Go runtime error that stops the program.

## Sort results by ID before you return them

Workers finish in any order. \`j3\` can finish before \`j1\`. The same code can give a different order on the next run. Do not fix this with sleeps. Do not go back to one worker. Sort the results at the end:

\`\`\`go
sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
\`\`\`

Every report made from work that runs at the same time needs a sort key. A sort key is the value you sort by. The job ID is a good sort key. Each ID is unique. An ID does not change. A reader can understand the ID order.

## Collect all results, then print them

Do not print inside a worker. Two workers can print at the same time. Their lines mix together. The output changes between runs, even if the work is the same. Workers return values. One goroutine prints the values after all workers stop.

The exercise runs six jobs on three workers. It prints the jobs in ID order. The output has the same bytes on every run. A test can check that output.`,
    exercise: `Write a worker pool with a fixed number of workers. Return the results in ID order.

1. Keep \`Job\`. Add \`Result\` with \`ID\` and \`Out\`.
2. Write \`run(jobs []Job, workers int) []Result\`. Start exactly \`workers\` goroutines. Each goroutine reads jobs from one jobs channel.
3. Use a \`sync.WaitGroup\`. The function must return only after every worker has exited. Close the results channel from a separate goroutine.
4. Sort the results by \`ID\` before you return them.
5. Run six jobs on three workers. Set \`Out\` to the payload in upper case. Print \`workers 3\`. Print \`processed 6\`. Then print \`<id> <out>\` for each job.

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
      "Send every job from its own goroutine. Then call `close(jobCh)`. This ends the `range` loop in each worker.",
      "Use `go func() { wg.Wait(); close(resCh) }()` to close the results channel. Collect results with a `range` loop over `resCh`.",
      "Sort the results with `sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })` before you return them.",
    ],
    keyTakeaway:
      "Use a fixed number of workers on one channel to limit work that runs at the same time, and sort results by ID before you print them, because workers finish in any order.",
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

Graceful shutdown stops new work and lets work that is already running finish. A context carries the stop signal. You call \`cancel()\` to send the signal.

If the process gets a stop signal and \`main\` returns at once, work that is half done is lost. Work in the queue never runs. A queue that cannot stop cleanly either loses work or refuses to stop. You need three things. You need a context. You need a place to check the context. You need a rule for work that is already running.

## What cancellation stops

Cancellation stops new work from entering the queue. Cancellation must not cut off a job that a worker is halfway through. Sending an email two times is worse than sending it late.

Put the check in the loop that sends jobs:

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

Use the label. A plain \`break\` inside a \`select\` leaves the \`select\`. It does not leave the loop. The loop then runs again. Use \`break feed\` to leave the loop.

## Close the channel, then wait for workers

When the sending loop stops, close the jobs channel. Workers finish the job they hold. Then workers see the closed channel and return. \`wg.Wait()\` waits for this finish. When \`wg.Wait()\` returns, no worker is running. No new job will start.

\`\`\`go
close(jobCh)
wg.Wait()
\`\`\`

The order matters. Close the channel first. Then no code can send on a closed channel. Wait after you close the channel. Then your code does not read the count while workers still write to it.

> **Gotcha:** Do not call \`cancel()\` and then wait for workers that only watch the channel. That is a deadlock. A deadlock means each part waits for another part, and nothing moves. The workers never check the context, so the workers never stop. Long job handlers must check \`ctx\` between steps.

## Count handled jobs, skipped jobs, and the stop reason

A shutdown report needs three things. It needs the handled count. It needs the skipped count. It needs the reason for the stop. The reason comes from \`ctx.Err()\`. After \`cancel()\`, \`ctx.Err()\` is \`context.Canceled\`. After a timeout, \`ctx.Err()\` is \`context.DeadlineExceeded\`. Print the reason. The next person can see if the stop was planned or forced.

In a real system, jobs that were not sent are not lost. They are still in the broker. In an in-memory queue, those jobs are gone. Count them and print the number.

## Test the shutdown path with a fixed count

A stop path that runs only on deploy is never tested. The exercise cancels after a fixed count. The result is the same on every run. There are two workers and eight jobs. The code stops after three jobs are sent. The output does not use operating system signals. The output does not depend on the current time.

Treat shutdown as normal code. It runs in production often.`,
    exercise: `Write a shutdown path. It stops new jobs from starting. It lets running jobs finish. It reports both counts.

1. Write \`run(ctx, cancel, jobs, workers, stopAfter)\`. Start \`workers\` goroutines on one jobs channel.
2. Send jobs one at a time. Call \`cancel()\` as soon as \`stopAfter\` jobs have been sent.
3. On the next loop, check for cancellation. Stop sending jobs. Close the channel. Wait for the workers.
4. Return the IDs of the handled jobs in sorted order. Also return how many jobs were sent.
5. Print the skipped jobs. Print \`counts handled=3 skipped=5\`.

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
      "Check `ctx.Err()` at the top of the sending loop. Check it before the `select`. If you check after, the `select` can still pick the send case after `cancel()`.",
      "Label the loop `feed:`. Use `break feed` inside the `select`. This leaves the loop, not only the `select`.",
      "`fed` counts the sends that worked. So `jobs[fed:]` is the part that never ran.",
    ],
    keyTakeaway:
      "Cancel the sending loop, close the channel, then wait for the workers, so running work finishes, new work stops, and the report shows the handled and skipped counts.",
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

A retry runs a failed job again. Backoff means the wait gets longer after each failure. A retry needs three things. It needs a reason to try again. It needs a limit on attempts. It needs a wait that grows.

## Which errors to retry

A timeout may work on the second try. A payload with wrong data fails the same way a thousand times. Retry only errors that may work later. Mark those errors with a sentinel error. A sentinel error is an error value that you check with \`errors.Is\`. The retry loop can use it to tell the two kinds of error apart:

\`\`\`go
var ErrRetryable = errors.New("retryable")

return fmt.Errorf("%w: timeout", ErrRetryable)
\`\`\`

\`%w\` keeps the error chain. The error chain links the new error to \`ErrRetryable\`. So \`errors.Is(err, ErrRetryable)\` still matches after wrapping. If you use \`%v\` by mistake, the check stops working. The error message still looks correct in the log. So this bug is hard to find.

## Put a limit on attempts

\`\`\`go
for i := 1; i <= r.Attempts; i++ {
\`\`\`

The loop limit is the cap. A cap is a maximum number. Three attempts means at most three calls. Then the job goes back to the queue, or it goes to the dead letter list. The dead letter list holds jobs that failed all attempts. Without a cap, a retry loop can run forever.

> **Why it matters:** Every retry calls a dependency again. A dependency is a service that the job needs, such as a mail server. The dependency may already be failing. Without a cap, you add more load to a failing service.

## Double the wait each time, and count from zero

\`\`\`go
r.Sleep(r.Backoff * time.Duration(1<<(i-1)))
\`\`\`

Attempt 1 waits \`Backoff\`. Attempt 2 waits two times \`Backoff\`. Attempt 3 waits four times \`Backoff\`. People often get \`i-1\` wrong. \`1<<0\` is 1. So the first wait is the base value. If you write \`1<<i\`, the first retry waits two times as long as you meant.

Sleep only between attempts. After the last failure, there is no need to wait. Guard the sleep call with \`if i < r.Attempts\`.

## Take the sleep function as a field

Do not call \`time.Sleep\` in a test. The test then takes real seconds. You cannot trust that test in CI. CI is the system that runs your tests automatically. Take the sleep function as a field instead:

\`\`\`go
Sleep func(time.Duration)
\`\`\`

In production, pass \`time.Sleep\`. In the exercise, pass a function that prints the duration. The code takes the same steps. No real wait happens. The printed durations show that the wait doubles. This is the same idea that makes the clock injectable in lesson eight. Injectable means the caller gives your code the function to use. A test can then give a test function.

The exercise runs one job that succeeds on the third attempt. It runs one job that never succeeds. You see the success case. You also see the case where the attempts run out.`,
    exercise: `Write a retry wrapper. It waits longer after each failure. It stops at the attempt limit. It does not sleep for real in a test.

1. Define \`ErrRetryable\`. Define a \`Handler\` type. A \`Handler\` takes a \`Job\` and returns an error.
2. Add \`Runner\` with \`Attempts int\`, \`Backoff time.Duration\`, and \`Sleep func(time.Duration)\`.
3. On each attempt, print \`<id> attempt <n>: <error>\`. On success, print \`<id> attempt <n>: ok\`.
4. Sleep only between attempts. Double the wait each time. Print \`sleep <duration>\` from the sleep function that the caller gave you.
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
      "Wrap the sentinel error with `fmt.Errorf(\"%w: timeout on %s\", ErrRetryable, j.ID)`. Then `errors.Is` still matches.",
      "Guard the sleep call with `if i < r.Attempts`. Then the last failure does not sleep before giving up.",
      "Use `r.Backoff * time.Duration(1<<(i-1))` for the wait on attempt `i`. It gives 100ms, then 200ms.",
    ],
    keyTakeaway:
      "Retry only errors that may succeed later, limit the attempts, and double the wait each time, and take the sleep function as a field so tests do not wait.",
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

The dead letter queue (DLQ) is a list of jobs that ran out of attempts. Do not keep a job that fails every time in the main queue. It will keep coming back. It will use more attempts. It will fill logs. If you do not store why it failed, a person cannot find the cause later.

## What \`dead\` and the DLQ are

\`dead\` is the fourth status from lesson one. The DLQ is the list of jobs that reached \`dead\`. Keep both. The status tells you what the job is. The DLQ is the list a person reads.

\`\`\`go
type Failed struct {
	Job Job
	Err error
}
\`\`\`

Store the final error with the job. A DLQ entry without the error does not tell a person why the job failed. Store the error from the last attempt. The dependency that caused the failure may be healthy again when a person reads the DLQ.

## When a job moves to the DLQ

\`\`\`go
j.Attempts++
if j.Attempts >= q.maxTries {
	j.Status = StatusDead
	q.dlq = append(q.dlq, Failed{Job: j, Err: err})
	return err
}
\`\`\`

Increment \`Attempts\` first. Then compare it with \`maxTries\`. If \`maxTries\` is 3, the job runs three times. The first two calls to \`Nack\` put the job back in the queue. The third call puts the job in the DLQ. If you compare before you increment, the job runs four times. The report will not match the \`maxTries\` value.

## How \`Nack\` reports the result

\`Nack\` returns \`nil\` when the job goes back to the queue. \`Nack\` returns the error when the job moves to the DLQ. The caller can tell the difference between a normal retry and the last attempt. The caller does not need to inspect the queue or count attempts.

> **Gotcha:** Moving a job to the DLQ does not fix the job. Nothing retries a job in the DLQ. Nothing pages you. A person must read the DLQ or act on it. If no person reads it, the work is lost with no alert.

## How retries work in this queue

A real queue usually delays a retry. It often uses \`RunAt\` and a backoff. A backoff is a wait that gets longer after each failure. This simplified queue puts a retried job at the front of the pending list. You can see the attempts run one after another. When you add scheduling later, give the job a future \`RunAt\`. The order will then matter less.

Replay is a separate tool. It is not work the worker does on its own. Read the dead jobs. Reset \`Attempts\` to 0. Enqueue the jobs again after you fix the bug. Do not let the worker retry a dead job on its own. A payload may fail every time for the same reason. It will come back and fill the DLQ again.

The exercise uses two jobs. One job succeeds on the first attempt. One job fails every time. The second job moves to the DLQ with its final error.`,
    exercise: `Write a dead letter queue. A job that uses all its attempts moves to the DLQ with its final error.

1. Add \`Failed{Job Job, Err error}\` and a \`dlq []Failed\` field to \`MemoryQueue\`.
2. Give the queue a \`maxTries\` value. In \`Nack\`, increment \`Attempts\`. Put the job back in the queue while attempts remain.
3. On the last attempt, set \`Status\` to \`dead\`. Add the job to the DLQ. Return the error from \`Nack\`.
4. Print \`<id> done after <n> attempt(s)\`, \`<id> attempt <n> failed: <error>\`, and \`<id> moved to dlq: <error>\`.
5. Print \`dlq <n>\`. Print one \`<id> <error> attempts=<n>\` line for each dead job.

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
      "Use `maxTries` for the attempt limit. Increment `Attempts` inside `Nack`, then compare it with `maxTries`. Three tries then means three runs.",
      "Return `nil` from `Nack` when the job goes back to the queue. Return the error from `Nack` when the job moves to the DLQ.",
      "Put the retry at the front of the pending list with `q.pending = append([]Job{j}, q.pending...)`.",
    ],
    keyTakeaway:
      "A job that runs out of attempts moves to the dead letter queue with its final error, and a person must decide what happens next.",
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

An idempotent handler is a handler that is safe to run more than once on the same job. The second run does no extra work. A queue usually gives at-least-once delivery. At-least-once delivery means the queue may deliver the same job more than once. A worker can finish the work and crash before it sends the ack. An ack tells the queue that the job is done. The lease then expires. A lease is a time limit for holding a job. Another worker picks up the job. The customer can get the same email twice. Duplicates are normal with at-least-once delivery. The handler must handle duplicates.

## What a set of completed IDs is

\`\`\`go
type Idempotent struct {
	done map[string]bool
}
\`\`\`

Check the ID before the work. If the ID is in the set, skip the work. If the ID is not in the set, do the work and record the ID. The duplicate then does nothing.

You must decide when "done" is recorded. If you record the ID before the work and the worker crashes during the job, the job is lost. No worker will run it again. If you record the ID after the work and the worker crashes during the job, a worker will run the job again. Most systems record after the work. They accept a rare second run. They also make the work itself safe to run again.

## How to check and record an ID with a lock

With several workers, two workers can check the same ID at the same time. Both can see that the ID is missing:

\`\`\`go
h.mu.Lock()
defer h.mu.Unlock()
if h.done[j.ID] {
	// already finished
}
h.done[j.ID] = true
\`\`\`

Use one mutex around both the check and the record. A mutex is a lock. Only one worker can hold it at a time. The \`defer\` line keeps the unlock next to the lock. This is easier to check than an unlock at the bottom of a long function.

> **Rule of thumb:** When a value can change between a read and a write, hold the lock across both the read and the write.

## What a skip means

\`skipped duplicate j2\` is not an error. The job is done. Another worker did the work. Return success. Ack the job. Count the skip in a separate count. You can then see how often the queue delivers a job again.

A rising skip count usually means a worker crashes between the work and the ack. That is a real signal. Do not log skips as errors. If you log every skip as an error, the on-call person will learn to ignore the log line. The person may then miss a log line that matters.

## What limit the map has

The set of completed IDs grows forever. A long-running service must limit it. Cap the set with a TTL. A TTL (time to live) means you delete an entry after a set time. Or store the IDs in the database. Use the job ID as the key. For a queue that empties in a minute, the map is fine. The rule is the same in both cases. Use a cheap duplicate check. Do not send the same email to a customer twice.

The exercise delivers \`j2\` twice. The second delivery does no work.`,
    exercise: `Write an idempotent handler. The handler must be safe to run twice on the same job.

1. Define an \`Idempotent\` handler with a mutex and a \`map[string]bool\` of completed IDs.
2. In \`Handle\`, print \`skipped duplicate <id>\` when the ID is already present. Do not count that delivery as work.
3. Otherwise, record the ID and print \`handled <id> <type>\`.
4. Drain the queue. Then deliver \`j2\` a second time, followed by \`j3\`.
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
      "Use a mutex and a `map[string]bool` of completed IDs. Check the map before the work and record the ID after the work, both inside the same lock.",
      "Write `defer h.mu.Unlock()` right after `h.mu.Lock()`. The unlock then runs when the function returns.",
      "Count skips in a separate field. Print `skipped duplicate` followed by the job ID, as in `fmt.Println(\"skipped duplicate\", j.ID)`.",
    ],
    keyTakeaway:
      "Delivery is at least once, so record completed IDs behind a mutex and treat a duplicate delivery as a skipped success.",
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

A delayed job is a job with a future \`RunAt\` time. A scheduled job is a job that must wait until a set time. A password reset email can run now. A reminder can wait 24 hours. A retry can wait 200ms. All three jobs use the same form. Only \`RunAt\` differs. You do not need one goroutine for each waiting job. A goroutine is a function that runs at the same time as other work. You do not need a goroutine to sleep until the job is ready.

## What \`RunAt\` is

\`\`\`go
type Job struct {
	// ...
	RunAt time.Time
}
\`\`\`

A job is eligible when \`RunAt\` is not after now. Eligible means ready to run. That one comparison is the whole scheduler. A scheduler is the code that finds ready jobs:

\`\`\`go
if j.RunAt.After(t) {
	// not yet
}
\`\`\`

One field replaces one timer for each job. The field stays in the job record after a restart. It also maps to a plain SQL query. SQL is the language you use to ask a database for rows. The worker does not care whether a job is immediate, delayed, or scheduled. It only asks if the job is ready.

## How to find ready jobs

\`Ready\` scans the pending list. It keeps the eligible jobs. It leaves the rest in the list. Use two slices in one pass:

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

The list is not sorted by time here. A scan is the cost you pay for that. When the list grows, keep a heap ordered by \`RunAt\`. A heap keeps the earliest item easy to find. Peek at the earliest job. Peek means look at the first item without removing it. The caller still calls \`Ready\`. Nothing else changes.

Remove a ready job from the pending slice before you return it. This stops the next \`Ready\` call from giving out the same job twice. A hand-written scheduler often gets this wrong.

> **Gotcha:** Never call \`time.Now()\` inside the queue. Take a \`now func() time.Time\` instead. A test can then fix the clock. Every comparison in one scan also uses the same time. Two calls to \`time.Now()\` in one loop can give different seconds. The result can then be wrong.

## How the injected clock works

\`\`\`go
func NewScheduledQueue(now func() time.Time) *ScheduledQueue
\`\`\`

With a fixed clock, 09:05 is always 09:05. The test prints the same five ticks on every run. This is the same method as the injected sleep in lesson five. An injected sleep is a sleep function that you pass into the code. The code gets the time from a function you pass in. The test controls that function. The test never waits.

## How a delay differs from a retry

A delayed job has never run. A retry has run and failed. Both use \`RunAt\`. They are different states. Do not mix them up. If you mix them up, nobody can tell if a job waits for a scheduled time or waits after an error.

The exercise queues four jobs at different times. It prints the ready jobs at each tick. Each job appears exactly once.`,
    exercise: `Write \`RunAt\` and a ready scan. Use an injected clock.

1. Add a \`ScheduledQueue\` that takes \`now func() time.Time\` and stores jobs in a slice.
2. In \`Enqueue\`, set \`RunAt\` to now when the caller leaves it zero.
3. Write \`Ready() []Job\`. Return the jobs whose \`RunAt\` is not after now. Leave the rest in place.
4. Set the clock to 09:00, 09:05, 09:10, 09:15, and 09:20 in turn.
5. Print \`tick <hh:mm> ready <ids>\`. Print \`none\` when nothing is ready. Then print \`pending <n>\`.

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
      "Use `j.RunAt.After(t)` to test if a job is not ready yet. If it is false, the job is ready now.",
      "Build two slices in one pass. Put ready jobs in one slice and waiting jobs in the other. Then assign the waiting slice back with `q.jobs = waiting`.",
      "Print the tick with `tick.Format(\"15:04\")`. It prints `09:10`. Join the IDs with a space, or use `none` when the slice is empty.",
    ],
    keyTakeaway:
      "A delayed job is a job with a future `RunAt`, so scan for ready jobs with an injected clock instead of sleeping one goroutine per job.",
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

A visibility timeout is the time a queue hides a job after \`Dequeue\`. \`Dequeue\` gives a job to a worker. The job is then not available to other workers. If the worker does not ack the job before the timeout ends, the job becomes available again. An ack tells the queue that the job is done. Real queues do not delete a job on \`Dequeue\`. If a worker crashes after \`Dequeue\`, the job would be lost and no work would be done.

## How a lease works

A lease is a time limit on holding a job. When a worker takes a job, record when the lease ends:

\`\`\`go
q.deadline[j.ID] = q.now().Add(q.timeout)
\`\`\`

If \`Ack\` arrives first, clear the record. If the deadline passes with no ack, the job becomes available again. The queue does not need to know if the worker crashed or is just slow. It only reads the clock.

The job stays stored in the queue. Other workers cannot get it for a fixed time window. A time window is a start time and an end time.

## How \`Recover\` works

\`\`\`go
for _, id := range ids {
	if t.Before(q.deadline[id]) {
		continue
	}
	// take the lease back
}
\`\`\`

Sort the IDs before you scan. Map iteration order is random in Go. With two expired jobs, the order they return to the queue would change from run to run. A report that changes on each run is not a good report.

> **Why it matters:** Without a visibility timeout, a crashed worker loses the job and no error shows it. With a visibility timeout, the only cost is a second run of the same job. This is why the idempotent handler lesson came before this lesson.

## How to choose the timeout

A short timeout has a cost. A slow job goes to a second worker while the first worker still works on it. The job then runs twice at the same time. A long timeout also has a cost. A crashed job waits a long time before a worker retries it.

Pick a value above your p99 handler time. The p99 handler time is the time under which 99% of handler runs finish. Pick a value below the point where the delay causes harm. This is a business decision. Do not copy a constant from a blog post.

## How \`Attempts\` works after recovery

The job goes back with \`Attempts\` already incremented. A job that keeps crashing will reach the cap. It will then move to the DLQ. If you reset the counter on recovery, the job can crash forever. No one will ever see a report of it.

The exercise uses a fixed timeline. One job is leased at 0s. The job is not acked. The job is recovered at 40s. The job is acked on its second attempt. Nothing sleeps. The clock is a function you advance by hand.`,
    exercise: `Write a lease. A job with no ack before the deadline comes back to the queue.

1. Add \`inflight map[string]Job\` and \`deadline map[string]time.Time\` to \`MemoryQueue\`. Add \`now\` and \`timeout\` fields.
2. In \`Dequeue\`, increment \`Attempts\`. Mark the job running. Set the deadline to now plus the timeout.
3. In \`Ack\`, remove the job from both maps.
4. In \`Recover\`, return the IDs whose deadline has passed. Put those jobs back at the front of the queue. Clear their lease.
5. Print the timeline with \`t=<elapsed>\` prefixes. Then print \`recovered 1\` and \`depth 1\`.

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
      "Use a 30s timeout. The lease starts at 0s. The scan at 10s is too early. The scan at 40s finds the expired job.",
      "Use `t.Before(q.deadline[id])` to test the lease. If it is true, the lease is still valid. Skip that job.",
      "Sort the in-flight IDs first. Then put the recovered jobs back with `q.pending = append(back, q.pending...)`.",
    ],
    keyTakeaway:
      "Dequeue leases a job instead of deleting it, so a job with no ack before the deadline returns to the queue with its attempts unchanged.",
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

A queue report is a set of five numbers. The five numbers count how many jobs went in, how many finished, how many are waiting, how many were retried, and how many died. You need these five numbers to tell if a queue is healthy. Watching the queue print output is not enough.

## Where each counter increases

A counter is a value that increases by 1 at a set point in the code. Each counter belongs to exactly one method:

| Counter | Increases in |
| :--- | :--- |
| \`enqueued\` | \`Enqueue\` |
| \`done\` | \`Ack\` |
| \`retried\` | \`Nack\`, when the job goes back to the queue |
| \`dead\` | \`Nack\`, when the job moves to the DLQ |
| \`depth\` | read from the pending slice |

Increase a counter where the job state changes. A state change is a point where a job moves from one status to another. If \`main\` counts successes on its own, the count will be wrong when another caller uses the queue. A counter next to the state change stays correct.

\`depth\` is different. Depth is the number of jobs waiting in the queue. It is \`len(q.pending)\`. Compute depth when you build the report. Do not store depth. A stored depth needs an increase and a decrease in four places. If you miss one decrease, the number is wrong and nobody can trust it.

> **Rule of thumb:** Store a value if you cannot work it out again. Work out a value again if you can.

## How \`Nack\` counts a retry or a death

\`\`\`go
if j.Attempts >= q.maxTries {
	q.stats.Dead++
	return nil
}
q.stats.Retried++
\`\`\`

A retry and a death look the same in \`Nack\` until the comparison with \`maxTries\`. They are different after that comparison. Put the counters after the comparison. If you count a retry at the top of \`Nack\`, every death also counts as a retry. The report is then wrong.

## How to sort the report

A map has no order. If you loop over a map, the report order changes on every run. Collect the names in a slice. Sort the names. Then print each name:

\`\`\`go
sort.Strings(names)
for _, name := range names {
	fmt.Printf("%s %d\\n", name, values[name])
}
\`\`\`

Alphabetical order is not the nicest order. It is stable. Stable means the names are in the same order on every run. Two reports are also easy to compare line by line. A test can check the exact output. When you want a human order later, use a fixed slice of pairs instead. A pair is a name and a value kept together. A test that checks the sorted report also catches a counter that increases in the wrong method.

## How to read the five numbers together

If \`depth\` rises while \`done\` does not change, workers do not keep up with new jobs. If \`dead\` rises, a dependency is broken. A dependency is a service or tool the job needs to finish. If \`retried\` is high and \`dead\` is 0, retries absorb the failures. That is what retries are for.

No single number tells you the full problem. Read all five numbers together. The set tells you where to look.

The exercise runs six jobs. Two jobs are retried. One job dies. The report is printed in sorted order.`,
    exercise: `Write five counters for the queue. Print the five numbers in a stable order.

1. Add a \`Stats\` struct with \`Enqueued\`, \`Done\`, \`Retried\`, and \`Dead\`.
2. Increase \`Enqueued\` in \`Enqueue\`. Increase \`Done\` in \`Ack\`. In \`Nack\`, increase either \`Retried\` or \`Dead\`.
3. Add \`Depth()\` that returns \`len(q.pending)\`.
4. Add \`Report()\`. Put the five values in a map. Sort the names. Print one \`<name> <value>\` line for each name.
5. Queue six jobs. Let \`j2\` fail twice, then succeed. Let \`j3\` fail until it dies.

\`\`\`
Expected output:
dead 1
depth 0
done 5
enqueued 6
retried 4
\`\`\``,
    hints: [
      "Put each counter next to the state change. Increase `Enqueued` in `Enqueue`, `Done` in `Ack`, and either `Retried` or `Dead` in the two branches of `Nack`.",
      "Compute `depth` as `len(q.pending)` when the report is built. Do not store `depth`.",
      "Sort the names with `sort.Strings(names)` before the loop. Then print each line with `fmt.Printf(\"%s %d\\n\", name, values[name])`.",
    ],
    keyTakeaway:
      "Increase each counter where the job state changes, compute depth from `len(q.pending)`, and sort the report names so the output is the same on every run.",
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
