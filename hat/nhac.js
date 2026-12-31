// Đổi tông nhạc nền giữ nguyên tốc độ (WSOLA + lấy mẫu lại) và dò tông bài hát. Chạy trong Worker.
function doiTong(kenh, nua, sr) {
  const r = 2 ** (nua / 12), n = kenh[0].length, F = Math.round(sr * 0.06) & ~1, H = F >> 1, T = Math.round(sr * 0.012), dai = Math.ceil(n * r) + F, B = 4;
  const win = new Float32Array(F); for (let i = 0; i < F; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / F);
  const mono = new Float32Array(n + F * 2 + T * 2); for (const k of kenh) for (let i = 0; i < n; i++) mono[i] += k[i] / kenh.length;
  const vt = [0]; let cu = 0; // vị trí đọc của từng khung, chọn chỗ khớp sóng nhất
  for (let o = H; o < dai - F; o += H) {
    const g = Math.round(o / r), mau = cu + H; let best = -1e30, bp = g;
    const thu = (p, buoc) => { if (p < 0 || p + H >= mono.length) return; let s = 0, e = 1e-9; for (let j = 0; j < H; j += buoc) { s += mono[p + j] * mono[mau + j]; e += mono[p + j] ** 2; } s /= Math.sqrt(e); if (s > best) { best = s; bp = p; } };
    for (let k = -T; k <= T; k += B) thu(g + k, B * 2); const c = bp; best = -1e30; for (let k = -B; k <= B; k++) thu(c + k, B); cu = bp; vt.push(bp);
  }
  return kenh.map(k => { const s = new Float32Array(dai + F); vt.forEach((p, i) => { const o = i * H; for (let j = 0; j < F; j++) if (p + j < n) s[o + j] += k[p + j] * win[j]; }); for (let j = 0; j < H; j++) s[j] += k[j] * (1 - win[j]);
    const q = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * r, f = Math.floor(x), t = x - f, a = s[f - 1] || 0, b = s[f] || 0, c = s[f + 1] || 0, d = s[f + 2] || 0; q[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); } return q; });
}
const TR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], TH = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
function doanTong(h) { // h: 12 mức nốt → { tong, thang, chac }
  const tb = a => a.reduce((x, y) => x + y) / 12, tq = (a, b) => { const p = tb(a), q = tb(b); let s = 0, u = 0, v = 0; for (let i = 0; i < 12; i++) { s += (a[i] - p) * (b[i] - q); u += (a[i] - p) ** 2; v += (b[i] - q) ** 2; } return s / Math.sqrt(u * v + 1e-12); };
  const ds = []; for (let k = 0; k < 12; k++) { const x = h.map((_, i) => h[(i + k) % 12]); ds.push({ tong: k, thang: 'truong', d: tq(x, TR) }, { tong: k, thang: 'thu', d: tq(x, TH) }); } ds.sort((a, b) => b.d - a.d); return { ...ds[0], chac: ds[0].d - ds[1].d };
}
function doTong(kenh, sr) { // năng lượng 48 nốt giữa đàn bằng Goertzel, lấy mẫu rải đều bài
  const D = Math.max(1, Math.round(sr / 8000)), s2 = sr / D, n = Math.floor(kenh[0].length / D), x = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < D; j++) s += kenh[0][i * D + j]; x[i] = s / D; }
  const W = 4096, h = new Array(12).fill(0), so = Math.min(160, Math.floor(n / W));
  for (let k = 0; k < so; k++) { const b = Math.floor(k * (n - W) / Math.max(1, so - 1)), c = new Array(12).fill(0); let tong = 1e-9;
    for (let m = 45; m < 88; m++) { const w = 2 * Math.PI * 440 * 2 ** ((m - 69) / 12) / s2, q = 2 * Math.cos(w); let u = 0, v = 0; for (let i = 0; i < W; i++) { const y = x[b + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / W)) + q * u - v; v = u; u = y; } const e = Math.sqrt(Math.max(0, u * u + v * v - q * u * v)); c[m % 12] += e; tong += e; }
    for (let i = 0; i < 12; i++) h[i] += c[i] / tong; }
  return doanTong(h);
}
if (typeof WorkerGlobalScope !== 'undefined') onmessage = e => { const { viec, kenh, sr, nua, id } = e.data; if (viec === 'tong') postMessage({ id, viec, kq: doTong(kenh, sr) }); else if (viec === 'gom') postMessage({ id, viec, kq: doanTong(kenh) }); else { const kq = doiTong(kenh, nua, sr); postMessage({ id, viec, kq }, kq.map(k => k.buffer)); } };
if (typeof module !== 'undefined') module.exports = { doiTong, doTong, doanTong };
