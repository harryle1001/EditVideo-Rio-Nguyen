# Kiểm trùng khung hình (luật KHOÁ 2026-12-12: mỗi clip mọi khung hình khác nhau).
# Dùng: python kiem-trung-khung.py <clip.mp4> [...] [--luu] [--nguong 8] [--cach 1.0] [--thien]
#  - --thien: CHỈ cho clip thiền/tĩnh tâm (anh Ry duyệt 13/12/2026) — bỏ so khung trong cùng clip, giữ kiểm trùng giữa các clip.
#  - Lấy 2 khung/giây, dHash 64 bit trên vùng giữa (bỏ 15% trên + 30% dưới = vùng chữ/phụ đề).
#  - Trong 1 clip: 2 khung cách nhau > --cach giây mà Hamming <= nguong  -> LỖI (cảnh đứng hình / chiếu lại).
#  - Giữa các clip: so với kho footage-hash.json (clip đã đăng) + các clip cùng lượt -> LỖI.
#  - --luu: clip đạt thì ghi hash vào kho. Đạt -> ghi dấu <clip>.kiem-ok.json cạnh file (hook đăng bài đọc dấu này).
import sys, os, json, subprocess, hashlib
import numpy as np

KHO = "E:/CLAUDE CODE/footage-hash.json"
args = [a for a in sys.argv[1:]]
luu = "--luu" in args
THIEN = "--thien" in args  # ngoai le clip thien/tinh tam (anh duyet 13/12/2026): bo so khung trong cung clip (canh quay cham), van kiem chat giua cac clip
def opt(name, d):
    if name in args:
        i = args.index(name); v = float(args[i + 1]); del args[i:i + 2]; return v
    return d
NG0 = int(opt("--nguong", 8)); CACH = opt("--cach", 1.0); XAC = opt("--xac", 0.8)
VUNG = None  # --vung "0.05:0.40,0.55:0.95" = băm riêng từng dải (clip chia đôi trên/dưới, chữ lớn ở giữa)
if "--vung" in args:
    i = args.index("--vung"); VUNG = [tuple(map(float, x.split(":"))) for x in args[i + 1].split(",")]; del args[i:i + 2]
files = [a for a in args if not a.startswith("--")]
FPS = 2
NG = NG0 * (len(VUNG) if VUNG else 1)

def hash1(f, y0, y1):
    # giải mã trên GPU (NVDEC) rồi mới tải về CPU để thu nhỏ 9x8
    vf = f"fps={FPS},crop=iw:ih*{y1 - y0:.3f}:0:ih*{y0:.3f},scale=9:8:flags=area,format=gray"
    cmd = ["ffmpeg", "-v", "error", "-hwaccel", "cuda", "-i", f, "-vf", vf, "-f", "rawvideo", "-"]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode:  # file card không giải được (vd VP9 trên 1080) -> giải bình thường
        r = subprocess.run([c for c in cmd if c not in ("-hwaccel", "cuda")], capture_output=True)
    if r.returncode: sys.exit(f"ffmpeg loi {f}: {r.stderr.decode(errors='ignore')[-300:]}")
    a = np.frombuffer(r.stdout, np.uint8).reshape(-1, 8, 9).astype(np.int16)
    return (a[:, :, 1:] > a[:, :, :-1]).reshape(len(a), 64), (a.reshape(len(a), -1).std(1) < 3)

# Lớp xác nhận thứ 2 (anh Ry duyệt 13/12/2026 03:24): dHash 9x8 dễ báo nhầm khi các clip cùng
# viền tối (vignette). Cặp nghi trùng chỉ tính khi ảnh xám 16x16 — đã trừ mặt cong bậc 2 (bỏ viền tối /
# độ sáng chung) và chuẩn hoá — tương quan >= XAC (mặc định 0.8). Cảnh dùng lại thật cho tương quan ~1.
# XAC khai báo ở đầu (--xac)
_yy, _xx = np.mgrid[0:16, 0:16] / 15.0 - 0.5
_M = np.stack([np.ones(256), _xx.ravel(), _yy.ravel(), _xx.ravel() ** 2, _yy.ravel() ** 2, (_xx * _yy).ravel()], 1)
_P = _M @ np.linalg.pinv(_M)

