import type { Lesson } from "@/types/curriculum";

export const MODULE_30_LESSONS: Lesson[] = [
  {
    id: "30-01",
    moduleId: "30-real-world-patterns",
    title: "io.Reader and io.Writer as the Seam",
    slug: "io-reader-and-writer",
    explanationMarkdown: `# io.Reader and io.Writer as the Seam

Your function takes a file path. To test it, you create a real file, write bytes into it, call the function, read the result back, and delete the file. Then a coworker wants the same transform over an HTTP body. You copy the function and change three lines. Now there are two copies, and the next bug gets fixed in one of them.

Go offers a better seam, and it is two interfaces with one method each.

| Interface | Method | What it means |
| :--- | :--- | :--- |
| \`io.Reader\` | \`Read(p []byte) (int, error)\` | "fill up to \`len(p)\` bytes" |
| \`io.Writer\` | \`Write(p []byte) (int, error)\` | "take these bytes" |

## A function that takes a Reader works on anything

\`\`\`go
func shout(r io.Reader, w io.Writer) error {
	data, err := io.ReadAll(r)
	if err != nil {
		return err
	}
	_, err = io.WriteString(w, strings.ToUpper(string(data)))
	return err
}
\`\`\`

That function never mentions a file, a socket, or a buffer. Call it with \`strings.NewReader("hi")\` and a \`bytes.Buffer\` in a test. Call it with \`os.Stdin\` and \`os.Stdout\` in a CLI. Call it with \`r.Body\` and \`w\` in an HTTP handler. The same code runs in all three places.

You do not register anything and you do not write an adapter. \`*os.File\`, \`net.Conn\`, \`bytes.Buffer\`, \`strings.Reader\`, and the \`Body\` field of \`http.Response\` all have the right methods, so all of them fit.

## Read returns two values for a reason

\`Read\` may fill fewer bytes than you offered. A short read is normal, not an error. It also signals the end with \`io.EOF\`, and it may hand you the last bytes in the same call that reports \`io.EOF\`. So you always use the \`n\` bytes first, then look at the error.

\`io.ReadAll\` hides that loop, which is why it is the right call for a request body and the wrong call for a 4 GB export. When the data does not fit in memory, you keep the loop and process one chunk at a time.

## The narrow interface is the test seam

A fake reader is a type with one method. That is the whole reason the standard library is built this way. Your code depends on the behavior it needs, not on where the bytes come from.

> **Gotcha:** a function that writes to \`os.Stdout\` directly cannot be tested without capturing the process output. Take a \`w io.Writer\` parameter instead and pass \`os.Stdout\` only in \`main\`. One parameter removes the whole problem.

The same idea applies to time, randomness, and the network: take the thing you call as a parameter, and the test can hand you a fake. \`io.Reader\` and \`io.Writer\` are just the two most common cases.

## Keep the interface at the edge

Put \`io.Reader\` and \`io.Writer\` in the function signature, and let \`main\` decide what the real source is. Do not put them in every struct field. A struct that stores an \`io.Reader\` is harder to reason about than one that takes it per call, because the reader can be half consumed and nobody can see that from the type.

The practical rule: if a function only needs bytes in or bytes out, take \`io.Reader\` or \`io.Writer\` and stop naming files, buffers, and sockets in your own code.`,
    exercise: `Your team has a banner formatter that both the CLI and the HTTP service call. It must not care where the bytes come from. Finish \`shout\` so it reads the whole reader, uppercases the text, and writes it to the writer.

1. Read every byte from \`r\` with \`io.ReadAll\`.
2. Convert the bytes to a string, uppercase it with \`strings.ToUpper\`, and write it to \`w\` with \`io.WriteString\`.
3. Return the error from the write instead of a bare \`nil\`.
4. Keep the input's trailing newline. The buffer should end up holding 8 bytes.

\`\`\`
Expected output:
out: SHIP IT
bytes: 8
\`\`\``,
    hints: [
      "`io.ReadAll(r)` returns `([]byte, error)` and reads until `io.EOF`.",
      "Uppercase the string, then hand it to the writer: `io.WriteString(w, strings.ToUpper(string(data)))`.",
      "Return the error from `io.WriteString`. Leave the newline in `ship it` so the buffer holds 8 bytes, not 7.",
    ],
    keyTakeaway:
      "Take `io.Reader` and `io.Writer` at the edge of a function instead of a file or a socket. Then one implementation serves tests, files, and HTTP bodies.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"io"
	"strings"
)

func shout(r io.Reader, w io.Writer) error {
	// TODO: read everything from r, uppercase it, write it to w
	return nil
}

func main() {
	var buf bytes.Buffer
	if err := shout(strings.NewReader("ship it\\n"), &buf); err != nil {
		fmt.Println("error:", err)
		return
	}
	fmt.Println("out:", strings.TrimSpace(buf.String()))
	fmt.Println("bytes:", buf.Len())
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"io"
	"strings"
)

func shout(r io.Reader, w io.Writer) error {
	data, err := io.ReadAll(r)
	if err != nil {
		return err
	}
	_, err = io.WriteString(w, strings.ToUpper(string(data)))
	return err
}

func main() {
	var buf bytes.Buffer
	if err := shout(strings.NewReader("ship it\\n"), &buf); err != nil {
		fmt.Println("error:", err)
		return
	}
	fmt.Println("out:", strings.TrimSpace(buf.String()))
	fmt.Println("bytes:", buf.Len())
}
`,
    tests: [
      {
        id: "t1",
        description: "Uppercases the whole stream and reports 8 bytes",
        type: "stdout_exact",
        expected: "out: SHIP IT\nbytes: 8",
      },
    ],
  },
  {
    id: "30-02",
    moduleId: "30-real-world-patterns",
    title: "JSON In and Out with Struct Tags",
    slug: "json-with-struct-tags",
    explanationMarkdown: `# JSON In and Out with Struct Tags

An upstream service sends you this payload:

\`\`\`json
{"id":"A-1","customer":"ada","total_cents":1250}
\`\`\`

You write a struct with obvious field names, decode, and get the right ID and customer but a total of \`0\`. Nothing returns an error. The field names on the wire are \`id\`, \`customer\`, and \`total_cents\`; your Go fields are \`ID\`, \`Customer\`, and \`Total\`.

Go matches JSON keys to field names without caring about case, so \`id\` finds \`ID\`. It does not know that \`total_cents\` means \`Total\`. A struct tag closes that gap.

| Tag | Effect |
| :--- | :--- |
| \`json:"id"\` | use \`id\` as the key on the wire |
| \`json:"-"\` | never read or write this field |
| \`json:"name,omitempty"\` | skip the field when it holds the zero value |
| \`json:",string"\` | store a number as a quoted JSON string |

## The tag is the contract

The tag names the wire format. The field name is your code's business. That split lets you rename a Go field during a refactor without breaking every client, and it lets you keep Go's exported-name rules while the API uses snake case.

\`\`\`go
type Order struct {
	ID    string \`json:"id"\`
	Total int    \`json:"total_cents"\`
}
\`\`\`

Decoding and encoding both read the same tag, so the two directions cannot drift apart. That is the main reason to use one struct for both instead of two hand-written maps.

## Case-insensitive matching is not a substitute

Without a tag, \`json.Unmarshal\` will match \`"ID"\` and \`"id"\` to the field \`ID\`. It will not match \`"total_cents"\` to \`Total\`, because the underscore is a different character, not a different case. The failure is silent: the field keeps its zero value.

This is the most common JSON bug in Go, and it is invisible in review. If a decoded number is always \`0\`, check the tag before you check the database.

## A dash keeps a field inside the process

\`json:"-"\` means the field is skipped in both directions. Use it for internal state, cached values, and anything that must never reach a client. Note the difference from \`json:"-,"\`, which names the key \`-\` and still sends the field.

## omitempty changes the shape, not the meaning

With \`omitempty\`, a zero string, zero number, empty slice, or nil pointer disappears from the output. That is useful for optional fields and dangerous for required ones: a client that expects \`"count": 0\` gets no key at all and may read it as missing.

> **Rule of thumb:** tag every field that crosses a process boundary, even when the tag matches the field name. An explicit tag is a visible contract, and it stops a future rename from silently changing your API.

Encoding follows struct field order, so the output is deterministic. That makes it safe to compare in a test.

The practical rule: a struct tag is not decoration. It is the schema, and every field that leaves your program should declare one.`,
    exercise: `A partner sends orders as JSON with snake_case keys and one internal field you must never echo back. Fix the \`Order\` struct so it decodes correctly and encodes only the public fields.

1. Tag \`ID\`, \`Customer\`, and \`Total\` so they map to \`id\`, \`customer\`, and \`total_cents\`.
2. Tag \`Internal\` so it is skipped in both directions.
3. Decode the raw payload with \`json.Unmarshal\` into \`&o\`, then print the decoded line.
4. Encode \`o\` again with \`json.Marshal\` and print the result after \`encoded:\`.

\`\`\`
Expected output:
decoded: A-1 ada 1250
encoded: {"id":"A-1","customer":"ada","total_cents":1250}
\`\`\``,
    hints: [
      "A struct tag sits after the field type inside backticks, like `json:\"id\"`.",
      "`json.Unmarshal` needs a pointer: `json.Unmarshal([]byte(raw), &o)`.",
      'Put `json:"total_cents"` on `Total` and `json:"-"` on `Internal`.',
    ],
    keyTakeaway:
      "A JSON struct tag defines the wire name for a field. Without one, `total_cents` never reaches a field called `Total`, and the value silently stays zero.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Order struct {
	ID       string
	Customer string
	Total    int
	Internal string
}

