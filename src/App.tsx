import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, ArrowDownWideNarrow, ArrowRight, CalendarDays,
  Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Clock3, FileText, Filter, LayoutDashboard, List, LoaderCircle, RefreshCw,
  Search, Settings2, ShieldCheck, Sparkles, X,
} from "lucide-react";
import type { Post, PostsResponse } from "./types";
import { createCalendarDays, filterPosts, statusGroup, statusText } from "./planner";

const WEEKDAYS = ["จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส.", "อา."];
const THAI_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

function localDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}
function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function formatThaiDate(value: string) {
  return new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "long", year: "numeric" }).format(localDate(value));
}
function monthLabel(date: Date) {
  return `${THAI_MONTHS[date.getMonth()]} ${new Intl.DateTimeFormat("th-TH", { year: "numeric" }).format(date)}`;
}
function platformClass(platform: string) {
  const value = platform.toLowerCase();
  if (value.includes("instagram")) return "instagram";
  if (value.includes("facebook")) return "facebook";
  if (value.includes("tiktok")) return "tiktok";
  if (value.includes("youtube")) return "youtube";
  if (value.includes("line")) return "line";
  return "other";
}
function shortPlatform(platform: string) {
  const value = platform.toLowerCase();
  if (value.includes("instagram")) return "IG";
  if (value.includes("facebook")) return "FB";
  if (value.includes("tiktok")) return "TT";
  if (value.includes("youtube")) return "YT";
  if (value.includes("line")) return "LINE";
  return platform.slice(0, 5).toUpperCase();
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /><b /></span>;
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`status-badge status-${statusGroup(status)}`}><i />{statusText(status)}</span>;
}

