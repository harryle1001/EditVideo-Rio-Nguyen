// Tạo 9 thư mục clip mới (lịch 16–20/12) theo khuôn clip 04/05: phụ đề đậm, tần số -31, nhạc -33
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
const ROOT = 'E:/CLAUDE CODE/xuong-media/chua-lanh';
const A = JSON.parse(readFileSync(ROOT + '/_tim7/all7.json', 'utf8'));
const T0 = [0, 8, 21, 42, 63, 76, 84, 89];
const SC = { d1: [[1, 8]], d2: [[2, 8], [3, 5]], d3: [[4, 8], [5, 5], [6, 8]], d4: [[7, 8], [8, 5], [9, 8]], d5: [[10, 8], [11, 5]], d6: [[12, 8]], d7: [[13, 5]] };
const M = 'E:/ai-cache/nhac/pixabay-tan-so/';
const SANG = { may: 'vieneu', vieneu_giong: 'Thiện Minh', edge_giong: 'vi-VN-NamMinhNeural', edge_rate: '-28%', edge_pitch: '-10Hz', cham: 0.95, ha_ban_cung: 0.5, vang: 0.14 };
const DEM = { ...SANG, vieneu_giong: 'Thiền Tâm Đức', cham: 0.84, ha_ban_cung: 1.5, vang: 0.22 };
const MAU_DEM = { bao_hoa: 0.95, tuong_phan: 1.03, tim_toi: 0.04, am_sang: 0.04 };
const p = (s) => s.split(' ');
const CLIP = [
  { ten: 'bam-re-k10', tieu_de: 'Bám rễ', dem: 0, hz: 396, nhac: '350170_Time_for_Meditate_396_Hz_(Pixabay).mp3',
    pick: p('g1_0 g2_0 g2_2 g1_4 g4_0 g5_2 g7_6 g8_9 g1_3 g9_1 g11_8 g12_7 g12_11'),
    loi: ['Khi lòng chao đảo… hãy nhớ mình có rễ.', 'Đặt hai bàn chân… lên mặt đất. — Mặt đất đang đỡ lấy bạn.',
      'Từ lòng bàn chân… những chiếc rễ mọc ra. — Rễ đi xuống… qua lớp đất mềm. — Qua đá… qua mạch nước ngầm. — Bạn đứng vững… như một cây cổ thụ.',
      'Gió có thể thổi. — Cành có thể lay. — Nhưng rễ… vẫn nằm yên dưới đất. — Hít vào… sức mạnh từ lòng đất. — Thở ra… những gì nặng nề.',
      'Bạn thuộc về nơi này. — Bạn an toàn.', 'Mang sự vững chãi ấy… vào ngày mới.', 'Đứng vững… như cây.'] },
  { ten: 'ngon-nui-k14', tieu_de: 'Ngọn núi', dem: 0, hz: 432, nhac: '386115_Meditation_432_Hz.mp3',
    pick: p('h1_5 h3_4 h2_0 h4_5 h5_9 h6_1 h7_6 h8_1 h3_1 h11_3 h9_3 h11_2 h13_11'),
    loi: ['Hãy ngồi… vững vàng như một ngọn núi.', 'Lưng thẳng… vai buông. — Bạn là ngọn núi.',
      'Mặt trời mọc… rồi lặn. — Mây trôi qua đỉnh… rồi tan. — Mưa đến… tuyết đến… rồi xuân về. — Núi vẫn ngồi đó.',
      'Những ngày khó khăn… là bão qua núi. — Những lo âu… là mây trên đỉnh. — Chúng đều sẽ đi qua. — Còn bạn… vẫn ở đây.',
      'Hít vào… tôi là núi. — Thở ra… tôi vững vàng.', 'Mang dáng ngồi này… vào ngày mới.', 'Vững như núi… nhẹ như mây.'] },
  { ten: 'quet-anh-sang-k05', tieu_de: 'Quét ánh sáng', dem: 0, hz: 417, nhac: '502806_Morning_by_the_Sea_(417_Hz).mp3',
    pick: p('i1_8 i2_1 i3_3 i13_3 i5_3 i4_4 i6_7 i7_7 i10_0 i9_3 i8_1 i11_5 i12_7'),
    loi: ['Hãy ngồi yên… và để ánh sáng tìm đến bạn.', 'Một vầng sáng ấm… dừng trên đỉnh đầu. — Trán bạn giãn ra.',
      'Ánh sáng chảy xuống đôi vai… như mật ong. — Lồng ngực mở ra… nhẹ nhàng. — Bụng mềm đi… theo từng hơi thở. — Nơi nào còn căng… hãy thở vào nơi ấy.',
      'Ánh sáng xuống hông… xuống đầu gối. — Đôi bàn chân… tan vào mặt đất. — Toàn thân bạn… là một dòng sáng ấm. — Không có gì phải giữ.',
      'Ánh sáng ấy… luôn ở trong bạn. — Chỉ là đôi khi… bạn quên mất.', 'Mỗi sáng… chỉ cần một hơi thở.', 'Ánh sáng… vẫn ở cùng bạn.'] },
  { ten: 'la-thu-k15', tieu_de: 'Lá thư tương lai', dem: 0, hz: 852, nhac: '392669_Peaceful_852_Hz.mp3',
    pick: p('j3_3 j12_0 j1_4 j4_9 j5_2 j6_2 j8_4 j9_6 j10_2 j11_7 j13_0 j3_5 j2_4'),
    loi: ['Có một phiên bản của bạn… đang chờ ở phía trước.', 'Thở sâu. — Bước lên con đường mòn… về phía mặt trời mọc.',
      'Năm năm… mười năm. — Ở cuối con đường… có một ngôi nhà nhỏ. — Người mở cửa… chính là bạn. — Bình thản hơn… dịu dàng hơn.',
      'Bạn ấy trao bạn… một lá thư. — Mở ra… đọc thật chậm. — Cứ tiếp tục. — Mọi thứ rồi sẽ ổn.',
      'Gấp lá thư lại. — Đặt nó… gần trái tim.', 'Mỗi bước nhỏ hôm nay… đưa bạn đến ngôi nhà ấy.', 'Hẹn gặp lại… chính mình.'] },
  { ten: 'dua-tre-k06', tieu_de: 'Đứa trẻ bên trong', dem: 0, hz: 639, nhac: '463046_639_Hz_-_Earthiness.mp3',
    pick: p('k1_9 k2_2 k4_11 k5_10 k6_2 k8_7 k9_4 k11_9 k10_6 k12_6 k1_5 k7_6 k13_6'),
    loi: ['Có một đứa trẻ… vẫn đang chờ bạn quay về.', 'Thở chậm. — Mùi cỏ… tiếng ve… nắng trên vai.',
      'Ở cuối cánh đồng… có một gốc cây lớn. — Dưới gốc cây… là bạn của ngày bé. — Hãy ngồi xuống… ngang tầm mắt em.',
      'Nói với em… điều em cần nghe nhất. — Em không có lỗi. — Em đủ đầy… như em đang là.',
      'Ôm em vào lòng. — Hơi ấm ấy… lan khắp ngực.', 'Từ nay… bạn sẽ chăm sóc em.', 'Nắm tay em… cùng trở về.'] },
  { ten: 'hoi-tho-k04', tieu_de: 'Hơi thở trước giấc ngủ', dem: 1, hz: 174, nhac: '479206_Sleep_174_Hz.mp3',
    pick: p('l1_2 l2_1 l3_2 l3_11 l3_8 l4_7 l4_11 l5_3 l6_9 l8_2 l7_8 l9_9 l12_4'),
    loi: ['Ngày hôm nay… đã đủ rồi.', 'Hít vào… đếm đến bốn. — Giữ lại… đếm đến bảy. — Thở ra thật dài… đếm đến tám.',
      'Thở ra… như gió lướt qua đồng cỏ. — Cơ thể chìm sâu hơn… vào giường. — Mí mắt nặng dần.',
      'Những việc chưa xong… để mai. — Những lo toan… để mai. — Chỉ còn hơi thở… và bóng tối dịu dàng.',
      'Bạn đang trôi… nhẹ như sương.', 'Giấc ngủ… sẽ tự tìm đến bạn.', 'Ngủ ngon… người lữ khách.'] },
  { ten: 'biet-on-dem-k12', tieu_de: 'Biết ơn trước khi ngủ', dem: 1, hz: 432, nhac: '579061_Lunar_Dream_(Relaxing_Sleep_432_Hz).mp3',
    pick: p('m2_1 m2_2 m4_1 m4_4 m5_1 m6_1 m7_6 m8_9 m9_0 m11_4 m10_5 m12_3 m13_6'),
    loi: ['Trước khi khép lại ngày hôm nay… hãy nói lời cảm ơn.', 'Cảm ơn hơi thở… đã ở bên bạn suốt ngày dài. — Cảm ơn trái tim… chưa từng ngừng đập.',
      'Nhớ lại… một khoảnh khắc nhỏ hôm nay. — Một tách trà ấm… một cơn gió mát. — Giữ nó lại… trong lồng ngực.',
      'Cảm ơn đôi chân… đã đưa bạn đi. — Cảm ơn cả những khó khăn… đã dạy bạn kiên nhẫn. — Hôm nay… bạn đã đủ.',
      'Lòng biết ơn… như ánh trăng.', 'Mang sự ấm áp ấy… vào giấc ngủ.', 'Cảm ơn… và ngủ ngon.'] },
  { ten: 'chiec-la-k07', tieu_de: 'Chiếc lá', dem: 1, hz: 417, nhac: '633085_Sleep_417_Hz.mp3',
    pick: p('n1_4 n2_2 n3_1 n5_2 n1_0 n4_3 n4_9 n6_0 n7_0 n8_3 n10_9 n13_5 n12_9'),
    loi: ['Mỗi suy nghĩ… chỉ là một chiếc lá trôi qua.', 'Bạn ngồi bên bờ suối. — Nước trong… chảy chậm.',
      'Khi một nỗi lo hiện lên… đặt nó lên một chiếc lá. — Nhìn nó… trôi đi. — Không giữ lại… không đuổi theo.',
      'Có những chiếc lá… quay lại nhiều lần. — Không sao cả. — Bạn lại thả nó đi. — Dòng suối không bao giờ mệt.',
      'Chỉ còn tiếng nước chảy… và bạn, bình yên.', 'Bạn không phải là suy nghĩ. — Bạn là người ngồi bên bờ suối.', 'Thở… và để dòng chảy tiếp tục.'] },
  { ten: 'dai-duong-k13', tieu_de: 'Đại dương', dem: 1, hz: 396, nhac: '374077_Meditative_Night_396_Hz.mp3',
    pick: p('o1_3 o3_7 o2_2 o9_2 o4_3 o5_3 o6_3 o7_2 o8_9 o10_5 o11_2 o8_4 o13_3'),
    loi: ['Cảm xúc… như sóng. — Và bạn… là đại dương.', 'Thở vào… như sóng dâng. — Thở ra… như sóng rút.',
      'Trên mặt nước… có thể có bão. — Nhưng hãy lặn xuống… sâu hơn. — Ở dưới sâu… nước luôn yên lặng.',
      'Cơn giận… chỉ là một con sóng. — Nỗi buồn… cũng là một con sóng. — Chúng đến… chúng đi. — Còn đại dương… vẫn bình an.',
      'Bạn sâu hơn… con sóng ấy.', 'Trở lên mặt nước… thật chậm.', 'Bạn là đại dương.'] },
];
const base = JSON.parse(readFileSync(ROOT + '/biet-on-04/du-an.json', 'utf8'));
const chi = process.argv.slice(2);
const tai = [], seen = new Set();
for (const C of CLIP) {
  const picks = C.pick.map((k, i) => { const [key, idx] = k.split('_'); const c = (A[key] || [])[+idx]; if (!c) throw new Error(`${C.ten}: thiếu ${k}`);
    if (seen.has(c.id)) throw new Error(`${C.ten}: trùng id ${c.id}`); seen.add(c.id);
    return { n: i + 1, k, id: c.id, bwh: c.bwh, user: c.user, url: `https://www.pexels.com/video/${c.slug.split('~')[0]}-${c.id}/`, best: c.best }; });
  if (chi.length && !chi.includes(C.ten)) continue;
  const dir = `${ROOT}/${C.ten}`;
  for (const s of ['src', 'xuat', 'build', 'vo', 'dang']) mkdirSync(`${dir}/${s}`, { recursive: true });
  copyFileSync(ROOT + '/biet-on-04/dung.mjs', dir + '/dung.mjs');
  cpSync(ROOT + '/biet-on-04/fonts', dir + '/fonts', { recursive: true });
  writeFileSync(dir + '/picks.json', JSON.stringify(picks, null, 1));
  const doan = C.loi.map((t, i) => ({ id: 'd' + (i + 1), t0: T0[i], t1: T0[i + 1], text: t }));
  const cau = [];
  for (const d of doan) {
    const parts = d.text.split(/\s*—\s*/).filter(Boolean);
    parts.forEach((pp, pi) => pp.split('…').map((x) => x.trim()).forEach((s, si, sub) => {
      if (!s) return; const last = si === sub.length - 1;
      const nghi = !last ? 1.2 : pi < parts.length - 1 ? 0.7 : 0.6;
      cau.push({ doan: d.id, loi: s + (nghi === 1.2 ? '…' : ''), nghi });
    }));
  }
  cau.forEach((c, i) => (c.id = 'c' + String(i + 1).padStart(2, '0')));
  const du = { ...base, ten: C.ten, tieu_de: C.tieu_de, hau_to: '', giong: C.dem ? DEM : SANG, ...(C.dem ? { mau: MAU_DEM } : {}),
    nhac: { file: M + C.nhac, bat_dau: 10, lufs: -33, nguon: 'Pixabay Music #' + C.nhac.replace(/\.mp3$/, '').replace('_', ' ').replace(/_/g, ' ') },
    tan_so: { hz: C.hz, lufs: -31 },
    doan: doan.map(({ id, t0, t1 }) => ({ id, t0, t1 })), cau,
    canh: Object.entries(SC).flatMap(([d, arr]) => arr.map(([n, w]) => { const q = picks.find((x) => x.n === n);
      return { so: n, doan: d, nang: w, file: `src/c${n}.mp4`, vao: 0.5, toc: 0.8, giua_x: 0.5, nguon: q.url, tac_gia: q.user, pexels_id: q.id, goc: q.bwh }; })) };
  writeFileSync(dir + '/du-an.json', JSON.stringify(du, null, 1));
  picks.forEach((q) => tai.push(`${q.best}\t${dir}/src/c${q.n}.mp4`));
  console.log(C.ten, 'câu', cau.length, 'cảnh', du.canh.length);
}
writeFileSync(ROOT + '/_tim7/tai7.txt', tai.join('\n'));
