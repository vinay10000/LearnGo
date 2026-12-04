import type { Lesson } from "@/types/curriculum";

export const MODULE_15_LESSONS: Lesson[] = [
  {
    id: "15-01",
    moduleId: "15-file-handling",
    title: "Creating Files",
    slug: "creating-files",
    explanationMarkdown: `# Creating Files

Saving a report, writing a lock file, or staging an upload all start the same way: you need a new file on disk. In Go, creating a file gives you an open \`*os.File\` handle that you are responsible for closing and, for temporary work, cleaning up.

| Function | Purpose | If file exists |
| :--- | :--- | :--- |
| \`os.Create(path)\` | Create a named file | Truncates it to zero bytes |
| \`os.CreateTemp(dir, pattern)\` | Create a unique temp file | Never collides |
| \`os.OpenFile(path, flag, perm)\` | Create with custom flags | Controlled by \`os.O_EXCL\` |

\`\`\`go
f, err := os.Create("report.txt")
if err != nil {
	return err
}
defer f.Close()

_, err = f.WriteString("status=ok\\n")
\`\`\`

## os.Create wipes existing files without warning

Calling \`os.Create("report.txt")\` does not fail if \`report.txt\` is already there. It opens the file with \`O_RDWR|O_CREATE|O_TRUNC\`, which erases any previous contents immediately. If you want creation to fail when a file already exists, use \`os.OpenFile\` with \`os.O_CREATE|os.O_EXCL|os.O_WRONLY\`.

> **Gotcha:** \`os.Create\` uses permission mode \`0666\` before the process umask is applied. Never use it for secrets or API keys; use \`os.OpenFile\` with \`0600\` instead.

## Use os.CreateTemp for scratch files

Hardcoding \`/tmp/output.txt\` breaks as soon as two requests or two tests run at the same time. \`os.CreateTemp("", "demo-*.txt")\` picks the system temp directory, replaces the \`*\` with a random string, and opens the file with \`0600\` permissions so only your user can read it.

\`\`\`go
f, err := os.CreateTemp("", "demo-*.txt")
if err != nil {
	panic(err)
}
defer os.Remove(f.Name())
defer f.Close()
\`\`\`

Notice the order of the two \`defer\` statements. Defers run last-in, first-out, so \`f.Close()\` runs before \`os.Remove(f.Name())\`. On Windows, an open file cannot be removed, so closing before removing keeps your cleanup portable.

> **Rule of thumb:** use \`os.Create\` when you own the exact output path and intend to overwrite it, and \`os.CreateTemp\` for any scratch or intermediate file.`,
    exercise: `You are writing a quick smoke test that stages a temporary file on disk and confirms it can be written to.

1. Create a temporary file with \`os.CreateTemp("", "demo-*.txt")\`.
2. Schedule cleanup with \`defer os.Remove(f.Name())\` and \`defer f.Close()\`.
3. Write \`"hello"\` to the file with \`f.WriteString\`.
4. Print \`created: true\` to standard output.

\`\`\`
Expected output:
created: true
\`\`\``,
    hints: [
      "Temporary files need a unique name and cleanup so repeated runs do not leave junk behind.",
      "Call `os.CreateTemp(\"\", \"demo-*.txt\")`, then `defer os.Remove(f.Name())` and `defer f.Close()`.",
      "Write with `_, _ = f.WriteString(\"hello\")` and finish with `fmt.Println(\"created: true\")`.",
    ],
    keyTakeaway:
      "Use `os.Create` when overwriting a known path and `os.CreateTemp` when you need a collision-free temporary file.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, err := os.CreateTemp("", "demo-*.txt")
	if err != nil {
		panic(err)
	}
	defer os.Remove(f.Name())
	defer f.Close()
	_, _ = f.WriteString("hello")
	fmt.Println("created: true")
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, err := os.CreateTemp("", "demo-*.txt")
	if err != nil {
		panic(err)
	}
	defer os.Remove(f.Name())
	defer f.Close()
	_, _ = f.WriteString("hello")
	fmt.Println("created: true")
}
`,
    tests: [{ id: "t1", description: "Prints created: true", type: "stdout_exact", expected: "created: true" }],
  },
  {
    id: "15-02",
    moduleId: "15-file-handling",
    title: "Opening Files",
    slug: "opening-files",
    explanationMarkdown: `# Opening Files

Before your program can read a config file or stream a log, it has to ask the operating system for a handle. Files might be missing, locked, or unreadable, so opening a file in Go always returns an error you must inspect.

| Function | Mode | Creates if missing |
| :--- | :--- | :--- |
| \`os.Open(path)\` | Read-only (\`O_RDONLY\`) | No |
| \`os.OpenFile(path, flags, perm)\` | Any combination of flags | Only with \`os.O_CREATE\` |

\`\`\`go
f, err := os.Open("config.yaml")
if err != nil {
	if errors.Is(err, os.ErrNotExist) {
		fmt.Println("no config found, using defaults")
		return
	}
	return
}
defer f.Close()
\`\`\`

## os.Open is read-only on purpose

\`os.Open\` is a convenience wrapper around \`os.OpenFile(name, os.O_RDONLY, 0)\`. Trying to call \`f.Write\` on a file opened with \`os.Open\` fails with an error at runtime. When you need write access, append mode, or create-if-missing behavior, step up to \`os.OpenFile\` and combine flags with bitwise OR (\`\\|\`).

## Check missing files with errors.Is

When \`os.Open\` fails, it wraps the underlying OS error inside an \`*os.PathError\`. Checking \`err == os.ErrNotExist\` directly will fail because the error is wrapped. Always use \`errors.Is(err, os.ErrNotExist)\` instead, which unwraps the error chain and works identically on Linux, macOS, and Windows.

> **Gotcha:** never check for missing files by calling \`strings.Contains(err.Error(), "no such file")\`. The error text varies across operating systems and locales, while \`os.ErrNotExist\` is portable.

> **Rule of thumb:** use \`os.Open\` for reading existing files and check \`errors.Is(err, os.ErrNotExist)\` when a missing file is an expected case.`,
    exercise: `Your service looks for an optional override file at startup and should detect cleanly when it does not exist.

1. Attempt to open \`"nonexistent.txt"\` with \`os.Open\`.
2. Check whether the returned error matches \`os.ErrNotExist\` using \`errors.Is\`.
3. Print \`not_exist=true\` using \`fmt.Printf\`.

\`\`\`
Expected output:
not_exist=true
\`\`\``,
    hints: [
      "Opening a missing file returns a wrapped `*os.PathError` rather than a bare sentinel error.",
      "Use `errors.Is(err, os.ErrNotExist)` to unwrap and test the error portably.",
      "Print the result with `fmt.Printf(\"not_exist=%v\\n\", errors.Is(err, os.ErrNotExist))`.",
    ],
    keyTakeaway:
      "Use `os.Open` for read-only access and `errors.Is(err, os.ErrNotExist)` to detect missing files portably.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"os"
)

