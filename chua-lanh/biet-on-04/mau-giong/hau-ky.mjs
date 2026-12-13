// node hau-ky.mjs — hậu kỳ 5 mẫu giọng: cắt lặng, nhịp/tông, ghép nghỉ, nhạc khẽ, -14 LUFS, mp3
import { execFileSync } from 'node:child_process';
const NHAC = 'E:/ai-cache/nhac/pixabay-tan-so/396253_Calm_Piano_528_Hz.mp3';
const M = {
  A: { ten: 'an-nhien', g: 'Thanh Bình', tempo: 0.92, ban: -2, vang: 'aecho=0.8:0.75:70|140:0.22|0.12' },
  B: { ten: 'am-ap', g: 'Thiện Minh', tempo: 0.95, ban: -0.5 },
  C: { ten: 'nu-diu-dang', g: 'Ngọc Linh', tempo: 0.95, ban: 0 },
  D: { ten: 'nam-mien-nam', g: 'Thái Sơn', tempo: 0.95, ban: -1 },
  E: { ten: 'nu-ke-chuyen', g: 'Mỹ Duyên', tempo: 0.95, ban: 0 },
};
const NGHI = [1.2, 0.7, 0.7, 0.7, 0];
const ff = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
for (const [k, m] of Object.entries(M)) {
  const r = Math.pow(2, m.ban / 12).toFixed(4);
  const ins = [], parts = [];
  ['p1', 'p2', 'p3', 'p4', 'p5'].forEach((p, i) => {
    ins.push('-i', `raw/${k}/${p}.wav`);
    parts.push(`[${i}]silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=48000,rubberband=tempo=${m.tempo}:pitch=${r}:formant=preserved,apad=pad_dur=${NGHI[i]}[a${i}]`);
  });
  const fc = parts.join(';') + `;[a0][a1][a2][a3][a4]concat=n=5:v=0:a=1,adelay=800:all=1,apad=pad_dur=1.6${m.vang ? ',' + m.vang : ''},loudnorm=I=-15:TP=-2[v];` +
    `[5]atrim=20,asetpts=PTS-STARTPTS,loudnorm=I=-34,volume=1[n];[v][n]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=0:d=0.01,loudnorm=I=-14:TP=-1.5[o]`;
  ff([...ins, '-i', NHAC, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', 'tmp.wav']);
  const d = dur('tmp.wav');
  const out = `mau-${k}-${m.ten}.mp3`;
  ff(['-i', 'tmp.wav', '-af', `afade=t=in:d=0.4,afade=t=out:st=${(d - 1.2).toFixed(2)}:d=1.2`, '-c:a', 'libmp3lame', '-b:a', '192k', out]);
  console.log(out, m.g, dur(out).toFixed(1) + 's');
}
