import type { Book, BookListItem, Chapter } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function serverBase(): string {
  return (
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://auto-book-generator.vercel.app"
  );
}

function apiPrefix(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_PREFIX ||
    process.env.API_PREFIX ||
    "/api";
  const normalized = raw.trim();
  if (!normalized || normalized === "/") return "";
  return normalized.startsWith("/") ? normalized : `/${normalized}`;
}

export function clientApiBase(): string {
  if (typeof window === "undefined") return serverBase();
  return process.env.NEXT_PUBLIC_API_URL || "https://auto-book-generator.vercel.app";
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { error: text };
  }
}

export async function apiJson<T>(
  path: string,
  init?: RequestInit & { baseUrl?: string }
): Promise<T> {
  const base = init?.baseUrl ?? clientApiBase();
  const { baseUrl, ...rest } = init ?? {};
  void baseUrl;
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(rest?.headers);
  if (rest?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(url, { ...rest, headers });
  const data = await parseBody(res);
  if (!res.ok) {
    const msg =
      typeof data === "object" && data && "error" in data
        ? String((data as { error: string }).error)
        : res.statusText;
    throw new ApiError(msg, res.status);
  }
  return data as T;
}

export async function apiBlob(
  path: string,
  init?: RequestInit
): Promise<{ blob: Blob; filename?: string }> {
  const base = clientApiBase();
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, init);
  if (!res.ok) {
    const data = await parseBody(res);
    const msg =
      typeof data === "object" && data && "error" in data
        ? String((data as { error: string }).error)
        : res.statusText;
    throw new ApiError(msg, res.status);
  }
  const cd = res.headers.get("Content-Disposition");
  let filename: string | undefined;
  const m = cd?.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
  if (m) filename = decodeURIComponent(m[1].replace(/['"]/g, ""));
  return { blob: await res.blob(), filename };
}

export const booksApi = {
  list: () => apiJson<BookListItem[]>(`${apiPrefix()}/books`),
  listServer: () =>
    apiJson<BookListItem[]>(`${apiPrefix()}/books`, { baseUrl: serverBase(), cache: "no-store" }),
  get: (id: string) => apiJson<Book>(`${apiPrefix()}/books/${id}`),
  create: (body: { title: string; notes_on_outline_before?: string | null }) =>
    apiJson<Book>(`${apiPrefix()}/books`, { method: "POST", body: JSON.stringify(body) }),
  patch: (id: string, body: Record<string, unknown>) =>
    apiJson<Book>(`${apiPrefix()}/books/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  generateOutline: (id: string) =>
    apiJson<Book>(`${apiPrefix()}/books/${id}/outline/generate`, { method: "POST" }),
  patchOutlineReview: (id: string, body: Record<string, unknown>) =>
    apiJson<Book>(`${apiPrefix()}/books/${id}/outline/review`, { method: "PATCH", body: JSON.stringify(body) }),
  planChapters: (id: string) =>
    apiJson<{ book_id: string; chapters: Chapter[] }>(`${apiPrefix()}/books/${id}/chapters/plan`, {
      method: "POST",
    }),
  listChapters: (id: string) => apiJson<Chapter[]>(`${apiPrefix()}/books/${id}/chapters`),
  unlockAll: (id: string) =>
    apiJson<{ updated: number }>(`${apiPrefix()}/books/${id}/chapters/unlock-all`, { method: "POST" }),
  patchFinal: (id: string, body: Record<string, unknown>) =>
    apiJson<Book>(`${apiPrefix()}/books/${id}/final-review`, { method: "PATCH", body: JSON.stringify(body) }),
  compile: (id: string, format: "txt" | "docx" | "both") =>
    apiBlob(`${apiPrefix()}/books/${id}/compile?format=${format}`, { method: "POST" }),
};

export const chaptersApi = {
  patchNotes: (id: string, body: Record<string, unknown>) =>
    apiJson<Chapter>(`${apiPrefix()}/chapters/${id}/notes`, { method: "PATCH", body: JSON.stringify(body) }),
  generate: (id: string) =>
    apiJson<Chapter>(`${apiPrefix()}/chapters/${id}/generate`, { method: "POST" }),
};

