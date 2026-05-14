import React, { useEffect, useRef } from "react";
import { Timegroup, Text, Image } from "@editframe/react";

// 3D Math Utilities

function rotX(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}
function rotY(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
function rotZ(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
}
function project(p: [number, number, number], fov: number, cx: number, cy: number): [number, number, number] {
  const dist = 900;
  const z = p[2] + dist;
  return [cx + (fov * p[0]) / z, cy + (fov * p[1]) / z, p[2]];
}

// Scene 1 (9s): Retro CRT Boot Screen
const SceneBoot = () => {
  const tgRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const tg = tgRef.current as any;
    const canvas = canvasRef.current;
    if (!tg || !canvas) return;

    tg.initializer = (instance: any) => {
      const ctx = canvas.getContext("2d")!;
      canvas.width = 1920;
      canvas.height = 1080;

      const LINES = [
        "SHADER OS  v1.02.0",
        "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
        "CPU ........ Creative Engine       [ OK ]",
        "MEM ........ 64GB VRAM Allocated   [ OK ]",
        "INIT ....... WebGL 2.0 Renderer    [ OK ]",
        "LOAD ....... Three.js Runtime      [ OK ]",
        "LOAD ....... GLSL Shader Pack      [ OK ]",
        "LOAD ....... AI Inference Module   [ OK ]",
        "BOOT ....... Interactive 3D Layer  [ OK ]",
        "",
        "  A Creative Development Studio",
        "  Plugged into the Future.",
        "",
        "  Press any key to explore  >",
      ];
      const TOTAL_CHARS = LINES.join("").length;

      instance.addFrameTask((info: any) => {
        const { ownCurrentTimeMs, durationMs } = info;
        const p = ownCurrentTimeMs / durationMs;

        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, 1920, 1080);

        for (let y = 0; y < 1080; y += 4) {
          ctx.fillStyle = "rgba(0,0,0,0.22)";
          ctx.fillRect(0, y, 1920, 2);
        }

        const glitchX = p < 0.06 ? (Math.random() - 0.5) * 18 : 0;
        const revealed = Math.floor(p * TOTAL_CHARS * 1.12);
        let charCount = 0;

        LINES.forEach((line, i) => {
          let vis = "";
          for (let c = 0; c < line.length; c++) {
            if (charCount < revealed) { vis += line[c]; charCount++; }
            else charCount++;
          }
          const isTitle = i === 0;
          const isTagline = i === 10 || i === 11;
          ctx.font = isTitle ? "bold 36px 'Courier New', monospace" : "bold 27px 'Courier New', monospace";
          ctx.shadowColor = isTagline ? "#fcf9f3" : "#39ff14";
          ctx.shadowBlur = isTitle ? 22 : isTagline ? 12 : 10;
          ctx.fillStyle = isTagline ? "#fcf9f3" : "#39ff14";
          ctx.fillText(vis, 420 + glitchX, 235 + i * 54);
        });

        if (Math.floor(ownCurrentTimeMs / 440) % 2 === 0 && p > 0.68) {
          ctx.fillStyle = "#39ff14";
          ctx.shadowColor = "#39ff14";
          ctx.shadowBlur = 18;
          ctx.font = "bold 27px 'Courier New', monospace";
          const lastW = ctx.measureText(LINES[LINES.length - 1]).width;
          ctx.fillRect(420 + lastW + 8, 235 + (LINES.length - 1) * 54 - 24, 18, 28);
        }

        const vg = ctx.createRadialGradient(960, 540, 260, 960, 540, 1060);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(1, "rgba(0,0,0,0.82)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, 1920, 1080);
      });
    };
  }, []);

  return (
    <Timegroup
      ref={tgRef}
      mode="fixed"
      duration="9s"
      className="absolute w-full h-full"
      style={{ animation: "1.5s glitch-out var(--ef-transition-out-start) both" }}
    >
      <canvas ref={canvasRef} width={1920} height={1080} className="absolute inset-0 w-full h-full" />
    </Timegroup>
  );
};

