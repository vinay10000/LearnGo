import type { Lesson } from "@/types/curriculum";

export const MODULE_20_LESSONS: Lesson[] = [
  {
    id: "20-01",
    moduleId: "20-http-and-networking",
    title: "HTTP Fundamentals",
    slug: "http-fundamentals",
    explanationMarkdown: `# HTTP Fundamentals

HTTP is the protocol a client uses to ask a server for something and a server uses to answer. A request has a method, a path, a version, headers, and maybe a body. A response has a status line, headers, and a body. A header is a name and value pair that gives extra information. Every type in \`net/http\` describes one of those two messages.

| Piece | Travels in | Example |
| :--- | :--- | :--- |
| Method | request | \`GET\` |
| Path | request | \`/hello\` |
| Headers | both | \`Content-Type: application/json\` |
| Body | both | \`{"name":"go"}\` |
| Status code | response | \`200\` |

\`\`\`go
req := httptest.NewRequest("GET", "/hello", nil)

fmt.Println(req.Method)   // GET
fmt.Println(req.URL.Path) // /hello
\`\`\`

## What a request is

Your handler receives a request that is already parsed. The raw bytes are already read and split for you. \`http.Request\` is a struct. A struct is a group of named fields. You read \`Method\`, \`URL\`, \`Header\`, and \`Body\` as fields. You do not split the request line by hand.

\`httptest.NewRequest\` builds a valid \`*http.Request\` in memory. In memory means in your program, not over a network. You need no socket, no port, and no cleanup. A socket is a network connection. A port is a number that identifies a service on a machine.

## What a response is

A handler does not return a value. It writes into an \`http.ResponseWriter\`. The writer records the status code first. It records the headers next. It records the body bytes last.

\`httptest.NewRecorder\` provides the same interface. It keeps the status code, headers, and body so you can inspect them after the handler runs. Use this pattern in tests: build a request, serve it into a recorder, print what came out.

> **Why it matters:** many Go HTTP bugs mix up these two structs. You set a header on the request when you meant the response. You read \`req.URL.Path\` when you wanted a value from the query string. Know which side owns each field.

## HTTP has no memory between requests

HTTP keeps no memory between requests. The server does not know that request two came from the same browser as request one. If you need continuity, you must carry it yourself. Carry it with a cookie, a token, or a session ID. A cookie is a small value the client sends back on later requests. A token is a string that proves identity. A session ID is a string that names data stored on the server.

Cookies exist because HTTP forgets. Sessions exist because cookies are small and readable. Rate limiting exists because each request looks new.

## HTTP versions

You will see HTTP/1.1, HTTP/2, and HTTP/3 in logs. \`net/http\` handles all three behind the same handler interface. Your code does not branch on the version unless you do something unusual with connection reuse. Write the handler. Let the transport handle the wire format.`,
    exercise: `Build a request in memory for method \`GET\` and path \`/hello\`. Print the method and the path on one line, separated by a space.

1. Import \`net/http/httptest\`.
2. Create the request with \`httptest.NewRequest("GET", "/hello", nil)\`. The \`nil\` body is fine for a GET.
3. Print \`req.Method\` and \`req.URL.Path\` with a single \`fmt.Println\` call.

\`\`\`
Expected output:
GET /hello
\`\`\``,
    hints: [
      "Use `httptest.NewRequest` to build the request in memory.",
      "Call `httptest.NewRequest(\"GET\", \"/hello\", nil)`, then read `req.Method` and `req.URL.Path`.",
      "Print both values in one call: `fmt.Println(req.Method, req.URL.Path)`.",
    ],
    keyTakeaway:
      "Use `http.Request` for the request and `http.ResponseWriter` for the response. Build requests with `httptest.NewRequest` and capture replies with `httptest.NewRecorder`.",
    starterCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	req := httptest.NewRequest("GET", "/hello", nil)
	fmt.Println(req.Method, req.URL.Path)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	req := httptest.NewRequest("GET", "/hello", nil)
	fmt.Println(req.Method, req.URL.Path)
}
`,
    tests: [{ id: "t1", description: "Prints GET /hello", type: "stdout_exact", expected: "GET /hello" }],
  },
  {
    id: "20-02",
    moduleId: "20-http-and-networking",
    title: "HTTP methods",
    slug: "http-methods",
    explanationMarkdown: `# HTTP methods\n\nAn HTTP method tells the server what action the client wants. Common methods are GET, POST, PUT, PATCH, and DELETE.\n\n## How to use HTTP methods\n\nUse the \`http.MethodGet\`, \`http.MethodPost\`, \`http.MethodPut\`, \`http.MethodPatch\`, and \`http.MethodDelete\` constants. Do not use raw string literals like \`"GET"\` or \`"POST"\`. A constant is a fixed value with a name.`,
    exercise: `Write a handler that checks the HTTP method.\n\n1. Check \`r.Method != http.MethodPost\`.\n2. If the method is not POST, return \`405 Method Not Allowed\` with \`http.StatusMethodNotAllowed\` and return.\n3. Otherwise, return \`201 Created\` with \`http.StatusCreated\`.\n4. Send a POST request and print the status code.`,
    hints: ["Use `http.MethodPost` to check the method. Use `http.StatusMethodNotAllowed` and `http.StatusCreated` for the status codes.", "Compare `r.Method` to `http.MethodPost`. If it is not POST, write the 405 status. Otherwise, write the 201 status.", "Use `if r.Method != http.MethodPost { w.WriteHeader(http.StatusMethodNotAllowed); return }`."],
    keyTakeaway: "Use `http.Method*` constants for methods, and return `405 Method Not Allowed` for a method the handler does not support.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		w.WriteHeader(http.StatusCreated)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/items", nil))
	fmt.Println(rec.Code)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		w.WriteHeader(http.StatusCreated)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/items", nil))
	fmt.Println(rec.Code)
}
`,
    tests: [{ id: "t1", description: "Prints 201", type: "stdout_exact", expected: "201" }],
  },
  {
    id: "20-03",
    moduleId: "20-http-and-networking",
    title: "HTTP status codes",
    slug: "http-status-codes",
    explanationMarkdown: `# HTTP status codes\n\nAn HTTP status code is a number the server sends to say the result of a request. \`net/http\` exports a named constant for every standard status code. Use the constant name, not the number.\n\n## Status codes to know\n\n\`http.StatusOK\` is 200. \`http.StatusBadRequest\` is 400. \`http.StatusUnauthorized\` is 401. \`http.StatusNotFound\` is 404. \`http.StatusInternalServerError\` is 500.\n\n## How to get the text for a code\n\nUse \`http.StatusText(code)\` to get the standard text for a status code. For example, \`http.StatusText(http.StatusTooManyRequests)\` returns \`"Too Many Requests"\`.`,
    exercise: `Print the standard text for the status code \`http.StatusTooManyRequests\`.\n\n1. Call \`http.StatusText\` with \`http.StatusTooManyRequests\`.\n2. Print the result with \`fmt.Println\`.`,
    hints: ["Use `http.StatusText` to get the standard text for a status code.", "Pass `http.StatusTooManyRequests` to `http.StatusText`.", "Print it with `fmt.Println(http.StatusText(http.StatusTooManyRequests))`."],
    keyTakeaway: "Use `http.Status*` constants instead of numbers, and use `http.StatusText` to get the standard text for a code.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
)

func main() {
	fmt.Println(http.StatusText(http.StatusTooManyRequests))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
)

