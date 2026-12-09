// fix-opening-studio.mjs
import fs from "node:fs";
import path from "node:path";

const candidates = [
  "OpeningStudio.tsx",
  "src/OpeningStudio.tsx",
  "src/components/OpeningStudio.tsx",
  "components/OpeningStudio.tsx",
  "components/studio/OpeningStudio.tsx",
];

const targetPath = process.argv[2] || candidates.find((p) => fs.existsSync(p));

if (!targetPath || !fs.existsSync(targetPath)) {
  console.error("❌ No se encontró OpeningStudio.tsx. Pasá la ruta como argumento:");
  console.error("   node fix-opening-studio.mjs ruta/a/OpeningStudio.tsx");
  process.exit(1);
}

let code = fs.readFileSync(targetPath, "utf8");
let applied = 0;

// 1. Arreglar orientación vertical de las palmeras en drawRetroPalmSvg
const oldPalmFn = `    // The supplied SVG uses a negative Y scale (SVG origin is top-left).
    // Flip the path vertically while anchoring its bottom at baseY.
    ctx.translate(baseX, baseY - height);
    ctx.scale(unit * flip, -unit);
    ctx.translate(0, -5810);`;

const newPalmFn = `    // Anclamos la base del tronco en baseY sin invertir verticalmente el path
    ctx.translate(baseX, baseY - height);
    ctx.scale(unit * flip, unit);`;

if (code.includes(oldPalmFn)) {
  code = code.replace(oldPalmFn, newPalmFn);
  applied++;
  console.log("✔ 1/3 Orientación de palmeras corregida en drawRetroPalmSvg");
} else {
  console.warn("⚠ No se encontró el bloque exacto de drawRetroPalmSvg");
}

// 2. Ubicar las palmeras a los costados del sol sobre la línea del horizonte
const oldPalmCall = `      // Exact user-provided SVG palms, scaled proportionally and mirrored on the right.
      const palmHeight = Math.min(h * 0.48, w * 0.19);
      drawRetroPalmSvg(ctx, w * 0.105, h * 0.925, palmHeight, 1);
      drawRetroPalmSvg(ctx, w * 0.895, h * 0.925, palmHeight, -1);`;

const newPalmCall = `      // Palmeras a ambos lados del sol, apoyadas sobre el horizonte
      const palmHeight = Math.min(h * 0.42, w * 0.22);
      const palmBaseY = horizon + minDim * 0.015;
      drawRetroPalmSvg(ctx, w * 0.16, palmBaseY, palmHeight, 1);
      drawRetroPalmSvg(ctx, w * 0.84, palmBaseY, palmHeight, -1);`;

if (code.includes(oldPalmCall)) {
  code = code.replace(oldPalmCall, newPalmCall);
  applied++;
  console.log("✔ 2/3 Posición de palmeras ajustada al horizonte en Retro Wave");
} else {
  console.warn("⚠ No se encontró el bloque exacto de llamada a drawRetroPalmSvg");
}

// 3. Arreglar doble multiplicación por `m` en las estrellas de Space Journey
const oldSpaceCase = `    case 'space-journey': {
      for(let i=0;i<50;i++){const x=(i*131)%w,y=(i*79)%h,r=m*(.0015+(i%4)*.001);ctx.fillStyle=i%5?'#e0f2fe':'#c4b5fd';ctx.globalAlpha=.3+.6*Math.abs(Math.sin(t*2+i));ctx.beginPath();ctx.arc(x,y,r*m*3,0,Math.PI*2);ctx.fill();}
      glow(w*.78,h*.24,m*.24,primary,.22);break;
    }`;

const newSpaceCase = `    case 'space-journey': {
      for (let i = 0; i < 50; i++) {
        const x = (i * 131) % w;
        const y = (i * 79) % h;
        const r = m * (0.0015 + (i % 4) * 0.0008);
        ctx.fillStyle = i % 5 ? '#e0f2fe' : '#c4b5fd';
        ctx.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      glow(w * 0.78, h * 0.24, m * 0.24, primary, 0.22);
      break;
    }`;

if (code.includes(oldSpaceCase)) {
  code = code.replace(oldSpaceCase, newSpaceCase);
  applied++;
  console.log("✔ 3/3 Radio de estrellas corregido en Space Journey");
} else {
  console.warn("⚠ No se encontró el bloque exacto de space-journey");
}

if (applied > 0) {
  fs.writeFileSync(targetPath, code, "utf8");
  console.log(`\n✅ Parche aplicado (${applied}/3 cambios) en ${path.resolve(targetPath)}`);
} else {
  console.log("\nℹ No se realizaron cambios (puede que ya estuvieran aplicados).");
}