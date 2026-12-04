import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

interface GoPlaygroundEvent {
  Message: string;
  Kind: "stdout" | "stderr";
  Delay: number;
}

interface GoPlaygroundCompileResponse {
  Errors?: string;
  Events?: GoPlaygroundEvent[] | null;
  Status?: number;
  IsTest?: boolean;
  TestsFailed?: number;
  VetErrors?: string;
}

async function tryLocalGoRun(code: string): Promise<{
  ok: boolean;
  stdout: string;
  stderr: string;
  compileErrors: string;
  elapsedMs: number;
  source: "local";
} | null> {
  let dir: string | null = null;
  const start = Date.now();
  try {
    dir = await mkdtemp(join(tmpdir(), "levelupgo-"));
    const filePath = join(dir, "main.go");
    await writeFile(filePath, code, "utf8");

    const { stdout, stderr } = await execFileAsync("go", ["run", filePath], {
      timeout: 8000,
      maxBuffer: 1024 * 1024,
      env: { ...process.env, GOWORK: "off" },
    });

    return {
      ok: true,
      stdout: stdout ?? "",
      stderr: stderr ?? "",
      compileErrors: "",
      elapsedMs: Date.now() - start,
      source: "local",
    };
  } catch (err: unknown) {
    const error = err as NodeJS.ErrnoException & {
      stdout?: string;
      stderr?: string;
      killed?: boolean;
    };
    if (error.code === "ENOENT") {
      return null; // `go` binary not installed locally; fall back to Go Playground
    }
    const stderr = error.stderr ?? error.message ?? "Execution failed";
    return {
      ok: false,
      stdout: error.stdout ?? "",
      stderr: error.killed ? "Execution timed out (8s limit)." : "",
      compileErrors: error.killed ? "" : stderr,
      elapsedMs: Date.now() - start,
      source: "local",
    };
  } finally {
    if (dir) {
      await rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { code?: string };
    const code = body?.code;

    if (typeof code !== "string" || !code.trim()) {
      return NextResponse.json(
        { error: "Request body must include non-empty Go source code." },
        { status: 400 }
      );
    }

    // 1. Prefer local `go` toolchain if available
    const localResult = await tryLocalGoRun(code);
    if (localResult) {
      return NextResponse.json(localResult);
    }

    // 2. Fallback to official Go Playground compiler API
    const start = Date.now();
    const formData = new URLSearchParams();
    formData.set("version", "2");
    formData.set("body", code);
    formData.set("withVet", "true");

    const upstream = await fetch("https://go.dev/_/compile", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
      // Keep this under the host function limit, otherwise a runaway program
      // hangs the request until the platform kills it with a raw 504.
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          ok: false,
          stdout: "",
          stderr: "",
          compileErrors: `Go Playground returned HTTP ${upstream.status}.`,
          elapsedMs: Date.now() - start,
          source: "playground",
        },
        { status: 502 }
      );
    }

    const data = (await upstream.json()) as GoPlaygroundCompileResponse;
    const stdout = (data.Events ?? [])
      .filter((e) => e.Kind === "stdout")
      .map((e) => e.Message)
      .join("");
    const stderr = (data.Events ?? [])
      .filter((e) => e.Kind === "stderr")
      .map((e) => e.Message)
      .join("");
    const compileErrors = [data.Errors, data.VetErrors]
      .filter((s): s is string => Boolean(s && s.trim()))
      .join("\n");

    // The playground only returns Status for test runs, so a panicking or
    // timed-out program arrives as stderr text. Treat those as failures, the
    // same way a local `go run` does.
    const runtimeFailed =
      /(^|\n)(panic:|fatal error:)/.test(stderr) ||
      /^timeout running program$/m.test(stderr);

    return NextResponse.json({
      ok: !compileErrors && !runtimeFailed && (data.Status ?? 0) === 0,
      stdout,
      stderr,
      compileErrors,
      elapsedMs: Date.now() - start,
      source: "playground",
    });
  } catch (err: unknown) {
    const timedOut =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    const message = timedOut
      ? "Go Playground did not finish within 8s (infinite loop?)."
      : err instanceof Error
        ? err.message
        : "Unknown server error";
    return NextResponse.json(
      {
        ok: false,
        stdout: "",
        stderr: "",
        compileErrors: message,
        elapsedMs: 0,
        source: "error",
      },
      { status: timedOut ? 504 : 500 }
    );
  }
}