func main() {
	_, err := os.Open("nonexistent.txt")
	fmt.Printf("not_exist=%v\\n", errors.Is(err, os.ErrNotExist))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"os"
)

func main() {
	_, err := os.Open("nonexistent.txt")
	fmt.Printf("not_exist=%v\\n", errors.Is(err, os.ErrNotExist))
}
`,
    tests: [{ id: "t1", description: "Prints not_exist=true", type: "stdout_exact", expected: "not_exist=true" }],
  },
  {
    id: "15-03",
    moduleId: "15-file-handling",
    title: "Reading Files",
    slug: "reading-files",
    explanationMarkdown: `# Reading Files

Most files a backend service reads are small: JSON configs, TLS certificates, SQL migrations, or templates. You do not need to open a handle, allocate a loop buffer, and close it manually just to read a 4 KB config file.

| Approach | Best for | Memory usage |
| :--- | :--- | :--- |
| \`os.ReadFile(path)\` | Small to medium files | Loads entire file into \`[]byte\` |
| \`os.Open\` + \`bufio.Scanner\` | Large logs or line streams | One line at a time |
| \`os.Open\` + \`io.Copy\` | Streaming to network or disk | Fixed 32 KB buffer |

\`\`\`go
data, err := os.ReadFile("config.json")
if err != nil {
	return err
}
fmt.Println(string(data))
\`\`\`

## One call handles open, read, and close

\`os.ReadFile\` opens the file, reads all bytes until EOF, and closes the file descriptor before returning. Since Go 1.16, \`os.ReadFile\` replaced the older \`ioutil.ReadFile\` function. It returns \`([]byte, error)\`, so convert \`data\` with \`string(data)\` when you want text.

> **Why it matters:** forgetting \`defer f.Close()\` leaks file descriptors under load. \`os.ReadFile\` closes the file internally even if reading fails halfway through.

## Know when to stop using os.ReadFile

Because \`os.ReadFile\` allocates a slice large enough to hold the whole file, calling it on a 2 GB log file will spike your memory or crash the process with an out-of-memory error. Whenever file size is unbounded or user-supplied, open the file with \`os.Open\` and stream it with \`bufio.Scanner\` or \`io.Copy\`.

> **Rule of thumb:** reach for \`os.ReadFile\` when the file comfortably fits in memory, and switch to streaming when file size can grow without limit.`,
    exercise: `A deployment helper writes a marker string to a temporary file and reads it back to verify disk state.

1. Create a temporary file, record its \`name\`, close it, and \`defer os.Remove(name)\`.
2. Write \`"levelupgo"\` to \`name\` with \`os.WriteFile\`.
3. Read the bytes back with \`os.ReadFile(name)\`.
4. Print \`string(data)\`.

\`\`\`
Expected output:
levelupgo
\`\`\``,
    hints: [
      "`os.ReadFile` reads the entire file into a `[]byte` and closes it automatically.",
      "Write the test payload with `os.WriteFile(name, []byte(\"levelupgo\"), 0644)` and read with `data, _ := os.ReadFile(name)`.",
      "Print the text with `fmt.Println(string(data))`.",
    ],
    keyTakeaway:
      "Use `os.ReadFile` for small files that fit in memory, and stream with `os.Open` when file size is unbounded.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "read-*.txt")
	name := f.Name()
	f.Close()
	defer os.Remove(name)

	_ = os.WriteFile(name, []byte("levelupgo"), 0644)
	data, _ := os.ReadFile(name)
	fmt.Println(string(data))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "read-*.txt")
	name := f.Name()
	f.Close()
	defer os.Remove(name)

	_ = os.WriteFile(name, []byte("levelupgo"), 0644)
	data, _ := os.ReadFile(name)
	fmt.Println(string(data))
}
`,
    tests: [{ id: "t1", description: "Prints levelupgo", type: "stdout_exact", expected: "levelupgo" }],
  },
  {
    id: "15-04",
    moduleId: "15-file-handling",
    title: "Writing Files",
    slug: "writing-files",
    explanationMarkdown: `# Writing Files