func main() {
	raw := \`{"id":"A-1","customer":"ada","total_cents":1250,"internal":"ignore-me"}\`

	var o Order
	if err := json.Unmarshal([]byte(raw), &o); err != nil {
		fmt.Println("decode error:", err)
		return
	}
	fmt.Printf("decoded: %s %s %d\\n", o.ID, o.Customer, o.Total)

	o.Internal = "do not ship"
	out, err := json.Marshal(o)
	if err != nil {
		fmt.Println("encode error:", err)
		return
	}
	fmt.Println("encoded:", string(out))
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"fmt"
)

type Order struct {
	ID       string \`json:"id"\`
	Customer string \`json:"customer"\`
	Total    int    \`json:"total_cents"\`
	Internal string \`json:"-"\`
}

func main() {
	raw := \`{"id":"A-1","customer":"ada","total_cents":1250,"internal":"ignore-me"}\`

	var o Order
	if err := json.Unmarshal([]byte(raw), &o); err != nil {
		fmt.Println("decode error:", err)
		return
	}
	fmt.Printf("decoded: %s %s %d\\n", o.ID, o.Customer, o.Total)

	o.Internal = "do not ship"
	out, err := json.Marshal(o)
	if err != nil {
		fmt.Println("encode error:", err)
		return
	}
	fmt.Println("encoded:", string(out))
}
`,
    tests: [
      {
        id: "t1",
        description: "Decodes snake_case keys into the struct",
        type: "stdout_contains",
        expected: "decoded: A-1 ada 1250",
      },
      {
        id: "t2",
        description: "Encodes only the tagged public fields",
        type: "stdout_exact",
        expected:
          'decoded: A-1 ada 1250\nencoded: {"id":"A-1","customer":"ada","total_cents":1250}',
      },
    ],
  },
  {
    id: "30-03",
    moduleId: "30-real-world-patterns",
    title: "Streaming JSON with json.Decoder",
    slug: "streaming-json-with-decoder",
    explanationMarkdown: `# Streaming JSON with json.Decoder

The nightly export is 4 GB of newline-delimited JSON, one event per line. \`json.Unmarshal\` wants the entire file as one byte slice and one JSON value. You have neither. The file is not even a single value: it is a stream of objects.

\`json.Decoder\` reads one value at a time from an \`io.Reader\`, so memory stays flat no matter how long the stream is.

| Call | What it does |
| :--- | :--- |
| \`json.NewDecoder(r)\` | wraps any reader |
| \`dec.Decode(&v)\` | reads the next JSON value |
| \`dec.More()\` | reports whether another element follows inside an array |
| \`dec.Buffered()\` | exposes bytes already read but not consumed |
| \`io.EOF\` | the stream ended cleanly |

## Decode reads one value per call

\`\`\`go
dec := json.NewDecoder(strings.NewReader(stream))
for {
	var e Event
	err := dec.Decode(&e)
	if errors.Is(err, io.EOF) {
		break
	}
	if err != nil {
		return err
	}
	handle(e)
}
\`\`\`

Each call consumes exactly one value and leaves the reader positioned at the next one. The decoder skips whitespace and newlines between values, so you do not need to split lines yourself. That also means pretty-printed JSON and concatenated objects work with the same loop.

## io.EOF is the end, not a failure

The loop above treats \`io.EOF\` as a normal stop. Every other error is a real problem: a truncated object, a wrong type, a broken escape. If you print "error" for \`io.EOF\`, every clean run ends with a scary message.

> **Gotcha:** compare with \`errors.Is(err, io.EOF)\`, not \`err == io.EOF\`. The decoder currently returns the sentinel directly, but wrapping it later would break a direct comparison and turn a clean end into a logged failure.

## Streaming changes what you can report

With \`Unmarshal\` you either get every record or none. With a decoder you can process 900,000 records, hit a bad one, and still keep the work you did. That is usually what you want for an import, and it is why the importer should report the record number with the error.

The tradeoff is that a stream is not rewindable. If you need two passes over the same data, buffer it yourself or use a seekable reader.

## Use it for request bodies too

An HTTP body is an \`io.Reader\`. \`json.NewDecoder(r.Body).Decode(&req)\` is the standard way to read a JSON request without loading the whole body first. The same applies to arrays: call \`dec.Token()\` once to consume \`[\`, then loop while \`dec.More()\` to read each element.

The practical rule: reach for \`json.Decoder\` whenever the data arrives from a reader you do not control, and keep \`json.Unmarshal\` for small byte slices you already hold.`,
    exercise: `You are importing a stream of events from a partner feed. The feed is three JSON objects, one after another, with no enclosing array. Read all three with a decoder and stop cleanly at the end of the stream.

1. Create the decoder with \`json.NewDecoder(strings.NewReader(stream))\`.
2. Decode in a loop until \`errors.Is(err, io.EOF)\`.
3. Print each record as \`event <id>: <name>\`.
4. Print \`count: 3\` after the loop, using a counter you increment per record.

\`\`\`
Expected output:
event 1: ada
event 2: bob
event 3: cy
count: 3
\`\`\``,
    hints: [
      "`dec.Decode(&e)` consumes exactly one JSON value and leaves the reader at the next one.",
      "Loop forever, break on `errors.Is(err, io.EOF)`, and return on any other error.",
      "Declare `var e Event` inside the loop so each record starts from a zero value, and count after a successful decode.",
    ],
    keyTakeaway:
      "`json.Decoder` reads one value per call, so it handles streams larger than memory. Treat `io.EOF` as the normal end of the loop and every other error as a failure.",
    starterCode: `package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type Event struct {
	ID   int    \`json:"id"\`
	Name string \`json:"name"\`
}

func main() {
	stream := \`{"id":1,"name":"ada"}
{"id":2,"name":"bob"}
{"id":3,"name":"cy"}\`

	dec := json.NewDecoder(strings.NewReader(stream))

	// TODO: decode in a loop until io.EOF, printing each event

	var e Event
	if err := dec.Decode(&e); err != nil {
		fmt.Println("decode error:", err)
		return
	}
	fmt.Printf("event %d: %s\\n", e.ID, e.Name)
}
`,
    solutionCode: `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"strings"
)

type Event struct {
	ID   int    \`json:"id"\`
	Name string \`json:"name"\`
}

func main() {
	stream := \`{"id":1,"name":"ada"}
{"id":2,"name":"bob"}
{"id":3,"name":"cy"}\`

	dec := json.NewDecoder(strings.NewReader(stream))
	count := 0
	for {
		var e Event
		err := dec.Decode(&e)
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			fmt.Println("decode error:", err)
			return
		}
		count++
		fmt.Printf("event %d: %s\\n", e.ID, e.Name)
	}
	fmt.Println("count:", count)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints all three events from the stream",
        type: "stdout_exact",
        expected: "event 1: ada\nevent 2: bob\nevent 3: cy\ncount: 3",
      },
    ],
  },
  {
    id: "30-04",
    moduleId: "30-real-world-patterns",
    title: "HTTP Handlers as Plain Functions",
    slug: "http-handlers-as-functions",
    explanationMarkdown: `# HTTP Handlers as Plain Functions

You need to know what \`/health\` returns. Starting a server on port 8080 to find out is slow, it fails in CI when the port is taken, and it leaves a process behind when the test crashes.

A handler in Go is just a function with two arguments.

\`\`\`go
func health(w http.ResponseWriter, r *http.Request)
\`\`\`

That signature is the whole contract. \`http.HandlerFunc\` turns the function into an \`http.Handler\`, and \`ServeHTTP(w, r)\` calls it. Nothing in that path needs a socket.

## The mux is a map from pattern to handler

\`\`\`go
mux := http.NewServeMux()
mux.HandleFunc("/health", health)
\`\`\`

\`ServeMux\` holds the routes. \`HandleFunc\` registers a function and wraps it for you. The mux itself is also an \`http.Handler\`, so you can call \`mux.ServeHTTP(w, r)\` directly and get the full routing behavior: pattern matching, redirects, and the built-in 404.

That last part matters. A request to an unregistered path returns \`404 page not found\` from the mux, not from your code. You get that behavior in a test without writing it.

## Write the header before the body

The response has three parts and they go out in order: headers, status, body. \`w.Header().Set(...)\` must run before \`w.WriteHeader(...)\` or the first \`w.Write\`. Once the body starts, the header block is already on the wire.

\`\`\`go
w.Header().Set("Content-Type", "application/json")
w.WriteHeader(http.StatusOK)
fmt.Fprint(w, \`{"status":"ok"}\`)
\`\`\`

> **Gotcha:** a second \`WriteHeader\` call is ignored and logs "superfluous response.WriteHeader call". The first status wins, so a handler that writes 200 early cannot change its mind later.

## A handler does not return an error

This surprises people coming from other frameworks. Errors are reported by writing a status code and a body, not by returning. That is why the status mapping lesson later in this module puts a small switch at the end of the handler: it is the one place that decides what the client sees.

## Call it like a function when you can

For a quick check, \`health(rec, req)\` is a valid call. Use the mux when you want to test routing, and call the function directly when you want to test the function. Both are normal Go calls, and neither needs a listener.

The practical rule: register handlers on a mux, then serve requests into a recorder. Keep \`ListenAndServe\` in \`main\` and out of everything you want to test.`,
    exercise: `Your service exposes \`GET /health\` and returns a small JSON body. Wire the handler into a mux and call the mux in memory, then print what the client would see.

1. In \`health\`, set \`Content-Type\` to \`application/json\`.
2. Write status \`200\`, then write the body \`{"status":"ok"}\`.
3. Register the handler on a new \`http.ServeMux\` at \`/health\`.
4. Serve a \`GET\` request into \`httptest.NewRecorder()\` and print the code, content type, and body.

\`\`\`
Expected output:
code: 200
type: application/json
body: {"status":"ok"}
\`\`\``,
    hints: [
      "A handler is any function with the shape `func(w http.ResponseWriter, r *http.Request)`.",
      "Set the header first with `w.Header().Set(...)`, then call `w.WriteHeader(http.StatusOK)`.",
      "Serve the request with `mux.ServeHTTP(rec, req)` and read `rec.Code`, `rec.Header().Get(...)`, and `rec.Body.String()`.",
    ],
    keyTakeaway:
      "A handler is a plain function of a writer and a request. Register it on a mux, then call `mux.ServeHTTP` with a recorder to run the whole route in memory.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func health(w http.ResponseWriter, r *http.Request) {
	// TODO: set Content-Type, write status 200, write the JSON body
	w.WriteHeader(http.StatusNotFound)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", health)

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/health", nil)
	mux.ServeHTTP(rec, req)

	fmt.Println("code:", rec.Code)
	fmt.Println("type:", rec.Header().Get("Content-Type"))
	fmt.Println("body:", rec.Body.String())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func health(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	fmt.Fprint(w, \`{"status":"ok"}\`)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", health)

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/health", nil)
	mux.ServeHTTP(rec, req)

	fmt.Println("code:", rec.Code)
	fmt.Println("type:", rec.Header().Get("Content-Type"))
	fmt.Println("body:", rec.Body.String())
}
`,
    tests: [
      {
        id: "t1",
        description: "Returns 200 with a JSON content type",
        type: "stdout_contains",
        expected: "code: 200",
      },
      {
        id: "t2",
        description: "Writes the health JSON body",
        type: "stdout_exact",
        expected:
          'code: 200\ntype: application/json\nbody: {"status":"ok"}',
      },
    ],
  },
  {
    id: "30-05",
    moduleId: "30-real-world-patterns",
    title: "Testing Handlers Without a Server",
    slug: "testing-handlers-with-httptest",
    explanationMarkdown: `# Testing Handlers Without a Server

The handler works when you call it by hand. Then someone sends a POST and gets a 200 with a body that makes no sense. You need a test that covers three requests, and you do not want to start a server for each one.

\`net/http/httptest\` gives you two pieces: a recorder that implements \`http.ResponseWriter\`, and a request builder that returns a real \`*http.Request\`.

| Helper | What you get |
| :--- | :--- |
| \`httptest.NewRecorder()\` | a writer that records status, headers, and body |
| \`httptest.NewRequest(method, target, body)\` | a parsed request with a URL and headers |
| \`rec.Code\` | the status code the handler wrote |
| \`rec.Body.String()\` | the body bytes as a string |

## The recorder is the response

A recorder starts empty and fills up as the handler runs. \`rec.Code\` is set by \`WriteHeader\`, \`rec.Header()\` holds the headers, and \`rec.Body\` holds the bytes. After \`ServeHTTP\` returns, everything the client would have received is sitting in that struct.

That makes the assertion boring, which is the point: compare a number, a header, and a string.

## NewRequest gives you a real request

\`httptest.NewRequest\` parses the target the same way a server does, so \`r.URL.Path\` and \`r.URL.Query()\` work. Pass \`nil\` for a body on a GET, or \`strings.NewReader(...)\` when you need one.

The request is valid for the handler, not for the network. It has no connection behind it, which is exactly why the test is fast.

## Assert the status and the body

A handler that panics halfway may still leave a recorder with \`Code == 200\`, because the recorder's default is 200. A handler that forgets \`WriteHeader\` also reports 200. So a status check alone can pass on a broken response.

> **Gotcha:** \`rec.Code\` is 200 even when nothing was written. Always assert something about the body as well, and assert the exact string when the body is small.

## One table covers the cases

Put the method, the path, and the expected code in a slice, loop over it, and serve each request into a fresh recorder. A fresh recorder per row matters: reusing one leaks headers and body bytes from the previous case, and the failure looks like a handler bug.

The practical rule: build the request and the recorder in memory, serve the real mux, and assert the code plus the body for every case you care about.`,
    exercise: `The \`/hello\` route behaves differently by method, and unknown paths must 404. You want one test run that covers all three cases.

1. Build a mux with a \`/hello\` handler that returns \`hello\` for GET and status \`405\` with \`method not allowed\` for anything else.
2. Put the three cases in a slice: \`GET /hello\`, \`POST /hello\`, and \`GET /nope\`.
3. For each case, serve it into a fresh \`httptest.NewRecorder()\` and print \`<method> <path> -> <code> <body>\`.
4. Trim the body with \`strings.TrimSpace\` so the mux's trailing newline does not show up.

\`\`\`
Expected output:
GET /hello -> 200 hello
POST /hello -> 405 method not allowed
GET /nope -> 404 404 page not found
\`\`\``,
    hints: [
      "Each row needs its own `httptest.NewRecorder()`, or headers and body bytes leak between cases.",
      "Serve with `mux.ServeHTTP(rec, httptest.NewRequest(c.method, c.path, nil))`.",
      "The mux writes `404 page not found` plus a newline, so wrap `rec.Body.String()` in `strings.TrimSpace`.",
    ],
    keyTakeaway:
      "`httptest.NewRecorder` plus `httptest.NewRequest` runs a real mux with no listener. Assert the status and the body together, because the recorder reports 200 by default.",
    starterCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func newMux() *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("/hello", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			w.WriteHeader(http.StatusMethodNotAllowed)
			fmt.Fprint(w, "method not allowed")
			return
		}
		fmt.Fprint(w, "hello")
	})
	return mux
}