func main() {
	fmt.Println(http.StatusText(http.StatusTooManyRequests))
}
`,
    tests: [{ id: "t1", description: "Prints Too Many Requests", type: "stdout_exact", expected: "Too Many Requests" }],
  },
  {
    id: "20-04",
    moduleId: "20-http-and-networking",
    title: "HTTP headers",
    slug: "http-headers",
    explanationMarkdown: `# HTTP headers\n\nAn HTTP header is a name and value pair that gives extra information about a request or a response. You set a response header with \`w.Header().Set(name, value)\`.\n\n## Common mistake\n\nYou must call \`w.Header().Set("Content-Type", "application/json")\` before \`w.WriteHeader\` or \`w.Write\`. Writing the body sends the headers at once. Header changes after that point do not reach the client.`,
    exercise: `Set the \`Content-Type\` header to \`application/json\` and print it.\n\n1. Create a recorder with \`httptest.NewRecorder()\`.\n2. Call \`rec.Header().Set("Content-Type", "application/json")\` before you write a status code.\n3. Print \`rec.Header().Get("Content-Type")\`.`,
    hints: ["Use `Header().Set` to set a header. Use `Header().Get` to read a header.", "Set the header before you call `WriteHeader` or `Write`.", "Use `rec.Header().Set(\"Content-Type\", \"application/json\")` and then print `rec.Header().Get(\"Content-Type\")`."],
    keyTakeaway: "Set response headers before you call `w.WriteHeader` or `w.Write`, because writing sends the headers at once.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	rec := httptest.NewRecorder()
	rec.Header().Set("Content-Type", "application/json")
	rec.WriteHeader(http.StatusOK)
	fmt.Println(rec.Header().Get("Content-Type"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	rec := httptest.NewRecorder()
	rec.Header().Set("Content-Type", "application/json")
	rec.WriteHeader(http.StatusOK)
	fmt.Println(rec.Header().Get("Content-Type"))
}
`,
    tests: [{ id: "t1", description: "Prints application/json", type: "stdout_exact", expected: "application/json" }],
  },
  {
    id: "20-05",
    moduleId: "20-http-and-networking",
    title: "HTTP requests and responses",
    slug: "http-requests-and-responses",
    explanationMarkdown: `# HTTP requests and responses\n\nA handler reads a request and writes a response. The request body is in \`r.Body\`. The response goes to an \`http.ResponseWriter\`. JSON is a text format for data, written as key and value pairs.\n\n## How to read a JSON request body\n\nRead JSON from \`r.Body\` with a decoder from \`encoding/json\`. You write the decoded data into a struct. A cap limits how many bytes you read. Use \`http.MaxBytesReader\` to cap the body size when the body comes from a caller you do not trust. This protects memory.`,
    exercise: `Write a handler that reads a JSON request body and writes a greeting.\n\n1. Send a request with body \`{"name":"go"}\` to the handler.\n2. Decode \`r.Body\` into a struct with a \`Name\` string field.\n3. Write \`"hello "\` plus the name to the response writer.`,
    hints: ["Use `json.NewDecoder(r.Body).Decode(&in)` to read JSON from the request body.", "Decode into a struct with a `Name` field, then write the greeting to `w`.", "Write `\"hello \" + in.Name` with `fmt.Fprint(w, \"hello \"+in.Name)`."],
    keyTakeaway: "Read JSON from `r.Body` and write the response to `http.ResponseWriter`. Use `http.MaxBytesReader` to cap a body you do not trust and protect memory.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var in struct{ Name string }
		_ = json.NewDecoder(r.Body).Decode(&in)
		fmt.Fprint(w, "hello "+in.Name)
	})
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("POST", "/", strings.NewReader(\`{"name":"go"}\`))
	h.ServeHTTP(rec, req)
	fmt.Println(rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var in struct{ Name string }
		_ = json.NewDecoder(r.Body).Decode(&in)
		fmt.Fprint(w, "hello "+in.Name)
	})
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("POST", "/", strings.NewReader(\`{"name":"go"}\`))
	h.ServeHTTP(rec, req)
	fmt.Println(rec.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints hello go", type: "stdout_exact", expected: "hello go" }],
  },
  {
    id: "20-06",
    moduleId: "20-http-and-networking",
    title: "HTTP clients",
    slug: "http-clients",
    explanationMarkdown: `# HTTP clients\n\nAn HTTP client sends requests and reads responses. \`http.DefaultClient\` is the shared client that Go provides.\n\n## Common mistake\n\nDo not use \`http.DefaultClient\` in production code. It has no timeout. \`Timeout: 0\` means wait forever.\n\n## How to create a client\n\nCreate your own client, for example \`&http.Client{Timeout: 10 * time.Second}\`. Reuse the same client. Reuse lets TCP connections stay open and be shared. TCP is the protocol under HTTP that carries a stream of bytes. Always close the response body with \`defer resp.Body.Close()\`.`,
    exercise: `Create a custom client with a 5 second timeout and use it to get a response from a test server.\n\n1. Start a test server with \`httptest.NewServer\` and close it with \`defer srv.Close()\`.\n2. Create \`client := &http.Client{Timeout: 5 * time.Second}\`.\n3. Send the request with \`client.Get(srv.URL)\`.\n4. Close the body with \`defer resp.Body.Close()\`. Read the body and print it.`,
    hints: ["Use `httptest.NewServer` for the test server and `&http.Client{Timeout: ...}` for a client with a timeout.", "Start `srv := httptest.NewServer(...)`, add `defer srv.Close()`, and create `client := &http.Client{Timeout: 5 * time.Second}`.", "Send with `client.Get(srv.URL)` and always add `defer resp.Body.Close()`."],
    keyTakeaway: "Set `Timeout` on your own `http.Client`, reuse that client, and always call `defer resp.Body.Close()`.",
    starterCode: `package main

import (
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"time"
)

func main() {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("client-ok"))
	}))
	defer srv.Close()

	client := &http.Client{Timeout: 5 * time.Second}
	resp, _ := client.Get(srv.URL)
	defer resp.Body.Close()
	b, _ := io.ReadAll(resp.Body)
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"time"
)

func main() {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("client-ok"))
	}))
	defer srv.Close()

	client := &http.Client{Timeout: 5 * time.Second}
	resp, _ := client.Get(srv.URL)
	defer resp.Body.Close()
	b, _ := io.ReadAll(resp.Body)
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints client-ok", type: "stdout_exact", expected: "client-ok" }],
  },
  {
    id: "20-07",
    moduleId: "20-http-and-networking",
    title: "HTTP servers",
    slug: "http-servers",
    explanationMarkdown: `# HTTP servers\n\nAn HTTP server listens for requests and calls your handler for each one. Configure it with an \`http.Server\` struct, not with defaults.\n\n## How to configure a server\n\nWrite \`&http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second}\`. \`Addr\` is the address to listen on. \`Handler\` is the handler that answers requests. \`ReadHeaderTimeout\` limits how long the server waits to read request headers.\n\nThis protects against Slowloris attacks. A Slowloris attack sends headers very slowly to hold connections open. The explicit server also lets you use graceful shutdown with \`srv.Shutdown(ctx)\`. Graceful shutdown means the server finishes current requests before it stops.`,
    exercise: `Create an \`http.Server\` struct with a \`ReadHeaderTimeout\`.\n\n1. Create \`srv\` as an \`&http.Server{}\` with \`Addr: ":8080"\` and \`ReadHeaderTimeout: 5 * time.Second\`.\n2. Print the address and whether \`ReadHeaderTimeout\` is greater than 0.`,
    hints: ["Set `Addr`, `Handler`, and `ReadHeaderTimeout` on the `&http.Server{}` struct.", "Set `ReadHeaderTimeout` to `5 * time.Second` and check that it is greater than 0.", "Print the result with `fmt.Printf(\"addr=%s configured=%v\\n\", srv.Addr, srv.ReadHeaderTimeout > 0)`."],
    keyTakeaway: "Configure `Addr`, `Handler`, and `ReadHeaderTimeout` on `http.Server`, and use `srv.Shutdown(ctx)` for graceful shutdown.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"time"
)

func main() {
	srv := &http.Server{
		Addr:              ":8080",
		ReadHeaderTimeout: 5 * time.Second,
	}
	fmt.Printf("addr=%s configured=%v\\n", srv.Addr, srv.ReadHeaderTimeout > 0)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"time"
)

func main() {
	srv := &http.Server{
		Addr:              ":8080",
		ReadHeaderTimeout: 5 * time.Second,
	}
	fmt.Printf("addr=%s configured=%v\\n", srv.Addr, srv.ReadHeaderTimeout > 0)
}
`,
    tests: [{ id: "t1", description: "Prints addr=:8080 configured=true", type: "stdout_exact", expected: "addr=:8080 configured=true" }],
  },
  {
    id: "20-08",
    moduleId: "20-http-and-networking",
    title: "net/http",
    slug: "net-http-pkg",
    explanationMarkdown: `# net/http\n\n\`net/http\` is the Go package for HTTP servers and clients. Its core interface is \`http.Handler\`. An interface is a set of methods a type must provide. \`http.Handler\` has one method: \`ServeHTTP(ResponseWriter, *Request)\`.\n\n## How to use http.HandlerFunc\n\n\`http.HandlerFunc\` turns an ordinary function into an \`http.Handler\`. Write a function with the same inputs as \`ServeHTTP\`. Wrap the function with \`http.HandlerFunc\`. You can then use it where an \`http.Handler\` is needed, such as a router, middleware, or a server. Middleware is code that runs before or after a handler.`,
    exercise: `Wrap a function with \`http.HandlerFunc\` and serve a test request.\n\n1. Write a function that writes \`"handler-ok"\` to the response.\n2. Wrap the function with \`http.HandlerFunc\` and store it in a \`http.Handler\` variable.\n3. Serve a test request into a recorder and print the body.`,
    hints: ["Use `http.HandlerFunc` to turn a function into an `http.Handler`.", "Write the function, wrap it, and call `ServeHTTP` on the handler.", "Use `http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { ... })` and then call `.ServeHTTP(rec, req)`."],
    keyTakeaway: "`http.Handler` with its `ServeHTTP` method is the interface that routers, middleware, and servers use in Go.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	var h http.Handler = http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("handler-ok"))
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	var h http.Handler = http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("handler-ok"))
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints handler-ok", type: "stdout_exact", expected: "handler-ok" }],
  },
  {
    id: "20-09",
    moduleId: "20-http-and-networking",
    title: "Routing",
    slug: "routing",
    explanationMarkdown: `# Routing\n\nRouting means choosing which handler runs for each request. \`http.ServeMux\` is the built-in router in \`net/http\`. It matches a method and a path.\n\n## How to use method matching\n\nSince Go 1.22, \`http.ServeMux\` supports HTTP method matching. Write a pattern such as \`"GET /users/{id}"\`. The pattern matches only GET requests to a path like \`/users/42\`. Inside the handler, read the wildcard value with \`r.PathValue("id")\`. A wildcard is the part in braces, such as \`{id}\`.`,
    exercise: `Register a method pattern on a mux and test two methods.\n\n1. Create a mux with \`http.NewServeMux()\`.\n2. Register \`"GET /items"\` with \`mux.HandleFunc\`. The handler writes status \`200\`.\n3. Send a GET request to \`/items\` and a POST request to \`/items\`. Print both status codes.`,
    hints: ["Use `http.NewServeMux()` for the mux and `mux.HandleFunc` with a method pattern.", "Register `mux.HandleFunc(\"GET /items\", ...)` and test both GET and POST requests.", "Serve each request with `mux.ServeHTTP` and print `r1.Code` and `r2.Code`."],
    keyTakeaway: "Since Go 1.22, `http.ServeMux` matches methods and path parameters, so you do not need an external router for them.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /items", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	r1 := httptest.NewRecorder()
	mux.ServeHTTP(r1, httptest.NewRequest("GET", "/items", nil))
	r2 := httptest.NewRecorder()
	mux.ServeHTTP(r2, httptest.NewRequest("POST", "/items", nil))
	fmt.Println(r1.Code, r2.Code)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /items", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	r1 := httptest.NewRecorder()
	mux.ServeHTTP(r1, httptest.NewRequest("GET", "/items", nil))
	r2 := httptest.NewRecorder()
	mux.ServeHTTP(r2, httptest.NewRequest("POST", "/items", nil))
	fmt.Println(r1.Code, r2.Code)
}
`,
    tests: [{ id: "t1", description: "Prints 200 405", type: "stdout_exact", expected: "200 405" }],
  },
  {
    id: "20-10",
    moduleId: "20-http-and-networking",
    title: "Middleware",
    slug: "middleware",
    explanationMarkdown: `# Middleware\n\nMiddleware is code that wraps a handler. It runs before or after the handler. Use middleware to add logging, auth, metrics, or panic recovery. Auth means checking who the caller is.\n\n## How to write middleware\n\nIn Go, middleware is a function with type \`func(http.Handler) http.Handler\`. It takes the next handler. It returns a new handler. The new handler does its own work. It then calls \`next.ServeHTTP(w, r)\` to run the next handler downstream.`,
    exercise: `Write middleware that sets a header, then check the header.\n\n1. Write \`withHeader(next http.Handler) http.Handler\`.\n2. Return a handler that sets \`X-Powered-By\` to \`Go\`, then calls \`next.ServeHTTP(w, r)\`.\n3. Wrap an empty handler with \`withHeader\`, serve a request, and print \`rec.Header().Get("X-Powered-By")\`.`,
    hints: ["Middleware takes a `next http.Handler` and returns an `http.Handler`.", "Set the header first, then call `next.ServeHTTP(w, r)`.", "Return `http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { ... next.ServeHTTP(w, r) })` and check `rec.Header().Get(\"X-Powered-By\")`."],
    keyTakeaway: "Write middleware as `func(http.Handler) http.Handler`, do your work, then call the next handler.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func withHeader(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Powered-By", "Go")
		next.ServeHTTP(w, r)
	})
}

