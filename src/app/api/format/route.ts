import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

interface GoFmtResponse {
  Body?: string;
  Error?: string;
}

async function tryLocalGofmt(
  code: string
): Promise<{ formatted: string; error: string } | null> {
  let dir: string | null = null;
  try {
    dir = await mkdtemp(join(tmpdir(), "levelupgo-fmt-"));
    const filePath = join(dir, "main.go");
    await writeFile(filePath, code, "utf8");

    const { stdout } = await execFileAsync("gofmt", [filePath], {
      timeout: 5000,
      maxBuffer: 1024 * 1024,
    });

    return { formatted: stdout, error: "" };
  } catch (err: unknown) {
    const error = err as NodeJS.ErrnoException & { stderr?: string };
    if (error.code === "ENOENT") {
      return null;
    }
    return {
      formatted: code,
      error: error.stderr ?? error.message ?? "gofmt failed",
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

    if (typeof code !== "string") {
      return NextResponse.json(
        { error: "Request body must include Go source code." },
        { status: 400 }
      );
    }

    const localResult = await tryLocalGofmt(code);
    if (localResult) {
      return NextResponse.json(localResult);
    }

    const formData = new URLSearchParams();
    formData.set("body", code);
    formData.set("imports", "true");

    const upstream = await fetch("https://go.dev/_/fmt", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { formatted: code, error: `Go fmt returned HTTP ${upstream.status}.` },
        { status: 502 }
      );
    }

    const data = (await upstream.json()) as GoFmtResponse;
    if (data.Error) {
      return NextResponse.json({ formatted: code, error: data.Error });
    }

    return NextResponse.json({
      formatted: data.Body ?? code,
      error: "",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Format error";
    return NextResponse.json({ formatted: "", error: message }, { status: 500 });
  }
}