When your program generates a config file, exports a snapshot, or saves a PID file, you already have the full payload in memory. Opening a file, writing a slice, and checking \`Close()\` by hand takes ten lines of boilerplate for something Go does in one.

| Method | Behavior | Best for |
| :--- | :--- | :--- |
| \`os.WriteFile(path, data, perm)\` | Opens, truncates, writes, closes | Complete payloads in memory |
| \`f.Write(b)\` / \`f.WriteString(s)\` | Writes to an open \`*os.File\` | Incremental or multi-part writes |

\`\`\`go
err := os.WriteFile("env.txt", []byte("config=prod"), 0644)
if err != nil {
	return err
}
\`\`\`

## os.WriteFile replaces the entire file

If the target file does not exist, \`os.WriteFile\` creates it with the permission bits you pass (such as \`0644\`). If the file already exists, \`os.WriteFile\` truncates it to zero bytes and replaces the contents with \`data\`. Notice the permissions argument is only used when creating a new file; existing file permissions stay unchanged.

> **Gotcha:** \`os.WriteFile\` writes directly to the target path. If your process crashes halfway through a large write, the file is left half-written. For critical state files, write to a temp file in the same directory and call \`os.Rename\`.

## Check the error on every write

Disks fill up and permissions change. Always inspect the \`error\` returned by \`os.WriteFile\`, because it reports both write failures and any error from closing the underlying file descriptor.

> **Rule of thumb:** use \`os.WriteFile\` for whole-file writes from memory, and write to a temp file plus \`os.Rename\` when partial writes must never be visible.`,
    exercise: `A build script writes an environment setting to a temporary file and verifies the exact byte count written.

1. Create a temporary file, capture \`name\`, close it, and \`defer os.Remove(name)\`.
2. Write \`[]byte("config=prod")\` using \`os.WriteFile(name, ..., 0644)\`.
3. Read the file back with \`os.ReadFile(name)\` and print \`bytes: 11\`.

\`\`\`
Expected output:
bytes: 11
\`\`\``,
    hints: [
      "`os.WriteFile` takes a path, a `[]byte`, and a file mode such as `0644`.",
      "Call `os.WriteFile(name, []byte(\"config=prod\"), 0644)` and read it back with `b, _ := os.ReadFile(name)`.",
      "Print the length using `fmt.Println(\"bytes:\", len(b))`.",
    ],
    keyTakeaway:
      "`os.WriteFile` opens, truncates, writes, and closes in one call, making it the standard choice for complete in-memory payloads.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "write-*.txt")
	name := f.Name()
	f.Close()
	defer os.Remove(name)

	_ = os.WriteFile(name, []byte("config=prod"), 0644)
	b, _ := os.ReadFile(name)
	fmt.Println("bytes:", len(b))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "write-*.txt")
	name := f.Name()
	f.Close()
	defer os.Remove(name)

	_ = os.WriteFile(name, []byte("config=prod"), 0644)
	b, _ := os.ReadFile(name)
	fmt.Println("bytes:", len(b))
}
`,
    tests: [{ id: "t1", description: "Prints bytes: 11", type: "stdout_exact", expected: "bytes: 11" }],
  },
  {
    id: "15-05",
    moduleId: "15-file-handling",
    title: "Appending Files",
    slug: "appending-files",
    explanationMarkdown: `# Appending Files

