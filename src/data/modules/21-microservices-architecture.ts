import type { Lesson } from "@/types/curriculum";

export const MODULE_21_LESSONS: Lesson[] = [
  {
    id: "21-01",
    moduleId: "21-microservices-architecture",
    title: "Monolithic Architecture",
    slug: "monolithic-architecture",
    explanationMarkdown: `# Monolithic Architecture

A monolithic architecture puts all parts of an application in one Go program. A modular monolith keeps separate domains in separate Go packages, but still runs them in one process. The domains can be orders, inventory, and billing.

\`\`\`text
cmd/api/main.go
  ├── internal/orders/     (calls inventory via Go interface)
  ├── internal/inventory/  (owns stock state)
  └── internal/billing/    (owns payment state)
\`\`\`

## What a single binary gives you

In a monolith, a call from orders to inventory is a regular Go function call. A regular function call takes nanoseconds. It does not drop packets. It gives you a full stack trace when something breaks. A stack trace is a list of the functions that were running when an error happened.
You deploy one file. You run one set of integration tests. Integration tests test parts together as one system. You can change code across packages, and the compiler catches mismatches. The compiler is the tool that builds your Go code and reports errors.

> **Why it matters:** If you split a small codebase into microservices too early, you trade compiler checks for network failures. You spend sprint time on retries and service meshes instead of product features. A service mesh is a tool that handles connections between services.

## How to keep packages separate

A monolith becomes a "big ball of mud" only when packages use each other's structs and database tables directly. Coupling means one package depends directly on the inside details of another package.
Go's \`internal/\` directory prevents imports from outside the parent directory tree. Small interfaces between packages keep coupling low:

\`\`\`go
type StockReserver interface {
	Reserve(sku string) bool
}
\`\`\`

Because \`orders\` only depends on \`StockReserver\`, \`inventory\` can change its internal logic without breaking \`orders\`. If \`inventory\` needs its own scaling or its own team later, you can split it out at the \`StockReserver\` interface.

## When to split a monolith

One binary becomes painful when unrelated teams block each other's deploys. It also becomes painful when one hot endpoint needs 50x the CPU of the rest of the app. A hot endpoint is a frequently used endpoint that uses most of the CPU.
Until then, keep everything in one process. Use packages and interfaces to keep boundaries clear.`,
    exercise: `Write a modular monolith checkout path with an in-process function call. Do not make an HTTP call to an inventory service.

1. Define \`reserve(sku string) bool\` so it returns \`true\` when \`sku\` is non-empty.
2. Call \`reserve("sku-1")\` from \`main\`.
3. Print the result in \`reserved=<bool>\` format.

\`\`\`
Expected output:
reserved=true
\`\`\``,
    hints: [
      "Use a regular function call in the same process. Do not use HTTP.",
      "Check \`sku != \"\"\` inside \`reserve(sku string) bool\`.",
      "Print with \`fmt.Printf(\"reserved=%v\\\\n\", reserve(\"sku-1\"))\`.",
    ],
    keyTakeaway:
      "Start with a modular monolith. Use \`internal/\` packages and interfaces, and split out separate services only when teams or scaling force you to.",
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

Microservices split one application into small services. Each service is a separate program. Each service can deploy, scale, and fail on its own. A service fails on its own when an error in one service does not stop the other services.

| Trait | Modular Monolith | Microservices |
| :--- | :--- | :--- |
| Deployment | Single binary | Independent binaries |
| Communication | In-process function calls | HTTP, gRPC, or message queues |
| Data ownership | Shared DB with schema boundaries | Separate DB per service |
| Failure mode | Process crash affects all | Partial failure over the network |

## What each service owns

Each service owns its own data. This rule matters more than small code size. Data ownership means a service stores its data in its own database and controls access to it.
If the orders service reads directly from the users table, you have a distributed monolith. A distributed monolith is separate services that still depend on each other like one program. You get network delay, but you cannot deploy services on their own. A change to the users schema still breaks orders. A schema is the structure of a database.

> **Gotcha:** Do not share a database across services. Sharing a database creates hidden coupling. Coupling means one service depends on the inside details of another service. Give other services data through an API or domain events. Never give access through your tables. An API is a set of endpoints other programs call. A domain event is a message that says something happened.

## How to use Go handlers for services

Each Go microservice runs its own \`http.Handler\` or gRPC server. It compiles to its own binary. It talks to other services through clear endpoints. gRPC is a system for calling functions in another program over a network:

\`\`\`go
userSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	_, _ = w.Write([]byte("users:ok"))
})
orderSvc := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	_, _ = w.Write([]byte("orders:ok"))
})
\`\`\`

Neither handler shares state. Neither handler imports the other handler's structs. State is data a program keeps while it runs.
In production, the services run on different hosts. A host is a computer that runs a program. In tests, you can call each handler directly with \`httptest.NewRecorder\`.

## When to use microservices

Every call over a network can time out. It can return a 503 error. It can deliver stale data. Stale data is old data that no longer matches the current data.
Split a service only when you need independent scaling, fault isolation, or team autonomy, and the benefit is worth the extra operating cost. Independent scaling means you can increase resources for one service only. Fault isolation means a failure in one service does not stop the others. Team autonomy means a team can deploy its service without waiting for other teams.`,
    exercise: `Create two separate services: a users service and an orders service. Each service must work on its own.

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
      "Microservices let you deploy services on their own only when each service owns its own database and sends data through APIs or events.",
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

Service discovery lets a client find a service by a logical name. A logical name is a name such as \`billing\`, not an IP address. The client looks up the current address for that name when it makes a call.
Do not put an IP address such as \`10.0.1.5:8080\` in a config file. Kubernetes can restart a pod on a new node. The pod can get a new address such as \`10.0.4.19:8080\`. A pod is a running container managed by Kubernetes. A node is a computer in a Kubernetes cluster. If the client keeps the old address, calls fail.
Service discovery replaces fixed IP addresses with logical names. Discovery resolves the name to a current address each time.

| Approach | How clients find a service | Common tools |
| :--- | :--- | :--- |
| Server-side (DNS / LB) | Client dials a stable name; platform routes it | Kubernetes DNS, AWS ALB |
| Client-side registry | Client queries a registry and picks an instance | Consul, etcd, Eureka |

## How logical names work

Do not dial an IP address. Dial a logical name such as \`billing.default.svc.cluster.local\`, or look up \`"billing"\` in a registry. A registry is a service that stores the current addresses of services.
When instances scale up, crash, or move to new nodes, the registry updates its list. Callers then reach healthy instances. No redeploy is needed. No redeploy means you do not need to deploy again. An instance is one running copy of a service.

\`\`\`go
registry := map[string]string{
	"billing": "10.0.1.5:8080",
}
addr := registry["billing"]
\`\`\`

> **Gotcha:** Do not cache resolved IP addresses forever in your Go process. Caching forever breaks service discovery. If you use a custom \`http.Transport\` or gRPC resolver, let idle connections close. Resolve DNS again when pods change. DNS is the system that turns names into IP addresses. A resolver is code that does this lookup.

## Server-side discovery and client-side discovery

Server-side discovery means the platform does the lookup. Use Kubernetes DNS or a load balancer. A load balancer is a tool that spreads calls across healthy instances. Your Go code stays simple. Pass \`http://billing:8080\` to \`http.NewRequestWithContext\`. Let the platform pick a healthy pod.
Client-side discovery means your code does the lookup. It lets you use custom load-balancing rules. A rule is a condition you write. But every service must include code to talk to the registry.

Resolve logical service names when the program runs. Do not put host IP addresses in code or in static config files.`,
    exercise: `Use a service registry lookup. Do not use a hard-coded IP address in a config file.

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
      "Do not hard-code service IP addresses. Resolve logical names through DNS or a registry so restarts and autoscaling do not break callers.",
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

An API gateway is one entry point in front of your services. Clients call the gateway. The gateway forwards each call to the right service.
Without a gateway, clients call each service on a different port. Each service does its own auth check and rate limit. Auth means checking who the caller is. A rate limit means a limit on how many calls a caller can make in a time period.
With a gateway, you do shared work in one place. Shared work includes auth, rate limits, and routing. Routing means sending a call to the right service. When you add a service or change an internal route, only the gateway changes. Clients do not need to change.

\`\`\`text
Client -> [ API Gateway: TLS, Auth, Rate Limit ] -> /users  -> Users Service
                                                 -> /orders -> Orders Service
\`\`\`

## What to put in the gateway and what to put in services

Put these tasks in the gateway: TLS termination, JWT validation, rate limiting, request logging, and routing. Every endpoint needs these tasks. TLS is encryption for network connections. Termination means the gateway ends the TLS connection. A JWT is a token that carries user identity data. Validation means checking that the token is real and not expired. Logging means writing a record of each request.
Keep business rules in the backend services. Business rules are the rules of your product, such as how to price an order. If you put domain logic in the gateway, every team must edit the gateway for changes. Domain logic means code for business rules. The gateway then slows down all teams.

> **Gotcha:** Do not let your API gateway become a second monolith. A monolith is one program that contains everything. Keep the gateway focused on routing, auth, and traffic control. Traffic control means limits on calls, such as rate limits.

## How to use a reverse proxy in Go

A reverse proxy is a server that forwards requests to another server. You do not need an external proxy to build a simple gateway in Go. Use the \`net/http/httputil\` package. It provides \`NewSingleHostReverseProxy\`. This function forwards incoming requests, headers, and bodies to a backend URL. A header is data sent with a request. A body is the main data in a request:

\`\`\`go
u, err := url.Parse(backend.URL)
if err != nil {
	log.Fatal(err)
}
proxy := httputil.NewSingleHostReverseProxy(u)
\`\`\`

You can wrap \`proxy\` with standard \`http.Handler\` middleware. Middleware is code that runs before or after a handler. Use middleware for authentication or rate limiting. Authentication means checking who the caller is. Run the middleware before \`proxy.ServeHTTP\` runs.

Keep routing and auth in the gateway. Leave domain logic in the backend services.`,
    exercise: `Build a minimal API gateway in Go. Forward incoming requests to a backend service.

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
      "An API gateway does shared work in one place: auth, rate limiting, and routing. Go's \`httputil.NewSingleHostReverseProxy\` forwards requests to a backend.",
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

Inter-service communication means services call each other. One user request can cause calls across four services: gateway, orders, inventory, and notifications.
Choose the right communication style for each call. Pass a correlation ID on every call. A correlation ID is a value that links all log lines for one user request. With the same ID in every service, you can find all log lines for one request. Without it, you cannot tell which log lines belong to which request. A hop is one call from one service to the next service.

| Style | Best for | Tradeoff |
| :--- | :--- | :--- |
| Synchronous (HTTP / gRPC) | Immediate reads or validation | Caller blocks and feels downstream latency |
| Asynchronous (Queues / Events) | Emails, analytics, background work | Eventual consistency; harder to trace |

## Synchronous calls and asynchronous calls

A synchronous call waits for an answer. The caller blocks until the other service replies. Blocks means the caller stops and waits.
Use synchronous HTTP or gRPC when the caller cannot continue without an answer. One example is checking if a coupon is valid at checkout.
An asynchronous call does not wait for an answer. Use asynchronous messages when the caller only needs to say that something happened. One example is sending a receipt email after an order is saved.
Downstream means a service that another service calls. Latency is delay. A synchronous caller waits and feels downstream latency.

## How to pass a correlation ID on every call

Use either style. In both styles, every outbound request or message must carry the correlation ID from the incoming request. Outbound means going out from your service:

\`\`\`go
cid := in.Header.Get("X-Correlation-ID")
out.Header.Set("X-Correlation-ID", cid)
\`\`\`

When every service logs that ID, you can filter logs across all four services. You can find the exact path of one failing request in seconds.

> **Why it matters:** Without a correlation ID, debugging a slow or failing request across microservices is guesswork. You must search unrelated log files with no link between them.

Forward correlation IDs at every service boundary. Do this for synchronous HTTP calls and for asynchronous events.`,
    exercise: `Write middleware that forwards a correlation ID. Middleware is code that runs before or after a handler. Copy the ID from the incoming request to a downstream call so logs stay linked.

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
      "Pass a correlation ID on every synchronous and asynchronous call so you can trace one request through logs in all services.",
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
    explanationMarkdown: `# REST communication

REST is a way to call a service with HTTP. A REST call uses a method such as \`GET\` or \`POST\` and a URL.

## How to use REST calls

Use \`http.NewRequestWithContext(ctx, ...)\` to make the request. \`ctx\` is a context. A context carries cancellation and timeout data. If the parent request is cancelled, the downstream call stops at once. Downstream means the service you call.
Send data as a JSON payload. A payload is the data in the request body. JSON is a text format for data.
Set a strict timeout on every call. A timeout is the longest time you wait for a reply.`,
    exercise: `Send a JSON POST request from a client to an \`httptest.NewServer\`. Decode the JSON response.

1. Use \`context.Background()\` with \`http.NewRequestWithContext\`.
2. Send the request to the test server.
3. Decode the JSON response into a struct.
4. Print the \`svc\` value from the decoded response.

\`\`\`
Expected output:
ok
\`\`\``,
    hints: [
      "Use \`http.NewRequestWithContext\` with \`context.Background()\`.",
      "Decode the JSON response with \`json.NewDecoder(resp.Body).Decode(&out)\`.",
      "Use this line: \`_ = json.NewDecoder(resp.Body).Decode(&out)\`.",
    ],
    keyTakeaway: "Use `http.NewRequestWithContext` so a cancelled parent request stops downstream REST calls at once.",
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
    explanationMarkdown: `# gRPC

gRPC is a system for calling a function in another program. This kind of call is an RPC. RPC means remote procedure call.

## What gRPC uses

gRPC uses HTTP/2 and Protocol Buffers. HTTP/2 is a newer version of HTTP. Protocol Buffers is a binary format for data. Binary means data stored as bytes, not text.
gRPC is strongly typed. Strong typing means the compiler checks data types strictly. A type is the kind of a value, such as a string or an int.
gRPC has low latency for internal calls. Latency is delay. Low latency means small delay. Internal means calls between your own services.
gRPC has built-in streaming. Streaming means sending data in small pieces over time, in one call.
gRPC passes deadlines to the called service. A deadline is the latest time by which a reply must arrive. Passing the deadline is deadline propagation.`,
    exercise: `Simulate an RPC request/response interface in Go.

1. Define an interface \`GreeterClient\` with method \`SayHello(name string) string\`.
2. Call \`SayHello\` with \`"Go"\`.
3. Print the result.

\`\`\`
Expected output:
Hello, Go
\`\`\``,
    hints: [
      "Define the interface method \`SayHello(name string) string\`.",
      "Call the method on a \`GreeterClient\` value with the name Go.",
      "Use this line: \`fmt.Println(c.SayHello(\"Go\"))\`.",
    ],
    keyTakeaway: "Use gRPC for internal service-to-service calls when you need strict schemas and low latency. A schema is a definition of the data fields and their types.",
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
    explanationMarkdown: `# Protocol Buffers

Protocol Buffers is a binary format for sending data between programs. You write the data shape in a \`.proto\` file. A \`.proto\` file defines fields and their types.

## How Protocol Buffers works

The command \`protoc --go_out=.\` reads the \`.proto\` file. It creates Go structs from it. A struct is a type that groups fields. A field is one named piece of data, such as a name.
The structs use compact binary data on the wire. The wire means the network connection. Compact means small in size.
Binary data does not repeat field names on every message. JSON repeats field-name strings in every message. This repeated text is overhead. Overhead means extra data that does useful work only as labels.`,
    exercise: `Represent a protobuf-style message and compare binary size with JSON size.

1. Create the message \`UserProto{Id: 1, Name: "Ada"}\`.
2. Encode it with \`encoding/gob\` into a \`bytes.Buffer\`.
3. Encode it with \`encoding/json\`.
4. Print both sizes so you can compare binary size and JSON size.`,
    hints: [
      "Encode with \`encoding/gob\` and \`encoding/json\` into a \`bytes.Buffer\`.",
      "Print the two lengths with \`fmt.Printf\`.",
      "Use this line: \`fmt.Printf(\"json=%dB gob=%dB\\n\", len(jb), gb.Len())\`.",
    ],
    keyTakeaway: "Binary formats such as Protocol Buffers do not repeat field names, and they parse 5-10x faster than JSON.",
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
    explanationMarkdown: `# Message queues

A message queue holds messages until a consumer takes them. A producer is a program that sends messages into the queue. A consumer is a program that takes messages from the queue and does work for each message.

## How to use a message queue

A queue separates producers from consumers. Separate means the producer does not wait for the consumer to finish work.
A queue absorbs traffic spikes. A spike is a short, sudden rise in traffic. The queue holds extra messages until consumers can process them.
If a job fails, the queue can retry the job later. Retry means try again. Asynchronous means the retry happens later, not during the first call.`,
    exercise: `Simulate a point-to-point work queue with a buffered Go channel. Point-to-point means one consumer gets each message.

1. Make a channel with \`q := make(chan string, 1)\`. A buffered channel can hold messages before a reader takes them.
2. Send \`"job-1"\` to the channel.
3. Read the message from the channel.
4. Print \`processed: job-1\`.

\`\`\`
Expected output:
processed: job-1
\`\`\``,
    hints: [
      "Make the channel with \`q := make(chan string, 1)\`.",
      "Send \"job-1\" to the channel, then read it back from the channel.",
      "Use this line: \`fmt.Println(\"processed:\", <-q)\`.",
    ],
    keyTakeaway: "Use a queue to handle bursty traffic and to keep slow downstream consumers separate from user-facing APIs.",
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
    explanationMarkdown: `# RabbitMQ

RabbitMQ is a message broker. A broker is a program that receives messages and sends each message to a queue. RabbitMQ uses AMQP. AMQP is a protocol for sending messages. A protocol is a set of rules for communication.

## How RabbitMQ routes messages

A producer sends a message to an exchange. An exchange decides which queues get the message. There are three exchange types: direct, topic, and fanout. Direct sends by exact key. Topic sends by pattern in the key. Fanout sends to all queues.
A queue holds messages until a consumer takes them. Durable means the queue keeps messages if RabbitMQ restarts.
Use the Go package \`rabbitmq/amqp091-go\` to work with RabbitMQ.
After a consumer handles a message, it sends an acknowledgment. An acknowledgment confirms the message is done. \`Ack\` means success. \`Nack\` means failure.`,
    exercise: `Simulate a topic-exchange router in Go dispatching \`"order.created"\` to a matching queue. A topic exchange routes by pattern in the routing key.

1. Set the routing key to \`"order.created"\`.
2. Check if the key starts with \`"order."\`.
3. Print the routed queue name and the key when the check passes.

\`\`\`
Expected output:
routed to orders_queue: order.created
\`\`\``,
    hints: [
      "Use \`strings.HasPrefix\` to check the start of the routing key.",
      "Check \`strings.HasPrefix(routingKey, \"order.\")\`, then deliver to the orders queue.",
      "Use this line: \`fmt.Println(\"routed to orders_queue:\", key)\`.",
    ],
    keyTakeaway: "Use RabbitMQ when you need flexible routing keys, a dead-letter queue (DLQ), and an acknowledgment for each message. A dead-letter queue holds messages that failed.",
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
    explanationMarkdown: `# Apache Kafka

Apache Kafka is a distributed log system. Distributed means it runs on many computers. Partitioned means Kafka splits the log into parts called partitions. Each partition is a separate list of messages.

## How Kafka orders messages

Kafka uses an append-only commit log. Append-only means new messages go at the end. Old messages do not change. A commit log is a list of saved messages in order.
Each message can have a partition key. Messages with the same partition key go to the same partition. In that partition, Kafka keeps them in strict order. Strict order means first in, first out, with no reordering.
Use a Go client such as \`franz-go\` or \`segmentio/kafka-go\` to talk to Kafka.`,
    exercise: `Simulate Kafka partition assignment for \`"user-42"\` across 4 partitions.

1. Hash the key \`"user-42"\` with \`hash/fnv\`.
2. Use \`hash(key) % numPartitions\` with 4 partitions. \`%\` gives the remainder after division.
3. Print whether the partition number is valid. A valid number is from 0 to 3.

\`\`\`
Expected output:
partition_valid=true
\`\`\``,
    hints: [
      "Use \`hash/fnv\` and take the result modulo \`4\`. Modulo means the remainder after division.",
      "Compute \`h.Sum32() % n\` for the key.",
      "Use this line: \`fmt.Printf(\"partition_valid=%v\\n\", p < 4)\`.",
    ],
    keyTakeaway: "Use the same partition key for one entity so Kafka keeps its messages in order. An entity is one thing, such as one user. Parallel consumer groups can still read different partitions at the same time.",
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
    explanationMarkdown: `# NATS

NATS is a messaging system written in Go. A messaging system sends messages between programs.
NATS is very fast. It is made for cloud systems. Cloud-native means made to run in cloud platforms.

## How to use NATS

NATS uses subjects. A subject is a name for a kind of message, such as \`orders.paid\`.
Pub/Sub means publish and subscribe. Publish means send a message. Subscribe means ask to receive messages with a subject.
NATS also supports Request-Reply. Request-Reply means one program sends a request and gets one reply.
JetStream is a part of NATS that saves messages. Saving means the messages stay available after a restart. A stream is a saved list of messages for subjects.`,
    exercise: `Simulate NATS subject wildcard matching. Pattern \`orders.*\` must match subject \`orders.paid\`. A wildcard is a symbol that matches other values. The star symbol matches any single token.

1. Split the pattern and the subject on \`"."\`.
2. Check that both lists have the same length.
3. Match \`"*"\` to any single token.
4. Print \`true\` when the pattern matches.

\`\`\`
Expected output:
true
\`\`\``,
    hints: [
      "Split both the pattern and the subject on a dot.",
      "Match the star symbol to any single token.",
      "Use this line: \`fmt.Println(matchSubject(\"orders.*\", \"orders.paid\"))\`.",
    ],
    keyTakeaway: "NATS gives sub-millisecond subject-based Pub/Sub and JetStream persistence in one small Go binary. Sub-millisecond means less than one millisecond. A millisecond is one thousandth of a second.",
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
    explanationMarkdown: `# Event-driven architecture

Event-driven architecture means services react to events. An event is a message that says something happened, such as \`OrderPlaced\`. \`OrderPlaced\` means an order was placed.

## How events work

A service publishes an event when something happens. Publish means send the event. The service does not know which services will receive it.
Other services subscribe to events they need. Subscribe means ask to receive events. Downstream services are services that receive events from another service. Examples are email, analytics, and billing. Analytics means collecting and studying data.
An immutable event does not change after it is sent. Immutable means cannot change.`,
    exercise: `Build an in-memory \`EventBus\` that dispatches \`"OrderPlaced"\` to two subscribers. In-memory means the data is kept in RAM in the same program, not saved to disk.

1. Store handlers for \`"OrderPlaced"\`. A handler is a function that runs when an event arrives.
2. Add two subscriber handlers: one for email and one for metrics.
3. Dispatch the event with id \`"ord-1"\` to both handlers.
4. Print the output from both handlers.

\`\`\`
Expected output:
email: ord-1
metrics: ord-1
\`\`\``,
    hints: [
      "Store \`[]func(string)\` handlers per event name.",
      "Invoke all handlers on \`Publish\`.",
      "Use this line: \`fn(\"ord-1\")\`.",
    ],
    keyTakeaway: "Event-driven architecture separates producers from consumers. A producer sends events. A consumer receives events. New features can subscribe to events without changing producers.",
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
    explanationMarkdown: `# Distributed transactions

A transaction is a group of writes that must all succeed or all fail. Distributed means the writes are in different services.

## Two-Phase Commit and what to use instead

Two-Phase Commit (2PC) locks resources across services. Lock means other services must wait. 2PC votes first, then commits all writes together. Commit means save the writes for good.
2PC does not scale well over HTTP or cloud networks. Scale means handle more load by adding resources. HTTP and cloud networks add delay and failures between services.
Microservices use three other methods instead:
- Eventual consistency. Eventual means the data matches after a short time. Consistency means copies of data agree.
- The Outbox pattern. An outbox is a table in your database that holds events to publish.
- Sagas. A saga is a set of steps in different services, with a step to undo each step if a later step fails.`,
    exercise: `Simulate the Transactional Outbox pattern. Record an order and an outbox event together. Then mark the event published.

1. Append the event to the \`outbox\` slice in the same function that saves the order. A slice is a list of values.
2. Dispatch the event.
3. Mark \`published = true\` after dispatch. Set the field to \`true\` to show it was sent.
4. Print the event ID and \`published=true\`.

\`\`\`
Expected output:
evt-1 published=true
\`\`\``,
    hints: [
      "Append to the \`outbox\` slice in the same function that saves the order.",
      "Dispatch the event, then mark it sent.",
      "Use this line: \`ev.Published = true\`.",
    ],
    keyTakeaway: "Use the Transactional Outbox pattern so a database write and the published event never get out of sync.",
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
    explanationMarkdown: `# Saga pattern

A saga is a plan for a workflow across services. A workflow is a set of steps that must run in order.

## How a saga works

A saga breaks a multi-service workflow into local transactions. A local transaction is one step that saves data in one service. Multi-service means the steps run in different services.
Each step has a compensating action. A compensating action undoes the step. Undo means reverse the change. Run the compensating action if a later step fails.`,
    exercise: `Run a 2-step saga: \`reserveStock\` then \`chargeCard\`. \`chargeCard\` fails. Run \`releaseStock\` compensation.

1. Run \`reserveStock\` first. It must succeed.
2. Run \`chargeCard\`. It returns an error.
3. Call \`releaseStock\` to undo step 1.
4. Print the compensation output.

\`\`\`
Expected output:
reserved
compensated: released
\`\`\``,
    hints: [
      "If step 2 returns an error, call \`releaseStock()\`.",
      "Check the error from \`charge\` with \`if err != nil\`.",
      "Use this line: \`release()\`.",
    ],
    keyTakeaway: "Use a saga instead of distributed locks. On failure, run a clear compensating transaction for each finished step.",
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
    explanationMarkdown: `# Circuit breaker

A circuit breaker stops calls to a failing service for a time. A downstream service is a service that your service calls. A dependency is a service you depend on.

## The three states

Closed means calls go through as normal.
Open means calls do not go through. The breaker fails fast. Fail fast means return an error at once, without waiting.
Half-Open means the breaker lets a small test call through.
When failures cross a threshold, the breaker opens. A threshold is a limit value. Cross means reach or pass that value.
Opening the breaker stops calls to the failing service. The service gets time to recover. Recover means return to normal work.`,
    exercise: `Implement a minimal circuit breaker. It opens after \`2\` consecutive failures. It rejects the 3rd call fast. Consecutive means one after another, with no success between them.

1. Track \`failures int\` and \`open bool\` in the breaker. \`failures\` counts failures. \`open\` is \`true\` when the breaker is open.
2. Return \`"fast-fail: open"\` when \`open\` is true.
3. Count each failure and open the breaker at 2 failures.
4. Print the result of each of the 3 calls.

\`\`\`
Expected output:
err
err
fast-fail: open
\`\`\``,
    hints: [
      "Track \`failures int\` and \`open bool\`.",
      "Set \`open = true\` when \`failures >= 2\`.",
      "Use this line: \`if b.failures >= 2 { b.open = true }\`.",
    ],
    keyTakeaway: "Use a circuit breaker to stop cascading failures. A cascading failure is when one failing service causes calls to other services to fail too.",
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
    explanationMarkdown: `# Retry mechanisms

A retry means try a failed call again.

## When to retry

Retry only transient errors. A transient error is a short-term error that may go away. Examples are a 503 error and a timeout. A timeout means no reply arrived before the time limit.
Retry only on idempotent operations. An idempotent operation gives the same result if you run it again. It does not charge twice or create a second record.
Wait longer between tries. Exponential backoff means the wait grows: short, then longer, then even longer. Add jitter. Jitter means add a small random extra wait. Random means not fixed.
Do not call a struggling service in a tight loop. A tight loop is a loop that repeats at once with no wait.`,
    exercise: `Retry a flaky function up to 3 times. It succeeds on attempt 3. Flaky means it fails sometimes and succeeds other times.

1. Loop 3 times with \`attempt := 1; attempt <= 3; attempt++\`.
2. Run the operation on each attempt.
3. Stop at once when the error is \`nil\`. \`nil\` means no error.
4. Print the attempt number that succeeded.

\`\`\`
Expected output:
succeeded on attempt 3
\`\`\``,
    hints: [
      "Loop with \`attempt := 1; attempt <= 3; attempt++\`.",
      "Break on a \`nil\` error.",
      "Use this line: \`if op() == nil { fmt.Printf(\"succeeded on attempt %d\\n\", attempts); break }\`.",
    ],
    keyTakeaway: "Combine retries with exponential backoff, jitter, a max attempt cap, and \`ctx.Done()\` cancellation. A max attempt cap is the largest number of tries. \`ctx.Done()\` closes when the context is cancelled.",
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
    explanationMarkdown: `# Idempotency

An operation is idempotent if you can repeat it and get the same result. Repeating it must not double-charge the customer. It must not duplicate records. A record is one saved row of data.

## How to make a call idempotent

The caller sends an \`Idempotency-Key\` header. A header is data sent with a request. The key is a value the caller chooses for this one operation.
The service stores keys it has processed. If the same key arrives again, the service returns the first result. It does not run the operation again.`,
    exercise: `Process payment key \`"idem-1"\` twice through an idempotent handler. Verify the balance is charged only once.

1. Store processed keys in \`seen := map[string]bool{}\`. This map goes from a key to \`true\` or \`false\`.
2. Skip charging if \`seen[key]\` is \`true\`.
3. Charge once for a new key and mark the key as seen.
4. Print the charge count. It must be 1.

\`\`\`
Expected output:
charges: 1
\`\`\``,
    hints: [
      "Store processed keys in \`seen := map[string]bool{}\`.",
      "Skip charging if \`seen[key]\` is \`true\`.",
      "Use this line: \`if seen[key] { return }\`.",
    ],
    keyTakeaway: "Require an \`Idempotency-Key\` header on every POST endpoint that is not idempotent, such as payments and order creation.",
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
    explanationMarkdown: `# Distributed tracing

Distributed tracing follows one request across many services. A trace is the record of one full request. Distributed means the request passes through different services.

## How tracing links services

Use OpenTelemetry and the W3C \`traceparent\` header. OpenTelemetry is a tool for collecting traces. A header is data sent with a request. \`traceparent\` is the standard header that carries trace data.
Each step of a request is a span. A span is one part of the work, with a start and an end. All spans for one request share one \`TraceID\`. A \`TraceID\` is the ID for the whole trace.
Spans link across services under that one \`TraceID\`. You can then find which hop caused a latency spike. A hop is one call from one service to the next. Latency is delay. A spike is a short, sudden rise.`,
    exercise: `Generate a child span that shares the parent's \`TraceID\`. A child span is a span inside a parent span. A parent span is the span that came first.

1. Define \`Span{TraceID, SpanID, ParentID string}\`. All three fields are strings.
2. Make a parent span with \`TraceID: "t1"\` and \`SpanID: "s1"\`.
3. Make a child span with the parent's \`TraceID\`, \`SpanID: "s2"\`, and \`ParentID\` set to the parent's SpanID.
4. Print all three fields.

\`\`\`
Expected output:
trace=t1 span=s2 parent=s1
\`\`\``,
    hints: [
      "Define \`Span{TraceID, SpanID, ParentID string}\`.",
      "Set the child's \`TraceID\` from \`parent.TraceID\`.",
      "Use this line: \`child := Span{TraceID: parent.TraceID, SpanID: \"s2\", ParentID: parent.SpanID}\`.",
    ],
    keyTakeaway: "Use OpenTelemetry to pass \`TraceID\` in HTTP and gRPC headers so you can see a full flame graph. A flame graph is a chart that shows where time was spent.",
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
    explanationMarkdown: `# Service resilience

A resilient service keeps working when parts fail. Resilient means able to recover from failures.

## What resilient Go services use

Use all of these together:
- Timeouts. A timeout is the longest time you wait for a reply.
- Bounded concurrency, also called bulkheads. Concurrency means running more than one task at the same time. Bounded means there is a fixed limit. A bulkhead limits how many tasks can run at once, so one task type cannot use all resources.
- Circuit breakers. A circuit breaker stops calls to a failing service for a time.
- Graceful shutdown. Graceful shutdown means the service finishes current requests, then stops. It does not stop in the middle.
- \`/healthz\` and \`/readyz\` probes. A probe is a check that a tool runs. \`/healthz\` checks if the program is alive. \`/readyz\` checks if it can take traffic. Traffic means incoming calls.`,
    exercise: `Implement a \`/readyz\` handler. Return \`200\` when \`ready == true\`. Return \`503\` when the service is draining. Draining means finishing current requests and taking no new ones.

1. Check \`ready\` at the start of the handler.
2. Write status \`503\` and stop if \`ready\` is false.
3. Write status \`200\` if \`ready\` is true.
4. Call the handler with \`"GET"\` on \`"/readyz"\` and print the status code.

\`\`\`
Expected output:
readyz: 503
\`\`\``,
    hints: [
      "Check \`ready\` first in the handler.",
      "Write \`http.StatusServiceUnavailable\` when \`ready\` is false, then return.",
      "Use this line: \`if !ready { w.WriteHeader(http.StatusServiceUnavailable); return }\`.",
    ],
    keyTakeaway: "Keep \`/healthz\` for liveness and \`/readyz\` for readiness as separate checks. Liveness means the program is alive. Readiness means it can take traffic. This lets Kubernetes stop routing traffic cleanly during shutdown.",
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
