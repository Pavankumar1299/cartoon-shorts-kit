// Pink Prison Cell Experiment · Custom textures, masonry blocks, cutting mat, paint cans, signs & stopwatch dial.
import * as THREE from "three";
import { worldMat } from "../../../kit/light";

const CACHE = new Map<string, THREE.CanvasTexture>();

export const makeTex = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
) => {
  const k = `${key}|${w}x${h}`;
  const hit = CACHE.get(k);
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
  CACHE.set(k, t);
  return t;
};

/** Painted running-bond cinderblock wall matching Rick's clean masonry lines */
export const cinderTex = (key: string, blockHex: string, mortarHex: string, rep: [number, number] = [6, 4]) =>
  makeTex(
    `cinder_${key}_${blockHex}`,
    512,
    512,
    (g, W, H) => {
      g.fillStyle = blockHex;
      g.fillRect(0, 0, W, H);
      const rows = 8, cols = 4, rw = W / cols, rh = H / rows;
      const base = new THREE.Color(blockHex);
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col <= cols; col++) {
          const offset = (r % 2) * (rw * 0.5);
          const shade = 0.94 + ((r * 11 + col * 7) % 5) * 0.025;
          const colC = base.clone().multiplyScalar(shade);
          g.fillStyle = `#${colC.getHexString()}`;
          g.fillRect(col * rw - offset + 3, r * rh + 3, rw - 6, rh - 6);
        }
      }
      g.strokeStyle = mortarHex;
      g.lineWidth = 4;
      for (let r = 0; r <= rows; r++) {
        g.beginPath();
        g.moveTo(0, r * rh);
        g.lineTo(W, r * rh);
        g.stroke();
      }
    },
    rep,
  );

/** Concrete floor texture */
export const floorTex = (hex = "#687f88") =>
  makeTex(
    `floor_${hex}`,
    512,
    512,
    (g, W, H) => {
      g.fillStyle = hex;
      g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(25,38,48,0.22)";
      g.lineWidth = 4;
      for (let i = 0; i <= 4; i++) {
        const p = (i * W) / 4;
        g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke();
        g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke();
      }
    },
    [6, 6],
  );

/** Pinned P-618 paper sign on wall (`f75..f112`) */
export const p618PaperNoticeTex = () =>
  makeTex("p618_notice", 512, 640, (g, W, H) => {
    g.fillStyle = "#efeae4";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "#b8b0a6";
    g.lineWidth = 8;
    g.strokeRect(4, 4, W - 8, H - 8);
    // Tape strips at top corners
    g.fillStyle = "rgba(218, 198, 148, 0.85)";
    g.fillRect(28, 12, 74, 24);
    g.fillRect(W - 102, 12, 74, 24);

    g.fillStyle = "#161a20";
    g.textAlign = "center";
    g.font = "900 72px Arial Black, sans-serif";
    g.fillText("P-618", W / 2, 155);
    g.font = "900 38px Arial Black, sans-serif";
    g.fillText("BAKER-MILLER PINK", W / 2, 232);
    g.strokeStyle = "#222";
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(58, 268); g.lineTo(W - 58, 268); g.stroke();
    g.font = "800 36px Arial Black, sans-serif";
    g.fillText("1 PINT RED", W / 2, 345);
    g.fillText("+ 1 GALLON WHITE", W / 2, 408);
    g.fillStyle = "#d42c28";
    g.font = "900 54px Arial Black, sans-serif";
    g.fillText("EXACTLY!", W / 2, 520);
  });

/** Green self-healing workbench cutting mat with P-618 formula rule strip */
export const cuttingMatTex = () =>
  makeTex("cutting_mat", 512, 512, (g, W, H) => {
    g.fillStyle = "#286848";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(225, 245, 232, 0.35)";
    g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) {
      const p = (i / 16) * W;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H - 56); g.stroke();
      g.beginPath(); g.moveTo(0, p * 0.88); g.lineTo(W, p * 0.88); g.stroke();
    }
    // White label border at bottom
    g.fillStyle = "#e8ece8";
    g.fillRect(14, H - 52, W - 28, 38);
    g.fillStyle = "#16241c";
    g.font = "900 22px Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("P-618 = 1 PT RED + 1 GAL WHITE", W / 2, H - 33);
  });

/** Paint can label wrap texture ("WHITE" or "RED") */
export const canLabelTex = (word: string, bg: string, fg: string, band: string) =>
  makeTex(`can_${word}_${bg}`, 512, 256, (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.fillStyle = band;
    g.fillRect(0, 0, W, 36);
    g.fillRect(0, H - 36, W, 36);
    g.fillStyle = fg;
    g.font = "900 84px Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(word, W * 0.5, H * 0.5);
  });

/** Pink swatch card held up by Scientist in Cell C-4 (`f255..f339`) */
export const p618SwatchTex = () =>
  makeTex("p618_swatch", 256, 360, (g, W, H) => {
    g.fillStyle = "#f79abe"; // exact sampled #f79abe Baker-Miller Pink!
    g.fillRect(0, 0, W, H - 72);
    g.fillStyle = "#f4f2ee";
    g.fillRect(0, H - 72, W, 72);
    g.strokeStyle = "#1a1c22";
    g.lineWidth = 8;
    g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = "#1a1c22";
    g.font = "900 38px Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("P-618", W / 2, H - 36);
  });

