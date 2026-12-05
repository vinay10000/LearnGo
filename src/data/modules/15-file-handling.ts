import type { Lesson } from "@/types/curriculum";

export const MODULE_15_LESSONS: Lesson[] = [
  {
    id: "15-01",
    moduleId: "15-file-handling",
    title: "Creating Files",
    slug: "creating-files",
    explanationMarkdown: `# Creating Files

Creating a file makes a new file on disk. Go returns an open \`*os.File\` value. A handle is a value your program uses to work with an open file. You must close the file. For a temporary file, you must also remove it when you are done.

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

## What os.Create does if the file exists

\`os.Create("report.txt")\` does not fail if \`report.txt\` already exists. It opens the file with \`O_RDWR|O_CREATE|O_TRUNC\`. \`O_TRUNC\` erases the old contents right away. To make creation fail if the file exists, use \`os.OpenFile\` with \`os.O_CREATE|os.O_EXCL|os.O_WRONLY\`.

> **Gotcha:** \`os.Create\` uses permission mode \`0666\` before the process umask is applied. The umask is a setting that removes permissions when a file is created. Do not use \`os.Create\` for secrets or API keys. Use \`os.OpenFile\` with \`0600\` instead.

## How to use os.CreateTemp

Do not hardcode \`/tmp/output.txt\`. Two requests or two tests can run at the same time and use the same path. \`os.CreateTemp("", "demo-*.txt")\` uses the system temp directory. It replaces \`*\` with a random string. It opens the file with \`0600\` permissions. Only your user can read a \`0600\` file.

\`\`\`go
f, err := os.CreateTemp("", "demo-*.txt")
if err != nil {
	panic(err)
}
defer os.Remove(f.Name())
defer f.Close()
\`\`\`

The two \`defer\` statements run in reverse order. \`defer\` runs code when the function ends. Code added later runs first. So \`f.Close()\` runs before \`os.Remove(f.Name())\`. On Windows, you cannot remove an open file. Close the file first. Then remove it.

> **Rule of thumb:** Use \`os.Create\` when you know the exact output path and want to overwrite it. Use \`os.CreateTemp\` for a temporary file.`,
    exercise: `Create a temporary file. Write to it. Print the result.

1. Create a temporary file with \`os.CreateTemp("", "demo-*.txt")\`.
2. Schedule cleanup with \`defer os.Remove(f.Name())\` and \`defer f.Close()\`.
3. Write \`"hello"\` to the file with \`f.WriteString\`.
4. Print \`created: true\` to standard output.

\`\`\`
Expected output:
created: true
\`\`\``,
    hints: [
      "Use `os.CreateTemp(\"\", \"demo-*.txt\")` to make a temporary file with a unique name.",
      "Call `os.CreateTemp(\"\", \"demo-*.txt\")`, then `defer os.Remove(f.Name())` and `defer f.Close()`.",
      "Write with `_, _ = f.WriteString(\"hello\")` and finish with `fmt.Println(\"created: true\")`.",
    ],
    keyTakeaway:
      "Use `os.Create` when you overwrite a known path, and use `os.CreateTemp` for a temporary file with a unique name.",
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

Opening a file gives your program a handle to work with the file. The operating system gives you the handle. A file can be missing, locked, or unreadable. Opening a file in Go always returns an error. You must check that error.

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

## What os.Open does

\`os.Open\` opens a file for reading only. It is a short form of \`os.OpenFile(name, os.O_RDONLY, 0)\`. \`O_RDONLY\` means read-only. If you call \`f.Write\` on a file that \`os.Open\` opened, it fails with an error. To write to a file, to append to a file, or to create a file if it is missing, use \`os.OpenFile\`. Join flags with bitwise OR (\`\\|\`).

## How to check for a missing file with errors.Is

When \`os.Open\` fails, it puts the operating system error inside an \`*os.PathError\`. A wrapped error is an error inside another error. \`err == os.ErrNotExist\` does not work for a wrapped error. Use \`errors.Is(err, os.ErrNotExist)\` instead. \`errors.Is\` looks inside the wrapped errors. It works the same on Linux, macOS, and Windows.

> **Gotcha:** Do not check for a missing file with \`strings.Contains(err.Error(), "no such file")\`. Error text changes across operating systems and locales. \`os.ErrNotExist\` works on all operating systems.

> **Rule of thumb:** Use \`os.Open\` to read a file that exists. Use \`errors.Is(err, os.ErrNotExist)\` when the file may not exist.`,
    exercise: `Open a file that does not exist. Check the error. Print the result.

1. Attempt to open \`"nonexistent.txt"\` with \`os.Open\`.
2. Check whether the returned error matches \`os.ErrNotExist\` using \`errors.Is\`.
3. Print \`not_exist=true\` using \`fmt.Printf\`.

\`\`\`
Expected output:
not_exist=true
\`\`\``,
    hints: [
      "Use `os.Open` on a missing file. Go returns an `*os.PathError` with `os.ErrNotExist` inside it.",
      "Use `errors.Is(err, os.ErrNotExist)` to look inside the error and test it.",
      "Print the result with `fmt.Printf(\"not_exist=%v\\n\", errors.Is(err, os.ErrNotExist))`.",
    ],
    keyTakeaway:
      "Use `os.Open` to read a file, and use `errors.Is(err, os.ErrNotExist)` to test for a missing file.",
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

Reading a file puts the file contents in your program. Many files are small. Examples are JSON config files, TLS certificates, SQL migrations, and templates. For a small file such as a 4 KB config file, you do not need to open a handle, use a loop buffer, and close the file yourself.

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

## How os.ReadFile works

\`os.ReadFile\` opens the file. It reads all bytes until EOF. EOF means end of file. It closes the file before it returns. Since Go 1.16, \`os.ReadFile\` replaces \`ioutil.ReadFile\`. It returns \`([]byte, error)\`. A \`[]byte\` is a slice of bytes. Use \`string(data)\` when you want text.

> **Why it matters:** If you forget \`defer f.Close()\`, your program uses up file descriptors. A file descriptor is a number the operating system uses for an open file. \`os.ReadFile\` closes the file itself, even if reading fails partway through.

## When not to use os.ReadFile

\`os.ReadFile\` makes a slice big enough to hold the whole file. If you call it on a 2 GB log file, memory use rises a lot. Your program may crash with an out-of-memory error. If the file size has no limit, or a user gives you the file, do not use \`os.ReadFile\`. Open the file with \`os.Open\`. Read it in parts with \`bufio.Scanner\` or \`io.Copy\`.

> **Rule of thumb:** Use \`os.ReadFile\` when the file fits in memory. Read in parts when the file size can grow without limit.`,
    exercise: `Write text to a temporary file. Read the file back. Print the text.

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
      "Use `os.ReadFile` for a small file that fits in memory, and read in parts with `os.Open` when the file size has no limit.",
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

Writing a file puts data from your program on disk. If you already have all the data in memory, such as a config file, a PID file, or an exported snapshot, Go can write it in one call. You do not need to open the file, write a slice, and check \`Close()\` by hand.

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

## What os.WriteFile does to the file

\`os.WriteFile\` writes all of \`data\` to the file. If the file does not exist, it creates the file with the permissions you pass, such as \`0644\`. If the file exists, it truncates the file to zero bytes. Truncate means set the length to zero and remove the old contents. Then it writes \`data\`. The permissions argument is used only when a new file is created. Permissions on an existing file do not change.

> **Gotcha:** \`os.WriteFile\` writes directly to the target path. If your program crashes partway through a large write, the file stays half-written. For important state files, write to a temp file in the same directory. Then call \`os.Rename\` to replace the old file.

## How to check a write error

A disk can fill up. Permissions can change. Always check the \`error\` from \`os.WriteFile\`. It reports write failures. It also reports errors from closing the file descriptor.

> **Rule of thumb:** Use \`os.WriteFile\` to write a whole file from memory. Write to a temp file and use \`os.Rename\` when a half-written file must never be seen.`,
    exercise: `Write text to a temporary file. Read the file back. Print how many bytes it has.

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
      "`os.WriteFile` opens, truncates, writes, and closes the file in one call.",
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

Appending a file adds new data to the end of an existing file. Logs, event records, and metric records use this pattern. \`os.WriteFile\` and \`os.Create\` remove the old contents. Do not use them to add lines. Open the file in append mode instead. Each write goes to the end of the file.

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

## How to combine flags with bitwise OR

\`os.OpenFile\` takes flags joined by \`\\|\`. This is bitwise OR. Without \`os.O_WRONLY\` or \`os.O_RDWR\`, the file opens for reading only and writes fail. Without \`os.O_CREATE\`, opening a missing file returns \`os.ErrNotExist\`. \`os.O_APPEND\\|os.O_CREATE\\|os.O_WRONLY\` appends to the end, creates the file if it is missing, and opens it for writing only.

> **Why it matters:** The operating system kernel handles \`os.O_APPEND\` as one complete step on each write. A goroutine is a task Go runs at the same time as other tasks. A process is a running program. If two goroutines or two processes append short lines to the same file, the kernel moves the write position to the current end of the file before each write.

## Common mistake: using O_TRUNC instead of O_APPEND

\`os.O_TRUNC\` erases the file on open. \`os.O_APPEND\` adds to the end. Check your flags each time you use \`os.OpenFile\`. The compiler accepts any integer flag value and does not warn you.

> **Rule of thumb:** Use \`os.O_APPEND\` with \`os.O_WRONLY\` to add records to a file. Add \`os.O_CREATE\` when the file may not exist yet.`,
    exercise: `Write a line to a temporary file. Append a second line. Print both lines.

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
      "Use `os.OpenFile` with `os.O_APPEND|os.O_CREATE|os.O_WRONLY` to add writes to the end of a file.",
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

Deleting a file removes it from disk. Use deletion for temp files, old cache files, and failed uploads when you are done with them. Go has two delete functions. \`os.Remove\` removes one file or one empty directory. \`os.RemoveAll\` removes a file or a whole directory tree. A directory tree is a directory and all files and directories inside it.

| Function | Removes | Fails if non-empty directory |
| :--- | :--- | :--- |
| \`os.Remove(path)\` | A single file or empty directory | Yes |
| \`os.RemoveAll(path)\` | A file or entire directory tree | No (removes everything inside) |

\`\`\`go
if err := os.Remove("stale.lock"); err != nil && !errors.Is(err, os.ErrNotExist) {
	return err
}
\`\`\`

## How to remove a file safely

Close the file before you remove it. On Linux and macOS, you can delete an open file. The operating system frees the space after the last handle closes. On Windows, \`os.Remove\` fails with an access error if a handle to the file is still open. Close the file first so your code works on every operating system.

> **Gotcha:** \`os.RemoveAll\` is like \`rm -rf\` in Go. It does not ask for confirmation. If a bug sets \`path\` to \`""\` or \`"/"\`, \`os.RemoveAll\` removes inside that path. Check that the path is a temp directory or a subdirectory you created before you call it.

## How to handle ErrNotExist during cleanup

\`os.Remove\` returns \`os.ErrNotExist\` if the file is already gone. If your goal is only to make sure the file is not on disk, treat that error as success. Check \`errors.Is(err, os.ErrNotExist)\`. \`os.RemoveAll\` returns \`nil\` if the path does not exist.

> **Rule of thumb:** Use \`os.Remove\` for one file. Use \`os.RemoveAll\` only for a temp directory you created yourself.`,
    exercise: `Create a temporary file. Delete it. Use \`os.Stat\` to check that it is gone. Print the result.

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
      "Close a file before you remove it with `os.Remove`, and use `os.RemoveAll` only on directories you created.",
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

Closing a file frees the file for other work. Each open file uses one file descriptor. A file descriptor is a number the operating system uses for an open file. Each process has a fixed limit on how many file descriptors it can hold at one time. If a loop opens files and never closes them, the process reaches that limit. Then it cannot open new files or accept new connections.

\`\`\`go
f, err := os.Create("output.txt")
if err != nil {
	return err
}
defer f.Close()
\`\`\`

## How to close a file with defer

Put \`defer f.Close()\` on the line right after \`if err != nil\`. \`defer\` runs the close when the function ends. The file closes even if the function returns early with \`return\` or stops with \`panic\`. Do not defer \`f.Close()\` before you check \`err\`. \`f\` can be \`nil\` if opening failed. Closing \`nil\` returns an error, or panics on some types.

## Why Close returns an error

For a read-only file, \`defer f.Close()\` is enough. You already read what you needed. For a writable file, the operating system or filesystem can hold writes in memory. It writes them to disk when \`Close()\` is called. This step is called a flush. If the disk is full or an NFS mount drops, \`f.Close()\` returns that error. NFS is a way to use files on another computer over a network.

> **Why it matters:** If you ignore the error from \`f.Close()\` on a writable file, a failed write can look like a success. For important writes, close the file yourself and check the error. Do not rely only on \`defer f.Close()\`.

## Common mistake: calling Close twice

Closing an \`*os.File\` a second time returns \`os.ErrClosed\`. Close each file once. Either use \`defer\` to close it once, or close it yourself and do not also use \`defer\`.

> **Rule of thumb:** Use \`defer f.Close()\` right after you open a read-only file. For important writes, check \`if err := f.Close(); err != nil\` yourself.`,
    exercise: `Close a temporary file once. Close it again. Print both results.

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
      "Close every open file once, and check the `Close()` error on writable files.",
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

File permissions control who can read, write, or execute a file. \`0644\` lets every local user on the machine read the file. Do not use \`0644\` for a private API key. If you write \`600\` with no leading zero, Go reads it as decimal 600. That is not octal \`0o600\`. The permission bits are wrong.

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

## How to write permissions in octal

Unix permissions use three groups of 3 bits: owner, group, and others. Each group has three bits. Read is 4. Write is 2. Execute is 1. Octal notation (\`0o600\` or \`0600\`) gives one digit for each group. Use \`0o\` so the octal base is clear to read.

> **Gotcha:** Decimal \`644\` is octal \`0o1204\`. That sets the sticky bit and sets the wrong read and write flags. Always start permission literals with \`0o\` or \`0\`.

## What the umask does

The umask is a process setting. When you create a file, the operating system subtracts the umask from the mode you asked for. To ask for \`0o666\` usually gives \`0o644\` on disk. If you need exact permissions on an existing file, call \`os.Chmod(path, 0o600)\`. \`os.Chmod\` sets the permissions and ignores the umask.

> **Rule of thumb:** Use \`0o600\` for sensitive files. Use \`0o644\` for normal files. Use \`0o755\` for directories and executables.`,
    exercise: `Make an \`os.FileMode(0o600)\` value. Print it.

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
      "Write file modes in octal: use `0o600` for secrets, `0o644` for regular files, and `0o755` for directories.",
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

Directory operations create directories and list what is inside a directory. Use \`os.MkdirAll(path, 0o755)\` to create nested directories. Nested means a directory inside another directory. It is safe to run \`os.MkdirAll\` again. It does not fail if the directories already exist. Use \`os.ReadDir(path)\` to list entries in a directory. An entry is a file or a directory inside it. \`os.ReadDir\` uses less work than \`filepath.Walk\`.`,
    exercise: `Create a temp directory. Write one file inside it. List the directory. Print the count.

1. Create a temp directory with \`os.MkdirTemp("", "dir-*")\`.
2. Write a file inside it.
3. List it with \`os.ReadDir\`.
4. Print \`entries=1\`.`,
    hints: ["Use `os.MkdirTemp(\"\", \"dir-*\")` to create a temp directory.", "Call `dir, _ := os.MkdirTemp(\"\", \"dir-*\")` and `defer os.RemoveAll(dir)`, then write a file in `dir` and call `entries, _ := os.ReadDir(dir)`.", "Write with `_ = os.WriteFile(filepath.Join(dir, \"a.txt\"), []byte(\"hi\"), 0o644)` and print with `fmt.Printf(\"entries=%d\\n\", len(entries))`."],
    keyTakeaway: "`os.MkdirAll` creates nested directories, and `os.ReadDir` lists entries in a directory.",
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

Buffered I/O collects small reads or writes in memory before it sends them to a file or other reader or writer. \`bufio.NewReader\`, \`bufio.NewScanner\`, and \`bufio.NewWriter\` do this work. They group small system calls into 4 KB chunks. A system call is a request from your program to the operating system. Grouping calls this way makes the program faster.`,
    exercise: `Count lines in text with \`bufio.NewScanner\`.

1. Make a scanner with \`bufio.NewScanner(strings.NewReader("line1\\nline2"))\`.
2. Loop with \`for sc.Scan()\` and count each line.
3. Print \`lines=2\`.`,
    hints: ["Use `bufio.NewScanner` to read text one line at a time.", "Create `sc := bufio.NewScanner(strings.NewReader(\"line1\\nline2\"))`, then loop with `for sc.Scan() { count++ }`.", "Check `sc.Err()` and print with `fmt.Printf(\"lines=%d\\n\", count)`."],
    keyTakeaway: "Use `bufio.Scanner` to read a file one line at a time without loading the whole file into memory.",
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

A file path is the text location of a file or directory. Use \`path/filepath\` for paths on the operating system filesystem. Do not use \`path\` for these paths. \`path/filepath\` uses the correct separator on each operating system. A separator is the character between parts of a path, such as \`/\` or \`\\\`. Use \`Join\`, \`Base\`, \`Dir\`, \`Ext\`, and \`Clean\` to work with paths. \`Join\` joins path parts. \`Base\` gives the last part. \`Dir\` gives the directory part. \`Ext\` gives the file extension. \`Clean\` gives a cleaned path.`,
    exercise: `Build a path. Print its base name and extension.

1. Join \`"var"\`, \`"log"\`, and \`"app.log"\` with \`filepath.Join\`.
2. Get the base name with \`filepath.Base\`.
3. Get the extension with \`filepath.Ext\`.
4. Print \`base=app.log ext=.log\`.`,
    hints: ["Import `\"path/filepath\"` to work with operating system file paths.", "Build the path with `p := filepath.Join(\"var\", \"log\", \"app.log\")`.", "Print with `fmt.Printf(\"base=%s ext=%s\\n\", filepath.Base(p), filepath.Ext(p))`."],
    keyTakeaway: "Use `path/filepath` for operating system files and `path` for URLs or paths that always use `/`.",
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

JSON file handling writes JSON to a file or writer, and reads JSON from a file or reader. JSON is a text format for data. Use \`json.NewEncoder\` to write JSON directly to an \`io.Writer\`. An \`io.Writer\` is a value that accepts data, such as a file or a buffer. Use \`json.NewDecoder\` to read JSON directly from an \`io.Reader\`. An \`io.Reader\` is a value that gives data, such as a file, an HTTP body, or a buffer. You do not need a byte slice first.`,
    exercise: `Write JSON to a buffer. Read the JSON back.

1. Encode \`Config{Env: "prod"}\` into a \`bytes.Buffer\` with \`json.NewEncoder\`.
2. Decode the buffer back into a \`Config\` with \`json.NewDecoder\`.
3. Print \`out.Env\`.`,
    hints: ["Use `json.NewEncoder(&buf)` to write JSON to a `bytes.Buffer`.", "Write with `json.NewEncoder(&buf).Encode(Config{Env: \"prod\"})`, then read with `json.NewDecoder(&buf).Decode(&out)`.", "Print with `fmt.Println(\"env:\", out.Env)`."],
    keyTakeaway: "Use `json.NewEncoder` to write JSON to a writer and `json.NewDecoder` to read JSON from a reader.",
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

CSV file handling reads and writes CSV files. CSV is comma-separated values, one row per line. Use \`encoding/csv\` to read and write CSV. It follows RFC 4180. RFC 4180 is the standard rule set for CSV quoting and escaping. Quoting means putting a field in quotes when the field has a comma or a newline. Escaping means handling special characters in a field. Use \`csv.NewReader\` to read CSV and \`csv.NewWriter\` to write CSV. Call \`w.Flush()\` after writing. \`Flush\` sends buffered data to the writer.`,
    exercise: `Read CSV text. Count the rows. Print the count.

1. Make a CSV reader with \`csv.NewReader\` on \`"id,name\\n1,Ada\\n"\`.
2. Read all rows with \`ReadAll\`.
3. Print \`rows=2\`.`,
    hints: ["Import `\"encoding/csv\"` to read CSV text.", "Call `rows, _ := csv.NewReader(strings.NewReader(\"id,name\\n1,Ada\\n\")).ReadAll()`.", "Print with `fmt.Printf(\"rows=%d\\n\", len(rows))`."],
    keyTakeaway: "Use `encoding/csv` instead of `strings.Split(line, \",\")` so quoted commas and newlines read correctly.",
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

The \`io\` package gives you basic tools to read and write data. \`io.Reader\` is a value that gives data. \`io.Writer\` is a value that accepts data. \`io.Copy\` copies data from a reader to a writer. \`io.ReadAll\` reads all data from a reader. \`io.MultiWriter\` sends data to more than one writer.`,
    exercise: `Copy text from a reader to a buffer. Print the text and the byte count.

1. Make a reader with \`strings.NewReader("stream")\`.
2. Copy to a \`bytes.Buffer\` with \`io.Copy\`.
3. Print \`dst.String()\` and the count \`n\`.`,
    hints: ["Import `\"io\"` to use `io.Copy`.", "Call `n, _ := io.Copy(&dst, strings.NewReader(\"stream\"))`.", "Print with `fmt.Printf(\"%s (%d bytes)\\n\", dst.String(), n)`."],
    keyTakeaway: "`io.Copy(dst, src)` copies data from an `io.Reader` to an `io.Writer` using a 32 KB buffer.",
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

The \`os\` package gives your program access to the operating system. Use \`os.Getenv\` and \`os.LookupEnv\` for environment variables. An environment variable is a name and value pair the operating system gives to a process. Use \`os.Args\` for command-line arguments. Use \`os.Exit\` to end a process. Use \`os.Getwd\` to get the working directory. The working directory is the directory the process starts in.`,
    exercise: `Set an environment variable. Read it back. Print the value and whether it was set.

1. Set \`APP_ENV\` to \`"staging"\` with \`os.Setenv\`.
2. Read it back with \`os.LookupEnv\`.
3. Print \`staging true\`.`,
    hints: ["Use `os.Setenv` to set an environment variable in your process.", "Call `_ = os.Setenv(\"APP_ENV\", \"staging\")`, then `val, ok := os.LookupEnv(\"APP_ENV\")`.", "Print with `fmt.Println(val, ok)`."],
    keyTakeaway: "Use `os.LookupEnv` when you must tell an unset variable from a variable set to an empty string.",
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

The \`bufio\` package buffers reads and writes in memory. A \`bufio.Writer\` holds writes in memory. It sends them on when the buffer is full, or when you call \`Flush()\`. \`Flush\` sends all buffered data to the writer. If you forget \`w.Flush()\`, the last bytes stay in memory and are not written.`,
    exercise: `Write text with a buffered writer. Flush the writer. Print the text.

1. Make a writer with \`bufio.NewWriter(&buf)\`.
2. Write \`"buffered"\` with \`w.WriteString\`.
3. Call \`w.Flush()\`.
4. Print \`buf.String()\`.`,
    hints: ["Use `bufio.NewWriter(&buf)` to buffer writes to a buffer.", "Write with `_, _ = w.WriteString(\"buffered\")`, then call `_ = w.Flush()`.", "Print with `fmt.Println(buf.String())`."],
    keyTakeaway: "Call `w.Flush()` when you use `bufio.Writer`, or use `defer w.Flush()`.",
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
