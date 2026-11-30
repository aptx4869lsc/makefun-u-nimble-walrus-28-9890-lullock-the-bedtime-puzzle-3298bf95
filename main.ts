// Lullock 的入口程序（Node 22，仅标准库）：把仓库里的 game/ 与 screenshots/ 复制到
// /output（grader 之外用 MAKEFUN_OUTPUT_DIR 代替），再用 vendor/makefun-game.ts 的
// buildDossier 写出 /output/dossier.json。dossier 是评委唯一读到的文本。
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// 先把 game/ 与 screenshots/ 整体复制过去，再写 dossier.json。
mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(resolve(outDir), {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`Lullock handed in: ${join(outDir, 'game')} + ${join(outDir, 'screenshots')} + dossier.json`);
