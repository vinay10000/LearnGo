import type { Lesson } from "@/types/curriculum";

export const MODULE_20_LESSONS: Lesson[] = [
  {
    id: "20-01",
    moduleId: "20-http-and-networking",
    title: "HTTP Fundamentals",
    slug: "http-fundamentals",
    explanationMarkdown: `# HTTP Fundamentals

A browser asks your server for a page. A few lines of text go out: a method, a path, a version, some headers, and maybe a body. The server answers with a status line, its own headers, and a body. That exchange is HTTP, and every type in \`net/http\` wraps one of those two messages.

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

## A request is a struct, not a string

By the time your handler sees a request, the bytes are already parsed. \`http.Request\` gives you \`Method\`, \`URL\`, \`Header\`, and \`Body\` as fields. You never split the request line by hand.

That is also why testing is easy. \`httptest.NewRequest\` builds a valid \`*http.Request\` in memory. No socket, no port, no cleanup.

## The response side mirrors it

A handler does not return a value. It writes into an \`http.ResponseWriter\`. The writer records the status code, the headers, and the body bytes, in that order.

\`httptest.NewRecorder\` implements the same interface and keeps everything for you to inspect. That is the pattern used across this module: build a request, serve it into a recorder, print what came out.

> **Why it matters:** almost every Go HTTP bug is a mix-up between those two structs. You set a header on the request when you meant the response, or you read \`req.URL.Path\` when the value you wanted was in the query string. Knowing which side owns each field removes most of the guesswork.

## Stateless by design

HTTP keeps no memory between requests. The server does not know that request two came from the same browser as request one. Anything that needs continuity, such as a login, has to be carried explicitly: a cookie, a token, a session ID.

That one rule explains a lot of what follows. Cookies exist because HTTP forgets. Sessions exist because cookies are small and readable. Rate limiting exists because each request looks brand new.

## The version line matters less than you think

You will see HTTP/1.1, HTTP/2, and HTTP/3 in logs. \`net/http\` handles all three behind the same handler interface. Your code does not branch on the version unless you are doing something unusual with connection reuse. Write the handler and let the transport worry about the wire format.`,
    exercise: `You are adding a debug line to a router so you can see what the server actually received. Build a request in memory for method \`GET\` and path \`/hello\`, then print the method and the path on one line, separated by a space.

1. Import \`net/http/httptest\`.
2. Create the request with \`httptest.NewRequest("GET", "/hello", nil)\`. The \`nil\` body is fine for a GET.
3. Print \`req.Method\` and \`req.URL.Path\` with a single \`fmt.Println\` call.

\`\`\`
Expected output:
GET /hello
\`\`\``,
    hints: [
      "A parsed request exposes the method and the path as fields, so you never split the request line yourself.",
      "Call `httptest.NewRequest(\"GET\", \"/hello\", nil)`, then read `req.Method` and `req.URL.Path`.",
      "Print both values in one call: `fmt.Println(req.Method, req.URL.Path)`.",
    ],
    keyTakeaway:
      "`http.Request` and `http.ResponseWriter` are the two halves of every HTTP exchange. Build requests with `httptest.NewRequest` and capture replies with `httptest.NewRecorder`.",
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
    explanationMarkdown: `# HTTP methods\n\nUse \`http.MethodGet\`, \`http.MethodPost\`, \`http.MethodPut\`, \`http.MethodPatch\`, and \`http.MethodDelete\` constants rather than raw string literals.`,
    exercise: `Check \`r.Method == http.MethodPost\` in a handler and return \`201 Created\`, otherwise \`405 Method Not Allowed\`.`,
    hints: ["Compare `r.Method != http.MethodPost`.", "Return `http.StatusMethodNotAllowed` or `http.StatusCreated`."],
    keyTakeaway: "Always use `http.Method*` constants and return `405 Method Not Allowed` for unsupported verbs.",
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
    explanationMarkdown: `# HTTP status codes\n\n\`net/http\` exports named constants for every standard status code (\`http.StatusOK\` 200, \`http.StatusBadRequest\` 400, \`http.StatusUnauthorized\` 401, \`http.StatusNotFound\` 404, \`http.StatusInternalServerError\` 500).`,
    exercise: `Print \`http.StatusText(http.StatusTooManyRequests)\` (\`Too Many Requests\`).`,
    hints: ["Call `http.StatusText(http.StatusTooManyRequests)`."],
    keyTakeaway: "Use `http.Status*` constants for readability and `http.StatusText` for standard human-readable descriptions.",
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
    explanationMarkdown: `# HTTP headers\n\n\`w.Header().Set("Content-Type", "application/json")\` **must** be called *before* \`w.WriteHeader\` or \`w.Write\`, because writing the body flushes headers immediately.`,
    exercise: `Set \`Content-Type: application/json\` on an \`httptest.ResponseRecorder\` and print \`rec.Header().Get("Content-Type")\`.`,
    hints: ["Call `w.Header().Set(\"Content-Type\", \"application/json\")` before `w.WriteHeader`.", "Read back with `rec.Header().Get(...)`."],
    keyTakeaway: "Always set response headers before calling `w.WriteHeader` or `w.Write`.",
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
    explanationMarkdown: `# HTTP requests and responses\n\nHandlers read JSON from \`r.Body\` (optionally capped with \`http.MaxBytesReader\`) and write responses to \`http.ResponseWriter\`.`,
    exercise: `Read a JSON request body \`{"name":"go"}\` in a handler and echo \`hello go\`.`,
    hints: ["Decode `r.Body` with `json.NewDecoder(r.Body).Decode(&in)`.", "Write `\"hello \" + in.Name`."],
    keyTakeaway: "Cap untrusted request bodies with `http.MaxBytesReader` to protect against memory exhaustion.",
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
    explanationMarkdown: `# HTTP clients\n\n**Never use \`http.DefaultClient\` in production**—it has **no timeout** (\`Timeout: 0\`)! Always construct a custom \`&http.Client{Timeout: 10 * time.Second}\` and reuse it so TCP connections pool.`,
    exercise: `Create a custom \`http.Client\` with a 5s timeout, send a request to an \`httptest.NewServer\`, and close \`resp.Body\`.`,
    hints: ["Start `srv := httptest.NewServer(...)` and `defer srv.Close()`.", "Use `client := &http.Client{Timeout: 5 * time.Second}`.", "Always `defer resp.Body.Close()`."],
    keyTakeaway: "Always configure `Timeout` on `http.Client` and always `defer resp.Body.Close()` to avoid socket leaks.",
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
    explanationMarkdown: `# HTTP servers\n\nConfigure an explicit \`&http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second}\` to protect against Slowloris attacks and support graceful \`srv.Shutdown(ctx)\`.`,
    exercise: `Construct an \`http.Server\` struct with \`ReadHeaderTimeout\` and print \`configured=true\`.`,
    hints: ["Set `Addr`, `Handler`, and `ReadHeaderTimeout` on `&http.Server{}`.", "Print `configured=true`."],
    keyTakeaway: "Always configure `ReadHeaderTimeout` and `srv.Shutdown(ctx)` on production `http.Server` instances.",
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
    explanationMarkdown: `# net/http\n\nThe core interface in \`net/http\` is \`http.Handler\`: \`ServeHTTP(ResponseWriter, *Request)\`. \`http.HandlerFunc\` adapts any ordinary function into an \`http.Handler\`.`,
    exercise: `Wrap a function with \`http.HandlerFunc\` and serve a test request.`,
    hints: ["Use `http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { ... })`.", "Invoke `.ServeHTTP(rec, req)`."],
    keyTakeaway: "`http.Handler` is the universal plugin interface for routers, middleware, and servers in Go.",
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
    explanationMarkdown: `# Routing\n\nSince Go 1.22, \`http.ServeMux\` supports HTTP method matching (\`"GET /users/{id}"\`) and wildcard path parameters (\`r.PathValue("id")\`) natively!`,
    exercise: `Register \`"GET /items"\` on \`http.NewServeMux()\` and verify \`GET\` returns 200 while \`POST\` returns 405.`,
    hints: ["Register `mux.HandleFunc(\"GET /items\", ...)`.", "Test both `GET` and `POST`."],
    keyTakeaway: "Go 1.22's enhanced `http.ServeMux` handles method routing and path parameters without external router dependencies.",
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
    explanationMarkdown: `# Middleware\n\nMiddleware in Go is simply a function \`func(http.Handler) http.Handler\` that wraps a downstream handler to add logging, auth, metrics, or panic recovery.`,
    exercise: `Write a middleware \`withHeader(next http.Handler) http.Handler\` that adds \`X-Powered-By: Go\` and verify it.`,
    hints: ["Return `http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { ... next.ServeHTTP(w, r) })`.", "Check `rec.Header().Get(\"X-Powered-By\")`."],
    keyTakeaway: "`func(http.Handler) http.Handler` composes cleanly across any Go router or standard `ServeMux`.",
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
    explanationMarkdown: `# Request validation\n\nValidate decoded request structs immediately at the handler boundary and return \`400 Bad Request\` (or \`422 Unprocessable Entity\`) with clear JSON error messages.`,
    exercise: `Return \`400\` when \`Email == ""\` in a decoded JSON payload.`,
    hints: ["Check `if req.Email == \"\"`.", "Write `http.StatusBadRequest`.", "Print `rec.Code`."],
    keyTakeaway: "Validate inputs at the HTTP boundary before passing data into your domain layer.",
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
    explanationMarkdown: `# Query parameters\n\nRead URL query parameters cleanly via \`r.URL.Query().Get("key")\`.`,
    exercise: `Extract \`page=3\` from \`/search?page=3\` using \`r.URL.Query().Get("page")\`.`,
    hints: ["Create request for `\"/search?page=3\"`.", "Print `req.URL.Query().Get(\"page\")`."],
    keyTakeaway: "`r.URL.Query().Get(key)` safely returns `\"\"` when a query parameter is absent.",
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
    explanationMarkdown: `# Path parameters\n\nIn Go 1.22+, \`http.ServeMux\` extracts named path wildcards like \`/users/{id}\` via \`r.PathValue("id")\`.`,
    exercise: `Register \`"GET /users/{id}"\` and print \`r.PathValue("id")\` for \`/users/42\`.`,
    hints: ["Use `mux.HandleFunc(\"GET /users/{id}\", ...)`.", "Call `r.PathValue(\"id\")`."],
    keyTakeaway: "Use `r.PathValue(\"name\")` with Go 1.22+'s built-in `http.ServeMux`.",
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
    explanationMarkdown: `# Cookies\n\nSet cookies with \`http.SetCookie(w, &http.Cookie{...})\` (always enable \`HttpOnly: true\`, \`Secure: true\`, and \`SameSite: http.SameSiteLaxMode\` for session cookies) and read them with \`r.Cookie("name")\`.`,
    exercise: `Set an \`HttpOnly\` cookie \`sid=abc\` on a response recorder and verify the \`Set-Cookie\` header.`,
    hints: ["Call `http.SetCookie(rec, &http.Cookie{Name: \"sid\", Value: \"abc\", HttpOnly: true})`.", "Print `rec.Header().Get(\"Set-Cookie\")`."],
    keyTakeaway: "Always set `HttpOnly`, `Secure`, and `SameSite` flags on authentication cookies.",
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
    explanationMarkdown: `# Sessions\n\nServer-side sessions store an opaque random session ID in an \`HttpOnly\` cookie and map it to user state in Redis or an in-memory store protected by a \`sync.RWMutex\`.`,
    exercise: `Implement a minimal in-memory session lookup mapping \`"tok_1"\` -> \`"ada"\`.`,
    hints: ["Store `sessions := map[string]string{\"tok_1\": \"ada\"}`.", "Read `r.Cookie(\"sid\")` and look up the user."],
    keyTakeaway: "Store only opaque random tokens in cookies; keep sensitive session state server-side.",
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
    explanationMarkdown: `# CORS\n\nCORS middleware sets \`Access-Control-Allow-Origin\`, \`Access-Control-Allow-Methods\`, and handles preflight \`OPTIONS\` requests with \`204 No Content\`.`,
    exercise: `Write a CORS middleware that responds \`204\` to \`OPTIONS\` and sets \`Access-Control-Allow-Origin: https://levelupgo.dev\`.`,
    hints: ["Check `if r.Method == http.MethodOptions { w.WriteHeader(http.StatusNoContent); return }`.", "Set `Access-Control-Allow-Origin` header."],
    keyTakeaway: "Avoid wildcard `*` origins when `Access-Control-Allow-Credentials: true` is enabled—whitelist explicit origins.",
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
    explanationMarkdown: `# HTTPS\n\n\`srv.ListenAndServeTLS(certFile, keyFile)\` serves HTTP/2 over TLS natively in Go. In production behind a reverse proxy or ingress, TLS is often terminated at the edge or handled with \`golang.org/x/crypto/acme/autocert\`.`,
    exercise: `Start an \`httptest.NewTLSServer\` in memory and verify \`resp.TLS != nil\`.`,
    hints: ["Use `srv := httptest.NewTLSServer(...)` and `defer srv.Close()`.", "Make a request using `srv.Client().Get(srv.URL)`.", "Print `tls=true`."],
    keyTakeaway: "`httptest.NewTLSServer` and `srv.Client()` let you test real TLS handshakes in unit tests.",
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
    explanationMarkdown: `# TLS\n\nConfigure \`&tls.Config{MinVersion: tls.VersionTLS12}\` (or \`tls.VersionTLS13\`) to disable legacy SSL/TLS 1.0/1.1 protocols.`,
    exercise: `Create a \`tls.Config\` enforcing \`MinVersion: tls.VersionTLS13\` and print \`min_tls13=true\`.`,
    hints: ["Import `\"crypto/tls\"`.", "Set `MinVersion: tls.VersionTLS13`.", "Print `min_tls13=true`."],
    keyTakeaway: "Always enforce `MinVersion: tls.VersionTLS12` or `tls.VersionTLS13` in `tls.Config`.",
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

Standard HTTP works as request then response: the client asks, the server answers, and the turn ends. For live chat, collaborative cursors, or real-time price tickers, polling every second wastes bandwidth and adds lag. WebSockets solve this by upgrading a normal HTTP connection into a two-way channel where either side can push messages at any time.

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

## Every WebSocket starts as HTTP

A browser cannot open a raw WebSocket out of thin air. It sends a standard HTTP/1.1 \`GET\` request carrying \`Connection: Upgrade\` and \`Upgrade: websocket\`, plus a \`Sec-WebSocket-Key\` header.

If the server agrees to upgrade, it replies with \`101 Switching Protocols\` and takes over the underlying TCP socket. From that moment on, HTTP is done and both sides exchange lightweight WebSocket frames.

> **Why it matters:** because the handshake is plain HTTP, you can run authentication middleware, check cookies, or inspect origin headers before calling the upgrade. Once the connection upgrades, standard HTTP middleware no longer runs on each message.

## Use a library for the framing

Do not write the WebSocket frame parser or masking logic yourself. In Go projects, use \`coder/websocket\` (formerly \`nhooyr.io/websocket\`) or \`gorilla/websocket\` to handle the handshake, ping/pong heartbeats, and concurrent read/write rules.

## Validate the upgrade before switching

Always check that the request actually asks for a WebSocket upgrade and comes from an allowed origin. Rejecting invalid upgrade requests early with \`400 Bad Request\` keeps your socket handler clean.`,
    exercise: `You are writing the entry check for a \`/ws\` endpoint before handing the connection to a WebSocket library. Verify the \`Upgrade\` header and respond with \`101 Switching Protocols\` when it is \`"websocket"\`.

1. Inside the handler, check \`r.Header.Get("Upgrade") == "websocket"\`.
2. If true, call \`w.WriteHeader(http.StatusSwitchingProtocols)\` and return.
3. Otherwise, call \`w.WriteHeader(http.StatusBadRequest)\`.
4. Send a \`GET /ws\` request with \`Upgrade: websocket\` and print \`rec.Code\`.

\`\`\`
Expected output:
101
\`\`\``,
    hints: [
      "WebSocket connections begin as an HTTP GET request with an `Upgrade` header.",
      "Read the header with `r.Header.Get(\"Upgrade\")` and compare it to `\"websocket\"`.",
      "Call `w.WriteHeader(http.StatusSwitchingProtocols)` to return `101`.",
    ],
    keyTakeaway:
      "Every WebSocket starts as an HTTP `GET` with `Upgrade: websocket` and transitions to a full-duplex stream on `101 Switching Protocols`.",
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

HTTP is built on top of TCP, but sometimes you need TCP directly: talking to Redis, building a custom binary protocol, or proxying raw streams. Go's \`net\` package gives you \`net.Conn\`, a stream interface that implements \`io.Reader\` and \`io.Writer\`.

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

## TCP is a stream of bytes, not messages

Unlike UDP or HTTP, TCP has no built-in message boundaries. If the sender calls \`Write\` twice with \`"hello"\` and \`"world"\`, the receiver might read \`"helloworld"\` in one call, or \`"hel"\` then \`"loworld"\`.

To separate messages over TCP, pick a framing rule: a newline delimiter (\`\\n\`) for text protocols, or a fixed-size length prefix before each binary payload. Closing the writer side sends EOF, which tells \`io.ReadAll\` on the other end that the stream is finished.

> **Gotcha:** \`net.Pipe()\` is synchronous and unbuffered. A \`Write\` on \`c1\` blocks until \`c2\` reads those bytes. That is why the writer in a \`net.Pipe()\` test must run in its own goroutine, or both sides will deadlock.

## Always close connections and set deadlines

Every accepted \`net.Conn\` holds a file descriptor. Always \`defer conn.Close()\` in the goroutine that handles it, and use \`conn.SetDeadline\` so a stalled peer cannot hold a goroutine open forever.

## Test protocols in memory with net.Pipe

Use \`net.Pipe()\` to unit-test your TCP framing and parsers without opening real OS ports or dealing with flaky port conflicts.`,
    exercise: `You are testing a small TCP framing helper in memory without binding a real port. Use \`net.Pipe()\` to send \`"tcp-ping"\` from one goroutine to the main goroutine.

1. Create a connected pair with \`c1, c2 := net.Pipe()\`.
2. In a goroutine, write \`[]byte("tcp-ping")\` to \`c1\` and call \`c1.Close()\`.
3. In \`main\`, read all bytes from \`c2\` with \`io.ReadAll(c2)\`, close \`c2\`, and print the string.

\`\`\`
Expected output:
tcp-ping
\`\`\``,
    hints: [
      "`net.Pipe()` is unbuffered, so writing to one end blocks until the other end reads.",
      "Spawn a goroutine that calls `c1.Write([]byte(\"tcp-ping\"))` followed by `c1.Close()`.",
      "Read with `b, _ := io.ReadAll(c2)`, close `c2`, and print `string(b)`.",
    ],
    keyTakeaway:
      "TCP provides a reliable byte stream without message boundaries; use `net.Pipe()` to test your framing logic in memory without real sockets.",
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

TCP spends round trips on handshakes, acknowledgments, and retransmitting lost packets. For DNS lookups, StatsD metrics, or fast-paced game state, waiting for a lost packet is worse than skipping it and reading the next one. UDP sends standalone packets called datagrams with no connection setup and no delivery guarantee.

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

## Resolve addresses before binding or sending

\`net.ResolveUDPAddr("udp", hostPort)\` parses a host and port string into a \`*net.UDPAddr\` struct with separate \`IP\` and \`Port\` fields. You can pass \`"udp4"\` or \`"udp6"\` if you need to force IPv4 or IPv6, or \`"udp"\` to accept either.

Once you have an address, \`net.ListenPacket("udp", ":9001")\` opens a socket that receives datagrams via \`ReadFrom\` and sends replies via \`WriteTo\`. Each \`ReadFrom\` call returns one complete datagram along with the sender's address.

> **Gotcha:** UDP packets larger than the network path's MTU (usually around 1400 bytes) get fragmented and are much more likely to drop. Keep UDP payloads small, ideally under 1200 bytes.

## When to reach for UDP

Use UDP when fresh data matters more than every single packet arriving, or when a single request-reply fits in one packet like DNS. If you need reliable delivery, use TCP instead of rebuilding TCP on top of UDP.`,
    exercise: `You are parsing a UDP target configuration string before opening a metrics socket. Resolve \`"127.0.0.1:9001"\` into a \`*net.UDPAddr\` and print its port number.

1. Call \`net.ResolveUDPAddr("udp", "127.0.0.1:9001")\`.
2. Print \`"udp_port:"\` followed by \`addr.Port\`.

\`\`\`
Expected output:
udp_port: 9001
\`\`\``,
    hints: [
      "`net.ResolveUDPAddr` parses a `host:port` string into a `*net.UDPAddr` struct.",
      "Pass `\"udp\"` as the network and `\"127.0.0.1:9001\"` as the address.",
      "Print the port with `fmt.Println(\"udp_port:\", addr.Port)`.",
    ],
    keyTakeaway:
      "UDP trades delivery guarantees for low-overhead datagrams; use `net.ResolveUDPAddr` and `net.ListenPacket` when fresh data matters more than retries.",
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

Every outbound network call to a hostname like \`api.example.com\` starts with a DNS lookup to find its IP addresses. If your DNS server stalls and your lookup has no deadline, your goroutine hangs before it even opens a TCP connection. Go's \`net.Resolver\` puts \`context.Context\` in front of every lookup so you stay in control.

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

Older helper functions like \`net.LookupHost(host)\` do not accept a \`context.Context\`. If the system resolver hangs, you cannot cancel the call cleanly.

Calling \`net.DefaultResolver.LookupHost(ctx, host)\` lets you attach a timeout or cancellation signal. When \`ctx\` expires, the lookup returns an error right away instead of leaking a blocked goroutine.

> **Why it matters:** in container environments like Kubernetes, DNS timeouts are a common source of mysterious latency spikes. Always pass a bounded context to \`net.Resolver\` methods in production code.

## Customizing the resolver

If you need to query a specific DNS server instead of the OS default, construct a \`&net.Resolver{PreferGo: true, Dial: ...}\`. For most services, \`net.DefaultResolver\` with a timeout context is all you need.

## Never resolve without a deadline

Prefer \`net.DefaultResolver.LookupHost(ctx, host)\` over the context-free \`net.LookupHost\` so every DNS call respects your request deadline.`,
    exercise: `You are writing a startup preflight check to verify local hostname resolution works before starting your server. Resolve \`"localhost"\` with \`net.DefaultResolver.LookupHost\` and confirm at least one address comes back.

1. Call \`addrs, err := net.DefaultResolver.LookupHost(context.Background(), "localhost")\`.
2. Print \`resolved=true\` when \`err == nil && len(addrs) > 0\`.

\`\`\`
Expected output:
resolved=true
\`\`\``,
    hints: [
      "`net.DefaultResolver.LookupHost` accepts a `context.Context` and a hostname string.",
      "Check both `err == nil` and `len(addrs) > 0` to confirm resolution succeeded.",
      "Print the result using `fmt.Printf(\"resolved=%v\\n\", err == nil && len(addrs) > 0)`.",
    ],
    keyTakeaway:
      "Use `net.DefaultResolver` methods with a `context.Context` so DNS lookups can be canceled and never hang indefinitely.",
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

Most Go web services speak JSON over HTTP. When every handler sets headers, picks status codes, and encodes errors in its own way, small bugs creep in: a missing \`Content-Type\`, a \`200 OK\` on an error path, or an unlogged encode failure. A couple of tiny helpers keep your entire API consistent.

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

## Put response boilerplate in one helper

Every JSON endpoint needs the same three steps: set \`Content-Type\` to \`application/json\`, write the HTTP status code, and encode the Go value into \`w\`. Repeating those three lines in twenty handlers guarantees someone will eventually call \`w.WriteHeader\` before \`w.Header().Set\`, silently dropping the content type.

Putting them in \`writeJSON\` fixes the order once. Any struct with JSON tags, any slice, or any \`map[string]string\` works as \`v\`.

> **Gotcha:** \`json.NewEncoder(w).Encode(v)\` writes directly to the response stream and appends a newline. If encoding fails halfway through, the status code \`200\` has already been sent on the wire, so log the error on the server rather than trying to change the status.

## Design URLs around resources, not actions

In REST, the HTTP method is the verb and the URL is the noun. Use \`GET /orders\` to list, \`POST /orders\` to create, \`GET /orders/{id}\` to fetch one, and \`DELETE /orders/{id}\` to remove it. Avoid RPC-style paths like \`/createOrder\` or \`/deleteUserById\`, which fight standard routing and caching.

Keep error responses in the same shape across every endpoint, such as \`{"error": "order not found"}\`. Clients should never have to guess whether an error comes back as plain text or JSON.

## Close with a clean boundary

Keep your handlers thin: decode the request, call your domain function, and pass the result to \`writeJSON\`. When every handler follows the same three-step shape, adding a new endpoint takes minutes instead of guesswork.`,
    exercise: `You are building a health-check endpoint for a new JSON service and want a reusable helper for all future routes. Implement \`writeJSON\` and use it to return a healthy status payload.

1. In \`writeJSON(w http.ResponseWriter, status int, v any)\`, set \`Content-Type\` to \`application/json\`.
2. Call \`w.WriteHeader(status)\`, then encode \`v\` with \`json.NewEncoder(w).Encode(v)\`.
3. In \`main\`, call \`writeJSON\` on an \`httptest.ResponseRecorder\` with \`http.StatusOK\` and \`map[string]string{"status": "healthy"}\`, then print the trimmed body.

\`\`\`
Expected output:
{"status":"healthy"}
\`\`\``,
    hints: [
      "Response headers must be set before calling `w.WriteHeader` or writing any body bytes.",
      "Set `w.Header().Set(\"Content-Type\", \"application/json\")`, call `w.WriteHeader(status)`, and run `json.NewEncoder(w).Encode(v)`.",
      "Call `writeJSON(rec, http.StatusOK, map[string]string{\"status\": \"healthy\"})` and print `strings.TrimSpace(rec.Body.String())`.",
    ],
    keyTakeaway:
      "Extract a small `writeJSON` helper so every handler sets `Content-Type`, writes the status code, and encodes JSON in the exact right order.",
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

APIs evolve. Sooner or later you need to rename a JSON field, change a status code, or split an endpoint, and existing mobile apps or partner integrations will break if you change it in place. Versioning lets you ship \`v2\` without breaking \`v1\` callers.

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

## Sub-routers keep versions isolated

With \`http.NewServeMux()\`, you can build a dedicated mux for \`v1\` and another for \`v2\`. Each mux registers short, clean paths like \`/status\` or \`/orders\` without repeating \`/v1\` on every route.

When a request arrives for \`/v1/status\`, \`http.StripPrefix("/v1", v1)\` removes \`/v1\` from \`r.URL.Path\` before passing the request to \`v1\`. The sub-router sees \`/status\` and matches its route normally.

> **Gotcha:** the trailing slash in \`root.Handle("/v1/", ...)\` and the lack of a trailing slash in \`http.StripPrefix("/v1", ...)\` are both intentional. If you strip \`"/v1/"\` instead of \`"/v1"\`, the remaining path becomes \`"status"\` without a leading slash, and \`v1\` will not match \`"/status"\`.

## What happens when you retire an old version

Because \`v1\` lives in its own mux and handler functions, deprecating it later is straightforward. You can wrap the \`v1\` mux in middleware that adds a \`Sunset\` header or logs which clients still call it, without touching \`v2\` code at all.

## Plan for v2 on day one

Prefix your public routes with \`/v1/\` from the first commit. Mounting a sub-mux with \`http.StripPrefix\` costs three lines of setup and saves you from painful migrations later.`,
    exercise: `You are splitting your server routes so \`v1\` endpoints live in their own sub-router. Mount a \`v1\` mux under \`/v1/\` and verify that a request to \`/v1/status\` reaches it.

1. Create \`v1 := http.NewServeMux()\` and register \`/status\` to write \`v1-ok\`.
2. Mount \`v1\` on \`root\` under \`"/v1/"\` using \`http.StripPrefix("/v1", v1)\`.
3. Send a \`GET /v1/status\` request through \`root\` using \`httptest.NewRecorder()\` and print the response body.

\`\`\`
Expected output:
v1-ok
\`\`\``,
    hints: [
      "A sub-router registers paths without the version prefix, and `http.StripPrefix` removes the prefix before forwarding.",
      "Use `root.Handle(\"/v1/\", http.StripPrefix(\"/v1\", v1))` so `/v1/status` becomes `/status` inside `v1`.",
      "Register `v1.HandleFunc(\"/status\", ...)` writing `v1-ok`, then serve `httptest.NewRequest(\"GET\", \"/v1/status\", nil)` on `root`.",
    ],
    keyTakeaway:
      "Mount versioned sub-routers with `http.StripPrefix(\"/v1\", v1Mux)` so each API version stays isolated and easy to evolve.",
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

One buggy client script in an infinite loop can flood your API and starve every other user. Rate limiting puts a ceiling on how many requests a caller can make in a window, rejecting extras fast with \`429 Too Many Requests\`.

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

## How a token bucket works in Go

A buffered channel of \`struct{}\` makes a clean, lock-free token bucket. Its capacity is your burst size. Filling the channel puts tokens in the bucket.

When a request arrives, a non-blocking \`select\` tries to take one token from the channel. If a token is available, the request proceeds. If the channel is empty, the \`default\` branch runs right away and returns \`429\` without blocking the goroutine.

> **Why it matters:** never block inside a rate-limiter check when you want to reject excess traffic. A blocking receive (\`<-tokens\` without \`default\`) queues callers in memory instead of shedding load, which makes overload worse.

## From a toy bucket to production

In a real server, a background ticker refills the bucket at a steady rate, or you use \`golang.org/x/time/rate.Limiter\` per IP address or API key. When you return \`429 Too Many Requests\`, include a \`Retry-After\` header so well-behaved clients know when to try again.

## Shed load early

Put rate limiting in middleware before database queries or heavy JSON parsing. Rejecting an extra request in microseconds protects the rest of your stack.`,
    exercise: `You are protecting an endpoint from bursts by allowing at most 2 requests before rejecting extras. Simulate 3 consecutive requests against a 2-token buffered channel bucket.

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
      "A buffered channel of `struct{}` with a non-blocking `select` models a zero-cost token bucket.",
      "Pre-fill `tokens := make(chan struct{}, 2)` with two `struct{}{}` values before the loop.",
      "Inside the loop, use `select { case <-tokens: fmt.Println(i, \"200\") default: fmt.Println(i, \"429\") }`.",
    ],
    keyTakeaway:
      "Rate-limit callers at the middleware layer using a non-blocking token check and return `429 Too Many Requests` when the bucket is empty.",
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

Networks stall. A slow database query, a hung upstream API, or a client trickling bytes one at a time can tie up goroutines until your server runs out of memory. Every network boundary in Go needs an explicit timeout.

| Layer | Where to set it | What it prevents |
| :--- | :--- | :--- |
| Server headers | \`http.Server.ReadHeaderTimeout\` | Slowloris header attacks |
| Server handler | \`http.TimeoutHandler\` | Handlers running past SLA |
| Client request | \`http.Client.Timeout\` | Hanging outbound calls |
| Per-call deadline | \`context.WithTimeout\` | Stalled DB or RPC calls |

\`\`\`go
h := http.TimeoutHandler(slowHandler, 5*time.Millisecond, "timeout")
\`\`\`

## Bound slow handlers with TimeoutHandler

\`http.TimeoutHandler(h, dt, msg)\` wraps any \`http.Handler\` and gives it at most \`dt\` to finish. If the handler does not complete in time, \`TimeoutHandler\` sends \`503 Service Unavailable\` with \`msg\` to the client and cancels \`r.Context()\`.

Your handler should also watch \`r.Context().Done()\` when doing database or HTTP work. \`TimeoutHandler\` replies to the client immediately, so if your handler ignores context cancellation, the background goroutine will keep running until it finishes.

> **Gotcha:** \`http.Server.WriteTimeout\` and \`http.TimeoutHandler\` do not replace each other. \`WriteTimeout\` kills the underlying TCP connection if writing takes too long, while \`http.TimeoutHandler\` returns a clean HTTP \`503\` response to the caller.

## Clients need timeouts too

By default, \`http.DefaultClient\` has \`Timeout: 0\`, which means wait forever. Always create your own \`&http.Client{Timeout: 10 * time.Second}\` or pass a \`context.WithTimeout\` to \`http.NewRequestWithContext\`.

## Never ship an unbounded wait

Treat every \`0\` timeout in Go as a bug waiting for a bad network day. Set deadlines on both the server and the client before deploying.`,
    exercise: `You have an endpoint backed by a slow dependency and need to cap how long callers wait. Wrap the slow handler with \`http.TimeoutHandler\` so requests timing out return \`503\`.

1. Create a handler \`slow\` that sleeps for \`30 * time.Millisecond\`.
2. Wrap it with \`http.TimeoutHandler(slow, 5*time.Millisecond, "timeout")\`.
3. Serve a \`GET /\` request into \`httptest.NewRecorder()\` and print \`rec.Code\`.

\`\`\`
Expected output:
503
\`\`\``,
    hints: [
      "`http.TimeoutHandler` wraps an `http.Handler` and returns `503 Service Unavailable` if it exceeds the duration.",
      "Pass `slow`, `5*time.Millisecond`, and `\"timeout\"` to `http.TimeoutHandler`.",
      "Call `h.ServeHTTP(rec, httptest.NewRequest(\"GET\", \"/\", nil))` and print `rec.Code`.",
    ],
    keyTakeaway:
      "Set explicit timeouts on every server and client boundary in Go; unbounded waits lead to goroutine and socket exhaustion.",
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
