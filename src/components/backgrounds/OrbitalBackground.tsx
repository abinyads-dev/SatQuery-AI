import { useEffect, useRef } from "react";
import "./Backgrounds.css";

interface Satellite {
  orbitRadiusX: number;
  orbitRadiusY: number;
  tilt: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
  label: string;
  signalPhase: number;
}

interface TelemetryParticle {
  orbitIndex: number;
  angle: number;
  speed: number;
  size: number;
  alpha: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
}

export default function OrbitalBackground() {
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
      initStars();
    };
    window.addEventListener("resize", onResize);

    // Stars
    let stars: Star[] = [];
    const initStars = () => {
      stars = [];
      const count = Math.floor((width * height) / 3200);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.5 + 0.5,
          alpha: Math.random() * 0.7 + 0.2,
          twinkleSpeed: 0.005 + Math.random() * 0.015,
        });
      }
    };
    initStars();

    // Satellites and Orbital paths definition
    // Earth center positioned at bottom right offscreen to create majestic limb curvature
    const getEarthCenter = () => ({
      cx: width * 0.75,
      cy: height * 1.25,
      radius: Math.min(width, height) * 0.85,
    });

    const satellites: Satellite[] = [
      { orbitRadiusX: 1.12, orbitRadiusY: 0.42, tilt: -0.28, angle: 0.1, speed: 0.0004, size: 3, color: "#22e36a", label: "SAT-1 (LEO)", signalPhase: 0 },
      { orbitRadiusX: 1.28, orbitRadiusY: 0.48, tilt: -0.15, angle: 1.8, speed: 0.0003, size: 3.5, color: "#00d2ff", label: "SAT-2 (EOS)", signalPhase: 1.2 },
      { orbitRadiusX: 1.45, orbitRadiusY: 0.54, tilt: -0.35, angle: 3.4, speed: 0.00025, size: 2.8, color: "#8a5cf5", label: "SAT-3 (GEO)", signalPhase: 2.5 },
      { orbitRadiusX: 1.62, orbitRadiusY: 0.60, tilt: -0.1, angle: 4.9, speed: 0.00018, size: 3.2, color: "#38bdf8", label: "SAT-4 (SENTINEL)", signalPhase: 4.0 },
    ];

    const telemetryParticles: TelemetryParticle[] = [];
    for (let i = 0; i < 24; i++) {
      telemetryParticles.push({
        orbitIndex: i % satellites.length,
        angle: Math.random() * Math.PI * 2,
        speed: 0.0006 + Math.random() * 0.0008,
        size: Math.random() * 1.8 + 1,
        alpha: Math.random() * 0.6 + 0.3,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Deep space base gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#020712");
      bgGrad.addColorStop(0.5, "#040d1a");
      bgGrad.addColorStop(1, "#02050b");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Render stars
      for (const star of stars) {
        if (!reduceMotion) {
          star.alpha += Math.sin(time * star.twinkleSpeed * 10) * 0.005;
          star.alpha = Math.max(0.15, Math.min(0.85, star.alpha));
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(225, 240, 255, ${star.alpha})`;
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      const { cx, cy, radius } = getEarthCenter();

      // Earth curvature atmospheric glow
      const atmosphereGrad = ctx.createRadialGradient(cx, cy, radius * 0.94, cx, cy, radius * 1.25);
      atmosphereGrad.addColorStop(0, "rgba(34, 227, 106, 0.25)");
      atmosphereGrad.addColorStop(0.15, "rgba(0, 210, 255, 0.18)");
      atmosphereGrad.addColorStop(0.4, "rgba(20, 80, 160, 0.08)");
      atmosphereGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
      ctx.fillStyle = atmosphereGrad;
      ctx.fill();

      // Earth body silhouette curvature
      const earthGrad = ctx.createRadialGradient(cx - radius * 0.2, cy - radius * 0.2, 0, cx, cy, radius);
      earthGrad.addColorStop(0, "rgba(10, 30, 50, 0.95)");
      earthGrad.addColorStop(0.7, "rgba(4, 15, 28, 0.98)");
      earthGrad.addColorStop(0.98, "rgba(34, 227, 106, 0.4)");
      earthGrad.addColorStop(1, "rgba(0, 212, 255, 0.8)");

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = earthGrad;
      ctx.fill();

      // Curved horizon atmosphere rim line
      ctx.beginPath();
      ctx.arc(cx, cy, radius, Math.PI * 1.05, Math.PI * 1.65);
      ctx.strokeStyle = "rgba(0, 220, 255, 0.6)";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#00d2ff";
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Render Orbit Trajectories & Satellites
      satellites.forEach((sat, index) => {
        if (!reduceMotion) {
          sat.angle += sat.speed;
        }

        const rx = radius * sat.orbitRadiusX;
        const ry = radius * sat.orbitRadiusY;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sat.tilt);

        // Orbit Ring
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = index === 0 ? "rgba(34, 227, 106, 0.2)" : "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Satellite position on ellipse
        const sx = rx * Math.cos(sat.angle);
        const sy = ry * Math.sin(sat.angle);

        // Telemetry particles along this orbit
        for (const p of telemetryParticles) {
          if (p.orbitIndex === index) {
            if (!reduceMotion) p.angle += p.speed;
            const px = rx * Math.cos(p.angle);
            const py = ry * Math.sin(p.angle);
            ctx.beginPath();
            ctx.fillStyle = sat.color;
            ctx.globalAlpha = p.alpha * 0.7;
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
          }
        }

        // Draw Satellite Object
        ctx.save();
        ctx.translate(sx, sy);

        // Signal ping rings
        const pingRadius = (time * 15 + sat.signalPhase * 10) % 24;
        const pingAlpha = 1 - pingRadius / 24;
        ctx.beginPath();
        ctx.arc(0, 0, pingRadius, 0, Math.PI * 2);
        ctx.strokeStyle = sat.color;
        ctx.globalAlpha = pingAlpha * 0.4;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Satellite Core Glow
        ctx.beginPath();
        ctx.arc(0, 0, sat.size * 2, 0, Math.PI * 2);
        ctx.fillStyle = sat.color;
        ctx.globalAlpha = 0.25;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Satellite Body
        ctx.beginPath();
        ctx.arc(0, 0, sat.size, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        // Solar panels
        ctx.fillStyle = sat.color;
        ctx.fillRect(-sat.size * 2.5, -1, sat.size * 1.5, 2);
        ctx.fillRect(sat.size * 1, -1, sat.size * 1.5, 2);

        // Telemetry label
        ctx.font = "9px monospace";
        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.fillText(sat.label, 8, -6);

        ctx.restore();
        ctx.restore();
      });

      // Subtle atmospheric mission overlay particles
      const telemetryLineY = height * 0.88;
      ctx.beginPath();
      ctx.moveTo(30, telemetryLineY);
      ctx.lineTo(width - 30, telemetryLineY);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
      ctx.lineWidth = 1;
      ctx.stroke();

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
