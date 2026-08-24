import { useEffect, useRef } from "react";
import "./Backgrounds.css";

interface ArchiveFrame {
  z: number; // Depth 0 (far) to 1 (near)
  xRatio: number;
  yRatio: number;
  passId: string;
  timestamp: string;
  speed: number;
  rotation: number;
}

interface ChronoParticle {
  x: number;
  y: number;
  z: number;
  speed: number;
  size: number;
  alpha: number;
}

export default function HistoryBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    // Historical Archive Frames in temporal depth
    const frames: ArchiveFrame[] = [
      { z: 0.15, xRatio: 0.22, yRatio: 0.35, passId: "PASS #8912", timestamp: "2024-01-14 08:22 UTC", speed: 0.0006, rotation: -0.05 },
      { z: 0.38, xRatio: 0.72, yRatio: 0.28, passId: "PASS #8944", timestamp: "2024-02-02 11:45 UTC", speed: 0.0008, rotation: 0.04 },
      { z: 0.62, xRatio: 0.28, yRatio: 0.65, passId: "PASS #8998", timestamp: "2024-03-18 19:10 UTC", speed: 0.0005, rotation: -0.03 },
      { z: 0.84, xRatio: 0.78, yRatio: 0.72, passId: "PASS #9042", timestamp: "2024-04-09 22:04 UTC", speed: 0.0007, rotation: 0.06 },
    ];

    // Chrono Particles
    const particles: ChronoParticle[] = [];
    for (let i = 0; i < 45; i++) {
      particles.push({
        x: (Math.random() - 0.5) * width * 1.2,
        y: (Math.random() - 0.5) * height * 1.2,
        z: Math.random(),
        speed: 0.001 + Math.random() * 0.002,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.6 + 0.2,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Deep temporal purple/indigo cosmos background
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#080616");
      bgGrad.addColorStop(0.5, "#0b0922");
      bgGrad.addColorStop(1, "#050410");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const vanishingX = width * 0.5;
      const vanishingY = height * 0.45;

      // Draw Flowing Chronological Data Trails / Perspective Ribbons
      const numRibbons = 6;
      for (let i = 0; i < numRibbons; i++) {
        const angle = (i / numRibbons) * Math.PI * 2 + Math.sin(time * 0.1) * 0.05;
        const endX = vanishingX + Math.cos(angle) * Math.max(width, height) * 1.2;
        const endY = vanishingY + Math.sin(angle) * Math.max(width, height) * 1.2;

        const ribbonGrad = ctx.createLinearGradient(vanishingX, vanishingY, endX, endY);
        ribbonGrad.addColorStop(0, "rgba(138, 92, 245, 0)");
        ribbonGrad.addColorStop(0.5, "rgba(83, 198, 255, 0.12)");
        ribbonGrad.addColorStop(1, "rgba(34, 227, 106, 0.02)");

        ctx.beginPath();
        ctx.moveTo(vanishingX, vanishingY);
        ctx.lineTo(endX, endY);
        ctx.strokeStyle = ribbonGrad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Render Chronological Particles moving along depth axis
      for (const p of particles) {
        if (!reduceMotion) {
          p.z += p.speed;
          if (p.z > 1) p.z = 0;
        }

        const scale = p.z;
        const px = vanishingX + p.x * scale;
        const py = vanishingY + p.y * scale;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath();
          ctx.fillStyle = scale > 0.5 ? "rgba(83, 198, 255, " + p.alpha * scale + ")" : "rgba(138, 92, 245, " + p.alpha * scale + ")";
          ctx.arc(px, py, p.size * (0.5 + scale * 1.2), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Render Floating Observation Frames moving through temporal depth
      frames.sort((a, b) => a.z - b.z); // Render far frames first

      for (const frame of frames) {
        if (!reduceMotion) {
          frame.z += frame.speed;
          if (frame.z > 1) frame.z = 0.05;
        }

        const scale = 0.3 + frame.z * 0.85;
        const fx = frame.xRatio * width;
        const fy = frame.yRatio * height;
        const frameW = 200 * scale;
        const frameH = 130 * scale;
        const opacity = Math.sin(frame.z * Math.PI) * 0.7;

        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(frame.rotation);
        ctx.globalAlpha = opacity;

        // Frame Outer Wireframe
        ctx.strokeStyle = "rgba(83, 198, 255, 0.4)";
        ctx.lineWidth = 1;
        ctx.strokeRect(-frameW / 2, -frameH / 2, frameW, frameH);

        // Frame Fill (Translucent image placeholder wireframe)
        ctx.fillStyle = "rgba(138, 92, 245, 0.08)";
        ctx.fillRect(-frameW / 2, -frameH / 2, frameW, frameH);

        // Internal crosshair grid inside frame
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.beginPath();
        ctx.moveTo(-frameW / 2, 0);
        ctx.lineTo(frameW / 2, 0);
        ctx.moveTo(0, -frameH / 2);
        ctx.lineTo(0, frameH / 2);
        ctx.stroke();

        // Corner brackets
        const bSize = 8 * scale;
        ctx.strokeStyle = "#22e36a";
        ctx.lineWidth = 1.5;

        // Top Left
        ctx.beginPath();
        ctx.moveTo(-frameW / 2, -frameH / 2 + bSize);
        ctx.lineTo(-frameW / 2, -frameH / 2);
        ctx.lineTo(-frameW / 2 + bSize, -frameH / 2);
        ctx.stroke();

        // Bottom Right
        ctx.beginPath();
        ctx.moveTo(frameW / 2, frameH / 2 - bSize);
        ctx.lineTo(frameW / 2, frameH / 2);
        ctx.lineTo(frameW / 2 - bSize, frameH / 2);
        ctx.stroke();

        // Pass Label & Timestamp
        if (scale > 0.45) {
          ctx.font = `${Math.floor(10 * scale)}px monospace`;
          ctx.fillStyle = "rgba(83, 198, 255, 0.85)";
          ctx.fillText(frame.passId, -frameW / 2 + 6 * scale, -frameH / 2 + 16 * scale);
          ctx.font = `${Math.floor(8 * scale)}px monospace`;
          ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
          ctx.fillText(frame.timestamp, -frameW / 2 + 6 * scale, frameH / 2 - 8 * scale);
        }

        ctx.restore();
      }

      // Temporal Timeline Trace Axis
      ctx.beginPath();
      ctx.moveTo(vanishingX, vanishingY);
      ctx.lineTo(width * 0.1, height * 0.9);
      ctx.strokeStyle = "rgba(138, 92, 245, 0.25)";
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Status indicator
      ctx.font = "9px monospace";
      ctx.fillStyle = "rgba(138, 92, 245, 0.5)";
      ctx.fillText("TEMPORAL ARCHIVE: ACTIVE | CHRONO DEPTH: 100% | INDEX: HISTORICAL_PASSES", 24, height - 16);

      if (!reduceMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="sat-bg-container">
      <canvas ref={canvasRef} className="sat-bg-canvas" aria-hidden="true" />
      <div className="sat-bg-vignette" aria-hidden="true" />
    </div>
  );
}