func main() {
	h := withHeader(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {}))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Header().Get("X-Powered-By"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func withHeader(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Powered-By", "Go")
		next.ServeHTTP(w, r)
	})
}

func main() {
	h := withHeader(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {}))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Header().Get("X-Powered-By"))
}
`,
    tests: [{ id: "t1", description: "Prints Go", type: "stdout_exact", expected: "Go" }],
  },
  {
    id: "20-11",
    moduleId: "20-http-and-networking",
    title: "Request validation",
    slug: "request-validation",
    explanationMarkdown: `# Request validation\n\nRequest validation means checking decoded request data before you use it. A decoded struct is a Go struct filled from JSON.\n\n## How to validate a request\n\nCheck the struct in the handler, at once. The handler boundary is where request data first enters your code. Return \`400 Bad Request\` for bad input. You can also return \`422 Unprocessable Entity\` for input that is well-formed but not valid. Send a clear JSON error message in the response.`,
    exercise: `Write a handler that returns \`400\` when the email is empty.\n\n1. Decode the JSON body into a struct with an \`Email\` string field.\n2. Check \`if in.Email == ""\`. If true, write \`http.StatusBadRequest\` and return.\n3. Print the status code from the recorder.`,
    hints: ["Decode the body into a struct, then check the field you need.", "Write `http.StatusBadRequest` when the check fails, and return at once.", "Use `if in.Email == \"\" { w.WriteHeader(http.StatusBadRequest); return }` and print `rec.Code`."],
    keyTakeaway: "Check decoded request data in the handler and return `400 Bad Request` before you pass the data on.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var in struct{ Email string }
		_ = json.NewDecoder(r.Body).Decode(&in)
		if in.Email == "" {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("POST", "/", strings.NewReader("{}")))
	fmt.Println(rec.Code)
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var in struct{ Email string }
		_ = json.NewDecoder(r.Body).Decode(&in)
		if in.Email == "" {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("POST", "/", strings.NewReader("{}")))
	fmt.Println(rec.Code)
}
`,
    tests: [{ id: "t1", description: "Prints 400", type: "stdout_exact", expected: "400" }],
  },
  {
    id: "20-12",
    moduleId: "20-http-and-networking",
    title: "Query parameters",
    slug: "query-parameters",
    explanationMarkdown: `# Query parameters\n\nA query parameter is a name and value pair after \`?\` in a URL. For example, in \`/search?page=3\`, the name is \`page\` and the value is \`3\`.\n\n## How to read a query parameter\n\nUse \`r.URL.Query().Get("key")\` to read one parameter. \`Query()\` parses the part after \`?\`. \`Get("key")\` returns the value for that name.`,
    exercise: `Read the \`page\` query parameter from a URL.\n\n1. Create a request for \`/search?page=3\` with \`httptest.NewRequest\`.\n2. Read the value with \`req.URL.Query().Get("page")\`.\n3. Print \`"page:"\` and the value.`,
    hints: ["Use `URL.Query().Get(name)` to read a query parameter by name.", "Create a request for `\"/search?page=3\"` and read the `\"page\"` value.", "Print it with `fmt.Println(\"page:\", req.URL.Query().Get(\"page\"))`."],
    keyTakeaway: "Use `r.URL.Query().Get(key)` to read a query parameter. It returns `\"\"` when the parameter is absent.",
    starterCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	req := httptest.NewRequest("GET", "/search?page=3", nil)
	fmt.Println("page:", req.URL.Query().Get("page"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	req := httptest.NewRequest("GET", "/search?page=3", nil)
	fmt.Println("page:", req.URL.Query().Get("page"))
}
`,
    tests: [{ id: "t1", description: "Prints page: 3", type: "stdout_exact", expected: "page: 3" }],
  },
  {
    id: "20-13",
    moduleId: "20-http-and-networking",
    title: "Path parameters",
    slug: "path-parameters",
    explanationMarkdown: `# Path parameters\n\nA path parameter is a named part of a URL path. For example, in \`/users/{id}\`, \`{id}\` is a wildcard. It matches one part of the path.\n\n## How to read a path parameter\n\nIn Go 1.22 and later, \`http.ServeMux\` matches named wildcards. Read the matched value with \`r.PathValue("id")\`.\n\nFor a request to \`/users/42\`, \`r.PathValue("id")\` returns \`"42"\`.`,
    exercise: `Register a route with a path parameter and print its value.\n\n1. Create a mux and register \`"GET /users/{id}"\` with \`mux.HandleFunc\`.\n2. In the handler, write \`r.PathValue("id")\` to the response.\n3. Send a GET request to \`/users/42\` and print \`"id:"\` plus the body.`,
    hints: ["Register the pattern with the wildcard name in braces, such as `{id}`.", "Use `mux.HandleFunc(\"GET /users/{id}\", ...)` and read the value in the handler.", "Call `r.PathValue(\"id\")` and write it with `fmt.Fprint(w, r.PathValue(\"id\"))`."],
    keyTakeaway: "Register a pattern with `{name}` on `http.ServeMux`, then read the value with `r.PathValue(\"name\")`.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, r.PathValue("id"))
	})
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest("GET", "/users/42", nil))
	fmt.Println("id:", rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, r.PathValue("id"))
	})
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest("GET", "/users/42", nil))
	fmt.Println("id:", rec.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints id: 42", type: "stdout_exact", expected: "id: 42" }],
  },
  {
    id: "20-14",
    moduleId: "20-http-and-networking",
    title: "Cookies",
    slug: "cookies",
    explanationMarkdown: `# Cookies\n\nA cookie is a small name and value pair that the server asks the client to store and send back on later requests.\n\n## How to set and read a cookie\n\nSet a cookie with \`http.SetCookie(w, &http.Cookie{...})\`. Read a cookie with \`r.Cookie("name")\`.\n\nFor session cookies, always set \`HttpOnly: true\`, \`Secure: true\`, and \`SameSite: http.SameSiteLaxMode\`. \`HttpOnly\` stops browser scripts from reading the cookie. \`Secure\` sends the cookie only over HTTPS. \`SameSite\` limits when the browser sends the cookie with cross-site requests.`,
    exercise: `Set an \`HttpOnly\` cookie and print the \`Set-Cookie\` header.\n\n1. Create a recorder with \`httptest.NewRecorder()\`.\n2. Call \`http.SetCookie\` with name \`sid\`, value \`abc\`, and \`HttpOnly: true\`.\n3. Print \`rec.Header().Get("Set-Cookie")\`.`,
    hints: ["Use `http.SetCookie` with an `&http.Cookie{...}` struct.", "Set `Name`, `Value`, and `HttpOnly: true` on the cookie.", "Use `http.SetCookie(rec, &http.Cookie{Name: \"sid\", Value: \"abc\", HttpOnly: true})` and print `rec.Header().Get(\"Set-Cookie\")`."],
    keyTakeaway: "Set cookies with `http.SetCookie`, read them with `r.Cookie`, and set `HttpOnly`, `Secure`, and `SameSite` on session and authentication cookies.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	rec := httptest.NewRecorder()
	http.SetCookie(rec, &http.Cookie{Name: "sid", Value: "abc", HttpOnly: true})
	fmt.Println(rec.Header().Get("Set-Cookie"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	rec := httptest.NewRecorder()
	http.SetCookie(rec, &http.Cookie{Name: "sid", Value: "abc", HttpOnly: true})
	fmt.Println(rec.Header().Get("Set-Cookie"))
}
`,
    tests: [{ id: "t1", description: "Prints Set-Cookie with HttpOnly", type: "stdout_contains", expected: "sid=abc; HttpOnly" }],
  },
  {
    id: "20-15",
    moduleId: "20-http-and-networking",
    title: "Sessions",
    slug: "sessions",
    explanationMarkdown: `# Sessions\n\nA session is data the server keeps for one user across requests. Server-side means the data stays on the server.\n\n## How sessions work\n\nThe server creates a random session ID. A random ID is hard to guess. Opaque means the client sees only the ID and cannot read meaning from it. The server puts the ID in an \`HttpOnly\` cookie. The server keeps a map from the ID to user state. Store that map in Redis or in memory. If you store it in memory, protect it with a \`sync.RWMutex\`. A mutex is a lock that lets one goroutine write at a time. \`RWMutex\` also lets many goroutines read at once.`,
    exercise: `Look up a user from a session ID stored in a cookie.\n\n1. Create a map that maps \`"tok_1"\` to \`"ada"\`.\n2. Create a request and add a cookie named \`sid\` with value \`"tok_1"\`.\n3. Read the cookie with \`req.Cookie("sid")\`. Use its value as the map key. Print \`"user:"\` and the result.`,
    hints: ["Store sessions in a map from session ID to user name.", "Use `sessions := map[string]string{\"tok_1\": \"ada\"}` and read the cookie value.", "Read `req.Cookie(\"sid\")`, then print `sessions[c.Value]`."],
    keyTakeaway: "Put only a random session ID in the cookie. Keep user state on the server and map the ID to it.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	sessions := map[string]string{"tok_1": "ada"}
	req := httptest.NewRequest("GET", "/", nil)
	req.AddCookie(&http.Cookie{Name: "sid", Value: "tok_1"})
	c, _ := req.Cookie("sid")
	fmt.Println("user:", sessions[c.Value])
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	sessions := map[string]string{"tok_1": "ada"}
	req := httptest.NewRequest("GET", "/", nil)
	req.AddCookie(&http.Cookie{Name: "sid", Value: "tok_1"})
	c, _ := req.Cookie("sid")
	fmt.Println("user:", sessions[c.Value])
}
`,
    tests: [{ id: "t1", description: "Prints user: ada", type: "stdout_exact", expected: "user: ada" }],
  },
  {
    id: "20-16",
    moduleId: "20-http-and-networking",
    title: "CORS",
    slug: "cors",
    explanationMarkdown: `# CORS\n\nCORS means Cross-Origin Resource Sharing. It is a set of response headers that tell a browser which other origins may read a response. An origin is a scheme, host, and port, such as \`https://levelupgo.dev\`.\n\n## How CORS middleware works\n\nCORS middleware sets \`Access-Control-Allow-Origin\` and \`Access-Control-Allow-Methods\`. It handles a preflight request. A preflight request is an \`OPTIONS\` request the browser sends before the real request. Answer a preflight request with \`204 No Content\`.`,
    exercise: `Write a handler that sets a CORS header and answers \`OPTIONS\` requests.\n\n1. Set \`Access-Control-Allow-Origin\` to \`https://levelupgo.dev\`.\n2. Check \`if r.Method == http.MethodOptions\`. If true, write \`http.StatusNoContent\` and return.\n3. Send an OPTIONS request and print the status code and the header.`,
    hints: ["Set `Access-Control-Allow-Origin` before you write the status code.", "Check for `OPTIONS` with `http.MethodOptions` and answer with 204.", "Use `if r.Method == http.MethodOptions { w.WriteHeader(http.StatusNoContent); return }`."],
    keyTakeaway: "Set explicit allowed origins in CORS headers, and do not use the wildcard `*` origin when `Access-Control-Allow-Credentials: true` is on.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "https://levelupgo.dev")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("OPTIONS", "/", nil))
	fmt.Println(rec.Code, rec.Header().Get("Access-Control-Allow-Origin"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "https://levelupgo.dev")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("OPTIONS", "/", nil))
	fmt.Println(rec.Code, rec.Header().Get("Access-Control-Allow-Origin"))
}
`,
    tests: [{ id: "t1", description: "Prints 204 https://levelupgo.dev", type: "stdout_exact", expected: "204 https://levelupgo.dev" }],
  },
  {
    id: "20-17",
    moduleId: "20-http-and-networking",
    title: "HTTPS",
    slug: "https",
    explanationMarkdown: `# HTTPS\n\nHTTPS is HTTP over TLS. TLS encrypts the connection between client and server.\n\n## How to serve HTTPS\n\n\`srv.ListenAndServeTLS(certFile, keyFile)\` serves HTTPS in Go. It serves HTTP/2 over TLS by default.\n\n## When to use a proxy\n\nIn production, TLS is often ended at a reverse proxy or ingress, before traffic reaches your Go server. A reverse proxy is a server in front of your server that receives requests and forwards them. You can also handle certificates with \`golang.org/x/crypto/acme/autocert\`, which gets and renews certificates for you.`,
    exercise: `Start a TLS test server and check that the response used TLS.\n\n1. Start \`srv := httptest.NewTLSServer(...)\` and add \`defer srv.Close()\`.\n2. Make a request with \`srv.Client().Get(srv.URL)\` and close the response body.\n3. Print \`tls=true\` when \`resp.TLS != nil\`.`,
    hints: ["Use `httptest.NewTLSServer` for a test server that uses TLS, and `srv.Client()` to make requests to it.", "Start `srv := httptest.NewTLSServer(...)`, add `defer srv.Close()`, and request `srv.URL`.", "Check `resp.TLS != nil` and print `tls=true` with `fmt.Printf(\"tls=%v\\n\", resp.TLS != nil)`."],
    keyTakeaway: "Serve HTTPS with `ListenAndServeTLS`, and test TLS in unit tests with `httptest.NewTLSServer` and `srv.Client()`.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {}))
	defer srv.Close()
	resp, _ := srv.Client().Get(srv.URL)
	resp.Body.Close()
	fmt.Printf("tls=%v\\n", resp.TLS != nil)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {}))
	defer srv.Close()
	resp, _ := srv.Client().Get(srv.URL)
	resp.Body.Close()
	fmt.Printf("tls=%v\\n", resp.TLS != nil)
}
`,
    tests: [{ id: "t1", description: "Prints tls=true", type: "stdout_exact", expected: "tls=true" }],
  },
  {
    id: "20-18",
    moduleId: "20-http-and-networking",
    title: "TLS",
    slug: "tls",
    explanationMarkdown: `# TLS\n\nTLS is the protocol that encrypts a connection. \`tls.Config\` holds TLS settings for a server or client.\n\n## How to require a newer TLS version\n\nSet \`MinVersion\` in \`&tls.Config{MinVersion: tls.VersionTLS12}\`. You can also use \`tls.VersionTLS13\`. \`MinVersion\` is the lowest TLS version the code accepts. This turns off old SSL and TLS 1.0 and TLS 1.1. Old versions are legacy versions. Do not use them.`,
    exercise: `Create a \`tls.Config\` that requires TLS 1.3 or newer.\n\n1. Import \`"crypto/tls"\`.\n2. Create \`cfg := &tls.Config{MinVersion: tls.VersionTLS13}\`.\n3. Print \`min_tls13=true\` when \`cfg.MinVersion == tls.VersionTLS13\`.`,
    hints: ["Import `\"crypto/tls\"` and set `MinVersion` on `tls.Config`.", "Set `MinVersion: tls.VersionTLS13` to require TLS 1.3 or newer.", "Print the check with `fmt.Printf(\"min_tls13=%v\\n\", cfg.MinVersion == tls.VersionTLS13)`."],
    keyTakeaway: "Set `MinVersion` to `tls.VersionTLS12` or `tls.VersionTLS13` in `tls.Config` so old TLS versions are not accepted.",
    starterCode: `package main

import (
	"crypto/tls"
	"fmt"
)

func main() {
	cfg := &tls.Config{MinVersion: tls.VersionTLS13}
	fmt.Printf("min_tls13=%v\\n", cfg.MinVersion == tls.VersionTLS13)
}
`,
    solutionCode: `package main

import (
	"crypto/tls"
	"fmt"
)

func main() {
	cfg := &tls.Config{MinVersion: tls.VersionTLS13}
	fmt.Printf("min_tls13=%v\\n", cfg.MinVersion == tls.VersionTLS13)
}
`,
    tests: [{ id: "t1", description: "Prints min_tls13=true", type: "stdout_exact", expected: "min_tls13=true" }],
  },
  {
    id: "20-19",
    moduleId: "20-http-and-networking",
    title: "WebSockets",
    slug: "websockets",
    explanationMarkdown: `# WebSockets

A WebSocket is a two-way connection. Either side can send a message at any time. Standard HTTP works as request, then response. The client asks. The server answers. The turn ends.

Use WebSockets for live updates, such as live chat, collaborative cursors, or real-time price tickers. Polling means the client asks again and again on a timer. Polling every second wastes bandwidth and adds lag. Bandwidth is how much data a connection can carry. Lag is delay.

A WebSocket starts as a normal HTTP connection. The connection upgrades to a WebSocket connection. After the upgrade, both sides can push messages at any time.

| Stage | What happens | Header or status |
| :--- | :--- | :--- |
| Handshake request | Client sends HTTP \`GET\` | \`Upgrade: websocket\` |
| Server accepts | Server switches protocols | \`101 Switching Protocols\` |
| Server rejects | Missing or invalid upgrade | \`400 Bad Request\` |
| Open stream | Full-duplex binary or text frames | Stays open until closed |

\`\`\`go
if r.Header.Get("Upgrade") == "websocket" {
	w.WriteHeader(http.StatusSwitchingProtocols)
	return
}
w.WriteHeader(http.StatusBadRequest)
\`\`\`

## How a WebSocket starts

A browser sends a standard HTTP/1.1 \`GET\` request first. The request carries \`Connection: Upgrade\` and \`Upgrade: websocket\`. It also carries a \`Sec-WebSocket-Key\` header. This first request is the handshake. A handshake is an opening exchange that sets up a connection.

If the server agrees to upgrade, it replies with \`101 Switching Protocols\`. The server then takes over the TCP socket. TCP is the protocol under HTTP that carries a stream of bytes. A socket is one end of a network connection. From that point, HTTP is done. Both sides exchange WebSocket frames. A frame is one message chunk with its own header.

> **Why it matters:** the handshake is plain HTTP. You can run authentication middleware, check cookies, or inspect origin headers before you upgrade the connection. After the upgrade, standard HTTP middleware does not run on each message.

## Use a library

Do not write the WebSocket frame parser or masking logic yourself. A parser reads frames into messages. Masking changes frame bytes so they do not look like HTTP. In Go, use \`coder/websocket\` (formerly \`nhooyr.io/websocket\`) or \`gorilla/websocket\`. These libraries handle the handshake, ping/pong heartbeats, and concurrent read/write rules. A heartbeat is a small ping message that proves the connection is still alive.

## Check the upgrade request

Check that the request asks for a WebSocket upgrade. Check that it comes from an allowed origin. Return \`400 Bad Request\` for an invalid upgrade request. Reject bad requests early, before you switch protocols.`,
    exercise: `Write a handler for \`/ws\` that checks for a WebSocket upgrade. Respond with \`101 Switching Protocols\` when the \`Upgrade\` header is \`"websocket"\`.

1. Inside the handler, check \`r.Header.Get("Upgrade") == "websocket"\`.
2. If true, call \`w.WriteHeader(http.StatusSwitchingProtocols)\` and return.
3. Otherwise, call \`w.WriteHeader(http.StatusBadRequest)\`.
4. Send a \`GET /ws\` request with \`Upgrade: websocket\` and print \`rec.Code\`.

\`\`\`
Expected output:
101
\`\`\``,
    hints: [
      "Use the `Upgrade` header. A WebSocket connection begins as an HTTP GET request with that header.",
      "Read the header with `r.Header.Get(\"Upgrade\")` and compare it to `\"websocket\"`.",
      "Call `w.WriteHeader(http.StatusSwitchingProtocols)` to return `101` for `/ws`.",
    ],
    keyTakeaway:
      "A WebSocket starts as an HTTP `GET` with `Upgrade: websocket`. The server replies `101 Switching Protocols`, and both sides can then send messages at any time.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Upgrade") == "websocket" {
			w.WriteHeader(http.StatusSwitchingProtocols)
			return
		}
		w.WriteHeader(http.StatusBadRequest)
	})
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/ws", nil)
	req.Header.Set("Upgrade", "websocket")
	h.ServeHTTP(rec, req)
	fmt.Println(rec.Code)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Upgrade") == "websocket" {
			w.WriteHeader(http.StatusSwitchingProtocols)
			return
		}
		w.WriteHeader(http.StatusBadRequest)
	})
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/ws", nil)
	req.Header.Set("Upgrade", "websocket")
	h.ServeHTTP(rec, req)
	fmt.Println(rec.Code)
}
`,
    tests: [{ id: "t1", description: "Prints 101", type: "stdout_exact", expected: "101" }],
  },
  {
    id: "20-20",
    moduleId: "20-http-and-networking",
    title: "TCP Networking",
    slug: "tcp-networking",
    explanationMarkdown: `# TCP Networking

