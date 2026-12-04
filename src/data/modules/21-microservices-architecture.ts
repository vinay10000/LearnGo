import type { Lesson } from "@/types/curriculum";

export const MODULE_21_LESSONS: Lesson[] = [
  {
    id: "21-01",
    moduleId: "21-microservices-architecture",
    title: "Monolithic Architecture",
    slug: "monolithic-architecture",
    explanationMarkdown: `# Monolithic Architecture

Your team needs to ship a checkout flow by Friday, and someone proposes splitting orders, inventory, and billing into three separate services. Before you add network hops, deployment pipelines, and distributed debugging, consider what a single binary gives you. A modular monolith keeps every domain in one Go process while still enforcing clean package boundaries.

\`\`\`text
cmd/api/main.go
  ├── internal/orders/     (calls inventory via Go interface)
  ├── internal/inventory/  (owns stock state)
  └── internal/billing/    (owns payment state)
\`\`\`

## Why a single binary is hard to beat early on

In a monolith, a call from orders to inventory is a regular Go function call. It takes nanoseconds, never drops packets, and gives you a full stack trace when something breaks. You deploy one artifact, run one set of integration tests, and refactor across packages with your compiler catching every mismatch.

> **Why it matters:** Prematurely splitting a small codebase into microservices trades compile-time safety for network failures. You end up spending sprint time on retries and service meshes instead of product features.

## Keep modules isolated with internal packages

A monolith turns into a "big ball of mud" only when packages reach directly into each other's structs and database tables. Go's \`internal/\` directory prevents external imports, and small interfaces between packages keep coupling low:

\`\`\`go
type StockReserver interface {
	Reserve(sku string) bool
}
\`\`\`

Because \`orders\` only depends on \`StockReserver\`, \`inventory\` can change its internal logic without breaking \`orders\`. If \`inventory\` ever needs its own scaling or team later, you already have a clean seam to extract it.

## When a monolith stops fitting

One binary becomes painful when unrelated teams block each other's deploys, or when one hot endpoint needs 50x the CPU of the rest of the app. Until you hit that wall, keep everything in one process and enforce boundaries with packages and interfaces.`,
    exercise: `You are building the checkout path inside a modular monolith. Instead of making an HTTP call to an inventory service, wire an in-process function call from the order flow to the inventory check.

1. Define \`reserve(sku string) bool\` so it returns \`true\` when \`sku\` is non-empty.
2. Call \`reserve("sku-1")\` from \`main\`.
3. Print the result in \`reserved=<bool>\` format.

\`\`\`
Expected output:
reserved=true
\`\`\``,
    hints: [
      "An in-process module call in Go is just a regular function call.",
      "Check \`sku != \"\"\` inside \`reserve(sku string) bool\`.",
      "Print with \`fmt.Printf(\"reserved=%v\\\\n\", reserve(\"sku-1\"))\`.",
    ],
    keyTakeaway:
      "Start with a modular monolith using internal packages and interfaces, and extract separate services only when team or scaling bottlenecks force you to.",
    starterCode: `package main

import "fmt"

func reserve(sku string) bool { return sku != "" }

func main() {
	fmt.Printf("reserved=%v\\n", reserve("sku-1"))
}
`,
    solutionCode: `package main

import "fmt"

func reserve(sku string) bool { return sku != "" }

func main() {
	fmt.Printf("reserved=%v\\n", reserve("sku-1"))
}
`,
    tests: [{ id: "t1", description: "Prints reserved=true", type: "stdout_exact", expected: "reserved=true" }],
  },
  {
    id: "21-02",
    moduleId: "21-microservices-architecture",
    title: "Microservices Architecture",
    slug: "microservices-architecture",
    explanationMarkdown: `# Microservices Architecture

Two teams keep stepping on each other's releases. The payments team wants to deploy three times a day, while the reporting team runs heavy batch queries that spike memory and crash the shared server. Splitting the system into microservices lets each service deploy, scale, and fail on its own.

| Trait | Modular Monolith | Microservices |
| :--- | :--- | :--- |
| Deployment | Single binary | Independent binaries |
| Communication | In-process function calls | HTTP, gRPC, or message queues |
| Data ownership | Shared DB with schema boundaries | Separate DB per service |
| Failure mode | Process crash affects all | Partial failure over the network |

## Each service owns its own data

The defining rule of microservices is not small codebases. It is independent data ownership. If the orders service reads directly from the users table, you have built a distributed monolith: you get all the network latency with none of the deploy independence, because a schema change in users still breaks orders.

> **Gotcha:** Sharing a database across services creates invisible coupling. Expose data through an API or domain events, never through another service's tables.

## Modeling service boundaries in Go

Each Go microservice runs its own \`http.Handler\` or gRPC server, compiles to its own binary, and talks to peers over explicit endpoints:

\`\`\`go
userSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	_, _ = w.Write([]byte("users:ok"))
})
orderSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	_, _ = w.Write([]byte("orders:ok"))
})
\`\`\`

Notice that neither handler shares state or imports the other's structs. In production they run on different hosts; in tests you can exercise each handler directly with \`httptest.NewRecorder\`.

## The real cost of splitting

Every boundary you turn into a network call can now time out, return a 503, or deliver stale data. Only split a service when independent scaling, fault isolation, or team autonomy is worth that operational cost.`,
    exercise: `You are extracting a users service and an orders service out of a legacy app so each team can deploy independently.

1. Create two separate \`http.HandlerFunc\` handlers: one for \`/users\` returning \`users:ok\` and one for \`/orders\` returning \`orders:ok\`.
2. Send a \`GET\` request to each handler using \`httptest.NewRecorder\`.
3. Print both response bodies on one line separated by a space.

\`\`\`
Expected output:
users:ok orders:ok
\`\`\``,
    hints: [
      "Use \`http.HandlerFunc\` to define two independent handlers with no shared state.",
      "Call \`ServeHTTP(rec, httptest.NewRequest(\"GET\", path, nil))\` on each handler.",
      "Print both bodies with \`fmt.Println(r1.Body.String(), r2.Body.String())\`.",
    ],
    keyTakeaway:
      "Microservices only give you independent deployments when each service owns its own database and communicates strictly through APIs or events.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	userSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte("users:ok")) })
	orderSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte("orders:ok")) })

	r1, r2 := httptest.NewRecorder(), httptest.NewRecorder()
	userSvc.ServeHTTP(r1, httptest.NewRequest("GET", "/users", nil))
	orderSvc.ServeHTTP(r2, httptest.NewRequest("GET", "/orders", nil))
	fmt.Println(r1.Body.String(), r2.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	userSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte("users:ok")) })
	orderSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte("orders:ok")) })

	r1, r2 := httptest.NewRecorder(), httptest.NewRecorder()
	userSvc.ServeHTTP(r1, httptest.NewRequest("GET", "/users", nil))
	orderSvc.ServeHTTP(r2, httptest.NewRequest("GET", "/orders", nil))
	fmt.Println(r1.Body.String(), r2.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints users:ok orders:ok", type: "stdout_exact", expected: "users:ok orders:ok" }],
  },
  {
    id: "21-03",
    moduleId: "21-microservices-architecture",
    title: "Service Discovery",
    slug: "service-discovery",
    explanationMarkdown: `# Service Discovery

Your checkout service needs to call the billing service, so someone puts \`10.0.1.5:8080\` in a config file. Twenty minutes later, Kubernetes restarts the billing pod on a new node and assigns it \`10.0.4.19:8080\`. Checkout starts failing every payment. Service discovery replaces brittle IP addresses with logical names that resolve dynamically.

| Approach | How clients find a service | Common tools |
| :--- | :--- | :--- |
| Server-side (DNS / LB) | Client dials a stable name; platform routes it | Kubernetes DNS, AWS ALB |
| Client-side registry | Client queries a registry and picks an instance | Consul, etcd, Eureka |

## How logical names survive restarts

Instead of dialing an IP, your Go client dials a logical name like \`billing.default.svc.cluster.local\` or looks up \`"billing"\` in a registry. When instances scale up, crash, or move to new nodes, the registry updates its map so callers keep reaching healthy instances without a redeploy.

\`\`\`go
registry := map[string]string{
	"billing": "10.0.1.5:8080",
}
addr := registry["billing"]
\`\`\`

> **Gotcha:** Caching resolved IPs forever in your Go process defeats service discovery. If you use a custom \`http.Transport\` or gRPC resolver, make sure idle connections expire or DNS is re-resolved when pods rotate.

## Server-side vs client-side discovery

With Kubernetes DNS or a load balancer, your Go code stays simple: you just pass \`http://billing:8080\` to \`http.NewRequestWithContext\` and let the platform pick a healthy pod. Client-side discovery gives you custom load-balancing rules, but forces every service to embed registry client logic.

Always resolve logical service names at runtime instead of baking host IPs into code or static configs.`,
    exercise: `You are replacing hardcoded IP addresses in a checkout service with a service registry lookup.

1. Create an in-memory \`registry\` map that maps \`"billing"\` to \`"10.0.1.5:8080"\`.
2. Look up the \`"billing"\` endpoint from the map.
3. Print \`endpoint: <address>\`.

\`\`\`
Expected output:
endpoint: 10.0.1.5:8080
\`\`\``,
    hints: [
      "A service registry maps a logical service name to its current host and port.",
      "Declare \`registry := map[string]string{\"billing\": \"10.0.1.5:8080\"}\`.",
      "Print the lookup with \`fmt.Println(\"endpoint:\", registry[\"billing\"])\`.",
    ],
    keyTakeaway:
      "Never hardcode service IPs; resolve logical service names through DNS or a service registry so restarts and autoscaling never break callers.",
    starterCode: `package main

import "fmt"

func main() {
	registry := map[string]string{"billing": "10.0.1.5:8080"}
	fmt.Println("endpoint:", registry["billing"])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	registry := map[string]string{"billing": "10.0.1.5:8080"}
	fmt.Println("endpoint:", registry["billing"])
}
`,
    tests: [{ id: "t1", description: "Prints endpoint: 10.0.1.5:8080", type: "stdout_exact", expected: "endpoint: 10.0.1.5:8080" }],
  },
  {
    id: "21-04",
    moduleId: "21-microservices-architecture",
    title: "API Gateway",
    slug: "api-gateway",
    explanationMarkdown: `# API Gateway

You have five microservices, and mobile clients are calling each one on a different port with its own auth check and rate limit. Every time you add a new service or change an internal route, the mobile app breaks. An API Gateway puts a single front door in front of your services to handle cross-cutting work in one place.

\`\`\`text
Client -> [ API Gateway: TLS, Auth, Rate Limit ] -> /users  -> Users Service
                                                 -> /orders -> Orders Service
\`\`\`

## What belongs in the gateway vs in services

A gateway handles edge concerns that every endpoint needs: TLS termination, JWT validation, rate limiting, request logging, and routing. Business rules stay inside the backend services. When you put domain logic into the gateway, it turns into a bottleneck that every team has to edit.

> **Gotcha:** Do not let your API gateway become a second monolith. Keep it focused on routing, auth, and traffic control.

## Reverse proxying in Go's standard library

You do not need an external proxy just to build a lightweight gateway in Go. The \`net/http/httputil\` package ships \`NewSingleHostReverseProxy\`, which forwards incoming requests, headers, and bodies to a backend URL:

\`\`\`go
u, err := url.Parse(backend.URL)
if err != nil {
	log.Fatal(err)
}
proxy := httputil.NewSingleHostReverseProxy(u)
\`\`\`

You can wrap \`proxy\` with standard \`http.Handler\` middleware for authentication or rate limiting before \`proxy.ServeHTTP\` runs.

Keep edge routing and auth in the gateway, and leave domain logic in the backend services.`,
    exercise: `You are building a minimal API gateway in Go that forwards incoming requests to a backend service.

1. Start an \`httptest.NewServer\` backend that writes \`proxied-ok\`.
2. Parse \`backend.URL\` with \`url.Parse\` and create a proxy using \`httputil.NewSingleHostReverseProxy\`.
3. Send a \`GET\` request through the proxy into an \`httptest.NewRecorder\` and print the response body.

\`\`\`
Expected output:
proxied-ok
\`\`\``,
    hints: [
      "Go's standard library includes a reverse proxy in \`net/http/httputil\`.",
      "Parse \`backend.URL\` with \`url.Parse\` and pass the \`*url.URL\` to \`httputil.NewSingleHostReverseProxy\`.",
      "Serve the request with \`proxy.ServeHTTP(rec, httptest.NewRequest(\"GET\", \"/\", nil))\` and print \`rec.Body.String()\`.",
    ],
    keyTakeaway:
      "An API gateway centralizes edge concerns like auth, rate limiting, and routing, and Go's \`httputil.NewSingleHostReverseProxy\` handles the forwarding out of the box.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/http/httputil"
	"net/url"
)