def g16_1(f, y0, y1):
    vf = f"fps={FPS},crop=iw:ih*{y1 - y0:.3f}:0:ih*{y0:.3f},scale=16:16:flags=area,format=gray"
    cmd = ["ffmpeg", "-v", "error", "-hwaccel", "cuda", "-i", f, "-vf", vf, "-f", "rawvideo", "-"]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode: r = subprocess.run([c for c in cmd if c not in ("-hwaccel", "cuda")], capture_output=True)
    if r.returncode: sys.exit(f"ffmpeg loi {f}: {r.stderr.decode(errors='ignore')[-300:]}")
    a = np.frombuffer(r.stdout, np.uint8).reshape(-1, 256).astype(np.float32)
    a = a - a @ _P.T  # trừ mặt cong bậc 2
    a = a - a.mean(1, keepdims=True)
    return a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-6)

def hashes(f):
    vs = VUNG or [(0.15, 0.70)]
    parts = [hash1(f, y0, y1) for y0, y1 in vs]
    gs = [g16_1(f, y0, y1) for y0, y1 in vs]
    n = min([len(p[0]) for p in parts] + [len(g) for g in gs])
    bits = np.concatenate([p[0][:n] for p in parts], 1)
    flat = np.all([p[1][:n] for p in parts], 0)  # bỏ khung gần như một màu
    g = np.concatenate([x[:n] for x in gs], 1) / np.sqrt(len(gs))
    return bits, flat, g

def giong(ga, gb, i, j):  # tương quan 16x16; thiếu dữ liệu (kho cũ) -> coi là giống (giữ chặt)
    if ga is None or gb is None: return True
    return float(ga[i] @ gb[j]) >= XAC

def ham(A, B):  # ma trận Hamming
    return (A[:, None, :] != B[None, :, :]).sum(2)

def sha(f):
    h = hashlib.sha1()
    with open(f, "rb") as fh:
        for ch in iter(lambda: fh.read(1 << 20), b""): h.update(ch)
    return h.hexdigest()

kho = json.load(open(KHO, encoding="utf-8")) if os.path.exists(KHO) else {}
loi_tong = 0; cung_luot = {}
for f in files:
    ten = os.path.basename(f)
    bits, flat, g = hashes(f)
    t = np.arange(len(bits)) / FPS
    loi = []
    D = ham(bits, bits)
    for i in range(0 if not THIEN else len(bits), len(bits)):
        if flat[i]: continue
        for j in range(i + 1, len(bits)):
            if flat[j] or t[j] - t[i] <= CACH: continue
            if D[i, j] <= NG and giong(g, g, i, j): loi.append(("trong", round(t[i], 1), round(t[j], 1), int(D[i, j])))
    nguon = {k: v for k, v in kho.items() if k != ten}; nguon.update({k: v for k, v in cung_luot.items() if k != ten})
    for k, v in nguon.items():
        B = np.array(v["bits"], dtype=bool)
        if not len(B): continue
        GB = np.array(v["g16"], dtype=np.float32) if v.get("g16") else None
        DD = ham(bits, B)
        for i, j in zip(*np.where(DD <= NG)):
            if not flat[i] and giong(g, GB, i, j): loi.append((f"voi {k}", round(t[i], 1), round(j / FPS, 1), int(DD[i, j])))
    # gộp lỗi theo cặp đoạn cho gọn
    print(f"== {ten}: {len(bits)} khung, {len(loi)} cap trung")
    seen = set()
    for l in loi:
        key = (l[0], int(l[1]), int(l[2]))
        if key in seen: continue
        seen.add(key); print(f"   {l[0]}: {l[1]}s ~ {l[2]}s (hamming {l[3]})")
        if len(seen) >= 40: print("   ..."); break
    G = np.round(g, 3).tolist()
    cung_luot[ten] = {"bits": bits.astype(int).tolist(), "g16": G}
    dau = f + ".kiem-ok.json"
    if loi:
        loi_tong += 1
        if os.path.exists(dau): os.remove(dau)
    else:
        json.dump({"file": ten, "sha1": sha(f), "nguong": NG, "thien": THIEN, "xac": XAC}, open(dau, "w"))
        if luu: kho[ten] = {"bits": bits.astype(int).tolist(), "g16": G}
if luu:
    json.dump(kho, open(KHO, "w", encoding="utf-8"))
print("KET QUA:", "DAT" if not loi_tong else f"LOI {loi_tong} clip")
sys.exit(1 if loi_tong else 0)