TCP is a protocol that carries a reliable stream of bytes between two programs. HTTP is built on TCP. Sometimes you use TCP directly. Use it when you talk to Redis, build a custom binary protocol, or proxy raw streams. A protocol is a set of rules for how programs send data.

Go's \`net\` package gives you \`net.Conn\`. A connection is one link between two programs. \`net.Conn\` is a stream interface. An interface is a set of methods a type must provide. It implements \`io.Reader\` and \`io.Writer\`. \`io.Reader\` provides \`Read\`. \`io.Writer\` provides \`Write\`.

| Function | Role | Returns |
| :--- | :--- | :--- |
| \`net.Listen("tcp", ":9000")\` | Open a server socket | \`net.Listener\` |
| \`net.Dial("tcp", addr)\` | Connect to a TCP server | \`net.Conn\` |
| \`net.Pipe()\` | In-memory connected pair | Two \`net.Conn\` ends |

\`\`\`go
c1, c2 := net.Pipe()
go func() {
	_, _ = c1.Write([]byte("tcp-ping"))
	c1.Close()
}()
b, _ := io.ReadAll(c2)
c2.Close()
\`\`\`

## TCP sends bytes, not messages

TCP has no built-in message boundaries. UDP and HTTP differ here. UDP sends separate packets. HTTP has its own message format. TCP sends only a stream of bytes.

If the sender calls \`Write\` twice, once with \`"hello"\` and once with \`"world"\`, the receiver might read \`"helloworld"\` in one call. The receiver might also read \`"hel"\` first and \`"loworld"\` next.

To separate messages over TCP, pick a framing rule. Framing means how you mark where one message ends and the next begins. Use a newline delimiter (\`\\n\`) for text protocols. A delimiter is a character that marks the end. Or put a fixed-size length prefix before each binary payload. A prefix is data placed at the front. The prefix says how many bytes follow. Closing the writer side sends EOF. EOF means end of the stream. \`io.ReadAll\` on the other end stops when it sees EOF.

> **Gotcha:** \`net.Pipe()\` is synchronous and unbuffered. Synchronous means one side waits for the other side. Unbuffered means it stores no extra bytes. A \`Write\` on \`c1\` blocks until \`c2\` reads those bytes. Run the writer in its own goroutine in a \`net.Pipe()\` test. A goroutine is a task the Go runtime runs. Without a goroutine, both sides wait for each other and deadlock. Deadlock means two tasks wait forever for each other.

## Close connections and set deadlines

Every accepted \`net.Conn\` holds a file descriptor. A file descriptor is a number the operating system uses to track an open file or connection. Always call \`defer conn.Close()\` in the goroutine that handles the connection. Use \`conn.SetDeadline\` to set a time limit. A stalled peer cannot hold a goroutine open forever if you set a deadline.

## Test with net.Pipe

Use \`net.Pipe()\` to unit-test your TCP framing and parsers in memory. A parser reads bytes and turns them into messages. You do not open real operating system ports. You do not deal with port conflicts.`,
    exercise: `Use \`net.Pipe()\` to send \`"tcp-ping"\` from one goroutine to the main goroutine. Do not bind a real port.

1. Create a connected pair with \`c1, c2 := net.Pipe()\`.
2. In a goroutine, write \`[]byte("tcp-ping")\` to \`c1\` and call \`c1.Close()\`.
3. In \`main\`, read all bytes from \`c2\` with \`io.ReadAll(c2)\`, close \`c2\`, and print the string.

\`\`\`
Expected output:
tcp-ping
\`\`\``,
    hints: [
      "Use `net.Pipe()`. It is unbuffered, so a write blocks until the other end reads.",
      "Start a goroutine that writes to `c1` and then closes `c1`.",
      "Use `c1.Write([]byte(\"tcp-ping\"))` followed by `c1.Close()`, then read with `b, _ := io.ReadAll(c2)` and print `string(b)`.",
    ],
    keyTakeaway:
      "TCP sends a reliable stream of bytes with no message boundaries. Use `net.Pipe()` to test framing in memory.",
    starterCode: `package main

import (
	"fmt"
	"io"
	"net"
)

func main() {
	c1, c2 := net.Pipe()
	go func() {
		_, _ = c1.Write([]byte("tcp-ping"))
		c1.Close()
	}()
	b, _ := io.ReadAll(c2)
	c2.Close()
	fmt.Println(string(b))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"io"
	"net"
)

func main() {
	c1, c2 := net.Pipe()
	go func() {
		_, _ = c1.Write([]byte("tcp-ping"))
		c1.Close()
	}()
	b, _ := io.ReadAll(c2)
	c2.Close()
	fmt.Println(string(b))
}
`,
    tests: [{ id: "t1", description: "Prints tcp-ping", type: "stdout_exact", expected: "tcp-ping" }],
  },
  {
    id: "20-21",
    moduleId: "20-http-and-networking",
    title: "UDP Networking",
    slug: "udp-networking",
    explanationMarkdown: `# UDP Networking

UDP is a protocol that sends separate packets with no connection setup and no delivery guarantee. A packet is a chunk of data sent over a network. A datagram is one UDP packet.

TCP spends time on handshakes, acknowledgments, and retransmitting lost packets. A handshake is an opening exchange that sets up a connection. An acknowledgment is a message that says data arrived. Retransmitting means sending lost data again.

Use UDP for DNS lookups, StatsD metrics, or fast-paced game state. DNS turns host names into IP addresses. StatsD collects metrics. For these uses, fresh data matters more than every packet arriving. Skip a lost packet and read the next one.

| Feature | TCP | UDP |
| :--- | :--- | :--- |
| Connection | Handshake required | Connectionless |
| Delivery | Guaranteed, ordered | Best-effort, may drop or reorder |
| Boundaries | Byte stream | Preserves packet boundaries |
| Go API | \`net.Listen\`, \`net.Dial\` | \`net.ListenPacket\`, \`net.ResolveUDPAddr\` |

\`\`\`go
addr, err := net.ResolveUDPAddr("udp", "127.0.0.1:9001")
if err != nil {
	log.Fatal(err)
}
fmt.Println(addr.IP, addr.Port) // 127.0.0.1 9001
\`\`\`

## Resolve an address first

\`net.ResolveUDPAddr("udp", hostPort)\` parses a host and port string. It returns a \`*net.UDPAddr\` struct. The struct has separate \`IP\` and \`Port\` fields. Use \`"udp4"\` to force IPv4. Use \`"udp6"\` to force IPv6. Use \`"udp"\` to accept either.

After you resolve an address, \`net.ListenPacket("udp", ":9001")\` opens a socket. A socket is one end of a network connection. Receive datagrams with \`ReadFrom\`. Send replies with \`WriteTo\`. Each \`ReadFrom\` call returns one complete datagram and the sender's address.

> **Gotcha:** UDP packets larger than the network path's MTU are fragmented. MTU means maximum transmission unit. It is the largest packet the network path carries without splitting. The MTU is usually around 1400 bytes. Fragmented packets are much more likely to drop. Keep UDP payloads small, ideally under 1200 bytes. A payload is the data inside the packet.

## When to use UDP

Use UDP when fresh data matters more than every packet arriving. Use UDP when one request and one reply fit in one packet, like DNS. If you need reliable delivery, use TCP. Do not rebuild TCP on top of UDP.`,
    exercise: `Resolve \`"127.0.0.1:9001"\` into a \`*net.UDPAddr\` and print its port number.

1. Call \`net.ResolveUDPAddr("udp", "127.0.0.1:9001")\`.
2. Print \`"udp_port:"\` followed by \`addr.Port\`.

\`\`\`
Expected output:
udp_port: 9001
\`\`\``,
    hints: [
      "Use `net.ResolveUDPAddr` to parse a `host:port` string into a `*net.UDPAddr` struct.",
      "Pass `\"udp\"` as the network and `\"127.0.0.1:9001\"` as the address.",
      "Print the port with `fmt.Println(\"udp_port:\", addr.Port)` after calling `net.ResolveUDPAddr(\"udp\", \"127.0.0.1:9001\")`.",
    ],
    keyTakeaway:
      "UDP sends datagrams with no delivery guarantee. Use `net.ResolveUDPAddr` and `net.ListenPacket` when fresh data matters more than retries.",
    starterCode: `package main

import (
	"fmt"
	"net"
)

func main() {
	addr, _ := net.ResolveUDPAddr("udp", "127.0.0.1:9001")
	fmt.Println("udp_port:", addr.Port)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net"
)

func main() {
	addr, _ := net.ResolveUDPAddr("udp", "127.0.0.1:9001")
	fmt.Println("udp_port:", addr.Port)
}
`,
    tests: [{ id: "t1", description: "Prints udp_port: 9001", type: "stdout_exact", expected: "udp_port: 9001" }],
  },
  {
    id: "20-22",
    moduleId: "20-http-and-networking",
    title: "DNS Resolution",
    slug: "dns",
    explanationMarkdown: `# DNS Resolution

DNS resolution means finding the IP addresses for a host name. A host name is text such as \`api.example.com\`. An IP address is the numeric address of a machine on a network. Every outbound network call to a host name starts with a DNS lookup.

If your DNS server stalls and your lookup has no deadline, your goroutine hangs. A goroutine is a task the Go runtime runs. The hang happens before you open a TCP connection. TCP is the protocol under HTTP that carries a stream of bytes.

Go's \`net.Resolver\` takes a \`context.Context\` for every lookup. A context carries a deadline and a cancel signal. This lets you control how long a lookup waits.

| Method | Looks up | Return type |
| :--- | :--- | :--- |
| \`LookupHost(ctx, host)\` | IPv4 and IPv6 addresses | \`[]string\` |
| \`LookupIPAddr(ctx, host)\` | Parsed IP structs | \`[]net.IPAddr\` |
| \`LookupTXT(ctx, domain)\` | TXT verification records | \`[]string\` |
| \`LookupMX(ctx, domain)\` | Mail server records | \`[]*net.MX\` |

\`\`\`go
ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer cancel()

addrs, err := net.DefaultResolver.LookupHost(ctx, "localhost")
\`\`\`

## Why LookupHost takes a context

Older helper functions like \`net.LookupHost(host)\` do not accept a \`context.Context\`. If the system resolver hangs, you cannot cancel the call cleanly. The system resolver is the DNS lookup code the operating system provides.

Call \`net.DefaultResolver.LookupHost(ctx, host)\` instead. You can attach a timeout or a cancellation signal to \`ctx\`. When \`ctx\` expires, the lookup returns an error right away. A blocked goroutine does not stay stuck.

> **Why it matters:** in container environments like Kubernetes, DNS timeouts often cause sudden slowdowns. Latency means delay. Always pass a context with a time limit to \`net.Resolver\` methods in production code. A context with a time limit is a bounded context.

## Customize the resolver

If you need to query a specific DNS server instead of the operating system default, create \`&net.Resolver{PreferGo: true, Dial: ...}\`. For most services, \`net.DefaultResolver\` with a timeout context is enough.

## Always set a deadline

Use \`net.DefaultResolver.LookupHost(ctx, host)\`. Do not use the context-free \`net.LookupHost\`. Every DNS call must respect your request deadline.`,
    exercise: `Resolve \`"localhost"\` with \`net.DefaultResolver.LookupHost\`. Confirm at least one address comes back.

1. Call \`addrs, err := net.DefaultResolver.LookupHost(context.Background(), "localhost")\`.
2. Print \`resolved=true\` when \`err == nil && len(addrs) > 0\`.

\`\`\`
Expected output:
resolved=true
\`\`\``,
    hints: [
      "Use `net.DefaultResolver.LookupHost`. It accepts a `context.Context` and a host name string.",
      "Check both `err == nil` and `len(addrs) > 0` to confirm resolution succeeded.",
      "Print the result with `fmt.Printf(\"resolved=%v\\n\", err == nil && len(addrs) > 0)` after `addrs, err := net.DefaultResolver.LookupHost(context.Background(), \"localhost\")`.",
    ],
    keyTakeaway:
      "Use `net.DefaultResolver` methods with a `context.Context` so a DNS lookup can be canceled and does not hang forever.",
    starterCode: `package main

import (
	"context"
	"fmt"
	"net"
)

func main() {
	addrs, err := net.DefaultResolver.LookupHost(context.Background(), "localhost")
	fmt.Printf("resolved=%v\\n", err == nil && len(addrs) > 0)
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"net"
)

func main() {
	addrs, err := net.DefaultResolver.LookupHost(context.Background(), "localhost")
	fmt.Printf("resolved=%v\\n", err == nil && len(addrs) > 0)
}
`,
    tests: [{ id: "t1", description: "Prints resolved=true", type: "stdout_exact", expected: "resolved=true" }],
  },
  {
    id: "20-23",
    moduleId: "20-http-and-networking",
    title: "REST APIs",
    slug: "rest-apis",
    explanationMarkdown: `# REST APIs

A REST API is a web API that uses HTTP methods and resource URLs. A resource is a thing the API works with, such as an order. Most Go web services send JSON over HTTP. JSON is a text format for data.

If every handler sets headers, picks status codes, and encodes errors in its own way, bugs appear. One handler may miss \`Content-Type\`. One handler may send \`200 OK\` for an error. One handler may not log an encode failure. Use a few small helpers. Helpers keep the whole API consistent.

| Concern | Idiomatic Go pattern | Example |
| :--- | :--- | :--- |
| Resource URL | Noun-based path with ID | \`/v1/orders/{id}\` |
| Success codes | \`200\`, \`201\`, \`204\` | \`201\` on create |
| Client error codes | \`400\`, \`404\`, \`409\` | \`400\` on bad JSON |
| JSON response | Shared \`writeJSON\` helper | Sets header, status, body |

\`\`\`go
func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
\`\`\`

## Use one helper for JSON responses

Every JSON endpoint needs the same three steps. Set \`Content-Type\` to \`application/json\`. Write the HTTP status code. Encode the Go value into \`w\`. If you repeat those three lines in twenty handlers, one handler will call \`w.WriteHeader\` before \`w.Header().Set\`. The content type will be lost.

Put the three steps in \`writeJSON\`. This fixes the order in one place. Any struct with JSON tags works as \`v\`. Any slice works as \`v\`. Any \`map[string]string\` works as \`v\`.

> **Gotcha:** \`json.NewEncoder(w).Encode(v)\` writes directly to the response stream. It also appends a newline. If encoding fails halfway through, the status code \`200\` has already been sent. Log the error on the server. Do not try to change the status.

## Design URLs around resources

In REST, the HTTP method is the verb. The URL names the resource. Use \`GET /orders\` to list orders. Use \`POST /orders\` to create an order. Use \`GET /orders/{id}\` to fetch one order. Use \`DELETE /orders/{id}\` to remove it.

Do not use RPC-style paths like \`/createOrder\` or \`/deleteUserById\`. RPC means remote procedure call: a path that names an action instead of a resource. Action paths fight standard routing and caching.

Keep error responses in the same shape on every endpoint. For example, send \`{"error": "order not found"}\`. Clients must not guess whether an error is plain text or JSON.

## Keep handlers short

Keep handlers thin. Thin means the handler does little work itself. Decode the request. Call your domain function. Pass the result to \`writeJSON\`. A domain function holds your business logic. When every handler follows the same three steps, you can add a new endpoint fast.`,
    exercise: `Write \`writeJSON\` and use it to return a healthy status payload.

1. In \`writeJSON(w http.ResponseWriter, status int, v any)\`, set \`Content-Type\` to \`application/json\`.
2. Call \`w.WriteHeader(status)\`, then encode \`v\` with \`json.NewEncoder(w).Encode(v)\`.
3. In \`main\`, call \`writeJSON\` on an \`httptest.ResponseRecorder\` with \`http.StatusOK\` and \`map[string]string{"status": "healthy"}\`, then print the trimmed body.

\`\`\`
Expected output:
{"status":"healthy"}
\`\`\``,
    hints: [
      "Use one helper for every JSON response. Set response headers before you call `w.WriteHeader` or write body bytes.",
      "Set `w.Header().Set(\"Content-Type\", \"application/json\")`, call `w.WriteHeader(status)`, and run `json.NewEncoder(w).Encode(v)`.",
      "Call `writeJSON(rec, http.StatusOK, map[string]string{\"status\": \"healthy\"})` and print `strings.TrimSpace(rec.Body.String())`.",
    ],
    keyTakeaway:
      "Use a small `writeJSON` helper so every handler sets `Content-Type`, writes the status code, and encodes JSON in the right order.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func main() {
	rec := httptest.NewRecorder()
	writeJSON(rec, http.StatusOK, map[string]string{"status": "healthy"})
	fmt.Println(strings.TrimSpace(rec.Body.String()))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func main() {
	rec := httptest.NewRecorder()
	writeJSON(rec, http.StatusOK, map[string]string{"status": "healthy"})
	fmt.Println(strings.TrimSpace(rec.Body.String()))
}
`,
    tests: [{ id: "t1", description: "Prints healthy JSON", type: "stdout_exact", expected: '{"status":"healthy"}' }],
  },
  {
    id: "20-24",
    moduleId: "20-http-and-networking",
    title: "API Versioning",
    slug: "api-versioning",
    explanationMarkdown: `# API Versioning

API versioning means giving different versions of an API different names, such as \`v1\` and \`v2\`. An API changes over time. You may need to rename a JSON field, change a status code, or split an endpoint. If you change \`v1\` in place, existing mobile apps and partner integrations break. Versioning lets you ship \`v2\` without breaking \`v1\` callers.

| Strategy | Example | Tradeoff |
| :--- | :--- | :--- |
| URL path prefix | \`/v1/users\`, \`/v2/users\` | Easy to route, cache, and test |
| Custom header | \`X-API-Version: 2\` | Cleaner URLs, harder to inspect in browser |
| Accept header | \`application/vnd.app.v2+json\` | Pure HTTP, complex proxy rules |

\`\`\`go
v1 := http.NewServeMux()
v1.HandleFunc("/status", statusV1Handler)

root := http.NewServeMux()
root.Handle("/v1/", http.StripPrefix("/v1", v1))
\`\`\`

## Use a sub-router for each version

A sub-router is a router inside another router. With \`http.NewServeMux()\`, build one mux for \`v1\` and another mux for \`v2\`. Each mux registers short paths like \`/status\` or \`/orders\`. You do not repeat \`/v1\` on every route.

When a request arrives for \`/v1/status\`, \`http.StripPrefix("/v1", v1)\` removes \`/v1\` from \`r.URL.Path\`. It then passes the request to \`v1\`. The sub-router sees \`/status\` and matches its route normally.

> **Gotcha:** \`root.Handle("/v1/", ...)\` needs the trailing slash. \`http.StripPrefix("/v1", ...)\` needs no trailing slash. Both forms are intentional. If you strip \`"/v1/"\` instead of \`"/v1"\`, the remaining path is \`"status"\` with no leading slash. \`v1\` will not match \`"/status"\`.

## Retire an old version

\`v1\` has its own mux and its own handler functions. Deprecating \`v1\` later is easy. Deprecating means marking it as old and planning to remove it. Wrap the \`v1\` mux in middleware that adds a \`Sunset\` header. Or log which clients still call \`v1\`. You do not need to touch \`v2\` code.

## Start with /v1/

Prefix your public routes with \`/v1/\` from the first commit. Mounting a sub-mux with \`http.StripPrefix\` takes three lines of setup. It saves you from hard migrations later.`,
    exercise: `Mount a \`v1\` mux under \`/v1/\`. Verify that a request to \`/v1/status\` reaches it.

1. Create \`v1 := http.NewServeMux()\` and register \`/status\` to write \`v1-ok\`.
2. Mount \`v1\` on \`root\` under \`"/v1/"\` using \`http.StripPrefix("/v1", v1)\`.
3. Send a \`GET /v1/status\` request through \`root\` using \`httptest.NewRecorder()\` and print the response body.

\`\`\`
Expected output:
v1-ok
\`\`\``,
    hints: [
      "Use a sub-router for `v1`. It registers paths without the version prefix. `http.StripPrefix` removes the prefix before it forwards the request.",
      "Mount it with `root.Handle(\"/v1/\", http.StripPrefix(\"/v1\", v1))` so `/v1/status` becomes `/status` inside `v1`.",
      "Register `v1.HandleFunc(\"/status\", ...)` writing `v1-ok`, then serve `httptest.NewRequest(\"GET\", \"/v1/status\", nil)` on `root`.",
    ],
    keyTakeaway:
      "Mount each API version as a sub-router with `http.StripPrefix(\"/v1\", v1Mux)` so versions stay separate.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	v1 := http.NewServeMux()
	v1.HandleFunc("/status", func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("v1-ok"))
	})
	root := http.NewServeMux()
	root.Handle("/v1/", http.StripPrefix("/v1", v1))

	rec := httptest.NewRecorder()
	root.ServeHTTP(rec, httptest.NewRequest("GET", "/v1/status", nil))
	fmt.Println(rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	v1 := http.NewServeMux()
	v1.HandleFunc("/status", func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("v1-ok"))
	})
	root := http.NewServeMux()
	root.Handle("/v1/", http.StripPrefix("/v1", v1))

	rec := httptest.NewRecorder()
	root.ServeHTTP(rec, httptest.NewRequest("GET", "/v1/status", nil))
	fmt.Println(rec.Body.String())
}
`,
    tests: [{ id: "t1", description: "Prints v1-ok", type: "stdout_exact", expected: "v1-ok" }],
  },
  {
    id: "20-25",
    moduleId: "20-http-and-networking",
    title: "Rate Limiting",
    slug: "rate-limiting",
    explanationMarkdown: `# Rate Limiting