func main() {
	mux := newMux()

	cases := []struct {
		method string
		path   string
	}{
		{http.MethodGet, "/hello"},
		{http.MethodPost, "/hello"},
		{http.MethodGet, "/nope"},
	}

	for _, c := range cases {
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(c.method, c.path, nil)
		mux.ServeHTTP(rec, req)

		// TODO: print method, path, status, and trimmed body on one line
		fmt.Println(rec.Code)
	}
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func newMux() *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("/hello", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			w.WriteHeader(http.StatusMethodNotAllowed)
			fmt.Fprint(w, "method not allowed")
			return
		}
		fmt.Fprint(w, "hello")
	})
	return mux
}

func main() {
	mux := newMux()

	cases := []struct {
		method string
		path   string
	}{
		{http.MethodGet, "/hello"},
		{http.MethodPost, "/hello"},
		{http.MethodGet, "/nope"},
	}

	for _, c := range cases {
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(c.method, c.path, nil)
		mux.ServeHTTP(rec, req)
		fmt.Printf("%s %s -> %d %s\\n", c.method, c.path, rec.Code, strings.TrimSpace(rec.Body.String()))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Covers the happy path, the wrong method, and the unknown route",
        type: "stdout_exact",
        expected:
          "GET /hello -> 200 hello\nPOST /hello -> 405 method not allowed\nGET /nope -> 404 404 page not found",
      },
    ],
  },
  {
    id: "30-06",
    moduleId: "30-real-world-patterns",
    title: "HTTP Clients with Timeouts and Context",
    slug: "http-clients-with-context",
    explanationMarkdown: `# HTTP Clients with Timeouts and Context

\`http.Get\` uses \`http.DefaultClient\`, which has no timeout. If the upstream accepts the connection and then goes quiet, your goroutine waits forever. Under load those goroutines pile up until the process runs out of memory.

Two separate limits fix this, and you usually want both.

| Knob | What it covers | How you set it |
| :--- | :--- | :--- |
| \`Client.Timeout\` | the whole exchange, including reading the body | \`&http.Client{Timeout: 2 * time.Second}\` |
| Context deadline | the call, plus cancellation from the caller | \`context.WithTimeout\` |
| \`Transport\` | how the bytes actually travel | \`&http.Client{Transport: ...}\` |

## The client owns the timeout

A timeout on the client is a hard ceiling for one call. It covers dialing, sending, waiting for headers, and reading the body. There is no separate knob for each phase unless you build a custom transport.

\`\`\`go
client := &http.Client{Timeout: 2 * time.Second}
\`\`\`

Do not use \`http.DefaultClient\` in a service. It is shared, it has no timeout, and any code in the process can change its settings.

## Context carries the caller's deadline

The context is how a deadline travels through your code. If an HTTP request arrives with a 500ms budget, you pass its context to the upstream call, and the upstream work is cancelled when the budget runs out.

\`\`\`go
req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
\`\`\`

Never build the request with \`http.NewRequest\` and then attach the context later. \`NewRequestWithContext\` is the one call that puts the deadline on the request from the start.

> **Gotcha:** \`Client.Timeout\` covers the body read as well. A 2s timeout on a call that streams a large response fails in the middle of the read, and the error looks like a network fault.

## RoundTripper is the test seam

A transport has one method: \`RoundTrip(*http.Request) (*http.Response, error)\`. The client calls it and does not care whether the bytes went to a socket. A fake that prints the request and returns a canned response lets you test the timeout wiring and the URL with no network at all.

The same seam is how proxies, retries, and tracing are added: wrap the real transport, inspect the request, call the inner one.

## Cancel as soon as you are done

\`context.WithTimeout\` returns a cancel function. Call it with \`defer\` even when the call succeeds. It releases the timer and tells the runtime the context is finished. A leaked cancel is a small leak that adds up in a busy server.

The practical rule: every outbound call gets a context with a deadline and a client with a timeout. Neither one alone covers the whole exchange.`,
    exercise: `You are writing the client for a health check, and the test suite must not open a socket. Build the request with a deadline, send it through a fake transport, and print what happened.

1. Create a context with a 2 second timeout and defer its cancel function.
2. Build the request with \`http.NewRequestWithContext\` for \`GET https://api.example.com/health\`.
3. Give the client a 2 second \`Timeout\` and \`fakeTransport{}\` as its \`Transport\`.
4. Print \`deadline set:\` before the call, then \`status:\` and \`body:\` after it.

\`\`\`
Expected output:
deadline set: true
would send: GET https://api.example.com/health
status: 200
body: {"ok":true}
\`\`\``,
    hints: [
      "`context.WithTimeout(context.Background(), 2*time.Second)` returns the context and a cancel function.",
      "`http.NewRequestWithContext(ctx, http.MethodGet, url, nil)` puts the deadline on the request itself.",
      "Set both fields on the client: `&http.Client{Timeout: 2 * time.Second, Transport: fakeTransport{}}`.",
    ],
    keyTakeaway:
      "Every outbound request needs a context deadline and a client timeout. `RoundTripper` is the seam that lets you test the client without a socket.",
    starterCode: `package main

import (
	"fmt"
	"io"
	"net/http"
	"strings"
)

type fakeTransport struct{}

func (fakeTransport) RoundTrip(req *http.Request) (*http.Response, error) {
	fmt.Printf("would send: %s %s\\n", req.Method, req.URL.String())
	return &http.Response{
		StatusCode: 200,
		Status:     "200 OK",
		Header:     make(http.Header),
		Body:       io.NopCloser(strings.NewReader(\`{"ok":true}\`)),
		Request:    req,
	}, nil
}

func main() {
	// TODO: build the request with a context that has a deadline
	req, err := http.NewRequest(http.MethodGet, "https://api.example.com/health", nil)
	if err != nil {
		fmt.Println("build error:", err)
		return
	}

	client := &http.Client{
		Transport: fakeTransport{},
	}

	resp, err := client.Do(req)
	if err != nil {
		fmt.Println("request error:", err)
		return
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		fmt.Println("read error:", err)
		return
	}

	fmt.Println("status:", resp.StatusCode)
	fmt.Println("body:", string(body))
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

type fakeTransport struct{}

func (fakeTransport) RoundTrip(req *http.Request) (*http.Response, error) {
	fmt.Printf("would send: %s %s\\n", req.Method, req.URL.String())
	return &http.Response{
		StatusCode: 200,
		Status:     "200 OK",
		Header:     make(http.Header),
		Body:       io.NopCloser(strings.NewReader(\`{"ok":true}\`)),
		Request:    req,
	}, nil
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	_, hasDeadline := ctx.Deadline()
	fmt.Println("deadline set:", hasDeadline)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://api.example.com/health", nil)
	if err != nil {
		fmt.Println("build error:", err)
		return
	}

	client := &http.Client{
		Timeout:   2 * time.Second,
		Transport: fakeTransport{},
	}

	resp, err := client.Do(req)
	if err != nil {
		fmt.Println("request error:", err)
		return
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		fmt.Println("read error:", err)
		return
	}

	fmt.Println("status:", resp.StatusCode)
	fmt.Println("body:", string(body))
}
`,
    tests: [
      {
        id: "t1",
        description: "Puts a deadline on the request context",
        type: "stdout_contains",
        expected: "deadline set: true",
      },
      {
        id: "t2",
        description: "Sends through the fake transport and reads the response",
        type: "stdout_exact",
        expected:
          'deadline set: true\nwould send: GET https://api.example.com/health\nstatus: 200\nbody: {"ok":true}',
      },
    ],
  },
  {
    id: "30-07",
    moduleId: "30-real-world-patterns",
    title: "Table-Driven Tests that Catch Regressions",
    slug: "table-driven-tests",
    explanationMarkdown: `# Table-Driven Tests that Catch Regressions

A slug validator has one job and many ways to be wrong: empty input, uppercase letters, a space, a trailing dash, a digit where a letter belongs. Writing one test function per case hides the pattern and makes the last case easy to forget.

A table puts every case in one place, and the loop stays the same.

\`\`\`go
cases := []struct {
	name string
	in   string
	want bool
}{
	{"empty", "", false},
	{"simple", "go-rocks", true},
	{"upper", "Go", false},
}
\`\`\`

## The table is the test

The table holds the inputs and the expected answers. The loop holds the comparison. Adding a case means adding one line, and it is impossible to add a case that skips the assertion.

This shape also documents the behavior. A reader can see every accepted and rejected input in one screen, which is faster than reading twelve function bodies.

## Name every row

The name is not decoration. When the suite runs with \`go test -run\`, the name is how you run one case. In a failure message it is how you know which input broke.

Use the input itself when it is readable, and a short label when it is not. \`upper\` is better than \`case_2\`.

## Report the input, the result, and the expectation

\`\`\`go
fmt.Printf("%s %s got=%v want=%v\\n", status, tc.name, got, tc.want)
\`\`\`

A failure line must let someone reproduce the bug without opening the file. \`FAIL upper got=true want=false\` does that. A bare \`FAIL\` does not, and neither does a line that prints only the index.

> **Gotcha:** do not compute the expected value inside the table. If \`want\` is built with the same helper the code uses, the test agrees with the bug. Write literals.

## One failure should not hide the rest

Count the failures and print the total at the end instead of returning on the first mismatch. One run then shows every broken case, and you fix them in one pass. \`t.Run(tc.name, ...)\` gives each row its own subtest for the same reason.

A table also makes the cost of a new case obvious: one line and one run. When the suite grows past a handful of cases, that low cost is what keeps people adding them instead of skipping the awkward input.

The practical rule: when the same check runs on many inputs, put the inputs in a table, name each row, and print enough on failure to reproduce it.`,
    exercise: `The slug validator is used by the blog and the docs site, and a regression here breaks published URLs. Run the whole table so every case is checked in one pass.

1. Loop over \`cases\` and call \`validSlug(tc.in)\`.
2. Print \`PASS\` when the result matches \`tc.want\`, otherwise \`FAIL\`, in the form \`<status> <name> got=<got> want=<want>\`.
3. Count the failures in a variable.
4. Print \`failed=<n>\` after the loop.

\`\`\`
Expected output:
PASS empty got=false want=false
PASS simple got=true want=true
PASS digits got=true want=true
PASS space got=false want=false
PASS upper got=false want=false
failed=0
\`\`\``,
    hints: [
      "`for _, tc := range cases` gives you one row per iteration, with `tc.name`, `tc.in`, and `tc.want`.",
      "Set `status := \"PASS\"`, switch it to `\"FAIL\"` and increment `failed` when `got != tc.want`.",
      'Print the row with `fmt.Printf("%s %s got=%v want=%v\\n", status, tc.name, got, tc.want)`.',
    ],
    keyTakeaway:
      "A table-driven test keeps inputs and expectations side by side and runs one loop over all of them. Name each row and print the input, the result, and the expectation on failure.",
    starterCode: `package main

import "fmt"

type testCase struct {
	name string
	in   string
	want bool
}

func validSlug(s string) bool {
	if s == "" {
		return false
	}
	for _, r := range s {
		switch {
		case r >= 'a' && r <= 'z':
		case r >= '0' && r <= '9':
		case r == '-':
		default:
			return false
		}
	}
	return true
}

func main() {
	cases := []testCase{
		{"empty", "", false},
		{"simple", "go-rocks", true},
		{"digits", "v2", true},
		{"space", "go rocks", false},
		{"upper", "Go", false},
	}

	// TODO: run every case, print PASS or FAIL, count the failures

	fmt.Printf("cases=%d\\n", len(cases))
}
`,
    solutionCode: `package main

import "fmt"

type testCase struct {
	name string
	in   string
	want bool
}

func validSlug(s string) bool {
	if s == "" {
		return false
	}
	for _, r := range s {
		switch {
		case r >= 'a' && r <= 'z':
		case r >= '0' && r <= '9':
		case r == '-':
		default:
			return false
		}
	}
	return true
}

func main() {
	cases := []testCase{
		{"empty", "", false},
		{"simple", "go-rocks", true},
		{"digits", "v2", true},
		{"space", "go rocks", false},
		{"upper", "Go", false},
	}

	failed := 0
	for _, tc := range cases {
		got := validSlug(tc.in)
		status := "PASS"
		if got != tc.want {
			status = "FAIL"
			failed++
		}
		fmt.Printf("%s %s got=%v want=%v\\n", status, tc.name, got, tc.want)
	}
	fmt.Printf("failed=%d\\n", failed)
}
`,
    tests: [
      {
        id: "t1",
        description: "Runs every row and reports the mismatch count",
        type: "stdout_exact",
        expected:
          "PASS empty got=false want=false\nPASS simple got=true want=true\nPASS digits got=true want=true\nPASS space got=false want=false\nPASS upper got=false want=false\nfailed=0",
      },
    ],
  },
  {
    id: "30-08",
    moduleId: "30-real-world-patterns",
    title: "Retries with Bounded Backoff",
    slug: "retries-with-bounded-backoff",
    explanationMarkdown: `# Retries with Bounded Backoff

A deploy restarts the upstream for 300ms. Your request lands in that window and gets a 503. One second later the same call would have worked. A single attempt turns a routine deploy into a user-visible error.

Retrying fixes it, but naive retrying makes outages worse: every client hammers the recovering server at the same instant.

## Retry only what can succeed later

A 503, a timeout, a connection reset: those can pass on the next try. A 400 or a 404 will fail the same way forever. Retrying them wastes time, adds load, and hides the real bug behind three log lines.

Classify the error before you loop. If you cannot say why the next attempt might work, do not make one.

## Back off, and bound the total

Wait 100ms, then 200ms, then 400ms. Doubling spreads the attempts out and gives the upstream room to recover. Add jitter when many clients run at once, so they do not retry in lockstep.

Bound both the attempts and the total time. A request that retries for ten minutes is worse than a fast failure, because it holds a connection and a goroutine while the user waits.

\`\`\`go
wait := time.Duration(100*(1<<uint(attempt-1))) * time.Millisecond
\`\`\`

## Make the sleep injectable

\`\`\`go
var sleep = func(d time.Duration) {}
\`\`\`

A package-level function variable can be replaced in a test. The test then runs in microseconds instead of seconds, and it can record the delays and assert on them without waiting for anything.

> **Gotcha:** \`time.Sleep\` cannot be interrupted. If the caller cancels while your code sleeps, the goroutine still waits out the delay. Real code should select on \`ctx.Done()\` and a timer, and return as soon as the caller gives up.

## Retries need idempotency

Retrying a GET is safe. Retrying a POST that charges a card is not, because the first attempt may have succeeded and only the response was lost. Send an idempotency key and let the server deduplicate before you retry a write.

If the upstream cannot deduplicate, do not retry the write at all. Surface the error and let the caller decide, because a duplicate charge is worse than a failed request.

The practical rule: retry only transient failures, double the delay each time, cap the attempts, and make the wait replaceable so tests do not sleep.`,
    exercise: `The billing worker calls an upstream that returns 503 for the first two attempts during a deploy. Add a bounded retry so it survives the restart without hammering the server.

1. Loop from attempt 1 to \`max\`, calling \`call(attempt)\` each time.
2. On success, print \`attempt <n>: ok\` and \`total backoff <d>\`, then return.
3. On failure, print \`attempt <n>: <error>\`. If attempts remain, print \`backoff <d>\` and call \`sleep\` with a delay that doubles from 100ms.
4. Add each delay to a running total so the final line shows \`300ms\`.

\`\`\`
Expected output:
attempt 1: 503 from upstream
backoff 100ms
attempt 2: 503 from upstream
backoff 200ms
attempt 3: ok
total backoff 300ms
succeeded after 3 attempts
\`\`\``,
    hints: [
      "Keep a running `total time.Duration` and add each wait to it before sleeping.",
      "The delay is `time.Duration(100*(1<<uint(attempt-1))) * time.Millisecond`.",
      "Print `backoff %s` before `sleep(wait)`, and print the total only on the success path.",
    ],
    keyTakeaway:
      "Retry only transient failures, double the delay between attempts, cap the total, and put the sleep behind a replaceable function so tests never wait.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

// sleep is a variable so tests can replace it and skip the real wait.
var sleep = func(d time.Duration) {}

func call(attempt int) error {
	if attempt < 3 {
		return fmt.Errorf("503 from upstream")
	}
	return nil
}

func fetchWithRetry(max int) (int, error) {
	// TODO: retry until max, back off between attempts, then report
	err := call(1)
	fmt.Printf("attempt 1: %v\\n", err)
	return 1, err
}

func main() {
	attempts, err := fetchWithRetry(3)
	if err != nil {
		fmt.Println("error:", err)
		return
	}
	fmt.Println("succeeded after", attempts, "attempts")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"time"
)

// sleep is a variable so tests can replace it and skip the real wait.
var sleep = func(d time.Duration) {}

func call(attempt int) error {
	if attempt < 3 {
		return fmt.Errorf("503 from upstream")
	}
	return nil
}

func fetchWithRetry(max int) (int, error) {
	var total time.Duration
	for attempt := 1; attempt <= max; attempt++ {
		err := call(attempt)
		if err == nil {
			fmt.Printf("attempt %d: ok\\n", attempt)
			fmt.Printf("total backoff %s\\n", total)
			return attempt, nil
		}
		fmt.Printf("attempt %d: %v\\n", attempt, err)
		if attempt == max {
			break
		}
		wait := time.Duration(100*(1<<uint(attempt-1))) * time.Millisecond
		fmt.Printf("backoff %s\\n", wait)
		total += wait
		sleep(wait)
	}
	return max, fmt.Errorf("gave up after %d attempts", max)
}

func main() {
	attempts, err := fetchWithRetry(3)
	if err != nil {
		fmt.Println("error:", err)
		return
	}
	fmt.Println("succeeded after", attempts, "attempts")
}
`,
    tests: [
      {
        id: "t1",
        description: "Retries twice, doubles the backoff, and reports the total",
        type: "stdout_exact",
        expected:
          "attempt 1: 503 from upstream\nbackoff 100ms\nattempt 2: 503 from upstream\nbackoff 200ms\nattempt 3: ok\ntotal backoff 300ms\nsucceeded after 3 attempts",
      },
    ],
  },
  {
    id: "30-09",
    moduleId: "30-real-world-patterns",
    title: "Graceful Shutdown",
    slug: "graceful-shutdown",
    explanationMarkdown: `# Graceful Shutdown

You deploy a new version. The deploy platform sends SIGTERM, the process exits at once, and a request that was halfway through a database write dies. The client sees a connection reset and retries, but the write may already have committed.

A graceful shutdown is three steps in a fixed order: stop accepting new work, finish what is in flight, then exit.

| Step | Action | Effect |
| :--- | :--- | :--- |
| 1 | close the listener | new connections are refused |
| 2 | \`srv.Shutdown(ctx)\` | waits for active handlers to return |
| 3 | exit | the process ends after the drain |

## Shutdown closes the listener first

\`http.Server.Shutdown\` closes the listener, then waits for active connections to become idle. Handlers keep running, so an in-flight request completes normally. When the wait finishes, Shutdown returns nil.

If the drain takes longer than the context allows, Shutdown returns \`context.DeadlineExceeded\` and leaves the connections open. At that point you call \`srv.Close()\` and accept the cut.

## The signal is just a context cancel

The usual shape:

\`\`\`go
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()
<-ctx.Done()
\`\`\`

\`NotifyContext\` returns a context that is cancelled when the signal arrives. You do not handle the signal in a goroutine by hand. Then you build a second context with a timeout for the drain, because the signal context is already cancelled and useless as a deadline.

> **Gotcha:** do not pass the cancelled signal context to \`Shutdown\`. It is already done, so Shutdown returns immediately and nothing drains. Build a fresh \`context.WithTimeout\` for the shutdown.

## The order is the lesson

Print the steps and the order becomes obvious: running, signal, stop accepting, drain, listener closed, complete. If your logs show "complete" before "drain", you called Shutdown in a goroutine and exited before it finished.

That mistake is common because \`Shutdown\` blocks. People move it into a goroutine to keep \`main\` responsive, then forget to wait for the goroutine before returning. The process exits, and the drain never happens.

## Pick a drain budget you can defend

Five seconds is a reasonable default for a small service. The number should come from your slowest normal request, not from a guess. If a request can take two minutes, either the budget covers it or you accept that long requests are cut on deploy.

The practical rule: stop the listener, drain with a deadline, then exit. In that order, every time.`,
    exercise: `The deploy pipeline sends a stop signal and expects the process to finish its current work. Model the shutdown order so you can see it in the logs.

1. Simulate the signal with \`cancel()\`, then wait on \`<-ctx.Done()\` and print \`signal received\`.
2. Build a shutdown context with a 5 second timeout.
3. Call \`srv.Shutdown(shutdownCtx)\`, then print \`3. listener closed: true\`.
4. Finish with \`shutdown complete\`.

\`\`\`
Expected output:
server running
signal received
1. stop accepting new connections
2. drain in-flight requests, deadline set: true
3. listener closed: true
shutdown complete
\`\`\``,
    hints: [
      "`context.WithCancel` gives you the cancel function. Call it, then receive from `ctx.Done()` to model the signal arriving.",
      "The drain needs its own deadline: `context.WithTimeout(context.Background(), 5*time.Second)`.",
      "Call `srv.Shutdown(shutdownCtx)` before printing the final two lines, so the drain finishes first.",
    ],
    keyTakeaway:
      "Graceful shutdown stops the listener, drains in-flight work with a deadline, then exits. Never pass the already-cancelled signal context to `Shutdown`.",
    starterCode: `package main

import (
	"context"
	"fmt"
)

type fakeServer struct {
	stopped bool
}

func (s *fakeServer) Shutdown(ctx context.Context) error {
	_, hasDeadline := ctx.Deadline()
	fmt.Println("1. stop accepting new connections")
	fmt.Println("2. drain in-flight requests, deadline set:", hasDeadline)
	s.stopped = true
	return nil
}

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	fmt.Println("server running")

	// TODO: cancel, wait for ctx.Done(), then shut the server down

	_ = ctx

	srv := &fakeServer{}
	_ = srv

	fmt.Println("shutdown complete")
}
`,
    solutionCode: `package main

import (
	"context"
	"fmt"
	"time"
)

type fakeServer struct {
	stopped bool
}

func (s *fakeServer) Shutdown(ctx context.Context) error {
	_, hasDeadline := ctx.Deadline()
	fmt.Println("1. stop accepting new connections")
	fmt.Println("2. drain in-flight requests, deadline set:", hasDeadline)
	s.stopped = true
	return nil
}

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	fmt.Println("server running")

	// A real program blocks on os/signal.Notify here.
	// cancel() stands in for the signal arriving.
	cancel()
	<-ctx.Done()
	fmt.Println("signal received")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer shutdownCancel()

	srv := &fakeServer{}
	if err := srv.Shutdown(shutdownCtx); err != nil {
		fmt.Println("shutdown error:", err)
		return
	}
	fmt.Println("3. listener closed:", srv.stopped)
	fmt.Println("shutdown complete")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the shutdown steps in the correct order",
        type: "stdout_exact",
        expected:
          "server running\nsignal received\n1. stop accepting new connections\n2. drain in-flight requests, deadline set: true\n3. listener closed: true\nshutdown complete",
      },
    ],
  },
  {
    id: "30-10",
    moduleId: "30-real-world-patterns",
    title: "Structured Logging with slog",
    slug: "structured-logging-with-slog",
    explanationMarkdown: `# Structured Logging with slog

A line that reads \`handled request for user 42 in 12ms\` is fine for a human and useless for a query. You cannot filter by user, and you cannot compute the 99th percentile without a regex.

\`slog\` writes records as key-value pairs, and a handler decides the format.

| Piece | What it is |
| :--- | :--- |
| \`slog.New(handler)\` | a logger that writes through the handler |
| \`slog.NewTextHandler(w, opts)\` | \`key=value\` lines |
| \`slog.NewJSONHandler(w, opts)\` | one JSON object per line |
| \`logger.Info(msg, "key", value)\` | a record with attributes |

## A record is level, message, and attributes

\`\`\`go
log.Info("request handled", "method", "GET", "path", "/health", "status", 200)
\`\`\`

The message is fixed. The variable data goes in pairs. That split is what makes the output queryable: \`status\` is a field you can index, not a word inside a sentence.

Never build the message with \`fmt.Sprintf\`. If you do, the values become part of the string and the structure is gone.

## Handlers decide the format

Text is readable in a terminal. JSON is what a log pipeline wants. Your code calls the same methods either way, which is why you can switch in \`main\` without touching a single call site.

\`\`\`go
handler := slog.NewTextHandler(&buf, nil)
log := slog.New(handler)
\`\`\`

The handler is also where levels are filtered. \`HandlerOptions.Level\` drops records below a threshold before they are formatted, so a debug line costs almost nothing in production.

## Remove the timestamp when output must be exact

The text handler writes \`time=...\` first. That value changes on every run, so a test that compares the whole line fails. \`HandlerOptions.ReplaceAttr\` lets you drop it:

\`\`\`go
ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {
	if a.Key == slog.TimeKey {
		return slog.Attr{}
	}
	return a
}
\`\`\`

Returning a zero \`slog.Attr\` discards the attribute. This is a test-only trick. In production you want the time.

> **Gotcha:** the text handler quotes any value that contains a space. \`msg="request handled"\` and \`err="connection refused"\` keep the line parseable. If you build the line with \`fmt\`, you have to remember that yourself.

## Keep the logger in one place

Pass the logger in, or store it on your service struct. Do not call the package-level \`slog.Info\` from deep inside the code, because then a test cannot redirect it. The package default writes to standard error with a timestamp, and that is hard to compare.

The practical rule: log events, not sentences. Message plus key-value pairs, one handler chosen in \`main\`, and a logger you can inject.`,
    exercise: `The service logs two events during a request: one handled request and one upstream failure. Replace the plain text lines with slog records written into a buffer.

1. Create a \`bytes.Buffer\` and a text handler that writes to it.
2. Drop the time attribute with \`ReplaceAttr\` so the output is stable.
3. Log \`request handled\` at INFO with \`method=GET\`, \`path=/health\`, and \`status=200\`.
4. Log \`upstream failed\` at ERROR with \`err=connection refused\` and \`attempt=3\`, then print the buffer.

\`\`\`
Expected output:
level=INFO msg="request handled" method=GET path=/health status=200
level=ERROR msg="upstream failed" err="connection refused" attempt=3
\`\`\``,
    hints: [
      "`slog.NewTextHandler(&buf, &slog.HandlerOptions{...})` writes the formatted records into the buffer.",
      "In `ReplaceAttr`, compare `a.Key` with `slog.TimeKey` and return `slog.Attr{}` to drop it.",
      "Attributes are alternating keys and values: `log.Error(\"upstream failed\", \"err\", \"connection refused\", \"attempt\", 3)`.",
    ],
    keyTakeaway:
      "Log a fixed message plus key-value attributes, and let the handler decide the format. Keep the logger injectable and drop the timestamp only in tests.",
    starterCode: `package main

import (
	"fmt"
)

func main() {
	method := "GET"
	path := "/health"
	status := 200

	// TODO: replace these lines with a slog logger and two records

	fmt.Printf("INFO request handled method=%s path=%s status=%d\\n", method, path, status)
	fmt.Println("ERROR upstream failed err=connection refused attempt=3")
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"log/slog"
)

func main() {
	var buf bytes.Buffer

	handler := slog.NewTextHandler(&buf, &slog.HandlerOptions{
		ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {
			if a.Key == slog.TimeKey {
				return slog.Attr{}
			}
			return a
		},
	})
	log := slog.New(handler)

	log.Info("request handled", "method", "GET", "path", "/health", "status", 200)
	log.Error("upstream failed", "err", "connection refused", "attempt", 3)

	fmt.Print(buf.String())
}
`,
    tests: [
      {
        id: "t1",
        description: "Writes both records in the text handler format",
        type: "stdout_exact",
        expected:
          'level=INFO msg="request handled" method=GET path=/health status=200\nlevel=ERROR msg="upstream failed" err="connection refused" attempt=3',
      },
    ],
  },
  {
    id: "30-11",
    moduleId: "30-real-world-patterns",
    title: "Configuration from the Environment",
    slug: "configuration-from-environment",
    explanationMarkdown: `# Configuration from the Environment

The same binary runs on your laptop, in staging, and in production. The port, the timeout, and the database URL differ. Compiling a new binary for each one is how you end up deploying the staging build to production.

Read configuration once, at startup, into a struct.

| Rule | Why |
| :--- | :--- |
| default first | the common case needs no variables |
| override from the environment | each environment changes only what it must |
| parse and validate | a bad value should stop the process, not surface later |
| return an error | \`main\` decides how to report it and exits |

## Defaults first, then overrides

Start with a struct that already works. Then replace a field when its variable is set. An empty variable means "not set", so the default survives.

This order matters. If you parse first and apply defaults after, you overwrite the operator's value with your own.

## Parse at startup and fail fast

\`time.ParseDuration\` and \`strconv.ParseBool\` return errors. Wrap them with the variable name so the message says which setting is wrong:

\`\`\`go
return Config{}, fmt.Errorf("TIMEOUT: %w", err)
\`\`\`

A process that starts with a broken timeout and fails on the first request is much harder to debug than one that refuses to start.

Required values need an explicit check. \`os.Getenv\` returns \`""\` for both "unset" and "set to empty", and for a required value both cases are fatal.

> **Gotcha:** never log the DSN or any secret when the config fails. Log the variable name, not the value. Error messages end up in tickets, dashboards, and crash reporters.

## Take a map, not the process

\`os.Getenv\` reads the real machine. A test that depends on it passes on your laptop and fails in CI, or worse, passes because someone exported the variable months ago.

Make the loader take a \`map[string]string\` and build that map from the real environment only in \`main\`. Now the test states its own environment and the result is repeatable. This is the same seam idea as \`io.Reader\`: take the thing you read from as a parameter.

## Print the config once, without secrets

A single startup line with the address, timeout, and debug flag saves hours. Print the DSN's host or a hash, never the password. If you cannot print a value safely, print that it is set.

The practical rule: defaults, then environment overrides, then validation, all at startup, and all behind a function that takes a map so you can test it.`,
    exercise: `The service reads four settings and refuses to start without a database URL. Load them from a map that stands in for the environment.

1. Start with \`Addr: ":8080"\` and a 5 second timeout.
2. Return an error \`DATABASE_URL is required\` when the value is missing.
3. Override \`ADDR\` when set, parse \`TIMEOUT\` with \`time.ParseDuration\`, and parse \`DEBUG\` with \`strconv.ParseBool\`.
4. Wrap parse errors with the variable name, as in \`TIMEOUT: ...\`, and print the three result lines.

\`\`\`
Expected output:
addr=:9090 timeout=5s debug=true dsn=postgres://db/app
missing: DATABASE_URL is required
bad timeout: TIMEOUT: time: invalid duration "soon"
\`\`\``,
    hints: [
      "Check `env[\"DATABASE_URL\"] == \"\"` before anything else and return `errors.New(\"DATABASE_URL is required\")`.",
      "Only override a default when the variable is non-empty: `if v := env[\"ADDR\"]; v != \"\" { ... }`.",
      "Wrap parse failures with `fmt.Errorf(\"TIMEOUT: %w\", err)` so the setting name is in the message.",
    ],
    keyTakeaway:
      "Load config once at startup: defaults first, environment overrides second, validation last. Take a map instead of reading the process so the loader is testable.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

type Config struct {
	Addr    string
	Timeout time.Duration
	Debug   bool
	DSN     string
}

func Load(env map[string]string) (Config, error) {
	cfg := Config{
		Addr:    ":8080",
		Timeout: 5 * time.Second,
	}
	cfg.DSN = env["DATABASE_URL"]

	// TODO: apply ADDR, TIMEOUT, DEBUG and reject missing or bad values

	return cfg, nil
}

func main() {
	cfg, err := Load(map[string]string{
		"DATABASE_URL": "postgres://db/app",
		"ADDR":         ":9090",
		"DEBUG":        "true",
	})
	if err != nil {
		fmt.Println("config error:", err)
		return
	}
	fmt.Printf("addr=%s timeout=%s debug=%v dsn=%s\\n", cfg.Addr, cfg.Timeout, cfg.Debug, cfg.DSN)

	_, err = Load(map[string]string{})
	fmt.Println("missing:", err)

	_, err = Load(map[string]string{"DATABASE_URL": "x", "TIMEOUT": "soon"})
	fmt.Println("bad timeout:", err)
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"strconv"
	"time"
)

type Config struct {
	Addr    string
	Timeout time.Duration
	Debug   bool
	DSN     string
}

func Load(env map[string]string) (Config, error) {
	cfg := Config{
		Addr:    ":8080",
		Timeout: 5 * time.Second,
	}

	dsn := env["DATABASE_URL"]
	if dsn == "" {
		return Config{}, errors.New("DATABASE_URL is required")
	}
	cfg.DSN = dsn

	if v := env["ADDR"]; v != "" {
		cfg.Addr = v
	}
	if v := env["TIMEOUT"]; v != "" {
		d, err := time.ParseDuration(v)
		if err != nil {
			return Config{}, fmt.Errorf("TIMEOUT: %w", err)
		}
		cfg.Timeout = d
	}
	if v := env["DEBUG"]; v != "" {
		b, err := strconv.ParseBool(v)
		if err != nil {
			return Config{}, fmt.Errorf("DEBUG: %w", err)
		}
		cfg.Debug = b
	}
	return cfg, nil
}

func main() {
	cfg, err := Load(map[string]string{
		"DATABASE_URL": "postgres://db/app",
		"ADDR":         ":9090",
		"DEBUG":        "true",
	})
	if err != nil {
		fmt.Println("config error:", err)
		return
	}
	fmt.Printf("addr=%s timeout=%s debug=%v dsn=%s\\n", cfg.Addr, cfg.Timeout, cfg.Debug, cfg.DSN)

	_, err = Load(map[string]string{})
	fmt.Println("missing:", err)

	_, err = Load(map[string]string{"DATABASE_URL": "x", "TIMEOUT": "soon"})
	fmt.Println("bad timeout:", err)
}
`,
    tests: [
      {
        id: "t1",
        description: "Applies overrides on top of the defaults",
        type: "stdout_contains",
        expected: "addr=:9090 timeout=5s debug=true dsn=postgres://db/app",
      },
      {
        id: "t2",
        description: "Rejects a missing required value",
        type: "stdout_contains",
        expected: "missing: DATABASE_URL is required",
      },
      {
        id: "t3",
        description: "Names the variable that failed to parse",
        type: "stdout_contains",
        expected: 'bad timeout: TIMEOUT: time: invalid duration "soon"',
      },
    ],
  },
  {
    id: "30-12",
    moduleId: "30-real-world-patterns",
    title: "Errors at the Boundary",
    slug: "errors-at-the-boundary",
    explanationMarkdown: `# Errors at the Boundary

A handler returns 500 for every failure. A user typo and a dead database look identical in the dashboard, and the on-call engineer cannot tell which alert matters.

The boundary is where internal errors become HTTP. Map them once, in one place, with \`errors.Is\`.

| Failure | Sentinel | Status |
| :--- | :--- | :--- |
| bad input | \`ErrInvalid\` | 400 |
| missing record | \`ErrNotFound\` | 404 |
| anything else | none | 500 |

## Sentinels name the failure

\`\`\`go
var (
	ErrNotFound = errors.New("not found")
	ErrInvalid  = errors.New("invalid input")
)
\`\`\`

A sentinel is a package-level error value that callers can compare against. The message is for humans; the identity is for code. Keep them small and few, one per condition the boundary needs to recognize.

## errors.Is survives wrapping

Return \`fmt.Errorf("lookup %q: %w", id, ErrNotFound)\` and the caller can still ask \`errors.Is(err, ErrNotFound)\`. The \`%w\` verb keeps the chain. \`%v\` throws it away, and the check fails.

That is the whole reason to wrap instead of building a new string. You keep the context for the log and the identity for the switch.

## Map once, at the edge

Do the mapping in the handler, not in the store. The store does not know about HTTP, and it should not. The handler is the only layer that knows a 404 is the right answer for a missing record.

\`\`\`go
switch {
case err == nil:
case errors.Is(err, ErrInvalid):
	code, body = http.StatusBadRequest, "invalid input"
case errors.Is(err, ErrNotFound):
	code, body = http.StatusNotFound, "not found"
default:
	code, body = http.StatusInternalServerError, "internal error"
}
\`\`\`

Order matters. Check the specific sentinels before the default, or everything becomes 500. The empty \`case err == nil\` is intentional: success keeps the 200 and the \`ok\` body set above.

> **Gotcha:** log the full error on the server, return a short body to the client. A stack trace or a SQL string in a response is an information leak, and it also tells an attacker how your schema looks.

## The body is part of the contract

A 400 with an empty body is hard to debug from the client side. Send a short, fixed phrase per case: \`invalid input\`, \`not found\`, \`internal error\`. Do not echo the raw error, because it may contain values you do not want to publish.

The practical rule: wrap errors with \`%w\`, compare with \`errors.Is\`, and map to a status code in exactly one place at the edge.`,
    exercise: `The item endpoint fails in three different ways, and each one needs its own status code. Map the errors in the handler so the client gets a useful code and the log keeps the detail.

1. Return \`ErrInvalid\` for an empty id, \`ErrNotFound\` for id \`13\`, and \`ErrInternal\` for anything else.
2. In the handler, use a switch with \`errors.Is\` to set \`code\` and \`body\` for each case.
3. Keep \`200\` and \`ok\` when there is no error, and use \`500\` with \`internal error\` as the default.
4. Print the log line for an error before the \`code=... body=...\` line.

\`\`\`
Expected output:
code=200 body=ok
log: id is empty: invalid input
code=400 body=invalid input
log: lookup "13": not found
code=404 body=not found
log: store unreachable: internal failure
code=500 body=internal error
\`\`\``,
    hints: [
      "`errors.Is(err, ErrInvalid)` and `errors.Is(err, ErrNotFound)` each get their own case, before the `default`.",
      "Assign both values at once: `code, body = http.StatusNotFound, \"not found\"`.",
      "Call `w.WriteHeader(code)` after the switch, and keep the `fmt.Printf(\"log: %v\")` line before it so the order matches.",
    ],
    keyTakeaway:
      "Wrap errors with `%w` so their identity survives, then map them to status codes in one switch at the HTTP boundary using `errors.Is`.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
)

