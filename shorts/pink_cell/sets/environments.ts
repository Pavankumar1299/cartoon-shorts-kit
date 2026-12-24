// Pink Prison Cell Experiment · FOUR MATCHED ARCHITECTURAL SETS (Cellblock, Paint Shop, Cell C-4 Coat 1, POD C Cafeteria).
import * as THREE from "three";
import { worldMat } from "../../../kit/light";
import { inkOutline } from "../../../kit/ink";
import { CELLBLOCK_X, SHOP_X, CELL_IN_X, CAFE_X, BENCH_Y } from "../layout";
import {
  cinderTex, floorTex, p618PaperNoticeTex, cuttingMatTex,
  canLabelTex, makeBoardSign, softBeamTex, gramScaleTex, fluidPaintTex,
} from "./textures";

export interface SetsHandle {
  group: THREE.Group;
  update: (F: number) => void;
}

const msh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p);
  m.rotation.set(...r);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

/** Clerestory barred window + soft feathered volumetric beam plane (zero hard cone edges!) */
function makeBarredWindow(w: number, h: number, beamColor = "#d8f0ff") {
  const g = new THREE.Group();
  const frameMat = worldMat("#586876", { shine: 0.18 });
  const glowGlass = new THREE.MeshBasicMaterial({ color: "#eaf6ff", toneMapped: false });
  g.add(
    msh(new THREE.PlaneGeometry(w, h), glowGlass, [0, 0, 0.01]),
    msh(new THREE.BoxGeometry(w + 0.1, 0.07, 0.12), frameMat, [0, h / 2, 0.03]),
    msh(new THREE.BoxGeometry(w + 0.1, 0.07, 0.12), frameMat, [0, -h / 2, 0.03]),
    msh(new THREE.BoxGeometry(0.07, h, 0.12), frameMat, [-w / 2, 0, 0.03]),
    msh(new THREE.BoxGeometry(0.07, h, 0.12), frameMat, [w / 2, 0, 0.03]),
  );
  const bars = Math.max(3, Math.round(w / 0.24));
  for (let i = 1; i < bars; i++) {
    const bx = -w / 2 + (i / bars) * w;
    g.add(msh(new THREE.CylinderGeometry(0.014, 0.014, h, 6), frameMat, [bx, 0, 0.03]));
  }
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.45, 4.4),
    new THREE.MeshBasicMaterial({
      map: softBeamTex(beamColor),
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  beam.position.set(0.32, -1.85, 0.95);
  beam.rotation.set(0.55, 0.12, -0.22);
  g.add(beam);
  return g;
}

export function buildPinkSets(): SetsHandle {
  const root = new THREE.Group();

  // =========================================================================
  // 1) CELLBLOCK CORRIDOR (X = 0) -> Shots 1 (f0..111) & 5-6 (f432..605)
  // =========================================================================
  const cellblock = new THREE.Group();
  cellblock.position.set(CELLBLOCK_X, 0, 0);
  const cbWall = worldMat("#ffffff", { shine: 0.05, map: cinderTex("cb", "#346276", "#1e3d4c", [7, 4]) });
  const cbFloor = worldMat("#ffffff", { shine: 0.14, map: floorTex("#687f88") });
  const yellowLine = worldMat("#e4be2e", { shine: 0.1 });
  const darkSteel = worldMat("#2c3844", { shine: 0.3 });
  const pinkWallInterior = worldMat("#f79abe", { shine: 0.06, map: cinderTex("p618_int", "#f496ba", "#c86c92", [3, 3]) });

  cellblock.add(
    msh(new THREE.PlaneGeometry(24, 16).rotateX(-Math.PI / 2), cbFloor, [0, 0, 0]),
    msh(new THREE.BoxGeometry(16, 0.015, 0.18), yellowLine, [0, 0.008, 0.45]),
    // Back corridor wall split cleanly around open C-4 doorway (x = -0.58 .. +0.58, y = 0 .. 2.35)
    msh(new THREE.BoxGeometry(7.0, 5.5, 0.2), cbWall, [-4.08, 2.75, -1.65]),
    msh(new THREE.BoxGeometry(9.0, 5.5, 0.2), cbWall, [5.08, 2.75, -1.65]),
    msh(new THREE.BoxGeometry(1.2, 3.15, 0.2), cbWall, [0, 3.92, -1.65]),
    // Side walls enclosing space
    msh(new THREE.BoxGeometry(0.2, 5.5, 10), cbWall, [-4.8, 2.75, 2.0]),
    msh(new THREE.BoxGeometry(0.2, 5.5, 10), cbWall, [5.8, 2.75, 2.0]),
  );

  // Open heavy steel cell door swung open left + "C-4" header plaque
  const doorFrame = new THREE.Group();
  doorFrame.add(
    msh(new THREE.BoxGeometry(0.1, 2.4, 0.26), darkSteel, [-0.58, 1.2, -1.62]),
    msh(new THREE.BoxGeometry(0.1, 2.4, 0.26), darkSteel, [0.58, 1.2, -1.62]),
    msh(new THREE.BoxGeometry(1.26, 0.12, 0.26), darkSteel, [0, 2.38, -1.62]),
    // Swung open door leaf
    msh(new THREE.BoxGeometry(1.06, 2.32, 0.08), darkSteel, [-0.95, 1.16, -1.18], [0, 0.92, 0]),
  );
  const c4Plaque = makeBoardSign(0.68, 0.24, "#24303c", "#f4f6f8", "#7e98ac", "C-4", "sign_c4");
  c4Plaque.position.set(0, 2.62, -1.52);
  cellblock.add(doorFrame, c4Plaque);

  // Glowing pink C-4 room visible through open doorway (lit softly from inside!)
  const innerChamber = new THREE.Group();
  innerChamber.add(
    msh(new THREE.BoxGeometry(3.2, 2.8, 0.15), pinkWallInterior, [0, 1.4, -3.7]),
    msh(new THREE.BoxGeometry(0.15, 2.8, 2.2), pinkWallInterior, [-1.5, 1.4, -2.6]),
    msh(new THREE.BoxGeometry(0.15, 2.8, 2.2), pinkWallInterior, [1.5, 1.4, -2.6]),
    msh(new THREE.PlaneGeometry(3.0, 2.2).rotateX(-Math.PI / 2), worldMat("#e4b0c6", { shine: 0.1 }), [0, 0.01, -2.65]),
  );
  const cellPinkGlow = new THREE.PointLight("#ff8ec4", 8.5, 5.5, 1.2);
  cellPinkGlow.position.set(0, 1.85, -2.3);
  innerChamber.add(cellPinkGlow);
  cellblock.add(innerChamber);

  // Fresh pink paint roller strip along corridor trim beside C-4 (f0..f63 animated height!)
  const freshPaintStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 1.8),
    new THREE.MeshBasicMaterial({ color: "#f462a8", toneMapped: false }),
  );
  freshPaintStrip.position.set(0.76, 1.35, -1.53);
  cellblock.add(freshPaintStrip);

  // "P-618 BAKER-MILLER PINK" wall formula paper pinned cleanly away from pink door edge (`f77..f112`)
  const p618Note = msh(
    new THREE.PlaneGeometry(0.56, 0.70),
    new THREE.MeshBasicMaterial({ map: p618PaperNoticeTex(), toneMapped: false }),
    [2.55, 1.68, -1.53],
  );
  p618Note.castShadow = false;
  cellblock.add(p618Note);

  // High barred clerestory windows + light rays
  for (const wx of [-2.4, 0.0, 2.6]) {
    const win = makeBarredWindow(1.55, 0.68);
    win.position.set(wx, 3.65, -1.53);
    cellblock.add(win);
  }
  inkOutline(doorFrame, { width: 0.014, min: 1.5, max: 5 });
  root.add(cellblock);

  // =========================================================================
  // 2) PAINT SHOP (X = 100) -> Shot 2 (f112..f246)
  // =========================================================================
  const shop = new THREE.Group();
  shop.position.set(SHOP_X, 0, 0);
  const shopWall = worldMat("#ffffff", { shine: 0.04, map: cinderTex("shop", "#76847d", "#54605a", [6, 4]) });
  const oakWood = worldMat("#966238", { shine: 0.18 });
  const matGreen = worldMat("#ffffff", { shine: 0.08, map: cuttingMatTex() });
  const steelMat = worldMat("#a4aeb8", { shine: 0.65 });

  shop.add(
    msh(new THREE.PlaneGeometry(18, 14).rotateX(-Math.PI / 2), worldMat("#58625e", { shine: 0.08 }), [0, 0, 0]),
    msh(new THREE.BoxGeometry(12, 5.2, 0.2), shopWall, [0, 2.6, -2.2]),
    msh(new THREE.BoxGeometry(0.2, 5.2, 8), shopWall, [-4.2, 2.6, 0.5]),
    msh(new THREE.BoxGeometry(0.2, 5.2, 8), shopWall, [4.2, 2.6, 0.5]),
  );

  // 12-pane backlit window on right back wall
  const shopWin = makeBarredWindow(1.75, 1.25, "#fff8e6");
  shopWin.position.set(1.45, 2.08, -2.06);
  shop.add(shopWin);

  // Metal shelving rack on left back wall + colored paint cans + "PAINT SHOP" sign
  const rack = new THREE.Group();
  rack.position.set(-1.75, 0, -1.85);
  rack.add(
    msh(new THREE.BoxGeometry(1.6, 0.05, 0.5), steelMat, [0, 1.0, 0]),
    msh(new THREE.BoxGeometry(1.6, 0.05, 0.5), steelMat, [0, 1.75, 0]),
    msh(new THREE.BoxGeometry(1.6, 0.05, 0.5), steelMat, [0, 2.45, 0]),
    msh(new THREE.BoxGeometry(0.06, 2.5, 0.45), steelMat, [-0.76, 1.25, 0]),
    msh(new THREE.BoxGeometry(0.06, 2.5, 0.45), steelMat, [0.76, 1.25, 0]),
  );
  const canCols = ["#d6342c", "#2d6cb4", "#e4b82c", "#ea7ca8", "#489e68", "#d6342c"];
  canCols.forEach((c, idx) => {
    rack.add(msh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12), worldMat(c, { shine: 0.4 }), [-0.52 + (idx % 3) * 0.5, idx < 3 ? 1.16 : 1.91, 0]));
  });
  const shopSign = makeBoardSign(1.25, 0.34, "#24302a", "#f4f4ec", "#9cb0a4", "PAINT SHOP", "sign_paint_shop");
  shopSign.position.set(0, 2.82, 0.05);
  rack.add(shopSign);
  shop.add(rack);

  // Heavy Oak Workbench + Green Grid Cutting Mat (`y = BENCH_Y = 0.95`)
  shop.add(
    msh(new THREE.BoxGeometry(3.4, 0.1, 1.28), oakWood, [0, BENCH_Y - 0.05, -0.15]),
    msh(new THREE.BoxGeometry(0.14, 0.9, 1.1), oakWood, [-1.45, 0.45, -0.15]),
    msh(new THREE.BoxGeometry(0.14, 0.9, 1.1), oakWood, [1.45, 0.45, -0.15]),
    msh(new THREE.BoxGeometry(1.5, 0.014, 0.95), matGreen, [0, BENCH_Y + 0.007, -0.12]),
  );

  // Centered 1-Gallon "WHITE" bucket (`[0.08, BENCH_Y + 0.014, -0.10]`) + Digital "0.0 g" Scale + Bucket Lid matching REF f210!
  const whiteLabel = worldMat("#ffffff", { shine: 0.4, map: canLabelTex("WHITE", "#eaeae6", "#22262e", "#2d60a8") });
  const bucketGrp = new THREE.Group();
  bucketGrp.position.set(0.08, BENCH_Y + 0.014, -0.10);
  bucketGrp.add(
    msh(new THREE.CylinderGeometry(0.24, 0.22, 0.34, 28, 1, true), whiteLabel, [0, 0.17, 0]),
    msh(new THREE.TorusGeometry(0.24, 0.015, 8, 28).rotateX(Math.PI / 2), steelMat, [0, 0.34, 0]),
    msh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), steelMat, [0, 0.01, 0]),
  );

  // Digital gram scale under/beside bucket & white bucket lid on table (`REF f210`)
  const scaleMesh = msh(new THREE.BoxGeometry(0.36, 0.05, 0.44), worldMat("#ffffff", { shine: 0.2, map: gramScaleTex() }), [-0.28, BENCH_Y + 0.04, -0.05]);
  const lidMesh = msh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 24), worldMat("#f0eee8", { shine: 0.3 }), [0.42, BENCH_Y + 0.03, 0.16]);
  shop.add(scaleMesh, lidMesh);

  // Animated Fluid Swirl Surface inside bucket (White -> Fluid Crimson Swirl -> Baker-Miller Pink #f49abe)
  const paintPoolMat = new THREE.MeshStandardMaterial({ color: "#f6f4ef", roughness: 0.15, metalness: 0.05 });
  const paintPool = new THREE.Mesh(new THREE.CircleGeometry(0.23, 28).rotateX(-Math.PI / 2), paintPoolMat);
  paintPool.position.set(0, 0.28, 0);
  bucketGrp.add(paintPool);

  const swirlDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.224, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: fluidPaintTex(), transparent: true, opacity: 0.0, toneMapped: false }),
  );
  swirlDisc.position.set(0, 0.285, 0);
  bucketGrp.add(swirlDisc);

  // Wooden Stir Stick inside bucket (orbits during f205..f245)
  const stirStick = msh(new THREE.BoxGeometry(0.032, 0.48, 0.012), worldMat("#d2a46c", { shine: 0.08 }), [0.06, 0.38, 0], [0.22, 0, -0.18]);
  bucketGrp.add(stirStick);
  shop.add(bucketGrp);

  // Tilted "RED" Pint Paint Can + glossy crimson pour stream (visible overhead in `f170..f245`!)
  const redCanMat = worldMat("#ffffff", { shine: 0.4, map: canLabelTex("RED", "#d82824", "#ffffff", "#eceae4") });
  const redPintCan = new THREE.Group();
  redPintCan.add(
    msh(new THREE.CylinderGeometry(0.11, 0.11, 0.20, 20), redCanMat, [0, 0, 0]),
    msh(new THREE.TorusGeometry(0.11, 0.01, 6, 20).rotateX(Math.PI / 2), steelMat, [0, 0.1, 0]),
  );
  shop.add(redPintCan);

  const pourStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.028, 0.38, 10),
    new THREE.MeshBasicMaterial({ color: "#e02026", toneMapped: false }),
  );
  shop.add(pourStream);
  inkOutline(bucketGrp, { width: 0.01, min: 1.0, max: 3.5 });
  root.add(shop);

  // =========================================================================
  // 3) CELL C-4 INTERIOR - WRONG COAT #f545a5 (X = 200) -> Shot 3 (f246..340)
  // =========================================================================
  const cellIn = new THREE.Group();
  cellIn.position.set(CELL_IN_X, 0, 0);
  const wrongPinkWall = worldMat("#ffffff", { shine: 0.05, map: cinderTex("wrong_coat", "#f545a5", "#c0287a", [6, 4]) });
  const whiteMetal = worldMat("#eaedf2", { shine: 0.45 });

  const cellCeil = msh(new THREE.PlaneGeometry(6.0, 6.0).rotateX(Math.PI / 2), worldMat("#e44898", { shine: 0.04 }), [0, 4.5, 0.2]);
  cellCeil.castShadow = false; // never block overhead directional light!
  cellIn.add(
    msh(new THREE.PlaneGeometry(14, 12).rotateX(-Math.PI / 2), worldMat("#c87da2", { shine: 0.12 }), [0, 0, 0]),
    msh(new THREE.BoxGeometry(6.0, 4.6, 0.2), wrongPinkWall, [0, 2.3, -1.8]),
    msh(new THREE.BoxGeometry(0.2, 4.6, 6.0), wrongPinkWall, [-2.4, 2.3, 0.5]),
    msh(new THREE.BoxGeometry(0.2, 4.6, 6.0), wrongPinkWall, [2.4, 2.3, 0.5]),
    cellCeil,
  );
  const cellIntLight = new THREE.PointLight("#ffeaf4", 9.0, 12, 1.0);
  cellIntLight.position.set(0, 3.2, 0.4);
  cellIn.add(cellIntLight);

  // High barred cell window framed cleanly right behind Scientist in S03b!
  const cellWin = makeBarredWindow(1.35, 0.54, "#ffd6ea");
  cellWin.position.set(-0.15, 2.35, -1.68);
  cellIn.add(cellWin);

  const cageLight = new THREE.Group();
  cageLight.position.set(0, 3.8, -0.6);
  cageLight.add(
    msh(new THREE.BoxGeometry(1.35, 0.08, 0.28), darkSteel, [0, 0.1, 0]),
    msh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), [0, 0.02, 0]),
  );
  cellIn.add(cageLight);

  // White Bunk Frame left + Stainless Prison Toilet/Sink right (matching f255..f285 silhouette)
  cellIn.add(
    msh(new THREE.BoxGeometry(0.95, 0.12, 1.9), whiteMetal, [-1.85, 0.72, -0.65]),
    msh(new THREE.BoxGeometry(0.95, 0.12, 1.9), whiteMetal, [-1.85, 1.68, -0.65]),
    msh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 8), whiteMetal, [-1.4, 1.05, 0.25]),
    msh(new THREE.CylinderGeometry(0.24, 0.18, 0.55, 14), steelMat, [1.95, 0.28, -0.9]),
    msh(new THREE.BoxGeometry(0.42, 0.22, 0.36), steelMat, [1.95, 0.92, -1.45]),
  );
  root.add(cellIn);

  // =========================================================================
  // 4) POD C CAFETERIA (X = 300) -> Shot 4 (f340..432)
  // =========================================================================
  const cafe = new THREE.Group();
  cafe.position.set(CAFE_X, 0, 0);
  const cafeWall = worldMat("#ffffff", { shine: 0.05, map: cinderTex("cafe", "#6586a7", "#486886", [7, 4]) });
  const benchBlue = worldMat("#4b7fbb", { shine: 0.32 });

  cafe.add(
    msh(new THREE.PlaneGeometry(20, 16).rotateX(-Math.PI / 2), worldMat("#5b748c", { shine: 0.1 }), [0, 0, 0]),
    msh(new THREE.BoxGeometry(16, 6.0, 0.2), cafeWall, [0, 3.0, -3.2]),
    // Upper tier catwalk balcony + rail + high barred windows
    msh(new THREE.BoxGeometry(16, 0.18, 1.1), worldMat("#4e6d8c", { shine: 0.2 }), [0, 2.6, -2.65]),
    msh(new THREE.BoxGeometry(16, 0.06, 0.06), darkSteel, [0, 3.35, -2.14]),
  );
  for (let rx = -5; rx <= 5; rx += 1.0) {
    cafe.add(msh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), darkSteel, [rx, 3.0, -2.14]));
  }
  for (const wx of [-3.0, 0.2, 3.2]) {
    const w = makeBarredWindow(1.8, 0.72);
    w.position.set(wx, 4.15, -3.08);
    cafe.add(w);
  }
  // Hanging "POD C" sign banner high above balcony
  const podSign = makeBoardSign(1.05, 0.34, "#4b7fbb", "#f6f8fc", "#284c76", "POD C", "sign_pod_c");
  podSign.castShadow = false;
  podSign.position.set(0.05, 2.75, -1.75);
  cafe.add(podSign);

  // Blue steel cafeteria table + bench + yellow meal trays + white coffee mugs (`f345..f420`)
  const table = new THREE.Group();
  table.position.set(0, 0, -0.18);
  table.add(
    msh(new THREE.BoxGeometry(2.8, 0.07, 0.92), benchBlue, [0, 0.78, 0]),
    msh(new THREE.BoxGeometry(2.6, 0.06, 0.34), benchBlue, [0, 0.42, -0.72]),
    msh(new THREE.BoxGeometry(2.6, 0.06, 0.34), benchBlue, [0, 0.42, 0.72]),
    msh(new THREE.BoxGeometry(0.1, 0.76, 0.1), darkSteel, [-0.95, 0.38, 0]),
    msh(new THREE.BoxGeometry(0.1, 0.76, 0.1), darkSteel, [0.95, 0.38, 0]),
  );
  // Yellow trays, donuts, white coffee mugs on tabletop
  for (const tx of [-0.52, 0.42]) {
    table.add(
      msh(new THREE.BoxGeometry(0.46, 0.02, 0.32), worldMat("#f2c834", { shine: 0.2 }), [tx, 0.825, 0.05]),
      msh(new THREE.TorusGeometry(0.05, 0.022, 8, 14).rotateX(Math.PI / 2), worldMat("#c4763c", { shine: 0.1 }), [tx - 0.06, 0.85, 0.05]),
      msh(new THREE.CylinderGeometry(0.052, 0.046, 0.11, 12), worldMat("#f4f2ee", { shine: 0.45 }), [tx + 0.22, 0.87, -0.1]),
    );
  }
  cafe.add(table);
  inkOutline(table, { width: 0.012, min: 1.5, max: 4 });
  root.add(cafe);

  // =========================================================================
  // PER-FRAME ANIMATION UPDATE
  // =========================================================================
  const update = (F: number) => {
    const inShop = F >= 112 && F < 246;
    const inCellIn = F >= 246 && F < 340;
    const inCafe = F >= 340 && F < 432;
    const inCellblock = !inShop && !inCellIn && !inCafe;

    cellblock.visible = inCellblock;
    shop.visible = inShop;
    cellIn.visible = inCellIn;
    cafe.visible = inCafe;

    // 1) Cellblock wet paint roller stripe animates up during f0..f63
    if (inCellblock) {
      const kRoll = Math.min(1, Math.max(0, F / 60));
      freshPaintStrip.visible = F < 112;
      freshPaintStrip.scale.y = 0.25 + 0.75 * kRoll;
      freshPaintStrip.position.y = 0.75 + 0.65 * kRoll;
    }

    // 2) Paint Shop red pour + spiral swirl + Baker-Miller Pink transition (`f112..f246`)
    if (inShop) {
      const pourK = Math.min(1, Math.max(0, (F - 172) / 28));
      const mixK = Math.min(1, Math.max(0, (F - 204) / 34));
      // Red pint can glides off to top-right rim of bucket so center overhead paint mixing reads crystal clear!
      redPintCan.visible = F < 235;
      redPintCan.position.set(0.32 - pourK * 0.06, BENCH_Y + 0.58 - pourK * 0.04, -0.32);
      redPintCan.rotation.set(0.25, 0.15, 0.25 + pourK * 1.15);

      const pouring = F >= 182 && F <= 208;
      pourStream.visible = pouring;
      pourStream.position.set(0.14, BENCH_Y + 0.42, -0.20);

      // Pool color turns smoothly from creamy white (#f6f4ef) -> fluid crimson swirl -> Baker-Miller Pink (#f49abe)!
      paintPoolMat.color.lerpColors(new THREE.Color("#f6f4ef"), new THREE.Color("#f49abe"), mixK);
      const swMat = swirlDisc.material as THREE.MeshBasicMaterial;
      const showSw = F >= 186 && F <= 238;
      swirlDisc.visible = showSw;
      swirlDisc.rotation.y = (F - 186) * 0.24;
      swMat.opacity = showSw ? Math.min(1, (F - 186) / 10) * (1 - Math.max(0, (F - 222) / 16)) : 0;

      // Wooden stir stick swirls round inside bucket on f204..f245
      const stirAng = Math.max(0, F - 204) * 0.35;
      stirStick.position.set(Math.cos(stirAng) * 0.08, 0.38, Math.sin(stirAng) * 0.08);
    }
  };

  return { group: root, update };
}
