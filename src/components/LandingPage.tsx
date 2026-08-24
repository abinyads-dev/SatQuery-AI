import "./LandingPage.css";

export default function LandingPage({ onStartAnalysis }: { onStartAnalysis?: () => void }) {
  return (
    <main className="landing">
      <div className="landing-copy">
        <h1 className="landing-title">
          SATQUERY <span>AI</span>
        </h1>
        <p className="landing-desc">Ask questions about satellite imagery and understand what changed.</p>
        <button type="button" className="landing-cta" onClick={() => onStartAnalysis?.()}>
          ENTER COMMAND CENTER
        </button>
      </div>
    </main>
  );
}