var (
	ErrNotFound = errors.New("not found")
	ErrInvalid  = errors.New("invalid input")
	ErrInternal = errors.New("internal failure")
)

func load(id string) (string, error) {
	switch id {
	case "":
		return "", fmt.Errorf("id is empty: %w", ErrInvalid)
	case "42":
		return "the answer", nil
	case "13":
		return "", fmt.Errorf("lookup %q: %w", id, ErrNotFound)
	default:
		return "", fmt.Errorf("store unreachable: %w", ErrInternal)
	}
}

func handler(w http.ResponseWriter, r *http.Request) {
	id := r.URL.Query().Get("id")
	_, err := load(id)

	code := http.StatusOK
	body := "ok"

	// TODO: map each sentinel error to the right status code

	if err != nil {
		code = http.StatusInternalServerError
		body = "internal error"
	}

	if err != nil {
		fmt.Printf("log: %v\\n", err)
	}

	w.WriteHeader(code)
	fmt.Fprint(w, body)
}

func main() {
	for _, id := range []string{"42", "", "13", "99"} {
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(http.MethodGet, "/item?id="+id, nil)
		handler(rec, req)
		fmt.Printf("code=%d body=%s\\n", rec.Code, rec.Body.String())
	}
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
)

var (
	ErrNotFound = errors.New("not found")
	ErrInvalid  = errors.New("invalid input")
	ErrInternal = errors.New("internal failure")
)

