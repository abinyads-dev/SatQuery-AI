import { useEffect, useRef } from "react";
import "./Backgrounds.css";

interface Marker {
  id: number;
  x: number;
  y: number;
  lat: string;
  lng: string;
  life: number;
  maxLife: number;
  type: "target" | "bounding" | "sensor";
}

interface TerrainContour {
  points: { x: number; y: number }[];
  level: number;
}

export default function ObservationBackground() {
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
      initContours();
    };
    window.addEventListener("resize", onResize);

    // Procedural terrain topographic contours
    let contours: TerrainContour[] = [];
    const initContours = () => {
      contours = [];
      const numLines = 14;
      for (let i = 0; i < numLines; i++) {
        const points = [];
        const baseY = (height / numLines) * i;
        const cols = 20;
        for (let j = 0; j <= cols; j++) {
          const x = (width / cols) * j;
          const y = baseY + Math.sin(j * 0.4 + i) * 35 + Math.cos(j * 0.2 - i * 0.5) * 20;
          points.push({ x, y });
        }
        contours.push({ points, level: i });
      }
    };
    initContours();

    // Active observation location markers
    let markers: Marker[] = [];
    let nextMarkerId = 1;

    const spawnMarker = () => {
      if (markers.length >= 6) return;
      const x = Math.random() * (width * 0.8) + width * 0.1;
      const y = Math.random() * (height * 0.8) + height * 0.1;
      const lat = (34.05 + (Math.random() - 0.5) * 10).toFixed(4);
      const lng = (-118.24 + (Math.random() - 0.5) * 10).toFixed(4);
      const types: ("target" | "bounding" | "sensor")[] = ["target", "bounding", "sensor"];
      const type = types[Math.floor(Math.random() * types.length)];
      const maxLife = 180 + Math.random() * 220;

      markers.push({
        id: nextMarkerId++,
        x,
        y,
        lat: `${lat}° N`,
        lng: `${lng}° W`,
        life: 0,
        maxLife,
        type,
      });
    };

    let scanY = 0;
    let scanSpeed = 1.2;
    let radarAngle = 0;
    let gridOffset = 0;
    let frameCount = 0;

    const render = () => {
      frameCount++;
      ctx.clearRect(0, 0, width, height);

      // Observation environment background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, "#030c14");
      bgGrad.addColorStop(0.5, "#061522");
      bgGrad.addColorStop(1, "#030910");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw active coordinate grid with motion
      if (!reduceMotion) gridOffset = (gridOffset + 0.2) % 40;
      ctx.strokeStyle = "rgba(0, 240, 255, 0.04)";
      ctx.lineWidth = 1;

      for (let x = gridOffset; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = gridOffset; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw Topographic / Remote-Sensing Contours
      for (const contour of contours) {
        ctx.beginPath();
        ctx.moveTo(contour.points[0].x, contour.points[0].y);
        for (let i = 1; i < contour.points.length; i++) {
          const xc = (contour.points[i].x + contour.points[i - 1].x) / 2;
          const yc = (contour.points[i].y + contour.points[i - 1].y) / 2;
          ctx.quadraticCurveTo(contour.points[i - 1].x, contour.points[i - 1].y, xc, yc);
        }
        ctx.strokeStyle = "rgba(0, 210, 255, 0.07)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw Sweeping Satellite Observation Beam (Radar Cone from Top Center)
      const sensorFocusX = width * 0.5;
      const sensorFocusY = -50;
      if (!reduceMotion) radarAngle += 0.008;

      const beamAngleWidth = Math.PI * 0.35;
      const currentSweepAngle = Math.sin(radarAngle) * 0.4;
      const startAngle = Math.PI / 2 + currentSweepAngle - beamAngleWidth / 2;
      const endAngle = Math.PI / 2 + currentSweepAngle + beamAngleWidth / 2;

      const beamGrad = ctx.createRadialGradient(
        sensorFocusX,
        sensorFocusY,
        50,
        sensorFocusX,
        sensorFocusY,
        Math.max(width, height) * 1.2
      );
      beamGrad.addColorStop(0, "rgba(0, 240, 255, 0.15)");
      beamGrad.addColorStop(0.5, "rgba(34, 227, 106, 0.06)");
      beamGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sensorFocusX, sensorFocusY);
      ctx.arc(sensorFocusX, sensorFocusY, Math.max(width, height) * 1.2, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();
      ctx.restore();

      // Horizontal Geospatial Laser Scan Line with Phosphor Trail
      if (!reduceMotion) {
        scanY += scanSpeed;
        if (scanY > height) scanY = 0;
      }

      const scanTrailGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY);
      scanTrailGrad.addColorStop(0, "rgba(34, 227, 106, 0)");
      scanTrailGrad.addColorStop(0.7, "rgba(34, 227, 106, 0.05)");
      scanTrailGrad.addColorStop(1, "rgba(34, 227, 106, 0.22)");

      ctx.fillStyle = scanTrailGrad;
      ctx.fillRect(0, scanY - 60, width, 60);

      // Core Scan Laser Line
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(width, scanY);
      ctx.strokeStyle = "#22e36a";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "#22e36a";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Spawn and Render Active Location Markers
      if (frameCount % 90 === 0) spawnMarker();

      markers = markers.filter((m) => {
        m.life++;
        return m.life < m.maxLife;
      });

      for (const m of markers) {
        const progress = m.life / m.maxLife;
        const opacity = Math.sin(progress * Math.PI) * 0.85;

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.strokeStyle = m.type === "target" ? "#22e36a" : "#00f0ff";
        ctx.fillStyle = ctx.strokeStyle;

        // Reticle / Bounding box
        ctx.lineWidth = 1;
        const boxSize = 18;
        ctx.strokeRect(m.x - boxSize / 2, m.y - boxSize / 2, boxSize, boxSize);

        // Corner ticks
        const tLen = 4;
        ctx.beginPath();
        ctx.moveTo(m.x - boxSize / 2 - 3, m.y - boxSize / 2);
        ctx.lineTo(m.x - boxSize / 2 - 3 + tLen, m.y - boxSize / 2);
        ctx.stroke();

        // Center dot
        ctx.beginPath();
        ctx.arc(m.x, m.y, 2, 0, Math.PI * 2);
        ctx.fill();

        // Coordinates tag
        ctx.font = "9px monospace";
        ctx.fillText(`${m.lat} ${m.lng}`, m.x + boxSize / 2 + 6, m.y + 3);

        ctx.restore();
      }

      // Remote sensing spectral telemetry stream along bottom edge
      ctx.font = "9px monospace";
      ctx.fillStyle = "rgba(0, 240, 255, 0.4)";
      ctx.fillText(`SENSOR STATUS: ACTIVE SCAN | BAND: SPECTRAL SWIR-2 | FOV: 185KM | SCAN_POS: ${Math.round(scanY)}px`, 24, height - 16);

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
      <div className="sat-bg-grid-overlay" aria-hidden="true" />
      <div className="sat-bg-vignette" aria-hidden="true" />
    </div>
  );
}
