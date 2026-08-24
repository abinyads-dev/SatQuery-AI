import { useEffect, useRef } from "react";
import "./Backgrounds.css";

interface DriftStar {
  x: number;
  y: number;
  size: number;
  alpha: number;
  speed: number;
}

interface SoftParticle {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  vx: number;
  vy: number;
}

interface StatusIndicator {
  x: number;
  y: number;
  label: string;
  phase: number;
}

export default function SettingsBackground() {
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
      initParticles();
    };
    window.addEventListener("resize", onResize);

    // Slowly Drifting Stars
    let stars: DriftStar[] = [];
    const initStars = () => {
      stars = [];
      const count = Math.floor((width * height) / 4500);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.4 + 0.4,
          alpha: Math.random() * 0.5 + 0.15,
          speed: 0.05 + Math.random() * 0.15,
        });
      }
    };
    initStars();

    // Soft Ambient Atmospheric Dust Particles
    let particles: SoftParticle[] = [];
    const initParticles = () => {
      particles = [];
      for (let i = 0; i < 20; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 12 + 6,
          alpha: Math.random() * 0.06 + 0.02,
          vx: (Math.random() - 0.5) * 0.1,
          vy: (Math.random() - 0.5) * 0.1,
        });
      }
    };
    initParticles();

    // Restrained Telemetry Status Indicators in far background
    const indicators: StatusIndicator[] = [
      { x: width * 0.82, y: height * 0.18, label: "SYS_PWR: NOMINAL", phase: 0 },
      { x: width * 0.88, y: height * 0.22, label: "COMMS: ENCRYPTED", phase: 1.5 },
      { x: width * 0.15, y: height * 0.82, label: "SUBROUTINE: STANDBY", phase: 3.1 },
    ];

    let time = 0;

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Deep space calm obsidian gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#03060c");
      bgGrad.addColorStop(0.5, "#060b14");
      bgGrad.addColorStop(1, "#020408");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle Spacecraft Hull Structural Geometry (Quiet framing lines)
      ctx.strokeStyle = "rgba(142, 180, 255, 0.04)";
      ctx.lineWidth = 1;

      // Outer panel frame inset
      const padX = 40;
      const padY = 30;
      const bracketLen = 24;

      // Corner brackets (Top-Left, Top-Right, Bottom-Left, Bottom-Right)
      // TL
      ctx.beginPath();
      ctx.moveTo(padX, padY + bracketLen);
      ctx.lineTo(padX, padY);
      ctx.lineTo(padX + bracketLen, padY);
      ctx.stroke();

      // TR
      ctx.beginPath();
      ctx.moveTo(width - padX, padY + bracketLen);
      ctx.lineTo(width - padX, padY);
      ctx.lineTo(width - padX - bracketLen, padY);
      ctx.stroke();

      // BL
      ctx.beginPath();
      ctx.moveTo(padX, height - padY - bracketLen);
      ctx.lineTo(padX, height - padY);
      ctx.lineTo(padX + bracketLen, height - padY);
      ctx.stroke();

      // BR
      ctx.beginPath();
      ctx.moveTo(width - padX, height - padY - bracketLen);
      ctx.lineTo(width - padX, height - padY);
      ctx.lineTo(width - padX - bracketLen, height - padY);
      ctx.stroke();

      // Render Drifting Stars
      for (const star of stars) {
        if (!reduceMotion) {
          star.x -= star.speed;
          if (star.x < 0) star.x = width;
        }

        ctx.beginPath();
        ctx.fillStyle = `rgba(220, 235, 255, ${star.alpha})`;
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render Soft Floating Atmospheric Particles
      for (const p of particles) {
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        const pGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        pGrad.addColorStop(0, `rgba(142, 180, 255, ${p.alpha * 1.5})`);
        pGrad.addColorStop(1, "rgba(142, 180, 255, 0)");

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = pGrad;
        ctx.fill();
      }

      // Very Gentle Large-Scale Orbital Arc in distant background
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 2.2, height * 1.6, Math.PI * 1.25, Math.PI * 1.75);
      ctx.strokeStyle = "rgba(142, 180, 255, 0.05)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Restrained Telemetry Status Indicators
      for (const ind of indicators) {
        const pulse = Math.sin(time * 2 + ind.phase) * 0.5 + 0.5;
        const alpha = 0.3 + pulse * 0.4;

        ctx.beginPath();
        ctx.arc(ind.x, ind.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 227, 106, ${alpha})`;
        ctx.fill();

        ctx.font = "9px monospace";
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.fillText(ind.label, ind.x + 10, ind.y + 3);
      }

      // Bottom telemetry bar
      ctx.font = "9px monospace";
      ctx.fillStyle = "rgba(142, 180, 255, 0.3)";
      ctx.fillText("CONTROL PANEL: QUIET MODE | ORBITAL SYNC: SECURE | STATION ENVIRONMENT: NOMINAL", 24, height - 16);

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