Rate limiting puts a limit on how many requests a caller can make in a time window. Extra requests get \`429 Too Many Requests\` fast. A buggy client script in an infinite loop can flood your API. Flood means sending far too many requests. Other users then cannot get through.

A time window is a fixed period, such as one minute.

| Pattern | How it works | Best for |
| :--- | :--- | :--- |
| Token bucket | Bucket holds N tokens, refills over time | Allowing short bursts safely |
| Fixed window | Counter resets every minute | Simple quotas |
| Buffered channel | Channel of capacity N holds tokens | Lightweight in-memory limiters |

\`\`\`go
tokens := make(chan struct{}, 2)
tokens <- struct{}{}
tokens <- struct{}{}

select {
case <-tokens:
	// allowed: 200
default:
	// bucket empty: 429
}
\`\`\`

## How a token bucket works

A token bucket holds tokens. A token is permission to make one request. The bucket has a capacity. Capacity is the burst size. Burst size is how many requests can arrive at once.

A buffered channel of \`struct{}\` makes a token bucket with no lock. A channel is a pipe for values between goroutines. Buffered means the channel can hold values before anyone reads them. Sending a value into the channel puts a token in the bucket.

When a request arrives, use a non-blocking \`select\` to take one token. Non-blocking means the code does not wait. If a token is there, the request proceeds. If the channel is empty, the \`default\` branch runs right away. Return \`429\`. Do not block the goroutine.

> **Why it matters:** do not block inside a rate-limiter check when you want to reject excess traffic. A blocking receive (\`<-tokens\` with no \`default\`) queues callers in memory. Queuing means holding them in line. Load is the work your server must do. Queuing callers makes overload worse instead of shedding load. Shedding load means rejecting extra work fast.

## Use a token bucket in production

In a real server, a background ticker refills the bucket at a steady rate. A ticker sends a value on a channel at fixed times. Or use \`golang.org/x/time/rate.Limiter\` per IP address or per API key. When you return \`429 Too Many Requests\`, include a \`Retry-After\` header. The header tells clients when to try again.

## Reject extra requests early

Put rate limiting in middleware. Middleware runs before your handler. Run it before database queries or heavy JSON parsing. Rejecting an extra request in microseconds protects the rest of your server. A microsecond is one millionth of a second.`,
    exercise: `Allow at most 2 requests, then reject extras. Test 3 requests in a row against a 2-token bucket.

1. Create \`tokens := make(chan struct{}, 2)\` and send 2 \`struct{}{}\` values into it.
2. Loop \`i\` from \`1\` to \`3\`.
3. Use a non-blocking \`select\`: if a token is read, print \`i\` and \`200\`; otherwise hit \`default\` and print \`i\` and \`429\`.

\`\`\`
Expected output:
1 200
2 200
3 429
\`\`\``,
    hints: [
      "Use a buffered channel of `struct{}` as a token bucket. Use a non-blocking `select` to take a token.",
      "Fill `tokens := make(chan struct{}, 2)` with two `struct{}{}` values before the loop.",
      "Inside the loop, use `select { case <-tokens: fmt.Println(i, \"200\") default: fmt.Println(i, \"429\") }`.",
    ],
    keyTakeaway:
      "Limit callers in middleware with a non-blocking token check. Return `429 Too Many Requests` when the bucket is empty.",
    starterCode: `package main

import "fmt"

func main() {
	tokens := make(chan struct{}, 2)
	tokens <- struct{}{}
	tokens <- struct{}{}

	for i := 1; i <= 3; i++ {
		select {
		case <-tokens:
			fmt.Println(i, "200")
		default:
			fmt.Println(i, "429")
		}
	}
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	tokens := make(chan struct{}, 2)
	tokens <- struct{}{}
	tokens <- struct{}{}

	for i := 1; i <= 3; i++ {
		select {
		case <-tokens:
			fmt.Println(i, "200")
		default:
			fmt.Println(i, "429")
		}
	}
}
`,
    tests: [{ id: "t1", description: "Rejects 3rd request with 429", type: "stdout_contains", expected: "3 429" }],
  },
  {
    id: "20-26",
    moduleId: "20-http-and-networking",
    title: "Timeouts",
    slug: "timeouts",
    explanationMarkdown: `# Timeouts

A timeout is a time limit on waiting. Networks stall. A slow database query can stall. A hung upstream API can stall. An upstream API is a service your server calls. A client can also trickle bytes one at a time. Each stall ties up a goroutine. A goroutine is a task the Go runtime runs. Enough stalled goroutines use all your memory.

Set an explicit timeout at every network boundary. An explicit timeout is a limit you write in code. A boundary is where your code calls something outside it, such as a database or another service.

| Layer | Where to set it | What it prevents |
| :--- | :--- | :--- |
| Server headers | \`http.Server.ReadHeaderTimeout\` | Slowloris header attacks |
| Server handler | \`http.TimeoutHandler\` | Handlers running past SLA |
| Client request | \`http.Client.Timeout\` | Hanging outbound calls |
| Per-call deadline | \`context.WithTimeout\` | Stalled DB or RPC calls |

\`\`\`go
h := http.TimeoutHandler(slowHandler, 5*time.Millisecond, "timeout")
\`\`\`

## Limit a handler with TimeoutHandler

\`http.TimeoutHandler(h, dt, msg)\` wraps any \`http.Handler\`. \`dt\` is the time limit. \`msg\` is the message for the client. The handler gets at most \`dt\` to finish. If the handler does not finish in time, \`TimeoutHandler\` sends \`503 Service Unavailable\` with \`msg\` to the client. It also cancels \`r.Context()\`.

Your handler should watch \`r.Context().Done()\` during database or HTTP work. \`.Done()\` returns a channel that closes when the context is canceled. \`TimeoutHandler\` replies to the client at once. If your handler ignores cancellation, its goroutine keeps running until it finishes.

> **Gotcha:** \`http.Server.WriteTimeout\` and \`http.TimeoutHandler\` do different jobs. \`WriteTimeout\` closes the TCP connection if writing takes too long. TCP is the protocol under HTTP that carries a stream of bytes. \`http.TimeoutHandler\` returns a clean HTTP \`503\` response to the caller.

## Set timeouts on clients

By default, \`http.DefaultClient\` has \`Timeout: 0\`. \`0\` means wait forever. Create your own \`&http.Client{Timeout: 10 * time.Second}\`. Or pass a \`context.WithTimeout\` value to \`http.NewRequestWithContext\`.

## Set a timeout everywhere

Treat every \`0\` timeout in Go as a bug. Set deadlines on the server and on the client before you deploy.`,
    exercise: `Wrap a slow handler with \`http.TimeoutHandler\` so a timed-out request returns \`503\`.

1. Create a handler \`slow\` that sleeps for \`30 * time.Millisecond\`.
2. Wrap it with \`http.TimeoutHandler(slow, 5*time.Millisecond, "timeout")\`.
3. Serve a \`GET /\` request into \`httptest.NewRecorder()\` and print \`rec.Code\`.

\`\`\`
Expected output:
503
\`\`\``,
    hints: [
      "Use `http.TimeoutHandler` to wrap an `http.Handler`. It returns `503 Service Unavailable` if the handler runs past the time limit.",
      "Pass `slow`, `5*time.Millisecond`, and `\"timeout\"` to `http.TimeoutHandler`.",
      "Call `h.ServeHTTP(rec, httptest.NewRequest(\"GET\", \"/\", nil))` and print `rec.Code`.",
    ],
    keyTakeaway:
      "Set a timeout on every server and client call in Go. A wait with no timeout can use up goroutines and sockets.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"time"
)

func main() {
	slow := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		time.Sleep(30 * time.Millisecond)
	})
	h := http.TimeoutHandler(slow, 5*time.Millisecond, "timeout")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Code)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"time"
)

func main() {
	slow := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		time.Sleep(30 * time.Millisecond)
	})
	h := http.TimeoutHandler(slow, 5*time.Millisecond, "timeout")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/", nil))
	fmt.Println(rec.Code)
}
`,
    tests: [{ id: "t1", description: "Prints 503", type: "stdout_exact", expected: "503" }],
  },
];
