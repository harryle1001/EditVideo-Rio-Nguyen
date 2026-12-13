// node anh-ghep.mjs <thư mục clip> : ảnh ghép 13 cảnh (khung giữa mỗi cảnh) → xuat/<ten>-anh-ghep-13-canh.jpg
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
const dir = process.argv[2]; process.chdir(dir);
const D = JSON.parse(readFileSync('du-an.json', 'utf8')); mkdirSync('kiem', { recursive: true });
const fr = [];
for (const c of D.canh) {
  const f = `canh/720p/s${String(c.so).padStart(2, '0')}.mp4`;
  const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
  const o = `kiem/m${String(c.so).padStart(2, '0')}.jpg`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', (d / 2).toFixed(2), '-i', f, '-frames:v', '1', '-vf', 'scale=270:480', o]); fr.push(o);
}
const inp = fr.flatMap((f) => ['-i', f]);
const lay = fr.map((_, i) => `${(i % 7) * 270}_${Math.floor(i / 7) * 480}`).join('|');
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inp, '-filter_complex', `${fr.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${fr.length}:layout=${lay}:fill=black`, '-frames:v', '1', '-q:v', '3', `xuat/${D.ten}-anh-ghep-13-canh.jpg`]);
console.log('ok', `xuat/${D.ten}-anh-ghep-13-canh.jpg`);