Audit logs, event streams, and metric dumps all add new lines to the end of an existing file. Calling \`os.WriteFile\` or \`os.Create\` on them would wipe out everything written before. You need to open the file in append mode so every write lands at the end.

| Flag | Meaning |
| :--- | :--- |
| \`os.O_APPEND\` | Seek to end before every write |
| \`os.O_CREATE\` | Create the file if it does not exist |
| \`os.O_WRONLY\` | Open for writing only |

\`\`\`go
f, err := os.OpenFile("events.log", os.O_APPEND\\|os.O_CREATE\\|os.O_WRONLY, 0644)
if err != nil {
	return err
}
defer f.Close()

_, err = f.WriteString("user logged in\\n")
\`\`\`

## Combine flags with bitwise OR

\`os.OpenFile\` takes a bitmask of flags joined by \`\\|\`. Without \`os.O_WRONLY\` (or \`os.O_RDWR\`), the file is opened read-only and writes fail. Without \`os.O_CREATE\`, opening a file that does not exist yet returns \`os.ErrNotExist\`. Together, \`os.O_APPEND\\|os.O_CREATE\\|os.O_WRONLY\` gives you safe log-style appending.

> **Why it matters:** \`os.O_APPEND\` is handled atomically by the operating system kernel on each write. Even if two goroutines or processes append short lines to the same file, the kernel moves the write offset to the current end of file before writing.

## Do not confuse O_APPEND with O_TRUNC

If you accidentally pass \`os.O_TRUNC\` instead of \`os.O_APPEND\`, every open erases the file. Double-check your flags whenever you touch \`os.OpenFile\`, because the compiler accepts any integer bitmask without complaint.

> **Rule of thumb:** always pair \`os.O_APPEND\` with \`os.O_WRONLY\` (and \`os.O_CREATE\` when the file might not exist yet) when adding records to an existing file.`,
    exercise: `A job runner records each completed step to a temporary log file without erasing earlier entries.

1. Create a temporary file, capture \`name\`, close it, and \`defer os.Remove(name)\`.
2. Write \`"a\\n"\` to \`name\` with \`os.WriteFile\`.
3. Reopen \`name\` with \`os.OpenFile(name, os.O_APPEND|os.O_WRONLY, 0644)\`, write \`"b\\n"\`, and close it.
4. Read the file back and print the lines joined by a comma.

\`\`\`
Expected output:
a,b
\`\`\``,
    hints: [
      "Reopening a file with `os.WriteFile` overwrites it; use `os.OpenFile` with append flags instead.",
      "Open with `af, _ := os.OpenFile(name, os.O_APPEND|os.O_WRONLY, 0644)` and call `af.WriteString(\"b\\n\")`.",
      "Format the result with `strings.ReplaceAll(strings.TrimSpace(string(b)), \"\\n\", \",\")` to print `a,b`.",
    ],
    keyTakeaway:
      "Use `os.OpenFile` with `os.O_APPEND|os.O_CREATE|os.O_WRONLY` whenever you want writes to add to the end of a file.",
    starterCode: `package main

import (
	"fmt"
	"os"
	"strings"
)

func main() {
	f, _ := os.CreateTemp("", "append-*.txt")
	name := f.Name()
	f.Close()
	defer os.Remove(name)

	_ = os.WriteFile(name, []byte("a\n"), 0644)
	af, _ := os.OpenFile(name, os.O_APPEND|os.O_WRONLY, 0644)
	_, _ = af.WriteString("b\n")
	af.Close()

	b, _ := os.ReadFile(name)
	fmt.Println(strings.ReplaceAll(strings.TrimSpace(string(b)), "\n", ","))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
	"strings"
)

func main() {
	f, _ := os.CreateTemp("", "append-*.txt")
	name := f.Name()
	f.Close()
	defer os.Remove(name)

	_ = os.WriteFile(name, []byte("a\n"), 0644)
	af, _ := os.OpenFile(name, os.O_APPEND|os.O_WRONLY, 0644)
	_, _ = af.WriteString("b\n")
	af.Close()

	b, _ := os.ReadFile(name)
	fmt.Println(strings.ReplaceAll(strings.TrimSpace(string(b)), "\n", ","))
}
`,
    tests: [{ id: "t1", description: "Prints a,b", type: "stdout_exact", expected: "a,b" }],
  },
  {
    id: "15-06",
    moduleId: "15-file-handling",
    title: "Deleting Files",
    slug: "deleting-files",
    explanationMarkdown: `# Deleting Files

Temp files, stale caches, and failed uploads all need to be removed when you are done with them. Go gives you two deletion functions with very different blast radii, so picking the right one matters.

| Function | Removes | Fails if non-empty directory |
| :--- | :--- | :--- |
| \`os.Remove(path)\` | A single file or empty directory | Yes |
| \`os.RemoveAll(path)\` | A file or entire directory tree | No (removes everything inside) |

\`\`\`go
if err := os.Remove("stale.lock"); err != nil && !errors.Is(err, os.ErrNotExist) {
	return err
}
\`\`\`

## Close the file before you remove it

On Linux and macOS, you can delete an open file and the OS reclaims the space once the last handle closes. On Windows, \`os.Remove\` fails with an access error if any handle to that file is still open. Closing the file first makes your deletion code work on every OS.

> **Gotcha:** \`os.RemoveAll\` is the Go equivalent of \`rm -rf\`. If a bug leaves \`path\` as \`""\` or \`"/"\`, \`os.RemoveAll\` does not ask for confirmation. Validate that the path is a temp or subdirectory you created before calling it.

## Ignore ErrNotExist when cleanup is idempotent

When cleaning up a file that might already be gone, \`os.Remove\` returns \`os.ErrNotExist\`. If your goal is simply "make sure this file is not on disk", check \`errors.Is(err, os.ErrNotExist)\` and treat it as success. Note that \`os.RemoveAll\` already returns \`nil\` if the path does not exist.

> **Rule of thumb:** use \`os.Remove\` for individual files and reserve \`os.RemoveAll\` for temporary directories you created yourself.`,
    exercise: `A cleanup task removes a temporary lock file and verifies with \`os.Stat\` that it is gone.

1. Create a temporary file, capture \`name\`, and close it.
2. Delete the file with \`os.Remove(name)\`.
3. Call \`_, err := os.Stat(name)\` and verify \`errors.Is(err, os.ErrNotExist)\`.
4. Print \`deleted=true\`.

\`\`\`
Expected output:
deleted=true
\`\`\``,
    hints: [
      "`os.Stat` returns an error wrapping `os.ErrNotExist` when a file is no longer on disk.",
      "Delete the file with `_ = os.Remove(name)` after closing it, then call `_, err := os.Stat(name)`.",
      "Print `fmt.Printf(\"deleted=%v\\n\", errors.Is(err, os.ErrNotExist))`.",
    ],
    keyTakeaway:
      "Use `os.Remove` for single files after closing their handles, and guard `os.RemoveAll` so it only targets directories you own.",
    starterCode: `package main

import (
	"errors"
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "del-*.txt")
	name := f.Name()
	f.Close()
	_ = os.Remove(name)
	_, err := os.Stat(name)
	fmt.Printf("deleted=%v\\n", errors.Is(err, os.ErrNotExist))
}
`,
    solutionCode: `package main

import (
	"errors"
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "del-*.txt")
	name := f.Name()
	f.Close()
	_ = os.Remove(name)
	_, err := os.Stat(name)
	fmt.Printf("deleted=%v\\n", errors.Is(err, os.ErrNotExist))
}
`,
    tests: [{ id: "t1", description: "Prints deleted=true", type: "stdout_exact", expected: "deleted=true" }],
  },
  {
    id: "15-07",
    moduleId: "15-file-handling",
    title: "Closing Files",
    slug: "closing-files",
    explanationMarkdown: `# Closing Files

Every open file consumes an operating system file descriptor, and every process has a hard limit on how many it can hold at once. Leak enough handles in a loop and your server stops accepting new connections or opening new files.

\`\`\`go
f, err := os.Create("output.txt")
if err != nil {
	return err
}
defer f.Close()
\`\`\`

## Always defer Close right after the error check

Put \`defer f.Close()\` on the line right after \`if err != nil\`. That guarantees the file closes no matter how the function exits, even if an early \`return\` or \`panic\` happens later. Never defer \`f.Close()\` before checking \`err\`, because \`f\` may be \`nil\` and closing \`nil\` returns an error (or panics on some types).

## Why Close returns an error

On a read-only file, \`defer f.Close()\` is enough because you already read what you needed. On a writable file, the OS or filesystem can buffer writes in memory and only flush them to disk when \`Close()\` is called. If the disk runs out of space or an NFS mount drops, \`f.Close()\` is where that error surfaces.

> **Why it matters:** ignoring \`f.Close()\` on a writable file can let a failed write look like a success. For important writes, close the file explicitly and check the returned error instead of relying only on \`defer f.Close()\`.

## Calling Close twice is an error

Closing an \`*os.File\` a second time returns \`os.ErrClosed\`. That is why you should either let \`defer\` close the file once or close it explicitly without a duplicate \`defer\`.

> **Rule of thumb:** use \`defer f.Close()\` immediately after opening read-only files, and check \`if err := f.Close(); err != nil\` explicitly when writing important data.`,
    exercise: `You want to verify that an \`*os.File\` closes cleanly once and rejects a duplicate close.

1. Create a temporary file and schedule \`defer os.Remove(f.Name())\`.
2. Close the file explicitly and store the result in \`err1\`.
3. Call \`f.Close()\` a second time and store the result in \`err2\`.
4. Print \`firstNil=true secondErr=true\`.

\`\`\`
Expected output:
firstNil=true secondErr=true
\`\`\``,
    hints: [
      "Closing an already-closed `*os.File` returns `os.ErrClosed`.",
      "Capture both calls: `err1 := f.Close()` and `err2 := f.Close()`.",
      "Print `fmt.Printf(\"firstNil=%v secondErr=%v\\n\", err1 == nil, err2 != nil)`.",
    ],
    keyTakeaway:
      "Always close every opened file once, and check the error returned by `Close()` on writable files so delayed flush failures are never lost.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "close-*.txt")
	defer os.Remove(f.Name())
	err1 := f.Close()
	err2 := f.Close()
	fmt.Printf("firstNil=%v secondErr=%v\\n", err1 == nil, err2 != nil)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	f, _ := os.CreateTemp("", "close-*.txt")
	defer os.Remove(f.Name())
	err1 := f.Close()
	err2 := f.Close()
	fmt.Printf("firstNil=%v secondErr=%v\\n", err1 == nil, err2 != nil)
}
`,
    tests: [{ id: "t1", description: "Prints firstNil=true secondErr=true", type: "stdout_exact", expected: "firstNil=true secondErr=true" }],
  },
  {
    id: "15-08",
    moduleId: "15-file-handling",
    title: "File Permissions",
    slug: "file-permissions",
    explanationMarkdown: `# File Permissions