/** Stopwatch dial showing "15" in bright red (`f575..f605`) */
export const stopwatchDialTex = () =>
  makeTex("stopwatch_dial", 512, 512, (g, W, H) => {
    const cx = W / 2, cy = H / 2, R = 228;
    g.fillStyle = "#f6f5f0";
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    // 15-minute red pie highlight (0 to 90 deg)
    g.fillStyle = "rgba(220, 44, 44, 0.25)";
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, R - 20, -Math.PI / 2, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = "#181c22";
    g.lineWidth = 10;
    g.beginPath(); g.arc(cx, cy, R - 6, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.lineWidth = i % 3 === 0 ? 10 : 4;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * (R - 38), cy + Math.sin(a) * (R - 38));
      g.lineTo(cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14));
      g.stroke();
    }
    g.fillStyle = "#d82222";
    g.font = "900 72px Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("15", cx + 115, cy - 10);
    g.fillStyle = "#1a1e24";
    g.font = "800 32px Arial Black, sans-serif";
    g.fillText("MIN", cx + 115, cy + 44);
    // Bold needle locked right at 15!
    g.strokeStyle = "#d82222";
    g.lineWidth = 14;
    g.beginPath(); g.moveTo(cx - 25, cy); g.lineTo(cx + R - 55, cy); g.stroke();
    g.fillStyle = "#181c22";
    g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.fill();
  });

export const makeBoardSign = (w: number, h: number, bg: string, fg: string, border: string, text: string, key: string) => {
  const t = makeTex(`sign_${key}_${text}`, 512, Math.max(128, Math.round(512 * (h / w))), (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = border;
    g.lineWidth = 10;
    g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = fg;
    g.font = `900 ${Math.round(H * 0.56)}px "Arial Black", sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, W / 2, H / 2);
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), worldMat("#ffffff", { shine: 0.15, map: t }));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

/** Feathered radial-soft volumetric beam gradient texture (zero hard cone borders!) */
export const softBeamTex = (hex = "#d8f0ff") =>
  makeTex(`beam_${hex}`, 256, 512, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const c = new THREE.Color(hex);
    const r = Math.round(c.r * 255), gn = Math.round(c.g * 255), b = Math.round(c.b * 255);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0.0, `rgba(${r},${gn},${b},0.34)`);
    gr.addColorStop(0.45, `rgba(${r},${gn},${b},0.16)`);
    gr.addColorStop(1.0, `rgba(${r},${gn},${b},0.0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    // Feather left & right sides smoothly
    g.globalCompositeOperation = "destination-in";
    const gh = g.createLinearGradient(0, 0, W, 0);
    gh.addColorStop(0.0, "rgba(0,0,0,0)");
    gh.addColorStop(0.25, "rgba(0,0,0,1)");
    gh.addColorStop(0.75, "rgba(0,0,0,1)");
    gh.addColorStop(1.0, "rgba(0,0,0,0)");
    g.fillStyle = gh;
    g.fillRect(0, 0, W, H);
  });

/** Crisp striped ochre-brown tie graphic */
export const tieTex = () =>
  makeTex("sci_tie_v3", 128, 320, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const cx = W / 2;
    g.fillStyle = "#b87c38";
    g.beginPath();
    g.moveTo(cx - 24, 6);
    g.lineTo(cx + 24, 6);
    g.lineTo(cx + 16, 44);
    g.lineTo(cx + 32, H - 54);
    g.lineTo(cx, H - 6);
    g.lineTo(cx - 32, H - 54);
    g.lineTo(cx - 16, 44);
    g.closePath();
    g.fill();
    g.strokeStyle = "#f7f3ea";
    g.lineWidth = 8;
    for (let y = 55; y < H - 30; y += 36) {
      g.beginPath(); g.moveTo(cx - 26, y + 14); g.lineTo(cx + 26, y - 6); g.stroke();
    }
    g.strokeStyle = "#221a1e";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx - 24, 6); g.lineTo(cx + 24, 6); g.lineTo(cx + 16, 44);
    g.lineTo(cx + 32, H - 54); g.lineTo(cx, H - 6); g.lineTo(cx - 32, H - 54); g.lineTo(cx - 16, 44);
    g.closePath();
    g.stroke();
  });

/** Digital gram scale top texture ("0.0 g") matching REF f210 */
export const gramScaleTex = () =>
  makeTex("gram_scale_v3", 256, 320, (g, W, H) => {
    g.fillStyle = "#d6dade";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "#525b66";
    g.lineWidth = 10;
    g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = "#1d2e24";
    g.fillRect(36, H - 86, W - 72, 58);
    g.fillStyle = "#8af4a8";
    g.font = "900 38px Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("0.0 g", W / 2, H - 57);
  });

/** Fluid crimson swirl inside white paint bucket matching REF f210 */
export const fluidPaintTex = () =>
  makeTex("fluid_paint_v3", 512, 512, (g, W, H) => {
    g.fillStyle = "#f4f2ec";
    g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    g.fillStyle = "#e02026";
    g.beginPath(); g.ellipse(cx + 12, cy + 8, 138, 118, 0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ec4450";
    g.beginPath(); g.ellipse(cx + 26, cy - 8, 82, 62, -0.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#f49abe";
    g.lineWidth = 22;
    g.beginPath(); g.arc(cx, cy, 165, 0.4, 2.7); g.stroke();
    g.strokeStyle = "#e02026";
    g.lineWidth = 14;
    g.beginPath(); g.arc(cx, cy, 150, 3.3, 5.6); g.stroke();
  });
