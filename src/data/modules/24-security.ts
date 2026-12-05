import type { Lesson } from "@/types/curriculum";

export const MODULE_24_LESSONS: Lesson[] = [
  {
    id: "24-01",
    moduleId: "24-security",
    title: "Secure Coding Practices",
    slug: "secure-coding-practices",
    explanationMarkdown: `# Secure Coding Practices

Secure coding practices are habits that prevent common security bugs. A constant-time compare checks secrets without leaking how many bytes matched. A timing attack uses response time to guess a secret byte by byte.

Most security bugs in Go do not come from memory corruption. They come from trusting input, leaking timing signals, or shipping dependencies with known flaws. Go's standard library has tools to stop these bugs.

| Practice | Standard Tool | What It Prevents |
| :--- | :--- | :--- |
| Constant-time compare | \`crypto/subtle.ConstantTimeCompare\` | Timing attacks on tokens |
| Random bytes | \`crypto/rand\` | Predictable IDs and keys |
| Vulnerability scan | \`govulncheck ./...\` | Reachable dependency CVEs |
| Input bounds | \`http.MaxBytesReader\` | Memory exhaustion |

## Why standard string equality leaks secrets

When you write \`token == expected\`, Go compares bytes from left to right. It returns \`false\` on the first mismatch. An attacker can measure response times over thousands of requests. The attacker can tell how many leading bytes matched. Guessing a 32-byte key then takes a few hundred guesses per byte. This is not an impossible search.

\`crypto/subtle.ConstantTimeCompare\` always checks every byte in both slices when their lengths match. It returns \`1\` if they are equal. It returns \`0\` if they are not equal.

\`\`\`go
ok := subtle.ConstantTimeCompare([]byte(given), []byte(expected)) == 1
if !ok {
	return ErrUnauthorized
}
\`\`\`

> **Gotcha:** \`ConstantTimeCompare\` returns \`0\` immediately if the two slices have different lengths. It still leaks whether the length matches. Hash variable-length secrets first, or use fixed-length tokens.

## Never use math/rand for security

\`math/rand\` and \`math/rand/v2\` are fast, fixed-seed generators. Fixed-seed means the same start value gives the same sequence. Use them for simulations and tests. Do not use them for secrets.

If you generate a password reset token or session ID with \`math/rand\`, an attacker who sees a few outputs can predict the next one.

Use \`crypto/rand\` for keys, salts, or tokens. A salt is a random value stored with a password hash. \`crypto/rand\` reads directly from the operating system's cryptographic entropy source. Entropy is random data from the operating system.

## Treat every boundary as untrusted

A boundary is anywhere data enters your service. Examples are HTTP headers, JSON bodies, query strings, environment files, and webhook payloads. Treat all data at a boundary as untrusted.

Check lengths before parsing. Reject unknown fields when appropriate. Give callers vague error messages. Log the details internally.

Use \`crypto/subtle\` for secret comparisons. Use \`crypto/rand\` for random values. Validate every byte that crosses a trust boundary. A trust boundary is a place where less trusted data enters your code.`,
    exercise: `Compare two tokens in constant time.

1. Import \`crypto/subtle\` and \`fmt\`.
2. Compare \`[]byte("tok123")\` against \`[]byte("tok123")\` using \`subtle.ConstantTimeCompare\`.
3. Convert the \`1\`/\`0\` result into a boolean with \`== 1\`.
4. Print \`match=true\` using \`fmt.Printf\`.

\`\`\`
Expected output:
match=true
\`\`\`
`,
    hints: [
      "Use `crypto/subtle` for constant-time byte slice comparison.",
      "Call `subtle.ConstantTimeCompare([]byte(a), []byte(b))`. It returns an `int`: `1` for equal, `0` for not equal.",
      "Write `ok := subtle.ConstantTimeCompare([]byte(\"tok123\"), []byte(\"tok123\")) == 1` and print `match=%v`.",
    ],
    keyTakeaway:
      "Use `crypto/subtle.ConstantTimeCompare` to compare secrets and `crypto/rand` to generate secrets.",
    starterCode: `package main

import (
	"crypto/subtle"
	"fmt"
)

func main() {
	ok := subtle.ConstantTimeCompare([]byte("tok123"), []byte("tok123")) == 1
	fmt.Printf("match=%v\\n", ok)
}
`,
    solutionCode: `package main

import (
	"crypto/subtle"
	"fmt"
)

func main() {
	ok := subtle.ConstantTimeCompare([]byte("tok123"), []byte("tok123")) == 1
	fmt.Printf("match=%v\\n", ok)
}
`,
    tests: [{ id: "t1", description: "Prints match=true", type: "stdout_exact", expected: "match=true" }],
  },
  {
    id: "24-02",
    moduleId: "24-security",
    title: "SQL Injection Prevention",
    slug: "sql-injection-prevention",
    explanationMarkdown: `# SQL Injection Prevention

SQL injection is an attack where user data changes the SQL query that runs. A bind parameter is a value you send to the database separately from the SQL text.

Do not build a SQL query with \`fmt.Sprintf\` and user data. If a user submits \`' OR '1'='1\` as an email address, string formatting turns data into executable SQL. The attacker can then read your database.

Go's \`database/sql\` package prevents this with bind parameters. You send the query template and the user values separately:

\`\`\`go
// Safe: query structure and data never mix
row := db.QueryRowContext(ctx,
	"SELECT id, role FROM users WHERE email = $1",
	email,
)
\`\`\`

| Driver | Placeholder Style | Example |
| :--- | :--- | :--- |
| PostgreSQL (\`pgx\`, \`lib/pq\`) | Positional \`$1\`, \`$2\` | \`WHERE email = $1\` |
| MySQL | Question mark \`?\` | \`WHERE email = ?\` |
| SQLite | \`?\` or \`$1\` | \`WHERE email = ?\` |

## How bind parameters stop injection

The database parses and compiles the SQL statement first. It looks at the parameter values after that.

Even if \`email\` contains quotes, semicolons, or \`DROP TABLE\`, the database treats the entire string as a single literal value. Literal means plain data, not SQL code.

Do not clean SQL strings yourself by stripping quotes or escaping characters. Different databases and character encodings have different rules. Manual escaping misses some cases.

> **Gotcha:** Bind parameters only work for values. They do not work for table names, column names, or \`ORDER BY\` directions. If you let users choose a sort column, map their input through a strict allowlist \`switch\` or \`map[string]string\` before building the query. An allowlist is a list of only the values you accept.

## How to use LIKE and IN clauses

With \`LIKE\`, bind parameters still protect against injection. Wildcards like \`%\` and \`_\` inside the parameter still act as wildcards. Escape them if you do not want that.

For \`IN (...)\` clauses, use one of two ways. Pass a slice if your driver supports array parameters, like \`ANY($1)\` in Postgres. Or generate the exact number of placeholders, \`$1, $2, $3\`, and keep every value in the args slice.

Keep SQL text constant. Pass every dynamic value as a bind parameter.`,
    exercise: `Write a helper that keeps the SQL template separate from user data.

1. Define \`buildQuery(email string) (string, []any)\` returning \`"SELECT id FROM users WHERE email = $1"\` and \`[]any{email}\`.
2. Call \`buildQuery("ada@go.dev")\` in \`main\`.
3. Print the argument count and whether the query string is non-empty.

\`\`\`
Expected output:
len_args=1 parameterized=true
\`\`\`
`,
    hints: [
      "Return the SQL statement and the slice of arguments as two separate values. Do not format them together.",
      "Use `$1` as the placeholder in the query string and wrap `email` in `[]any{email}`.",
      "Print with `fmt.Printf(\"len_args=%d parameterized=%v\\n\", len(args), q != \"\")`.",
    ],
    keyTakeaway:
      "Pass user values as bind parameters (`$1` or `?`) to `database/sql` and never format them into SQL strings.",
    starterCode: `package main

import "fmt"

func buildQuery(email string) (string, []any) {
	return "SELECT id FROM users WHERE email = $1", []any{email}
}

func main() {
	q, args := buildQuery("ada@go.dev")
	fmt.Printf("len_args=%d parameterized=%v\\n", len(args), q != "")
}
`,
    solutionCode: `package main

import "fmt"

func buildQuery(email string) (string, []any) {
	return "SELECT id FROM users WHERE email = $1", []any{email}
}

func main() {
	q, args := buildQuery("ada@go.dev")
	fmt.Printf("len_args=%d parameterized=%v\\n", len(args), q != "")
}
`,
    tests: [{ id: "t1", description: "Prints len_args=1 parameterized=true", type: "stdout_exact", expected: "len_args=1 parameterized=true" }],
  },
  {
    id: "24-03",
    moduleId: "24-security",
    title: "XSS Prevention",
    slug: "xss-prevention",
    explanationMarkdown: `# XSS Prevention

Cross-Site Scripting (XSS) is an attack where user data runs as JavaScript in a visitor's browser. Escaping means changing characters like \`<\` so the browser shows them as text, not code.

If your server puts a user's display name into an HTML page without escaping, a name like \`<script>alert(1)</script>\` runs JavaScript in every visitor's browser. Attackers use XSS to steal session cookies. They also use it to do actions as the victim.

Go provides two template packages. They have the same API, but different escaping behavior:

| Package | Escaping Behavior | Safe for HTML? |
| :--- | :--- | :--- |
| \`html/template\` | Escapes for the exact context | Yes |
| \`text/template\` | No escaping at all | No |

\`\`\`go
import "html/template"

t := template.Must(template.New("greeting").Parse("<p>Hello, {{.}}</p>"))
_ = t.Execute(w, "<script>alert(1)</script>")
// Output: <p>Hello, &lt;script&gt;alert(1)&lt;/script&gt;</p>
\`\`\`

## What html/template is

\`html/template\` reads your HTML structure. It finds where each \`{{.}}\` sits. It then uses the correct escaping rules for that place.

Escaping \`<\` and \`>\` is not enough for every spot in a page. A value inside an \`href\` attribute needs URL escaping. A value inside an inline \`<script>\` block needs JavaScript escaping. \`html/template\` handles HTML body, attribute value, CSS, JavaScript, or URL contexts.

> **Gotcha:** Never wrap unverified user input in \`template.HTML(userInput)\`. That type tells \`html/template\` to skip escaping. You promise the string is already safe. Only use \`template.HTML\` for trusted markup or output from a strict HTML sanitizer.

## How to use response headers with escaping

Always set \`Content-Type: text/html; charset=utf-8\` when you serve HTML. Do not reflect raw user input in JSON error responses that a browser might treat as HTML.

Add a \`Content-Security-Policy\` header. It gives a second layer of defense if an injection slips through.

For any HTML output in Go, import \`html/template\`. Never use \`text/template\` for HTML.`,
    exercise: `Check that \`html/template\` escapes a \`<script>\` tag.

1. Parse a template \`"{{.}}"\` using \`html/template\`.
2. Execute the template into a \`bytes.Buffer\` with \`"<script>alert(1)</script>"\`.
3. Print the resulting buffer string.

\`\`\`
Expected output:
&lt;script&gt;alert(1)&lt;/script&gt;
\`\`\`
`,
    hints: [
      "Use `html/template`, not `text/template`. Go escapes HTML characters in `html/template`.",
      "Parse with `template.Must(template.New(\"x\").Parse(\"{{.}}\"))` and call `t.Execute(&buf, input)`.",
      "Print `buf.String()`. `<script>` becomes `&lt;script&gt;`.",
    ],
    keyTakeaway:
      "Use `html/template` instead of `text/template` for HTML so Go escapes every value for its exact context.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"html/template"
)

func main() {
	t := template.Must(template.New("x").Parse("{{.}}"))
	var buf bytes.Buffer
	_ = t.Execute(&buf, "<script>alert(1)</script>")
	fmt.Println(buf.String())
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"html/template"
)

func main() {
	t := template.Must(template.New("x").Parse("{{.}}"))
	var buf bytes.Buffer
	_ = t.Execute(&buf, "<script>alert(1)</script>")
	fmt.Println(buf.String())
}
`,
    tests: [{ id: "t1", description: "Escapes script tag", type: "stdout_contains", expected: "&lt;script&gt;" }],
  },
  {
    id: "24-04",
    moduleId: "24-security",
    title: "CSRF Protection",
    slug: "csrf-protection",
    explanationMarkdown: `# CSRF Protection

Cross-Site Request Forgery (CSRF) is an attack where another website makes a logged-in user's browser send a request to your app. A session cookie is a cookie that proves the user is logged in.

Browsers attach session cookies automatically to every request to your domain. This happens even when the request starts from a form on another website. A malicious page can submit a hidden \`POST /account/delete\` form. Your server will treat it as legitimate.

Use two layers to stop CSRF:

| Defense Layer | How It Works | Protects Against |
| :--- | :--- | :--- |
| \`SameSite=Lax\` or \`Strict\` cookie | Stops browsers from sending cookies on cross-site POSTs | Most third-party form posts |
| Anti-CSRF token | Requires a secret token in a header or hidden field | Cross-origin requests even on older browsers |
| \`http.CrossOriginProtection\` (Go 1.25+) | Checks \`Sec-Fetch-Site\` and \`Origin\` headers | Cross-origin state changes without cookies |

\`\`\`go
http.SetCookie(w, &http.Cookie{
	Name:     "session_id",
	Value:    sid,
	HttpOnly: true,
	Secure:   true,
	SameSite: http.SameSiteLaxMode,
})
\`\`\`

## Why SameSite alone is not always enough

\`SameSite=Lax\` blocks cross-site \`POST\` requests. This covers most attacks. But if you change state on a \`GET\` route, \`SameSite=Lax\` still sends the cookie on top-level navigation links. Never change state in a \`GET\` handler.

## How to use a CSRF token

For \`POST\`, \`PUT\`, \`PATCH\`, and \`DELETE\` routes that rely on cookies, generate a random token for each session. Require the client to send it back in a custom header like \`X-CSRF-Token\` or a form field.

Compare the submitted token against the session token in constant time. Use \`crypto/subtle.ConstantTimeCompare\`.

> **Rule of thumb:** APIs that use only \`Authorization: Bearer\` headers, and never cookies, are not vulnerable to CSRF. Browsers do not attach custom headers automatically.

Use \`SameSite\` cookies and constant-time CSRF token checks together. Do this on every state-changing route that uses cookies.`,
    exercise: `Validate a CSRF token in constant time.

1. Hold \`sessionTok\` and \`headerTok\` both set to \`"csrf-xyz"\`.
2. Compare them with \`subtle.ConstantTimeCompare\`.
3. Print \`csrf_valid=true\` when the comparison returns \`1\`.

\`\`\`
Expected output:
csrf_valid=true
\`\`\`
`,
    hints: [
      "Use `crypto/subtle` to compare the session token and header token in constant time.",
      "Convert both strings to `[]byte` for `subtle.ConstantTimeCompare`.",
      "Check `subtle.ConstantTimeCompare([]byte(sessionTok), []byte(headerTok)) == 1` and print `csrf_valid=%v`.",
    ],
    keyTakeaway:
      "Protect cookie-authenticated state changes with `SameSite` cookies and constant-time CSRF token checks.",
    starterCode: `package main

import (
	"crypto/subtle"
	"fmt"
)

func main() {
	sessionTok, headerTok := "csrf-xyz", "csrf-xyz"
	valid := subtle.ConstantTimeCompare([]byte(sessionTok), []byte(headerTok)) == 1
	fmt.Printf("csrf_valid=%v\\n", valid)
}
`,
    solutionCode: `package main

import (
	"crypto/subtle"
	"fmt"
)

func main() {
	sessionTok, headerTok := "csrf-xyz", "csrf-xyz"
	valid := subtle.ConstantTimeCompare([]byte(sessionTok), []byte(headerTok)) == 1
	fmt.Printf("csrf_valid=%v\\n", valid)
}
`,
    tests: [{ id: "t1", description: "Prints csrf_valid=true", type: "stdout_exact", expected: "csrf_valid=true" }],
  },
  {
    id: "24-05",
    moduleId: "24-security",
    title: "Authentication",
    slug: "authentication",
    explanationMarkdown: `# Authentication

Authentication checks who is making a request. Middleware is code that runs before your handlers. It can check each request once.

Do the check once in middleware. Do not repeat token parsing in every handler.

Middleware does three things:

1. It takes the credentials from the request.
2. It verifies the credentials.
3. It stores the verified user ID on \`r.Context()\`. \`r.Context()\` is the request context. Handlers read the user ID from there.

\`\`\`go
type ctxKey string

const userIDKey ctxKey = "userID"

func AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		tok, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !ok || tok == "" {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		userID, err := verifyToken(tok)
		if err != nil {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		ctx := context.WithValue(r.Context(), userIDKey, userID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}
\`\`\`

| Credential Type | Where It Lives | Typical Use |
| :--- | :--- | :--- |
| Bearer token (JWT or opaque) | \`Authorization: Bearer <tok>\` | Mobile apps, SPAs, service-to-service |
| Session cookie | \`Cookie: session=<id>\` | Server-rendered web apps |
| API key | \`X-API-Key\` or Bearer | Machine clients and webhooks |

## How to parse the Bearer header

Use \`strings.CutPrefix(hdr, "Bearer ")\`. Do not use \`strings.Split\`.

\`strings.CutPrefix\` checks the prefix and returns the token in one step. It does not allocate a slice. Allocate means create a new slice in memory.

Reject empty tokens after the prefix.

> **Gotcha:** Always define a private, unexported key type, like \`type ctxKey struct{}\`, when you call \`context.WithValue\`. Unexported means other packages cannot use it. A plain \`string\` key can collide with keys from third-party middleware packages.

## What to return on failure

When authentication fails, return \`401 Unauthorized\` with a generic message. Do not tell the caller why it failed.

Do not say whether the user does not exist, the signature failed, or the token expired. A signature is a value that proves a token was not changed.

Authenticate once in middleware. Attach a typed identity to \`r.Context()\`. Reject missing or invalid credentials with \`401\`.`,
    exercise: `Extract a token from the \`Authorization\` header using \`strings.CutPrefix\`.

1. Call \`strings.CutPrefix("Bearer tok_abc", "Bearer ")\` to get \`tok\` and \`ok\`.
2. Print \`ok\` and \`tok\` with \`fmt.Println\`.

\`\`\`
Expected output:
true tok_abc
\`\`\`
`,
    hints: [
      "Use the `strings` function that checks a prefix and returns the remaining substring.",
      "Use `tok, ok := strings.CutPrefix(header, \"Bearer \")`.",
      "Call `fmt.Println(ok, tok)` to print `true tok_abc`.",
    ],
    keyTakeaway:
      "Authenticate once in middleware, reject invalid credentials with `401`, and pass the verified identity via `r.Context()`.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	tok, ok := strings.CutPrefix("Bearer tok_abc", "Bearer ")
	fmt.Println(ok, tok)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

func main() {
	tok, ok := strings.CutPrefix("Bearer tok_abc", "Bearer ")
	fmt.Println(ok, tok)
}
`,
    tests: [{ id: "t1", description: "Prints true tok_abc", type: "stdout_exact", expected: "true tok_abc" }],
  },
  {
    id: "24-06",
    moduleId: "24-security",
    title: "Authorization",
    slug: "authorization",
    explanationMarkdown: `# Authorization

Authorization checks what a user is allowed to do. Authentication only checks who the user is.

A logged-in viewer must not delete another user's project. The viewer must not do this by guessing its ID in the URL.

Every protected action needs an explicit check. The check must deny access by default.

| Model | Question It Answers | Example Check |
| :--- | :--- | :--- |
| RBAC (Role-Based) | Does this role allow the action? | \`role == "admin"\` |
| Ownership (Object-level) | Does this user own the resource? | \`invoice.OwnerID == userID\` |
| Policy / Scope | Does the token carry this scope? | \`slices.Contains(scopes, "write:users")\` |

\`\`\`go
func canEditOrder(user User, order Order) bool {
	if user.Role == "admin" {
		return true
	}
	return order.OwnerID == user.ID
}
\`\`\`

## What fail closed means

Write checks so unknown roles, missing claims, or unexpected states return \`false\`. This is fail closed. Closed means deny.

When a check fails on an HTTP route, return \`403 Forbidden\`. Return \`404 Not Found\` if you do not want to reveal that the resource exists.

Do not hide buttons in the frontend and call that access control. Attackers call your API endpoints directly with \`curl\`.

> **Why it matters:** Missing object-level checks are a common vulnerability. The name is Insecure Direct Object Reference (IDOR). Checking that the user is logged in is not enough. Verify the user owns the exact record they requested.

## How to write testable checks

Put permission logic in small, pure functions. Example: \`canDelete(role string) bool\`. A pure function uses only its inputs and returns a result. It does not change other data.

Do not bury \`if\` statements inside database handlers. Pure functions are easy to unit test for every role and edge case.

Fail closed with \`403 Forbidden\`. Check role permissions and record ownership on the server.`,
    exercise: `Write a helper function that allows only the \`"admin"\` role to delete resources.

1. Define \`canDelete(role string) bool\` so it returns \`true\` only when \`role == "admin"\`.
2. Call \`canDelete("viewer")\` and \`canDelete("admin")\` and print both results on one line.

\`\`\`
Expected output:
false true
\`\`\`
`,
    hints: [
      "Return `false` for every role except the allowed one.",
      "In `canDelete(role string) bool`, return `role == \"admin\"`.",
      "Print both calls with `fmt.Println(canDelete(\"viewer\"), canDelete(\"admin\"))`.",
    ],
    keyTakeaway:
      "Deny access by default with `403 Forbidden` and check role and ownership on the server.",
    starterCode: `package main

import "fmt"

func canDelete(role string) bool { return role == "admin" }

func main() {
	fmt.Println(canDelete("viewer"), canDelete("admin"))
}
`,
    solutionCode: `package main

import "fmt"

func canDelete(role string) bool { return role == "admin" }

func main() {
	fmt.Println(canDelete("viewer"), canDelete("admin"))
}
`,
    tests: [{ id: "t1", description: "Prints false true", type: "stdout_exact", expected: "false true" }],
  },
  {
    id: "24-07",
    moduleId: "24-security",
    title: "JWT Security",
    slug: "jwt-security",
    explanationMarkdown: `# JWT Security

A JSON Web Token (JWT) is a signed string that carries claims. Claims are data such as \`sub\` (subject), \`exp\` (expiration), and \`iss\` (issuer).

The payload is only base64-encoded. Base64 encoding changes data to text. Anyone can read it. Only the signature stops a person from forging it. A signature proves the token was not changed.

Most JWT attacks work because the verifier trusts the token's own header. The verifier must enforce server-side rules instead:

| Attack | How It Works | Defense |
| :--- | :--- | :--- |
| \`alg: none\` bypass | Attacker strips signature and sets \`alg\` to \`none\` | Pin allowed algorithms |
| Key confusion | Attacker sends RS256 public key as an HS256 secret | Whitelist exact \`alg\` |
| Expired token replay | Stolen token reused forever | Require and check \`exp\` |
| Cross-service replay | Token from Service A sent to Service B | Validate \`iss\` and \`aud\` |

An HS256 JWT signs its header and payload with HMAC-SHA256. HMAC is a math function that uses a secret key to create a signature. SHA256 is the hash function it uses.

\`\`\`go
mac := hmac.New(sha256.New, key)
mac.Write(msg)
sig := mac.Sum(nil)

// Always compare MACs with hmac.Equal (constant time)
valid := hmac.Equal(sig, receivedSig)
\`\`\`

## How to pin the algorithm

With a library like \`github.com/golang-jwt/jwt/v5\`, pass \`jwt.WithValidMethods([]string{"HS256"})\`. You can also pass \`RS256\` or \`EdDSA\`.

Never let the incoming token's \`alg\` header decide which verification path your server runs. Pin means you set the allowed list on the server.

> **Gotcha:** Do not compare two HMAC signatures with \`bytes.Equal\`. That leaks timing information. Always use \`hmac.Equal\`. It compares in constant time.

## How long a token should live

You cannot easily revoke a stateless JWT before it expires. Stateless means the server does not store the token. Keep access token lifetimes short: 5 to 15 minutes.

Never store passwords, API keys, or sensitive personal data inside JWT claims. Any client or proxy can decode base64url and read them.

Pin allowed signing algorithms. Compare signatures in constant time. Validate \`exp\`, \`iss\`, and \`aud\`.`,
    exercise: `Sign a payload with HMAC-SHA256 and check it in constant time.

1. Create an HMAC-SHA256 tag for \`msg := []byte("sub=42")\` using \`key := []byte("super-secret")\`.
2. Recompute the MAC on a second \`hmac.New(sha256.New, key)\` instance.
3. Compare both signatures with \`hmac.Equal\` and print \`verified=true\`.

\`\`\`
Expected output:
verified=true
\`\`\`
`,
    hints: [
      "Use `crypto/hmac` with `crypto/sha256` to compute the MAC.",
      "Call `mac := hmac.New(sha256.New, key)`, write `msg`, and call `mac.Sum(nil)` to get the signature.",
      "Compare the two byte slices with `hmac.Equal(sig, mac2.Sum(nil))` and print `verified=%v`.",
    ],
    keyTakeaway:
      "Pin allowed JWT algorithms, validate `exp`, `iss`, and `aud`, and compare signatures with `hmac.Equal`.",
    starterCode: `package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"fmt"
)

func main() {
	key := []byte("super-secret")
	msg := []byte("sub=42")
	mac := hmac.New(sha256.New, key)
	mac.Write(msg)
	sig := mac.Sum(nil)

	mac2 := hmac.New(sha256.New, key)
	mac2.Write(msg)
	fmt.Printf("verified=%v\\n", hmac.Equal(sig, mac2.Sum(nil)))
}
`,
    solutionCode: `package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"fmt"
)

func main() {
	key := []byte("super-secret")
	msg := []byte("sub=42")
	mac := hmac.New(sha256.New, key)
	mac.Write(msg)
	sig := mac.Sum(nil)

	mac2 := hmac.New(sha256.New, key)
	mac2.Write(msg)
	fmt.Printf("verified=%v\\n", hmac.Equal(sig, mac2.Sum(nil)))
}
`,
    tests: [{ id: "t1", description: "Prints verified=true", type: "stdout_exact", expected: "verified=true" }],
  },
  {
    id: "24-08",
    moduleId: "24-security",
    title: "Password Hashing",
    slug: "password-hashing",
    explanationMarkdown: `# Password Hashing

Password hashing stores a hash of a password, not the password itself. A hash is a fixed-size value made from the input. A salt is a random value stored with the hash.

Do not use plain SHA-256 or MD5 for passwords. If your database leaks, an attacker can crack them at billions of guesses per second on a single GPU. GPU means graphics processing unit, hardware that can try many guesses fast.

Fast hashes are built for speed. You need the opposite for passwords.

Safe password storage needs two properties:

| Property | Why You Need It | How Go Provides It |
| :--- | :--- | :--- |
| Deliberately slow | Limits brute-force guesses per second | Argon2id or bcrypt work factors |
| Unique random salt | Stops rainbow tables and identical-password detection | 16-byte \`crypto/rand\` salt per user |

\`\`\`go
salt := make([]byte, 16)
if _, err := rand.Read(salt); err != nil {
	return err
}
\`\`\`

## Why every user needs a unique salt

Without a salt, two users with the same password produce the exact same hash. An attacker can precompute hashes for millions of common passwords once. The attacker can then look them up instantly. A rainbow table is a precomputed list of such hashes.

Generate a fresh 16-byte random salt from \`crypto/rand\` for every user. The attacker must crack each password one at a time. Store the salt with the hash in your database. Salts are not secret.

> **Gotcha:** Never reuse a global "pepper" in place of per-user salts. Never derive a salt from a predictable field like the user's email or ID. Always use \`crypto/rand\`.

## What not to do with raw passwords

Do not log request bodies on login or registration routes. Do not silently truncate long passwords before hashing. Truncate means cut off the end.

If you enforce a maximum length, such as 128 bytes, reject oversized inputs with a validation error. A maximum length helps prevent denial-of-service from giant payloads.

Use a slow, memory-hard password hash with a unique 16-byte \`crypto/rand\` salt per user. Memory-hard means the hash needs a lot of memory to compute. KDF means key derivation function, a slow hash made for passwords.`,
    exercise: `Generate a random 16-byte salt and print its length.

1. Allocate a 16-byte slice: \`salt := make([]byte, 16)\`.
2. Fill it with random bytes using \`rand.Read(salt)\`.
3. Print \`salt_bytes=16\` using \`fmt.Printf\`.

\`\`\`
Expected output:
salt_bytes=16
\`\`\`
`,
    hints: [
      "Use `crypto/rand`, not `math/rand`, to generate the salt.",
      "Allocate `make([]byte, 16)` and pass it to `rand.Read(salt)`.",
      "Print the length with `fmt.Printf(\"salt_bytes=%d\\n\", len(salt))`.",
    ],
    keyTakeaway:
      "Use a slow password hash with a unique `crypto/rand` salt per user, never a fast hash like SHA-256.",
    starterCode: `package main

import (
	"crypto/rand"
	"fmt"
)

func main() {
	salt := make([]byte, 16)
	_, _ = rand.Read(salt)
	fmt.Printf("salt_bytes=%d\\n", len(salt))
}
`,
    solutionCode: `package main

import (
	"crypto/rand"
	"fmt"
)

func main() {
	salt := make([]byte, 16)
	_, _ = rand.Read(salt)
	fmt.Printf("salt_bytes=%d\\n", len(salt))
}
`,
    tests: [{ id: "t1", description: "Prints salt_bytes=16", type: "stdout_exact", expected: "salt_bytes=16" }],
  },
  {
    id: "24-09",
    moduleId: "24-security",
    title: "Bcrypt and Argon2",
    slug: "bcrypt-argon2",
    explanationMarkdown: `# Bcrypt and Argon2

Bcrypt and Argon2id are slow password hashing algorithms. Go's extended crypto module is \`golang.org/x/crypto\`. It provides both algorithms.

Parameters control how slow and memory-heavy the hash is. Your choices decide how well the hashes resist cracking hardware.

| Algorithm | Package | Key Strength | Watch Out For |
| :--- | :--- | :--- | :--- |
| Argon2id | \`golang.org/x/crypto/argon2\` | Memory-hard against GPUs and ASICs | Needs explicit salt and encoding |
| bcrypt | \`golang.org/x/crypto/bcrypt\` | Generates and embeds salt automatically | Silently truncates passwords at 72 bytes |

\`\`\`go
// Argon2id recommended baseline (time=1, memory=64 MiB, threads=4, keyLen=32)
hash := argon2.IDKey([]byte(password), salt, 1, 64*1024, 4, 32)
\`\`\`

## When to use Argon2id

Use Argon2id first for new apps.

GPUs have thousands of cores. They can run math in parallel. This makes CPU-only hashes cheaper to crack. ASICs are special chips built for one kind of math.

Argon2id needs a large block of RAM per hash attempt, such as 64 MiB. RAM is memory the computer uses while running. This memory need slows GPU and ASIC attacks.

When you store an Argon2id hash, encode the algorithm, parameters, salt, and digest together. Use the standard PHC string format. You can then upgrade parameters later without breaking existing logins.

> **Gotcha:** \`bcrypt.GenerateFromPassword\` silently ignores any bytes past byte 72. If you use bcrypt, reject passwords over 72 bytes during validation. Two different long passwords must not match by accident.

## How to choose parameters

Password hashing should take roughly 100 to 300 milliseconds on your production server. It must be slow enough to stop attackers. It must be fast enough that users do not notice during login.

Benchmark means measure the time on your real hardware.

For bcrypt, start at cost \`12\` and measure. For Argon2id, start at \`time=1, memory=64MiB, threads=4\`.

Use Argon2id for new systems. Use bcrypt with cost >= 12 for legacy compatibility. Store the parameters with each hash.`,
    exercise: `Print the baseline Argon2id parameters.

1. Print the baseline Argon2id parameter string: \`argon2id: time=1 memory=64MiB threads=4\`.

\`\`\`
Expected output:
argon2id: time=1 memory=64MiB threads=4
\`\`\`
`,
    hints: [
      "Use the standard OWASP baseline parameters for Argon2id.",
      "Use `fmt.Println` to output the parameter line.",
      "Print `\"argon2id: time=1 memory=64MiB threads=4\"`.",
    ],
    keyTakeaway:
      "Use Argon2id (`time=1, memory=64MiB, threads=4`) for new systems, or bcrypt with cost >= 12 and reject passwords over 72 bytes.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("argon2id: time=1 memory=64MiB threads=4")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("argon2id: time=1 memory=64MiB threads=4")
}
`,
    tests: [{ id: "t1", description: "Prints argon2id params", type: "stdout_contains", expected: "argon2id:" }],
  },
  {
    id: "24-10",
    moduleId: "24-security",
    title: "TLS Certificates",
    slug: "tls-certificates",
    explanationMarkdown: `# TLS Certificates

