import type { Lesson } from "@/types/curriculum";

export const MODULE_22_LESSONS: Lesson[] = [
  {
    id: "22-01",
    moduleId: "22-grpc-development",
    title: "Introduction to gRPC",
    slug: "introduction-to-grpc",
    explanationMarkdown: `# Introduction to gRPC

When two backend services talk over REST and JSON, you spend a lot of time keeping structs in sync by hand. A field gets renamed on the server, the client still reads the old key, and nothing breaks until production traffic hits it. gRPC solves this by putting a shared contract at the center of your services.

You write one \`.proto\` file that defines your methods and message shapes. A code generator turns that file into strongly typed Go client stubs and server interfaces.

| Layer | What gRPC uses | Why it helps |
| :--- | :--- | :--- |
| Contract | Protocol Buffers (\`.proto\`) | Compiler catches mismatched types |
| Transport | HTTP/2 | Multiplexes many calls over one TCP connection |
| Codegen | \`protoc-gen-go-grpc\` | Generates client stubs and server interfaces |

\`\`\`go
type EchoService interface {
	Echo(msg string) string
}
\`\`\`

## One contract drives both sides

In REST, you write HTTP handlers, JSON tags, and client wrappers separately. In gRPC, the \`.proto\` file is the single source of truth. Both the server and the client import the generated Go package, so a renamed field or changed type fails to compile before you deploy.

This also removes boilerplate. You do not manually marshal JSON, check HTTP verbs, or parse URL paths. You call a Go method on a client stub, and gRPC handles serialization and transport underneath.

> **Why it matters:** Contract mismatches between microservices are a common source of silent bugs. Compile-time checks catch them on your laptop instead of in production.

## Why gRPC uses HTTP/2

JSON over HTTP/1.1 sends text payloads and often opens multiple connections to handle concurrent requests. gRPC runs on HTTP/2, which sends compact binary frames and multiplexes many in-flight calls over a single TCP connection. That keeps latency low and avoids connection exhaustion between busy internal services.

HTTP/2 also supports streaming in both directions, so a service can push live updates or accept large uploads without polling.

> **Gotcha:** Standard browsers cannot speak raw gRPC over HTTP/2 directly. For public browser clients, teams usually put a REST gateway or gRPC-Web proxy in front of internal gRPC services.

## When to pick gRPC over REST

Use gRPC for service-to-service communication inside your backend where both sides are under your control and type safety matters. Stick with JSON over HTTP when you need human-readable payloads for public third-party APIs or simple browser clients.`,
    exercise: `Your team is prototyping an internal echo service before wiring up \`protoc\` codegen. Model the generated contract in plain Go so both sides agree on the method signature.

1. Define an \`EchoService\` interface with \`Echo(msg string) string\`.
2. Implement it on an \`echoImpl\` struct by returning \`"echo:" + msg\`.
3. Call \`svc.Echo("hello")\` through the interface and print the result.

\`\`\`
Expected output:
echo:hello
\`\`\``,
    hints: [
      "An interface in Go defines the method contract that any server implementation must satisfy.",
      "Declare `type EchoService interface { Echo(msg string) string }` and implement `Echo` on `echoImpl`.",
      "Assign `var svc EchoService = echoImpl{}` and call `fmt.Println(svc.Echo(\"hello\"))`.",
    ],
    keyTakeaway:
      "gRPC generates strongly typed Go client stubs and server interfaces from a single `.proto` contract, catching mismatches at compile time.",
    starterCode: `package main

import "fmt"

type EchoService interface{ Echo(msg string) string }
type echoImpl struct{}

func (echoImpl) Echo(msg string) string { return "echo:" + msg }

func main() {
	var svc EchoService = echoImpl{}
	fmt.Println(svc.Echo("hello"))
}
`,
    solutionCode: `package main

import "fmt"

type EchoService interface{ Echo(msg string) string }
type echoImpl struct{}

func (echoImpl) Echo(msg string) string { return "echo:" + msg }

func main() {
	var svc EchoService = echoImpl{}
	fmt.Println(svc.Echo("hello"))
}
`,
    tests: [{ id: "t1", description: "Prints echo:hello", type: "stdout_exact", expected: "echo:hello" }],
  },
  {
    id: "22-02",
    moduleId: "22-grpc-development",
    title: "Protocol Buffers",
    slug: "grpc-protocol-buffers",
    explanationMarkdown: `# Protocol Buffers

JSON repeats every field name on every single message. Sending \`{"user_id": 42}\` a million times wastes bandwidth and CPU parsing strings. Protocol Buffers (Protobuf) solves this by assigning each field a small integer tag instead of sending field names on the wire.

When \`protoc\` compiles your \`.proto\` message, it generates a Go struct with matching fields and fast binary serialization methods.

\`\`\`protobuf
message GetUserRequest {
  int64 id = 1;
  string email = 2;
}
\`\`\`

| Protobuf type | Go type | Wire tag example |
| :--- | :--- | :--- |
| \`int64\` | \`int64\` | \`int64 id = 1;\` |
| \`string\` | \`string\` | \`string name = 2;\` |
| \`bool\` | \`bool\` | \`bool active = 3;\` |
| \`repeated string\` | \`[]string\` | \`repeated string roles = 4;\` |

## Field numbers are the real contract

In JSON, renaming a key breaks clients. In Protobuf, the field name in Go can change, because the wire format only sends the tag number (\`1\`, \`2\`, \`3\`). Older clients skip unknown tags, and newer clients fall back to zero values when a tag is missing.

That means you can safely add new fields with new tag numbers without coordinating a simultaneous deploy across every service.

> **Gotcha:** Never reuse a deleted tag number or change a tag's type. If an old client still sends tag \`2\` as a \`string\` and your new service reads tag \`2\` as an \`int64\`, decoding will fail or corrupt data.

## Retire old fields with reserved

When you remove a field from a message, mark its tag number and name as \`reserved\`. The compiler then blocks anyone on your team from accidentally reusing that number months later.

\`\`\`protobuf
message User {
  reserved 2;
  reserved "legacy_plan";
  int64 id = 1;
  string email = 3;
}
\`\`\`

> **Why it matters:** Schema evolution is why large teams adopt Protobuf. Reserving retired tags keeps old mobile apps and slow-to-upgrade services working safely.

## Keep tag numbers 1 through 15 for hot fields

Tags 1 through 15 take only one byte to encode on the wire, while tags 16 and higher take two or more bytes. Put your most frequent fields in the 1-15 range, and always mark retired tag numbers as \`reserved\`.`,
    exercise: `Your user service receives a \`GetUserRequest\` message and logs the incoming user ID before querying the database.

1. Define a Go struct \`GetUserRequest\` with an \`ID int64\` field to mirror the generated Protobuf struct.
2. Construct \`GetUserRequest{ID: 42}\` in \`main\`.
3. Print \`req_id: 42\` using \`fmt.Println("req_id:", req.ID)\`.

\`\`\`
Expected output:
req_id: 42
\`\`\``,
    hints: [
      "Protobuf messages compile down to standard Go structs with exported fields.",
      "Declare `type GetUserRequest struct{ ID int64 }` and initialize it with `ID: 42`.",
      "Print the result with `fmt.Println(\"req_id:\", req.ID)`.",
    ],
    keyTakeaway:
      "Protobuf identifies fields by tag number on the wire, so never reuse a deleted tag number and mark retired tags as `reserved`.",
    starterCode: `package main

import "fmt"

type GetUserRequest struct{ ID int64 }

func main() {
	req := GetUserRequest{ID: 42}
	fmt.Println("req_id:", req.ID)
}
`,
    solutionCode: `package main

import "fmt"

type GetUserRequest struct{ ID int64 }

func main() {
	req := GetUserRequest{ID: 42}
	fmt.Println("req_id:", req.ID)
}
`,
    tests: [{ id: "t1", description: "Prints req_id: 42", type: "stdout_exact", expected: "req_id: 42" }],
  },
  {
    id: "22-03",
    moduleId: "22-grpc-development",
    title: ".proto Files",
    slug: "proto-files",
    explanationMarkdown: `# .proto Files

Every gRPC project starts with a \`.proto\` file. Without a clear structure in that file, generated Go packages end up in the wrong directory, import paths collide, and teammates cannot tell which service owns which messages.

A \`proto3\` file has four standard parts: the syntax header, package options, \`service\` declarations, and \`message\` definitions.

\`\`\`protobuf
syntax = "proto3";

package greet.v1;
option go_package = "example.com/app/gen/greet/v1;greetv1";

service Greeter {
  rpc SayHello (HelloReq) returns (HelloResp);
}

message HelloReq {
  string name = 1;
}

message HelloResp {
  string greeting = 1;
}
\`\`\`

## Why option go_package is required

The \`package\` line namespaces your Protobuf types across all languages (Go, Python, Rust). The \`option go_package\` line tells \`protoc-gen-go\` the exact Go import path and package name for the generated \`.pb.go\` files.

If you omit \`option go_package\`, \`protoc-gen-go\` refuses to generate code and exits with an error. Including the semicolon (\`;greetv1\`) lets you set a short Go package name while keeping a clean versioned directory path.

> **Gotcha:** Do not put generated \`.pb.go\` files in the same package as your hand-written server code if you plan to import them from other services. Keep generated code in a dedicated \`gen/\` folder.

## Compiling .proto files with protoc or buf

Once your \`.proto\` file is ready, you compile it into Go code using either \`protoc\` or \`buf\`:

| Tool | What it does | When to choose it |
| :--- | :--- | :--- |
| \`protoc\` | Official compiler with Go plugins | Existing Makefiles or simple repos |
| \`buf\` | Modern CLI with linting and breaking-change checks | Teams managing multiple services |

> **Rule of thumb:** Version your Protobuf package (\`greet.v1\`) from day one. Adding \`v2\` later is easy when \`v1\` already has its own directory and import path.`,
    exercise: `Your team is setting up a new greeting service and needs a minimal \`proto3\` snippet to verify the codegen pipeline.

1. Store a multi-line raw string containing \`syntax = "proto3";\` and a \`service Greeter\` block.
2. Inside \`Greeter\`, declare \`rpc SayHello (HelloReq) returns (HelloResp);\`.
3. Print the \`proto\` string to standard output.

\`\`\`
Expected output:
syntax = "proto3";
service Greeter {
  rpc SayHello (HelloReq) returns (HelloResp);
}
\`\`\``,
    hints: [
      "A raw string literal in Go uses backticks so you can write multiple lines and double quotes without escaping.",
      "Include `syntax = \"proto3\";` on the first line, followed by `service Greeter { ... }`.",
      "Assign the block to `proto` and print it with `fmt.Println(proto)`.",
    ],
    keyTakeaway:
      "Always set `option go_package` and a versioned package name in `.proto` files so generated Go code lands in a clean, importable package.",
    starterCode: `package main

import "fmt"

func main() {
	proto := \`syntax = "proto3";
service Greeter {
  rpc SayHello (HelloReq) returns (HelloResp);
}\`
	fmt.Println(proto)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	proto := \`syntax = "proto3";
service Greeter {
  rpc SayHello (HelloReq) returns (HelloResp);
}\`
	fmt.Println(proto)
}
`,
    tests: [{ id: "t1", description: "Prints proto3 service", type: "stdout_contains", expected: "service Greeter" }],
  },
  {
    id: "22-04",
    moduleId: "22-grpc-development",
    title: "Unary RPC",
    slug: "unary-rpc",
    explanationMarkdown: `# Unary RPC\n\nA **Unary RPC** is a single request followed by a single response: \`func(ctx context.Context, req *Req) (*Resp, error)\`.`,
    exercise: `Implement a unary RPC method \`GetPrice(ctx, sku)\` and print \`999\`.`,
    hints: ["Accept `context.Context` as first parameter.", "Return `(999, nil)`."],
    keyTakeaway: "Unary RPCs mirror standard Go `(resp, error)` functions with `context.Context` as the first argument.",
    starterCode: `package main

import (
	"context"
	"fmt"
)

func GetPrice(ctx context.Context, sku string) (int, error) {
	return 999, nil
}

func main() {
	p, _ := GetPrice(context.Background(), "pro")
	fmt.Println(p)
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
)

func GetPrice(ctx context.Context, sku string) (int, error) {
	return 999, nil
}

func main() {
	p, _ := GetPrice(context.Background(), "pro")
	fmt.Println(p)
}
`,
    tests: [{ id: "t1", description: "Prints 999", type: "stdout_exact", expected: "999" }],
  },
  {
    id: "22-05",
    moduleId: "22-grpc-development",
    title: "Server streaming",
    slug: "server-streaming",
    explanationMarkdown: `# Server streaming\n\nIn **server streaming**, the client sends one request and the server calls \`stream.Send(msg)\` repeatedly until returning \`nil\` (signaling \`io.EOF\` to the client).`,
    exercise: `Simulate a server stream sending 3 ticks over a Go channel and print \`ticks=3\`.`,
    hints: ["Send 3 items and `close(stream)`.", "Count received items."],
    keyTakeaway: "Server streaming is ideal for live feeds, log tailing, and large paginated exports.",
    starterCode: `package main

import "fmt"

func main() {
	stream := make(chan int, 3)
	for i := 1; i <= 3; i++ {
		stream <- i
	}
	close(stream)
	n := 0
	for range stream {
		n++
	}
	fmt.Printf("ticks=%d\\n", n)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	stream := make(chan int, 3)
	for i := 1; i <= 3; i++ {
		stream <- i
	}
	close(stream)
	n := 0
	for range stream {
		n++
	}
	fmt.Printf("ticks=%d\\n", n)
}
`,
    tests: [{ id: "t1", description: "Prints ticks=3", type: "stdout_exact", expected: "ticks=3" }],
  },
  {
    id: "22-06",
    moduleId: "22-grpc-development",
    title: "Client streaming",
    slug: "client-streaming",
    explanationMarkdown: `# Client streaming\n\nIn **client streaming**, the client sends a stream of chunks and then calls \`CloseAndRecv()\` to receive a single summary response from the server.`,
    exercise: `Simulate client streaming by sending \`10, 20, 30\` into a channel and returning their sum \`60\`.`,
    hints: ["Close client stream after sending.", "Sum all values on the server side."],
    keyTakeaway: "Client streaming fits file uploads, telemetry batches, and IoT sensor ingestion.",
    starterCode: `package main

import "fmt"

func main() {
	in := make(chan int, 3)
	in <- 10
	in <- 20
	in <- 30
	close(in)
	total := 0
	for v := range in {
		total += v
	}
	fmt.Println("summary:", total)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	in := make(chan int, 3)
	in <- 10
	in <- 20
	in <- 30
	close(in)
	total := 0
	for v := range in {
		total += v
	}
	fmt.Println("summary:", total)
}
`,
    tests: [{ id: "t1", description: "Prints summary: 60", type: "stdout_exact", expected: "summary: 60" }],
  },
  {
    id: "22-07",
    moduleId: "22-grpc-development",
    title: "Bidirectional streaming",
    slug: "bidirectional-streaming",
    explanationMarkdown: `# Bidirectional streaming\n\nIn **bidirectional streaming**, client and server read and write independently on separate goroutines over a single HTTP/2 stream.`,
    exercise: `Simulate a bidi chat stream where a server goroutine echoes \`"pong:" + msg\` back to the client.`,
    hints: ["Use two channels `reqCh` and `respCh`.", "Echo in a goroutine and close `respCh` when `reqCh` closes."],
    keyTakeaway: "Bidirectional gRPC streams run independent reader and writer goroutines over one multiplexed HTTP/2 stream.",
    starterCode: `package main

import "fmt"

func main() {
	reqCh := make(chan string, 1)
	respCh := make(chan string, 1)
	go func() {
		for m := range reqCh {
			respCh <- "pong:" + m
		}
		close(respCh)
	}()
	reqCh <- "hi"
	close(reqCh)
	fmt.Println(<-respCh)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	reqCh := make(chan string, 1)
	respCh := make(chan string, 1)
	go func() {
		for m := range reqCh {
			respCh <- "pong:" + m
		}
		close(respCh)
	}()
	reqCh <- "hi"
	close(reqCh)
	fmt.Println(<-respCh)
}
`,
    tests: [{ id: "t1", description: "Prints pong:hi", type: "stdout_exact", expected: "pong:hi" }],
  },
  {
    id: "22-08",
    moduleId: "22-grpc-development",
    title: "gRPC clients",
    slug: "grpc-clients",
    explanationMarkdown: `# gRPC clients\n\nA \`grpc.ClientConn\` (\`grpc.NewClient\`) manages HTTP/2 connections, keepalives, and automatic reconnects. **Create one \`ClientConn\` per target service and reuse it across goroutines.**`,
    exercise: `Simulate a reusable gRPC client struct wrapping a connection target and print \`connected: billing:50051\`.`,
    hints: ["Store `target` in `ClientConn`.", "Print `connected: billing:50051`."],
    keyTakeaway: "Reuse a single `grpc.ClientConn` across your application—never dial per request.",
    starterCode: `package main

import "fmt"

type ClientConn struct{ Target string }

func main() {
	conn := &ClientConn{Target: "billing:50051"}
	fmt.Println("connected:", conn.Target)
}
`,
    solutionCode: `package main

import "fmt"

type ClientConn struct{ Target string }

func main() {
	conn := &ClientConn{Target: "billing:50051"}
	fmt.Println("connected:", conn.Target)
}
`,
    tests: [{ id: "t1", description: "Prints connected: billing:50051", type: "stdout_exact", expected: "connected: billing:50051" }],
  },
  {
    id: "22-09",
    moduleId: "22-grpc-development",
    title: "gRPC servers",
    slug: "grpc-servers",
    explanationMarkdown: `# gRPC servers\n\nEmbed \`pb.Unimplemented<Service>Server\` in your Go server struct so adding new RPCs to the \`.proto\` file later remains forward-compatible.`,
    exercise: `Embed \`UnimplementedAuthServer\` inside \`AuthServer\` and override \`Login()\`.`,
    hints: ["Embed `UnimplementedAuthServer` anonymously.", "Override `Login() string`."],
    keyTakeaway: "Always embed `Unimplemented...Server` for forward compatibility when `.proto` services grow.",
    starterCode: `package main

import "fmt"

type UnimplementedAuthServer struct{}

func (UnimplementedAuthServer) Login() string { return "unimplemented" }

type AuthServer struct{ UnimplementedAuthServer }

func (AuthServer) Login() string { return "token-ok" }

func main() {
	s := AuthServer{}
	fmt.Println(s.Login())
}
`,
    solutionCode: `package main

import "fmt"

type UnimplementedAuthServer struct{}

func (UnimplementedAuthServer) Login() string { return "unimplemented" }

type AuthServer struct{ UnimplementedAuthServer }

func (AuthServer) Login() string { return "token-ok" }

func main() {
	s := AuthServer{}
	fmt.Println(s.Login())
}
`,
    tests: [{ id: "t1", description: "Prints token-ok", type: "stdout_exact", expected: "token-ok" }],
  },
  {
    id: "22-10",
    moduleId: "22-grpc-development",
    title: "Authentication",
    slug: "grpc-authentication",
    explanationMarkdown: `# Authentication\n\ngRPC supports **transport-level TLS/mTLS** (\`credentials.NewTLS\`) and **per-RPC bearer tokens** (\`credentials.PerRPCCredentials\` or \`authorization\` metadata).`,
    exercise: `Validate a bearer token from an incoming metadata map and print \`authed=true\`.`,
    hints: ["Check `md[\"authorization\"] == \"Bearer secret\"`."],
    keyTakeaway: "Combine mTLS for service identity with per-RPC JWT/bearer tokens for user identity.",
    starterCode: `package main

import "fmt"

func main() {
	md := map[string]string{"authorization": "Bearer secret"}
	authed := md["authorization"] == "Bearer secret"
	fmt.Printf("authed=%v\\n", authed)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	md := map[string]string{"authorization": "Bearer secret"}
	authed := md["authorization"] == "Bearer secret"
	fmt.Printf("authed=%v\\n", authed)
}
`,
    tests: [{ id: "t1", description: "Prints authed=true", type: "stdout_exact", expected: "authed=true" }],
  },
  {
    id: "22-11",
    moduleId: "22-grpc-development",
    title: "Interceptors",
    slug: "grpc-interceptors",
    explanationMarkdown: `# Interceptors\n\n**Interceptors** are gRPC's equivalent of HTTP middleware—wrapping unary or streaming calls for logging, metrics, auth, and panic recovery.`,
    exercise: `Write a unary interceptor function \`withLog(next)\` that logs the method name before invoking \`next\`.`,
    hints: ["Print `rpc: /User/Get` before calling `next()`."],
    keyTakeaway: "Use `grpc.UnaryInterceptor` and `grpc.StreamInterceptor` for cross-cutting logging, auth, and tracing.",
    starterCode: `package main

import "fmt"

func withLog(method string, next func() string) string {
	fmt.Println("rpc:", method)
	return next()
}

func main() {
	res := withLog("/User/Get", func() string { return "ok" })
	fmt.Println(res)
}
`,
    solutionCode: `package main

import "fmt"

func withLog(method string, next func() string) string {
	fmt.Println("rpc:", method)
	return next()
}

func main() {
	res := withLog("/User/Get", func() string { return "ok" })
	fmt.Println(res)
}
`,
    tests: [{ id: "t1", description: "Prints rpc: /User/Get and ok", type: "stdout_contains", expected: "rpc: /User/Get\nok" }],
  },
  {
    id: "22-12",
    moduleId: "22-grpc-development",
    title: "Error handling",
    slug: "grpc-error-handling",
    explanationMarkdown: `# Error handling\n\ngRPC uses canonical status codes (\`codes.InvalidArgument\`, \`codes.NotFound\`, \`codes.PermissionDenied\`, \`codes.Unavailable\`) via \`status.Error(code, msg)\`.`,
    exercise: `Represent a gRPC \`StatusError{Code: "NotFound", Msg: "user missing"}\` and print it.`,
    hints: ["Implement `Error() string` on `StatusError`."],
    keyTakeaway: "Return canonical gRPC `codes.*` statuses so clients know whether to retry (`Unavailable`) or fail (`InvalidArgument`).",
    starterCode: `package main

import "fmt"

type StatusError struct{ Code, Msg string }

func (e StatusError) Error() string { return e.Code + ": " + e.Msg }

func main() {
	fmt.Println(StatusError{Code: "NotFound", Msg: "user missing"})
}
`,
    solutionCode: `package main

import "fmt"

type StatusError struct{ Code, Msg string }

func (e StatusError) Error() string { return e.Code + ": " + e.Msg }

func main() {
	fmt.Println(StatusError{Code: "NotFound", Msg: "user missing"})
}
`,
    tests: [{ id: "t1", description: "Prints NotFound: user missing", type: "stdout_exact", expected: "NotFound: user missing" }],
  },
  {
    id: "22-13",
    moduleId: "22-grpc-development",
    title: "Deadlines",
    slug: "grpc-deadlines",
    explanationMarkdown: `# Deadlines\n\ngRPC automatically sends the client's \`context.WithTimeout\` deadline over HTTP/2 (\`grpc-timeout\` header) so the server aborts work if the client's budget expires.`,
    exercise: `Check \`ctx.Deadline()\` inside an RPC handler using a 50ms \`context.WithTimeout\`.`,
    hints: ["Create `ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)`.", "Check `_, ok := ctx.Deadline()`."],
    keyTakeaway: "gRPC propagates `context` deadlines across network hops automatically.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
	defer cancel()
	_, ok := ctx.Deadline()
	fmt.Printf("deadline_set=%v\\n", ok)
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
	defer cancel()
	_, ok := ctx.Deadline()
	fmt.Printf("deadline_set=%v\\n", ok)
}
`,
    tests: [{ id: "t1", description: "Prints deadline_set=true", type: "stdout_exact", expected: "deadline_set=true" }],
  },
  {
    id: "22-14",
    moduleId: "22-grpc-development",
    title: "Metadata",
    slug: "grpc-metadata",
    explanationMarkdown: `# Metadata\n\ngRPC **Metadata** (\`metadata.MD\`, a \`map[string][]string\`) is the HTTP/2 header equivalent for passing request IDs, tenant IDs, and auth tokens.`,
    exercise: `Read \`"x-tenant-id"\` from a \`map[string][]string\` metadata map and print \`acme\`.`,
    hints: ["Define `md := map[string][]string{\"x-tenant-id\": {\"acme\"}}`.", "Print `md[\"x-tenant-id\"][0]`."],
    keyTakeaway: "gRPC metadata keys are always lowercase ASCII (`x-request-id`).",
    starterCode: `package main

import "fmt"

func main() {
	md := map[string][]string{"x-tenant-id": {"acme"}}
	fmt.Println(md["x-tenant-id"][0])
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	md := map[string][]string{"x-tenant-id": {"acme"}}
	fmt.Println(md["x-tenant-id"][0])
}
`,
    tests: [{ id: "t1", description: "Prints acme", type: "stdout_exact", expected: "acme" }],
  },
  {
    id: "22-15",
    moduleId: "22-grpc-development",
    title: "gRPC load balancing",
    slug: "grpc-load-balancing",
    explanationMarkdown: `# gRPC load balancing\n\nBecause gRPC multiplexes all requests over a single long-lived HTTP/2 TCP connection, L4 (TCP) load balancers pin traffic to one pod! Use **client-side round-robin** or an **L7 proxy** (Envoy/Linkerd).`,
    exercise: `Implement a 3-backend round-robin balancer and print 3 selected backends.`,
    hints: ["Use `idx % len(backends)`.", "Print `b1 b2 b3`."],
    keyTakeaway: "HTTP/2 connection multiplexing breaks L4 load balancing—use L7 proxies or gRPC client-side `round_robin`.",
    starterCode: `package main

import "fmt"

func main() {
	backends := []string{"b1", "b2", "b3"}
	for i := 0; i < 3; i++ {
		fmt.Print(backends[i%len(backends)], " ")
	}
	fmt.Println()
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	backends := []string{"b1", "b2", "b3"}
	for i := 0; i < 3; i++ {
		fmt.Print(backends[i%len(backends)], " ")
	}
	fmt.Println()
}
`,
    tests: [{ id: "t1", description: "Prints b1 b2 b3", type: "stdout_contains", expected: "b1 b2 b3" }],
  },
];
