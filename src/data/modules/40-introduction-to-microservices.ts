import type { Lesson } from "@/types/curriculum";

export const MODULE_40_LESSONS: Lesson[] = [
  {
    id: "40-01",
    moduleId: "40-introduction-to-microservices",
    title: "Monolith vs Microservices: What Actually Changes",
    slug: "monolith-vs-microservices-what-actually-changes",
    explanationMarkdown: `# Monolith vs Microservices: What Actually Changes

Your shop works as one Go program. You change the billing code. Now a billing bug can break checkout, the catalog, and sign in at the same time. You ship one file, but one bad change puts the whole shop at risk. A monolith is one program that holds all features. Microservices split those features into small programs that talk over a network.

| Topic | Monolith | Microservices |
| :--- | :--- | :--- |
| Deploy | One binary, all together | Each service on its own |
| Failure | Crash takes all down | One part can fail alone |
| Data | One shared database | One database per service |

\`\`\`go
type Row struct {
	Topic    string
	Monolith string
	Services string
}
\`\`\`

## What you give up when you split

Deployment is the first change you feel. Deployment means putting a new version live for users. In a monolith, you build one binary and replace the old one. The whole shop changes at once. In microservices, you can ship billing without touching catalog. That is not free. Now you run many programs, each with its own version to track and update.

## Failure does not go away, it changes shape

In one program, a call from orders to billing is a normal Go function call. It returns or the program crashes. There is no lost packet in the middle. In microservices, that call crosses a network. It can be slow or drop the reply. Billing can be down while orders still runs. Users may see a partial result instead of a total crash. You must now design for timeouts and retries. A timeout is a time limit after which you stop waiting.

> **Why it matters:** Splitting a program does not remove failure. It moves failure from inside one process to the space between programs. You pay in network problems for what you gain in separate deploys.

## Data is the tie that holds the choice together

In a monolith, orders and billing can read one shared database. One query can join order rows to invoice rows. A join pulls matching rows from two tables. In microservices, each service owns its own data store. Orders must ask billing over the network, or get a message later. If services still share one database, one table change can break three services. You pay for a network with none of the freedom of a split.

Split only when separate deploys, scaling, or teams are a real need today. If one team ships one program a few times a week, the monolith costs less. Keep clear packages inside it, and split later at a line you already drew.`,
    exercise: `Your shop runs as one Go program today. Your lead wants a plain printout of what changes if billing, orders, and catalog become separate services.

1. Make a slice of rows for deploy, failure, and data.
2. Print the header line \`Topic | Monolith | Microservices\`.
3. Print one line per row with \`topic | monolith | services\`.

\`\`\`
Expected output:
Topic | Monolith | Microservices
deploy | one binary, all together | each service on its own
failure | crash takes all down | one fails, others keep running
data | one shared database | one database per service
\`\`\``,
    hints: [
      "Put each topic in one struct with Topic, Monolith, and Services fields. Print the header before the loop.",
      "Loop with `for _, r := range rows`. Print with `fmt.Printf(\"%s | %s | %s\\n\", r.Topic, r.Monolith, r.Services)`.",
      "Use rows `deploy`, `failure`, and `data` with the exact words from the expected output.",
    ],
    keyTakeaway:
      "A monolith gives you one deploy and shared data. Microservices give you separate deploys and separate data, but every call becomes a network call that can fail.",
    starterCode: `package main

import "fmt"

type Row struct {
	Topic    string
	Monolith string
	Services string
}

func main() {
	rows := []Row{
		{"deploy", "one binary, all together", "each service on its own"},
	}

	// TODO: add failure and data rows
	// TODO: print the header, then one line per row

	fmt.Println(rows[0].Topic)
}
`,
    solutionCode: `package main

import "fmt"

type Row struct {
	Topic    string
	Monolith string
	Services string
}

func printRow(r Row) {
	fmt.Printf("%s | %s | %s\\n", r.Topic, r.Monolith, r.Services)
}

func main() {
	rows := []Row{}

	rows = append(rows, Row{
		Topic:    "deploy",
		Monolith: "one binary, all together",
		Services: "each service on its own",
	})

	rows = append(rows, Row{
		Topic:    "failure",
		Monolith: "crash takes all down",
		Services: "one fails, others keep running",
	})

	rows = append(rows, Row{
		Topic:    "data",
		Monolith: "one shared database",
		Services: "one database per service",
	})

	fmt.Println("Topic | Monolith | Microservices")

	for _, r := range rows {
		printRow(r)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the deploy comparison row",
        type: "stdout_contains",
        expected: "deploy | one binary, all together | each service on its own",
      },
      {
        id: "t2",
        description: "Prints the failure comparison row",
        type: "stdout_contains",
        expected: "failure | crash takes all down | one fails, others keep running",
      },
    ],
  },
  {
    id: "40-02",
    moduleId: "40-introduction-to-microservices",
    title: "Splitting by Business Capability, Not by Layer",
    slug: "splitting-by-business-capability-not-by-layer",
    explanationMarkdown: `# Splitting by Business Capability, Not by Layer

You look at your shop code. You see folders for screens, logic, and database access. It feels tidy to make one service for screens, one for logic, and one for the database. That split feels wrong the first week orders need a new field on the screen. Now three services must change for one small feature. A business capability is a job users ask your shop to do, such as place an order or pay an invoice.

| Part of the shop | Capability service | Data it owns |
| :--- | :--- | :--- |
| Place an order | Orders | Orders and order lines |
| Pay an invoice | Billing | Invoices and payments |
| Show products | Catalog | Products |
| Sign in | Auth | Users and credentials |

\`\`\`go
type Service struct {
	Name string
	Owns string
}
\`\`\`

## A capability owns a job and its data

Orders is a capability because users ask for it by name. Billing, catalog, and auth work the same way. Each service should own the data that lets it do its job without asking another service for every row. Orders owns orders and order lines. Billing owns invoices and payments. Catalog owns products. Auth owns users and credentials. A new refund rule then changes billing only. It does not force catalog to redeploy.

## Reports is a view, not an owner

Reports looks like a part of the shop, so it is tempting to give it a database. But reports do not create orders or invoices. Reports read facts other services own. Give reports no owned tables. Let reports ask orders and billing through public paths, or read copies sent as messages. A message is data sent from one service to another, often handled later. If reports read billing tables directly, a billing change breaks reports with no warning.

> **Gotcha:** Do not split by layer into UI, logic, and database services. A layer is a kind of code, not a job for users. One order feature then lives in three services, and you must deploy all three together. That is a monolith spread over a network.

## How to test a split before you build it

Name the service with a user job. Then name the data it owns. If you cannot name owned data, the part may be a view, not a service. If two parts always change together, they may belong in one service. Draw the line where change is rare and data is owned.`,
    exercise: `Your shop monolith has orders, billing, catalog, auth, and reports. Your lead wants the capability list printed before any service is built.

1. Make a slice of services with a name and the data each one owns.
2. Print \`service | owns\` as the header.
3. Print one line per service, then print the layer warning line.

\`\`\`
Expected output:
service | owns
Orders | orders, order_lines
Billing | invoices, payments
Catalog | products
Auth | users, credentials
Reports | nothing, reads through APIs
bad split by layer: UI, logic, database services
\`\`\``,
    hints: [
      "Group by the job users ask for: orders, billing, catalog, and auth. Reports owns nothing.",
      "Use a struct slice and `for _, s := range services` with `fmt.Printf(\"%s | %s\\n\", s.Name, s.Owns)`.",
      "Print exactly `bad split by layer: UI, logic, database services` after the loop.",
    ],
    keyTakeaway:
      "Split where users ask for a job and where data is owned. A layer split scatters one feature across many services and forces them to ship together.",
    starterCode: `package main

import "fmt"

type Service struct {
	Name string
	Owns string
}

func main() {
	services := []Service{
		{"Orders", "orders, order_lines"},
	}

	// TODO: add Billing, Catalog, Auth, and Reports rows
	// TODO: print the header and one line per service

	fmt.Println(services[0].Name)
}
`,
    solutionCode: `package main

import "fmt"

type Service struct {
	Name string
	Owns string
}

func printService(s Service) {
	fmt.Printf("%s | %s\\n", s.Name, s.Owns)
}

func main() {
	services := []Service{
		{
			Name: "Orders",
			Owns: "orders, order_lines",
		},
		{
			Name: "Billing",
			Owns: "invoices, payments",
		},
		{
			Name: "Catalog",
			Owns: "products",
		},
		{
			Name: "Auth",
			Owns: "users, credentials",
		},
		{
			Name: "Reports",
			Owns: "nothing, reads through APIs",
		},
	}

	fmt.Println("service | owns")

	for _, s := range services {
		printService(s)
	}

	fmt.Println("bad split by layer: UI, logic, database services")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the Billing service and its owned data",
        type: "stdout_contains",
        expected: "Billing | invoices, payments",
      },
      {
        id: "t2",
        description: "Prints the layer warning line",
        type: "stdout_contains",
        expected: "bad split by layer: UI, logic, database services",
      },
    ],
  },
  {
    id: "40-03",
    moduleId: "40-introduction-to-microservices",
    title: "Service Communication: REST, gRPC, and Async Messages",
    slug: "service-communication-rest-grpc-and-async-messages",
    explanationMarkdown: `# Service Communication: REST, gRPC, and Async Messages

Your orders service needs a fact from billing. Should it call now and wait, or send a note and move on? Pick wrong and checkout hangs, or a payment fact arrives late. Communication means how one program sends work to another. You have three common choices: REST, gRPC, and async messages over a queue. REST is web calls using HTTP methods and paths. gRPC lets services call named functions in other services. A queue is a waiting line of messages.

| Choice | Who calls whom | Answer |
| :--- | :--- | :--- |
| REST | Browser to a service | Now |
| gRPC | Service to service | Now |
| Async messages | Service sends, service gets later | Later |

\`\`\`go
type Row struct {
	Name      string
	Caller    string
	AnswerNow bool
	Order     string
}
\`\`\`

## REST fits the browser and simple public paths

REST uses HTTP. A path names a thing, such as \`/orders\`. A method says the action, such as \`GET\` or \`POST\`. Browsers speak HTTP well. The caller sends a request and waits for a reply. That wait is fine when a user needs the answer to see the next step. It is a poor fit when the next step takes a long time. You also need a timeout, because the network can fail while you wait.

## gRPC fits fast calls between your own services

gRPC lets one service call a named function in another service over a network. The two sides agree on a contract file first. A contract is the agreed shape of the request and reply. That contract catches many mismatches before you ship. gRPC is fast and strict, but less suited to a public browser path. Most teams keep browsers on REST at the edge, the front door for outside traffic, and use gRPC behind it.

> **Rule of thumb:** If the caller must have the answer to show the next screen, call now with REST or gRPC. If the work can happen after the reply, send an async message and answer now.

## Async messages trade waiting for order problems

With async messages, the sender puts a message on a queue and returns. A receiver picks it up later. The sender does not wait. This protects the user from a slow receiver. It also means the fact may arrive late, twice, or out of order. Order here means the sequence in which messages land. You must handle a late or repeated invoice note without breaking orders. Async is not free speed. You trade a wait you can see for delay you must design around.

Ask three questions. Who calls whom? Does the caller need the answer now or later? Must messages keep strict order? The answers pick the tool.`,
    exercise: `Your orders service must talk to billing and to the browser. Your lead wants the three choices printed as a small decision table.

1. Make rows for REST, gRPC, and Async messages with caller, answer timing, and order info.
2. Turn the answer-now flag into the words \`now\` or \`later\` in code.
3. Print one line per row.

\`\`\`
Expected output:
REST caller=browser answer=now order=single-request
gRPC caller=service-to-service answer=now order=single-call
Async messages caller=service-to-service answer=later order=queue
\`\`\``,
    hints: [
      "Store an AnswerNow bool per row. REST and gRPC wait for a reply. Async messages do not.",
      "In the loop, pick `\"now\"` or `\"later\"` from the bool, then `fmt.Printf(\"%s caller=%s answer=%s order=%s\\n\", ...)`.",
      "Use caller values `browser`, `service-to-service`, and `service-to-service` with orders `single-request`, `single-call`, and `queue`.",
    ],
    keyTakeaway:
      "Need the answer now? Call with REST or gRPC. Can the work wait? Send an async message and design for late, repeated, or out-of-order delivery.",
    starterCode: `package main

import "fmt"

type Row struct {
	Name      string
	Caller    string
	AnswerNow bool
	Order     string
}

func main() {
	rows := []Row{
		{"REST", "browser", true, "single-request"},
	}

	// TODO: add gRPC and Async messages rows
	// TODO: print caller, answer, and order per row

	fmt.Println(rows[0].Name)
}
`,
    solutionCode: `package main

import "fmt"

type Row struct {
	Name      string
	Caller    string
	AnswerNow bool
	Order     string
}

func answerWord(now bool) string {
	if now {
		return "now"
	}
	return "later"
}

func main() {
	rows := []Row{
		{
			Name:      "REST",
			Caller:    "browser",
			AnswerNow: true,
			Order:     "single-request",
		},
		{
			Name:      "gRPC",
			Caller:    "service-to-service",
			AnswerNow: true,
			Order:     "single-call",
		},
		{
			Name:      "Async messages",
			Caller:    "service-to-service",
			AnswerNow: false,
			Order:     "queue",
		},
	}

	for _, r := range rows {
		answer := answerWord(r.AnswerNow)
		fmt.Printf("%s caller=%s answer=%s order=%s\\n", r.Name, r.Caller, answer, r.Order)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the REST row as a browser call answered now",
        type: "stdout_contains",
        expected: "REST caller=browser answer=now order=single-request",
      },
      {
        id: "t2",
        description: "Prints the async row as answered later via a queue",
        type: "stdout_contains",
        expected: "Async messages caller=service-to-service answer=later order=queue",
      },
    ],
  },
  {
    id: "40-04",
    moduleId: "40-introduction-to-microservices",
    title: "Synchronous Calls and What Breaks on the Network",
    slug: "synchronous-calls-and-what-breaks-on-the-network",
    explanationMarkdown: `# Synchronous Calls and What Breaks on the Network

A user clicks Pay. Orders calls billing. Billing calls notify. The page spins for eight seconds, then fails, even though orders is fine. One slow link held the whole chain. A synchronous call means the caller waits for the reply before it can move on. Sync is the waiting style behind REST and gRPC calls. Async means the caller does not wait. Here you stay with sync calls to see the cost in plain numbers.

| Step in the chain | Fixed time in this lesson |
| :--- | :--- |
| Orders checks the cart | 20 ms |
| Billing charges the card | 800 ms |
| Notify sends the email | 30 ms |
| Total the user feels | 850 ms |

\`\`\`go
steps := []Step{
	{"orders", 20},
	{"billing", 800},
	{"notify", 30},
}
\`\`\`

## Total time is the sum of every wait

In one program, orders, billing, and notify run as function calls in the same process. Those calls take almost no time. Over a network, each call pays for sending, waiting, and replying. The user feels all of it added together. Twenty plus eight hundred plus thirty is eight hundred fifty. Billing is the slow link because it holds most of the total. If billing gets slower, the whole page gets slower, even if orders and notify never change. You cannot fix a slow chain by speeding up the fast links.

## What breaks when billing is down

If billing is down, orders waits, then fails or times out. Notify is never reached, so no email goes out. The user may be unsure whether the card was charged. A timeout is a limit on how long you wait before you give up. Without one, the caller can wait a very long time. With one that is too short, good calls fail too. Sync chains pass failure along. One down service can make healthy services look broken, because each caller above it reports an error.

> **Gotcha:** A sync chain has no spare room. The slowest service sets the speed for the whole request, and the weakest service sets whether it succeeds at all.

## Where async helps, and what it costs

You can split the chain. Orders can charge with billing, reply to the user, and send a message to notify, which sends email later. The user no longer waits for email. That helps only the notify step. Billing still blocks the reply, because the user needs to know if payment worked. Async also adds delay you must handle: email may arrive minutes later, or not at all if notify is down. Use sync when the caller needs the answer. Use async when the work can trail behind the reply.`,
    exercise: `Checkout runs orders, then billing, then notify, one after another. Billing is slow today, and your lead wants the felt total printed, plus what happens when billing is down.

1. Store the three fixed times in ms and add them up in code.
2. Print the three times, the total, and the slow link.
3. Print the billing-down result line. Do not touch notify in that case.

\`\`\`
Expected output:
orders=20ms billing=800ms notify=30ms
total=850ms slow-link=billing
billing=down chain=fail at billing (notify not reached)
\`\`\``,
    hints: [
      "Put the chain in a slice of name and ms values. Add the ms values in a loop to get the total.",
      "Find the slow link by checking which step has the largest ms. Billing at 800 is the largest.",
      "Print `billing=down chain=fail at billing (notify not reached)` as the failure line.",
    ],
    keyTakeaway:
      "In a sync chain the user feels the sum of all waits. The slowest link sets the speed, and one down service can fail the whole request.",
    starterCode: `package main

import "fmt"

type Step struct {
	Name string
	Ms   int
}

func main() {
	steps := []Step{
		{"orders", 20},
		{"billing", 800},
		{"notify", 30},
	}

	// TODO: print each step time and the total
	// TODO: print the slow link and the billing-down line

	fmt.Println(steps[0].Name)
}
`,
    solutionCode: `package main

import "fmt"

type Step struct {
	Name string
	Ms   int
}

func main() {
	steps := []Step{
		{"orders", 20},
		{"billing", 800},
		{"notify", 30},
	}

	total := 0
	slow := ""
	slowMs := 0
	for _, s := range steps {
		total += s.Ms
		if s.Ms > slowMs {
			slowMs = s.Ms
			slow = s.Name
		}
	}

	fmt.Printf("orders=%dms billing=%dms notify=%dms\\n", steps[0].Ms, steps[1].Ms, steps[2].Ms)
	fmt.Printf("total=%dms slow-link=%s\\n", total, slow)
	fmt.Println("billing=down chain=fail at billing (notify not reached)")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the summed total and the slow link",
        type: "stdout_contains",
        expected: "total=850ms slow-link=billing",
      },
      {
        id: "t2",
        description: "Prints the billing-down failure line",
        type: "stdout_contains",
        expected: "billing=down chain=fail at billing (notify not reached)",
      },
    ],
  },
  {
    id: "40-05",
    moduleId: "40-introduction-to-microservices",
    title: "Service Discovery in Plain Terms",
    slug: "service-discovery-in-plain-terms",
    explanationMarkdown: `# Service Discovery in Plain Terms

You run two copies of billing so one slow copy does not sink checkout. Orders needs to call billing, but which copy? The copies start and stop. Their network addresses change. You cannot write one fixed address into orders and hope. Service discovery is the small phone book that answers the question: where is billing right now? A service is a program that does one job. An instance is one running copy of that service.

| Word | Plain meaning |
| :--- | :--- |
| Registry | The phone book of live instances |
| Register | Put an instance in the book |
| Lookup | Ask the book for instances of a service |
| Deregister | Remove an instance from the book |

\`\`\`go
type Entry struct {
	Service  string
	Instance string
}
\`\`\`

## Register, lookup, and deregister are the whole job

An instance registers itself when it starts. It says: I am billing, and you can reach me here. Orders does a lookup when it needs billing. The registry returns the live billing instances. Orders can pick the first one, or spread calls across them. When an instance stops, it deregisters, or the registry removes it after it goes quiet. That is all discovery does. It keeps a list fresh. It does not route traffic or do payment work.

## Why a fixed address breaks

A fixed address looks simple on day one. You write the billing address into orders. Next week billing moves to a new machine. Orders still calls the old address. Calls fail until someone edits orders and ships it again. With a registry, billing registers its new address and orders sees it on the next lookup. You trade one hard-coded string for a list that stays current. The trade is worth it when instances start, stop, or move often. It is extra work when you run exactly one copy on one known machine forever. Most real systems move instances often enough to need the book.

> **Why it matters:** Discovery answers where a service lives right now. Without it, every caller hard-codes addresses, and each move breaks every caller that guessed wrong.

## What the tiny registry in the exercise proves

The exercise uses billing-1 and billing-2. You register both, look them up in order, then deregister billing-1. The next lookup returns only billing-2. Order matters. A registry that scrambles its list makes tests hard and can send all calls to one copy by chance. Keep registration order, remove by name, and print before and after. Real registries add health checks, small probes that ask if an instance still answers. The core stays the same: register, lookup, deregister.`,
    exercise: `Billing now runs as two copies. Orders must find them through a tiny registry you keep in memory. No network is used in this exercise.

1. Register billing-1 and billing-2 under the name billing, in that order.
2. Look up billing and print the instances in order.
3. Deregister billing-1, print the removal line, then look up billing again.

\`\`\`
Expected output:
registered billing-1
registered billing-2
lookup billing: billing-1,billing-2
removed billing-1
lookup billing: billing-2
\`\`\``,
    hints: [
      "Keep a slice of entries with Service and Instance fields. Lookup means collecting instances for one service name.",
      "To deregister, build a new slice that skips the named instance. Join names with commas using `strings.Join`.",
      "After removal, run the same lookup again so the second lookup line shows only `billing-2`.",
    ],
    keyTakeaway:
      "Discovery is a live phone book: instances register, callers look up, and dead instances are removed. It answers where a service is now, not what it does.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type Entry struct {
	Service  string
	Instance string
}

func lookup(entries []Entry, service string) []string {
	names := []string{}
	for _, e := range entries {
		if e.Service == service {
			names = append(names, e.Instance)
		}
	}
	return names
}

func main() {
	entries := []Entry{}

	// TODO: register billing-1 and billing-2
	// TODO: print lookups, remove billing-1, print lookup again

	fmt.Println(strings.Join(lookup(entries, "billing"), ","))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type Entry struct {
	Service  string
	Instance string
}

func lookup(entries []Entry, service string) []string {
	names := []string{}
	for _, e := range entries {
		if e.Service == service {
			names = append(names, e.Instance)
		}
	}
	return names
}

func main() {
	entries := []Entry{}

	entries = append(entries, Entry{"billing", "billing-1"})
	fmt.Println("registered billing-1")
	entries = append(entries, Entry{"billing", "billing-2"})
	fmt.Println("registered billing-2")

	fmt.Printf("lookup billing: %s\\n", strings.Join(lookup(entries, "billing"), ","))

	kept := []Entry{}
	for _, e := range entries {
		if e.Instance != "billing-1" {
			kept = append(kept, e)
		}
	}
	entries = kept
	fmt.Println("removed billing-1")

	fmt.Printf("lookup billing: %s\\n", strings.Join(lookup(entries, "billing"), ","))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints both billing instances in registration order",
        type: "stdout_contains",
        expected: "lookup billing: billing-1,billing-2",
      },
      {
        id: "t2",
        description: "Prints only billing-2 after deregistration",
        type: "stdout_contains",
        expected: "lookup billing: billing-2",
      },
    ],
  },
  {
    id: "40-06",
    moduleId: "40-introduction-to-microservices",
    title: "The API Gateway Job",
    slug: "the-api-gateway-job",
    explanationMarkdown: `# The API Gateway Job

Your browser app needs orders, products, and invoices. If the browser calls each service directly, it must know three addresses, three sign-in rules, and which service moved last night. Every change ripples into the app. An API gateway is one front door that sits in front of your services. An API is the set of paths other programs call. The gateway takes one outside request, checks it, and sends it to the right service inside.

| Public path | Internal service |
| :--- | :--- |
| GET /api/orders | orders-service |
| GET /api/products | catalog-service |
| GET /api/invoices | billing-service |

\`\`\`go
type Route struct {
	Method string
	Path   string
	Target string
	Auth   bool
}
\`\`\`

## Routing is a table, not magic

A route table maps a public method and path to an internal target. The gateway reads the request, finds the matching row, and forwards the request. If no row matches, the gateway answers with a not-found error. Nothing inside your network needs a public address. Services can move behind the gateway as long as the table stays right. That table is the whole routing job. In the exercise the table lives in a slice of structs, and each fixed request is checked against it in order. Simple fixed rules beat clever guessing here.

## Auth happens before routing

Authentication means proving who you are. Authorization means checking what you may do. The gateway can check sign-in before it spends work on routing. If a private path has no valid sign-in, the gateway stops there and answers that sign-in is needed. It does not call the service. That saves the service from junk traffic and keeps one clear place for the first check. Services still should check sign-in themselves for sensitive work, because other callers may reach them by other paths. The gateway check is the front lock, not the only lock.

> **Gotcha:** Quoting the wrong rule here hurts. Forwarding first and checking auth later lets unauthenticated traffic reach private services. Check auth first for routes that need it, then route.

## What else the front door often does

Gateways often limit how many requests one caller can send in a short time. That limit is called rate limiting. Gateways also add a request ID so one user action can be traced across services. They can also hide internal paths the public should never see. None of that changes the core job taught here: receive, check, match a route, forward. When a request fails at the gateway, you can tell fast whether the problem is sign-in, a missing route, or a service behind the table. That split saves debugging time on busy days.`,
    exercise: `Your browser app hits one front door. The gateway must check sign-in for private paths, then forward to the right internal service. Three fixed requests arrive.

1. Build the route table for orders, products, and invoices.
2. For each request, check auth before routing when the route needs it.
3. Print the matched route, the blocked line, or the no-route line.

\`\`\`
Expected output:
GET /api/orders auth=ok -> orders-service
GET /api/products auth=needed -> blocked
GET /api/unknown auth=ok -> no-route
\`\`\``,
    hints: [
      "Put Method, Path, Target, and Auth in one Route struct. Find the route by method and path first.",
      "If the route needs auth and the request is not authed, print the blocked line and do not forward. Check auth before printing a target.",
      "If no route matches, print `GET /api/unknown auth=ok -> no-route` after the auth check passes.",
    ],
    keyTakeaway:
      "An API gateway is a front door with a route table. Check sign-in first for private paths, then forward to the internal service that owns the path.",
    starterCode: `package main

import "fmt"

type Route struct {
	Method string
	Path   string
	Target string
	Auth   bool
}

type Request struct {
	Method string
	Path   string
	Authed bool
}

func main() {
	routes := []Route{
		{"GET", "/api/orders", "orders-service", true},
	}

	requests := []Request{
		{"GET", "/api/orders", true},
	}

	// TODO: add the other routes and requests
	// TODO: check auth before routing, then print one line per request

	fmt.Println(routes[0].Target)
	fmt.Println(requests[0].Path)
}
`,
    solutionCode: `package main

import "fmt"

type Route struct {
	Method string
	Path   string
	Target string
	Auth   bool
}

type Request struct {
	Method string
	Path   string
	Authed bool
}

func main() {
	routes := []Route{
		{"GET", "/api/orders", "orders-service", true},
		{"GET", "/api/products", "catalog-service", true},
		{"GET", "/api/invoices", "billing-service", true},
	}

	requests := []Request{
		{"GET", "/api/orders", true},
		{"GET", "/api/products", false},
		{"GET", "/api/unknown", true},
	}

	for _, req := range requests {
		var matched *Route
		for i := range routes {
			if routes[i].Method == req.Method && routes[i].Path == req.Path {
				matched = &routes[i]
				break
			}
		}

		authWord := "ok"
		if matched != nil && matched.Auth && !req.Authed {
			fmt.Printf("%s %s auth=needed -> blocked\\n", req.Method, req.Path)
			continue
		}
		if !req.Authed {
			authWord = "needed"
		}
		if matched == nil {
			fmt.Printf("%s %s auth=%s -> no-route\\n", req.Method, req.Path, authWord)
			continue
		}
		fmt.Printf("%s %s auth=%s -> %s\\n", req.Method, req.Path, authWord, matched.Target)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Routes an authed orders request to orders-service",
        type: "stdout_contains",
        expected: "GET /api/orders auth=ok -> orders-service",
      },
      {
        id: "t2",
        description: "Blocks an unauthed products request before routing",
        type: "stdout_contains",
        expected: "GET /api/products auth=needed -> blocked",
      },
    ],
  },
  {
    id: "40-07",
    moduleId: "40-introduction-to-microservices",
    title: "Data per Service: No Shared Database",
    slug: "data-per-service-no-shared-database",
    explanationMarkdown: `# Data per Service: No Shared Database

Orders and billing both live in one database today. A report joins orders to invoices in one query and it is fast. Then billing renames a column. The report breaks, orders breaks, and checkout breaks, all from one billing change. The shared database tied every service to the same tables. A shared database is one database that many services read and write directly. Data ownership means each service stores its own facts and lets others ask through a public path.

| Service | Owns | Others may |
| :--- | :--- | :--- |
| Orders | orders_db | Ask orders by API |
| Billing | invoices_db | Ask billing by API |
| Catalog | products_db | Ask catalog by API |

\`\`\`go
ordersDB := map[string]string{
	"ord-1": "inv-9",
}
billingDB := map[string]string{
	"inv-9": "paid",
}
\`\`\`

## Ownership means other services must ask

If orders reads the invoices table, orders depends on billing table names and types. Billing cannot change its tables freely. That hidden link is coupling. Coupling means one part depends on the inside details of another part. With ownership, billing hides its tables. Orders keeps only the invoice ID it needs. When orders needs the status, such as paid or unpaid, it calls the billing API. An API is the path billing offers to other programs. Billing can then change tables behind the API without breaking orders.

## The two-step call replaces the join

A join pulls matching rows from two tables in one query. The two-step version does the same job in two hops. Step one: orders looks up its own row and finds invoice inv-9. Step two: orders calls billing with inv-9 and billing answers paid. The result is the same fact, but the cost is a network call, a wait, and one more failure point. You gain freedom to change billing tables. You lose the cheap local join. That trade is the heart of data per service. Take it only where the freedom is worth a slower, more fragile path.

> **Why it matters:** A shared database looks fast on day one. It then lets any service break any other service with a table change. Ownership trades one cheap join for the freedom to change each store on its own.

## Copies and messages soften the cost

Some reads happen so often that calling every time is too slow. Teams then copy a small fact into the reader, or billing sends a message when an invoice is paid. Orders reads that copy locally. The copy can go stale, which means old. A stale copy shows paid when billing later marks it unpaid. Decide if stale is acceptable. For a status shown to users, stale can cause real harm. For a report built hours later, stale may be fine. Ownership lets you choose per fact instead of sharing everything.`,
    exercise: `Orders holds only the invoice ID for order ord-1. Billing holds the invoice status. Orders must ask billing by API call instead of joining tables.

1. Print the ownership table for orders, billing, and catalog.
2. Step one: look up ord-1 in the orders store and print the invoice ID found.
3. Step two: look up that invoice in the billing store and print the final result line.

\`\`\`
Expected output:
owner orders: orders_db
owner billing: invoices_db
owner catalog: products_db
step1 orders found invoice=inv-9
step2 billing says invoice=inv-9 status=paid
result order=ord-1 invoiceStatus=paid
\`\`\``,
    hints: [
      "Print ownership from a slice of service and store names, in the order orders, billing, catalog.",
      "Step one is a map lookup: `invoiceID := ordersDB[\"ord-1\"]`. Step two is a second map lookup in billingDB.",
      "Print the final line with `fmt.Printf(\"result order=ord-1 invoiceStatus=%s\\n\", status)`.",
    ],
    keyTakeaway:
      "Each service owns its data store. Other services ask through an API or a message instead of reading shared tables, so one table change cannot break every service.",
    starterCode: `package main

import "fmt"

func main() {
	ordersDB := map[string]string{
		"ord-1": "inv-9",
	}
	billingDB := map[string]string{
		"inv-9": "paid",
	}

	// TODO: print the ownership lines
	// TODO: step1 from ordersDB, step2 from billingDB, then print result

	fmt.Println(ordersDB["ord-1"])
	fmt.Println(billingDB["inv-9"])
}
`,
    solutionCode: `package main

import "fmt"

type Owner struct {
	Service string
	Store   string
}

func main() {
	owners := []Owner{
		{"orders", "orders_db"},
		{"billing", "invoices_db"},
		{"catalog", "products_db"},
	}
	for _, o := range owners {
		fmt.Printf("owner %s: %s\\n", o.Service, o.Store)
	}

	ordersDB := map[string]string{
		"ord-1": "inv-9",
	}
	billingDB := map[string]string{
		"inv-9": "paid",
	}

	invoiceID := ordersDB["ord-1"]
	fmt.Printf("step1 orders found invoice=%s\\n", invoiceID)

	status := billingDB[invoiceID]
	fmt.Printf("step2 billing says invoice=%s status=%s\\n", invoiceID, status)
	fmt.Printf("result order=ord-1 invoiceStatus=%s\\n", status)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints billing ownership of invoices_db",
        type: "stdout_contains",
        expected: "owner billing: invoices_db",
      },
      {
        id: "t2",
        description: "Prints the final paid status result",
        type: "stdout_contains",
        expected: "result order=ord-1 invoiceStatus=paid",
      },
    ],
  },
  {
    id: "40-08",
    moduleId: "40-introduction-to-microservices",
    title: "Timeouts, Retries, and the Retry Storm",
    slug: "timeouts-retries-and-the-retry-storm",
    explanationMarkdown: `# Timeouts, Retries, and the Retry Storm

Billing slows down for one minute. Orders retries. Billing retries the next service. Notify retries too. Soon a sick service drowns under good traffic that is only retries of retries. Users see nothing but errors, and load keeps growing. A retry means trying a failed call again. A timeout is how long you wait before you give up on one try. A retry storm is the flood that follows when every layer retries at once.

| Setting | Number in this lesson |
| :--- | :--- |
| Retries per call | 3 |
| Services in the chain | 4 |
| Attempts for one call | 4 |
| Caller deadline | 1000 ms |

\`\`\`go
attemptsPerCall := 1 + retries
worst := 1
for range services {
	worst *= attemptsPerCall
}
\`\`\`

## Retries multiply down a chain

One call with three retries can make four attempts: the first try plus three more. Now put four services in a chain, and let each service retry the next one. If the last service fails, the service before it tries four times. Each try makes the layer below try again. The count multiplies: four times four times four times four is 256. That is the worst-case attempt count for one user request. Worst case means the highest count under the stated rules. Retries feel safe at one layer and dangerous across four.

## A timeout budget must fit the caller deadline

A deadline is the latest time by which the whole request must finish. A budget is the share of that deadline given to each call. If the caller allows 1000 ms total and the chain makes four calls, each call cannot take 500 ms. Four such calls need 2000 ms, past the deadline. Give each call 200 ms. Four calls use 800 ms, which fits with 200 ms spare for small delays in your own code. Without a budget, each layer picks its own timeout and the total drifts past what the user can wait for.

> **Gotcha:** Retry counts look small in isolation. Three retries sounds harmless. Across four layers it becomes 256 attempts for one request, all aimed at a service that is already struggling.

## How to keep retries helpful

Retry only when a retry can plausibly succeed, and only for safe operations that will not charge twice. Add a small wait between tries, and vary that wait so many callers do not retry at the same instant. That varied wait is jitter. Jitter spreads retries out in time. Most important, set one deadline at the top and divide it down the chain. When the budget is spent, stop retrying and fail fast. Fast failure tells the user the truth sooner and frees your service for other callers.`,
    exercise: `Your checkout chain has four services. Each call retries three times, and billing is slow. Your lead wants the worst-case count and a timeout budget that fits the caller deadline.

1. Work out attempts per call as one plus retries.
2. Multiply that count across the four services to get the worst attempt total.
3. Check that four calls at 200 ms each fit inside a 1000 ms deadline.

\`\`\`
Expected output:
retries=3 services=4 attemptsPerCall=4
worstAttempts=256
deadline=1000ms perCall=200ms calls=4 budget=800ms fits=true
\`\`\``,
    hints: [
      "Attempts per call is `1 + retries`. With 3 retries that is 4 attempts for one call.",
      "Multiply across services in a loop: start `worst := 1`, then `worst *= attemptsPerCall` four times.",
      "Budget is `200 * 4 = 800`. Print `fits=true` because 800 is less than the 1000 ms deadline.",
    ],
    keyTakeaway:
      "Retries multiply across a chain, so three retries on four services can mean 256 attempts. Give each call a timeout budget that fits inside the one deadline at the top.",
    starterCode: `package main

import "fmt"

func main() {
	retries := 3
	services := 4
	deadline := 1000
	perCall := 200
	calls := 4

	// TODO: compute attemptsPerCall and worstAttempts
	// TODO: compute budget and fits, then print the three lines

	fmt.Println(retries+services+deadline+perCall+calls)
}
`,
    solutionCode: `package main

import "fmt"

func worstCount(perCall int, services int) int {
	worst := 1
	for i := 0; i < services; i++ {
		worst *= perCall
	}
	return worst
}

func fitsInDeadline(budget int, deadline int) bool {
	return budget < deadline
}

func main() {
	retries := 3
	services := 4

	deadline := 1000
	perCallMs := 200
	calls := 4

	attemptsPerCall := 1 + retries

	worstAttempts := worstCount(attemptsPerCall, services)

	budget := perCallMs * calls
	fits := fitsInDeadline(budget, deadline)

	fmt.Printf("retries=%d services=%d attemptsPerCall=%d\\n", retries, services, attemptsPerCall)
	fmt.Printf("worstAttempts=%d\\n", worstAttempts)
	fmt.Printf("deadline=%dms perCall=%dms calls=%d budget=%dms fits=%v\\n", deadline, perCallMs, calls, budget, fits)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the worst-case attempt explosion count",
        type: "stdout_contains",
        expected: "worstAttempts=256",
      },
      {
        id: "t2",
        description: "Prints a timeout budget that fits the deadline",
        type: "stdout_contains",
        expected: "deadline=1000ms perCall=200ms calls=4 budget=800ms fits=true",
      },
    ],
  },
  {
    id: "40-09",
    moduleId: "40-introduction-to-microservices",
    title: "Idempotency Keys for Safe Retries",
    slug: "idempotency-keys-for-safe-retries",
    explanationMarkdown: `# Idempotency Keys for Safe Retries

A user taps Buy. The network eats the reply. The app retries, unsure if the order was made. Without protection, the shop creates two orders and charges two cards. The user wanted one pair of shoes. Retries are needed because networks drop replies. But a retry of a create request must not create twice. Idempotent means doing the same request again gives the same result as doing it once. An idempotency key is a unique string the caller sends so the server can spot a repeat.

| Request | Key | Result |
| :--- | :--- | :--- |
| First POST /orders | abc-1 | Creates ord-1, status 201 |
| Same POST again | abc-1 | Returns ord-1, status 200 |
| New POST /orders | xyz-2 | Creates ord-2, status 201 |

\`\`\`go
type Store struct {
	byKey map[string]string
	next  int
}
\`\`\`

## The key turns a retry into a lookup

The caller makes a fresh key for each new intent to buy. The first request with key abc-1 creates an order and saves the pair: abc-1 maps to ord-1. If the reply is lost and the same request arrives again, the server finds abc-1 and returns the saved order. The user gets one order even though the create ran twice. Status 201 means created. Status 200 means here is the existing result. Those codes tell the caller whether new work happened.

## What the key must cover

The key must be unique per intent. If the user truly wants two identical orders, she sends two different keys. If the app crashes and retries the same intent, it must reuse the same key. Save the key before sending, or build it from facts that stay the same across retries. A key that changes on every retry protects nothing. Real teams also give keys an expiry, a time after which an old key is forgotten, so the store does not grow forever. Here keys stay in memory so the rule stays visible.

> **Why it matters:** POST creates things, and creating twice is the classic retry bug. An idempotency key lets you retry a create safely, because the repeat returns the first result instead of making a second thing.

## When a key is not enough

A key cannot fix a request that was never meant to be retried. If billing charged a card and then timed out, billing still needs its own protection on the charge call. Each create step in a chain needs its own key at the service that creates the thing. Keys also do not merge two different requests that share a key by mistake. Pick keys that are long and hard to guess. In the exercise the counter is fixed, so ord-1 and the replay are easy to check.`,
    exercise: `Your orders service receives POST /orders twice with the same key, abc-1, because the first reply was lost. The user must end up with one order, not two.

1. On the first request, create ord-1 and save key abc-1 mapped to it.
2. On the repeat request, find the key and return ord-1 without creating a new order.
3. Print both responses and the total order count.

\`\`\`
Expected output:
POST /orders key=abc-1 -> 201 order=ord-1
POST /orders key=abc-1 -> 200 order=ord-1 (replay, no new order)
orders=1
\`\`\``,
    hints: [
      "Keep a map from key to order ID, plus a counter for the next order number. Check the map before creating.",
      "If the key exists, return status 200 and the saved ID. If not, bump the counter, save the pair, and return 201.",
      "Print `orders=1` from the map size after both requests, so the replay proves no second order was made.",
    ],
    keyTakeaway:
      "Give each create intent a unique key and save key-to-result. A retry with the same key returns the first result, so one intent creates one thing.",
    starterCode: `package main

import "fmt"

type Store struct {
	byKey map[string]string
	next  int
}

func (s *Store) create(key string) (int, string) {
	// TODO: if key exists, return 200 and the saved order ID
	// TODO: else bump next, save the pair, return 201 and the new ID
	_ = key
	return 0, ""
}

func main() {
	store := Store{byKey: map[string]string{}, next: 0}

	// TODO: call create twice with abc-1 and print both lines plus the count

	fmt.Println(store.next)
}
`,
    solutionCode: `package main

import "fmt"

type Store struct {
	byKey map[string]string
	next  int
}

func (s *Store) create(key string) (int, string) {
	if id, ok := s.byKey[key]; ok {
		return 200, id
	}

	s.next++
	id := fmt.Sprintf("ord-%d", s.next)
	s.byKey[key] = id

	return 201, id
}

func printResult(key string, status int, id string, replay bool) {
	if replay {
		fmt.Printf("POST /orders key=%s -> %d order=%s (replay, no new order)\\n", key, status, id)
		return
	}
	fmt.Printf("POST /orders key=%s -> %d order=%s\\n", key, status, id)
}

func main() {
	store := Store{
		byKey: map[string]string{},
		next:  0,
	}

	key := "abc-1"

	status, id := store.create(key)
	printResult(key, status, id, false)

	status, id = store.create(key)
	printResult(key, status, id, true)

	fmt.Printf("orders=%d\\n", len(store.byKey))
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the first create with status 201",
        type: "stdout_contains",
        expected: "POST /orders key=abc-1 -> 201 order=ord-1",
      },
      {
        id: "t2",
        description: "Prints a total of one order after the replay",
        type: "stdout_contains",
        expected: "orders=1",
      },
    ],
  },
  {
    id: "40-10",
    moduleId: "40-introduction-to-microservices",
    title: "When a Monolith Is the Right Answer",
    slug: "when-a-monolith-is-the-right-answer",
    explanationMarkdown: `# When a Monolith Is the Right Answer

Two people build a shop. A friend says microservices are the modern answer, so they split orders, billing, and catalog before they have ten users. Now every tiny feature needs three deploys and a network call that can fail. The split cost more than the shop earned. A monolith is one program that holds all features. Microservices split features into small programs. Neither is modern or old. Each fits a different team size and pain.

| Scenario | Team | Deploys per day | Verdict |
| :--- | :--- | :--- | :--- |
| Startup | 2 people | 1 | Monolith |
| Growth | 8 people | 2 | Modular monolith |
| Large team | 40 people | 3 | Consider split |

\`\`\`go
func recommend(team int, deploys int) string {
	if team >= 20 && deploys >= 3 {
		return "consider split"
	}
	if team <= 5 {
		return "monolith"
	}
	return "modular monolith"
}
\`\`\`

## Team size is the strongest signal

With two people, every change is a conversation across one desk. One program lets them debug with one stack trace. A stack trace lists the functions running when an error happened. Splitting adds network calls and separate deploys. With forty people, the math flips. Teams block each other in one codebase. Separate services let each team ship on its own time. Traffic matters too. If catalog gets a hundred times the reads of billing, catalog may need its own scaling. Scaling means adding copies for more load.

## Deployment pain is the second signal

Count how often the whole program must ship for one small fix. If billing changes force catalog and orders to redeploy ten times a day, pain is high. That is a reason to split billing out. If the shop ships once a day calmly, pain is low. Keep one deploy. One hot path that needs most of the computer can split out and scale alone. A hot path is the part users hit most often. Cold paths gain little from a split. Split hot, painful parts first.

> **Rule of thumb:** Start with a modular monolith. Keep clear packages and owned data in one program. Split only when team size, traffic, or deploy pain forces your hand.

## The modular monolith is your middle path

A modular monolith keeps orders, billing, and catalog as separate packages in one program. Each package owns its tables and talks to others through small interfaces. An interface is a set of functions other code may call. Because lines are already drawn, you can lift billing out later without redrawing the map. You get fast calls and one deploy today, and a clean split point tomorrow. Most shops should live here a long time. Split when pain is measured, not when a blog post says to.`,
    exercise: `Your lead must decide where three shops sit. One has 2 people, one has 8, and one has 40 people shipping 3 times a day. Your job is to print the verdict for each.

1. Write a recommend rule: large team with frequent deploys means consider split, tiny team means monolith, else modular monolith.
2. Run it for the startup, growth, and large scenarios.
3. Print one line per scenario plus the modular monolith note.

\`\`\`
Expected output:
startup team=2 deploysPerDay=1 verdict=monolith
growth team=8 deploysPerDay=2 verdict=modular monolith
large team=40 deploysPerDay=3 verdict=consider split
note=modular monolith: clear packages, one deploy, split later
\`\`\``,
    hints: [
      "Write `recommend(team, deploys)` with if checks in order: large team first, then tiny team, then the middle verdict.",
      "Large means `team >= 20 && deploys >= 3`. Tiny means `team <= 5`. Everything between is the modular monolith.",
      "Print each scenario with `fmt.Printf(\"startup team=%d deploysPerDay=%d verdict=%s\\n\", ...)`, then the note line exactly as shown.",
    ],
    keyTakeaway:
      "Start with a monolith, ideally a modular one. Split only when team size, traffic, or deployment pain gives you a measured reason to pay for a network between services.",
    starterCode: `package main

import "fmt"

func recommend(team int, deploys int) string {
	// TODO: large team with frequent deploys -> consider split
	// TODO: team of 5 or fewer -> monolith
	// TODO: otherwise -> modular monolith
	return ""
}

func main() {
	// TODO: print startup team=2, growth team=8, large team=40 lines
	// TODO: print the modular monolith note

	fmt.Println(recommend(2, 1))
}
`,
    solutionCode: `package main

import "fmt"

type Scenario struct {
	Name    string
	Team    int
	Deploys int
}

func recommend(team int, deploys int) string {
	if team >= 20 && deploys >= 3 {
		return "consider split"
	}
	if team <= 5 {
		return "monolith"
	}
	return "modular monolith"
}

func main() {
	scenarios := []Scenario{
		{"startup", 2, 1},
		{"growth", 8, 2},
		{"large", 40, 3},
	}

	for _, s := range scenarios {
		fmt.Printf("%s team=%d deploysPerDay=%d verdict=%s\\n", s.Name, s.Team, s.Deploys, recommend(s.Team, s.Deploys))
	}
	fmt.Println("note=modular monolith: clear packages, one deploy, split later")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the startup verdict as monolith",
        type: "stdout_contains",
        expected: "startup team=2 deploysPerDay=1 verdict=monolith",
      },
      {
        id: "t2",
        description: "Prints the large team verdict as consider split",
        type: "stdout_contains",
        expected: "large team=40 deploysPerDay=3 verdict=consider split",
      },
    ],
  },
];

