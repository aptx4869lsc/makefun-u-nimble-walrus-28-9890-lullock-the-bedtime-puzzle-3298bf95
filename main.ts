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
const gameDir = resolve(here, 'game');
const shotsDir = resolve(here, 'screenshots');

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);

// 输出目录的字节数，方便本地核对上限。
let total = 0;
for (const name of ['game', 'screenshots']) {
  const dir = join(outDir, name);
  if (!existsSync(dir)) continue;
  const walk = (d: string) => {
    for (const entry of readdirSync(d)) {
      const p = join(d, entry);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else total += st.size;
    }
  };
  walk(dir);
}
console.log(`dossier written: ${join(outDir, 'dossier.json')} (${Buffer.byteLength(dossier)} bytes); game+screenshots ${total} bytes`);
