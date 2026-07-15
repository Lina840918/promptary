import { env } from "cloudflare:workers";
import { NextResponse } from "next/server";

const schemaSql = `CREATE TABLE IF NOT EXISTS custom_prompts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  purpose TEXT NOT NULL,
  description TEXT NOT NULL,
  prompt TEXT NOT NULL,
  tags TEXT NOT NULL,
  created_at TEXT NOT NULL
)`;

async function ensureTable() {
  await env.DB.prepare(schemaSql).run();
}

export async function GET() {
  await ensureTable();
  const result = await env.DB.prepare(
    "SELECT id, category, purpose, description, prompt, tags, created_at AS createdAt FROM custom_prompts ORDER BY id DESC"
  ).all();
  return NextResponse.json(result.results);
}

export async function POST(request: Request) {
  const body = await request.json() as Record<string, unknown>;
  const category = String(body.category ?? "").trim();
  const purpose = String(body.purpose ?? "").trim();
  const description = String(body.description ?? "").trim();
  const prompt = String(body.prompt ?? "").trim();
  const tags = Array.isArray(body.tags) ? body.tags.map(String).map((tag) => tag.trim()).filter(Boolean).slice(0, 5) : [];
  if (!category || !purpose || !description || !prompt) {
    return NextResponse.json({ error: "필수 항목을 모두 입력해 주세요." }, { status: 400 });
  }
  if ([category, purpose, description, prompt].some((value) => value.length > 4000)) {
    return NextResponse.json({ error: "입력 내용이 너무 깁니다." }, { status: 400 });
  }
  await ensureTable();
  const createdAt = new Date().toISOString();
  const result = await env.DB.prepare(
    "INSERT INTO custom_prompts (category, purpose, description, prompt, tags, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING id"
  ).bind(category, purpose, description, prompt, JSON.stringify(tags), createdAt).first<{ id: number }>();
  return NextResponse.json({ id: result?.id, category, purpose, description, prompt, tags, createdAt }, { status: 201 });
}