func load(id string) (string, error) {
	switch id {
	case "":
		return "", fmt.Errorf("id is empty: %w", ErrInvalid)
	case "42":
		return "the answer", nil
	case "13":
		return "", fmt.Errorf("lookup %q: %w", id, ErrNotFound)
	default:
		return "", fmt.Errorf("store unreachable: %w", ErrInternal)
	}
}

func handler(w http.ResponseWriter, r *http.Request) {
	id := r.URL.Query().Get("id")
	_, err := load(id)

	code := http.StatusOK
	body := "ok"
	switch {
	case err == nil:
	case errors.Is(err, ErrInvalid):
		code, body = http.StatusBadRequest, "invalid input"
	case errors.Is(err, ErrNotFound):
		code, body = http.StatusNotFound, "not found"
	default:
		code, body = http.StatusInternalServerError, "internal error"
	}

	if err != nil {
		fmt.Printf("log: %v\\n", err)
	}

	w.WriteHeader(code)
	fmt.Fprint(w, body)
}

func main() {
	for _, id := range []string{"42", "", "13", "99"} {
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(http.MethodGet, "/item?id="+id, nil)
		handler(rec, req)
		fmt.Printf("code=%d body=%s\\n", rec.Code, rec.Body.String())
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Maps the success case to 200",
        type: "stdout_contains",
        expected: "code=200 body=ok",
      },
      {
        id: "t2",
        description: "Maps invalid input to 400 and a missing record to 404",
        type: "stdout_contains",
        expected:
          "log: id is empty: invalid input\ncode=400 body=invalid input\nlog: lookup \"13\": not found\ncode=404 body=not found",
      },
      {
        id: "t3",
        description: "Falls back to 500 for an unknown internal failure",
        type: "stdout_contains",
        expected:
          "log: store unreachable: internal failure\ncode=500 body=internal error",
      },
    ],
  },
];
