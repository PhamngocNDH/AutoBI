/* Kiểm kê bằng QR và Xem tồn kho */
{
  const { $, $$, esc, so, boDau, nho, bao, nap, taiVe, homNay, veQr, xemQr, inQr, oTha, TRANG } = CC;
  const NHAN = '.xlsx,.xls,.csv';
  const docTep = f => new Promise(async (ok, loi) => {
    const w = new Worker('doc-excel.js?v=1'), xong = (h, v) => { w.terminate(); h(v) };
    w.onmessage = e => e.data.loi ? xong(loi, Error(e.data.loi)) : xong(ok, e.data.tam); w.onerror = () => xong(loi, Error('Không tải được bộ đọc Excel. Kiểm tra mạng rồi thử lại.'));
    const b = await f.arrayBuffer(); w.postMessage({ b, ten: f.name }, [b]);
  });
  // tên cột có thể khác nhau giữa các tệp: thử lần lượt, khớp đúng trước, chứa chữ sau
  const timBang = (tam, COT, can) => {
    let tot = null;
    for (const r of tam) for (let i = 0; i < Math.min(20, r.length); i++) {
      const h = r[i].map(boDau), c = {}, dung = new Set();
      for (const kieu of [(a, b) => b instanceof RegExp ? b.test(a) : a === b, (a, b) => !(b instanceof RegExp) && a.includes(b)]) for (const k in COT) if (c[k] === undefined) for (const t of COT[k]) { const j = h.findIndex((x, n) => !dung.has(n) && kieu(x, t)); if (j >= 0) { c[k] = j; dung.add(j); break } }
      const d = Object.keys(c).length; if (can.every(k => c[k] !== undefined) && (!tot || d > tot.d)) tot = { d, c, dong: r.slice(i + 1) };
    }
    if (!tot) throw Error('Tệp thiếu cột ' + can.map(k => '“' + COT[k][COT[k].length - 1] + '”').join(', ') + '. Xem lại đúng tệp chưa.');
    return tot.dong.map(r => { const o = {}; for (const k in COT) o[k] = tot.c[k] === undefined ? '' : r[tot.c[k]]; o._co = tot.c; return o });
  };
  const chu = v => String(v ?? '').normalize('NFC').trim();
  const sl = v => { if (typeof v === 'number') return v; let t = chu(v).replace(/\s/g, ''); if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) t = t.replace(/[.,]/g, ''); else t = t.replace(',', '.'); return +t || 0 };
  Object.assign(CC, { docTep, timBang, sl });
  const NHOM = [['Mô hình trưng bày', 'mô hình'], ['Miếng dán', 'miếng dán'], ['Ốp lưng', 'ốp lưng'], ['Pin sạc dự phòng', 'sạc dự phòng'], ['Thẻ nhớ', 'thẻ nhớ'], ['Sim', 'sim trắng|vn -64k'], ['Đồng hồ', 'đồng hồ'], ['Củ sạc', 'adapter'], ['Cáp sạc', 'cáp '], ['Tai nghe', 'tai nghe'], ['Loa', '^loa'], ['Chuột, bàn phím', 'chuột|bàn phím'], ['Camera', 'camera'], ['Điều khiển', 'điều khiển'], ['Điện thoại', 'điện thoại'], ['Máy tính bảng', 'máy tính bảng'], ['Laptop', 'laptop'], ['Tivi', 'tivi'], ['Tủ lạnh', 'tủ lạnh'], ['Máy giặt, sấy', 'máy giặt|máy sấy'], ['Máy lạnh', 'máy lạnh|điều hòa'], ['Nồi cơm điện', 'nồi cơm'], ['Bình đun', 'bình đun'], ['Lõi lọc nước', 'lõi '], ['Nồi, chảo', 'nồi |chảo'], ['Quạt', 'quạt'], ['Túi xốp', 'túi xốp'], ['Pin tiểu', '^pin ']].map(([n, k]) => [n, RegExp(k)]);
  const doanNhom = t => { t = t.toLowerCase(); return NHOM.find(n => n[1].test(t))?.[0] || 'Khác' };
  const dem = (ds, k) => { const m = new Map(); ds.forEach(x => m.set(x[k], (m.get(x[k]) || 0) + 1)); return [...m].sort((a, b) => String(a[0]).localeCompare(b[0], 'vi', { numeric: true })) };
  // hộp chọn nhiều
  const hopLoc = (ten, k, ds, tap) => { const v = dem(ds, k); if (v.length < 2) return ''; return `<div class="o"><span>${ten}</span><details data-k="${k}"><summary>${tomTat(tap)}</summary><div class="ds"><label><input type="checkbox" data-tat ${tap.size ? '' : 'checked'}>Tất cả</label>${v.map(([t, n]) => `<label><input type="checkbox" value="${esc(t)}" ${tap.has(t) ? 'checked' : ''}>${esc(t || '(trống)')}<span>${so(n)}</span></label>`).join('')}</div></details></div>` };
  const tomTat = t => t.size ? [...t].map(x => esc(x || '(trống)')).join(', ') : 'Tất cả';
  const ganLoc = (g, loc, ve) => g.onchange = e => {
    const d = e.target.closest('details'); if (!d) return; const t = loc[d.dataset.k];
    if (e.target.dataset.tat !== undefined) { t.clear(); $$('[value]', d).forEach(i => i.checked = false); e.target.checked = true } else { e.target.checked ? t.add(e.target.value) : t.delete(e.target.value); $('[data-tat]', d).checked = !t.size }
    $('summary', d).innerHTML = tomTat(t); ve();
  };
  const qua = (x, loc) => Object.keys(loc).every(k => !loc[k].size || loc[k].has(x[k]));
  const khopTim = q => { const t = boDau(q).split(' ').filter(Boolean); return x => t.every(k => x.tim.includes(k)) };
  const dangDoc = g => g.innerHTML = '<div class="trong">Đang đọc tệp…</div>';

  /* ---- kiểm kê ---- */
  const COT_KK = { ma: ['ma san pham', 'ma sp', 'ma hang', 'Mã sản phẩm'], ten: ['ten san pham', 'ten sp', 'ten hang', 'Tên sản phẩm'], imei: ['imei', 'serial', 'so imei'], tt: ['trang thai ton', 'trang thai san pham', 'tinh trang', 'trang thai'], ton: ['so luong ton', 'ton kho', 'so luong thuc te', 'so luong', 'sl ton'], kiem: ['so luong kiem', 'sl kiem'], cl: ['chenh lech con lai', 'chenh lech'], nganh: ['nganh hang'], nhom: ['nhom hang'] };
  let kk = null; // giữ tệp đang mở khi chuyển qua công cụ khác
  TRANG['kiem-ke'] = m => {
    m.innerHTML = `<div class="dau-trang"><h1>Kiểm kê bằng QR</h1><p>Hàng có IMEI thì mã QR là IMEI, còn lại là mã sản phẩm. Tệp chỉ mở trên máy này, không gửi đi đâu.</p></div><div id="than"></div>`;
    const g = $('#than');
    const moTep = async ([f]) => {
      dangDoc(g);
      try {
        const [t] = await Promise.all([docTep(f), nap('qr')]), r = timBang(t, COT_KK, ['ma', 'ten']);
        const ds = r.filter(x => chu(x.ma) && chu(x.ten)).map((x, i) => {
          const o = { i, ma: chu(x.ma), ten: chu(x.ten), imei: chu(x.imei), tt: chu(x.tt), ton: x._co.ton === undefined ? 1 : sl(x.ton), kiem: sl(x.kiem), cl: x._co.cl === undefined ? null : sl(x.cl) };
          o.nhom = chu(x.nhom) || chu(x.nganh) || doanNhom(o.ten); o.nganh = chu(x.nganh); o.qr = o.imei || o.ma; o.phu = [o.imei && 'Mã SP ' + o.ma, o.tt, 'Tồn ' + so(o.ton)].filter(Boolean).join(' · '); o.tim = boDau(o.ma + ' ' + o.ten + ' ' + o.imei); return o;
        });
        if (!ds.length) throw Error('Tệp không có dòng hàng nào.');
        kk = { ten: f.name, ds, loc: { nganh: new Set, nhom: new Set, tt: new Set }, tim: '', loai: '', tab: 0, trang: 0, da: new Set(nho.lay('kk_' + f.name, [])) }; dung();
      } catch (e) { bao(e.message); kk = null; dau() }
    };
    const dau = () => oTha(g, { chu: 'Chọn hoặc kéo tệp kiểm kê vào đây', mo: 'Tệp .xlsx, .xls hoặc .csv, có cột Mã sản phẩm và Tên sản phẩm', nhan: NHAN, khi: moTep });
    const khoa = x => x.qr + '|' + x.tt, coCl = () => kk.ds.some(x => x.cl !== null);
    const dung = () => {
      g.innerHTML = `<div class="hang"><b style="overflow-wrap:anywhere">${esc(kk.ten)}</b><span class="hang day"><button id="kkBo">Bỏ hết đánh dấu</button><button id="kkMoi">Mở tệp khác</button></span></div>
      <div id="kkTien" style="margin:16px 0"></div><div class="loc"><label class="o"><span>Tìm</span><input id="kkTim" type="search" placeholder="Tên, mã, IMEI" value="${esc(kk.tim)}"></label>${hopLoc('Ngành hàng', 'nganh', kk.ds, kk.loc.nganh)}${hopLoc('Nhóm hàng', 'nhom', kk.ds, kk.loc.nhom)}${hopLoc('Tình trạng', 'tt', kk.ds, kk.loc.tt)}
      <label class="o"><span>Chỉ xem</span><select id="kkLoai"><option value="">Tất cả</option><option value="chua">Chưa quét</option><option value="da">Đã quét</option>${coCl() ? '<option value="lech">Đang lệch</option>' : ''}<option value="imei">Có IMEI</option><option value="khong">Không có IMEI</option></select></label></div>
      <div class="tab" role="tablist"><button role="tab" data-tab="0">Từng dòng</button><button role="tab" data-tab="1">Gộp theo mã sản phẩm</button></div><div id="kkDs"></div>`;
      $('#kkLoai').value = kk.loai; const lai = () => { kk.trang = 0; ve() };
      ganLoc($('.loc', g), kk.loc, lai); $('#kkLoai').addEventListener('change', e => { kk.loai = e.target.value; lai() });
      let h; $('#kkTim').oninput = e => { kk.tim = e.target.value; clearTimeout(h); h = setTimeout(lai, 200) };
      $('#kkMoi').onclick = () => { kk = null; dau() };
      $('#kkBo').onclick = () => { if (kk.cu) { kk.da = kk.cu; kk.cu = null } else { if (!kk.da.size) return; kk.cu = kk.da; kk.da = new Set } luu(); ve() };
      $$('[data-tab]', g).forEach(b => b.onclick = () => { kk.tab = +b.dataset.tab; lai() }); ve();
    };
    const luu = () => nho.ghi('kk_' + kk.ten, [...kk.da]);
    const ve = () => {
      const k = khopTim(kk.tim), daQ = x => kk.da.has(khoa(x)), L = { '': () => 1, chua: x => !daQ(x), da: daQ, lech: x => x.cl, imei: x => x.imei, khong: x => !x.imei }[kk.loai];
      let ds = kk.ds.filter(x => qua(x, kk.loc) && k(x) && L(x));
      if (kk.tab) { const t = new Map; ds.forEach(x => { const o = t.get(x.ma); if (o) { o.ton += x.ton; o.kiem += x.kiem; if (x.cl !== null) o.cl += x.cl; o.n++ } else t.set(x.ma, { ...x, qr: x.ma, tt: '', n: 1 }) }); ds = [...t.values()].map(o => ({ ...o, phu: `${o.n} dòng · Tồn ${so(o.ton)}` })) }
      const da = kk.ds.filter(daQ).length, n = 50, sT = Math.max(1, Math.ceil(ds.length / n)); kk.trang = Math.min(kk.trang, sT - 1);
      $('#kkTien').innerHTML = `<p style="margin-bottom:6px"><b>Đã quét ${so(da)} / ${so(kk.ds.length)} dòng</b></p><div class="tien"><i style="width:${da / kk.ds.length * 100}%"></i></div>`;
      $('#kkBo').textContent = kk.cu ? 'Lấy lại đánh dấu' : 'Bỏ hết đánh dấu';
      $$('[data-tab]', g).forEach(b => b.setAttribute('aria-selected', +b.dataset.tab === kk.tab));
      const bat = kk.trang * n;
      $('#kkDs').innerHTML = ds.length ? `<div class="hang" style="margin:14px 0"><span>${so(ds.length)} ${kk.tab ? 'mã' : 'dòng'} · tổng tồn ${so(ds.reduce((a, x) => a + x.ton, 0))}</span><span class="hang day"><button id="kkIn" ${ds.length > 1500 ? 'disabled title="Lọc còn dưới 1.500 mã để in"' : ''}>In QR</button><button id="kkXem" class="chinh">Quét lần lượt</button></span></div>` + ds.slice(bat, bat + n).map((x, i) => `<div class="dong ${!kk.tab && daQ(x) ? 'xong' : ''}"><button class="qr" data-x="${bat + i}" aria-label="Phóng to mã ${esc(x.qr)}">${veQr(x.qr)}</button><div><b>${esc(x.ten)}</b><span class="mo">${esc(x.ma)}${x.imei && !kk.tab ? ' · IMEI ' + esc(x.imei) : ''}${x.tt ? ' · ' + esc(x.tt) : ''}</span></div><div class="so-luong"><b>${so(x.ton)}</b>tồn${x.cl ? `<br><span class="lech">lệch ${so(x.cl)}</span>` : ''}</div>${kk.tab ? '' : `<button data-q="${bat + i}">${daQ(x) ? 'Bỏ dấu' : 'Đã quét'}</button>`}</div>`).join('') + (sT > 1 ? `<div class="hang" style="margin-top:18px;justify-content:center"><button id="tT" ${kk.trang ? '' : 'disabled'}>← Trước</button><span>Trang ${kk.trang + 1} / ${sT}</span><button id="tS" ${kk.trang < sT - 1 ? '' : 'disabled'}>Sau →</button></div>` : '') : '<div class="trong" style="margin-top:16px">Không có dòng nào khớp bộ lọc.</div>';
      if (!ds.length) return;
      const danh = (x, b) => { kk.cu = null; b ? kk.da.add(khoa(x)) : kk.da.delete(khoa(x)); luu() };
      const mo = i => { xemQr(ds, i, kk.tab ? {} : { daQuet: daQ, khiQuet: danh }); $('#xem').onclose = () => $('#kkDs') && kk && ve() };
      $('#kkXem').onclick = () => mo(kk.tab ? 0 : Math.max(0, ds.findIndex(x => !daQ(x)))); $('#kkIn').onclick = () => inQr(ds, nho.lay('cotIn', 4));
      const sang = b => { kk.trang += b; ve(); $('.tab', g).scrollIntoView() }; if ($('#tT')) { $('#tT').onclick = () => sang(-1); $('#tS').onclick = () => sang(1) }
      $('#kkDs').onclick = e => { const x = e.target.closest('[data-x]'), q = e.target.closest('[data-q]'); if (x) mo(+x.dataset.x); if (q) { const o = ds[q.dataset.q]; danh(o, !daQ(o)); ve() } };
    };
    kk ? nap('qr').then(dung) : dau();
  };

  /* ---- tồn kho ---- */
  const COT_TK = { ma: ['ma san pham', 'ma sp', 'ma hang', 'Mã sản phẩm'], ten: ['ten san pham', 'ten sp', 'ten hang', 'Tên sản phẩm'], nganh: ['nganh hang'], nhom: ['nhom hang'], hang: ['nha san xuat', 'ten nha san xuat', 'hang san xuat', 'thuong hieu', 'nsx'], tt: ['so luong thuc te', 'ton thuc te', 'so luong ton', 'ton kho', 'so luong'], ban: ['so luong co the ban', 'co the ban'], kd: ['trang thai kinh doanh cua san pham', 'trang thai kinh doanh', 'trang thai kd'], sp: ['trang thai san pham', 'trang thai ton', 'trang thai sp', 'tinh trang'], kho: ['ten kho', 'sieu thi', 'ten sieu thi', 'kho xuat', 'kho'] };
  const HANG = 'Samsung|Apple|iPhone|OPPO|Xiaomi|vivo|realme|HONOR|Nokia|Masstel|Itel|Tecno|LG|Sony|TCL|Casper|Toshiba|Panasonic|Aqua|Sharp|Electrolux|Hitachi|Daikin|Midea|Comfee|Gree|Nagakawa|Kangaroo|Sunhouse|Karofi|Hòa Phát|Philips|Bluestone|Hisense|Coocaa|Coex|HP|Asus|Acer|Lenovo|Dell|MSI|JBL|Baseus|AVA|Senko|Asia'.split('|').map(h => [h === 'iPhone' ? 'Apple' : h, RegExp('(^|[^\\p{L}])' + h + '([^\\p{L}]|$)', 'iu')]);
  const doanHang = t => HANG.find(h => h[1].test(t))?.[0] || 'Khác';
  let tk = null;
  TRANG['ton-kho'] = m => {
    m.innerHTML = `<div class="dau-trang"><h1>Xem tồn kho</h1><p>Mở tệp tồn kho tải từ BI. Tệp chỉ mở trên máy này, không gửi đi đâu.</p></div><div id="than"></div>`;
    const g = $('#than');
    const moTep = async ([f]) => {
      dangDoc(g);
      try {
        const r = timBang(await docTep(f), COT_TK, ['ten', 'tt']), co = r[0]?._co || {};
        const ds = r.filter(x => chu(x.ten) && !/^(tổng|total)/i.test(chu(x.ma) || chu(x.ten))).map(x => { const o = { ma: chu(x.ma), ten: chu(x.ten), nganh: chu(x.nganh), nhom: chu(x.nhom), kd: chu(x.kd), sp: chu(x.sp), kho: chu(x.kho), tt: sl(x.tt), ban: sl(x.ban) }; o.nhom ||= co.nhom === undefined ? doanNhom(o.ten) : ''; o.hang = chu(x.hang) || doanHang(o.ten); o.tim = boDau(o.ma + ' ' + o.ten); return o });
        if (!ds.length) throw Error('Tệp không có dòng hàng nào.');
        tk = { ten: f.name, ds, co, loc: { kho: new Set, nganh: new Set, nhom: new Set, hang: new Set, kd: new Set, sp: new Set }, tim: '', theo: 'hang', dv: 'tt' }; dung();
      } catch (e) { bao(e.message); tk = null; dau() }
    };
    const dau = () => oTha(g, { chu: 'Chọn hoặc kéo tệp tồn kho vào đây', mo: 'Tệp .xlsx, .xls hoặc .csv, có cột Tên sản phẩm và Số lượng thực tế', nhan: NHAN, khi: moTep });
    const dung = () => {
      const l = tk.loc;
      g.innerHTML = `<div class="hang"><b style="overflow-wrap:anywhere">${esc(tk.ten)}</b><button id="tkMoi" class="day">Mở tệp khác</button></div><div class="loc"><label class="o"><span>Tìm sản phẩm</span><input id="tkTim" type="search" placeholder="Tên hoặc mã" value="${esc(tk.tim)}"></label>${hopLoc('Kho', 'kho', tk.ds, l.kho)}${hopLoc('Ngành hàng', 'nganh', tk.ds, l.nganh)}${hopLoc('Nhóm hàng', 'nhom', tk.ds, l.nhom)}${hopLoc('Hãng', 'hang', tk.ds, l.hang)}${hopLoc('Trạng thái kinh doanh', 'kd', tk.ds, l.kd)}${hopLoc('Trạng thái sản phẩm', 'sp', tk.ds, l.sp)}
      <label class="o"><span>Cộng theo</span><select id="tkTheo"><option value="hang">Hãng</option><option value="nganh">Ngành hàng</option><option value="nhom">Nhóm hàng</option></select></label>${tk.co.ban === undefined ? '' : '<label class="o"><span>Số lượng</span><select id="tkDv"><option value="tt">Thực tế</option><option value="ban">Có thể bán</option></select></label>'}</div>
      <div class="hang"><button id="tkXoa">Xóa bộ lọc</button><span class="hang day"><button id="tkEx">Tải Excel</button><button id="tkAnh" class="chinh">Lưu ảnh</button></span></div><div id="tkBang"></div>`;
      $('#tkTheo').value = tk.theo; if ($('#tkDv')) $('#tkDv').value = tk.dv;
      ganLoc($('.loc', g), l, ve); $('#tkTheo').addEventListener('change', e => { tk.theo = e.target.value; ve() }); $('#tkDv')?.addEventListener('change', e => { tk.dv = e.target.value; ve() });
      let h; $('#tkTim').oninput = e => { tk.tim = e.target.value; clearTimeout(h); h = setTimeout(ve, 200) };
      $('#tkMoi').onclick = () => { tk = null; dau() }; $('#tkXoa').onclick = () => { Object.values(l).forEach(s => s.clear()); tk.tim = ''; dung() };
      $('#tkAnh').onclick = anh; $('#tkEx').onclick = ex; ve();
    };
    let nhom = [];
    const ve = () => {
      const k = khopTim(tk.tim), ds = tk.ds.filter(x => qua(x, tk.loc) && k(x)), t = new Map;
      ds.forEach(x => { const n = x[tk.theo] || '(trống)', o = t.get(n) || t.set(n, { n, s: 0, sp: new Map }).get(n), key = x.ma || x.ten, p = o.sp.get(key) || o.sp.set(key, { ma: x.ma, ten: x.ten, s: 0 }).get(key); o.s += x[tk.dv]; p.s += x[tk.dv] });
      nhom = [...t.values()].sort((a, b) => b.s - a.s); const tong = nhom.reduce((a, x) => a + x.s, 0), cao = Math.max(1, ...nhom.map(x => x.s)), sum = c => ds.reduce((a, x) => a + x[c], 0);
      const dk = Object.entries(tk.loc).filter(x => x[1].size).map(x => [...x[1]].join(', ')).concat(tk.tim ? ['“' + tk.tim + '”'] : []).join(' · ');
      $('#tkBang').innerHTML = `<div id="chup" style="padding:4px 0"><div class="so"><div><b>${so(sum('tt'))}</b><span>Tồn thực tế</span></div><div><b>${tk.co.ban === undefined ? '–' : so(sum('ban'))}</b><span>Có thể bán</span></div><div><b>${so(new Set(ds.map(x => x.ma || x.ten)).size)}</b><span>Mã sản phẩm</span></div><div><b>${so(nhom.length)}</b><span>${{ hang: 'Hãng', nganh: 'Ngành hàng', nhom: 'Nhóm hàng' }[tk.theo]}</span></div></div>${dk ? `<p class="mo" style="margin-bottom:12px">Đang lọc: ${esc(dk)}</p>` : ''}
      ${nhom.length ? `<div class="bang">${nhom.map((x, i) => `<details data-i="${i}"><summary><span>${esc(x.n)}</span><span class="thanh"><i style="width:${Math.max(0, x.s / cao * 100)}%"></i></span><b>${so(x.s)}</b><em>${tong ? (x.s / tong * 100).toFixed(1).replace('.', ',') : 0}%</em></summary></details>`).join('')}</div>` : '<div class="trong">Không có sản phẩm nào khớp bộ lọc.</div>'}</div>`;
      $$('.bang details', g).forEach(d => d.ontoggle = () => { if (d.open && !$('.sp', d)) { const p = [...nhom[d.dataset.i].sp.values()].sort((a, b) => b.s - a.s); d.insertAdjacentHTML('beforeend', p.slice(0, 300).map(x => `<div class="sp"><div>${esc(x.ten)}<span>${esc(x.ma)}</span></div><b>${so(x.s)}</b></div>`).join('') + (p.length > 300 ? `<p class="mo" style="padding:10px 16px">Còn ${so(p.length - 300)} mã nữa, tải Excel để xem đủ.</p>` : '')) } });
    };
    const anh = async () => { const b = $('#tkAnh'); b.disabled = true; try { await nap('anh'); const c = await html2canvas($('#chup'), { scale: 2, backgroundColor: getComputedStyle(document.body).backgroundColor }); c.toBlob(x => x ? taiVe(x, `TonKho_${homNay()}.png`) : bao('Ảnh quá dài, đóng bớt danh sách sản phẩm rồi thử lại')) } catch (e) { bao(e.message) } b.disabled = false };
    const ex = async () => { try { await nap('xlsx'); const w = XLSX.utils.book_new(), t = { hang: 'Hãng', nganh: 'Ngành hàng', nhom: 'Nhóm hàng' }[tk.theo], S = (n, r, c) => { const s = XLSX.utils.aoa_to_sheet(r); s['!cols'] = c.map(wch => ({ wch })); XLSX.utils.book_append_sheet(w, s, n) }; S('Tổng', [[t, 'Số lượng'], ...nhom.map(x => [x.n, x.s])], [28, 12]); S('Chi tiết', [[t, 'Mã sản phẩm', 'Tên sản phẩm', 'Số lượng'], ...nhom.flatMap(x => [...x.sp.values()].map(p => [x.n, p.ma, p.ten, p.s]))], [24, 20, 60, 12]); XLSX.writeFile(w, `TonKho_${homNay()}.xlsx`) } catch (e) { bao(e.message) } };
    tk ? dung() : dau();
  };
}
