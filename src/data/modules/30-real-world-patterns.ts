import type { Lesson } from "@/types/curriculum";

export const MODULE_30_LESSONS: Lesson[] = [
  {
    id: "30-01",
    moduleId: "30-real-world-patterns",
    title: "io.Reader and io.Writer as the Seam",
    slug: "io-reader-and-writer",
    explanationMarkdown: `# io.Reader and io.Writer as the Seam

\`io.Reader\` and \`io.Writer\` are interfaces in the \`io\` package. An interface is a type that lists methods. \`io.Reader\` has one method, \`Read\`. \`io.Writer\` has one method, \`Write\`.

| Interface | Method | What it means |
| :--- | :--- | :--- |
| \`io.Reader\` | \`Read(p []byte) (int, error)\` | fill up to \`len(p)\` bytes |
| \`io.Writer\` | \`Write(p []byte) (int, error)\` | take these bytes |

## How to use \`io.Reader\` and \`io.Writer\`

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

The \`shout\` function does not name a file, a socket, or a buffer. Call it with \`strings.NewReader("hi")\` and a \`bytes.Buffer\` in a test. Call it with \`os.Stdin\` and \`os.Stdout\` in a command-line program. Call it with \`r.Body\` and \`w\` in an HTTP handler. The same code runs in all three places.

You do not register anything. You do not write an adapter. An adapter is extra code that changes one type so it fits another type. \`*os.File\`, \`net.Conn\`, \`bytes.Buffer\`, \`strings.Reader\`, and the \`Body\` field of \`http.Response\` all have the right methods, so all of them fit.

## What \`Read\` returns

\`Read\` may fill fewer bytes than the slice you pass in. A short read is normal. It is not an error. \`Read\` also signals the end of the data with \`io.EOF\`. It may give you the last bytes in the same call that returns \`io.EOF\`. Always use the \`n\` bytes first. Then look at the error.

\`io.ReadAll\` hides that loop. Use \`io.ReadAll\` for a request body. Do not use it for a 4 GB export. When the data does not fit in memory, keep the loop and process one chunk at a time. A chunk is one piece of the data.

## How a fake reader helps in tests

A fake reader is a type with one method, \`Read\`. Your code depends on the behavior it needs. It does not depend on where the bytes come from. That is why the standard library is built with these small interfaces.

> **Gotcha:** a function that writes to \`os.Stdout\` directly is hard to test. You must capture the output of the whole process. Take a \`w io.Writer\` parameter instead. Pass \`os.Stdout\` only in \`main\`. One parameter removes the problem.

The same idea applies to time, randomness, and the network. Take the thing you call as a parameter. A test can then pass a fake. \`io.Reader\` and \`io.Writer\` are the two most common cases.

## Where to put \`io.Reader\` and \`io.Writer\`

Put \`io.Reader\` and \`io.Writer\` in the function signature. Let \`main\` decide what the real source is. Do not put them in every struct field. A struct that stores an \`io.Reader\` is harder to reason about. The reader may be half used, and you cannot see that from the type.

If a function only needs bytes in or bytes out, take \`io.Reader\` or \`io.Writer\`. Do not name files, buffers, or sockets in your own code.`,
    exercise: `Finish \`shout\` so it reads the whole reader, uppercases the text, and writes it to the writer.

1. Read every byte from \`r\` with \`io.ReadAll\`.
2. Convert the bytes to a string. Uppercase it with \`strings.ToUpper\`. Write it to \`w\` with \`io.WriteString\`.
3. Return the error from the write. Do not return a bare \`nil\`.
4. Keep the trailing newline in the input. The buffer must hold 8 bytes.

\`\`\`
Expected output:
out: SHIP IT
bytes: 8
\`\`\``,
    hints: [
      "Use `io.ReadAll(r)`. It returns `([]byte, error)` and reads until `io.EOF`.",
      "Uppercase the string, then write it: `io.WriteString(w, strings.ToUpper(string(data)))`.",
      "Return the error from `io.WriteString`: `_, err = io.WriteString(w, strings.ToUpper(string(data)))` then `return err`. Keep the newline in `ship it` so the buffer holds 8 bytes, not 7.",
    ],
    keyTakeaway:
      "Take `io.Reader` and `io.Writer` as function parameters instead of a file or a socket, so one function works in tests, with files, and with HTTP bodies.",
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

A struct tag is text in backticks after a field type. A JSON struct tag tells \`encoding/json\` which JSON key matches that field. JSON is text data made of keys and values. A struct is a Go type with named fields.

\`\`\`json
{"id":"A-1","customer":"ada","total_cents":1250}
\`\`\`

Fields named \`ID\`, \`Customer\`, and \`Total\` decode \`id\` and \`customer\` correctly without a tag. \`total_cents\` does not decode into \`Total\`. The value stays \`0\`. No error is returned. The keys on the wire are \`id\`, \`customer\`, and \`total_cents\`. The Go fields are \`ID\`, \`Customer\`, and \`Total\`.

Go matches JSON keys to field names without caring about case. So \`id\` finds \`ID\`. Go does not know that \`total_cents\` means \`Total\`. A struct tag gives that mapping.

| Tag | Effect |
| :--- | :--- |
| \`json:"id"\` | use \`id\` as the key in JSON |
| \`json:"-"\` | never read or write this field |
| \`json:"name,omitempty"\` | skip the field when it holds the zero value |
| \`json:",string"\` | store a number as a quoted JSON string |

## What the tag does

The tag names the key in JSON. The field name is the name in your Go code. You can rename a Go field and not break clients that send JSON. You can keep Go rules for exported field names while the JSON uses snake_case. Snake_case means words joined with underscores, like \`total_cents\`.

\`\`\`go
type Order struct {
	ID    string \`json:"id"\`
	Total int    \`json:"total_cents"\`
}
\`\`\`

Decoding reads the tag. Encoding reads the same tag. The two directions cannot give different names. Use one struct for both directions. Do not write two hand-made maps.

## How matching works without a tag

Without a tag, \`json.Unmarshal\` matches \`"ID"\` and \`"id"\` to the field \`ID\`. It will not match \`"total_cents"\` to \`Total\`. The underscore is a different character. It is not a different case. The failure is silent. The field keeps its zero value.

This is the most common JSON bug in Go. You cannot see it in a code review. If a decoded number is always \`0\`, check the tag first. Check the database after that.

## How to skip a field with \`json:"-"\`

\`json:"-"\` skips the field in both directions. Use it for internal state, cached values, and data that must never go to a client. \`json:"-,"\` is different. It names the key \`-\` and still sends the field.

## What \`omitempty\` does

With \`omitempty\`, a zero string, a zero number, an empty slice, or a nil pointer is left out of the output. Use it for optional fields. Be careful with required fields. A client that expects \`"count": 0\` gets no key at all. The client may read the missing key as an error, or as no value.

> **Rule of thumb:** tag every field that crosses a process boundary, even when the tag matches the field name. An explicit tag shows the JSON name. A later rename of the Go field will not silently change your API.

Encoding follows struct field order. The output is always in the same order. That makes it safe to compare in a test.

Tag every field that leaves your program.`,
    exercise: `Fix the \`Order\` struct so it decodes the JSON correctly and encodes only the public fields.

1. Tag \`ID\`, \`Customer\`, and \`Total\` so they map to \`id\`, \`customer\`, and \`total_cents\`.
2. Tag \`Internal\` so it is skipped in both directions.
3. Decode the raw payload with \`json.Unmarshal\` into \`&o\`. Print the decoded line.
4. Encode \`o\` again with \`json.Marshal\`. Print the result after \`encoded:\`.

\`\`\`
Expected output:
decoded: A-1 ada 1250
encoded: {"id":"A-1","customer":"ada","total_cents":1250}
\`\`\``,
    hints: [
      "Put a struct tag after the field type, inside backticks. Use `json:\"id\"`.",
      "Use a pointer with `json.Unmarshal`: `json.Unmarshal([]byte(raw), &o)`.",
      "Put `json:\"total_cents\"` on the `Total` field and `json:\"-\"` on the `Internal` field.",
    ],
    keyTakeaway:
      "A JSON struct tag gives the JSON key for a field. Without one, `total_cents` never reaches a field called `Total`, and the value silently stays zero.",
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

\`json.Decoder\` reads JSON values one at a time from an \`io.Reader\`. A stream is data that arrives piece by piece. Use a decoder for a stream of many JSON values.

\`json.Unmarshal\` needs the whole file as one byte slice. It also needs one JSON value. A file with one JSON object per line is not one value. It is many values one after another. Such a file can be 4 GB. Loading it all into memory uses too much memory.

With \`json.Decoder\`, memory use stays flat. Flat here means memory use does not grow as the stream grows. You read one value, process it, then read the next value.

| Call | What it does |
| :--- | :--- |
| \`json.NewDecoder(r)\` | wraps any reader |
| \`dec.Decode(&v)\` | reads the next JSON value |
| \`dec.More()\` | reports whether another element follows inside an array |
| \`dec.Buffered()\` | gives bytes already read but not used yet |
| \`io.EOF\` | the stream ended cleanly |

## How \`Decode\` works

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

Each call to \`Decode\` uses exactly one value. It leaves the reader at the next value. The decoder skips whitespace and newlines between values. You do not need to split lines yourself. Pretty-printed JSON and objects one after another work with the same loop.

## What \`io.EOF\` means

Treat \`io.EOF\` as a normal stop. \`EOF\` means end of file, or end of the data. Every other error is a real problem. Examples are a cut-off object, a wrong type, and a broken escape. If you print an error message for \`io.EOF\`, every clean run ends with a scary message.

> **Gotcha:** compare with \`errors.Is(err, io.EOF)\`, not \`err == io.EOF\`. The decoder returns \`io.EOF\` directly now. Later code may wrap it. A direct comparison would then fail, and a clean end would look like a failure.

## When to use \`json.Decoder\`

With \`Unmarshal\`, you get every record or none. With a decoder, you can process 900,000 records, find a bad one, and keep the work you did. That is usually what you want for an import. The importer should report the record number with the error.

A stream cannot be read again from the start. If you need two passes over the same data, save the data yourself, or use a seekable reader. A seekable reader can go back to an earlier position.

## How to read request bodies and arrays

An HTTP body is an \`io.Reader\`. \`json.NewDecoder(r.Body).Decode(&req)\` reads a JSON request. It does not load the whole body first. For an array, call \`dec.Token()\` once to use the \`[\`. Then loop while \`dec.More()\` is true. Read each element in the loop.

Use \`json.Decoder\` when the data comes from a reader you do not control. Use \`json.Unmarshal\` for small byte slices you already hold.`,
    exercise: `Read three JSON objects sent one after another, with no enclosing array. Stop cleanly at the end of the stream. Print each record and the count.

1. Create the decoder with \`json.NewDecoder(strings.NewReader(stream))\`.
2. Decode in a loop. Stop when \`errors.Is(err, io.EOF)\` is true.
3. Print each record as \`event <id>: <name>\`.
4. Print \`count: 3\` after the loop. Use a counter that you increase for each record.

\`\`\`
Expected output:
event 1: ada
event 2: bob
event 3: cy
count: 3
\`\`\``,
    hints: [
      "Use `dec.Decode(&e)` in a loop. Each call reads one JSON value and leaves the reader at the next value.",
      "Loop forever. Break on `errors.Is(err, io.EOF)`. Return on any other error.",
      "Write `var e Event` inside the loop so each record starts at the zero value. Increase the count after a good decode: `count++`.",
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

An HTTP handler is a function that handles one HTTP request and writes one HTTP response. In Go, a handler is a plain function with two arguments. HTTP is the protocol browsers and servers use to exchange requests and responses.

\`\`\`go
func health(w http.ResponseWriter, r *http.Request)
\`\`\`

That signature is the whole agreement caller and handler need. \`http.HandlerFunc\` turns the function into an \`http.Handler\`. \`ServeHTTP(w, r)\` calls it. You do not need a socket for this call. A socket is a network connection point between programs. A listener is the part of a server that waits for new network connections. A handler call needs neither.

## How the mux routes requests

A mux is a router. It maps a URL pattern to a handler.

\`\`\`go
mux := http.NewServeMux()
mux.HandleFunc("/health", health)
\`\`\`

\`ServeMux\` holds the routes. \`HandleFunc\` registers a function for a pattern and wraps it for you. The mux itself is also an \`http.Handler\`. Call \`mux.ServeHTTP(w, r)\` directly. You get pattern matching, redirects, and the built-in 404 response. A 404 response means the path was not found.

A request to an unregistered path returns \`404 page not found\` from the mux. Your code does not write that response. You get that behavior in a test without writing it.

## The order to write a response

A response has three parts. They go out in this order: headers, status, body. Headers are lines that describe the response. Status is a number like \`200\` or \`404\`. Body is the content.

\`w.Header().Set(...)\` must run before \`w.WriteHeader(...)\` and before the first \`w.Write\`. Once the body starts, the headers are already sent. You cannot change them.

\`\`\`go
w.Header().Set("Content-Type", "application/json")
w.WriteHeader(http.StatusOK)
fmt.Fprint(w, \`{"status":"ok"}\`)
\`\`\`

> **Gotcha:** a second \`WriteHeader\` call is ignored. It logs \`superfluous response.WriteHeader call\`. The first status wins. A handler that writes \`200\` early cannot change it later.

## How a handler reports errors

A handler does not return an error. It reports an error by writing a status code and a body. A later lesson in this module puts a small switch at the end of the handler. That switch decides what status and body the client sees for each error.

## How to call a handler in a test

For a quick check, \`health(rec, req)\` is a valid call. Use the mux when you test routing. Call the function directly when you test the function. Both are normal Go calls. Neither needs a listener.

Register handlers on a mux. Serve requests into a recorder. A recorder is an object that stores the status, headers, and body a handler writes. Keep \`ListenAndServe\` in \`main\`. Keep it out of code you test.`,
    exercise: `Wire the \`health\` handler into a mux. Call the mux in memory. Print the code, content type, and body the client would see.

1. In \`health\`, set \`Content-Type\` to \`application/json\`.
2. Write status \`200\`. Then write the body \`{"status":"ok"}\`.
3. Register the handler on a new \`http.ServeMux\` at \`/health\`.
4. Serve a \`GET\` request into \`httptest.NewRecorder()\`. Print the code, content type, and body.

\`\`\`
Expected output:
code: 200
type: application/json
body: {"status":"ok"}
\`\`\``,
    hints: [
      "Use a function with this shape: `func(w http.ResponseWriter, r *http.Request)`.",
      "Set the header first with `w.Header().Set(\"Content-Type\", \"application/json\")`. Then call `w.WriteHeader(http.StatusOK)`.",
      "Serve the request with `mux.ServeHTTP(rec, req)`. Read `rec.Code`, `rec.Header().Get(\"Content-Type\")`, and `rec.Body.String()`.",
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

\`net/http/httptest\` lets you test a handler without starting a server. It gives you two things. A recorder implements \`http.ResponseWriter\`, so a handler can write to it. A request builder returns a real \`*http.Request\`. A recorder stores the status, headers, and body that a handler writes.

| Helper | What you get |
| :--- | :--- |
| \`httptest.NewRecorder()\` | a writer that records status, headers, and body |
| \`httptest.NewRequest(method, target, body)\` | a parsed request with a URL and headers |
| \`rec.Code\` | the status code the handler wrote |
| \`rec.Body.String()\` | the body bytes as a string |

## What the recorder stores

A recorder starts empty. It fills up as the handler runs. \`WriteHeader\` sets \`rec.Code\`. \`rec.Header()\` holds the headers. \`rec.Body\` holds the bytes. After \`ServeHTTP\` returns, the recorder holds everything the client would receive.

Assert means check. Your checks are simple: compare a number, a header, and a string.

## What \`NewRequest\` returns

\`httptest.NewRequest\` parses the target the same way a server does. So \`r.URL.Path\` and \`r.URL.Query()\` work. Pass \`nil\` for the body on a \`GET\` request. Pass \`strings.NewReader(...)\` when you need a body.

The request works for the handler. It has no network connection behind it. That is why the test is fast.

## What to assert in a test

A handler that panics halfway may still leave a recorder with \`Code == 200\`. The recorder default is 200. A handler that forgets \`WriteHeader\` also reports 200. So a status check alone can pass on a broken response.

> **Gotcha:** \`rec.Code\` is 200 even when nothing was written. Always assert something about the body as well. Assert the exact string when the body is small.

## How to test many cases with a table

Put the method, the path, and the expected code in a slice. Loop over the slice. Serve each request into a fresh recorder. A fresh recorder for each row matters. Reusing one recorder leaks headers and body bytes from the previous case. The failure then looks like a bug in the handler.

Build the request and the recorder in memory. Serve the real mux. Assert the code and the body for every case.`,
    exercise: `Test the \`/hello\` route for three cases. Build the mux, run all three cases, and print one line per case.

1. Build a mux with a \`/hello\` handler. Return \`hello\` for \`GET\`. Return status \`405\` with \`method not allowed\` for any other method.
2. Put the three cases in a slice: \`GET /hello\`, \`POST /hello\`, and \`GET /nope\`.
3. For each case, serve it into a fresh \`httptest.NewRecorder()\`. Print \`<method> <path> -> <code> <body>\`.
4. Trim the body with \`strings.TrimSpace\` so the trailing newline from the mux does not show.

\`\`\`
Expected output:
GET /hello -> 200 hello
POST /hello -> 405 method not allowed
GET /nope -> 404 404 page not found
\`\`\``,
    hints: [
      "Use a fresh `httptest.NewRecorder()` for each row, or headers and body bytes leak between cases.",
      "Serve each case with `mux.ServeHTTP(rec, httptest.NewRequest(c.method, c.path, nil))`.",
      "The mux writes `404 page not found` plus a newline. Wrap the body in `strings.TrimSpace`: `strings.TrimSpace(rec.Body.String())`.",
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

An HTTP client sends requests and reads responses. A timeout is a time limit. If the time limit passes, the call stops and returns an error.

\`http.Get\` uses \`http.DefaultClient\`. \`http.DefaultClient\` has no timeout. If the other server accepts the connection and then sends nothing, your goroutine waits forever. A goroutine is a function running at the same time as other work inside a program. Under load, many goroutines wait. The process can run out of memory.

Use two limits. Most calls need both.

| Setting | What it covers | How you set it |
| :--- | :--- | :--- |
| \`Client.Timeout\` | the whole exchange, including reading the body | \`&http.Client{Timeout: 2 * time.Second}\` |
| Context deadline | the call, plus cancellation from the caller | \`context.WithTimeout\` |
| \`Transport\` | how the bytes travel | \`&http.Client{Transport: ...}\` |

## How \`Client.Timeout\` works

A timeout on the client is a hard limit for one call. It covers dialing, sending, waiting for headers, and reading the body. There is no separate setting for each phase. You need a custom transport for that. A transport moves the bytes for the client.

\`\`\`go
client := &http.Client{Timeout: 2 * time.Second}
\`\`\`

Do not use \`http.DefaultClient\` in a service. It is shared by all code in the process. Any code can change its settings. It has no timeout.

## How a context deadline works

A context carries a deadline and cancellation through your code. Cancellation means stop the work now. If an HTTP request arrives with a 500ms budget, pass its context to the next call. The next call is cancelled when the budget runs out. Budget here means the time allowed for the work.

\`\`\`go
req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
\`\`\`

Never build the request with \`http.NewRequest\`. Then attach the context later. \`NewRequestWithContext\` puts the deadline on the request from the start. Use that call.

> **Gotcha:** \`Client.Timeout\` covers the body read as well. A 2s timeout on a call that reads a large response fails in the middle of the read. The error looks like a network fault.

## How to use a fake \`RoundTripper\` in tests

A transport has one method: \`RoundTrip(*http.Request) (*http.Response, error)\`. The client calls it. The client does not care if the bytes went to a socket. A fake \`RoundTripper\` prints the request and returns a canned response. Canned here means a fixed response you write in the test. You can test the timeout settings and the URL with no network at all.

You add proxies, retries, and tracing the same way. Wrap the real transport. Inspect the request. Call the inner transport.

## When to cancel a context

\`context.WithTimeout\` returns a cancel function. Call it with \`defer\`, even when the call succeeds. It releases the timer. It tells the runtime the context is finished. A cancel function you never call is a small leak. Leaks add up in a busy server.

Give every outgoing call a context with a deadline. Give its client a timeout. Neither limit alone covers the whole exchange.`,
    exercise: `Build a health check client that sends through a fake transport. Do not open a socket. Print the deadline result, the request, the status, and the body.

1. Create a context with a 2 second timeout. Defer its cancel function.
2. Build the request with \`http.NewRequestWithContext\` for \`GET https://api.example.com/health\`.
3. Give the client a 2 second \`Timeout\` and \`fakeTransport{}\` as its \`Transport\`.
4. Print \`deadline set:\` before the call. Then print \`status:\` and \`body:\` after the call.

\`\`\`
Expected output:
deadline set: true
would send: GET https://api.example.com/health
status: 200
body: {"ok":true}
\`\`\``,
    hints: [
      "Create the context with `context.WithTimeout(context.Background(), 2*time.Second)`. It returns the context and a cancel function.",
      "Put the deadline on the request itself: `http.NewRequestWithContext(ctx, http.MethodGet, url, nil)`.",
      "Set both fields on the client: `&http.Client{Timeout: 2 * time.Second, Transport: fakeTransport{}}`.",
    ],
    keyTakeaway:
      "Every outgoing request needs a context deadline and a client timeout. A fake `RoundTripper` lets you test the client without a socket.",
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

A table-driven test puts test cases in a table. Each row holds an input and the expected result. One loop runs the same check for every row. A regression is a bug where code that worked before stops working.

A slug validator checks a URL slug. A slug is the part of a URL used as a short name, like \`go-rocks\`. This validator can fail in many ways: empty input, uppercase letters, a space, a trailing dash, and a digit where a letter belongs. One test function per case hides that pattern. The last case is also easy to forget.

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

## How a table-driven test works

The table holds the inputs and the expected answers. The loop holds the comparison. Adding a case means adding one line. You cannot add a case and skip the comparison.

The table also documents the behavior. A reader sees every accepted and rejected input on one screen. That is faster than reading twelve function bodies.

## Why you name each row

The name matters. When the test suite runs with \`go test -run\`, the name lets you run one case. In a failure message, the name tells you which input broke.

Use the input itself when it is readable. Use a short label when it is not. \`upper\` is better than \`case_2\`.

## What to print when a test fails

\`\`\`go
fmt.Printf("%s %s got=%v want=%v\\n", status, tc.name, got, tc.want)
\`\`\`

A failure line must let someone reproduce the bug without opening the file. \`FAIL upper got=true want=false\` does that. A bare \`FAIL\` does not. A line that prints only the index does not.

> **Gotcha:** do not compute the expected value inside the table. If \`want\` is built with the same helper the code uses, the test agrees with the bug. Write literal values. A literal is a plain value written directly in the code, like \`false\` or \`1250\`.

## How to report all failures in one run

Count the failures. Print the total at the end. Do not return on the first mismatch. One run then shows every broken case. You fix them in one pass. \`t.Run(tc.name, ...)\` gives each row its own subtest for the same reason.

A table makes the cost of a new case clear: one line and one run. When the suite grows past a handful of cases, that low cost keeps people adding cases. They do not skip the awkward input.

When the same check runs on many inputs, put the inputs in a table. Name each row. Print enough on failure to reproduce it.`,
    exercise: `Run the whole table in one pass. Print \`PASS\` or \`FAIL\` for each case. Count the failures and print the total.

1. Loop over \`cases\`. Call \`validSlug(tc.in)\` for each row.
2. Print \`PASS\` when the result matches \`tc.want\`. Print \`FAIL\` otherwise. Use the form \`<status> <name> got=<got> want=<want>\`.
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
      "Loop with `for _, tc := range cases`. Each row gives you `tc.name`, `tc.in`, and `tc.want`.",
      "Set `status := \"PASS\"`. Change it to `\"FAIL\"` and increase `failed` when `got != tc.want`: `failed++`.",
      "Print the row with `fmt.Printf(\"%s %s got=%v want=%v\\n\", status, tc.name, got, tc.want)`.",
    ],
    keyTakeaway:
      "A table-driven test keeps inputs and expected results side by side and runs one loop over all of them. Name each row and print the input, the result, and the expected value on failure.",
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

A retry means calling the same operation again after a failure. Backoff means waiting between tries. Bounded means there is a limit on tries and on total time. Bounded backoff means the wait grows between tries, and the retries stop at a set limit.

A deploy restarts the other server for 300ms. Your request lands in that window and gets a \`503\` status. \`503\` means the service is not available right now. One second later, the same call would work. A single attempt turns a routine deploy into an error the user sees.

Retries fix that case. Naive retries make outages worse. If every client retries at the same instant, they add load to the server that is still recovering.

## When to retry a request

Retry only failures that can pass on the next try. A \`503\`, a timeout, and a connection reset can pass later. A \`400\` and a \`404\` will fail the same way every time. \`400\` means bad request. \`404\` means not found. Retrying them wastes time. It adds load. It hides the real bug behind three log lines.

Classify the error before you loop. Classify here means decide what kind of error it is. If you cannot say why the next try might work, do not make another try.

## How long to wait between tries

Wait 100ms, then 200ms, then 400ms. Doubling the wait spreads the tries out. It gives the other server room to recover. Add jitter when many clients run at once. Jitter is a small random extra wait. It stops clients from retrying at the same time.

Limit both the number of tries and the total time. A request that retries for ten minutes is worse than a fast failure. It holds a connection and a goroutine while the user waits.

\`\`\`go
wait := time.Duration(100*(1<<uint(attempt-1))) * time.Millisecond
\`\`\`

## How to make the wait replaceable in tests

\`\`\`go
var sleep = func(d time.Duration) {}
\`\`\`

A package-level function variable can be replaced in a test. Package-level means the variable belongs to the package, not to one function. The test then runs in microseconds instead of seconds. It can record the delays and check them. It does not wait in real time.

> **Gotcha:** \`time.Sleep\` cannot be interrupted. If the caller cancels while your code sleeps, the goroutine still waits out the delay. Real code should use \`select\` with \`ctx.Done()\` and a timer. Return as soon as the caller gives up.

## When retrying a write is safe

Retrying a \`GET\` request is safe. A \`GET\` request only reads data. Retrying a \`POST\` request that charges a card is not safe. \`POST\` here means a request that creates or changes data. The first attempt may have succeeded. Only the response was lost. Send an idempotency key and let the server deduplicate before you retry a write. Idempotent means sending the same request twice has the same effect as sending it once. Deduplicate means the server recognizes the same key and does not do the work twice.

If the other server cannot deduplicate, do not retry the write. Return the error. Let the caller decide. A duplicate charge is worse than a failed request.

Retry only temporary failures. Double the delay each time. Cap the number of tries. Make the wait replaceable so tests do not sleep.`,
    exercise: `Add a bounded retry to the billing worker call. The other server returns \`503\` for the first two tries. Survive the restart without sending tries too fast.

1. Loop from attempt 1 to \`max\`. Call \`call(attempt)\` each time.
2. On success, print \`attempt <n>: ok\` and \`total backoff <d>\`. Then return.
3. On failure, print \`attempt <n>: <error>\`. If tries remain, print \`backoff <d>\` and call \`sleep\` with a delay that doubles from 100ms.
4. Add each delay to a running total. The final line must show \`300ms\`.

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
      "Keep a running total: `var total time.Duration`. Add each wait to it before you sleep: `total += wait`.",
      "Calculate the delay with `time.Duration(100*(1<<uint(attempt-1))) * time.Millisecond`.",
      "Print `backoff %s` before `sleep(wait)`. Print the total only on the success path.",
    ],
    keyTakeaway:
      "Retry only temporary failures, double the delay between tries, cap the total, and put the sleep behind a replaceable function so tests never wait.",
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

Graceful shutdown stops a server in a fixed order so requests already running finish before the process exits. In-flight means started but not finished. A process is a running program.

A deploy platform sends \`SIGTERM\` to stop a new version from starting in the old process. \`SIGTERM\` is a stop signal from the operating system. If the process exits at once, a request halfway through a database write dies. Database write means saving data to a database. The client sees a connection reset. The client retries. The write may already have been saved.

Graceful shutdown has three steps in a fixed order: stop accepting new work, finish work in flight, then exit.

| Step | Action | Effect |
| :--- | :--- | :--- |
| 1 | close the listener | new connections are refused |
| 2 | \`srv.Shutdown(ctx)\` | waits for active handlers to return |
| 3 | exit | the process ends after the drain |

Drain means wait for running requests to finish.

## What \`Shutdown\` does first

\`http.Server.Shutdown\` closes the listener. Then it waits for active connections to become idle. Idle means no request is running on that connection. Handlers keep running. An in-flight request completes normally. When the wait finishes, \`Shutdown\` returns \`nil\`.

If the drain takes longer than the context allows, \`Shutdown\` returns \`context.DeadlineExceeded\`. It leaves the connections open at that point. Then call \`srv.Close()\`. Accept that those requests are cut.

## How a signal becomes a context cancel

\`\`\`go
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()
<-ctx.Done()
\`\`\`

\`NotifyContext\` returns a context that is cancelled when the signal arrives. You do not handle the signal in a goroutine by hand. Then build a second context with a timeout for the drain. The signal context is already cancelled. It cannot be used as a deadline.

> **Gotcha:** do not pass the cancelled signal context to \`Shutdown\`. It is already done. \`Shutdown\` returns at once and nothing drains. Build a fresh \`context.WithTimeout\` for the shutdown.

## Why the order matters

Print the steps. The order becomes clear: running, signal, stop accepting, drain, listener closed, complete. If your logs show \`complete\` before \`drain\`, you called \`Shutdown\` in a goroutine. You exited before it finished.

That mistake is common because \`Shutdown\` blocks. Blocks here means the call waits and does not return at once. People move it into a goroutine to keep \`main\` responsive. Responsive means \`main\` keeps running. Then they forget to wait for the goroutine before returning. The process exits. The drain never happens.

## How long to wait for the drain

Five seconds is a reasonable default for a small service. Set the number from your slowest normal request. Do not guess. If a request can take two minutes, either the budget covers it, or you accept that long requests are cut on deploy. Budget here means the time allowed for the drain.

Stop the listener. Drain with a deadline. Then exit. Use that order every time.`,
    exercise: `Model the shutdown order so you can see it in the logs. Simulate the stop signal, then shut down with a deadline.

1. Simulate the signal with \`cancel()\`. Then wait on \`<-ctx.Done()\` and print \`signal received\`.
2. Build a shutdown context with a 5 second timeout.
3. Call \`srv.Shutdown(shutdownCtx)\`. Then print \`3. listener closed: true\`.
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
      "Use `context.WithCancel` to get a cancel function. Call `cancel()`. Then receive from `ctx.Done()` to model the signal arriving.",
      "Give the drain its own deadline: `context.WithTimeout(context.Background(), 5*time.Second)`.",
      "Call `srv.Shutdown(shutdownCtx)` before you print the final two lines, so the drain finishes first.",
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

Structured logging writes log records as named fields, not as one plain sentence. \`slog\` is the Go package for this. A log record is one log entry. A handler decides the format of the output. A handler here is code that formats and writes log records.

A line like \`handled request for user 42 in 12ms\` is fine for a human. It is useless for a query. A query is a search over log data. You cannot filter by user from that line. You cannot compute the 99th percentile without a regular expression. The 99th percentile means a value that 99 percent of results are at or below. A regular expression is a pattern for matching text.

\`slog\` writes records as key-value pairs. A key-value pair is a name and a value, like \`status=200\`.

| Piece | What it is |
| :--- | :--- |
| \`slog.New(handler)\` | a logger that writes through the handler |
| \`slog.NewTextHandler(w, opts)\` | \`key=value\` lines |
| \`slog.NewJSONHandler(w, opts)\` | one JSON object per line |
| \`logger.Info(msg, "key", value)\` | a record with attributes |

Attribute here means one key-value pair in a record.

## What a record contains

\`\`\`go
log.Info("request handled", "method", "GET", "path", "/health", "status", 200)
\`\`\`

The message is fixed. The variable data goes in pairs. That split makes the output queryable. Queryable means you can search and filter by field. \`status\` is a field you can index. Index here means store it so you can find it fast. \`status\` is not just a word inside a sentence.

Never build the message with \`fmt.Sprintf\`. If you do, the values become part of the string. The structure is then gone.

## How handlers choose the output format

Text is readable in a terminal. A terminal is the text screen where command output appears. JSON is what a log pipeline wants. A log pipeline is a system that collects and processes logs. Your code calls the same methods in both cases. You can switch format in \`main\` without touching a single call site.

\`\`\`go
handler := slog.NewTextHandler(&buf, nil)
log := slog.New(handler)
\`\`\`

The handler is also where levels are filtered. A level is a severity like debug, info, or error. \`HandlerOptions.Level\` drops records below a set level before they are formatted. A debug line then costs almost nothing in production.

## How to drop the timestamp in tests

The text handler writes \`time=...\` first. That value changes on every run. A test that compares the whole line fails. \`HandlerOptions.ReplaceAttr\` lets you drop it:

\`\`\`go
ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {
	if a.Key == slog.TimeKey {
		return slog.Attr{}
	}
	return a
}
\`\`\`

Returning a zero \`slog.Attr\` discards the attribute. This is a test-only trick. In production you want the time.

> **Gotcha:** the text handler quotes any value that contains a space. \`msg="request handled"\` and \`err="connection refused"\` keep the line parseable. Parseable means a program can read the fields back reliably. If you build the line with \`fmt\`, you must remember to add those quotes yourself.

## Where to keep the logger

Pass the logger in, or store it on your service struct. Do not call the package-level \`slog.Info\` from deep inside the code. A test then cannot redirect it. Redirect means send the output to a buffer the test controls. The package default writes to standard error with a timestamp. Standard error is the output stream for error messages. That output is hard to compare in a test.

Log events, not sentences. Use a fixed message plus key-value pairs. Choose one handler in \`main\`. Pass the logger in so tests can replace it.`,
    exercise: `Replace the plain text lines with \`slog\` records. Write both records into a buffer, then print the buffer.

1. Create a \`bytes.Buffer\`. Create a text handler that writes to it.
2. Drop the time attribute with \`ReplaceAttr\` so the output is stable.
3. Log \`request handled\` at INFO with \`method=GET\`, \`path=/health\`, and \`status=200\`.
4. Log \`upstream failed\` at ERROR with \`err=connection refused\` and \`attempt=3\`. Then print the buffer.

\`\`\`
Expected output:
level=INFO msg="request handled" method=GET path=/health status=200
level=ERROR msg="upstream failed" err="connection refused" attempt=3
\`\`\``,
    hints: [
      "Use `slog.NewTextHandler(&buf, &slog.HandlerOptions{...})`. It writes the formatted records into the buffer.",
      "In `ReplaceAttr`, compare `a.Key` with `slog.TimeKey`. Return `slog.Attr{}` to drop the time.",
      "Write attributes as alternating keys and values: `log.Error(\"upstream failed\", \"err\", \"connection refused\", \"attempt\", 3)`.",
    ],
    keyTakeaway:
      "Log a fixed message plus key-value attributes, and let the handler decide the format. Pass the logger in from outside and drop the timestamp only in tests.",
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

Configuration from the environment means a program reads its settings from environment variables at startup. Environment variables are values set outside the program, by the machine or the operator. Startup means the start of the program.

The same binary can run on your laptop, in staging, and in production. A binary is the built program file. Staging is a test environment like production. Production is the real environment for users. The port, the timeout, and the database URL differ in each place. If you compile a new binary for each place, you can deploy the staging build to production by mistake.

Read configuration once, at startup, into a struct. A struct holds the settings in named fields.

| Rule | Reason |
| :--- | :--- |
| default first | the common case needs no variables |
| override from the environment | each environment changes only what it must |
| parse and validate | a bad value should stop the process, not fail later |
| return an error | \`main\` decides how to report it and exits |

Parse means convert text to a value, like converting \`"5s"\` to a duration. Validate means check that the value is acceptable.

## The order to load settings

Start with a struct that already works. These are the defaults. Then replace a field when its variable is set. An empty variable means not set. So the default stays.

This order matters. If you parse first and apply defaults after, you overwrite the value the operator set with your own default.

## How to parse settings and fail at startup

\`time.ParseDuration\` and \`strconv.ParseBool\` return errors. Wrap the error with the variable name. The message then says which setting is wrong:

\`\`\`go
return Config{}, fmt.Errorf("TIMEOUT: %w", err)
\`\`\`

A process that starts with a broken timeout, then fails on the first request, is much harder to debug. A process that refuses to start is easier to debug. Fail fast means stop at startup when a setting is bad.

Required values need an explicit check. \`os.Getenv\` returns \`""\` for both unset and set to empty. For a required value, both cases are fatal. Fatal here means the program must stop.

> **Gotcha:** never log the DSN or any secret when the config fails. Log the variable name, not the value. A DSN is a database connection string. It often contains a password. Error messages end up in tickets, dashboards, and crash reporters. Other people can read those places.

## How to make the loader testable

\`os.Getenv\` reads the real machine. A test that depends on it passes on your laptop and fails in CI. CI means a system that runs tests automatically. Worse, a test can pass because someone exported the variable months ago.

Make the loader take a \`map[string]string\`. A map here holds variable names and values. Build that map from the real environment only in \`main\`. The test then states its own environment. The result is repeatable. This is the same idea as \`io.Reader\`: take the thing you read from as a parameter.

## What to print at startup

Print one startup line with the address, timeout, and debug flag. That line saves hours of debugging. Print the host from the DSN, or a hash of it. Never print the password. A hash is a short code made from data. If you cannot print a value safely, print that it is set.

Load defaults first. Apply environment overrides second. Validate last. Do all of this at startup. Put it behind a function that takes a map, so you can test it.`,
    exercise: `Write the \`Load\` function. It reads four settings from a map. It refuses to start without a database URL.

1. Start with \`Addr: ":8080"\` and a 5 second timeout.
2. Return an error \`DATABASE_URL is required\` when the value is missing.
3. Override \`ADDR\` when set. Parse \`TIMEOUT\` with \`time.ParseDuration\`. Parse \`DEBUG\` with \`strconv.ParseBool\`.
4. Wrap parse errors with the variable name, as in \`TIMEOUT: ...\`. Print the three result lines. The \`main\` function already prints them.

\`\`\`
Expected output:
addr=:9090 timeout=5s debug=true dsn=postgres://db/app
missing: DATABASE_URL is required
bad timeout: TIMEOUT: time: invalid duration "soon"
\`\`\``,
    hints: [
      "Check `env[\"DATABASE_URL\"] == \"\"` before anything else. Return `errors.New(\"DATABASE_URL is required\")`.",
      "Override a default only when the variable is non-empty: `if v := env[\"ADDR\"]; v != \"\" { cfg.Addr = v }`.",
      "Wrap parse failures with `fmt.Errorf(\"TIMEOUT: %w\", err)` so the setting name is in the message.",
    ],
    keyTakeaway:
      "Load config once at startup: defaults first, environment overrides second, validation last. Take a map instead of reading the process, so the loader can be tested.",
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

A handler turns internal errors into HTTP status codes and bodies. HTTP status codes are numbers like \`400\`, \`404\`, and \`500\`. A body is the text sent back to the client.

If a handler returns \`500\` for every failure, a user typo and a dead database look identical in the dashboard. A dashboard is a screen that shows counts and alerts. The on-call engineer cannot tell which alert matters. On-call means the person who fixes urgent problems.

Map each error to a status code once, in one place, in the handler. Use \`errors.Is\` to check the error.

| Failure | Sentinel | Status |
| :--- | :--- | :--- |
| bad input | \`ErrInvalid\` | 400 |
| missing record | \`ErrNotFound\` | 404 |
| anything else | none | 500 |

## What sentinel errors are

\`\`\`go
var (
	ErrNotFound = errors.New("not found")
	ErrInvalid  = errors.New("invalid input")
)
\`\`\`

A sentinel is a package-level error value that callers can compare against. Package-level means the variable belongs to the package. The message is for humans. The identity of the value is for code. Identity here means which exact error value it is. Keep sentinels small and few. Use one per condition the handler needs to recognize.

## How \`errors.Is\` works with wrapped errors

Return \`fmt.Errorf("lookup %q: %w", id, ErrNotFound)\`. The caller can still ask \`errors.Is(err, ErrNotFound)\`. The \`%w\` verb keeps the chain of errors. The \`%v\` verb throws the chain away. The check then fails.

Wrap the error instead of building a new string. You keep the context for the log. You keep the identity for the switch. Context here means extra facts about this error, like the lookup id.

## Where to map errors to status codes

Do the mapping in the handler. Do not do it in the store. The store is the code that reads and writes data. It does not know about HTTP. It should not know. The handler is the only layer that knows a missing record should give a \`404\`.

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

Order matters. Check the specific sentinels before the default case. Otherwise everything becomes \`500\`. The empty \`case err == nil:\` is intentional. Success keeps the \`200\` status and the \`ok\` body set above the switch.

> **Gotcha:** log the full error on the server. Return a short body to the client. A stack trace or a SQL string in a response leaks information. A stack trace lists the functions where the error happened. SQL is the language used to query a database. A leak tells an attacker how your schema looks. Schema means the structure of your database tables.

## What body to send to the client

A \`400\` with an empty body is hard to debug from the client side. Send one short, fixed phrase per case: \`invalid input\`, \`not found\`, \`internal error\`. Do not echo the raw error. Echo here means send the error text back as it is. The raw error may contain values you do not want to publish.

Wrap errors with \`%w\`. Compare with \`errors.Is\`. Map to a status code in exactly one place, in the handler.`,
    exercise: `Map the errors in the handler. Each failure needs its own status code. The log keeps the full error. The client gets a short body.

1. Return \`ErrInvalid\` for an empty id. Return \`ErrNotFound\` for id \`13\`. Return \`ErrInternal\` for anything else.
2. In the handler, use a switch with \`errors.Is\`. Set \`code\` and \`body\` for each case.
3. Keep \`200\` and \`ok\` when there is no error. Use \`500\` with \`internal error\` as the default.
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
      "Give `errors.Is(err, ErrInvalid)` and `errors.Is(err, ErrNotFound)` each their own case, before the `default` case.",
      "Assign both values at once: `code, body = http.StatusNotFound, \"not found\"`.",
      "Call `w.WriteHeader(code)` after the switch. Keep the `fmt.Printf(\"log: %v\\n\", err)` line before it, so the order matches.",
    ],
    keyTakeaway:
      "Wrap errors with `%w` so their identity survives, then map them to status codes in one switch in the handler using `errors.Is`.",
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
