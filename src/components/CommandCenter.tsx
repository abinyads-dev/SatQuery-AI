import { useEffect, useRef, useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import type { AnalysisStatus, Exploration, SystemStatus } from "../api/dashboard";
import OrbitalBackground from "./backgrounds/OrbitalBackground";
import HistoryBackground from "./backgrounds/HistoryBackground";
import ReportsBackground from "./backgrounds/ReportsBackground";
import SettingsBackground from "./backgrounds/SettingsBackground";
import "./CommandCenter.css";

type NavId = "command" | "history" | "analysis" | "reports" | "settings";

const NAV: { id: NavId; label: string }[] = [
  { id: "command", label: "Command Center" },
  { id: "history", label: "History" },
  { id: "analysis", label: "Analysis" },
  { id: "reports", label: "Reports" },
  { id: "settings", label: "Settings" },
];

const TITLES: Record<Exclude<NavId, "analysis">, string> = {
  command: "COMMAND CENTER",
  history: "HISTORY",
  reports: "REPORTS",
  settings: "SETTINGS",
};

function formatStamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function statusLabel(status: AnalysisStatus) {
  if (status === "complete") return "Complete";
  if (status === "processing") return "Processing";
  return "Failed";
}

function systemLabel(status: SystemStatus) {
  if (status === "nominal") return "Nominal";
  if (status === "syncing") return "Syncing";
  return "Offline";
}

function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const points: { x: number; y: number; life: number }[] = [];
    let frame = 0;
    let running = true;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const onMove = (event: PointerEvent) => {
      points.push({ x: event.clientX, y: event.clientY, life: 1 });
      if (points.length > 28) points.shift();
    };

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < points.length; i += 1) {
        const point = points[i];
        point.life -= 0.035;
        if (point.life <= 0) continue;
        ctx.beginPath();
        ctx.fillStyle = `rgba(34, 227, 106, ${0.14 * point.life})`;
        ctx.arc(point.x, point.y, 1.6 + point.life, 0, Math.PI * 2);
        ctx.fill();
        if (i > 0) {
          const prev = points[i - 1];
          ctx.beginPath();
          ctx.strokeStyle = `rgba(34, 227, 106, ${0.08 * point.life})`;
          ctx.lineWidth = 1;
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(point.x, point.y);
          ctx.stroke();
        }
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas className="cc-trail" ref={canvasRef} aria-hidden="true" />;
}

function ExplorationRows({ rows, loading }: { rows: Exploration[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="cc-rows">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="cc-row cc-row-skel" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return <p className="cc-empty">No explorations yet</p>;
  }

  return (
    <div className="cc-rows">
      {rows.map((row) => (
        <article key={row.id} className="cc-row">
          <div className="cc-row-main">
            <h3>{row.title}</h3>
            <p>{row.type}</p>
          </div>
          <span className="cc-meta">{row.imageCount} img</span>
          <time dateTime={row.timestamp}>{formatStamp(row.timestamp)}</time>
          <span className={`cc-pill cc-pill-${row.status}`}>{statusLabel(row.status)}</span>
        </article>
      ))}
    </div>
  );
}

export default function CommandCenter({ onNewAnalysis }: { onNewAnalysis: () => void }) {
  const load = useDashboard();
  const [nav, setNav] = useState<Exclude<NavId, "analysis">>("command");
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const loading = load.phase === "loading";
  const data = load.data;
  const operator = data.operator;

  useEffect(() => {
    const onDoc = (event: MouseEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function selectNav(id: NavId) {
    if (id === "analysis") {
      onNewAnalysis();
      return;
    }
    setNav(id);
  }

  return (
    <div className={`cc cc--${nav}${collapsed ? " cc-collapsed" : ""}`}>
      {nav === "command" && <OrbitalBackground />}
      {nav === "history" && <HistoryBackground />}
      {nav === "reports" && <ReportsBackground />}
      {nav === "settings" && <SettingsBackground />}
      <CursorTrail />

      <header className="cc-top">
        <p className="cc-brand">
          SATQUERY <span>AI</span>
        </p>
        <div className={`cc-sys cc-sys-${data.systemStatus}`}>
          <i />
          <span>{loading ? "Linking" : systemLabel(data.systemStatus)}</span>
        </div>
        <div className="cc-profile" ref={profileRef}>
          <button
            type="button"
            className="cc-avatar"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            aria-label="Profile"
            onClick={() => setProfileOpen((open) => !open)}
          >
            {operator ? operator.displayName.slice(0, 1).toUpperCase() : ""}
          </button>
          {profileOpen ? (
            <div className="cc-menu" role="menu">
              <p>{operator?.displayName ?? "Session"}</p>
            </div>
          ) : null}
        </div>
      </header>

      <aside className="cc-side">
        <button
          type="button"
          className="cc-collapse"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? "›" : "‹"}
        </button>
        <nav>
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={nav === item.id ? "is-active" : ""}
              title={item.label}
              onClick={() => selectNav(item.id)}
            >
              <span className="cc-nav-full">{item.label}</span>
              <span className="cc-nav-short" aria-hidden="true">
                {item.label[0]}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="cc-main">
        <div className="cc-head">
          <h1>{TITLES[nav]}</h1>
          <button type="button" className="cc-new" onClick={onNewAnalysis}>
            + NEW ANALYSIS
          </button>
        </div>

        {nav === "command" ? (
          <>
            <section className="cc-overview" aria-label="Activity overview">
              {[
                { key: "a", label: "Total Analyses", value: data.totalAnalyses },
                { key: "b", label: "Images Processed", value: data.imagesProcessed },
                { key: "c", label: "Questions Asked", value: data.questionsAsked },
              ].map((stat) => (
                <div key={stat.key} className="cc-stat">
                  <p>{stat.label}</p>
                  {loading ? <span className="cc-skel" /> : <strong>{stat.value}</strong>}
                </div>
              ))}
            </section>

            <section className="cc-panel">
              <h2>Recent Explorations</h2>
              <ExplorationRows rows={data.recentExplorations} loading={loading} />
            </section>
          </>
        ) : null}

        {nav === "history" ? (
          <section className="cc-panel">
            <h2>Recent Explorations</h2>
            <ExplorationRows rows={data.recentExplorations} loading={loading} />
          </section>
        ) : null}

        {nav === "reports" ? (
          <section className="cc-panel">
            <p className="cc-empty">No reports</p>
          </section>
        ) : null}

        {nav === "settings" ? (
          <section className="cc-panel">
            <p className="cc-empty">{loading ? "—" : systemLabel(data.systemStatus)}</p>
          </section>
        ) : null}
      </main>
    </div>
  );
}