If you write a private API key with \`0644\`, every local user on that machine can read it. If you pass \`600\` without a leading zero, Go treats it as decimal 600 instead of octal \`0o600\`, producing broken permission bits.

| Octal mode | Unix string | Meaning |
| :--- | :--- | :--- |
| \`0o600\` | \`-rw-------\` | Owner read/write only (secrets, keys) |
| \`0o644\` | \`-rw-r--r--\` | Owner read/write, everyone else read |
| \`0o755\` | \`drwxr-xr-x\` | Owner all, others read/execute (dirs, binaries) |

\`\`\`go
err := os.WriteFile("token.txt", []byte("secret"), 0o600)
if err != nil {
	return err
}
\`\`\`

## Always write permissions in octal

Unix permissions pack three 3-bit groups (owner, group, others) into one number: read is 4, write is 2, execute is 1. That is why octal notation (\`0o600\` or \`0600\`) maps cleanly to each group, one digit per role. Using \`0o\` makes the octal base obvious to anyone reading your code.

> **Gotcha:** \`644\` in decimal is \`0o1204\` in octal, which sets the sticky bit and completely wrong read/write flags. Always prefix permission literals with \`0o\` (or \`0\`).

## The process umask can tighten permissions

When you create a new file, the OS subtracts the process \`umask\` from the mode you requested. That is why asking for \`0o666\` usually produces \`0o644\` on disk. If you need exact permissions on an existing file regardless of umask, call \`os.Chmod(path, 0o600)\`.

> **Rule of thumb:** use \`0o600\` for sensitive files, \`0o644\` for normal files, and \`0o755\` for directories and executables.`,
    exercise: `You are auditing permission modes in a deployment tool and want to inspect how Go formats \`os.FileMode(0o600)\`.

1. Construct \`os.FileMode(0o600)\`.
2. Print it with \`fmt.Println\` to display its Unix permission string.

\`\`\`
Expected output:
-rw-------
\`\`\``,
    hints: [
      "`os.FileMode` implements `String()`, which formats the permission bits in Unix `ls -l` style.",
      "Wrap the octal literal `0o600` in `os.FileMode(0o600)`.",
      "Call `fmt.Println(os.FileMode(0o600))`.",
    ],
    keyTakeaway:
      "Always write file modes in octal (`0o600` for secrets, `0o644` for regular files, `0o755` for directories).",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Println(os.FileMode(0o600))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Println(os.FileMode(0o600))
}
`,
    tests: [{ id: "t1", description: "Prints -rw-------", type: "stdout_exact", expected: "-rw-------" }],
  },
  {
    id: "15-09",
    moduleId: "15-file-handling",
    title: "Directory operations",
    slug: "directory-operations",
    explanationMarkdown: `# Directory operations