TLS is a protocol that encrypts traffic between a client and a server. A certificate is a document that proves a server's identity. A CA is a certificate authority that signs certificates.

Encryption without certificate verification allows man-in-the-middle attacks. In this attack, an attacker sits between you and the server. If your client does not verify who signed the certificate and which hostname it belongs to, the attacker can present their own certificate and read everything.

Go's \`crypto/tls\` and \`crypto/x509\` packages enforce strong defaults:

| Setting | Recommended Value | Why |
| :--- | :--- | :--- |
| \`MinVersion\` | \`tls.VersionTLS12\` or \`tls.VersionTLS13\` | Blocks broken TLS 1.0 and 1.1 |
| \`InsecureSkipVerify\` | \`false\` (default) | Ensures chain and hostname checks run |
| \`CipherSuites\` | Go defaults (TLS 1.3 is fixed) | Avoids weak RC4 or 3DES ciphers |

\`\`\`go
client := &http.Client{
	Transport: &http.Transport{
		TLSClientConfig: &tls.Config{
			MinVersion: tls.VersionTLS12,
		},
	},
}
\`\`\`

## What Go checks during a TLS handshake

A handshake is the first exchange between client and server. They agree on encryption during the handshake.

When your Go client connects to \`https://api.example.com\`, \`crypto/x509\` verifies three things. The certificate chain traces back to a trusted root CA. The current time is inside the certificate's validity window. \`api.example.com\` matches a Subject Alternative Name (SAN) on the certificate. A SAN is a list of hostnames the certificate is valid for.

> **Gotcha:** Never set \`InsecureSkipVerify: true\` in production code to work around a self-signed certificate. Instead, load the internal CA certificate into an \`x509.CertPool\` and assign it to \`RootCAs\`. A self-signed certificate is signed by the server itself, not by a trusted CA.

## How TLS 1.3 cipher suites work in Go

In TLS 1.3, Go automatically negotiates modern authenticated encryption suites. Examples are \`TLS_AES_128_GCM_SHA256\` and \`TLS_CHACHA20_POLY1305_SHA256\`.

You do not need to configure \`CipherSuites\` for TLS 1.3. Go ignores that field for 1.3 connections. You cannot accidentally pick a weak cipher.

Leave \`InsecureSkipVerify\` false. Set \`MinVersion\` to at least TLS 1.2. Use \`RootCAs\` for private CAs.`,
    exercise: `Print the name of a TLS 1.3 cipher suite from \`crypto/tls\`.

1. Import \`crypto/tls\` and \`fmt\`.
2. Call \`tls.CipherSuiteName(tls.TLS_AES_128_GCM_SHA256)\`.
3. Print the returned string.

\`\`\`
Expected output:
TLS_AES_128_GCM_SHA256
\`\`\`
`,
    hints: [
      "Use the cipher suite helper in the `crypto/tls` package.",
      "Pass the constant `tls.TLS_AES_128_GCM_SHA256` to `tls.CipherSuiteName(...)`.",
      "Call `fmt.Println(tls.CipherSuiteName(tls.TLS_AES_128_GCM_SHA256))`.",
    ],
    keyTakeaway:
      "Keep `InsecureSkipVerify` false, load private CAs into `x509.CertPool`, and set `MinVersion` to `tls.VersionTLS12` or higher.",
    starterCode: `package main

import (
	"crypto/tls"
	"fmt"
)

func main() {
	fmt.Println(tls.CipherSuiteName(tls.TLS_AES_128_GCM_SHA256))
}
`,
    solutionCode: `package main

import (
	"crypto/tls"
	"fmt"
)

func main() {
	fmt.Println(tls.CipherSuiteName(tls.TLS_AES_128_GCM_SHA256))
}
`,
    tests: [{ id: "t1", description: "Prints TLS_AES_128_GCM_SHA256", type: "stdout_exact", expected: "TLS_AES_128_GCM_SHA256" }],
  },
  {
    id: "24-11",
    moduleId: "24-security",
    title: "Secrets Management",
    slug: "secrets-management",
    explanationMarkdown: `# Secrets Management

A secret is a value that must stay private, like an API key or password. Secrets management means keeping secrets out of code and logs.

Do not hardcode an API key in Go source code. Do not commit a \`.env\` file. Anyone with repository access then has your production credentials. Even after you delete the key in a later commit, it stays in Git history forever.

Secrets also leak in debug logs and panic stack traces. This happens even when you load secrets safely from environment variables or a secret manager.

| Leak Vector | How It Happens | How to Stop It |
| :--- | :--- | :--- |
| Source code / Git | Key committed in config file | Inject via env vars or secret manager |
| \`fmt.Println\` / \`Printf\` | Printing a config struct | Implement \`fmt.Stringer\` returning \`"[REDACTED]"\` |
| Structured logs (\`slog\`) | Logging a struct with \`slog.Info\` | Implement \`slog.LogValuer\` returning \`"[REDACTED]"\` |

\`\`\`go
type Secret string

func (Secret) String() string { return "[REDACTED]" }
func (Secret) LogValue() slog.Value { return slog.StringValue("[REDACTED]") }
\`\`\`

## How to wrap secrets in a dedicated type

If your API key is a plain \`string\`, one accidental \`fmt.Printf("config: %+v", cfg)\` writes the raw secret to stdout. It then goes to your log aggregator.

Wrap the key in a custom \`Secret\` type. Make it implement \`fmt.Stringer\` and \`slog.LogValuer\`. Go then prints \`[REDACTED]\` when the struct is formatted or logged. Your code still reads the underlying value with \`string(cfg.APIKey)\` when needed.

> **Gotcha:** \`fmt.Printf("%#v", s)\` bypasses \`String()\` and prints the raw underlying value. \`%#v\` prints Go-syntax representation. Implement \`GoString() string\` returning \`"[REDACTED]"\` too if your codebase uses \`%#v\`.

## What to do when a required secret is missing

Load secrets once at startup. Verify they are not empty. Exit with a clear error if one is missing. Fail fast means stop at startup, not later.

Never fall back to a hardcoded default secret in production code.

Keep secrets out of source control. Load them at startup. Wrap them in a \`Secret\` type that hides itself in logs.`,
    exercise: `Wrap a secret in a type that hides its value when printed.

1. Define \`type Secret string\`.
2. Implement \`func (Secret) String() string\` returning \`"[REDACTED]"\`.
3. Create \`apiKey := Secret("sk_live_12345")\` and print \`"key:"\` followed by \`apiKey\`.

\`\`\`
Expected output:
key: [REDACTED]
\`\`\`
`,
    hints: [
      "Go's `fmt` package calls the `String() string` method (`fmt.Stringer`) when it formats a value.",
      "Define `type Secret string` and attach `func (Secret) String() string { return \"[REDACTED]\" }`.",
      "Call `fmt.Println(\"key:\", apiKey)` with `apiKey := Secret(\"sk_live_12345\")`.",
    ],
    keyTakeaway:
      "Do not hardcode secrets; load them at runtime and wrap them in a type with `fmt.Stringer` and `slog.LogValuer` to hide them in logs.",
    starterCode: `package main

import "fmt"

type Secret string

func (Secret) String() string { return "[REDACTED]" }

func main() {
	apiKey := Secret("sk_live_12345")
	fmt.Println("key:", apiKey)
}
`,
    solutionCode: `package main

import "fmt"

type Secret string

func (Secret) String() string { return "[REDACTED]" }

func main() {
	apiKey := Secret("sk_live_12345")
	fmt.Println("key:", apiKey)
}
`,
    tests: [{ id: "t1", description: "Prints key: [REDACTED]", type: "stdout_exact", expected: "key: [REDACTED]" }],
  },
  {
    id: "24-12",
    moduleId: "24-security",
    title: "Input Validation",
    slug: "input-validation",
    explanationMarkdown: `# Input Validation

Input validation checks user data before your code uses it. It checks size, shape, and allowed values.

Every byte arriving over the network is controlled by someone else. If you decode an unbounded JSON body, \`json.NewDecoder\` will read gigabytes until your process runs out of memory and crashes. Unbounded means no size limit.

If you accept arbitrary filenames, \`../../etc/passwd\` escapes your upload folder. This is path traversal. The path goes outside the folder you intended.

Check input at the boundary. Do this before your business logic runs. Business logic is the main rules of your app.

| Check | What It Stops | Go Tool |
| :--- | :--- | :--- |
| Body size cap | Memory exhaustion (DoS) | \`http.MaxBytesReader(w, r.Body, 1<<20)\` |
| Length and range | Buffer bloat and integer overflow | \`len(s) >= min && len(s) <= max\` |
| Allowlist | Path traversal and bad enums | \`switch\` or \`map[string]bool\` |
| Strict JSON | Unexpected extra fields | \`dec.DisallowUnknownFields()\` |

\`\`\`go
r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // 1 MiB max
dec := json.NewDecoder(r.Body)
dec.DisallowUnknownFields()
\`\`\`

## When to use allowlists instead of blocklists

A blocklist lists bad inputs to reject. It tries to guess every bad input. Example: stripping \`"../"\` from a path. Attackers bypass blocklists with encodings or nested sequences like \`"....//"\`.

An allowlist defines the exact set of valid characters, lengths, or enum values. It rejects everything else. It is shorter to write and much harder to bypass.

> **Gotcha:** \`len(s)\` in Go counts **bytes**, not Unicode characters (runes). A rune is one Unicode character. For ASCII-only identifiers like usernames, \`len(s)\` is exact. For international display names, use \`utf8.RuneCountInString(s)\`.

## How to reject bad input

Validate inputs as soon as you parse them. Return \`400 Bad Request\` with a clear field error.

Do not silently trim or coerce invalid data into something else. Coerce means change data to a different type or value. Callers need to know their request was malformed.

Cap body sizes with \`http.MaxBytesReader\`. Enforce strict allowlist and length rules at every entry point.`,
    exercise: `Write a check that accepts only usernames with length 3 to 20.

1. Write \`validUsername(u string) bool\` returning \`true\` only when \`len(u)\` is between \`3\` and \`20\` inclusive.
2. Test it with \`"gopher"\` and print \`valid=true\`.

\`\`\`
Expected output:
valid=true
\`\`\`
`,
    hints: [
      "Check the lower bound (`>= 3`) and the upper bound (`<= 20`) in one boolean expression.",
      "Use `len(u) >= 3 && len(u) <= 20` inside `validUsername`.",
      "Print the result with `fmt.Printf(\"valid=%v\\n\", validUsername(\"gopher\"))`.",
    ],
    keyTakeaway:
      "Cap request sizes with `http.MaxBytesReader` and check inputs against strict allowlists and length bounds.",
    starterCode: `package main

import "fmt"

func validUsername(u string) bool { return len(u) >= 3 && len(u) <= 20 }

func main() {
	fmt.Printf("valid=%v\\n", validUsername("gopher"))
}
`,
    solutionCode: `package main

import "fmt"

func validUsername(u string) bool { return len(u) >= 3 && len(u) <= 20 }

func main() {
	fmt.Printf("valid=%v\\n", validUsername("gopher"))
}
`,
    tests: [{ id: "t1", description: "Prints valid=true", type: "stdout_exact", expected: "valid=true" }],
  },
  {
    id: "24-13",
    moduleId: "24-security",
    title: "API Security",
    slug: "api-security",
    explanationMarkdown: `# API Security

API security protects your API from attacks through HTTP responses. A security header is an HTTP header that tells the browser how to handle your response safely.

Even when your Go API only returns JSON, browsers and proxies guess how to handle your responses. Without protective headers, a browser might treat a JSON or text payload as HTML. This is MIME-type sniffing. A browser might also embed your app inside a hidden iframe. This is clickjacking.

Add a security headers middleware. Middleware runs before your handlers. It protects every route in one place:

| Header | Recommended Value | What It Prevents |
| :--- | :--- | :--- |
| \`X-Content-Type-Options\` | \`nosniff\` | MIME-type sniffing attacks |
| \`X-Frame-Options\` | \`DENY\` | Clickjacking via iframes |
| \`Strict-Transport-Security\` | \`max-age=63072000; includeSubDomains\` | Downgrade to plain HTTP |
| \`Cache-Control\` | \`no-store\` (on auth/private routes) | Caching sensitive responses |

\`\`\`go
func SecurityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		next.ServeHTTP(w, r)
	})
}
\`\`\`

## How to handle internal errors

Never return \`err.Error()\` from a database driver or internal library directly to an HTTP client. Those messages can expose SQL table names, internal IP addresses, or file paths.

Log the full error on the server with a request ID. Return a generic JSON error to the caller, like \`{"error":"internal error"}\`.

> **Gotcha:** Set headers before you call \`w.WriteHeader(...)\` or \`w.Write(...)\`. Once the response status and body start sending, Go ignores any header changes you make afterward.

## How to configure CORS

CORS means Cross-Origin Resource Sharing. It controls which other origins can call your API from a browser. An origin is a scheme, host, and port, like \`https://example.com\`.

If browsers call your API from another origin, list allowed origins explicitly. Do not set \`Access-Control-Allow-Origin: *\` on authenticated routes. Never combine a wildcard origin with \`Access-Control-Allow-Credentials: true\`. Wildcard means \`*\`, which allows any origin.

Set headers in middleware. Keep internal error details in server logs. Restrict CORS to known origins.`,
    exercise: `Set and read back the \`X-Content-Type-Options\` header using \`net/http/httptest\`.

1. Create a recorder with \`rec := httptest.NewRecorder()\`.
2. Set the header \`X-Content-Type-Options\` to \`"nosniff"\` on \`rec.Header()\`.
3. Read the header back with \`rec.Header().Get("X-Content-Type-Options")\` and print it.

\`\`\`
Expected output:
nosniff
\`\`\`
`,
    hints: [
      "Use `httptest.NewRecorder()` to get a `ResponseRecorder`. Its `Header()` works like `http.ResponseWriter`.",
      "Call `rec.Header().Set(\"X-Content-Type-Options\", \"nosniff\")`.",
      "Print `rec.Header().Get(\"X-Content-Type-Options\")` with `fmt.Println`.",
    ],
    keyTakeaway:
      "Set headers like `X-Content-Type-Options: nosniff` in middleware and never send internal errors to API callers.",
    starterCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	rec := httptest.NewRecorder()
	rec.Header().Set("X-Content-Type-Options", "nosniff")
	fmt.Println(rec.Header().Get("X-Content-Type-Options"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/http/httptest"
)

func main() {
	rec := httptest.NewRecorder()
	rec.Header().Set("X-Content-Type-Options", "nosniff")
	fmt.Println(rec.Header().Get("X-Content-Type-Options"))
}
`,
    tests: [{ id: "t1", description: "Prints nosniff", type: "stdout_exact", expected: "nosniff" }],
  },
  {
    id: "24-14",
    moduleId: "24-security",
    title: "Rate Limiting",
    slug: "security-rate-limiting",
    explanationMarkdown: `# Rate Limiting

Rate limiting limits how many requests a client can make in a time window. A brute-force attack guesses passwords many times.

Without rate limits, an attacker can send thousands of password guesses per second to \`/login\`. The attacker can flood \`/forgot-password\` with emails. The attacker can also exhaust your database pool with expensive queries. A database pool is a set of reusable database connections.

Not every endpoint needs the same limit. Authentication routes need tighter limits than public read endpoints:

| Endpoint | Suggested Strategy | Why |
| :--- | :--- | :--- |
| \`POST /login\` | Per-IP and per-account failure cap | Blocks brute-force and credential stuffing |
| \`POST /otp/verify\` | Short window, strict max attempts | Stops 6-digit code guessing |
| \`GET /api/items\` | Token bucket (\`golang.org/x/time/rate\`) | Smooths bursts without blocking normal users |

\`\`\`go
// Track failed attempts and lock out when threshold is reached
attempts[ip]++
if attempts[ip] >= 3 {
	http.Error(w, "too many attempts", http.StatusTooManyRequests)
	return
}
\`\`\`

## When to return 429 Too Many Requests

When a client crosses the limit, reject the request at once. Do this before expensive work like Argon2id password verification.

Return \`429 Too Many Requests\`. Include a \`Retry-After\` header. It tells well-behaved clients when to try again.

> **Gotcha:** A plain Go \`map[string]int\` is not safe for concurrent access across HTTP handler goroutines. Concurrent means at the same time. A goroutine is a lightweight Go function that runs at the same time as others. In a real server, guard your counter map with a \`sync.Mutex\`. Or use \`golang.org/x/time/rate\`. Or store counters in Redis when you run multiple instances.

## How to trust X-Forwarded-For

If your Go server sits behind a load balancer, \`r.RemoteAddr\` is the proxy's IP, not the user's. A load balancer is a server in front of your app that passes requests through. A proxy does the same kind of forwarding.

Only read \`X-Forwarded-For\` if your server is behind a trusted proxy that overwrites or appends to that header. Otherwise any client can spoof it. Spoof means fake the value to bypass your rate limit.

Protect login and OTP routes with strict per-IP and per-account limits. Return \`429\` before expensive work.`,
    exercise: `Count failed login attempts for one IP and check if it is blocked.

1. Create a map \`attempts := map[string]int{}\` and set \`ip := "1.2.3.4"\`.
2. Loop \`3\` times, incrementing \`attempts[ip]++\` on each failed attempt.
3. Print \`blocked=true\` when \`attempts[ip] >= 3\`.

\`\`\`
Expected output:
blocked=true
\`\`\`
`,
    hints: [
      "Use a `map[string]int` to count failed attempts by client IP string.",
      "Run a `for i := 0; i < 3; i++` loop that executes `attempts[ip]++`.",
      "Print `fmt.Printf(\"blocked=%v\\n\", attempts[ip] >= 3)`.",
    ],
    keyTakeaway:
      "Apply strict rate limits to login and OTP endpoints, return `429 Too Many Requests`, and protect concurrent counters with a mutex or Redis.",
    starterCode: `package main

import "fmt"

func main() {
	attempts := map[string]int{}
	ip := "1.2.3.4"
	for i := 0; i < 3; i++ {
		attempts[ip]++
	}
	fmt.Printf("blocked=%v\\n", attempts[ip] >= 3)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	attempts := map[string]int{}
	ip := "1.2.3.4"
	for i := 0; i < 3; i++ {
		attempts[ip]++
	}
	fmt.Printf("blocked=%v\\n", attempts[ip] >= 3)
}
`,
    tests: [{ id: "t1", description: "Prints blocked=true", type: "stdout_exact", expected: "blocked=true" }],
  },
  {
    id: "24-15",
    moduleId: "24-security",
    title: "Dependency Vulnerability Scanning",
    slug: "dependency-vulnerability-scanning",
    explanationMarkdown: `# Dependency Vulnerability Scanning

Dependency vulnerability scanning finds known security flaws in the packages your code uses. A vulnerability is a flaw that attackers can use. A dependency is a package your code imports.

Modern Go services pull in dozens of transitive packages through \`go.mod\`. Transitive means packages inside other packages. When a vulnerability is published in one of those packages, you need to know two things fast. Is it in your build? Does your code actually call the vulnerable function?

Most generic scanners only check \`go.mod\` version numbers. They flood you with false alarms. A false alarm is a report for code you do not use.

Go's official \`govulncheck\` tool also analyzes your program's call graph. A call graph shows which functions call which other functions:

| Scanner | What It Checks | False Positives |
| :--- | :--- | :--- |
| Manifest-only scanner | \`go.mod\` module versions | High (flags unused code) |
| \`govulncheck ./...\` | Reachable functions in your call graph | Low (reports only called symbols) |

\`\`\`bash
# Install and run in your module root or CI pipeline
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck ./...
\`\`\`

## Why call-graph analysis matters

Suppose a third-party library has a security flaw in its XML parser. Your service only calls its JSON helper. A manifest scanner tells you to upgrade now.

\`govulncheck\` traces your compiled packages. It sees that your code never reaches the vulnerable XML symbol. It separates informational findings from real, reachable risks. Reachable means your code can call the vulnerable function.

> **Why it matters:** \`govulncheck\` also checks vulnerabilities in the Go standard library itself. It reminds you when to update your Go toolchain patch version.

## How to use govulncheck in CI

CI means continuous integration. It runs checks automatically when code changes.

Run \`govulncheck ./...\` on every pull request. Run it on a nightly schedule too. New vulnerabilities are disclosed even when your code does not change.

Always commit \`go.sum\`. Go verifies cryptographic checksums for every downloaded module. A checksum is a value that proves a file did not change.

Make \`govulncheck ./...\` a standard CI check. You then catch reachable CVEs in both dependencies and the Go toolchain. CVE means a published vulnerability ID.`,
    exercise: `Print the Go vulnerability scanning command for all packages in the module.

1. Print the exact command \`"govulncheck ./..."\` using \`fmt.Println\`.

\`\`\`
Expected output:
govulncheck ./...
\`\`\`
`,
    hints: [
      "Go's official vulnerability scanner is `govulncheck`. `./...` means all packages in the current module.",
      "Use `fmt.Println` to print the command string.",
      "Write `fmt.Println(\"govulncheck ./...\")`.",
    ],
    keyTakeaway:
      "Run `govulncheck ./...` in CI to find reachable vulnerabilities in your dependencies and the Go standard library.",
    starterCode: `package main

import "fmt"

func main() {
	fmt.Println("govulncheck ./...")
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	fmt.Println("govulncheck ./...")
}
`,
    tests: [{ id: "t1", description: "Prints govulncheck ./...", type: "stdout_exact", expected: "govulncheck ./..." }],
  },
  {
    id: "24-16",
    moduleId: "24-security",
    title: "OWASP Top 10",
    slug: "owasp-top-10",
    explanationMarkdown: `# OWASP Top 10

The OWASP Top 10 lists the most common web security failures. OWASP is an open project that publishes security guidance.

Each failure maps to a concrete Go standard library tool. You have seen these tools in this module:

| OWASP Category | Common Mistake | Go Defense |
| :--- | :--- | :--- |
| Broken Access Control | Missing ownership checks (IDOR) | Check \`record.OwnerID == userID\` |
| Cryptographic Failures | Plain SHA-256 passwords, weak TLS | Argon2id, \`crypto/tls\` defaults |
| Injection | Formatting user input into SQL or HTML | Bind parameters, \`html/template\` |
| SSRF | Fetching arbitrary user-supplied URLs | Block private IPs with \`net/netip\` |

## What SSRF is and how to stop it

Server-Side Request Forgery (SSRF) is an attack where your server fetches a URL that an attacker controls. The server then returns internal data to the attacker.

If your service lets users submit a webhook URL or image URL that your server fetches with \`http.Get\`, an attacker can pass \`http://169.254.169.254/latest/meta-data/\` or \`http://10.0.0.1/admin\`. Your server then reaches inside your private cloud network. It hands back internal secrets.

Use Go's \`net/netip\` package inside a custom \`net.Dialer.Control\` function. Inspect the resolved IP address right before connecting. Reject private, loopback, and link-local ranges. Loopback means the local machine, like \`127.0.0.1\`. Link-local means addresses for the local network link.

\`\`\`go
addr := netip.MustParseAddr("10.0.0.1")
if addr.IsPrivate() || addr.IsLoopback() || addr.IsLinkLocalUnicast() {
	return errors.New("blocked internal address")
}
\`\`\`

> **Gotcha:** Checking the hostname string before calling \`http.Get\` is not enough. An attacker can register a public domain that resolves to \`10.0.0.1\`. The attacker can also use HTTP redirects. Validate the resolved IP at dial time. Disable redirects or check them again.

Security in Go is not one package you turn on at the end. Choose the safe tool at every boundary: SQL bind parameters, \`html/template\`, constant-time compares, Argon2id, and \`netip\` checks for outbound requests.`,
    exercise: `Check whether \`10.0.0.1\` is a private IP address using \`net/netip\`.

1. Import \`fmt\` and \`net/netip\`.
2. Parse \`"10.0.0.1"\` with \`netip.MustParseAddr\`.
3. Print \`blocked_private=true\` using \`addr.IsPrivate()\`.

\`\`\`
Expected output:
blocked_private=true
\`\`\`
`,
    hints: [
      "Use the `net/netip` package for IP address types and range checks.",
      "Parse the IP string with `addr := netip.MustParseAddr(\"10.0.0.1\")`.",
      "Print `fmt.Printf(\"blocked_private=%v\\n\", addr.IsPrivate())`.",
    ],
    keyTakeaway:
      "Use `netip.Addr.IsPrivate()` and `IsLoopback()` at dial time to block SSRF and match OWASP defenses to Go tools.",
    starterCode: `package main

import (
	"fmt"
	"net/netip"
)

func main() {
	addr := netip.MustParseAddr("10.0.0.1")
	fmt.Printf("blocked_private=%v\\n", addr.IsPrivate())
}
`,
    solutionCode: `package main

import (
	"fmt"
	"net/netip"
)

func main() {
	addr := netip.MustParseAddr("10.0.0.1")
	fmt.Printf("blocked_private=%v\\n", addr.IsPrivate())
}
`,
    tests: [{ id: "t1", description: "Prints blocked_private=true", type: "stdout_exact", expected: "blocked_private=true" }],
  },
];