function App() {
  const [response, setResponse] = useState<PostsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("ทั้งหมด");
  const [status, setStatus] = useState("ทั้งหมด");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [connectOpen, setConnectOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function loadPosts() {
    setLoading(true);
    setError("");
    try {
      const result = await fetch("/api/posts", { cache: "no-store" });
      if (!result.ok) {
        const body = await result.json().catch(() => ({}));
        throw new Error(body.error || "โหลดข้อมูลไม่สำเร็จ");
      }
      setResponse(await result.json() as PostsResponse);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "เชื่อมต่อระบบไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadPosts(); }, []);
  useEffect(() => {
    if (!selectedPost && !connectOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setSelectedPost(null); setConnectOpen(false); } };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [selectedPost, connectOpen]);

  const posts = response?.posts ?? [];
  const platforms = useMemo(() => ["ทั้งหมด", ...Array.from(new Set(posts.map((post) => post.platform).filter(Boolean))).sort()], [posts]);
  const statuses = useMemo(() => ["ทั้งหมด", ...Array.from(new Set(posts.map((post) => statusText(post.status)).filter(Boolean))).sort()], [posts]);
  const filtered = useMemo(() => filterPosts(posts, month, view, platform, status, search), [posts, month, view, platform, status, search]);

  const datedPosts = filtered.filter((post) => post.publishDate);
  const calendarDays = useMemo(() => createCalendarDays(month), [month]);
  const totals = {
    all: datedPosts.length,
    scheduled: datedPosts.filter((post) => ["todo", "progress"].includes(statusGroup(post.status))).length,
    review: datedPosts.filter((post) => statusGroup(post.status) === "review").length,
    done: datedPosts.filter((post) => statusGroup(post.status) === "done").length,
  };
  const missingDates = filtered.filter((post) => !post.publishDate).length;
  const duplicateCount = posts.length - new Set(posts.map((post) => post.id)).size;
  const upcoming = datedPosts.filter((post) => post.publishDate! >= dateKey(new Date())).slice(0, 5);
  const isDemo = response?.mode !== "google-sheets";

  function shiftMonth(direction: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  }
  function resetFilters() {
    setSearch(""); setPlatform("ทั้งหมด"); setStatus("ทั้งหมด");
  }
  async function copyChecklist() {
    const text = "1) สร้าง Google Service Account และเปิด Google Sheets API\n2) แชร์ไฟล์ Content Planner ให้ Service Account โดยให้สิทธิ์ Viewer เท่านั้น\n3) เพิ่ม GOOGLE_SERVICE_ACCOUNT_JSON ใน Secrets ของโปรเจกต์ Content Planner Calendar\n4) รีสตาร์ตระบบและตรวจว่าแหล่งข้อมูลแสดงเป็น Google Sheets";
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><BrandMark /><div><strong>content planner</strong><span>CALENDAR</span></div></div>
        <div className="workspace-switch"><span className="workspace-avatar">C</span><span><b>Content Studio</b><small>Workspace</small></span><ChevronDown size={15} /></div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="main-nav" aria-label="เมนูหลัก">
          <button className={`nav-item ${view === "calendar" ? "active" : ""}`} onClick={() => setView("calendar")}><CalendarDays size={18} /><span>ปฏิทิน</span><span className="nav-count">{totals.all}</span></button>
          <button className={`nav-item ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}><List size={18} /><span>โพสต์ทั้งหมด</span></button>
          <button className="nav-item" onClick={() => setConnectOpen(true)}><LayoutDashboard size={18} /><span>การเชื่อมต่อ</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="source-card"><div className="source-card-icon"><ShieldCheck size={16} /></div><div><b>โหมดอ่านอย่างเดียว</b><span>ข้อมูลต้นทางไม่ถูกแก้ไข</span></div><CheckCircle2 size={15} className="source-check" /></div>
          <button className="profile-button" onClick={() => setConnectOpen(true)}><span className="profile-avatar">CP</span><span><b>Content team</b><small>ตั้งค่าการเชื่อมต่อ</small></span><Settings2 size={17} /></button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Content Studio</span><ChevronRight size={15} /><b>ปฏิทินคอนเทนต์</b></div>
          <div className="topbar-actions">
            <span className={`connection-pill ${isDemo ? "demo" : "live"}`}><i />{isDemo ? "ข้อมูลตัวอย่าง" : "เชื่อม Google Sheets"}</span>
            <button className="icon-button" aria-label="ตั้งค่าการเชื่อมต่อ" onClick={() => setConnectOpen(true)}><Settings2 size={18} /></button>
            <button className="profile-avatar top-avatar" aria-label="ทีมคอนเทนต์" onClick={() => setConnectOpen(true)}>CP</button>
          </div>
        </header>

        <div className="page-body">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" />CONTENT OVERVIEW</div>
              <h1>ปฏิทินคอนเทนต์</h1>
              <p>วางแผนและติดตามทุกโพสต์ได้ในมุมมองเดียว</p>
            </div>
            <button className="connect-button" onClick={() => setConnectOpen(true)}><span className="button-icon"><Sparkles size={16} /></span>{isDemo ? "เชื่อม Google Sheets" : "ดูการเชื่อมต่อ"}<ArrowRight size={16} /></button>
          </section>

          {isDemo && <div className="demo-notice"><div className="notice-icon"><AlertTriangle size={17} /></div><div><strong>กำลังแสดงข้อมูลตัวอย่าง</strong><span>ยังไม่ได้เชื่อมต่อ Google Sheets — ตัวอย่างนี้ไม่ใช่ข้อมูลจริงของคุณ</span></div><button onClick={() => setConnectOpen(true)}>ตั้งค่าการเชื่อมต่อ<ArrowRight size={14} /></button></div>}
          {duplicateCount > 0 && <div className="data-warning"><AlertTriangle size={16} />พบรหัสโพสต์ซ้ำ {duplicateCount} รายการ โปรดตรวจสอบข้อมูลต้นทาง</div>}
          {error && <div className="error-banner"><AlertTriangle size={17} /><span>{error}</span><button onClick={() => void loadPosts()}><RefreshCw size={14} />ลองอีกครั้ง</button></div>}

          <section className="metrics-grid" aria-label="สรุปแผนประจำเดือน">
            <MetricCard label="โพสต์เดือนนี้" value={totals.all} icon={<CalendarDays size={19} />} tint="navy" helper="ตามวันที่เผยแพร่" />
            <MetricCard label="กำลังดำเนินการ" value={totals.scheduled} icon={<ArrowDownWideNarrow size={19} />} tint="teal" helper="รอเริ่ม · กำลังทำ" />
            <MetricCard label="รอตรวจทาน" value={totals.review} icon={<Clock3 size={19} />} tint="amber" helper="ต้องตรวจเนื้อหาก่อน" />
            <MetricCard label="เสร็จแล้ว" value={totals.done} icon={<Check size={19} />} tint="green" helper="สถานะเสร็จ / เผยแพร่แล้ว" />
          </section>

          <section className="planner-panel">
            <div className="planner-toolbar">
              <div className="month-control">
                <button className="icon-button month-arrow" onClick={() => shiftMonth(-1)} aria-label="เดือนก่อนหน้า"><ChevronLeft size={19} /></button>
                <button className="month-label" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))} title="กลับไปเดือนปัจจุบัน">{monthLabel(month)}<ChevronDown size={15} /></button>
                <button className="icon-button month-arrow" onClick={() => shiftMonth(1)} aria-label="เดือนถัดไป"><ChevronRight size={19} /></button>
              </div>
              <div className="toolbar-right">
                <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาโพสต์..." aria-label="ค้นหาโพสต์" />{search && <button onClick={() => setSearch("")} aria-label="ล้างคำค้น"><X size={14} /></button>}</label>
                <label className="select-wrap"><Filter size={14} /><select value={platform} onChange={(event) => setPlatform(event.target.value)} aria-label="กรองตามแพลตฟอร์ม">{platforms.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={13} /></label>
                <label className="select-wrap status-select"><select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="กรองตามสถานะ">{statuses.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={13} /></label>
                <div className="view-switch" role="group" aria-label="มุมมอง"><button className={view === "calendar" ? "selected" : ""} onClick={() => setView("calendar")} aria-label="มุมมองปฏิทิน"><CalendarDays size={16} /></button><button className={view === "list" ? "selected" : ""} onClick={() => setView("list")} aria-label="มุมมองรายการ"><List size={16} /></button></div>
              </div>
            </div>

            {loading ? <div className="loading-state"><LoaderCircle className="spin" size={24} /><span>กำลังโหลดแผนคอนเทนต์...</span></div> : view === "calendar" ? (
              <div className="calendar-layout">
                <div className="calendar-main">
                  <div className="calendar-grid">
                    {WEEKDAYS.map((day) => <div className="weekday" key={day}>{day}</div>)}
                    {calendarDays.map((day) => {
                      const key = dateKey(day);
                      const dayPosts = datedPosts.filter((post) => post.publishDate === key);
                      const inMonth = day.getMonth() === month.getMonth();
                      const isToday = key === dateKey(new Date());
                      return <div key={key} className={`day-cell ${inMonth ? "" : "outside"} ${isToday ? "today" : ""}`}>
                        <div className="day-number"><span>{day.getDate()}</span>{isToday && <i>วันนี้</i>}</div>
                        <div className="day-posts">{dayPosts.slice(0, 3).map((post, postIndex) => <button key={`${post.id}-${post.source}-${postIndex}`} className={`calendar-event ${platformClass(post.platform)}`} title={`${post.title} · ${post.platform}`} onClick={() => setSelectedPost(post)}><span className="event-dot" /><span className="event-title">{post.title}</span><span className="event-platform">{shortPlatform(post.platform)}</span></button>)}{dayPosts.length > 3 && <button className="more-events" onClick={() => setView("list")}>+ อีก {dayPosts.length - 3} โพสต์</button>}</div>
                      </div>;
                    })}
                  </div>
                  <div className="calendar-footer"><span><i className="live-dot" />{isDemo ? "ตัวอย่างข้อมูล" : `ข้อมูลจาก ${response?.source}`}</span><span>{totals.all} โพสต์ในเดือนนี้</span></div>
                </div>
                <aside className="agenda-rail">
                  <div className="agenda-heading"><div><h2>กำหนดเผยแพร่ถัดไป</h2><p>โพสต์ที่กำลังจะมาถึง</p></div><span className="agenda-icon"><Clock3 size={17} /></span></div>
                  {upcoming.length ? <div className="agenda-list">{upcoming.map((post, postIndex) => <button className="agenda-item" key={`${post.id}-${post.source}-${postIndex}`} onClick={() => setSelectedPost(post)}><span className="agenda-date"><b>{post.publishDate ? localDate(post.publishDate).getDate() : "—"}</b><small>{post.publishDate ? new Intl.DateTimeFormat("th-TH", { month: "short" }).format(localDate(post.publishDate)) : "ไม่ระบุ"}</small></span><span className="agenda-copy"><b>{post.title}</b><small>{post.publishTime || "ไม่ระบุเวลา"} · {post.platform}</small></span><ChevronRight size={15} /></button>)}</div> : <div className="agenda-empty"><CalendarDays size={21} /><span>ไม่มีโพสต์ที่กำลังจะมาถึง</span></div>}
                  {missingDates > 0 && <button className="missing-date-note" onClick={() => setView("list")}><AlertTriangle size={15} />{missingDates} โพสต์ยังไม่กำหนดวัน</button>}
                  <div className="agenda-tip"><Sparkles size={15} /><span>เคล็ดลับ: ใช้ตัวกรองด้านบนเพื่อดูแผนแยกตามช่องทาง</span></div>
                </aside>
              </div>
            ) : (
              <div className="list-view">
                <div className="list-head"><span>หัวข้อโพสต์</span><span>แพลตฟอร์ม</span><span>วันเผยแพร่</span><span>สถานะ</span><span /></div>
                {filtered.length ? filtered.map((post, rowIndex) => <button className="post-row" key={`${post.id}-${post.source}-${rowIndex}`} onClick={() => setSelectedPost(post)}><span className="post-title-cell"><span className={`platform-mark ${platformClass(post.platform)}`}>{shortPlatform(post.platform)}</span><span><b>{post.title}</b><small>{post.id} · {post.source}</small></span></span><span className="platform-name">{post.platform}</span><span className="post-date">{post.publishDate ? <>{formatThaiDate(post.publishDate)}<small>{post.publishTime || "ไม่ระบุเวลา"}</small></> : <span className="no-date">ยังไม่ระบุวัน</span>}</span><span><StatusBadge status={post.status} /></span><ChevronRight className="row-chevron" size={17} /></button>) : <EmptyState onReset={resetFilters} />}
                {missingDates > 0 && <div className="list-footnote"><AlertTriangle size={14} />แสดงโพสต์ที่ยังไม่มีวันเผยแพร่ไว้ท้ายรายการ เพื่อให้ตรวจสอบได้</div>}
              </div>
            )}
          </section>
          <footer className="page-foot"><span><ShieldCheck size={14} />Google Sheets ยังคงเป็นแหล่งข้อมูลหลัก</span><span>{response?.readOnly ? "สิทธิ์อ่านอย่างเดียว" : ""}</span></footer>
        </div>
      </main>

      {selectedPost && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPost(null); }}><aside className="detail-drawer" role="dialog" aria-modal="true" aria-label="รายละเอียดโพสต์"><div className="drawer-top"><span className="drawer-label"><FileText size={15} />รายละเอียดโพสต์</span><button className="icon-button" onClick={() => setSelectedPost(null)} aria-label="ปิด"><X size={19} /></button></div><div className={`detail-cover ${platformClass(selectedPost.platform)}`}><span className="detail-platform-chip">{selectedPost.platform}</span><span className="detail-cover-mark"><CalendarDays size={28} /></span></div><div className="detail-body"><div className="detail-meta-row"><span className="eyebrow">CONTENT POST</span><StatusBadge status={selectedPost.status} /></div><h2>{selectedPost.title}</h2><p className="detail-id">รหัส {selectedPost.id}</p><div className="detail-info"><div className="detail-info-icon"><CalendarDays size={17} /></div><div><small>วันเผยแพร่</small><b>{selectedPost.publishDate ? formatThaiDate(selectedPost.publishDate) : "ยังไม่ระบุวัน"}</b></div></div><div className="detail-info"><div className="detail-info-icon"><Clock3 size={17} /></div><div><small>เวลาเผยแพร่</small><b>{selectedPost.publishTime || "ยังไม่ระบุเวลา"}</b></div></div><div className="detail-info"><div className="detail-info-icon"><FileText size={17} /></div><div><small>แหล่งข้อมูล</small><b>{selectedPost.source}</b></div></div><div className="read-only-callout"><ShieldCheck size={16} /><span>มุมมองนี้เป็นแบบอ่านอย่างเดียว การเปลี่ยนแปลงให้ทำใน Google Sheets หรือระบบต้นทางที่ได้รับอนุญาต</span></div></div></aside></div>}

      {connectOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setConnectOpen(false); }}><section className="connect-modal" role="dialog" aria-modal="true" aria-labelledby="connect-title"><div className="modal-top"><span className="modal-icon"><ShieldCheck size={20} /></span><button className="icon-button" onClick={() => setConnectOpen(false)} aria-label="ปิด"><X size={19} /></button></div><div className="modal-state"><i className={isDemo ? "state-dot demo-dot" : "state-dot live-dot"} />{isDemo ? "ยังไม่ได้เชื่อมต่อ" : "เชื่อมต่อแล้ว"}</div><h2 id="connect-title">เชื่อมต่อ Google Sheets</h2><p className="modal-intro">ระบบนี้อ่านข้อมูลแบบ read-only และไม่จัดเก็บสำเนาแผนไว้ในฐานข้อมูลแยก</p><div className="connect-steps"><div><span>1</span><p><b>เปิด Google Sheets API</b><small>สร้าง Service Account ใน Google Cloud และเปิดใช้งาน Sheets API</small></p></div><div><span>2</span><p><b>แชร์ชีตแบบ Viewer</b><small>แชร์ไฟล์ Content Planner ให้กับอีเมล Service Account โดยให้สิทธิ์ดูเท่านั้น</small></p></div><div><span>3</span><p><b>เพิ่ม Secret ฝั่งเซิร์ฟเวอร์</b><small>กำหนด <code>GOOGLE_SERVICE_ACCOUNT_JSON</code> ใน Secrets ของโปรเจกต์ แล้วระบบจะอ่านแท็บ App_Posts</small></p></div></div><div className="security-note"><ShieldCheck size={17} /><span>อย่าตั้งชีตเป็นสาธารณะและอย่าวาง private key ในแชตหรือในหน้าเว็บ</span></div><div className="modal-actions"><button className="secondary-button" onClick={copyChecklist}>{copied ? <Check size={16} /> : <FileText size={16} />}{copied ? "คัดลอกแล้ว" : "คัดลอกเช็กลิสต์"}</button><button className="primary-button" onClick={() => setConnectOpen(false)}>เข้าใจแล้ว</button></div><div className="modal-foot"><CircleHelp size={14} />การเชื่อมต่อจริงยังต้องตั้งค่า Secret และสิทธิ์ไฟล์</div></section></div>}
    </div>
  );
}

function MetricCard({ label, value, icon, tint, helper }: { label: string; value: number; icon: React.ReactNode; tint: string; helper: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tint}`}>{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value.toLocaleString("th-TH")}</div><div className="metric-helper">{helper}</div><span className={`metric-edge ${tint}`} /></div>;
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return <div className="empty-state"><span><Search size={21} /></span><b>ไม่พบโพสต์ที่ตรงกับตัวกรอง</b><small>ลองเปลี่ยนคำค้นหา หรือเลือกตัวกรองอื่น</small><button onClick={onReset}>ล้างตัวกรอง</button></div>;
}

export default App;
