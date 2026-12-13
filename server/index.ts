import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { google } from "googleapis";
import type { Post } from "../src/types";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const demoPosts: Post[] = [
  { id: "DEMO-001", title: "5 ไอเดียคอนเทนต์ต้อนรับเดือนใหม่", publishDate: "2026-12-03", publishTime: "09:00", platform: "Instagram", status: "✅ Done", source: "ตัวอย่าง" },
  { id: "DEMO-002", title: "เบื้องหลังการทำงานของทีมเรา", publishDate: "2026-12-07", publishTime: "12:30", platform: "Facebook", status: "🎬 Review", source: "ตัวอย่าง" },
  { id: "DEMO-003", title: "ตอบคำถามที่พบบ่อยใน 60 วินาที", publishDate: "2026-12-10", publishTime: "18:00", platform: "TikTok", status: "📝 In Progress", source: "ตัวอย่าง" },
  { id: "DEMO-004", title: "สรุปเรื่องน่ารู้ประจำสัปดาห์", publishDate: "2026-12-12", publishTime: "10:00", platform: "LINE OA", status: "📌 To Do", source: "ตัวอย่าง" },
  { id: "DEMO-005", title: "คารูเซล: เช็กลิสต์ก่อนเริ่มโปรเจกต์", publishDate: "2026-12-15", publishTime: "11:00", platform: "Instagram", status: "📌 To Do", source: "ตัวอย่าง" },
  { id: "DEMO-006", title: "วิดีโอสั้น: 3 วิธีเริ่มต้นง่าย ๆ", publishDate: "2026-12-18", publishTime: "19:30", platform: "TikTok", status: "📝 In Progress", source: "ตัวอย่าง" },
  { id: "DEMO-007", title: "รวมไฮไลต์และกิจกรรมส่งท้ายปี", publishDate: "2026-12-23", publishTime: "10:30", platform: "Facebook", status: "🎬 Review", source: "ตัวอย่าง" },
  { id: "DEMO-008", title: "ขอบคุณที่เติบโตไปด้วยกัน", publishDate: "2026-12-29", publishTime: "09:00", platform: "LINE OA", status: "📌 To Do", source: "ตัวอย่าง" },
  { id: "DEMO-009", title: "บทเรียนเล็ก ๆ ที่ได้จากปีนี้", publishDate: "2026-12-31", publishTime: "16:00", platform: "YouTube", status: "📌 To Do", source: "ตัวอย่าง" },
];

function dateValue(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86_400_000);
    return date.toISOString().slice(0, 10);
  }
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
}

function timeValue(value: unknown): string | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    const minutes = Math.round((value % 1) * 24 * 60);
    if (minutes > 0) return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  }
  const match = String(value ?? "").trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return undefined;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

async function readAppPosts(): Promise<Post[]> {
  const rawCredentials = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_FULL ?? process.env.GOOGLE_SERVICE_ACCOUNT_KEY_JSON ?? process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!rawCredentials) return demoPosts;
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID || "1gtitPh-UHrPQvr79TGZnlyjJq9GWfvaptGzEQHm0JqU";
  const credentials = JSON.parse(rawCredentials) as Record<string, unknown>;
  if (typeof credentials.client_email !== "string" || !credentials.client_email) {
    credentials.client_email = "content-calendar-by-manus@webappcontent-517212.iam.gserviceaccount.com";
  }
  const auth = new google.auth.GoogleAuth({ credentials, scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"] });
  const sheets = google.sheets({ version: "v4", auth });
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: "'App_Posts'!A1:E1000",
    valueRenderOption: "UNFORMATTED_VALUE",
    dateTimeRenderOption: "SERIAL_NUMBER",
  });
  const rows = result.data.values ?? [];
  if (rows.length < 2) return [];
  const headers = rows[0].map((value) => String(value).trim().toLowerCase().replace(/[^a-z]/g, ""));
  const columns = {
    id: headers.indexOf("postid"),
    title: headers.indexOf("title"),
    date: headers.indexOf("publishdate"),
    platform: headers.indexOf("platform"),
    status: headers.indexOf("status"),
  };
  if (Object.values(columns).some((index) => index < 0)) {
    throw new Error("App_Posts ต้องมีหัวคอลัมน์ PostID, Title, PublishDate, Platform และ Status");
  }
  const mapped = rows.slice(1).map((row, index): Post => {
    const cell = (column: number) => String(row[column] ?? "").trim();
    const id = cell(columns.id) || `ROW-${index + 2}`;
    const rawDate = row[columns.date];
    const date = dateValue(rawDate);
    const title = cell(columns.title) || "ไม่มีชื่อโพสต์";
    return {
      id,
      title,
      publishDate: date,
      publishTime: timeValue(rawDate),
      platform: cell(columns.platform) || "ไม่ระบุแพลตฟอร์ม",
      status: cell(columns.status) || "ไม่ระบุสถานะ",
      source: "App_Posts",
    };
  });
  return mapped;
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/posts", async (_req, res) => {
  const connected = Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  try {
    const posts = await readAppPosts();
    res.setHeader("Cache-Control", "no-store");
    res.json({ posts, mode: connected ? "google-sheets" : "demo", source: connected ? "App_Posts" : "sample-data", readOnly: true });
  } catch (error) {
    console.error("Google Sheets read failed:", error instanceof Error ? error.message : "unknown error");
    res.status(502).json({ error: "อ่านข้อมูลจาก Google Sheets ไม่สำเร็จ กรุณาตรวจสิทธิ์และโครงสร้างแท็บ App_Posts" });
  }
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(root, "dist")));
  app.use((_req, res) => res.sendFile(path.join(root, "dist", "index.html")));
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "spa" });
  app.use(vite.middlewares);
}

app.listen(port, "0.0.0.0", () => console.log(`Content Planner Calendar listening on ${port}`));
