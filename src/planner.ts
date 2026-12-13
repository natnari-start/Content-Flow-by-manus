import type { Post } from "./types";

export type PlannerView = "calendar" | "list";

export function statusGroup(status: string): "done" | "review" | "progress" | "blocked" | "todo" {
  const value = status.toLowerCase();
  if (value.includes("done") || value.includes("published") || value.includes("เสร็จ")) return "done";
  if (value.includes("review") || value.includes("ตรวจ")) return "review";
  if (value.includes("progress") || value.includes("กำลัง")) return "progress";
  if (value.includes("block") || value.includes("ติดขัด")) return "blocked";
  return "todo";
}

export function statusText(status: string): string {
  const value = status.toLowerCase();
  if (value.includes("done") || value.includes("published")) return "เผยแพร่แล้ว";
  if (value.includes("review")) return "รอตรวจ";
  if (value.includes("progress")) return "กำลังทำ";
  if (value.includes("block")) return "ติดปัญหา";
  if (value.includes("draft")) return "ฉบับร่าง";
  if (value.includes("to do") || value.includes("todo")) return "รอเริ่ม";
  return status.replace(/[📌📝🎬✅⚠️]/gu, "").trim() || "ไม่ระบุสถานะ";
}

export function createCalendarDays(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = new Date(month.getFullYear(), month.getMonth(), 1 - mondayOffset);
  return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
}

export function filterPosts(
  posts: Post[], month: Date, view: PlannerView, platform: string, status: string, search: string,
): Post[] {
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const query = search.trim().toLocaleLowerCase("th-TH");
  return posts.filter((post) => {
    const matchesMonth = Boolean(post.publishDate?.startsWith(`${monthKey}-`)) || (!post.publishDate && view === "list");
    const matchesPlatform = platform === "ทั้งหมด" || post.platform === platform;
    const matchesStatus = status === "ทั้งหมด" || statusText(post.status) === status;
    const matchesSearch = !query || `${post.title} ${post.platform} ${post.status} ${post.id}`.toLocaleLowerCase("th-TH").includes(query);
    return matchesMonth && matchesPlatform && matchesStatus && matchesSearch;
  }).sort((a, b) => `${a.publishDate ?? "9999-99-99"} ${a.publishTime ?? "23:59"}`.localeCompare(`${b.publishDate ?? "9999-99-99"} ${b.publishTime ?? "23:59"}`));
}
