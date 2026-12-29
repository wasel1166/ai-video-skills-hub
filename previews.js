// Bespoke 60fps procedural HTML5 Canvas previews for all 24 AI Video Skills
(function () {
  function drawRoundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawCaptionBar(ctx, w, h, words, t, bg = "rgba(0,0,0,0.68)", hi = "#f2b94b") {
    const active = Math.floor(t * 2.1) % words.length;
    ctx.save();
    const fs = Math.max(11, Math.min(20, w * 0.052));
    ctx.font = `800 ${fs}px Cairo, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const text = words[active];
    const tw = ctx.measureText(text).width + fs * 1.1;
    const bh = fs * 1.75;
    const bx = w / 2 - tw / 2;
    const by = h - bh - Math.max(12, h * 0.09);
    drawRoundRect(ctx, bx, by, tw, bh, 8);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = hi;
    ctx.fillText(text, w / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  function vignette(ctx, w, h, alpha = 0.45) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.7);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, `rgba(0,0,0,${alpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  const RENDERERS = {
    "video-zack-d-3d-explainer"(ctx, w, h, t) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#10233a");
      bg.addColorStop(1, "#08111d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Floor grid
      ctx.strokeStyle = "rgba(110,180,255,0.14)";
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * w * 0.06, h * 0.62);
        ctx.lineTo(w / 2 + i * w * 0.24, h);
        ctx.stroke();
      }

      const cx = w / 2;
      const cy = h * 0.46;
      const r = Math.min(w, h) * (0.24 + Math.sin(t * 2.5) * 0.015);

      // Outer cutaway glass shell
      const shell = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      shell.addColorStop(0, "rgba(160,220,255,0.92)");
      shell.addColorStop(0.55, "rgba(48,132,204,0.72)");
      shell.addColorStop(1, "rgba(16,42,76,0.92)");
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = shell;
      ctx.fill();

      // Cutaway wedge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r * 1.01, -0.3 + Math.sin(t * 1.1) * 0.18, 1.35 + Math.sin(t * 1.1) * 0.18);
      ctx.closePath();
      ctx.fillStyle = "#1c1322";
      ctx.fill();
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glowing inner core pulse
      const pulse = 0.5 + 0.5 * Math.sin(t * 6);
      const coreR = r * (0.34 + pulse * 0.09);
      const cg = ctx.createRadialGradient(cx + r * 0.18, cy + r * 0.12, 2, cx + r * 0.18, cy + r * 0.12, coreR);
      cg.addColorStop(0, "#fff2c2");
      cg.addColorStop(0.45, "#fb7185");
      cg.addColorStop(1, "rgba(251,113,133,0)");
      ctx.beginPath();
      ctx.arc(cx + r * 0.18, cy + r * 0.12, coreR, 0, Math.PI * 2);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.restore();

      // Orbit ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.8);
      ctx.scale(1, 0.34);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(242,185,75,0.75)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      drawCaptionBar(ctx, w, h, ["WHAT", "ACTUALLY", "HAPPENS", "INSIDE?"], t, "rgba(8,14,24,0.8)", "#ffd54f");
    },

    "arabic-cinematic-documentary"(ctx, w, h, t) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#3b2818");
      sky.addColorStop(0.55, "#8f6030");
      sky.addColorStop(1, "#2a1b10");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Sunbeams
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const bx = w * (0.18 + i * 0.18) + Math.sin(t * 0.4 + i) * 14;
        const grad = ctx.createLinearGradient(bx, 0, bx + w * 0.15, h);
        grad.addColorStop(0, "rgba(255,218,140,0.22)");
        grad.addColorStop(1, "rgba(255,218,140,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + w * 0.08, 0);
        ctx.lineTo(bx + w * 0.25, h);
        ctx.lineTo(bx + w * 0.05, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Desert monuments with slow push-in
      const zoom = 1 + Math.sin(t * 0.4) * 0.05;
      ctx.save();
      ctx.translate(w / 2, h * 0.7);
      ctx.scale(zoom, zoom);
      ctx.fillStyle = "#1f140c";
      // Carved sandstone facade
      ctx.fillRect(-w * 0.22, -h * 0.44, w * 0.44, h * 0.56);
      ctx.fillStyle = "#4d311a";
      ctx.fillRect(-w * 0.16, -h * 0.36, w * 0.32, h * 0.48);
      ctx.fillStyle = "#0e0805";
      ctx.fillRect(-w * 0.055, -h * 0.12, w * 0.11, h * 0.24);
      // Pillars
      ctx.fillStyle = "#6e4624";
      ctx.fillRect(-w * 0.12, -h * 0.3, w * 0.025, h * 0.42);
      ctx.fillRect(w * 0.095, -h * 0.3, w * 0.025, h * 0.42);
      // Ground dune
      ctx.fillStyle = "#170e08";
      ctx.beginPath();
      ctx.moveTo(-w * 0.7, h * 0.12);
      ctx.quadraticCurveTo(0, -h * 0.04, w * 0.7, h * 0.12);
      ctx.lineTo(w * 0.7, h * 0.5);
      ctx.lineTo(-w * 0.7, h * 0.5);
      ctx.fill();
      ctx.restore();

      // Dust motes
      ctx.fillStyle = "rgba(255,228,168,0.55)";
      for (let i = 0; i < 18; i++) {
        const px = ((i * 73 + t * (12 + (i % 5) * 4)) % (w + 20)) - 10;
        const py = ((i * 41 + Math.sin(t + i) * 14) % h);
        ctx.beginPath();
        ctx.arc(px, py, 1 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }

      // Cinema letterbox
      const bar = h * 0.09;
      ctx.fillStyle = "#060504";
      ctx.fillRect(0, 0, w, bar);
      ctx.fillRect(0, h - bar, w, bar);

      vignette(ctx, w, h, 0.42);
      drawCaptionBar(ctx, w, h, ["أسرار الحضارة", "من قلب الصحراء", "عدسة 35mm سينمائية"], t, "rgba(10,7,4,0.72)", "#f6cf7a");
    },

    "video-fern-3d-noir-documentary"(ctx, w, h, t) {
      ctx.fillStyle = "#070b12";
      ctx.fillRect(0, 0, w, h);

      // Tactical perspective grid
      ctx.strokeStyle = "rgba(56,189,248,0.16)";
      ctx.lineWidth = 1;
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * w * 0.09, h * 0.2);
        ctx.lineTo(w / 2 + i * w * 0.22, h);
        ctx.stroke();
      }
      for (let j = 0; j < 6; j++) {
        const y = h * (0.28 + j * 0.13);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 3D dark city blocks
      const blocks = [
        [0.14, 0.38, 0.1, 0.25],
        [0.32, 0.3, 0.12, 0.34],
        [0.54, 0.36, 0.14, 0.28],
        [0.74, 0.26, 0.11, 0.38]
      ];
      blocks.forEach(([bx, by, bw, bh]) => {
        ctx.fillStyle = "#111927";
        ctx.fillRect(w * bx, h * by, w * bw, h * bh);
        ctx.strokeStyle = "rgba(148,163,184,0.22)";
        ctx.strokeRect(w * bx, h * by, w * bw, h * bh);
      });

      // Radar sweep
      const rx = w * 0.52;
      const ry = h * 0.56;
      ctx.save();
      ctx.translate(rx, ry);
      const ang = t * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, Math.min(w, h) * 0.35, ang, ang + 0.55);
      ctx.closePath();
      ctx.fillStyle = "rgba(239,68,68,0.18)";
      ctx.fill();
      ctx.restore();

      // Glowing evidence pin + route
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(w * 0.22, h * 0.6);
      ctx.quadraticCurveTo(w * 0.45, h * 0.34, w * 0.72, h * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      const ping = (t * 2.2) % 1;
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.5, 5 + ping * 18, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(239,68,68,${1 - ping})`;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.5, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ef4444";
      ctx.fill();

      // Scanline HUD tag
      ctx.fillStyle = "rgba(15,23,42,0.85)";
      drawRoundRect(ctx, 12, 12, 124, 24, 5);
      ctx.fill();
      ctx.fillStyle = "#f87171";
      ctx.font = "600 10px IBM Plex Mono, monospace";
      ctx.fillText("CASE FILE #042", 22, 28);
      vignette(ctx, w, h, 0.5);
    },

    "video-engineered-within-3d-cutaway"(ctx, w, h, t) {
      ctx.fillStyle = "#0b121b";
      ctx.fillRect(0, 0, w, h);

      // Blueprint rings
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeStyle = "rgba(56,189,248,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      function gear(gx, gy, radius, teeth, angle, color) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(angle);
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const a = (i * Math.PI) / teeth;
          const rr = i % 2 === 0 ? radius : radius * 0.78;
          if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = "#0b121b";
        ctx.fill();
        ctx.restore();
      }

      const sep = Math.sin(t * 1.1) * 14;
      const r1 = Math.min(w, h) * 0.21;
      const r2 = Math.min(w, h) * 0.14;
      gear(cx - r1 * 0.72 - sep * 0.5, cy, r1, 12, t * 1.1, "rgba(30,58,92,0.85)");
      gear(cx + r1 * 0.62 + sep * 0.6, cy - r2 * 0.22, r2, 8, -t * 1.65 + 0.2, "rgba(180,90,30,0.85)");

      // X-ray flow arrows
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const ax = ((t * 95 + i * w * 0.32) % w);
        const ay = cy + (i - 1) * h * 0.22;
        ctx.beginPath();
        ctx.moveTo(ax - 18, ay);
        ctx.lineTo(ax + 10, ay);
        ctx.lineTo(ax + 4, ay - 4);
        ctx.stroke();
      }

      drawCaptionBar(ctx, w, h, ["EXPLODED VIEW", "X-RAY SHELL", "TORQUE FLOW"], t, "rgba(6,16,28,0.82)", "#38bdf8");
    },

    "video-three-d-series-civil-physics"(ctx, w, h, t) {
      const labPhase = Math.sin(t * 0.8) > -0.15;
      if (labPhase) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, w, h);
        // Electromagnetic coils
        const cx = w / 2;
        const cy = h * 0.52;
        for (let i = -3; i <= 3; i++) {
          const x = cx + i * w * 0.085;
          ctx.strokeStyle = i % 2 === 0 ? "#22d3ee" : "#f43f5e";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(x, cy, w * 0.03, h * 0.16, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Moving pulse core
        const px = cx + Math.sin(t * 2.2) * w * 0.26;
        const g = ctx.createRadialGradient(px, cy, 2, px, cy, h * 0.2);
        g.addColorStop(0, "rgba(34,211,238,0.95)");
        g.addColorStop(1, "rgba(34,211,238,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, cy, h * 0.2, 0, Math.PI * 2);
        ctx.fill();
        drawCaptionBar(ctx, w, h, ["MAGNETIC FIELD", "FORCE VECTORS"], t, "rgba(18,18,18,0.86)", "#22d3ee");
      } else {
        // Daylight bridge diorama
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#7cc4f5");
        sky.addColorStop(1, "#dbeafe");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(0, h * 0.72, w, h * 0.28);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(w * 0.22, h * 0.24, 12, h * 0.48);
        ctx.fillRect(w * 0.74, h * 0.24, 12, h * 0.48);
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, h * 0.56, w, 10);
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w * 0.23, h * 0.26);
        ctx.quadraticCurveTo(w * 0.48, h * 0.58, w * 0.75, h * 0.26);
        ctx.stroke();
        drawCaptionBar(ctx, w, h, ["DAYLIGHT DIORAMA", "STRUCTURAL LOAD"], t, "rgba(15,23,42,0.8)", "#fbbf24");
      }
    },

    "video-rick-clips-3d-stickman"(ctx, w, h, t) {
      // Warm painted 3D room
      ctx.fillStyle = "#2b2540";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#e8d3b9";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.lineTo(w, h * 0.62);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = "#1a1423";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.lineTo(w, h * 0.62);
      ctx.stroke();

      // Expressive ink-outlined 2D stickman
      const bounce = Math.abs(Math.sin(t * 5)) * 10;
      const sx = w * 0.5;
      const sy = h * 0.66 - bounce;
      ctx.strokeStyle = "#0e0c12";
      ctx.lineWidth = Math.max(3, w * 0.012);
      ctx.lineCap = "round";

      // Head
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sx, sy - h * 0.28, h * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Eyes
      ctx.fillStyle = "#0e0c12";
      ctx.beginPath();
      ctx.arc(sx - h * 0.032, sy - h * 0.295, 3, 0, Math.PI * 2);
      ctx.arc(sx + h * 0.032, sy - h * 0.295, 3, 0, Math.PI * 2);
      ctx.fill();
      // Mouth
      ctx.beginPath();
      ctx.arc(sx, sy - h * 0.25, h * 0.03, 0, Math.PI);
      ctx.stroke();
      // Body & waving arms
      ctx.beginPath();
      ctx.moveTo(sx, sy - h * 0.18);
      ctx.lineTo(sx, sy);
      ctx.moveTo(sx, sy - h * 0.12);
      ctx.lineTo(sx - w * 0.11, sy - h * 0.2 + Math.sin(t * 8) * 14);
      ctx.moveTo(sx, sy - h * 0.12);
      ctx.lineTo(sx + w * 0.12, sy - h * 0.19 - Math.sin(t * 8) * 14);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - w * 0.06, sy + h * 0.13);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + w * 0.06, sy + h * 0.13);
      ctx.stroke();

      drawCaptionBar(ctx, w, h, ["WAIT", "FOR THE", "TWIST!"], t, "#111827", "#facc15");
    },

    "claude-cartoon-shorts-studio"(ctx, w, h, t) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#38bdf8");
      sky.addColorStop(0.6, "#bae6fd");
      sky.addColorStop(0.61, "#4ade80");
      sky.addColorStop(1, "#16a34a");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Painted clouds
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      const cx1 = ((t * 20) % (w + 100)) - 50;
      ctx.beginPath();
      ctx.arc(cx1, h * 0.22, 18, 0, Math.PI * 2);
      ctx.arc(cx1 + 18, h * 0.2, 22, 0, Math.PI * 2);
      ctx.arc(cx1 + 38, h * 0.23, 16, 0, Math.PI * 2);
      ctx.fill();

      // Character squash & stretch
      const phase = Math.sin(t * 5.2);
      const sx = 1 - phase * 0.09;
      const sy = 1 + phase * 0.12;
      const y = h * 0.62 - Math.abs(phase) * 20;
      ctx.save();
      ctx.translate(w / 2, y);
      ctx.scale(sx, sy);
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 3;
      drawRoundRect(ctx, -20, -34, 40, 48, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(0, -56, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(-6, -59, 3, 0, Math.PI * 2);
      ctx.arc(7, -59, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawCaptionBar(ctx, w, h, ["1080P SHORT", "EDGE-TTS SYNC", "-14 LUFS"], t, "#0f172a", "#4ade80");
    },

    "video-pixelatepast-blocky-storytime"(ctx, w, h, t) {
      ctx.fillStyle = "#60a5fa";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#34d399";
      ctx.fillRect(0, h * 0.66, w, h * 0.34);

      // Blocky houses
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(w * 0.1, h * 0.38, w * 0.18, h * 0.28);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(w * 0.08, h * 0.32, w * 0.22, h * 0.08);
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(w * 0.72, h * 0.34, w * 0.18, h * 0.32);

      // Two articulated blocky characters
      const bob = Math.sin(t * 6) * 5;
      function drawBlocky(x, shirt, mood) {
        ctx.fillStyle = "#fde047";
        ctx.fillRect(x - 15, h * 0.42 + bob, 30, 30);
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 15, h * 0.42 + bob, 30, 30);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(x - 8, h * 0.47 + bob, 4, 4);
        ctx.fillRect(x + 4, h * 0.47 + bob, 4, 4);
        ctx.fillRect(x - 6, h * 0.52 + bob, 12, mood ? 4 : 2);
        ctx.fillStyle = shirt;
        ctx.fillRect(x - 18, h * 0.54 + bob, 36, 36);
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(x - 15, h * 0.7 + bob, 13, 24);
        ctx.fillRect(x + 2, h * 0.7 + bob, 13, 24);
      }
      drawBlocky(w * 0.38, "#ef4444", Math.sin(t * 2) > 0);
      drawBlocky(w * 0.62, "#3b82f6", Math.sin(t * 2) <= 0);
      drawCaptionBar(ctx, w, h, ["TEAM RED", "VS", "TEAM BLUE"], t, "rgba(15,23,42,0.85)", "#fde047");
    },

    "video-guldies-claymation-stopmotion"(ctx, w, h, t) {
      // Quantize time to authentic 12fps stop-motion!
      const qt = Math.floor(t * 12) / 12;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#fce7f3");
      bg.addColorStop(0.65, "#f5d0fe");
      bg.addColorStop(1, "#e9d5ff");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Tabletop
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(0, h * 0.68, w, h * 0.32);

      // Matte clay ball morphing
      const bounce = Math.abs(Math.sin(qt * 4.5));
      const rx = Math.min(w, h) * (0.2 + (1 - bounce) * 0.05);
      const ry = Math.min(w, h) * (0.2 - (1 - bounce) * 0.05);
      const cy = h * 0.58 - bounce * h * 0.2;
      const g = ctx.createRadialGradient(w / 2 - rx * 0.3, cy - ry * 0.3, 4, w / 2, cy, rx * 1.1);
      g.addColorStop(0, "#fb7185");
      g.addColorStop(1, "#be123c");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(w / 2, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny clay boil dots
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.arc(w / 2 - rx * 0.35 + Math.sin(qt * 17) * 1.5, cy - ry * 0.28, rx * 0.2, 0, Math.PI * 2);
      ctx.fill();

      drawCaptionBar(ctx, w, h, ["12 FPS CLAY", "STOP-MOTION", "TACTILE FOLEY"], qt, "rgba(63,29,56,0.8)", "#fde68a");
    },

    "video-aimkid-rubber-hose-cartoon"(ctx, w, h, t) {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(0, 0, w, h);

      // Radial pop-candy speed lines
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(t * 0.7);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = i % 2 === 0 ? "#fb7185" : "#38bdf8";
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w * 0.8, -24);
        ctx.lineTo(w * 0.8, 24);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const cx = w / 2;
      const cy = h * 0.52 + Math.sin(t * 9) * 12;
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = Math.max(5, w * 0.018);
      ctx.lineCap = "round";

      // Bendy rubber-hose arms
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy);
      ctx.quadraticCurveTo(cx - 75, cy - 30 + Math.sin(t * 10) * 35, cx - 92, cy + Math.cos(t * 9) * 28);
      ctx.moveTo(cx + 22, cy);
      ctx.quadraticCurveTo(cx + 75, cy - 30 - Math.sin(t * 10) * 35, cx + 92, cy - Math.cos(t * 9) * 28);
      ctx.stroke();

      // Pop head
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.arc(cx, cy - 12, Math.min(w, h) * 0.17, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.stroke();

      // Pie-cut eyes
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(cx - 10, cy - 16, 6, 0.2, Math.PI * 1.9);
      ctx.arc(cx + 12, cy - 16, 6, 0.2, Math.PI * 1.9);
      ctx.fill();

      drawCaptionBar(ctx, w, h, ["BOUNCE!", "SMEAR!", "128 BPM!"], t, "#111827", "#f472b6");
    },

    "video-cgp-grey-stickman-essay"(ctx, w, h, t) {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, 0, w, h);

      // Pull-down lecture screen
      const drop = Math.min(1, 0.6 + Math.sin(t * 0.9) * 0.3 + 0.3);
      const sw = w * 0.52;
      const sh = h * 0.56 * drop;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(w * 0.38, h * 0.1, sw, sh);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.strokeRect(w * 0.38, h * 0.1, sw, sh);

      // Chart bars inside screen
      const bars = [0.4, 0.72, 0.55, 0.9];
      bars.forEach((b, i) => {
        const bh = sh * 0.62 * b * (0.85 + Math.sin(t * 2 + i) * 0.12);
        ctx.fillStyle = i === 3 ? "#f59e0b" : "#38bdf8";
        ctx.fillRect(w * 0.43 + i * sw * 0.22, h * 0.1 + sh - bh - 16, sw * 0.14, bh);
      });

      // Stick-figure host with round glasses
      const hx = w * 0.21;
      const hy = h * 0.62;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(hx, hy - 48, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeRect(hx - 13, hy - 54, 11, 8);
      ctx.strokeRect(hx + 2, hy - 54, 11, 8);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(hx, hy - 26);
      ctx.lineTo(hx, hy + 24);
      ctx.moveTo(hx, hy - 12);
      ctx.lineTo(hx + 40, hy - 24 + Math.sin(t * 4) * 6);
      ctx.stroke();
    },

    "video-minutephysics-whiteboard-doodle"(ctx, w, h, t) {
      ctx.fillStyle = "#faf6ee";
      ctx.fillRect(0, 0, w, h);

      // Faint ruled paper lines
      ctx.strokeStyle = "rgba(180,165,140,0.22)";
      ctx.lineWidth = 1;
      for (let y = 24; y < h; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Live stroke-drawn atom + arrow
      const p = (t * 0.45) % 1;
      const cx = w * 0.5;
      const cy = h * 0.46;
      const r = Math.min(w, h) * 0.24;

      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.4, r * 0.5, 0.3, 0, Math.PI * 2 * Math.min(1, p * 2));
      ctx.stroke();
      if (p > 0.35) {
        ctx.strokeStyle = "#dc2626";
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.4, r * 0.5, -0.45, 0, Math.PI * 2 * Math.min(1, (p - 0.35) * 2.2));
        ctx.stroke();
      }
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();

      // Label
      ctx.fillStyle = "#18181b";
      ctx.font = "700 15px Cairo, sans-serif";
      ctx.fillText("F = m × a", w * 0.14, h * 0.22);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(w * 0.14, h * 0.25, w * 0.18 * Math.min(1, p * 2), 3);
    },

    "video-paint-explainer-comic-listicle"(ctx, w, h, t) {
      ctx.fillStyle = "#bfdbfe";
      ctx.fillRect(0, 0, w, h);

      // Persistent white top banner
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h * 0.2);
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, w, h * 0.2);
      ctx.fillStyle = "#111827";
      ctx.font = "800 16px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("#3  MISTAKE EVERYONE MAKES", w / 2, h * 0.125);

      // Ground
      ctx.fillStyle = "#86efac";
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      // Oversized comic head on stick body
      const cx = w * 0.42;
      const cy = h * 0.52;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy - 22, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 6);
      ctx.lineTo(cx, cy + 48);
      ctx.moveTo(cx - 20, cy + 20);
      ctx.lineTo(cx + 24, cy + 12 + Math.sin(t * 7) * 6);
      ctx.stroke();
      // Goofy face
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(cx - 9, cy - 26, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 9, cy - 26, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Big yellow/red stat callout
      const pulse = 1 + Math.sin(t * 5) * 0.06;
      ctx.save();
      ctx.translate(w * 0.72, h * 0.48);
      ctx.scale(pulse, pulse);
      ctx.font = "900 28px Cairo, sans-serif";
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 6;
      ctx.strokeText("99%!", 0, 0);
      ctx.fillStyle = "#facc15";
      ctx.fillText("99%!", 0, 0);
      ctx.restore();
    },

    "video-all-answers-science-paradox"(ctx, w, h, t) {
      ctx.fillStyle = "#0b192c";
      ctx.fillRect(0, 0, w, h);

      // Blueprint grid
      ctx.strokeStyle = "rgba(96,165,250,0.14)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Naive vs Proof bars
      const p = 0.5 + 0.5 * Math.sin(t * 1.4);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(w * 0.14, h * 0.34, w * 0.33, 22);
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(w * 0.14, h * 0.52, w * (0.33 + 0.34 * p), 22);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 12px IBM Plex Mono, monospace";
      ctx.fillText("NAIVE: 33.3%", w * 0.14, h * 0.3);
      ctx.fillStyle = "#67e8f9";
      const pct = (33.3 + 33.3 * p).toFixed(1);
      ctx.fillText(`PROOF: ${pct}%`, w * 0.14, h * 0.48);

      drawCaptionBar(ctx, w, h, ["PARADOX SOLVED", "LIVE COUNTER"], t, "rgba(6,14,26,0.85)", "#67e8f9");
    },

    "video-vox-editorial-explainer"(ctx, w, h, t) {
      ctx.fillStyle = "#f4efe4";
      ctx.fillRect(0, 0, w, h);

      // Collage card
      ctx.save();
      ctx.translate(w * 0.68, h * 0.48);
      ctx.rotate(0.05);
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(-w * 0.19, -h * 0.28, w * 0.38, h * 0.56);
      // Rising line chart
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      const prog = Math.min(1, (t * 0.6) % 1.2);
      ctx.moveTo(-w * 0.15, h * 0.18);
      ctx.lineTo(-w * 0.04, h * 0.06);
      ctx.lineTo(w * 0.05, h * 0.09);
      ctx.lineTo(w * 0.14 * prog, -h * 0.16 * prog);
      ctx.stroke();
      ctx.restore();

      // Yellow highlighter swipe across headline
      const sw = Math.min(1, ((t * 0.7) % 1.3));
      ctx.fillStyle = "#fde047";
      ctx.fillRect(w * 0.08, h * 0.33, w * 0.36 * sw, h * 0.13);
      ctx.fillStyle = "#111827";
      ctx.font = "900 18px Cairo, sans-serif";
      ctx.fillText("WHY IT", w * 0.1, h * 0.42);
      ctx.fillText("MATTERS.", w * 0.1, h * 0.56);
    },

    "video-zelva-25d-parallax-story"(ctx, w, h, t) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#1e293b");
      sky.addColorStop(1, "#64748b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Moon
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.arc(w * 0.72 - Math.sin(t * 0.4) * 10, h * 0.25, Math.min(w, h) * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // 3 Parallax mountain ink-wash layers
      const layers = [
        { y: 0.52, amp: 24, speed: 6, color: "#475569" },
        { y: 0.64, amp: 30, speed: 14, color: "#334155" },
        { y: 0.78, amp: 22, speed: 26, color: "#0f172a" }
      ];
      layers.forEach((l) => {
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        const shift = Math.sin(t * 0.6) * l.speed;
        for (let x = 0; x <= w + 20; x += 24) {
          const yy = h * l.y - Math.sin((x + shift) * 0.018) * l.amp - Math.cos((x + shift) * 0.04) * 8;
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      });

      // Mist band
      const mist = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.85);
      mist.addColorStop(0, "rgba(241,245,249,0)");
      mist.addColorStop(0.5, "rgba(241,245,249,0.22)");
      mist.addColorStop(1, "rgba(241,245,249,0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, h * 0.55, w, h * 0.3);
      drawCaptionBar(ctx, w, h, ["2.5D DEPTH", "INK-WASH PARALLAX"], t, "rgba(15,23,42,0.75)", "#fef3c7");
    },

    "video-ghibli-anime-cooking-asmr"(ctx, w, h, t) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#1c2541");
      bg.addColorStop(0.55, "#3a2d28");
      bg.addColorStop(1, "#2b1d14");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Rain streaks outside window
      ctx.strokeStyle = "rgba(147,197,253,0.42)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 20; i++) {
        const rx = ((i * 53 + t * 80) % (w + 40)) - 20;
        const ry = ((i * 37 + t * 240) % (h * 0.65));
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 18);
        ctx.stroke();
      }

      // Warm lantern glow
      const flicker = 0.88 + Math.sin(t * 7) * 0.08;
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.62, 10, w * 0.5, h * 0.62, w * 0.45);
      glow.addColorStop(0, `rgba(251,191,36,${0.48 * flicker})`);
      glow.addColorStop(1, "rgba(251,191,36,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Cozy anime bowl
      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.72, Math.min(w, h) * 0.22, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.72, Math.min(w, h) * 0.22, Math.min(w, h) * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();

      // Curling steam
      ctx.strokeStyle = "rgba(255,255,255,0.52)";
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        const sx = w / 2 + i * 24;
        ctx.beginPath();
        ctx.moveTo(sx, h * 0.66);
        ctx.bezierCurveTo(
          sx + Math.sin(t * 2 + i) * 14,
          h * 0.52,
          sx - Math.cos(t * 2 + i) * 14,
          h * 0.38,
          sx + Math.sin(t * 1.5 + i) * 8,
          h * 0.24
        );
        ctx.stroke();
      }
    },

    "video-mythic-shadow-puppet-theater"(ctx, w, h, t) {
      // Backlit oil-lamp parchment screen
      const glow = ctx.createRadialGradient(w / 2, h * 0.48, 12, w / 2, h * 0.48, Math.max(w, h) * 0.62);
      glow.addColorStop(0, "#fef3c7");
      glow.addColorStop(0.5, "#f59e0b");
      glow.addColorStop(1, "#7c2d12");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Ornate shadow puppet silhouette + control rods
      const sway = Math.sin(t * 1.9) * 10;
      ctx.fillStyle = "#180c06";
      ctx.strokeStyle = "#180c06";
      ctx.lineWidth = 2;

      // Rods
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + sway, h);
      ctx.lineTo(w * 0.5 + sway, h * 0.5);
      ctx.moveTo(w * 0.64, h);
      ctx.lineTo(w * 0.58 + sway, h * 0.44 - Math.sin(t * 3) * 10);
      ctx.stroke();

      // Puppet torso & crown
      ctx.save();
      ctx.translate(w * 0.5 + sway, h * 0.52);
      ctx.beginPath();
      ctx.moveTo(-22, 42);
      ctx.lineTo(-16, -24);
      ctx.lineTo(0, -68);
      ctx.lineTo(16, -24);
      ctx.lineTo(22, 42);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -34, 15, 0, Math.PI * 2);
      ctx.fill();
      // Articulated arm
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(14, -12);
      ctx.lineTo(44, -28 - Math.sin(t * 3) * 12);
      ctx.stroke();
      ctx.restore();
      vignette(ctx, w, h, 0.35);
    },

    puppetcast(ctx, w, h, t) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#1e3a5f");
      bg.addColorStop(1, "#0f172a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Storybook stage hills
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(w * 0.25, h * 0.9, w * 0.4, Math.PI, 0);
      ctx.arc(w * 0.78, h * 0.94, w * 0.42, Math.PI, 0);
      ctx.fill();

      // Walking character
      const wx = w * 0.25 + ((t * 36) % (w * 0.5));
      ctx.fillStyle = "#f97316";
      ctx.fillRect(wx - 12, h * 0.55, 24, 34);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(wx, h * 0.49, 14, 0, Math.PI * 2);
      ctx.fill();

      // Vintage name card pop
      const pop = 0.92 + Math.sin(t * 3) * 0.04;
      ctx.save();
      ctx.translate(w * 0.72, h * 0.26);
      ctx.scale(pop, pop);
      ctx.fillStyle = "#fef3c7";
      drawRoundRect(ctx, -56, -20, 112, 40, 8);
      ctx.fill();
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#991b1b";
      ctx.font = "800 12px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TRUE STORY", 0, 4);
      ctx.restore();

      drawCaptionBar(ctx, w, h, ["9:16 + 16:9", "REMOTION SVG"], t, "rgba(15,23,42,0.8)", "#fbbf24");
    },

    hyperframes(ctx, w, h, t) {
      ctx.fillStyle = "#0b0e14";
      ctx.fillRect(0, 0, w, h);

      // Kinetic headline stage
      const slide = Math.sin(t * 2.2) * 18;
      ctx.fillStyle = "#f2b94b";
      ctx.font = "900 22px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HTML → VIDEO", w / 2 + slide, h * 0.36);

      // Timeline tracks
      const tracks = ["#38bdf8", "#f2b94b", "#4ade80", "#f472b6"];
      tracks.forEach((c, i) => {
        const ty = h * 0.54 + i * 18;
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(w * 0.1, ty, w * 0.8, 12);
        const start = ((i * 0.18 + t * 0.08) % 0.65);
        ctx.fillStyle = c;
        drawRoundRect(ctx, w * (0.1 + start), ty, w * 0.24, 12, 4);
        ctx.fill();
      });
      // Playhead
      const px = w * (0.1 + ((t * 0.22) % 0.8));
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, h * 0.48);
      ctx.lineTo(px, h * 0.92);
      ctx.stroke();
    },

    "still-to-film"(ctx, w, h, t) {
      // Split depth-map vs cinematic parallax frame
      const split = w * (0.5 + Math.sin(t * 1.1) * 0.18);

      // Left: cinematic color graded
      const lg = ctx.createLinearGradient(0, 0, 0, h);
      lg.addColorStop(0, "#1e3a5f");
      lg.addColorStop(1, "#0b111e");
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, split, h);
      ctx.fillStyle = "#f2b94b";
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 0.38, 22, 0, Math.PI * 2);
      ctx.fill();

      // Right: depth map grayscale
      const rg = ctx.createLinearGradient(0, 0, 0, h);
      rg.addColorStop(0, "#18181b");
      rg.addColorStop(1, "#e4e4e7");
      ctx.fillStyle = rg;
      ctx.fillRect(split, 0, w - split, h);

      // Divider line
      ctx.strokeStyle = "#4fd1c5";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(split, 0);
      ctx.lineTo(split, h);
      ctx.stroke();

      drawCaptionBar(ctx, w, h, ["DEPTH MAP", "2.5D PARALLAX", "BEAT SYNC"], t, "rgba(8,12,20,0.8)", "#4fd1c5");
    },

    "shot-director"(ctx, w, h, t) {
      ctx.fillStyle = "#11151d";
      ctx.fillRect(0, 0, w, h);

      // Rule-of-thirds viewfinder grid
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w / 3, 0);
      ctx.lineTo(w / 3, h);
      ctx.moveTo((w * 2) / 3, 0);
      ctx.lineTo((w * 2) / 3, h);
      ctx.moveTo(0, h / 3);
      ctx.lineTo(w, h / 3);
      ctx.moveTo(0, (h * 2) / 3);
      ctx.lineTo(w, (h * 2) / 3);
      ctx.stroke();

      // Camera arc path
      ctx.strokeStyle = "#f2b94b";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.56, Math.min(w, h) * 0.28, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.setLineDash([]);

      const a = Math.PI * (1.1 + (0.4 + 0.4 * Math.sin(t * 1.4)));
      const cx = w / 2 + Math.cos(a) * Math.min(w, h) * 0.28;
      const cy = h * 0.56 + Math.sin(a) * Math.min(w, h) * 0.28;
      ctx.fillStyle = "#f2b94b";
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 11px IBM Plex Mono, monospace";
      ctx.fillText("35mm  •  DOLLY-ORBIT  •  24fps", 14, 24);
    },

    "rea-video"(ctx, w, h, t) {
      ctx.fillStyle = "#0d1320";
      ctx.fillRect(0, 0, w, h);

      // Video frame mockup
      ctx.fillStyle = "#1e293b";
      drawRoundRect(ctx, w * 0.14, h * 0.14, w * 0.72, h * 0.48, 8);
      ctx.fill();

      // Scanner bar
      const scanY = h * (0.14 + ((t * 0.4) % 0.48));
      ctx.strokeStyle = "#4fd1c5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, scanY);
      ctx.lineTo(w * 0.86, scanY);
      ctx.stroke();

      // Shot detection segments
      const segs = [
        [0.14, 0.2, "#f2b94b", "AI"],
        [0.35, 0.18, "#38bdf8", "3D"],
        [0.54, 0.16, "#4ade80", "2D"],
        [0.71, 0.15, "#f472b6", "FX"]
      ];
      segs.forEach(([sx, sw, col, lbl]) => {
        ctx.fillStyle = col;
        drawRoundRect(ctx, w * sx, h * 0.72, w * sw, 20, 4);
        ctx.fill();
        ctx.fillStyle = "#0b0f18";
        ctx.font = "800 10px IBM Plex Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(lbl, w * (sx + sw / 2), h * 0.72 + 13);
      });
    },

    watch(ctx, w, h, t) {
      ctx.fillStyle = "#0e1118";
      ctx.fillRect(0, 0, w, h);

      // Filmstrip keyframes
      const activeIdx = Math.floor(t * 1.4) % 4;
      for (let i = 0; i < 4; i++) {
        const fx = w * (0.08 + i * 0.215);
        ctx.fillStyle = i === activeIdx ? "#273549" : "#18202c";
        drawRoundRect(ctx, fx, h * 0.2, w * 0.19, h * 0.34, 6);
        ctx.fill();
        if (i === activeIdx) {
          ctx.strokeStyle = "#f2b94b";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Waveform bars
      for (let i = 0; i < 24; i++) {
        const bh = 8 + Math.abs(Math.sin(t * 4 + i * 0.7)) * 26;
        ctx.fillStyle = i % 3 === 0 ? "#4fd1c5" : "#64748b";
        ctx.fillRect(w * 0.08 + i * (w * 0.84 / 24), h * 0.78 - bh / 2, 4, bh);
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 10px IBM Plex Mono, monospace";
      ctx.fillText("00:14  →  WHISPER TRANSCRIPT SYNC", w * 0.08, h * 0.92);
    }
  };

  function renderThreejsGeneric(ctx, w, h, t, accent = "#38bdf8", label = "THREE.JS WEBGL") {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b1120");
    bg.addColorStop(1, "#060912");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle floor grid
    ctx.strokeStyle = "rgba(148,163,184,0.12)";
    ctx.lineWidth = 1;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(w / 2 + i * w * 0.08, h * 0.65);
      ctx.lineTo(w / 2 + i * w * 0.24, h);
      ctx.stroke();
    }

    // Rotating 3D wireframe octahedron/cube projection
    const cx = w / 2;
    const cy = h * 0.44;
    const size = Math.min(w, h) * 0.23;
    const ax = t * 0.9;
    const ay = t * 1.25;
    const verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
    ].map(([x, y, z]) => {
      const x1 = x * Math.cos(ay) - z * Math.sin(ay);
      const z1 = x * Math.sin(ay) + z * Math.cos(ay);
      const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
      const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
      const scale = 3.2 / (3.2 + z2 * 0.45);
      return [cx + x1 * size * scale, cy + y2 * size * scale];
    });
    const edges = [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ];
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    edges.forEach(([a, b]) => {
      ctx.moveTo(verts[a][0], verts[a][1]);
      ctx.lineTo(verts[b][0], verts[b][1]);
    });
    ctx.stroke();

    // Glowing vertices
    ctx.fillStyle = "#ffffff";
    verts.forEach(([vx, vy]) => {
      ctx.beginPath();
      ctx.arc(vx, vy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    });

    drawCaptionBar(ctx, w, h, [label, "60 FPS READY"], t, "rgba(6,10,18,0.8)", accent);
  }

  function renderDesignGeneric(ctx, w, h, t, accent = "#a78bfa", label = "DESIGN SYSTEM") {
    ctx.fillStyle = "#101218";
    ctx.fillRect(0, 0, w, h);

    // Mock editorial card layout
    const shift = Math.sin(t * 1.4) * 5;
    ctx.fillStyle = "#191d28";
    drawRoundRect(ctx, w * 0.12, h * 0.14, w * 0.76, h * 0.68, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.stroke();

    // Color swatches row
    const cols = [accent, "#f2b94b", "#4fd1c5", "#f472b6"];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      drawRoundRect(ctx, w * 0.17 + i * w * 0.12, h * 0.24, w * 0.095, h * 0.15, 6);
      ctx.fill();
    });

    // Type bars
    ctx.fillStyle = "#f3f4f6";
    drawRoundRect(ctx, w * 0.17, h * 0.46, w * 0.42 + shift, 12, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    drawRoundRect(ctx, w * 0.17, h * 0.56, w * 0.58, 8, 4);
    ctx.fill();
    drawRoundRect(ctx, w * 0.17, h * 0.64, w * 0.48, 8, 4);
    ctx.fill();

    drawCaptionBar(ctx, w, h, [label, "UI / UX POLISH"], t, "rgba(12,14,20,0.85)", accent);
  }

  function renderArchifyPreview(ctx, w, h, t) {
    ctx.fillStyle = "#0b1320";
    ctx.fillRect(0, 0, w, h);

    const nodes = [
      [w * 0.2, h * 0.42, "#38bdf8", "INPUT"],
      [w * 0.5, h * 0.28, "#f2b94b", "ENGINE"],
      [w * 0.5, h * 0.58, "#f472b6", "GUARD"],
      [w * 0.8, h * 0.42, "#4ade80", "OUTPUT"]
    ];
    const links = [[0,1],[0,2],[1,3],[2,3]];
    ctx.strokeStyle = "rgba(148,163,184,0.45)";
    ctx.lineWidth = 2;
    links.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a][0], nodes[a][1]);
      ctx.lineTo(nodes[b][0], nodes[b][1]);
      ctx.stroke();
    });

    // Moving signal dot
    const p = (t * 0.7) % 1;
    const sx = w * (0.2 + p * 0.6);
    const sy = h * (0.42 - Math.sin(p * Math.PI) * 0.14);
    ctx.fillStyle = "#4fd1c5";
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();

    nodes.forEach(([x, y, col, lbl]) => {
      ctx.fillStyle = "#162032";
      drawRoundRect(ctx, x - 34, y - 16, 68, 32, 8);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f1f5f9";
      ctx.font = "700 9px IBM Plex Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText(lbl, x, y + 3);
    });
    drawCaptionBar(ctx, w, h, ["ARCHITECTURE", "SVG / WEBM"], t, "rgba(6,12,22,0.85)", "#4fd1c5");
  }

  window.renderSkillPreview = function (skillId, canvas, timeSeconds) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (RENDERERS[skillId]) {
      RENDERERS[skillId](ctx, rect.width, rect.height, timeSeconds);
    } else if (skillId === "archify") {
      renderArchifyPreview(ctx, rect.width, rect.height, timeSeconds);
    } else if (skillId.startsWith("threejs-")) {
      const palette = {
        "threejs-lighting": "#fbbf24",
        "threejs-shaders": "#c084fc",
        "threejs-physics": "#fb7185",
        "threejs-postprocessing": "#f472b6",
        "threejs-audio": "#34d399",
        "threejs-performance": "#4ade80"
      };
      renderThreejsGeneric(ctx, rect.width, rect.height, timeSeconds, palette[skillId] || "#38bdf8", skillId.replace("threejs-", "").toUpperCase());
    } else {
      const dPalette = {
        "ui-ux-pro-max": "#38bdf8",
        "hallmark": "#f2b94b",
        "impeccable": "#4fd1c5",
        "unslop": "#fb7185"
      };
      renderDesignGeneric(ctx, rect.width, rect.height, timeSeconds, dPalette[skillId] || "#a78bfa", skillId.toUpperCase());
    }
  };
})();
