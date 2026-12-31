// Xử lý giọng thời gian thực: cổng chặn ồn + dò cao độ (YIN) + kéo về đúng nốt, thêm bè (PSOLA, giữ nguyên chất giọng).
// Chạy trong AudioWorklet; node cũng nạp được để kiểm số.
class SuaGiong {
  constructor(sr) {
    this.sr = sr; this.N = 16384; this.M = this.N - 1;
    this.vao = new Float32Array(this.N); this.ra = [new Float32Array(this.N), new Float32Array(this.N)];
    this.t = 0; this.Pmax = Math.ceil(sr / 80); this.L = this.Pmax + 160; this.P0 = Math.round(sr * 0.005);
    this.P = this.P0; this.hz = 0; this.moc = [0]; this.toi = [0, 0]; this.lech = [0, 0];
    this.D = Math.max(1, Math.round(sr / 12000)); this.dn = 1024; this.gom = new Float32Array(this.dn); this.gi = 0; this.lp1 = 0; this.lp2 = 0; this.demD = 0; this.demDo = 0;
    this.kLp = 1 - Math.exp(-2 * Math.PI * 1400 / sr); this.env = 0; this.cong = 0; this.not = 0; this.dich = 0; this.giu = -99;
    this.ts = { tune: false, muc: 0.8, nhanh: 0.6, tong: 0, thang: 'cung', be: 0, nguong: 0.004 };
    this.d = new Float32Array(Math.ceil(sr / this.D / 70) + 3);
  }
  static NOT(thang) { return thang === 'truong' ? [0, 2, 4, 5, 7, 9, 11] : thang === 'thu' ? [0, 2, 3, 5, 7, 8, 10] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; }
  gan(m) { // nốt trong thang gần m nhất, có quán tính để không nhảy qua lại
    const s = SuaGiong.NOT(this.ts.thang); let kq = m, xa = 99;
    for (let q = Math.floor(m / 12) - 1; q <= m / 12 + 1; q++) for (const b of s) { const n = q * 12 + ((b + this.ts.tong) % 12), x = Math.abs(n - m) - (n === this.giu ? 0.15 : 0); if (x < xa) { xa = x; kq = n; } }
    this.giu = kq; return kq;
  }
  quang(n, b) { // nốt cách n đúng b bậc trong thang (bè quãng 3)
    const s = SuaGiong.NOT(this.ts.thang === 'cung' ? 'truong' : this.ts.thang), ds = [];
    for (let q = -1; q < 12; q++) for (const x of s) ds.push(q * 12 + x + this.ts.tong);
    let i = 0; for (let k = 0; k < ds.length; k++) if (Math.abs(ds[k] - n) < Math.abs(ds[i] - n)) i = k;
    return ds[Math.max(0, Math.min(ds.length - 1, i + b))];
  }
  do_() { // YIN trên tín hiệu đã giảm mẫu rồi tinh chỉnh ở mẫu gốc
    const { D, dn, gom, d } = this, W = 320, tm = d.length - 2, m = dn - 1, b = this.gi - W - tm; let c = 0, tot = 0;
    const t0 = Math.floor(this.sr / D / 950); let thay = false;
    for (let k = 1; k <= tm; k++) { let s = 0; for (let j = 0; j < W; j++) { const e = gom[(b + j) & m] - gom[(b + j + k) & m]; s += e * e; } c += s; d[k] = c > 0 ? s * k / c : 1; }
    for (let k = t0; k < tm; k++) if (d[k] < 0.18) { while (k + 1 < tm && d[k + 1] < d[k]) k++; tot = k; thay = true; break; }
    if (!thay) return 0;
    const { vao, M } = this, W2 = 1000, tam = tot * D, g = this.t - W2 - tam - D - 2, r = []; let min = 1e9, im = 0;
    for (let k = -D - 1; k <= D + 1; k++) { let s = 0; for (let j = 0; j < W2; j += 2) { const e = vao[(g + j) & M] - vao[(g + j + tam + k) & M]; s += e * e; } r.push(s); if (s < min) { min = s; im = r.length - 1; } }
    let P = tam - D - 1 + im; if (im > 0 && im < r.length - 1) { const x = r[im - 1], y = r[im], z = r[im + 1], h = x - 2 * y + z; if (h > 0) P += 0.5 * (x - z) / h; }
    return P;
  }
  chay(x, o0, o1) {
    const n = x.length, { vao, M, ts } = this;
    for (let i = 0; i < n; i++) {
      const v = x[i], a = Math.abs(v); this.env += (a > this.env ? 0.02 : 0.0006) * (a - this.env);
      const mo = this.env > ts.nguong * (this.cong > 0.5 ? 0.6 : 1) ? 1 : 0; this.cong += (mo ? 0.01 : 0.0004) * (mo - this.cong);
      vao[(this.t + i) & M] = v * this.cong;
      this.lp1 += this.kLp * (v - this.lp1); this.lp2 += this.kLp * (this.lp1 - this.lp2);
      if (++this.demD >= this.D) { this.demD = 0; this.gom[this.gi & (this.dn - 1)] = this.lp2; this.gi++; }
    }
    this.t += n; this.demDo += n;
    if (this.demDo >= 256 && this.t > 4096) { this.demDo = 0;
      const P = this.env > ts.nguong * 0.6 ? this.do_() : 0;
      if (P && P <= this.Pmax) { this.P = P; this.hz = this.sr / P; this.not = 69 + 12 * Math.log2(this.hz / 440); this.dich = this.gan(this.not); } else { this.P = this.P0; this.hz = 0; } }
    const t = this.t, can = ts.tune || ts.be !== 0;
    if (!can) { for (let i = 0; i < n; i++) { o0[i] = vao[(t - n + i) & M]; if (o1) o1[i] = 0; } this.nguoi = true; return; }
    if (this.nguoi !== false) { this.nguoi = false; this.moc = [t - this.L]; this.toi = [t - this.L, t - this.L]; this.ra[0].fill(0); this.ra[1].fill(0); }
    // mốc phân tích cách nhau đúng 1 chu kỳ
    while (this.moc[this.moc.length - 1] + 2 * this.P <= t) this.moc.push(this.moc[this.moc.length - 1] + this.P);
    while (this.moc.length > 60) this.moc.shift();
    const het = t - this.L; // các mẫu trước mốc này sẽ được đưa ra
    for (let g = 0; g < 2; g++) {
      if (g === 1 && !ts.be) { this.toi[1] = this.toi[0]; continue; }
      const ra = this.ra[g];
      while (this.toi[g] - this.P < het) {
        const S = this.toi[g], P = this.P; let dc = 0;
        if (this.hz) { dc = g === 0 ? (ts.tune ? (this.dich - this.not) * ts.muc : 0) : this.quang(this.dich, ts.be) - this.not; }
        const k = g === 1 ? 0.6 : 1 - Math.exp(-(P / this.sr) / (0.002 + 0.18 * (1 - ts.nhanh) ** 2)); this.lech[g] += k * (dc - this.lech[g]); if (!this.hz) this.lech[g] *= 0.9;
        const Ps = this.hz ? P / 2 ** (this.lech[g] / 12) : P; let A = this.moc[0], xa = 1e9;
        for (const m of this.moc) { if (m + P > t - 1) break; const q = Math.abs(m - S); if (q < xa) { xa = q; A = m; } }
        const a = Math.ceil(S - P), b = Math.floor(S + P), he = Ps / P;
        for (let i = a; i <= b; i++) { const p = A + (i - S), f = Math.floor(p), r = p - f, w = 0.5 + 0.5 * Math.cos(Math.PI * (i - S) / P); ra[i & M] += he * w * (vao[f & M] * (1 - r) + vao[(f + 1) & M] * r); }
        this.toi[g] = S + Ps;
      }
      const o = g ? o1 : o0; for (let i = 0; i < n; i++) { const j = (het - n + i) & M; if (o) o[i] = ra[j]; ra[j] = 0; }
    }
    if (!ts.be && o1) o1.fill(0);
  }
}
if (typeof registerProcessor === 'function') registerProcessor('sua-giong', class extends AudioWorkletProcessor {
  constructor() { super(); this.g = new SuaGiong(sampleRate); this.im = new Float32Array(128); this.dem = 0; this.port.onmessage = e => Object.assign(this.g.ts, e.data); }
  process(i, o) {
    const x = (i[0] && i[0][0]) || this.im, r = o[0], b = o[1]; this.g.chay(x, r[0], b && b[0]);
    for (let c = 1; c < r.length; c++) r[c].set(r[0]);
    if (++this.dem >= 9) { this.dem = 0; this.port.postMessage({ hz: this.g.hz, not: this.g.not, dich: this.g.dich, lech: this.g.lech[0], muc: this.g.env }); }
    return true;
  }
});
if (typeof module !== 'undefined') module.exports = { SuaGiong };