Use \`os.MkdirAll(path, 0o755)\` to create nested directories idempotently, and \`os.ReadDir(path)\` (lighter than \`filepath.Walk\`) to list entries.`,
    exercise: `Create a temp directory with \`os.MkdirTemp("", "dir-*")\`, write a file inside it, and list it with \`os.ReadDir\`.`,
    hints: ["Call `dir, _ := os.MkdirTemp(\"\", \"dir-*\")` and `defer os.RemoveAll(dir)`.", "Use `os.ReadDir(dir)`.", "Print `entries=1`."],
    keyTakeaway: "`os.MkdirAll` and `os.ReadDir` are fast, idiomatic primitives for directory management.",
    starterCode: `package main

import (
	"fmt"
	"os"
	"path/filepath"
)

func main() {
	dir, _ := os.MkdirTemp("", "dir-*")
	defer os.RemoveAll(dir)
	_ = os.WriteFile(filepath.Join(dir, "a.txt"), []byte("hi"), 0o644)
	entries, _ := os.ReadDir(dir)
	fmt.Printf("entries=%d\\n", len(entries))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
	"path/filepath"
)

func main() {
	dir, _ := os.MkdirTemp("", "dir-*")
	defer os.RemoveAll(dir)
	_ = os.WriteFile(filepath.Join(dir, "a.txt"), []byte("hi"), 0o644)
	entries, _ := os.ReadDir(dir)
	fmt.Printf("entries=%d\\n", len(entries))
}
`,
    tests: [{ id: "t1", description: "Prints entries=1", type: "stdout_exact", expected: "entries=1" }],
  },
  {
    id: "15-10",
    moduleId: "15-file-handling",
    title: "Buffered I/O",
    slug: "buffered-io",
    explanationMarkdown: `# Buffered I/O

Wrapping a reader or writer in \`bufio.NewReader\`, \`bufio.NewScanner\`, or \`bufio.NewWriter\` batches small syscalls into 4 KB chunks—boosting throughput dramatically.`,
    exercise: `Use \`bufio.NewScanner\` over \`strings.NewReader("line1\\nline2")\` to count and print \`lines=2\`.`,
    hints: ["Create `sc := bufio.NewScanner(strings.NewReader(\"line1\\nline2\"))`.", "Loop `for sc.Scan()`.", "Check `sc.Err()` and print `lines=2`."],
    keyTakeaway: "`bufio.Scanner` is the cleanest way to stream line-by-line without loading huge files into RAM.",
    starterCode: `package main

import (
	"bufio"
	"fmt"
	"strings"
)

func main() {
	sc := bufio.NewScanner(strings.NewReader("line1\nline2"))
	count := 0
	for sc.Scan() {
		count++
	}
	fmt.Printf("lines=%d\\n", count)
}
`,
    solutionCode: `package main

import (
	"bufio"
	"fmt"
	"strings"
)

func main() {
	sc := bufio.NewScanner(strings.NewReader("line1\nline2"))
	count := 0
	for sc.Scan() {
		count++
	}
	fmt.Printf("lines=%d\\n", count)
}
`,
    tests: [{ id: "t1", description: "Prints lines=2", type: "stdout_exact", expected: "lines=2" }],
  },
  {
    id: "15-11",
    moduleId: "15-file-handling",
    title: "File paths",
    slug: "file-paths",
    explanationMarkdown: `# File paths

Always use \`path/filepath\` (not \`path\`) for OS filesystem paths so separators (\`/\` vs \`\\\`) work cross-platform. Key functions: \`Join\`, \`Base\`, \`Dir\`, \`Ext\`, \`Clean\`.`,
    exercise: `Use \`filepath.Join\`, \`filepath.Base\`, and \`filepath.Ext\` on \`"var/log/app.log"\` and print \`base=app.log ext=.log\`.`,
    hints: ["Import `\"path/filepath\"`.", "Build `p := filepath.Join(\"var\", \"log\", \"app.log\")`.", "Print `filepath.Base(p)` and `filepath.Ext(p)`."],
    keyTakeaway: "Use `path/filepath` for OS filesystems and `path` for URLs or slash-only virtual paths.",
    starterCode: `package main

import (
	"fmt"
	"path/filepath"
)

func main() {
	p := filepath.Join("var", "log", "app.log")
	fmt.Printf("base=%s ext=%s\\n", filepath.Base(p), filepath.Ext(p))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"path/filepath"
)

func main() {
	p := filepath.Join("var", "log", "app.log")
	fmt.Printf("base=%s ext=%s\\n", filepath.Base(p), filepath.Ext(p))
}
`,
    tests: [{ id: "t1", description: "Prints base=app.log ext=.log", type: "stdout_exact", expected: "base=app.log ext=.log" }],
  },
  {
    id: "15-12",
    moduleId: "15-file-handling",
    title: "JSON file handling",
    slug: "json-file-handling",
    explanationMarkdown: `# JSON file handling

Stream JSON directly to/from any \`io.Reader\`/\`io.Writer\` (files, HTTP bodies, buffers) using \`json.NewEncoder\` and \`json.NewDecoder\`.`,
    exercise: `Encode \`Config{Env: "prod"}\` into a \`bytes.Buffer\` (simulating a file) and decode it back.`,
    hints: ["Use `json.NewEncoder(&buf).Encode(...)`.", "Use `json.NewDecoder(&buf).Decode(&out)`.", "Print `out.Env`."],
    keyTakeaway: "`json.NewEncoder` and `json.NewDecoder` stream JSON directly to files without intermediate byte slices.",
    starterCode: `package main

import (
	"bytes"
	"encoding/json"
	"fmt"
)

type Config struct{ Env string }

func main() {
	var buf bytes.Buffer
	_ = json.NewEncoder(&buf).Encode(Config{Env: "prod"})
	var out Config
	_ = json.NewDecoder(&buf).Decode(&out)
	fmt.Println("env:", out.Env)
}
`,
    solutionCode: `package main

import (
	"bytes"
	"encoding/json"
	"fmt"
)

type Config struct{ Env string }

func main() {
	var buf bytes.Buffer
	_ = json.NewEncoder(&buf).Encode(Config{Env: "prod"})
	var out Config
	_ = json.NewDecoder(&buf).Decode(&out)
	fmt.Println("env:", out.Env)
}
`,
    tests: [{ id: "t1", description: "Prints env: prod", type: "stdout_exact", expected: "env: prod" }],
  },
  {
    id: "15-13",
    moduleId: "15-file-handling",
    title: "CSV file handling",
    slug: "csv-file-handling",
    explanationMarkdown: `# CSV file handling

\`encoding/csv\` handles RFC-4180 CSV quoting, escaping, and streaming via \`csv.NewReader\` and \`csv.NewWriter\` (don't forget \`w.Flush()\`!).`,
    exercise: `Parse \`"id,name\\n1,Ada\\n"\` with \`csv.NewReader\` and print \`rows=2\`.`,
    hints: ["Import `\"encoding/csv\"`.", "Call `rows, _ := csv.NewReader(strings.NewReader(...)).ReadAll()`.", "Print `len(rows)`."],
    keyTakeaway: "Always use `encoding/csv` instead of `strings.Split(line, \",\")` so quoted commas and newlines parse properly.",
    starterCode: `package main

import (
	"encoding/csv"
	"fmt"
	"strings"
)

func main() {
	r := csv.NewReader(strings.NewReader("id,name\n1,Ada\n"))
	rows, _ := r.ReadAll()
	fmt.Printf("rows=%d\\n", len(rows))
}
`,
    solutionCode: `package main

import (
	"encoding/csv"
	"fmt"
	"strings"
)

func main() {
	r := csv.NewReader(strings.NewReader("id,name\n1,Ada\n"))
	rows, _ := r.ReadAll()
	fmt.Printf("rows=%d\\n", len(rows))
}
`,
    tests: [{ id: "t1", description: "Prints rows=2", type: "stdout_exact", expected: "rows=2" }],
  },
  {
    id: "15-14",
    moduleId: "15-file-handling",
    title: "io package",
    slug: "io-package",
    explanationMarkdown: `# io package

The \`io\` package defines Go's most composable abstractions: \`io.Reader\`, \`io.Writer\`, and helpers like \`io.Copy\`, \`io.ReadAll\`, and \`io.MultiWriter\`.`,
    exercise: `Copy from \`strings.NewReader("stream")\` into a \`bytes.Buffer\` using \`io.Copy\` and print the result.`,
    hints: ["Import `\"io\"`.", "Call `n, _ := io.Copy(&dst, src)`.", "Print `dst.String()` and `n`."],
    keyTakeaway: "`io.Copy(dst, src)` streams data between any `io.Reader` and `io.Writer` in constant 32 KB buffer memory.",
    starterCode: `package main

import (
	"bytes"
	"fmt"
	"io"
	"strings"
)

func main() {
	var dst bytes.Buffer
	n, _ := io.Copy(&dst, strings.NewReader("stream"))
	fmt.Printf("%s (%d bytes)\\n", dst.String(), n)
}
`,
    solutionCode: `package main

import (
	"bytes"
	"fmt"
	"io"
	"strings"
)

func main() {
	var dst bytes.Buffer
	n, _ := io.Copy(&dst, strings.NewReader("stream"))
	fmt.Printf("%s (%d bytes)\\n", dst.String(), n)
}
`,
    tests: [{ id: "t1", description: "Prints stream (6 bytes)", type: "stdout_exact", expected: "stream (6 bytes)" }],
  },
  {
    id: "15-15",
    moduleId: "15-file-handling",
    title: "os package",
    slug: "os-package",
    explanationMarkdown: `# os package

Beyond files, \`os\` provides platform-independent access to environment variables (\`os.Getenv\`, \`os.LookupEnv\`), command-line args (\`os.Args\`), process exit (\`os.Exit\`), and working directory (\`os.Getwd\`).`,
    exercise: `Set an env var with \`os.Setenv("APP_ENV", "staging")\` and read it back using \`os.LookupEnv\`.`,
    hints: ["Call `os.Setenv(\"APP_ENV\", \"staging\")`.", "Call `val, ok := os.LookupEnv(\"APP_ENV\")`.", "Print `staging true`."],
    keyTakeaway: "Prefer `os.LookupEnv` over `os.Getenv` when you need to distinguish an unset variable from an empty string.",
    starterCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	_ = os.Setenv("APP_ENV", "staging")
	val, ok := os.LookupEnv("APP_ENV")
	fmt.Println(val, ok)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"os"
)

