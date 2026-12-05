import type { Lesson } from "@/types/curriculum";

export const MODULE_22_LESSONS: Lesson[] = [
  {
    id: "22-01",
    moduleId: "22-grpc-development",
    title: "Introduction to gRPC",
    slug: "introduction-to-grpc",
    explanationMarkdown: `# Introduction to gRPC

gRPC is a way for two services to call each other. You define the calls in one \`.proto\` file. A code generator reads that file and creates typed Go code for the client and the server.

A method is a call you can make, like a function. A message is the data you send and receive. Typed means the compiler checks the data types. If the server changes a field name or type, the client code fails to compile. You find the problem before you deploy.

| Layer | What gRPC uses | Why it helps |
| :--- | :--- | :--- |
| Contract | Protocol Buffers (\`.proto\`) | Compiler catches mismatched types |
| Transport | HTTP/2 | Sends many calls over one TCP connection |
| Codegen | \`protoc-gen-go-grpc\` | Generates client stubs and server interfaces |

Code generation (codegen) is a tool that writes Go code from the \`.proto\` file. A client stub is generated client code. You call a method on it like a normal Go function. A server interface is the set of methods your server must write.

\`\`\`go
type EchoService interface {
	Echo(msg string) string
}
\`\`\`

## What the \`.proto\` file does

In REST, you write HTTP handlers, JSON tags, and client wrappers separately. In gRPC, the \`.proto\` file is the single source for both sides. Both the server and the client import the generated Go package. A renamed field or changed type fails to compile before you deploy.

You do not write code to marshal JSON by hand. Serialization means turning data into bytes to send over the network. gRPC does that for you. You do not check HTTP verbs or parse URL paths by hand. You call a Go method on the client stub. gRPC handles serialization and transport underneath.

> **Why it matters:** Services often disagree on field names or types. The compiler catches those disagreements when you build, not after you deploy.

## Why gRPC uses HTTP/2

HTTP/1.1 with JSON sends text data. It often opens multiple connections to handle requests at the same time. HTTP/2 sends compact binary frames. Binary frames are smaller than text. HTTP/2 can send many calls at the same time over one TCP connection. TCP is the protocol that carries the data over the network.

This keeps latency low. Latency is the delay before a reply arrives. It also avoids connection exhaustion. That means you do not run out of connections between busy internal services.

HTTP/2 also supports streaming in both directions. Streaming means sending data as a continuous flow of messages. A service can push live updates to the client. It can also accept large uploads. The client does not need to poll. Polling means asking again and again if new data is ready.

> **Gotcha:** Standard browsers cannot speak raw gRPC over HTTP/2 directly. For public browser clients, teams usually put a REST gateway or gRPC-Web proxy in front of internal gRPC services.

## When to use gRPC

Use gRPC for service-to-service calls inside your backend. Use it when you control both sides and type safety matters. Type safety means the compiler checks types and catches errors early.

## When to use REST with JSON

Use JSON over HTTP when you need human-readable payloads. Human-readable means a person can read the data directly. Use it for public third-party APIs. Use it for simple browser clients.`,
    exercise: `Write a plain Go interface that stands in for the generated gRPC contract.

1. Define an \`EchoService\` interface with \`Echo(msg string) string\`.
2. Write \`Echo\` on an \`echoImpl\` struct. Return \`"echo:" + msg\`.
3. Call \`svc.Echo("hello")\` through the interface. Print the result.

\`\`\`
Expected output:
echo:hello
\`\`\``,
    hints: [
      "Use a Go interface to define the method. The server type must provide that method.",
      "Write `type EchoService interface { Echo(msg string) string }`. Write `Echo` on `echoImpl`.",
      "Write `var svc EchoService = echoImpl{}`. Write `fmt.Println(svc.Echo(\"hello\"))`.",
    ],
    keyTakeaway:
      "gRPC creates typed Go client and server code from one `.proto` file. The compiler catches mismatches at build time.",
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

Protocol Buffers (Protobuf) is a binary format for sending data. Each field has a small integer tag number. The wire format sends the tag number, not the field name.

JSON sends the field name in every message. For example, JSON sends \`{"user_id": 42}\` each time. Sending the name a million times wastes bandwidth. Bandwidth is the amount of data you send. It also wastes CPU time. The receiver must parse strings to find each field.

When \`protoc\` compiles your \`.proto\` message, it creates a Go struct with matching fields. It also creates methods to turn the struct into bytes and back. That is serialization. Serialization means turning data into bytes to send, and turning bytes back into data.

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

## What field numbers do

In JSON, renaming a key breaks clients. In Protobuf, the field name in Go can change. The wire format sends only the tag number, such as \`1\`, \`2\`, or \`3\`. Older clients skip tags they do not know. Newer clients use the zero value when a tag is missing. The zero value for a number is \`0\`. For a string it is \`""\`.

You can add a new field with a new tag number. You do not need to deploy all services at the same time.

> **Gotcha:** Never reuse a deleted tag number. Never change a tag's type. If an old client sends tag \`2\` as a \`string\` and your new service reads tag \`2\` as an \`int64\`, decoding fails or corrupts data. Decoding means turning bytes back into data.

## How to retire a field with reserved

When you remove a field, mark its tag number and name as \`reserved\`. The compiler then stops your team from reusing that number later.

\`\`\`protobuf
message User {
  reserved 2;
  reserved "legacy_plan";
  int64 id = 1;
  string email = 3;
}
\`\`\`

> **Why it matters:** Schema evolution means changing a data format over time without breaking old code. Reserving retired tags keeps old mobile apps and services that upgrade slowly working safely.

## When to use tag numbers 1 to 15

Tags 1 through 15 take one byte on the wire. Tags 16 and higher take two or more bytes. Put your most frequent fields in the 1-15 range. Always mark retired tag numbers as \`reserved\`.`,
    exercise: `Write a Go struct that matches a Protobuf message. Print its ID field.

1. Define a Go struct \`GetUserRequest\` with an \`ID int64\` field.
2. Create \`GetUserRequest{ID: 42}\` in \`main\`.
3. Print \`req_id: 42\` with \`fmt.Println("req_id:", req.ID)\`.

\`\`\`
Expected output:
req_id: 42
\`\`\``,
    hints: [
      "Use a normal Go struct with an exported field. Exported means the field name starts with a capital letter.",
      "Write `type GetUserRequest struct{ ID int64 }`. Set `ID: 42` when you create the value.",
      "Write `fmt.Println(\"req_id:\", req.ID)`.",
    ],
    keyTakeaway:
      "Protobuf sends field tag numbers, not field names. Never reuse a deleted tag number. Mark retired tags as `reserved`.",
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

A \`.proto\` file defines gRPC services and messages. The file controls where generated Go code goes. It also controls import paths. It shows which service owns which messages.

A \`proto3\` file has four standard parts. They are the syntax header, package options, \`service\` declarations, and \`message\` definitions. Syntax means the language version rules. A service declaration lists the calls a service offers. A message definition lists the fields in the data.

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

## What option go_package does

The \`package\` line sets a namespace for your Protobuf types. A namespace is a prefix that keeps names separate across languages, such as Go, Python, and Rust. The \`option go_package\` line tells \`protoc-gen-go\` the exact Go import path and package name for the generated \`.pb.go\` files. An import path is the address other Go code uses to import the package.

If you omit \`option go_package\`, \`protoc-gen-go\` stops with an error. It does not generate code. The part after the semicolon, \`;greetv1\`, sets a short Go package name. The part before the semicolon sets the directory path.

> **Gotcha:** Do not put generated \`.pb.go\` files in the same package as your hand-written server code if you import them from other services. Keep generated code in a dedicated \`gen/\` folder.

## How to compile .proto files

Compile the \`.proto\` file into Go code with \`protoc\` or \`buf\`. To compile means to turn the \`.proto\` file into Go files.

| Tool | What it does | When to choose it |
| :--- | :--- | :--- |
| \`protoc\` | Official compiler with Go plugins | Existing Makefiles or simple repos |
| \`buf\` | Modern CLI with linting and breaking-change checks | Teams managing multiple services |

Linting means checking the file for mistakes and style problems. A breaking change is a change that stops old code from working.

> **Rule of thumb:** Version your Protobuf package from the start, such as \`greet.v1\`. You can add \`v2\` later. Each version gets its own directory and import path.`,
    exercise: `Write a \`proto3\` snippet as a raw string. Print it.

1. Store a multi-line raw string with \`syntax = "proto3";\` and a \`service Greeter\` block.
2. Inside \`Greeter\`, write \`rpc SayHello (HelloReq) returns (HelloResp);\`.
3. Print the \`proto\` string.

\`\`\`
Expected output:
syntax = "proto3";
service Greeter {
  rpc SayHello (HelloReq) returns (HelloResp);
}
\`\`\``,
    hints: [
      "Use a Go raw string literal. A raw string uses backticks. You can write many lines and double quotes without escaping them.",
      "Write `syntax = \"proto3\";` on the first line. Then write `service Greeter { ... }`.",
      "Put the text in `proto`. Write `fmt.Println(proto)`.",
    ],
    keyTakeaway:
      "Set `option go_package` and a versioned package name in `.proto` files. Generated Go code then goes to a clean package you can import.",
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
    explanationMarkdown: `# Unary RPC

A unary RPC is one request and one response. RPC means remote procedure call. A remote procedure call is a function call on another computer.

Write a unary RPC method like this: \`func(ctx context.Context, req *Req) (*Resp, error)\`.

The first argument is \`ctx\`. \`ctx\` is a context. A context carries cancellation and deadlines. Cancellation means stopping work early. A deadline is the latest time work must finish by.

The method returns a response and an error. \`*Resp\` is a pointer to the response type. A pointer is a value that holds the address of another value. \`error\` is the error value. Use \`nil\` for error when the call succeeds.`,
    exercise: `Write a unary RPC method \`GetPrice(ctx, sku)\`. Return \`999\`. Print \`999\`.

1. Accept \`context.Context\` as the first parameter.
2. Return \`(999, nil)\`.
3. Call the method and print the result.`,
    hints: ["Use `context.Context` as the first parameter.", "Return `(999, nil)`.", "Write `func GetPrice(ctx context.Context, sku string) (int, error) { return 999, nil }`."],
    keyTakeaway: "A unary RPC is one request and one response. It looks like a Go function with `context.Context` first and `(resp, error)` last.",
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
    explanationMarkdown: `# Server streaming

Server streaming is one request and many responses. The client sends one request. The server sends many messages back.

The server calls \`stream.Send(msg)\` again and again. \`msg\` is one message. When the server finishes, it returns \`nil\`. \`nil\` means no error. Returning \`nil\` tells the client the stream ended. The client sees \`io.EOF\`. EOF means end of file. It means no more messages will come.

## When to use server streaming

Use server streaming for live feeds. A live feed is data sent as it happens. Use it for log tailing. Log tailing means following new log lines as they are written. Use it for large paginated exports. Paginated means split into pages. An export is data sent out of a system.`,
    exercise: `Write code that sends 3 values on a channel. Count them. Print \`ticks=3\`.

1. Create a channel that holds \`int\` values.
2. Send \`1\`, \`2\`, and \`3\`.
3. Close the channel with \`close(stream)\`.
4. Count the values you receive.
5. Print \`ticks=3\`.`,
    hints: ["Use a Go channel. A channel sends values between parts of a program.", "Send 3 items. Write `close(stream)` after the last send.", "Write `fmt.Printf(\"ticks=%d\\n\", n)` where \`n\` is your count."],
    keyTakeaway: "Server streaming is one request and many responses. The server sends messages until it returns `nil`.",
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
    explanationMarkdown: `# Client streaming

Client streaming is many requests and one response. The client sends a stream of chunks. A chunk is one piece of data. The client then calls \`CloseAndRecv()\`. CloseAndRecv closes the sending side. It then receives one summary response from the server.

## When to use client streaming

Use client streaming for file uploads. Use it for telemetry batches. Telemetry is data a system sends about itself. A batch is a group sent together. Use it for IoT sensor ingestion. IoT means Internet of Things devices. Ingestion means receiving and storing data.`,
    exercise: `Send \`10\`, \`20\`, and \`30\` into a channel. Add the values. Print the sum \`60\`.

1. Send \`10\`, \`20\`, and \`30\` into a channel.
2. Close the channel.
3. Add all values you receive.
4. Print \`summary: 60\`.`,
    hints: ["Send on a channel. Close the channel after the last send.", "Add every value you receive from the channel.", "Write `close(in)`. Then add each value with `total += v`."],
    keyTakeaway: "Client streaming is many requests and one response. The client calls `CloseAndRecv()` to get the summary.",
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
    explanationMarkdown: `# Bidirectional streaming

Bidirectional streaming means both sides send and receive at the same time. Bidirectional means in two directions. The client reads and writes. The server reads and writes. They do this at the same time.

The client and server run on separate goroutines. A goroutine is a piece of work that runs at the same time as other work. Both sides use one HTTP/2 stream. A stream is a flow of messages. One HTTP/2 stream carries messages in both directions.`,
    exercise: `Write a server goroutine that echoes each message back. Prefix each reply with \`"pong:"\`.

1. Create \`reqCh\` for requests and \`respCh\` for responses.
2. Start a goroutine. In it, read \`reqCh\` and send \`"pong:" + m\` on \`respCh\`.
3. Send \`"hi"\` on \`reqCh\`. Close \`reqCh\`.
4. Print the value from \`respCh\`.`,
    hints: ["Use two channels: `reqCh` and `respCh`.", "Run the echo code in a goroutine. Close `respCh` when `reqCh` closes.", "Write `respCh <- \"pong:\" + m`."],
    keyTakeaway: "Bidirectional streaming uses separate goroutines for reading and writing over one HTTP/2 stream.",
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
    explanationMarkdown: `# gRPC clients

A \`grpc.ClientConn\` is the client connection object. You create it with \`grpc.NewClient\`. It manages HTTP/2 connections. It sends keepalives. A keepalive is a small message that keeps a connection open. It also reconnects automatically if the connection drops.

## How to use a ClientConn

Create one \`ClientConn\` per target service. A target service is the server you call. Reuse that one connection across goroutines. A goroutine is a piece of work that runs at the same time as other work. Do not create a new connection for each request.`,
    exercise: `Write a struct that holds a connection target. Print \`connected: billing:50051\`.

1. Define \`ClientConn\` with a \`Target\` string field.
2. Set \`Target\` to \`"billing:50051"\`.
3. Print \`connected:\` and the target.`,
    hints: ["Store the target address in a `Target` field on `ClientConn`.", "Create one `ClientConn` value and reuse it.", "Write `conn := &ClientConn{Target: \"billing:50051\"}`."],
    keyTakeaway: "Create one `grpc.ClientConn` per target service and reuse it. Do not dial a new connection for each request.",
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
    explanationMarkdown: `# gRPC servers

Embed \`pb.Unimplemented<Service>Server\` in your server struct. Embed means include one type inside another type without a field name. Replace \`<Service>\` with your service name.

The generated server has one method for each RPC. If you add a new RPC to the \`.proto\` file later, old server code still compiles. New methods return an unimplemented error by default. This keeps your code forward-compatible. Forward-compatible means new versions do not break old code.`,
    exercise: `Embed \`UnimplementedAuthServer\` in \`AuthServer\`. Write your own \`Login()\` method.

1. Define \`UnimplementedAuthServer\` with \`Login()\` that returns \`"unimplemented"\`.
2. Define \`AuthServer\` with \`UnimplementedAuthServer\` embedded in it.
3. Write \`Login()\` on \`AuthServer\`. Return \`"token-ok"\`.
4. Call \`Login()\` and print the result.`,
    hints: ["Embed `UnimplementedAuthServer` with no field name.", "Write your own `Login() string` method on `AuthServer`. Your method replaces the embedded one.", "Write `type AuthServer struct{ UnimplementedAuthServer }`."],
    keyTakeaway: "Embed `Unimplemented...Server` in your server struct. New RPCs then stay forward-compatible when the `.proto` file grows.",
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
    explanationMarkdown: `# Authentication

gRPC has two ways to check identity. Identity means who is calling.

Transport-level TLS/mTLS uses \`credentials.NewTLS\`. TLS encrypts data on the network. mTLS means both sides present certificates. A certificate proves identity. Use mTLS to check service identity. Service identity means which service is calling.

Per-RPC bearer tokens use \`credentials.PerRPCCredentials\` or \`authorization\` metadata. Per-RPC means on each call. A bearer token is a string the caller sends to prove who they are. Metadata is extra data sent with a call, such as headers. Use bearer tokens to check user identity.`,
    exercise: `Check a bearer token in a metadata map. Print \`authed=true\` if the token matches.

1. Create a map with key \`"authorization"\` and value \`"Bearer secret"\`.
2. Compare the value to \`"Bearer secret"\`.
3. Print \`authed=true\` or \`authed=false\`.`,
    hints: ["Read the `\"authorization\"` key from the map.", "Compare it to `\"Bearer secret\"`.", "Write `md[\"authorization\"] == \"Bearer secret\"`."],
    keyTakeaway: "Use mTLS to check service identity. Use a per-RPC bearer token to check user identity.",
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
    explanationMarkdown: `# Interceptors

An interceptor is code that runs around each call. It is like HTTP middleware. Middleware is code that runs before or after a handler.

Interceptors wrap unary calls. A unary call is one request and one response. They also wrap streaming calls. Streaming means a flow of messages.

## What interceptors do

Use interceptors for logging. Use them for metrics. Metrics are counts and measurements. Use them for auth. Auth means checking identity and permission. Use them for panic recovery. Panic recovery means stopping a crash and returning an error instead.

Use \`grpc.UnaryInterceptor\` for unary calls. Use \`grpc.StreamInterceptor\` for streaming calls.`,
    exercise: `Write a function \`withLog\` that wraps a call. Print the method name before you run the wrapped call.

1. Accept a method name and a \`next\` function.
2. Print \`rpc:\` and the method name.
3. Call \`next()\` and return its result.`,
    hints: ["Print the method name first. Then call `next()`.", "Write `fmt.Println(\"rpc:\", method)` before the return.", "Write `return next()`."],
    keyTakeaway: "Use `grpc.UnaryInterceptor` and `grpc.StreamInterceptor` to add logging, auth, and tracing to every call.",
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
    explanationMarkdown: `# Error handling

gRPC returns errors with a status code and a message. A status code is a set value that says what went wrong. Canonical means standard and shared by all gRPC clients.

Common codes are \`codes.InvalidArgument\`, \`codes.NotFound\`, \`codes.PermissionDenied\`, and \`codes.Unavailable\`. InvalidArgument means the input was wrong. NotFound means the thing does not exist. PermissionDenied means the caller may not do this. Unavailable means the service cannot be reached now.

Create an error with \`status.Error(code, msg)\`. \`code\` is the status code. \`msg\` is a short text message.

## How clients use status codes

Return \`Unavailable\` when a retry may work. Return \`InvalidArgument\` when the input is wrong and a retry will fail the same way.`,
    exercise: `Write a \`StatusError\` type. Print \`NotFound: user missing\`.

1. Define \`StatusError\` with \`Code\` and \`Msg\` string fields.
2. Write \`Error()\` on \`StatusError\`. Return \`Code + \": \" + Msg\`.
3. Print \`StatusError{Code: \"NotFound\", Msg: \"user missing\"}\`.`,
    hints: ["Define a struct with `Code` and `Msg` fields.", "Write an `Error() string` method on `StatusError`.", "Write `func (e StatusError) Error() string { return e.Code + \": \" + e.Msg }`."],
    keyTakeaway: "Return standard `codes.*` errors with `status.Error(code, msg)`. Clients retry on `Unavailable` and fail on `InvalidArgument`.",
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
    explanationMarkdown: `# Deadlines

A deadline is the latest time work must finish by. You set a deadline with \`context.WithTimeout\`. A context carries the deadline through your code.

gRPC sends the deadline over HTTP/2 automatically. It uses the \`grpc-timeout\` header. A header is data sent with a request. The server receives the deadline. If the client's time budget expires, the server stops the work. Budget means the time allowed. Expires means the time runs out.`,
    exercise: `Create a context with a 50ms timeout. Check if it has a deadline. Print \`deadline_set=true\`.

1. Create the context with \`context.WithTimeout\` and \`50*time.Millisecond\`.
2. Call \`defer cancel()\`.
3. Check \`ctx.Deadline()\`. Print the result.`,
    hints: ["Use `context.WithTimeout` with `50*time.Millisecond`.", "Call `ctx.Deadline()` and check the second return value.", "Write `_, ok := ctx.Deadline()`."],
    keyTakeaway: "gRPC sends `context` deadlines over HTTP/2 automatically. The server stops work when the deadline expires.",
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
    explanationMarkdown: `# Metadata

Metadata is extra data sent with a gRPC call. It works like HTTP/2 headers. A header is data sent with a request. Use metadata for request IDs, tenant IDs, and auth tokens. A request ID identifies one call. A tenant ID identifies one customer group. An auth token proves identity.

In Go, metadata is \`metadata.MD\`. It is a \`map[string][]string\`. A map connects keys to values. Each key holds a list of strings.

## How to write metadata keys

Write metadata keys in lowercase ASCII. ASCII is a standard set of characters. Lowercase means small letters only. For example, write \`x-request-id\`.`,
    exercise: `Read \`"x-tenant-id"\` from a metadata map. Print \`acme\`.

1. Create a \`map[string][]string\` with key \`"x-tenant-id"\` and value \`"acme"\`.
2. Read the first value for that key.
3. Print the value.`,
    hints: ["Use `map[string][]string` for the metadata map.", "Each key holds a list. Read index `0` to get the first value.", "Write `fmt.Println(md[\"x-tenant-id\"][0])`."],
    keyTakeaway: "Metadata is `map[string][]string`. Write keys in lowercase ASCII, such as `x-request-id`.",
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
    explanationMarkdown: `# gRPC load balancing

Load balancing means spreading calls across more than one server. A load balancer is a tool that spreads the calls.

gRPC sends all requests over one long-lived HTTP/2 TCP connection. Long-lived means the connection stays open a long time. Multiplexes means it sends many requests over that one connection at the same time.

An L4 load balancer works at the TCP level. L4 means layer 4, the transport layer. It sees the connection, not the requests inside it. It pins traffic to one pod. A pod is one running copy of a service. Pin means send all traffic to that one place. So one pod gets all the work.

## How to balance gRPC calls

Use client-side round-robin. Client-side means the client picks the server. Round-robin means take turns in order: first server, second server, third server, then back to the first.

Or use an L7 proxy, such as Envoy or Linkerd. L7 means layer 7, the application layer. An L7 proxy sees each request. It can send each request to a different server.`,
    exercise: `Write a round-robin balancer for 3 backends. Print the 3 backends in order.

1. Create a list with \`"b1"\`, \`"b2"\`, and \`"b3"\`.
2. Loop 3 times. Use \`i % len(backends)\` to pick the next backend.
3. Print each backend with a space after it.`,
    hints: ["Use `i % len(backends)` to wrap back to the first backend.", "Print `b1`, `b2`, and `b3` in that order.", "Write `backends[i%len(backends)]`."],
    keyTakeaway: "An L4 load balancer pins gRPC traffic to one pod. Use client-side `round_robin` or an L7 proxy instead.",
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