// Scene 2 (10s): 3D Wireframe Sphere — Tagline reveal
const SceneSphere = () => {
  const tgRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const tg = tgRef.current as any;
    const canvas = canvasRef.current;
    if (!tg || !canvas) return;

    tg.initializer = (instance: any) => {
      const ctx = canvas.getContext("2d")!;
      canvas.width = 1920;
      canvas.height = 1080;
      const R = 340, SEGS = 18, CX = 1420, CY = 540;

      instance.addFrameTask((info: any) => {
        const { ownCurrentTimeMs, durationMs } = info;
        const t = ownCurrentTimeMs / 1000;
        const p = ownCurrentTimeMs / durationMs;
        const alpha = Math.min(p * 3.5, 1);

        ctx.clearRect(0, 0, 1920, 1080);

        for (let i = 0; i <= SEGS; i++) {
          const theta = (i / SEGS) * Math.PI;
          const r = R * Math.sin(theta);
          const baseY = -R * Math.cos(theta);
          const pts: [number, number, number][] = [];
          for (let j = 0; j <= SEGS * 2; j++) {
            const phi = (j / (SEGS * 2)) * Math.PI * 2;
            let pt: [number, number, number] = [r * Math.cos(phi), baseY, r * Math.sin(phi)];
            pt = rotY(pt, t * 0.42);
            pt = rotX(pt, Math.sin(t * 0.2) * 0.28);
            pts.push(project(pt, 800, CX, CY));
          }
          ctx.beginPath();
          pts.forEach((pp, idx) => idx === 0 ? ctx.moveTo(pp[0], pp[1]) : ctx.lineTo(pp[0], pp[1]));
          const d = (pts[0][2] + R) / (2 * R);
          ctx.strokeStyle = `rgba(57,255,20,${alpha * (0.12 + d * 0.55)})`;
          ctx.lineWidth = 0.8 + d * 0.9;
          ctx.stroke();
        }

        for (let j = 0; j < SEGS * 2; j++) {
          const phi = (j / (SEGS * 2)) * Math.PI * 2;
          const pts: [number, number, number][] = [];
          for (let i = 0; i <= SEGS; i++) {
            const theta = (i / SEGS) * Math.PI;
            let pt: [number, number, number] = [R * Math.sin(theta) * Math.cos(phi), -R * Math.cos(theta), R * Math.sin(theta) * Math.sin(phi)];
            pt = rotY(pt, t * 0.42);
            pt = rotX(pt, Math.sin(t * 0.2) * 0.28);
            pts.push(project(pt, 800, CX, CY));
          }
          ctx.beginPath();
          pts.forEach((pp, idx) => idx === 0 ? ctx.moveTo(pp[0], pp[1]) : ctx.lineTo(pp[0], pp[1]));
          const d = (pts[Math.floor(SEGS / 2)][2] + R) / (2 * R);
          ctx.strokeStyle = `rgba(57,255,20,${alpha * (0.08 + d * 0.35)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        const da = t * 1.7;
        let dot: [number, number, number] = [R * Math.cos(da), -80, R * Math.sin(da)];
        dot = rotY(dot, t * 0.42);
        dot = rotX(dot, Math.sin(t * 0.2) * 0.28);
        const dp = project(dot, 800, CX, CY);
        const glow = ctx.createRadialGradient(dp[0], dp[1], 0, dp[0], dp[1], 22);
        glow.addColorStop(0, `rgba(57,255,20,${alpha})`);
        glow.addColorStop(1, "rgba(57,255,20,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(dp[0], dp[1], 22, 0, Math.PI * 2);
        ctx.fill();
      });
    };
  }, []);

  return (
    <Timegroup
      ref={tgRef}
      mode="fixed"
      duration="10s"
      className="absolute w-full h-full bg-black"
      style={{ animation: "1.5s fade-in both, 1.5s fade-out var(--ef-transition-out-start) both" }}
    >
      <Image src="/assets/shader-bg-dark.jpg" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.16 }} />
      <canvas ref={canvasRef} width={1920} height={1080} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 flex items-center">
        <div className="flex flex-col gap-8 pl-20" style={{ width: "820px" }}>
          <Text
            duration="6s"
            className="text-[#fcf9f3] font-bold leading-[1.1]"
            split="word"
            style={{
              fontFamily: "'STIX Two Text', Georgia, serif",
              fontSize: "76px",
              animation: "0.7s word-in both",
              animationDelay: "calc(0.5s + var(--ef-word-index) * 120ms)",
            }}
          >
            A Creative Development Studio, Plugged into the Future.
          </Text>
          <Text
            duration="4s"
            className="text-[#39ff14] uppercase tracking-[0.28em]"
            style={{ fontFamily: "'Courier New', monospace", fontSize: "22px", animation: "1s fade-in 4.2s both" }}
          >
            shader.se — Norrköping, Sweden
          </Text>
        </div>
      </div>
    </Timegroup>
  );
};

// Scene 3 (12s): Services — image bg + animated service rows
const SceneServices = () => (
  <Timegroup
    mode="fixed"
    duration="12s"
    className="absolute w-full h-full bg-black"
    style={{ animation: "1.5s slide-wipe-in both, 1.5s fade-out var(--ef-transition-out-start) both" }}
  >
    <Image src="/assets/shader-bg-code.jpg" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.12, filter: "saturate(0) brightness(0.7)" }} />
    <div className="absolute left-0 top-0 bottom-0" style={{ width: "3px", background: "#39ff14", animation: "0.5s grow-down both" }} />
    <div className="absolute inset-0 flex flex-col justify-center pl-24 pr-16">
      <Text duration="10s" className="text-[#fcf9f3]/40 tracking-[0.4em] uppercase mb-10" style={{ fontFamily: "'Courier New', monospace", fontSize: "18px", animation: "0.8s fade-in 0.4s both" }}>
        What Shader Builds
      </Text>

      <div className="flex items-center gap-8 py-10 border-b border-white/10" style={{ animation: "0.9s slide-from-left 0.6s both" }}>
        <span style={{ fontFamily: "'Courier New', monospace", fontSize: "20px", color: "#39ff14", fontWeight: "bold", width: "56px", textAlign: "right", flexShrink: 0 }}>01</span>
        <div style={{ width: "1px", height: "48px", background: "rgba(57,255,20,0.4)", flexShrink: 0 }} />
        <Text duration="10s" className="text-[#fcf9f3] font-bold flex-1" style={{ fontFamily: "'STIX Two Text', serif", fontSize: "68px" }}>Interactive 3D</Text>
        <Text duration="10s" className="shrink-0" style={{ fontFamily: "'Courier New', monospace", fontSize: "20px", color: "rgba(57,255,20,0.6)" }}>WebGL · Three.js · GLSL</Text>
      </div>

      <div className="flex items-center gap-8 py-10 border-b border-white/10" style={{ animation: "0.9s slide-from-left 2.1s both" }}>
        <span style={{ fontFamily: "'Courier New', monospace", fontSize: "20px", color: "#39ff14", fontWeight: "bold", width: "56px", textAlign: "right", flexShrink: 0 }}>02</span>
        <div style={{ width: "1px", height: "48px", background: "rgba(57,255,20,0.4)", flexShrink: 0 }} />
        <Text duration="10s" className="text-[#fcf9f3] font-bold flex-1" style={{ fontFamily: "'STIX Two Text', serif", fontSize: "68px" }}>AI Solutions</Text>
        <Text duration="10s" className="shrink-0" style={{ fontFamily: "'Courier New', monospace", fontSize: "20px", color: "rgba(57,255,20,0.6)" }}>Generative · Real-time · On-brand</Text>
      </div>

      <div className="flex items-center gap-8 py-10" style={{ animation: "0.9s slide-from-left 3.6s both" }}>
        <span style={{ fontFamily: "'Courier New', monospace", fontSize: "20px", color: "#39ff14", fontWeight: "bold", width: "56px", textAlign: "right", flexShrink: 0 }}>03</span>
        <div style={{ width: "1px", height: "48px", background: "rgba(57,255,20,0.4)", flexShrink: 0 }} />
        <Text duration="10s" className="text-[#fcf9f3] font-bold flex-1" style={{ fontFamily: "'STIX Two Text', serif", fontSize: "68px" }}>WebGL Experiments</Text>
        <Text duration="10s" className="shrink-0" style={{ fontFamily: "'Courier New', monospace", fontSize: "20px", color: "rgba(57,255,20,0.6)" }}>Pixel-level · Renderer-authored</Text>
      </div>
    </div>
  </Timegroup>
);

// Scene 4 (10s): 3D Torus — particle field + tagline
const SceneTorus = () => {
  const tgRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const tg = tgRef.current as any;
    const canvas = canvasRef.current;
    if (!tg || !canvas) return;

    tg.initializer = (instance: any) => {
      const ctx = canvas.getContext("2d")!;
      canvas.width = 1920;
      canvas.height = 1080;
      const R1 = 280, R2 = 110, STEPS = 36;

      instance.addFrameTask((info: any) => {
        const { ownCurrentTimeMs, durationMs } = info;
        const t = ownCurrentTimeMs / 1000;
        const p = ownCurrentTimeMs / durationMs;
        const alpha = Math.min(p * 2.5, 1) * Math.min((1 - p) * 5, 1);

        ctx.clearRect(0, 0, 1920, 1080);

        type TorusPt = { sx: number; sy: number; sz: number; b: number };
        const pts: TorusPt[] = [];
        for (let i = 0; i < STEPS; i++) {
          const u = (i / STEPS) * Math.PI * 2;
          for (let j = 0; j < STEPS; j++) {
            const v = (j / STEPS) * Math.PI * 2;
            let pt: [number, number, number] = [
              (R1 + R2 * Math.cos(v)) * Math.cos(u),
              R2 * Math.sin(v),
              (R1 + R2 * Math.cos(v)) * Math.sin(u),
            ];
            pt = rotX(pt, t * 0.28);
            pt = rotY(pt, t * 0.4);
            pt = rotZ(pt, t * 0.11);
            const sp = project(pt, 800, 960, 400);
            pts.push({ sx: sp[0], sy: sp[1], sz: pt[2], b: (pt[2] + R1 + R2) / (2 * (R1 + R2)) });
          }
        }
        pts.sort((a, b) => a.sz - b.sz);

        pts.forEach((pt) => {
          const size = 3 + pt.b * 6;
          const a = alpha * (0.4 + pt.b * 0.6);
          const g = ctx.createRadialGradient(pt.sx, pt.sy, 0, pt.sx, pt.sy, size * 2.8);
          g.addColorStop(0, `rgba(57,255,20,${a})`);
          g.addColorStop(1, "rgba(57,255,20,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, size * 2.8, 0, Math.PI * 2);
          ctx.fill();
        });

        for (let k = 0; k < 180; k++) {
          const seed = k * 0.618;
          const ang = seed * Math.PI * 2 * 14;
          const dist = 80 + (seed % 1) * 920;
          const bx = 960 + Math.cos(ang + t * 0.07) * dist;
          const by = 400 + Math.sin(ang * 0.65 + t * 0.05) * dist * 0.5;
          const a = alpha * 0.13 * (1 - dist / 1000);
          ctx.fillStyle = `rgba(57,255,20,${a})`;
          ctx.beginPath();
          ctx.arc(bx, by, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };
  }, []);

  return (
    <Timegroup
      ref={tgRef}
      mode="fixed"
      duration="10s"
      className="absolute w-full h-full bg-black"
      style={{ animation: "1.5s fade-in both, 1.5s fade-out var(--ef-transition-out-start) both" }}
    >
      <Image src="/assets/shader-bg-abstract.jpg" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.07 }} />
      <canvas ref={canvasRef} width={1920} height={1080} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-28">
        <Text
          duration="5s"
          className="text-[#fcf9f3] font-bold text-center leading-tight"
          split="word"
          style={{
            fontFamily: "'STIX Two Text', serif",
            fontSize: "90px",
            animation: "0.9s word-in both",
            animationDelay: "calc(1.4s + var(--ef-word-index) * 130ms)",
            textShadow: "0 0 80px rgba(0,0,0,1), 0 0 160px rgba(0,0,0,0.8)",
          }}
        >
          Bold brands. Every screen.
        </Text>
      </div>
    </Timegroup>
  );
};

// Scene 5 (11s): Split-screen — code left, 3D right
const SceneSplit = () => (
  <Timegroup
    mode="fixed"
    duration="11s"
    className="absolute w-full h-full bg-black flex items-stretch"
    style={{ animation: "1.5s scale-in both, 1.5s fade-out var(--ef-transition-out-start) both" }}
  >
    <div className="relative overflow-hidden" style={{ width: "50%" }}>
      <Image src="/assets/shader-bg-code.jpg" className="absolute inset-0 w-full h-full object-cover" style={{ animation: "11s ken-burns-left both", filter: "saturate(0.3) brightness(0.5)" }} />
      <div className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-0 flex flex-col justify-center pl-16 pr-8">
        <Text
          duration="9s"
          className="opacity-90"
          style={{ fontFamily: "'Courier New', monospace", fontSize: "21px", color: "#39ff14", lineHeight: "1.7", whiteSpace: "pre", animation: "1s fade-in 0.5s both" }}
        >{"// ShaderMaterial\nconst geometry = new THREE\n  .SphereGeometry(1, 64, 64);\n\nconst material = new THREE\n  .ShaderMaterial({\n    uniforms: {\n      time:  { value: 0 },\n      color: {\n        value: new THREE\n          .Color(0x39ff14)\n      }\n    },\n    vertexShader: glsl`\n      varying vec3 vNormal;\n      void main() {\n        vNormal = normal;\n        gl_Position =\n          projectionMatrix\n          * modelViewMatrix\n          * vec4(position,1.0);\n      }\n    `,\n  });\n\nrenderer.setAnimationLoop(\n  () => renderer.render(scene, cam)\n);"}</Text>
      </div>
    </div>

    <div className="relative shrink-0 z-10" style={{ width: "1px", background: "#39ff14", boxShadow: "0 0 24px #39ff14", animation: "0.7s grow-down both" }} />

    <div className="relative overflow-hidden" style={{ width: "50%" }}>
      <Image src="/assets/shader-bg-3d.jpg" className="absolute inset-0 w-full h-full object-cover" style={{ animation: "11s ken-burns-right both" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to left, rgba(0,0,0,0.2), rgba(0,0,0,0.5), rgba(0,0,0,0.75))" }} />
      <div className="absolute inset-0 flex flex-col justify-center pl-16 pr-14">
        <Text
          duration="5s"
          className="text-[#fcf9f3] font-bold leading-tight mb-8"
          split="word"
          style={{
            fontFamily: "'STIX Two Text', serif",
            fontSize: "66px",
            animation: "0.8s word-in both",
            animationDelay: "calc(1.2s + var(--ef-word-index) * 110ms)",
          }}
        >
          Creative ambition meets technical execution.
        </Text>
        <Text
          duration="5s"
          className="text-[#fcf9f3]/65 leading-relaxed"
          style={{ fontFamily: "'STIX Two Text', serif", fontSize: "26px", animation: "1s fade-in 4.2s both" }}
        >
          We combine technical expertise with a designer's eye — every interaction feels natural, every pixel is perfectly placed.
        </Text>
      </div>
    </div>
  </Timegroup>
);

// Scene 6 (8s): CTA — particle burst + final message
const SceneCTA = () => {
  const tgRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const tg = tgRef.current as any;
    const canvas = canvasRef.current;
    if (!tg || !canvas) return;

    tg.initializer = (instance: any) => {
      const ctx = canvas.getContext("2d")!;
      canvas.width = 1920;
      canvas.height = 1080;

      const PARTICLES = 300;
      const particles = Array.from({ length: PARTICLES }, (_, i) => ({
        angle: (i / PARTICLES) * Math.PI * 2 + (i % 7) * 0.31,
        speed: 40 + (i % 19) * 24,
        size: 1.5 + (i % 5) * 0.9,
        hue: 100 + (i % 55),
      }));

      instance.addFrameTask((info: any) => {
        const { ownCurrentTimeMs } = info;
        const t = ownCurrentTimeMs / 1000;

        ctx.clearRect(0, 0, 1920, 1080);

        const burstA = Math.min(1, t * 2.2) * Math.max(0, 1 - (t - 3.5) * 0.35);
        particles.forEach((pt) => {
          const dist = pt.speed * t * (1 - Math.exp(-t * 0.55));
          const px = 960 + Math.cos(pt.angle) * dist;
          const py = 540 + Math.sin(pt.angle) * dist * 0.58;
          const a = burstA * Math.max(0, 1 - dist / 1050);
          if (a < 0.01) return;
          ctx.fillStyle = `hsla(${pt.hue},100%,60%,${a})`;
          ctx.beginPath();
          ctx.arc(px, py, pt.size, 0, Math.PI * 2);
          ctx.fill();
        });

        const ringR = 160 + t * 90;
        const ringA = Math.max(0, 0.38 - t * 0.042);
        const ring = ctx.createRadialGradient(960, 540, ringR - 28, 960, 540, ringR + 28);
        ring.addColorStop(0, "rgba(57,255,20,0)");
        ring.addColorStop(0.5, `rgba(57,255,20,${ringA * 0.55})`);
        ring.addColorStop(1, "rgba(57,255,20,0)");
        ctx.fillStyle = ring;
        ctx.beginPath();
        ctx.arc(960, 540, ringR + 28, 0, Math.PI * 2);
        ctx.fill();
      });
    };
  }, []);

  return (
    <Timegroup
      ref={tgRef}
      mode="fixed"
      duration="8s"
      className="absolute w-full h-full bg-black"
      style={{ animation: "1.5s fade-in both" }}
    >
      <Image src="/assets/shader-bg-studio.jpg" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.1, filter: "saturate(0)" }} />
      <canvas ref={canvasRef} width={1920} height={1080} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-12 text-center px-40">
        <Text
          duration="5s"
          className="text-[#fcf9f3] font-bold leading-tight"
          split="word"
          style={{
            fontFamily: "'STIX Two Text', serif",
            fontSize: "80px",
            animation: "0.9s word-in both",
            animationDelay: "calc(0.5s + var(--ef-word-index) * 100ms)",
            textShadow: "0 0 100px rgba(0,0,0,1)",
          }}
        >
          Making Digital Storytelling More Playful, Powerful, and Alive.
        </Text>
        <Text
          duration="3s"
          className="font-bold uppercase tracking-[0.35em]"
          style={{
            fontFamily: "'Courier New', monospace",
            fontSize: "34px",
            color: "#39ff14",
            animation: "1s fade-in 4.5s both",
            textShadow: "0 0 30px #39ff14, 0 0 60px rgba(57,255,20,0.5)",
          }}
        >
          shader.se
        </Text>
      </div>
    </Timegroup>
  );
};

// Root — 9+10+12+10+11+8 = 60s gross, 5x1.5s overlap
export const Video = () => (
  <Timegroup
    workbench
    className="w-[1920px] h-[1080px] bg-black relative overflow-hidden"
    mode="sequence"
    overlap="1.5s"
  >
    <SceneBoot />
    <SceneSphere />
    <SceneServices />
    <SceneTorus />
    <SceneSplit />
    <SceneCTA />
  </Timegroup>
);
