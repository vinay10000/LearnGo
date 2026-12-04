import type { Lesson } from "@/types/curriculum";

export const MODULE_24_LESSONS: Lesson[] = [
  {
    id: "24-01",
    moduleId: "24-security",
    title: "Secure Coding Practices",
    slug: "secure-coding-practices",
    explanationMarkdown: `# Secure Coding Practices

Most security bugs in Go do not come from memory corruption. They come from trusting input, leaking timing signals, or shipping dependencies with known flaws. Go gives you a strong standard library to stop these bugs early, as long as you use the right primitives.

Here are the core defensive habits for everyday Go code:

| Practice | Standard Tool | What It Prevents |
| :--- | :--- | :--- |
| Constant-time compare | \`crypto/subtle.ConstantTimeCompare\` | Timing attacks on tokens |
| Random bytes | \`crypto/rand\` | Predictable IDs and keys |
| Vulnerability scan | \`govulncheck ./...\` | Reachable dependency CVEs |
| Input bounds | \`http.MaxBytesReader\` | Memory exhaustion |

## Why standard string equality leaks secrets

When you write \`token == expected\`, Go compares bytes from left to right and returns \`false\` on the first mismatch. An attacker measuring response times over thousands of requests can tell how many leading bytes matched. Guessing a 32-byte key drops from an impossible search to a few hundred guesses per byte.

\`crypto/subtle.ConstantTimeCompare\` always inspects every byte in both slices when their lengths match. It returns \`1\` if they are equal and \`0\` otherwise.

\`\`\`go
ok := subtle.ConstantTimeCompare([]byte(given), []byte(expected)) == 1
if !ok {
	return ErrUnauthorized
}
\`\`\`

> **Gotcha:** \`ConstantTimeCompare\` returns \`0\` immediately if the two slices have different lengths. That means it still leaks whether the length matches, so hash variable-length secrets first or enforce fixed-length tokens.

## Never use math/rand for security

\`math/rand\` and \`math/rand/v2\` are fast, deterministic generators meant for simulations and tests. If you generate a password reset token or session ID with \`math/rand\`, an attacker who observes a few outputs can predict the next one.

Always reach for \`crypto/rand\` when generating keys, salts, or tokens. It reads directly from the operating system's cryptographic entropy source.

## Treat every boundary as untrusted

A boundary is anywhere data enters your service: HTTP headers, JSON bodies, query strings, environment files, and webhook payloads. Check lengths before parsing, reject unknown fields when appropriate, and keep error messages vague for callers while logging details internally.

The rule is simple: use \`crypto/subtle\` for secret comparisons, \`crypto/rand\` for random values, and validate every byte that crosses a trust boundary.`,
    exercise: `You are reviewing an internal API gateway that checks static service tokens on incoming requests. Replace standard string comparison with a constant-time check so response timing cannot leak token bytes.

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
      "Look up constant-time byte slice comparison in the `crypto/subtle` package.",
      "Call `subtle.ConstantTimeCompare([]byte(a), []byte(b))`, which returns an `int` (`1` for equal, `0` for not equal).",
      "Write `ok := subtle.ConstantTimeCompare([]byte(\"tok123\"), []byte(\"tok123\")) == 1` and print `match=%v`.",
    ],
    keyTakeaway:
      "Use `crypto/subtle.ConstantTimeCompare` for comparing secrets and `crypto/rand` for generating them.",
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

Building a SQL query with \`fmt.Sprintf\` is one of the fastest ways to hand an attacker your entire database. If a user submits \`' OR '1'='1\` as an email address, string formatting turns data into executable SQL.

Go's \`database/sql\` package solves this with bind parameters. You send the query template and the user values separately:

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

## Why bind parameters stop injection

When you pass parameters separately, the database parses and compiles the SQL statement before it ever looks at the parameter values. Even if \`email\` contains quotes, semicolons, or \`DROP TABLE\`, the database treats the entire string as a single literal value.

Never try to sanitize SQL strings by stripping quotes or escaping characters yourself. Different databases and character encodings have subtle rules that manual escaping misses.

> **Gotcha:** Bind parameters only work for values, not for table names, column names, or \`ORDER BY\` directions. If you let users choose a sort column, map their input through a strict allowlist \`switch\` or \`map[string]string\` before building the query.

## Watch out for LIKE and IN clauses

With \`LIKE\`, bind parameters still protect against injection, though wildcards like \`%\` and \`_\` inside the parameter still act as wildcards unless you escape them. For \`IN (...)\` clauses, either pass a slice if your driver supports array parameters (like \`ANY($1)\` in Postgres) or generate the exact number of placeholders (\`$1, $2, $3\`) while keeping every value in the args slice.

The rule is non-negotiable: keep SQL text constant and pass every dynamic value as a bind parameter.`,
    exercise: `Your user service builds queries before passing them to \`database/sql\`. Write a helper that keeps the SQL template separate from the user-supplied email so no string interpolation occurs.

1. Define \`buildQuery(email string) (string, []any)\` returning \`"SELECT id FROM users WHERE email = $1"\` and \`[]any{email}\`.
2. Call \`buildQuery("ada@go.dev")\` in \`main\`.
3. Print the argument count and whether the query string is non-empty.

\`\`\`
Expected output:
len_args=1 parameterized=true
\`\`\`
`,
    hints: [
      "Return the SQL statement and the slice of arguments as two separate values instead of formatting them together.",
      "Use `$1` as the placeholder in the query string and wrap `email` in `[]any{email}`.",
      "Print with `fmt.Printf(\"len_args=%d parameterized=%v\\n\", len(args), q != \"\")`.",
    ],
    keyTakeaway:
      "Always pass user values as bind parameters (`$1` or `?`) to `database/sql`; never format them into SQL strings.",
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

If your server renders a user's display name directly into an HTML page without escaping, a name like \`<script>alert(1)</script>\` runs JavaScript in every visitor's browser. That is Cross-Site Scripting (XSS), and attackers use it to steal session cookies and perform actions as the victim.

Go provides two template packages with identical APIs but very different behavior:

| Package | Escaping Behavior | Safe for HTML? |
| :--- | :--- | :--- |
| \`html/template\` | Context-aware auto-escaping | Yes |
| \`text/template\` | No escaping at all | No |

\`\`\`go
import "html/template"

t := template.Must(template.New("greeting").Parse("<p>Hello, {{.}}</p>"))
_ = t.Execute(w, "<script>alert(1)</script>")
// Output: <p>Hello, &lt;script&gt;alert(1)&lt;/script&gt;</p>
\`\`\`

## Why html/template is smarter than plain escaping

Escaping \`<\` and \`>\` is not enough for every spot in an HTML page. A value inside an \`href\` attribute needs URL escaping, and a value inside an inline \`<script>\` block needs JavaScript escaping.

\`html/template\` parses your HTML structure and figures out where each \`{{.}}\` sits. It then applies the exact escaping rules required for that context: HTML body, attribute value, CSS, JavaScript, or URL.

> **Gotcha:** Never wrap unverified user input in \`template.HTML(userInput)\`. That type tells \`html/template\` to skip escaping because you promise the string is already safe. Only use \`template.HTML\` for trusted markup or output from a strict HTML sanitizer.

## Pair escaping with response headers

Always set \`Content-Type: text/html; charset=utf-8\` when serving HTML, and avoid reflecting raw user input in JSON error responses that a browser might sniff as HTML. Adding a \`Content-Security-Policy\` header gives you a second wall of defense if an injection ever slips through.

For any HTML output in Go, import \`html/template\` and never \`text/template\`.`,
    exercise: `A comment preview endpoint renders user-supplied text into an HTML template. Verify that \`html/template\` automatically neutralizes a \`<script>\` tag before it reaches the browser.

1. Parse a template \`"{{.}}"\` using \`html/template\`.
2. Execute the template into a \`bytes.Buffer\` with \`"<script>alert(1)</script>"\`.
3. Print the resulting buffer string.

\`\`\`
Expected output:
&lt;script&gt;alert(1)&lt;/script&gt;
\`\`\`
`,
    hints: [
      "Use `html/template` instead of `text/template` so Go escapes HTML characters automatically.",
      "Parse with `template.Must(template.New(\"x\").Parse(\"{{.}}\"))` and call `t.Execute(&buf, input)`.",
      "Print `buf.String()` to see `<script>` converted to `&lt;script&gt;`.",
    ],
    keyTakeaway:
      "Always use `html/template` instead of `text/template` for HTML responses so Go escapes every value for its exact context.",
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

Browsers attach session cookies automatically to every request aimed at your domain, even when that request starts from a form on another website. If a user visits a malicious page while logged into your app, that page can submit a hidden \`POST /account/delete\` form and your server will treat it as legitimate. That attack is Cross-Site Request Forgery (CSRF).

You stop CSRF with two layers working together:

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

\`SameSite=Lax\` blocks cross-site \`POST\` requests, which covers most attacks. However, if you ever mutate state on a \`GET\` route, \`SameSite=Lax\` still sends the cookie on top-level navigation links. Never change state in a \`GET\` handler.

For \`POST\`, \`PUT\`, \`PATCH\`, and \`DELETE\` routes that rely on cookies, generate a random per-session CSRF token and require the client to echo it in a custom header like \`X-CSRF-Token\` or a form field. Compare the submitted token against the session token in constant time using \`crypto/subtle.ConstantTimeCompare\`.

> **Rule of thumb:** APIs that authenticate strictly with \`Authorization: Bearer\` headers (never cookies) are not vulnerable to CSRF because browsers do not attach custom headers automatically.

Always pair \`SameSite\` cookies with constant-time CSRF token checks on cookie-authenticated state changes.`,
    exercise: `Your web app sends a session CSRF token to the frontend and expects it back in the \`X-CSRF-Token\` header on form submissions. Validate the incoming token in constant time.

1. Hold \`sessionTok\` and \`headerTok\` both set to \`"csrf-xyz"\`.
2. Compare them with \`subtle.ConstantTimeCompare\`.
3. Print \`csrf_valid=true\` when the comparison returns \`1\`.

\`\`\`
Expected output:
csrf_valid=true
\`\`\`
`,
    hints: [
      "Use `crypto/subtle` to compare the session token and header token without leaking timing information.",
      "Convert both strings to `[]byte` when passing them to `subtle.ConstantTimeCompare`.",
      "Check `subtle.ConstantTimeCompare([]byte(sessionTok), []byte(headerTok)) == 1` and print `csrf_valid=%v`.",
    ],
    keyTakeaway:
      "Protect cookie-authenticated state changes with `SameSite` cookies and constant-time CSRF token verification.",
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

Authentication answers one question: who is making this request? In Go HTTP services, you handle this once in middleware instead of repeating token parsing in every handler.

A clean authentication middleware extracts credentials, verifies them, and stores the verified user ID on \`r.Context()\`:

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

## Parsing the Bearer header cleanly

Use \`strings.CutPrefix(hdr, "Bearer ")\` instead of \`strings.Split\`. It checks the prefix and returns the token in one step without allocating a slice. Make sure you also reject empty tokens after the prefix.

> **Gotcha:** Always define a private, unexported key type (like \`type ctxKey struct{}\`) when calling \`context.WithValue\`. Using a plain \`string\` key risks collisions with third-party middleware packages.

## Return 401 without leaking why

When authentication fails, return \`401 Unauthorized\` with a generic message. Do not tell the caller whether the user does not exist, the signature failed, or the token expired.

Authenticate once in middleware, attach a typed identity to \`r.Context()\`, and reject missing or invalid credentials with \`401\`.`,
    exercise: `You are writing authentication middleware that reads the \`Authorization\` header. Extract the token cleanly using \`strings.CutPrefix\`.

1. Call \`strings.CutPrefix("Bearer tok_abc", "Bearer ")\` to get \`tok\` and \`ok\`.
2. Print \`ok\` and \`tok\` with \`fmt.Println\`.

\`\`\`
Expected output:
true tok_abc
\`\`\`
`,
    hints: [
      "Look for a `strings` function that checks a prefix and returns the remaining substring.",
      "Use `tok, ok := strings.CutPrefix(header, \"Bearer \")`.",
      "Call `fmt.Println(ok, tok)` to print `true tok_abc`.",
    ],
    keyTakeaway:
      "Authenticate requests once in middleware, reject invalid credentials with `401`, and pass the verified identity via `r.Context()`.",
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

Knowing who the user is (authentication) does not tell you what they are allowed to do (authorization). A logged-in viewer should not be able to delete another user's project just by guessing its ID in the URL.

Every protected action needs an explicit check that defaults to denying access:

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

## Fail closed by default

Write authorization checks so that any unknown role, missing claim, or unexpected state returns \`false\`. When an authorization check fails on an HTTP route, return \`403 Forbidden\` (or \`404 Not Found\` if you do not want to reveal that the resource exists).

Never rely on hiding buttons in the frontend as your access control. Attackers call your API endpoints directly with \`curl\`.

> **Why it matters:** Missing object-level checks, known as Insecure Direct Object Reference (IDOR), are one of the most common vulnerabilities in real-world APIs. Checking that the user is logged in is not enough; verify they own the exact record they requested.

## Keep authorization rules testable

Put permission logic into small, pure functions like \`canDelete(role string) bool\` instead of burying \`if\` statements inside database handlers. Pure functions are easy to unit test across every role and edge case.

Always fail closed with \`403 Forbidden\` and check both role permissions and record ownership on the server.`,
    exercise: `Your admin API needs a pure helper function to gate destructive actions. Only users with the \`"admin"\` role should be permitted to delete resources.

1. Define \`canDelete(role string) bool\` so it returns \`true\` only when \`role == "admin"\`.
2. Call \`canDelete("viewer")\` and \`canDelete("admin")\` and print both results on one line.

\`\`\`
Expected output:
false true
\`\`\`
`,
    hints: [
      "Authorization helpers should fail closed, returning `false` for every role except the allowed one.",
      "In `canDelete(role string) bool`, return the boolean expression `role == \"admin\"`.",
      "Print both calls with `fmt.Println(canDelete(\"viewer\"), canDelete(\"admin\"))`.",
    ],
    keyTakeaway:
      "Fail closed (`403 Forbidden`) by default and enforce both role checks and object-level ownership on the server.",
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

JSON Web Tokens (JWTs) carry signed claims like \`sub\` (subject), \`exp\` (expiration), and \`iss\` (issuer) in a compact string. Because the payload is only base64-encoded, anyone can read it, and only the signature stops someone from forging it.

Most JWT compromises happen because the verifier trusts the token's own header instead of enforcing server-side rules:

| Attack | How It Works | Defense |
| :--- | :--- | :--- |
| \`alg: none\` bypass | Attacker strips signature and sets \`alg\` to \`none\` | Pin allowed algorithms |
| Key confusion | Attacker sends RS256 public key as an HS256 secret | Whitelist exact \`alg\` |
| Expired token replay | Stolen token reused forever | Require and check \`exp\` |
| Cross-service replay | Token from Service A sent to Service B | Validate \`iss\` and \`aud\` |

Under the hood, an HS256 JWT signs its header and payload with HMAC-SHA256:

\`\`\`go
mac := hmac.New(sha256.New, key)
mac.Write(msg)
sig := mac.Sum(nil)

// Always compare MACs with hmac.Equal (constant time)
valid := hmac.Equal(sig, receivedSig)
\`\`\`

## Pin the algorithm on every parse

When using a library like \`github.com/golang-jwt/jwt/v5\`, pass \`jwt.WithValidMethods([]string{"HS256"})\` (or \`RS256\` / \`EdDSA\`). Never let the incoming token's \`alg\` header decide which verification path your server runs.

> **Gotcha:** Comparing two HMAC signatures with \`bytes.Equal\` leaks timing information. Always use \`hmac.Equal\`, which compares in constant time.

## Keep lifetimes short and secrets out of claims

Because you cannot easily revoke a stateless JWT before it expires, keep access token lifetimes short (5 to 15 minutes). Never store passwords, API keys, or sensitive personal data inside JWT claims because any client or proxy can decode base64url.

Always pin allowed signing algorithms, compare signatures in constant time, and validate \`exp\`, \`iss\`, and \`aud\`.`,
    exercise: `Before wiring up a full JWT library, verify the core cryptographic primitive behind HS256 tokens: signing a payload with HMAC-SHA256 and checking it in constant time.

1. Create an HMAC-SHA256 tag for \`msg := []byte("sub=42")\` using \`key := []byte("super-secret")\`.
2. Recompute the MAC on a second \`hmac.New(sha256.New, key)\` instance.
3. Compare both signatures with \`hmac.Equal\` and print \`verified=true\`.

\`\`\`
Expected output:
verified=true
\`\`\`
`,
    hints: [
      "Use `crypto/hmac` together with `crypto/sha256` to compute the message authentication code.",
      "Call `mac := hmac.New(sha256.New, key)`, write `msg`, and call `mac.Sum(nil)` to get the signature.",
      "Compare the two byte slices with `hmac.Equal(sig, mac2.Sum(nil))` and print `verified=%v`.",
    ],
    keyTakeaway:
      "Pin allowed JWT algorithms on verification, validate `exp`/`iss`/`aud` claims, and compare signatures with `hmac.Equal`.",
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

If your database leaks, plain SHA-256 or MD5 password hashes can be cracked at billions of guesses per second on a single GPU. Fast hashes are built for speed, which is the exact opposite of what you want for passwords.

A safe password storage scheme needs two properties:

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

Without a salt, two users with the same password produce the exact same hash. An attacker can precompute hashes for millions of common passwords once and look them up instantly.

Generating a fresh 16-byte random salt from \`crypto/rand\` for every user forces attackers to crack each password one at a time. Store the salt alongside the hash in your database; salts are not secret.

> **Gotcha:** Never reuse a global "pepper" as a replacement for per-user salts, and never derive a salt from a predictable field like the user's email or ID. Always use \`crypto/rand\`.

## Never log or truncate raw passwords

Do not log request bodies on login or registration routes, and do not silently truncate long passwords before hashing. If you enforce a maximum length (such as 128 bytes to prevent denial-of-service from giant payloads), reject oversized inputs with a validation error.

Always pair a slow, memory-hard password hash with a unique 16-byte \`crypto/rand\` salt per user.`,
    exercise: `Every new user account needs a cryptographically random 16-byte salt before its password is passed to Argon2id. Generate the salt using \`crypto/rand\` and confirm its length.

1. Allocate a 16-byte slice: \`salt := make([]byte, 16)\`.
2. Fill it with random bytes using \`rand.Read(salt)\`.
3. Print \`salt_bytes=16\` using \`fmt.Printf\`.

\`\`\`
Expected output:
salt_bytes=16
\`\`\`
`,
    hints: [
      "Use `crypto/rand` (not `math/rand`) to generate cryptographic salts.",
      "Allocate `make([]byte, 16)` and pass it to `rand.Read(salt)`.",
      "Print the length with `fmt.Printf(\"salt_bytes=%d\\n\", len(salt))`.",
    ],
    keyTakeaway:
      "Never hash passwords with fast hashes like SHA-256; always use a slow KDF with a unique `crypto/rand` salt per user.",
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

Go's extended crypto module (\`golang.org/x/crypto\`) gives you the two industry-standard password hashing algorithms: **Argon2id** and **bcrypt**. Choosing the right one and tuning its parameters decides how well your hashes resist modern cracking hardware.

| Algorithm | Package | Key Strength | Watch Out For |
| :--- | :--- | :--- | :--- |
| Argon2id | \`golang.org/x/crypto/argon2\` | Memory-hard against GPUs and ASICs | Needs explicit salt and encoding |
| bcrypt | \`golang.org/x/crypto/bcrypt\` | Generates and embeds salt automatically | Silently truncates passwords at 72 bytes |

\`\`\`go
// Argon2id recommended baseline (time=1, memory=64 MiB, threads=4, keyLen=32)
hash := argon2.IDKey([]byte(password), salt, 1, 64*1024, 4, 32)
\`\`\`

## Why Argon2id is the first choice for new apps

GPUs have thousands of cores that can run arithmetic in parallel, which makes CPU-only hashes cheaper to crack. Argon2id requires a large block of RAM (such as 64 MiB) per hash attempt. That memory requirement bottlenecks GPU and ASIC attacks.

When you store an Argon2id hash, encode the algorithm, parameters, salt, and digest together (the standard PHC string format) so you can upgrade parameters later without breaking existing logins.

> **Gotcha:** \`bcrypt.GenerateFromPassword\` silently ignores any bytes past byte 72. If you use bcrypt, reject passwords over 72 bytes during validation so users are not surprised that two different long passwords match.

## Benchmark on your real hardware

Password hashing should take roughly 100 to 300 milliseconds on your production server: slow enough to punish attackers, fast enough that users do not notice during login. For bcrypt, start at cost \`12\` and measure. For Argon2id, start at \`time=1, memory=64MiB, threads=4\`.

Use Argon2id for new systems (or bcrypt with cost >= 12 for legacy compatibility), and store the parameters with each hash.`,
    exercise: `Your team is standardizing on Argon2id for a new authentication service and needs a quick startup check documenting the baseline parameters.

1. Print the baseline Argon2id parameter string: \`argon2id: time=1 memory=64MiB threads=4\`.

\`\`\`
Expected output:
argon2id: time=1 memory=64MiB threads=4
\`\`\`
`,
    hints: [
      "This exercise records the standard OWASP baseline parameters for Argon2id.",
      "Use `fmt.Println` to output the parameter line.",
      "Print `\"argon2id: time=1 memory=64MiB threads=4\"`.",
    ],
    keyTakeaway:
      "Prefer Argon2id (`time=1, memory=64MiB, threads=4`) for new systems, or bcrypt with cost >= 12 while guarding the 72-byte limit.",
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

TLS encrypts traffic in transit, but encryption without certificate verification is wide open to man-in-the-middle attacks. If your client does not verify who signed the certificate and which hostname it belongs to, an attacker on the network can present their own certificate and read everything.

Go's \`crypto/tls\` and \`crypto/x509\` packages enforce strong defaults out of the box:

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

When your Go client connects to \`https://api.example.com\`, \`crypto/x509\` verifies three things: the certificate chain traces back to a trusted root CA, the current time falls within the certificate's validity window, and \`api.example.com\` matches a Subject Alternative Name (SAN) on the certificate.

> **Gotcha:** Never set \`InsecureSkipVerify: true\` in production code to work around a self-signed certificate. Instead, load the internal CA certificate into an \`x509.CertPool\` and assign it to \`RootCAs\`.

## TLS 1.3 cipher suites in Go

In TLS 1.3, Go automatically negotiates modern authenticated encryption suites like \`TLS_AES_128_GCM_SHA256\` and \`TLS_CHACHA20_POLY1305_SHA256\`. You do not even need to configure \`CipherSuites\` for TLS 1.3; Go ignores that field for 1.3 connections so you cannot accidentally pick a weak cipher.

Leave \`InsecureSkipVerify\` false, set \`MinVersion\` to at least TLS 1.2, and use \`RootCAs\` for private CAs.`,
    exercise: `You are writing a diagnostics command that prints the human-readable name of a TLS 1.3 cipher suite supported by Go's \`crypto/tls\` package.

1. Import \`crypto/tls\` and \`fmt\`.
2. Call \`tls.CipherSuiteName(tls.TLS_AES_128_GCM_SHA256)\`.
3. Print the returned string.

\`\`\`
Expected output:
TLS_AES_128_GCM_SHA256
\`\`\`
`,
    hints: [
      "Look up cipher suite helpers in the `crypto/tls` package.",
      "Pass the constant `tls.TLS_AES_128_GCM_SHA256` to `tls.CipherSuiteName(...)`.",
      "Call `fmt.Println(tls.CipherSuiteName(tls.TLS_AES_128_GCM_SHA256))`.",
    ],
    keyTakeaway:
      "Never set `InsecureSkipVerify: true` in production; load private CAs into `x509.CertPool` and enforce `MinVersion: tls.VersionTLS12` or higher.",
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

Hardcoding an API key in Go source code or committing a \`.env\` file means anyone with repository access has your production credentials. Even after you delete the key in a later commit, it stays in Git history forever.

Even when you load secrets safely from environment variables or a secret manager, they often leak in another place: debug logs and panic stack traces.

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

## Wrapping secrets in a dedicated type

If your API key is a plain \`string\`, one accidental \`fmt.Printf("config: %+v", cfg)\` writes the raw secret to stdout and ships it to your log aggregator.

When you wrap the key in a custom \`Secret\` type that implements \`fmt.Stringer\` and \`slog.LogValuer\`, Go prints \`[REDACTED]\` automatically whenever the struct is formatted or logged. Your code still reads the underlying value when needed with \`string(cfg.APIKey)\`.

> **Gotcha:** \`fmt.Printf("%#v", s)\` (Go-syntax representation) bypasses \`String()\` and prints the raw underlying value. Implement \`GoString() string\` returning \`"[REDACTED]"\` too if your codebase uses \`%#v\`.

## Fail fast when a required secret is missing

Load secrets once at startup, verify they are non-empty, and exit with a clear error if one is missing. Never fall back to a hardcoded default secret in production code.

Keep secrets out of source control, load them at startup, and wrap them in a \`Secret\` type that redacts itself in logs.`,
    exercise: `Your service logs configuration values at startup, and you want to guarantee an API key can never appear in stdout or log files even if someone prints it directly.

1. Define \`type Secret string\`.
2. Implement \`func (Secret) String() string\` returning \`"[REDACTED]"\`.
3. Create \`apiKey := Secret("sk_live_12345")\` and print \`"key:"\` followed by \`apiKey\`.

\`\`\`
Expected output:
key: [REDACTED]
\`\`\`
`,
    hints: [
      "Go's `fmt` package calls the `String() string` method (`fmt.Stringer`) whenever it formats a value.",
      "Define `type Secret string` and attach `func (Secret) String() string { return \"[REDACTED]\" }`.",
      "Call `fmt.Println(\"key:\", apiKey)` with `apiKey := Secret(\"sk_live_12345\")`.",
    ],
    keyTakeaway:
      "Never hardcode secrets; inject them at runtime and wrap them in a custom type implementing `fmt.Stringer` and `slog.LogValuer` to redact logs.",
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

Every byte arriving over the network is controlled by someone else. If you decode an unbounded JSON body, \`json.NewDecoder\` will happily read gigabytes until your process runs out of memory and crashes. If you accept arbitrary filenames, \`../../etc/passwd\` escapes your upload folder.

Good input validation checks size, shape, and allowed values at the boundary before your business logic ever runs:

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

## Prefer allowlists over blocklists

A blocklist tries to guess every bad input (for example, stripping \`"../"\` from a path). Attackers bypass blocklists with encodings or nested sequences like \`"....//"\`.

An allowlist defines the exact set of valid characters, lengths, or enum values and rejects everything else. It is shorter to write and much harder to bypass.

> **Gotcha:** \`len(s)\` in Go counts **bytes**, not Unicode characters (runes). For ASCII-only identifiers like usernames, \`len(s)\` is exact. For international display names, use \`utf8.RuneCountInString(s)\`.

## Reject early with 400 Bad Request

Validate inputs as soon as you parse them and return \`400 Bad Request\` with a clear field error. Do not silently trim or coerce invalid data into something else, because callers need to know their request was malformed.

Cap body sizes with \`http.MaxBytesReader\` and enforce strict allowlist and length rules at every entry point.`,
    exercise: `You are building a signup handler that must reject usernames that are too short or too long before touching the database.

1. Write \`validUsername(u string) bool\` returning \`true\` only when \`len(u)\` is between \`3\` and \`20\` inclusive.
2. Test it with \`"gopher"\` and print \`valid=true\`.

\`\`\`
Expected output:
valid=true
\`\`\`
`,
    hints: [
      "Check both the lower bound (`>= 3`) and upper bound (`<= 20`) in one boolean expression.",
      "Use `len(u) >= 3 && len(u) <= 20` inside `validUsername`.",
      "Print the result with `fmt.Printf(\"valid=%v\\n\", validUsername(\"gopher\"))`.",
    ],
    keyTakeaway:
      "Cap request sizes with `http.MaxBytesReader` and validate inputs against strict allowlists and bounds at every boundary.",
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

Even when your Go API only returns JSON, browsers and proxies still make guesses about how to handle your responses. Without defensive HTTP headers, a browser might sniff a JSON or text payload as HTML, or embed your app inside a hidden iframe for clickjacking.

Adding a small security headers middleware protects every route in one place:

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

## Keep internal errors out of API responses

Never return \`err.Error()\` from a database driver or internal library directly to an HTTP client. Those messages can expose SQL table names, internal IP addresses, or file paths. Log the full error on the server with a request ID, and return a generic JSON error like \`{"error":"internal error"}\` to the caller.

> **Gotcha:** Set headers before calling \`w.WriteHeader(...)\` or \`w.Write(...)\`. Once the response status and body start streaming, Go ignores any header changes you make afterward.

## Configure CORS explicitly

If browsers call your API from another origin, list allowed origins explicitly instead of setting \`Access-Control-Allow-Origin: *\` on authenticated routes. Never combine a wildcard origin with \`Access-Control-Allow-Credentials: true\`.

Set defensive headers in middleware, keep internal error details in server logs, and restrict CORS to known origins.`,
    exercise: `You are unit-testing a security middleware header using \`net/http/httptest\` to confirm \`X-Content-Type-Options\` is set to \`nosniff\`.

1. Create a recorder with \`rec := httptest.NewRecorder()\`.
2. Set the header \`X-Content-Type-Options\` to \`"nosniff"\` on \`rec.Header()\`.
3. Read the header back with \`rec.Header().Get("X-Content-Type-Options")\` and print it.

\`\`\`
Expected output:
nosniff
\`\`\`
`,
    hints: [
      "`httptest.NewRecorder()` gives you a `ResponseRecorder` whose `Header()` works just like `http.ResponseWriter`.",
      "Call `rec.Header().Set(\"X-Content-Type-Options\", \"nosniff\")`.",
      "Print `rec.Header().Get(\"X-Content-Type-Options\")` with `fmt.Println`.",
    ],
    keyTakeaway:
      "Set defensive headers like `X-Content-Type-Options: nosniff` in middleware and never leak internal errors to API callers.",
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

Without rate limits, an attacker can fire thousands of password guesses per second at \`/login\`, flood \`/forgot-password\` with emails, or exhaust your database pool with expensive queries.

Not every endpoint needs the same limit. Authentication routes need much tighter controls than public read endpoints:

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

## Return 429 Too Many Requests

When a client crosses the limit, reject the request immediately before running expensive work like Argon2id password verification. Return \`429 Too Many Requests\` and include a \`Retry-After\` header telling well-behaved clients when to try again.

> **Gotcha:** A plain Go \`map[string]int\` is not safe for concurrent access across HTTP handler goroutines. In a real server, guard your counter map with a \`sync.Mutex\`, use \`golang.org/x/time/rate\`, or store counters in Redis when running multiple instances.

## Trust X-Forwarded-For carefully

If your Go server sits behind a load balancer, \`r.RemoteAddr\` is the proxy's IP, not the user's. Only read \`X-Forwarded-For\` if your server is strictly behind a trusted proxy that overwrites or appends to that header; otherwise any client can spoof it to bypass your rate limit.

Protect login and OTP routes with strict per-IP and per-account limits, and return \`429\` before doing heavy work.`,
    exercise: `You are prototyping a brute-force guard for a login endpoint that locks out an IP address after \`3\` failed login attempts.

1. Create a map \`attempts := map[string]int{}\` and set \`ip := "1.2.3.4"\`.
2. Loop \`3\` times, incrementing \`attempts[ip]++\` on each failed attempt.
3. Print \`blocked=true\` when \`attempts[ip] >= 3\`.

\`\`\`
Expected output:
blocked=true
\`\`\`
`,
    hints: [
      "Use a `map[string]int` to count failed attempts keyed by the client IP string.",
      "Run a `for i := 0; i < 3; i++` loop that executes `attempts[ip]++`.",
      "Print `fmt.Printf(\"blocked=%v\\n\", attempts[ip] >= 3)`.",
    ],
    keyTakeaway:
      "Apply strict rate limits to login and OTP endpoints, return `429 Too Many Requests`, and guard concurrent counters with a mutex or Redis.",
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

Modern Go services pull in dozens of transitive packages through \`go.mod\`. When a vulnerability is published in one of those packages, you need to know two things fast: is it in my build, and does my code actually call the vulnerable function?

Most generic scanners only check \`go.mod\` version numbers and flood you with false alarms. Go's official \`govulncheck\` tool goes further by analyzing your program's call graph:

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

Suppose a third-party library has a security flaw in its XML parser, but your service only calls its JSON helper. A manifest scanner tells you to drop everything and upgrade. \`govulncheck\` traces your compiled packages, sees that your code never reaches the vulnerable XML symbol, and separates informational findings from real, reachable risks.

> **Why it matters:** \`govulncheck\` also checks vulnerabilities in the Go standard library itself, reminding you when it is time to bump your Go toolchain patch version.

## Put it in CI and keep go.sum intact

Run \`govulncheck ./...\` on every pull request and on a nightly schedule, because new vulnerabilities are disclosed even when your code does not change. Always commit \`go.sum\` so Go verifies cryptographic checksums for every downloaded module.

Make \`govulncheck ./...\` a standard CI check so you catch reachable CVEs in both dependencies and the Go toolchain.`,
    exercise: `Your CI pipeline script needs to print and run the official Go vulnerability scanning command across all packages in the module.

1. Print the exact command \`"govulncheck ./..."\` using \`fmt.Println\`.

\`\`\`
Expected output:
govulncheck ./...
\`\`\`
`,
    hints: [
      "Go's official vulnerability scanner is `govulncheck`, and `./...` targets all packages in the current module.",
      "Use `fmt.Println` to print the command string.",
      "Write `fmt.Println(\"govulncheck ./...\")`.",
    ],
    keyTakeaway:
      "Run `govulncheck ./...` in CI to find reachable vulnerabilities in your dependencies and Go standard library without noise.",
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

The OWASP Top 10 lists the most common web security failures across the industry. Most of them map directly to concrete Go standard library tools you have seen in this module.

| OWASP Category | Common Mistake | Go Defense |
| :--- | :--- | :--- |
| Broken Access Control | Missing ownership checks (IDOR) | Check \`record.OwnerID == userID\` |
| Cryptographic Failures | Plain SHA-256 passwords, weak TLS | Argon2id, \`crypto/tls\` defaults |
| Injection | Formatting user input into SQL or HTML | Bind parameters, \`html/template\` |
| SSRF | Fetching arbitrary user-supplied URLs | Block private IPs with \`net/netip\` |

## Stopping Server-Side Request Forgery (SSRF)

If your service lets users submit a webhook URL or image URL that your server fetches with \`http.Get\`, an attacker can pass \`http://169.254.169.254/latest/meta-data/\` or \`http://10.0.0.1/admin\`. Your server then reaches inside your private cloud network and hands back internal secrets.

Use Go's \`net/netip\` package inside a custom \`net.Dialer.Control\` function to inspect the resolved IP address right before connecting, and reject private, loopback, and link-local ranges:

\`\`\`go
addr := netip.MustParseAddr("10.0.0.1")
if addr.IsPrivate() || addr.IsLoopback() || addr.IsLinkLocalUnicast() {
	return errors.New("blocked internal address")
}
\`\`\`

> **Gotcha:** Checking the hostname string before calling \`http.Get\` is not enough. An attacker can register a public domain that resolves to \`10.0.0.1\` or use HTTP redirects. Validate the resolved IP at dial time and disable or re-check redirects.

Security in Go is not a single package you turn on at the end. It is choosing the safe primitive at every boundary: SQL bind parameters, \`html/template\`, constant-time compares, Argon2id, and \`netip\` checks for outbound requests.`,
    exercise: `Your webhook delivery service must block outbound requests to internal network addresses to prevent SSRF attacks. Use \`net/netip\` to check whether \`10.0.0.1\` is a private IP address.

1. Import \`fmt\` and \`net/netip\`.
2. Parse \`"10.0.0.1"\` with \`netip.MustParseAddr\`.
3. Print \`blocked_private=true\` using \`addr.IsPrivate()\`.

\`\`\`
Expected output:
blocked_private=true
\`\`\`
`,
    hints: [
      "The `net/netip` package provides allocation-free IP address types and range checks.",
      "Parse the IP string with `addr := netip.MustParseAddr(\"10.0.0.1\")`.",
      "Print `fmt.Printf(\"blocked_private=%v\\n\", addr.IsPrivate())`.",
    ],
    keyTakeaway:
      "Map OWASP defenses directly to Go primitives, and use `netip.Addr.IsPrivate()` and `IsLoopback()` at dial time to block SSRF.",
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
