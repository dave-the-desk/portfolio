import { readFile } from "node:fs/promises";
import path from "node:path";

const imageTypes: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; file: string }> }
) {
  const { slug, file } = await params;
  const contentType = imageTypes[path.extname(file).toLowerCase()];
  if (
    !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(slug) ||
    !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(file) ||
    !contentType
  ) {
    return new Response(null, { status: 404 });
  }

  try {
    const image = await readFile(
      path.join(process.cwd(), "app", "content", "public", slug, file)
    );
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=0",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new Response(null, { status: 404 });
    }
    throw error;
  }
}
