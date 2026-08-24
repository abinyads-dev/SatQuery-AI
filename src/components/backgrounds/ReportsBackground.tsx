import { useEffect, useRef } from "react";
import "./Backgrounds.css";

interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  connections: number[];
  pulse: number;
}

interface IlluminationWave {
  x: number;
  speed: number;
  width: number;
}

export default function ReportsBackground() {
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
      initNetwork();
    };
    window.addEventListener("resize", onResize);

    // Analytical Intelligence Network Nodes
    let nodes: NetworkNode[] = [];
    const initNetwork = () => {
      nodes = [];
      const nodeCount = 18;
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * (width * 0.85) + width * 0.08,
          y: Math.random() * (height * 0.85) + height * 0.08,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          radius: Math.random() * 2.5 + 2,
          connections: [],
          pulse: Math.random() * Math.PI * 2,
        });
      }

      // Pre-connect nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 220 && nodes[i].connections.length < 3) {
            nodes[i].connections.push(j);
          }
        }
      }
    };
    initNetwork();

    const wave: IlluminationWave = {
      x: -200,
      speed: 1.8,
      width: 320,
    };

    let waveTimer = 0;

    const render = () => {
      waveTimer += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Geospatial intelligence background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#030f14");
      bgGrad.addColorStop(0.5, "#061820");
      bgGrad.addColorStop(1, "#02090e");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Holographic Geographic Coordinate Lines (Isometric / Diagonal grid)
      ctx.strokeStyle = "rgba(95, 219, 187, 0.04)";
      ctx.lineWidth = 1;
      const diagSpacing = 60;

      for (let x = -height; x < width + height; x += diagSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height * 0.6, height);
        ctx.stroke();
      }

      for (let y = 0; y < height + width; y += diagSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y - width * 0.6);
        ctx.stroke();
      }

      // Floating Holographic Topographic Contour Maps
      const drawHoloContour = (centerX: number, centerY: number, scaleX: number, scaleY: number) => {
        ctx.save();
        ctx.translate(centerX, centerY);
        const layers = 5;
        for (let l = 1; l <= layers; l++) {
          const rX = l * 45 * scaleX;
          const rY = l * 25 * scaleY;
          ctx.beginPath();
          ctx.ellipse(0, 0, rX, rY, Math.PI * 0.15, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(95, 219, 187, ${0.12 - l * 0.02})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      };

      drawHoloContour(width * 0.3, height * 0.45, 1.2, 1.0);
      drawHoloContour(width * 0.72, height * 0.6, 1.0, 1.1);

      // Illumination Wave passing across geographic structures
      if (!reduceMotion) {
        wave.x += wave.speed;
        if (wave.x > width + wave.width) wave.x = -wave.width * 2;
      }

      const illuminationGrad = ctx.createLinearGradient(wave.x, 0, wave.x + wave.width, 0);
      illuminationGrad.addColorStop(0, "rgba(95, 219, 187, 0)");
      illuminationGrad.addColorStop(0.5, "rgba(95, 219, 187, 0.08)");
      illuminationGrad.addColorStop(1, "rgba(95, 219, 187, 0)");

      ctx.fillStyle = illuminationGrad;
      ctx.fillRect(0, 0, width, height);

      // Render Network Nodes & Analytical Graph Vectors
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        if (!reduceMotion) {
          node.x += node.vx;
          node.y += node.vy;
          node.pulse += 0.03;

          // Bounce off boundary padding
          if (node.x < width * 0.05 || node.x > width * 0.95) node.vx *= -1;
          if (node.y < height * 0.05 || node.y > height * 0.95) node.vy *= -1;
        }

        // Draw connections
        for (const targetIdx of node.connections) {
          const target = nodes[targetIdx];
          if (!target) continue;

          const dx = target.x - node.x;
          const dy = target.y - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 260) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(target.x, target.y);
            ctx.strokeStyle = `rgba(34, 227, 106, ${0.2 * (1 - dist / 260)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Data Pulse along edge
            if (!reduceMotion) {
              const pulsePos = (waveTimer * 0.6 + i * 0.3) % 1;
              const px = node.x + dx * pulsePos;
              const py = node.y + dy * pulsePos;

              ctx.beginPath();
              ctx.arc(px, py, 1.8, 0, Math.PI * 2);
              ctx.fillStyle = "#22e36a";
              ctx.fill();
            }
          }
        }

        // Draw Node Point
        const pulseScale = 1 + Math.sin(node.pulse) * 0.25;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * pulseScale, 0, Math.PI * 2);
        ctx.fillStyle = "#5fdbbb";
        ctx.shadowColor = "#5fdbbb";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Outer ring around nodes
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 2.5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(95, 219, 187, 0.25)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Telemetry readouts
      ctx.font = "9px monospace";
      ctx.fillStyle = "rgba(95, 219, 187, 0.45)";
      ctx.fillText("GEOSPATIAL INTELLIGENCE MATRIX: SYNTHESIZING | NETWORK NODES: 18 | LAYER: TOPOGRAPHIC_ANALYTICS", 24, height - 16);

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
