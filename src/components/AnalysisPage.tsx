import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import ObservationBackground from "./backgrounds/ObservationBackground";
import "./AnalysisPage.css";

const SUGGESTIONS = [
  "Compare this area with another image",
  "Find changes in this region",
  "Explain what I am seeing",
] as const;

export default function AnalysisPage({ onBack }: { onBack?: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [prompt, setPrompt] = useState("");

  function takeFile(file?: File) {
    if (!file) return;
    const ok = /image\/(png|jpeg)/.test(file.type) || /\.(png|jpe?g)$/i.test(file.name);
    if (!ok) return;
    setFileName(file.name);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    takeFile(event.target.files?.[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    takeFile(event.dataTransfer.files?.[0]);
  }

  return (
    <main className="analysis">
      <ObservationBackground />
      <button type="button" className="analysis-brand" onClick={() => onBack?.()}>
        SATQUERY <span>AI</span>
      </button>

      <div className="analysis-body">
        <h1 className="analysis-title">ANALYZE SATELLITE IMAGERY</h1>
        <p className="analysis-lead">Explore what's happening in your image.</p>

        <div
          className="analysis-upload"
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
        >
          <p className="analysis-upload-title">Upload a satellite image</p>
          <p className="analysis-upload-help">Not sure what to upload? Don't worry — we'll guide you.</p>
          <input
            ref={fileRef}
            className="analysis-file"
            type="file"
            accept="image/png,image/jpeg,.png,.jpg,.jpeg"
            onChange={onFileChange}
          />
          <button type="button" className="analysis-choose" onClick={() => fileRef.current?.click()}>
            CHOOSE IMAGE
          </button>
          <p className="analysis-formats">{fileName || "PNG, JPG or JPEG"}</p>
        </div>

        <p className="analysis-label">Not sure what to analyze?</p>
        <div className="analysis-chips">
          {SUGGESTIONS.map((text) => (
            <button key={text} type="button" className="analysis-chip" onClick={() => setPrompt(text)}>
              {text}
            </button>
          ))}
        </div>

        <label className="analysis-label" htmlFor="analysis-prompt">
          What would you like to understand?
        </label>
        <textarea
          id="analysis-prompt"
          className="analysis-input"
          rows={5}
          placeholder="Tell us what you want to know about this image..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
        />
        <p className="analysis-example">
          Example: Compare this area with another image and explain what changed.
        </p>

        <button type="button" className="analysis-submit">
          ANALYZE IMAGE
        </button>
      </div>
    </main>
  );
}