func main() {
	backend := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("proxied-ok"))
	}))
	defer backend.Close()

	u, _ := url.Parse(backend.URL)
	proxy := httputil.NewSingleHostReverseProxy(u)
	rec := httptest.NewRecorder()
	proxy.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/http/httputil"
	"net/url"
)

func main() {
	backend := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("proxied-ok"))
	}))
	defer backend.Close()

	u, _ := url.Parse(backend.URL)
	proxy := httputil.NewSingleHostReverseProxy(u)
	rec := httptest.NewRecorder()
	proxy.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints proxied-ok", type: "stdout_exact", expected: "proxied-ok" }],
  },
  {
    id: "21-05",
    moduleId: "21-microservices-architecture",
    title: "Inter-Service Communication",
    slug: "inter-service-communication",
    explanationMarkdown: `# Inter-Service Communication

A single user click now triggers calls across four services: gateway, orders, inventory, and notifications. When a request fails in notifications, you grep the logs and find thousands of lines with no way to tell which log belongs to which user request. Choosing the right communication style and passing correlation IDs across every hop fixes that.

| Style | Best for | Tradeoff |
| :--- | :--- | :--- |
| Synchronous (HTTP / gRPC) | Immediate reads or validation | Caller blocks and feels downstream latency |
| Asynchronous (Queues / Events) | Emails, analytics, background work | Eventual consistency; harder to trace |

## Synchronous vs asynchronous calls

Use synchronous HTTP or gRPC when the caller cannot proceed without an answer, such as checking if a coupon is valid at checkout. Use asynchronous messages when the caller just needs to announce that something happened, such as sending a receipt email after an order is saved.

## Carry a correlation ID across every hop

No matter which style you pick, every outbound request or message must carry a correlation ID from the incoming request:

\`\`\`go
cid := in.Header.Get("X-Correlation-ID")
out.Header.Set("X-Correlation-ID", cid)
\`\`\`

When every service logs that ID, you can filter logs across all four services and reconstruct the exact path of one failing request in seconds.

> **Why it matters:** Without a correlation ID, debugging a slow or failing request across microservices turns into guesswork across unrelated log files.

Forward correlation IDs at every service boundary, whether the hop is synchronous HTTP or an async event.`,
    exercise: `You are writing middleware that forwards an incoming request's correlation ID to a downstream service call so logs stay linked.

1. Create an incoming request \`in\` and set \`X-Correlation-ID\` to \`"cid-99"\`.
2. Create an outbound request \`out\` to \`/downstream\` and copy \`X-Correlation-ID\` from \`in\` to \`out\`.
3. Print the \`X-Correlation-ID\` header from \`out\`.

\`\`\`
Expected output:
cid-99
\`\`\``,
    hints: [
      "Read the header from the incoming request and copy it to the outgoing request before sending.",
      "Use \`in.Header.Get(\"X-Correlation-ID\")\` and \`out.Header.Set(\"X-Correlation-ID\", ...)\`.",
      "Print the forwarded header with \`fmt.Println(out.Header.Get(\"X-Correlation-ID\"))\`.",
    ],
    keyTakeaway:
      "Always propagate a correlation ID across every synchronous and asynchronous service hop so you can trace a single request through distributed logs.",
    starterCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	in := httptest.NewRequest("GET", "/", nil)
	in.Header.Set("X-Correlation-ID", "cid-99")
	out := httptest.NewRequest("GET", "/downstream", nil)
	out.Header.Set("X-Correlation-ID", in.Header.Get("X-Correlation-ID"))
	fmt.Println(out.Header.Get("X-Correlation-ID"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	in := httptest.NewRequest("GET", "/", nil)
	in.Header.Set("X-Correlation-ID", "cid-99")
	out := httptest.NewRequest("GET", "/downstream", nil)
	out.Header.Set("X-Correlation-ID", in.Header.Get("X-Correlation-ID"))
	fmt.Println(out.Header.Get("X-Correlation-ID"))
}
`,
    tests: [{ id: "t1", description: "Prints cid-99", type: "stdout_exact", expected: "cid-99" }],
  },
  {
    id: "21-06",
    moduleId: "21-microservices-architecture",
    title: "REST communication",
    slug: "rest-communication",
    explanationMarkdown: `# REST communication\n\nService-to-service REST calls use \`http.NewRequestWithContext(ctx, ...)\`, JSON payloads, and strict timeouts.`,
    exercise: `Send a JSON POST from a client to an \`httptest.NewServer\` with \`context.Background()\` and decode the JSON response.`,
    hints: ["Use `http.NewRequestWithContext`.", "Decode JSON response into a struct."],
    keyTakeaway: "Use `http.NewRequestWithContext` so parent request cancellations abort downstream REST calls immediately.",
    starterCode: `package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]string{"svc": "ok"})
	}))
	defer srv.Close()

	req, _ := http.NewRequestWithContext(context.Background(), "GET", srv.URL, nil)
	resp, _ := srv.Client().Do(req)
	defer resp.Body.Close()
	var out map[string]string
	_ = json.NewDecoder(resp.Body).Decode(&out)
	fmt.Println(out["svc"])
}
`,
    solutionCode: `package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]string{"svc": "ok"})
	}))
	defer srv.Close()

	req, _ := http.NewRequestWithContext(context.Background(), "GET", srv.URL, nil)
	resp, _ := srv.Client().Do(req)
	defer resp.Body.Close()
	var out map[string]string
	_ = json.NewDecoder(resp.Body).Decode(&out)
	fmt.Println(out["svc"])
}
`,
    tests: [{ id: "t1", description: "Prints ok", type: "stdout_exact", expected: "ok" }],
  },
  {
    id: "21-07",
    moduleId: "21-microservices-architecture",
    title: "gRPC",
    slug: "microservices-grpc",
    explanationMarkdown: `# gRPC\n\ngRPC uses HTTP/2 + Protocol Buffers for strongly-typed, low-latency internal RPCs with built-in streaming and deadline propagation.`,
    exercise: `Simulate an RPC request/response interface \`GreeterClient\` in Go and print \`Hello, Go\`.`,
    hints: ["Define `SayHello(name string) string`.", "Print `Hello, Go`."],
    keyTakeaway: "gRPC shines for internal service-to-service calls where strict schemas and low latency matter.",
    starterCode: `package main

import "fmt"

type GreeterClient interface{ SayHello(name string) string }
type mockGreeter struct{}

func (mockGreeter) SayHello(name string) string { return "Hello, " + name }

func main() {
	var c GreeterClient = mockGreeter{}
	fmt.Println(c.SayHello("Go"))
}
`,
    solutionCode: `package main

import "fmt"

type GreeterClient interface{ SayHello(name string) string }
type mockGreeter struct{}

func (mockGreeter) SayHello(name string) string { return "Hello, " + name }

func main() {
	var c GreeterClient = mockGreeter{}
	fmt.Println(c.SayHello("Go"))
}
`,
    tests: [{ id: "t1", description: "Prints Hello, Go", type: "stdout_exact", expected: "Hello, Go" }],
  },
  {
    id: "21-08",
    moduleId: "21-microservices-architecture",
    title: "Protocol Buffers",
    slug: "microservices-protobuf",
    explanationMarkdown: `# Protocol Buffers\n\nProtocol Buffers (\`.proto\`) compile into compact binary Go structs (\`protoc --go_out=.\`), avoiding JSON field-name overhead on the wire.`,
    exercise: `Represent a protobuf-style message \`UserProto{Id: 1, Name: "Ada"}\` and encode it with \`encoding/gob\` to compare binary size vs JSON.`,
    hints: ["Encode with `gob` and `json` into `bytes.Buffer`.", "Print `binary<=json: true`."],
    keyTakeaway: "Binary wire formats like Protobuf eliminate repeated field-name strings and parse 5–10x faster than JSON.",
    starterCode: `package main

import (
	"bytes"
	"encoding/gob"
	"encoding/json"
	"fmt"
)

type UserMsg struct {
	ID   int64
	Name string
}

func main() {
	u := UserMsg{ID: 1, Name: "Ada"}
	jb, _ := json.Marshal(u)
	var gb bytes.Buffer
	_ = gob.NewEncoder(&gb).Encode(u)
	fmt.Printf("json=%dB gob=%dB\\n", len(jb), gb.Len())
}
`,
    solutionCode: `package main

import (
	"bytes"
	"encoding/gob"
	"encoding/json"
	"fmt"
)

type UserMsg struct {
	ID   int64
	Name string
}

func main() {
	u := UserMsg{ID: 1, Name: "Ada"}
	jb, _ := json.Marshal(u)
	var gb bytes.Buffer
	_ = gob.NewEncoder(&gb).Encode(u)
	fmt.Printf("json=%dB gob=%dB\\n", len(jb), gb.Len())
}
`,
    tests: [{ id: "t1", description: "Prints JSON and Gob byte sizes", type: "stdout_contains", expected: "json=" }],
  },
  {
    id: "21-09",
    moduleId: "21-microservices-architecture",
    title: "Message queues",
    slug: "microservices-message-queues",
    explanationMarkdown: `# Message queues\n\nMessage queues decouple producers from consumers, absorb traffic spikes, and retry failed jobs asynchronously.`,
    exercise: `Simulate a point-to-point work queue using a buffered Go channel and print \`processed: job-1\`.`,
    hints: ["Send `\"job-1\"` to `q := make(chan string, 1)`.", "Consume and print `processed: job-1`."],
    keyTakeaway: "Queues smooth bursty traffic and isolate slow downstream consumers from user-facing APIs.",
    starterCode: `package main

import "fmt"

func main() {
	q := make(chan string, 1)
	q <- "job-1"
	fmt.Println("processed:", <-q)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	q := make(chan string, 1)
	q <- "job-1"
	fmt.Println("processed:", <-q)
}
`,
    tests: [{ id: "t1", description: "Prints processed: job-1", type: "stdout_exact", expected: "processed: job-1" }],
  },
  {
    id: "21-10",
    moduleId: "21-microservices-architecture",
    title: "RabbitMQ",
    slug: "microservices-rabbitmq",
    explanationMarkdown: `# RabbitMQ\n\nRabbitMQ (AMQP) routes messages through **exchanges** (direct, topic, fanout) into durable **queues** with explicit consumer \`Ack\` / \`Nack\` acknowledgments (via \`rabbitmq/amqp091-go\`).`,
    exercise: `Simulate a topic-exchange router in Go dispatching \`"order.created"\` to a matching queue.`,
    hints: ["Check `strings.HasPrefix(routingKey, \"order.\")`.", "Deliver to the orders queue."],
    keyTakeaway: "RabbitMQ excels at flexible routing keys, dead-letter queues (DLQ), and per-message acknowledgments.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	key := "order.created"
	if strings.HasPrefix(key, "order.") {
		fmt.Println("routed to orders_queue:", key)
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	key := "order.created"
	if strings.HasPrefix(key, "order.") {
		fmt.Println("routed to orders_queue:", key)
	}
}
`,
    tests: [{ id: "t1", description: "Prints routed to orders_queue: order.created", type: "stdout_exact", expected: "routed to orders_queue: order.created" }],
  },
  {
    id: "21-11",
    moduleId: "21-microservices-architecture",
    title: "Apache Kafka",
    slug: "microservices-kafka",
    explanationMarkdown: `# Apache Kafka\n\nKafka is a distributed, partitioned **append-only commit log**. Messages with the same partition key land in the same partition in strict order (popular Go clients: \`franz-go\`, \`segmentio/kafka-go\`).`,
    exercise: `Simulate Kafka partition assignment using \`hash(key) % numPartitions\` for \`"user-42"\` across 4 partitions.`,
    hints: ["Sum bytes or use `hash/fnv` modulo `4`.", "Print `partition=<0..3>`."],
    keyTakeaway: "Consistent partition keys guarantee per-entity ordering across parallel Kafka consumer groups.",
    starterCode: `package main

import (
	"fmt"
	"hash/fnv"
)

func partition(key string, n uint32) uint32 {
	h := fnv.New32a()
	_, _ = h.Write([]byte(key))
	return h.Sum32() % n
}

func main() {
	p := partition("user-42", 4)
	fmt.Printf("partition_valid=%v\\n", p < 4)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"hash/fnv"
)

func partition(key string, n uint32) uint32 {
	h := fnv.New32a()
	_, _ = h.Write([]byte(key))
	return h.Sum32() % n
}

func main() {
	p := partition("user-42", 4)
	fmt.Printf("partition_valid=%v\\n", p < 4)
}
`,
    tests: [{ id: "t1", description: "Prints partition_valid=true", type: "stdout_exact", expected: "partition_valid=true" }],
  },
  {
    id: "21-12",
    moduleId: "21-microservices-architecture",
    title: "NATS",
    slug: "microservices-nats",
    explanationMarkdown: `# NATS\n\n**NATS** (written in Go!) is an ultra-fast cloud-native messaging system supporting subject-based Pub/Sub, Request-Reply, and persistent JetStream streams.`,
    exercise: `Simulate NATS subject wildcard matching (\`orders.*\` matching \`orders.paid\`).`,
    hints: ["Split both pattern and subject on `\".\"`.", "Match `\"*\"` to any single token."],
    keyTakeaway: "NATS offers sub-millisecond subject-based Pub/Sub and JetStream persistence in a single lightweight Go binary.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func matchSubject(pattern, subj string) bool {
	p, s := strings.Split(pattern, "."), strings.Split(subj, ".")
	if len(p) != len(s) {
		return false
	}
	for i := range p {
		if p[i] != "*" && p[i] != s[i] {
			return false
		}
	}
	return true
}

func main() {
	fmt.Println(matchSubject("orders.*", "orders.paid"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func matchSubject(pattern, subj string) bool {
	p, s := strings.Split(pattern, "."), strings.Split(subj, ".")
	if len(p) != len(s) {
		return false
	}
	for i := range p {
		if p[i] != "*" && p[i] != s[i] {
			return false
		}
	}
	return true
}

func main() {
	fmt.Println(matchSubject("orders.*", "orders.paid"))
}
`,
    tests: [{ id: "t1", description: "Prints true", type: "stdout_exact", expected: "true" }],
  },
  {
    id: "21-13",
    moduleId: "21-microservices-architecture",
    title: "Event-driven architecture",
    slug: "event-driven-architecture",
    explanationMarkdown: `# Event-driven architecture\n\nServices publish immutable domain events (\`OrderPlaced\`) without knowing which downstream services (email, analytics, billing) subscribe.`,
    exercise: `Build an in-memory \`EventBus\` that dispatches \`"OrderPlaced"\` to two subscribers.`,
    hints: ["Store `[]func(string)` handlers per event name.", "Invoke all handlers on `Publish`."],
    keyTakeaway: "Event-driven architecture decouples producers from consumers so new features can subscribe without modifying producers.",
    starterCode: `package main

import "fmt"

func main() {
	subs := map[string][]func(string){
		"OrderPlaced": {
			func(id string) { fmt.Println("email:", id) },
			func(id string) { fmt.Println("metrics:", id) },
		},
	}
	for _, fn := range subs["OrderPlaced"] {
		fn("ord-1")
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	subs := map[string][]func(string){
		"OrderPlaced": {
			func(id string) { fmt.Println("email:", id) },
			func(id string) { fmt.Println("metrics:", id) },
		},
	}
	for _, fn := range subs["OrderPlaced"] {
		fn("ord-1")
	}
}
`,
    tests: [{ id: "t1", description: "Notifies both subscribers", type: "stdout_contains", expected: "email: ord-1\nmetrics: ord-1" }],
  },
  {
    id: "21-14",
    moduleId: "21-microservices-architecture",
    title: "Distributed transactions",
    slug: "distributed-transactions",
    explanationMarkdown: `# Distributed transactions\n\nTwo-Phase Commit (2PC) locks resources across services and doesn't scale well over HTTP/cloud networks. Instead, microservices use **eventual consistency** + the **Outbox pattern** + **Sagas**.`,
    exercise: `Simulate the **Transactional Outbox** pattern: record both an order and an outbox event together before marking the event published.`,
    hints: ["Append to `outbox` slice in the same function.", "Mark `published = true` after dispatch."],
    keyTakeaway: "Use the Transactional Outbox pattern so database writes and published events never get out of sync.",
    starterCode: `package main

import "fmt"

type OutboxEvent struct {
	ID        string
	Published bool
}

func main() {
	ev := OutboxEvent{ID: "evt-1"}
	ev.Published = true
	fmt.Printf("%s published=%v\\n", ev.ID, ev.Published)
}
`,
    solutionCode: `package main

import "fmt"

type OutboxEvent struct {
	ID        string
	Published bool
}

func main() {
	ev := OutboxEvent{ID: "evt-1"}
	ev.Published = true
	fmt.Printf("%s published=%v\\n", ev.ID, ev.Published)
}
`,
    tests: [{ id: "t1", description: "Prints evt-1 published=true", type: "stdout_exact", expected: "evt-1 published=true" }],
  },
  {
    id: "21-15",
    moduleId: "21-microservices-architecture",
    title: "Saga pattern",
    slug: "saga-pattern",
    explanationMarkdown: `# Saga pattern\n\nA **Saga** breaks a multi-service workflow into local transactions, each paired with a **compensating action** (undo) if a later step fails.`,
    exercise: `Run a 2-step Saga (\`reserveStock\` -> \`chargeCard\` fails) and execute \`releaseStock\` compensation.`,
    hints: ["If step 2 returns an error, call `releaseStock()`."],
    keyTakeaway: "Sagas replace distributed locks with explicit compensating transactions on failure.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	reserve := func() error { fmt.Println("reserved"); return nil }
	release := func() { fmt.Println("compensated: released") }
	charge := func() error { return errors.New("declined") }

	if err := reserve(); err == nil {
		if err := charge(); err != nil {
			release()
		}
	}
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	reserve := func() error { fmt.Println("reserved"); return nil }
	release := func() { fmt.Println("compensated: released") }
	charge := func() error { return errors.New("declined") }

	if err := reserve(); err == nil {
		if err := charge(); err != nil {
			release()
		}
	}
}
`,
    tests: [{ id: "t1", description: "Runs compensation", type: "stdout_contains", expected: "compensated: released" }],
  },
  {
    id: "21-16",
    moduleId: "21-microservices-architecture",
    title: "Circuit breaker",
    slug: "circuit-breaker",
    explanationMarkdown: `# Circuit breaker\n\nA **circuit breaker** (Closed -> Open -> Half-Open) stops calling a failing downstream service once failures cross a threshold, failing fast so the dependency can recover.`,
    exercise: `Implement a minimal circuit breaker that opens after \`2\` consecutive failures and rejects the 3rd call fast.`,
    hints: ["Track `failures int` and `open bool`.", "Trip `open = true` when `failures >= 2`."],
    keyTakeaway: "Circuit breakers prevent cascading failures across microservices when one dependency slows down or crashes.",
    starterCode: `package main

import "fmt"

type Breaker struct {
	failures int
	open     bool
}

func (b *Breaker) Call(fail bool) string {
	if b.open {
		return "fast-fail: open"
	}
	if fail {
		b.failures++
		if b.failures >= 2 {
			b.open = true
		}
		return "err"
	}
	b.failures = 0
	return "ok"
}

func main() {
	cb := &Breaker{}
	fmt.Println(cb.Call(true))
	fmt.Println(cb.Call(true))
	fmt.Println(cb.Call(false))
}
`,
    solutionCode: `package main

import "fmt"

type Breaker struct {
	failures int
	open     bool
}

func (b *Breaker) Call(fail bool) string {
	if b.open {
		return "fast-fail: open"
	}
	if fail {
		b.failures++
		if b.failures >= 2 {
			b.open = true
		}
		return "err"
	}
	b.failures = 0
	return "ok"
}

func main() {
	cb := &Breaker{}
	fmt.Println(cb.Call(true))
	fmt.Println(cb.Call(true))
	fmt.Println(cb.Call(false))
}
`,
    tests: [{ id: "t1", description: "Trips open on 3rd call", type: "stdout_contains", expected: "fast-fail: open" }],
  },
  {
    id: "21-17",
    moduleId: "21-microservices-architecture",
    title: "Retry mechanisms",
    slug: "retry-mechanisms",
    explanationMarkdown: `# Retry mechanisms\n\nRetry only **transient** errors (503, timeouts) on **idempotent** operations using **exponential backoff + jitter**—never hammer a struggling service in a tight loop.`,
    exercise: `Retry a flaky function up to 3 times until it succeeds on attempt 3.`,
    hints: ["Loop `attempt := 1; attempt <= 3; attempt++`.", "Break on `nil` error."],
    keyTakeaway: "Always combine retries with exponential backoff, jitter, a max attempt cap, and `ctx.Done()` cancellation.",
    starterCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	attempts := 0
	op := func() error {
		attempts++
		if attempts < 3 {
			return errors.New("transient")
		}
		return nil
	}
	for i := 0; i < 3; i++ {
		if op() == nil {
			fmt.Printf("succeeded on attempt %d\\n", attempts)
			break
		}
	}
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
)

func main() {
	attempts := 0
	op := func() error {
		attempts++
		if attempts < 3 {
			return errors.New("transient")
		}
		return nil
	}
	for i := 0; i < 3; i++ {
		if op() == nil {
			fmt.Printf("succeeded on attempt %d\\n", attempts)
			break
		}
	}
}
`,
    tests: [{ id: "t1", description: "Prints succeeded on attempt 3", type: "stdout_exact", expected: "succeeded on attempt 3" }],
  },
  {
    id: "21-18",
    moduleId: "21-microservices-architecture",
    title: "Idempotency",
    slug: "idempotency",
    explanationMarkdown: `# Idempotency\n\nAn operation is **idempotent** if repeating it with the same \`Idempotency-Key\` produces the same result without double-charging or duplicating records.`,
    exercise: `Process payment key \`"idem-1"\` twice through an idempotent handler and verify balance is charged only once.`,
    hints: ["Store processed keys in `seen := map[string]bool{}`.", "Skip charging if `seen[key]` is true."],
    keyTakeaway: "Require an `Idempotency-Key` header on all non-idempotent POST endpoints like payments and order creation.",
    starterCode: `package main

import "fmt"

func main() {
	seen := map[string]bool{}
	charges := 0
	charge := func(key string) {
		if seen[key] {
			return
		}
		seen[key] = true
		charges++
	}
	charge("idem-1")
	charge("idem-1")
	fmt.Println("charges:", charges)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	seen := map[string]bool{}
	charges := 0
	charge := func(key string) {
		if seen[key] {
			return
		}
		seen[key] = true
		charges++
	}
	charge("idem-1")
	charge("idem-1")
	fmt.Println("charges:", charges)
}
`,
    tests: [{ id: "t1", description: "Prints charges: 1", type: "stdout_exact", expected: "charges: 1" }],
  },
  {
    id: "21-19",
    moduleId: "21-microservices-architecture",
    title: "Distributed tracing",
    slug: "distributed-tracing",
    explanationMarkdown: `# Distributed tracing\n\nDistributed tracing (OpenTelemetry + W3C \`traceparent\`) links spans across microservices under one \`TraceID\` so you can pinpoint which hop caused a latency spike.`,
    exercise: `Generate a child span sharing the parent's \`TraceID\` and print \`trace=t1 span=s2 parent=s1\`.`,
    hints: ["Define `Span{TraceID, SpanID, ParentID string}`.", "Print all three fields."],
    keyTakeaway: "OpenTelemetry propagates `TraceID` via HTTP/gRPC headers so you can visualize full cross-service flame graphs.",
    starterCode: `package main

import "fmt"

type Span struct {
	TraceID, SpanID, ParentID string
}

func main() {
	parent := Span{TraceID: "t1", SpanID: "s1"}
	child := Span{TraceID: parent.TraceID, SpanID: "s2", ParentID: parent.SpanID}
	fmt.Printf("trace=%s span=%s parent=%s\\n", child.TraceID, child.SpanID, child.ParentID)
}
`,
    solutionCode: `package main

import "fmt"

type Span struct {
	TraceID, SpanID, ParentID string
}

func main() {
	parent := Span{TraceID: "t1", SpanID: "s1"}
	child := Span{TraceID: parent.TraceID, SpanID: "s2", ParentID: parent.SpanID}
	fmt.Printf("trace=%s span=%s parent=%s\\n", child.TraceID, child.SpanID, child.ParentID)
}
`,
    tests: [{ id: "t1", description: "Prints trace=t1 span=s2 parent=s1", type: "stdout_exact", expected: "trace=t1 span=s2 parent=s1" }],
  },
  {
    id: "21-20",
    moduleId: "21-microservices-architecture",
    title: "Service resilience",
    slug: "service-resilience",
    explanationMarkdown: `# Service resilience\n\nResilient Go services combine **timeouts**, **bounded concurrency (bulkheads)**, **circuit breakers**, **graceful shutdown**, and \`/healthz\` / \`/readyz\` probes.`,
    exercise: `Implement a \`/readyz\` handler returning \`200\` when \`ready == true\` and \`503\` when draining.`,
    hints: ["Check `if !ready { w.WriteHeader(http.StatusServiceUnavailable); return }`."],
    keyTakeaway: "Separate `/healthz` (liveness) from `/readyz` (readiness) so Kubernetes stops routing traffic cleanly during shutdown.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	ready := false
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !ready {
			w.WriteHeader(http.StatusServiceUnavailable)
			return
		}
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/readyz", nil))
	fmt.Println("readyz:", rec.Code)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	ready := false
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !ready {
			w.WriteHeader(http.StatusServiceUnavailable)
			return
		}
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/readyz", nil))
	fmt.Println("readyz:", rec.Code)
}
`,
    tests: [{ id: "t1", description: "Prints readyz: 503", type: "stdout_exact", expected: "readyz: 503" }],
  },
];
