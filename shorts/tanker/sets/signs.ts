// Industrial textures, gauges, signs, and desaturated matte architectural surfaces for Tanker.
import * as THREE from "three";
import { worldMat } from "../../../kit/light";

const TEX_CACHE = new Map<string, THREE.CanvasTexture>();

export const signTex = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture => {
  const k = `${key}|${w}x${h}`;
  const hit = TEX_CACHE.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  TEX_CACHE.set(k, t);
  return t;
};

/** Stencil industrial placard: crisp bold letters + metallic rivets at corners */
export const makeSignBoard = (
  w: number,
  h: number,
  bg: string,
  fg: string,
  border: string,
  lines: string[],
  key: string,
) => {
  const t = signTex(key, 512, Math.round(512 * (h / w)), (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = border;
    g.lineWidth = Math.max(8, W * 0.025);
    g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, W - g.lineWidth, H - g.lineWidth);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const fsz = lines.length === 1 ? Math.min(H * 0.56, (W * 0.85) / Math.max(4, lines[0].length * 0.6)) : H / (lines.length * 1.45);
    g.font = `900 ${Math.round(fsz)}px "Arial Black", Impact, sans-serif`;
    lines.forEach((ln, idx) => {
      const y = ((idx + 0.5) / lines.length) * H;
      g.fillText(ln, W / 2, y);
    });
    // Corner hex bolts
    g.fillStyle = "#3c424c";
    for (const [bx, by] of [[18, 18], [W - 18, 18], [18, H - 18], [W - 18, H - 18]]) {
      g.beginPath(); g.arc(bx, by, 7, 0, Math.PI * 2); g.fill();
    }
  });
  const m = worldMat("#ffffff", { shine: 0.25, map: t });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), m);
  plate.castShadow = true;
  plate.receiveShadow = true;
  return plate;
};

/** Desaturated matte crushed ballast gravel floor texture (C50 ~ 12) */
export const gravelTex = (night = false) =>
  signTex(night ? "gravel_night" : "gravel_day", 512, 512, (g, W, H) => {
    g.fillStyle = night ? "#3a404a" : "#8e8c87";
    g.fillRect(0, 0, W, H);
    let seed = 1337;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1800; i++) {
      const v = Math.round((night ? 46 : 122) + rnd() * (night ? 32 : 42));
      g.fillStyle = `rgb(${v},${v + (night ? 4 : 0)},${v + (night ? 9 : -2)})`;
      g.fillRect(rnd() * W, rnd() * H, 4 + rnd() * 6, 3 + rnd() * 5);
    }
  }, [16, 16]);

/** Desaturated concrete wash apron texture with subtle expansion seams */
export const concreteTex = (night = false) =>
  signTex(night ? "conc_night" : "conc_day_v2", 512, 512, (g, W, H) => {
    g.fillStyle = night ? "#343c48" : "#888c8a";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = night ? "#222832" : "#646866";
    g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) {
      const p = (i * W) / 4;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke();
    }
  }, [8, 8]);

/** Riveted silver steel tank hull wrap texture */
export const tankSteelTex = (coolTint = false) =>
  signTex(coolTint ? "tank_cool" : "tank_steel", 1024, 512, (g, W, H) => {
    g.fillStyle = coolTint ? "#8899ad" : "#c0c5cb";
    g.fillRect(0, 0, W, H);
    // Seam bands + subtle brushing
    for (let x = 0; x < W; x += 128) {
      g.fillStyle = coolTint ? "rgba(38,52,72,0.22)" : "rgba(70,78,88,0.18)";
      g.fillRect(x, 0, 5, H);
      for (let y = 16; y < H; y += 28) {
        g.fillStyle = coolTint ? "#58687a" : "#7e8590";
        g.beginPath(); g.arc(x + 12, y, 3.2, 0, Math.PI * 2); g.fill();
      }
    }
    // Clean stencil markings on center panel
    g.fillStyle = "#262b32";
    g.font = "900 42px Arial Black, sans-serif";
    g.textAlign = "center";
    g.fillText("TANK 402 · STEAM", W * 0.5, H * 0.52);
  });

/** Corrugated galvanized wall siding texture */
export const corrugatedTex = () =>
  signTex("corrugated", 256, 256, (g, W, H) => {
    for (let x = 0; x < W; x += 16) {
      g.fillStyle = "#8d949c";
      g.fillRect(x, 0, 8, H);
      g.fillStyle = "#6c727a";
      g.fillRect(x + 8, 0, 8, H);
    }
  }, [5, 2]);

/** PSI / VAC pressure dial face texture with red danger sector */
export const gaugeDialTex = () =>
  signTex("gauge_dial", 512, 512, (g, W, H) => {
    const cx = W / 2, cy = H / 2, R = 228;
    g.fillStyle = "#ece9e1";
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    // Red vacuum / danger arc on left half (pi*0.75 to pi*1.35)
    g.strokeStyle = "#cf2c24";
    g.lineWidth = 34;
    g.beginPath(); g.arc(cx, cy, R - 46, Math.PI * 0.85, Math.PI * 1.48); g.stroke();
    // Tick marks
    g.strokeStyle = "#1c2026";
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * 0.78 + (i / 12) * Math.PI * 1.44;
      g.lineWidth = i % 3 === 0 ? 7 : 3;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * (R - 64), cy + Math.sin(a) * (R - 64));
      g.lineTo(cx + Math.cos(a) * (R - 22), cy + Math.sin(a) * (R - 22));
      g.stroke();
    }
    g.fillStyle = "#1c2026";
    g.font = "900 42px Arial Black, sans-serif";
    g.textAlign = "center";
    g.fillText("PSI / VAC", cx, cy + 72);
    g.fillStyle = "#cf2c24";
    g.font = "900 32px Arial Black, sans-serif";
    g.fillText("DANGER", cx - 88, cy - 30);
  });

/** Wall clock face texture */
export const clockDialTex = () =>
  signTex("clock_dial", 512, 512, (g, W, H) => {
    const cx = W / 2, cy = H / 2, R = 228;
    g.fillStyle = "#f2efe6";
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#22262c";
    g.lineWidth = 10;
    g.beginPath(); g.arc(cx, cy, R - 8, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.lineWidth = i % 3 === 0 ? 9 : 4;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * (R - 38), cy + Math.sin(a) * (R - 38));
      g.lineTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18));
      g.stroke();
    }
    g.fillStyle = "#20242c";
    g.font = "900 44px Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("12", cx, cy - 150);
    g.fillText("3", cx + 152, cy);
    g.fillText("6", cx, cy + 152);
    g.fillText("9", cx - 152, cy);
  });

/** Office green tile wainscot texture (desaturated sage matte) */
export const officeTileTex = () =>
  signTex("office_tile", 512, 512, (g, W, H) => {
    g.fillStyle = "#7a8d82";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "#5c6c62";
    g.lineWidth = 4;
    for (let i = 0; i <= 8; i++) {
      const p = (i * W) / 8;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke();
    }
  }, [6, 3]);