func main() {
	_ = os.Setenv("APP_ENV", "staging")
	val, ok := os.LookupEnv("APP_ENV")
	fmt.Println(val, ok)
}
`,
    tests: [{ id: "t1", description: "Prints staging true", type: "stdout_exact", expected: "staging true" }],
  },
  {
    id: "15-16",
    moduleId: "15-file-handling",
    title: "bufio package",
    slug: "bufio-package",
    explanationMarkdown: `# bufio package

\`bufio.Writer\` buffers writes in memory until its buffer fills or you call \`Flush()\`. Forgetting \`w.Flush()\` leaves trailing bytes unwritten!`,
    exercise: `Write \`"buffered"\` to a \`bufio.NewWriter(&buf)\`, call \`w.Flush()\`, and print \`buf.String()\`.`,
    hints: ["Create `w := bufio.NewWriter(&buf)`.", "Call `w.WriteString(\"buffered\")` and `w.Flush()`.", "Print `buf.String()`."],
    keyTakeaway: "Always call `Flush()` (or `defer w.Flush()`) when using `bufio.Writer`.",
    starterCode: `package main

import (
	"bufio"
	"bytes"
	"fmt"
)

func main() {
	var buf bytes.Buffer
	w := bufio.NewWriter(&buf)
	_, _ = w.WriteString("buffered")
	_ = w.Flush()
	fmt.Println(buf.String())
}
`,
    solutionCode: `package main

import (
	"bufio"
	"bytes"
	"fmt"
)

func main() {
	var buf bytes.Buffer
	w := bufio.NewWriter(&buf)
	_, _ = w.WriteString("buffered")
	_ = w.Flush()
	fmt.Println(buf.String())
}
`,
    tests: [{ id: "t1", description: "Prints buffered", type: "stdout_exact", expected: "buffered" }],
  },
];
