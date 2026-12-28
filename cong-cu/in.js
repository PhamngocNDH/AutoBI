/* In popup giá và sticker. Mỗi mẫu là một hình SVG nên in khổ nào cũng nét, chữ tự co cho vừa. */
{
  const { $, $$, esc, so, boDau, nho, bao, homNay, oTha, TRANG, inTrang, docTep, timBang, sl } = CC;
  const CHU = "'Be Vietnam Pro',Arial,sans-serif", but = document.createElement('canvas').getContext('2d');
  const rong = (t, dam = 800) => { but.font = `${dam} 100px ${CHU}`; return but.measureText(t).width / 100 };
  const vua = (t, w, max, dam) => Math.min(max, w / (rong(t, dam) || 1));
  const chuVe = (t, x, y, c, mau, { neo = 'middle', dam = 800, them = '' } = {}) => `<text x="${x}" y="${y}" font-size="${c.toFixed(2)}" font-weight="${dam}" fill="${mau}" text-anchor="${neo}" ${them}>${esc(t)}</text>`;
  // ngắt tối đa n dòng, cỡ chữ lớn nhất còn vừa khung
  const ngat = (t, w, max, n, dam = 700, cao = 1e9) => { const tu = String(t).split(/\s+/).filter(Boolean); for (let c = max; ; c *= .94) { const d = ['']; for (const k of tu) { const s = (d.at(-1) + ' ' + k).trim(); if (rong(s, dam) * c <= w || !d.at(-1)) d[d.length - 1] = s; else d.push(k) } if ((d.length <= n && d.length * c * 1.16 <= cao && d.every(x => rong(x, dam) * c <= w)) || c < 3) return { c, d: d.slice(0, n) } } };
  const MAU = { do: ['Đỏ', '#d3131b', '#fff', '#ffe14d', '#ffe14d', '#a50d14'], vang: ['Vàng', '#ffd21f', '#14213d', '#c3161c', '#14213d', '#ffd21f'], trang: ['Nền trắng, ít mực', '#fff', '#14213d', '#c3161c', '#c3161c', '#fff'], den: ['Đen trắng', '#fff', '#000', '#000', '#000', '#fff'] }; // tên, nền, chữ, giá, dải, chữ dải
  const KIEU = { giam: 'Gạch giá, giá còn', phantram: 'Phần trăm giảm', goc: 'Giá gốc, giảm, còn', mot: 'Một giá' };
  const KHO = { A4: { ten: 'A4, 1 cái một tờ', ngang: 1, c: 1, d: 1, le: 6 }, A5: { ten: 'A5, 2 cái một tờ', ngang: 0, c: 1, d: 2, le: 5 }, A6: { ten: 'A6, 4 cái một tờ', ngang: 1, c: 2, d: 2, le: 4 }, A7: { ten: 'A7, 8 cái một tờ', ngang: 0, c: 2, d: 4, le: 3 } };
  const tien = n => so(n) + 'đ';

  /* popup 297 × 210 */
  const popup = (x, o) => {
    const [, nen, chu, gia, dai, chuDai] = MAU[o.mau], co = x.goc > x.giam && x.giam > 0, pt = co ? Math.round((1 - x.giam / x.goc) * 100) : 0, ban = x.giam || x.goc; let k = o.kieu; if (!co && (k === 'phantram' || k === 'goc')) k = 'giam';
    let s = `<rect width="297" height="210" rx="6" fill="${nen}"/>${nen === '#fff' ? `<rect x="1" y="1" width="295" height="208" rx="5" fill="none" stroke="${dai}" stroke-width="2"/>` : ''}`;
    const td = o.tieuDe.trim(); if (td) { const c = vua(td, 268, 30); s += `<path d="M0 46V6a6 6 0 0 1 6-6h285a6 6 0 0 1 6 6v40z" fill="${dai}"/>` + chuVe(td, 148.5, 26 + c * .34, c, chuDai) }
    const tren = td ? 46 : 8, ten = (tx, w, y0, y1, max, n, neo = 'middle') => { const { c, d } = ngat(x.ten, w, max, n, 700, y1 - y0), cao = d.length * c * 1.16, y = y0 + (y1 - y0 - cao) / 2 + c * .92; s += d.map((l, i) => chuVe(l, tx, y + i * c * 1.16, c, chu, { neo, dam: 700 })).join('') };
    const gach = (t, xx, y, c, neo = 'middle') => { const w = rong(t, 600) * c, x0 = neo === 'middle' ? xx - w / 2 : xx; s += chuVe(t, xx, y, c, chu, { neo, dam: 600 }) + `<path d="M${x0 - 2} ${y - c * .34}H${x0 + w + 2}" stroke="${chu}" stroke-width="${c * .08}"/>` };
    if (k === 'giam') {
      ten(co ? 116 : 148.5, co ? 206 : 270, tren + 3, co ? 101 : 116, 24, 3);
      if (co) { const c = vua(tien(x.goc), 200, 21, 600); gach(tien(x.goc), 116, 122, c); s += `<circle cx="258" cy="${tren + 40}" r="31" fill="${dai}"/>` + chuVe(`-${pt}%`, 258, tren + 48, vua(`-${pt}%`, 52, 26), chuDai) }
      const c = vua(tien(ban), 274, 56); s += chuVe(tien(ban), 148.5, (co ? 157 : 150) + c * .36, c, gia);
    } else if (k === 'phantram') {
      s += chuVe('GIẢM', 78, tren + 36, 24, chu) + chuVe(pt + '%', 78, 148, vua(pt + '%', 132, 84), gia) + `<path d="M152 ${tren + 14}V176" stroke="${chu}" stroke-width="1" opacity=".5"/>`;
      ten(222, 126, tren + 4, 110, 20, 4); gach(tien(x.goc), 222, 130, vua(tien(x.goc), 120, 17, 600)); const c = vua(tien(ban), 126, 34); s += chuVe(tien(ban), 222, 156 + c * .36, c, gia);
    } else if (k === 'goc') {
      ten(148.5, 272, tren + 3, 90, 22, 2);
      [['Giá gốc', tien(x.goc), 110, 20, chu], ['Giảm', tien(x.goc - x.giam), 135, 20, chu], ['Còn', tien(x.giam), 178, 42, gia]].forEach(([a, b, y, c, m], i) => { s += chuVe(a, 16, y, i === 2 ? 26 : 17, chu, { neo: 'start', dam: 600 }) + chuVe(b, 282, y, vua(b, i === 2 ? 196 : 170, c), m, { neo: 'end' }) + (i < 2 ? `<path d="M16 ${y + 7}H282" stroke="${chu}" stroke-width=".7" opacity=".45"/>` : '') });
    } else { ten(148.5, 270, tren + 3, 116, 28, 3); const c = vua(tien(ban), 274, 62); s += chuVe(tien(ban), 148.5, 150 + c * .36, c, gia) }
    const ph = [x.ma, o.chan === 'in' ? 'Ngày in ' + ngay() : o.chan === 'ap' && o.apDung ? 'Áp dụng ' + o.apDung : ''].filter(Boolean).join(' · ');
    if (o.uuDai.trim()) { const { c, d } = ngat(o.uuDai, ph ? 176 : 270, 11, 2, 700); s += d.map((l, i) => chuVe(l, 12, (d.length > 1 ? 192 : 198) + i * c * 1.15, c, chu, { neo: 'start', dam: 700 })).join('') }
    if (ph) s += chuVe(ph, 285, 201, vua(ph, o.uuDai.trim() ? 88 : 200, 7, 500), chu, { neo: 'end', dam: 500 });
    return `<svg viewBox="0 0 297 210" font-family="${CHU}" role="img" aria-label="${esc(x.ten)}">${s}</svg>`;
  };
  const ngay = () => { const t = homNay(); return `${t.slice(0, 2)}/${t.slice(2, 4)}/${t.slice(4)}` };

  /* chia trang A4 rồi in */
  const chiaTrang = (o, c, d, W, H, le, ngang) => { const n = c * d; let s = ''; for (let i = 0; i < o.length; i += n) s += `<section style="grid-template:repeat(${d},${H}mm)/repeat(${c},${W}mm)">${o.slice(i, i + n).map(v => `<div style="padding:${le}mm">${v}</div>`).join('')}</section>`; inTrang(s, `@page{size:A4 ${ngang ? 'landscape' : 'portrait'};margin:0}#in section{width:${ngang ? 297 : 210}mm;height:${ngang ? 209.5 : 296.5}mm}`) };

  const COT = { ma: ['ma san pham', 'ma sp', 'ma hang', 'ma erp', 'ma'], ten: ['ten san pham', 'ten sp', 'ten hang', 'san pham', 'model', 'Tên sản phẩm'], goc: ['gia niem yet', 'gia goc', 'gia ban le', 'gia cu', 'gia truoc giam', 'niem yet'], giam: ['gia giam', 'gia khuyen mai', 'gia km', 'gia soc', 'gia con', 'gia sau giam', 'gia cuoi', 'gia ban', 'gia moi', 'don gia', /^gia$/], sl: ['so ban', 'so tem', /^sl$/, 'so luong in'] };
  COT.ma[4] = /^ma$/;
  const gia = v => typeof v === 'number' ? Math.round(v) : Math.round(sl(String(v ?? '').replace(/[đ₫]|vn[dđ]/gi, '')));
  // bảng giá xuất từ ERP (Crystal Report): ô "3041094002225 - …" là mã, ô trước là tên, sau nhãn "Giá niêm yết" là giá gốc rồi giá cuối
  const bangErp = tam => tam.flat().flatMap(r => { const i = r.findIndex(c => /^\d{10,14}\s*-\s*\S/.test(String(c).trim())), k = r.findIndex(c => String(c).normalize('NFC').trim() === 'Giá niêm yết'); return i < 1 || k < 0 ? [] : [{ ma: String(r[i]).split('-')[0].trim(), ten: String(r[i - 1]).trim(), goc: gia(r[k + 1]), giam: gia(r[k + 2]), sl: 1 }] }).filter(x => x.goc || x.giam);
  const dongChu = t => t.split(/\r?\n/).map(l => { const p = l.split(l.includes('\t') ? '\t' : '|').map(s => s.trim()); const ma = p.length > 2 && /^\d{8,14}$/.test(p[0]) ? p.shift() : ''; return { ma, ten: p[0], goc: gia(p[1]), giam: gia(p[2]), sl: Math.max(1, parseInt(p[3]) || 1), chon: true } }).filter(x => x.ten && (x.goc || x.giam));

  Object.assign(CC, { chiaTrang, chuVe, vua });
  TRANG.popup = m => {
    const o = { kieu: 'giam', mau: 'vang', kho: 'A7', tieuDe: 'GIẢM SỐC', uuDai: '', chan: 'in', apDung: '', ...nho.lay('popup', {}) };
    let ds = nho.lay('popupDs', null) || [{ ten: 'Tủ lạnh ví dụ 335 lít', goc: 11990000, giam: 8640000, sl: 1, chon: true, ma: '' }], tim = '';
    const chon = (id, v) => `<select id="${id}">${Object.entries(v).map(([k, t]) => `<option value="${k}">${t.ten || (Array.isArray(t) ? t[0] : t)}</option>`).join('')}</select>`;
    m.innerHTML = `<div class="dau-trang"><h1>Popup giá</h1><p>Gõ tay, dán từ Excel hoặc mở tệp giá. Hình bên dưới giống hệt lúc in.</p></div>
    <div class="loc" id="pTuy"><label class="o"><span>Tiêu đề</span><input id="tieuDe" list="goiY" maxlength="40"><datalist id="goiY">${['GIẢM SỐC', 'GIÁ RẺ QUÁ', 'GIÁ SỐC CUỐI TUẦN', 'GIỜ VÀNG GIÁ SỐC', 'XẢ KHO', 'HÀNG TRƯNG BÀY', 'ƯU ĐÃI HỌC SINH, SINH VIÊN', 'DUY NHẤT HÔM NAY'].map(t => `<option>${t}`).join('')}</datalist></label><label class="o"><span>Kiểu</span>${chon('kieu', KIEU)}</label><label class="o"><span>Khổ</span>${chon('kho', KHO)}</label><label class="o"><span>Màu</span>${chon('mau', MAU)}</label><label class="o"><span>Dòng ưu đãi</span><input id="uuDai" maxlength="110" placeholder="Có thể để trống"></label><label class="o"><span>Góc dưới</span><select id="chan"><option value="in">Ngày in</option><option value="ap">Thời gian áp dụng</option><option value="">Để trống</option></select></label><label class="o" id="oAp"><span>Áp dụng</span><input id="apDung" maxlength="40" placeholder="01/01 – 03/01"></label></div>
    <div class="hang"><button id="pThem">Thêm dòng</button><label class="nut">Mở tệp giá<input id="pTep" class="an-chu" type="file" accept=".xlsx,.xls,.csv"></label><button id="pXoa">Xóa hết</button><span class="hang day"><b id="pDem"></b><button id="pIn" class="chinh">In</button></span></div>
    <p class="mo" style="margin:10px 0">Dán từ Excel vào ô tên được nhiều dòng một lúc: tên, giá gốc, giá giảm, số bản. Khi in chọn khổ A4, tỷ lệ 100%, lề Không có.</p>
    <label class="o" id="oLoc" style="max-width:380px"><span class="an-chu">Tìm trong danh sách</span><input id="pTim" type="search" placeholder="Tìm trong danh sách"></label><div id="pDs"></div><h2 style="margin:28px 0 12px">Xem trước</h2><div id="pXem"></div>`;
    const TRUONG = ['tieuDe', 'kieu', 'kho', 'mau', 'uuDai', 'chan', 'apDung'];
    TRUONG.forEach(k => { $('#' + k).value = o[k]; $('#' + k).oninput = e => { o[k] = e.target.value; nho.ghi('popup', o); xem() } });
    const luu = () => nho.ghi('popupDs', ds.length > 1500 ? ds.slice(0, 1500) : ds), duoc = () => ds.filter(x => x.chon && x.ten.trim() && (x.goc || x.giam));
    const xem = () => {
      $('#oAp').hidden = o.chan !== 'ap'; $('#oAp').style.display = o.chan === 'ap' ? '' : 'none'; const d = duoc(), n = d.reduce((a, x) => a + x.sl, 0), k = KHO[o.kho];
      $('#pDem').textContent = n ? `${so(n)} cái, ${so(Math.ceil(n / k.c / k.d))} tờ A4` : 'Chưa chọn dòng nào'; $('#pIn').disabled = !n;
      $('#pXem').innerHTML = d.length ? `<div class="o-popup">${d.slice(0, 12).map(x => popup(x, o)).join('')}</div>${d.length > 12 ? `<p class="mo" style="margin-top:12px">Đang hiện 12 mẫu đầu, khi in đủ ${so(n)} cái.</p>` : ''}` : '<div class="trong">Điền tên và giá, mẫu in hiện ngay tại đây.</div>'; luu();
    };
    const bang = () => {
      const t = boDau(tim).split(' '), loc = ds.map((x, i) => [x, i]).filter(([x]) => t.every(k => boDau(x.ten + ' ' + x.ma).includes(k))); $('#oLoc').style.display = ds.length > 15 ? '' : 'none';
      $('#pDs').innerHTML = (ds.length > 1 ? `<label class="hang" style="padding:10px 0"><input type="checkbox" id="pHet" ${loc.length && loc.every(([x]) => x.chon) ? 'checked' : ''}>Chọn hết ${so(loc.length)} dòng${tim ? ' đang lọc' : ''}</label>` : '') + loc.slice(0, 100).map(([x, i]) => `<div class="pd" data-i="${i}"><input type="checkbox" data-k="chon" aria-label="In dòng này" ${x.chon ? 'checked' : ''}><label class="o"><span>Tên</span><input data-k="ten" value="${esc(x.ten)}"></label><label class="o"><span>Giá gốc</span><input data-k="goc" inputmode="numeric" value="${x.goc ? so(x.goc) : ''}"></label><label class="o"><span>Giá giảm</span><input data-k="giam" inputmode="numeric" value="${x.giam ? so(x.giam) : ''}"></label><label class="o"><span>Số bản</span><input data-k="sl" inputmode="numeric" value="${x.sl}"></label><button data-xoa aria-label="Xóa dòng">✕</button></div>`).join('') + (loc.length > 100 ? `<p class="mo" style="padding:10px 0">Đang hiện 100 dòng đầu. Gõ vào ô tìm để thấy dòng khác.</p>` : '');
    };
    let cu; const quenCu = () => { cu = null; $('#pXoa').textContent = 'Xóa hết' }; // có dữ liệu mới thì nút trở lại là Xóa
    const them = moi => { quenCu(); const trong = ds.filter(x => x.ten.trim() && !/^Tủ lạnh ví dụ/.test(x.ten)); ds = [...trong, ...moi]; bang(); xem() };
    $('#pDs').addEventListener('input', e => { const k = e.target.dataset.k; if (e.target.id === 'pHet') { const v = e.target.checked, t = boDau(tim).split(' '); ds.forEach(x => { if (t.every(w => boDau(x.ten + ' ' + x.ma).includes(w))) x.chon = v }); bang(); return xem() } if (!k) return; const x = ds[e.target.closest('.pd').dataset.i]; x[k] = k === 'chon' ? e.target.checked : k === 'ten' ? e.target.value : k === 'sl' ? Math.min(500, Math.max(1, parseInt(e.target.value) || 1)) : gia(e.target.value); xem() });
    $('#pDs').addEventListener('change', e => { const k = e.target.dataset.k; if (k === 'goc' || k === 'giam') { const v = gia(e.target.value); e.target.value = v ? so(v) : '' } if (k === 'sl') e.target.value = ds[e.target.closest('.pd').dataset.i].sl });
    $('#pDs').addEventListener('paste', e => { const t = e.clipboardData.getData('text'); if (e.target.dataset.k !== 'ten' || !/[\t\n]/.test(t.trim())) return; e.preventDefault(); const d = dongChu(t); if (d.length) { them(d); bao(`Đã thêm ${d.length} dòng`) } else bao('Không thấy tên và giá trong đoạn vừa dán') });
    $('#pDs').addEventListener('click', e => { if (e.target.dataset.xoa !== undefined) { ds.splice(e.target.closest('.pd').dataset.i, 1); bang(); xem() } });
    $('#pTim').oninput = e => { tim = e.target.value; bang() };
    $('#pThem').onclick = () => { quenCu(); ds.push({ ma: '', ten: '', goc: 0, giam: 0, sl: 1, chon: true }); tim = $('#pTim').value = ''; bang(); $$('.pd [data-k=ten]').at(-1)?.focus() };
    $('#pXoa').onclick = e => { if (cu) { ds = cu; quenCu() } else { if (!ds.length) return; cu = ds; ds = []; e.target.textContent = 'Lấy lại danh sách' } bang(); xem() };
    $('#pTep').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; bao('Đang đọc tệp…'); try { const t = await docTep(f); let d = bangErp(t); if (!d.length) d = timBang(t, COT, ['ten']).map(x => ({ ma: String(x.ma ?? '').trim(), ten: String(x.ten ?? '').normalize('NFC').trim(), goc: gia(x.goc), giam: gia(x.giam), sl: Math.max(1, parseInt(x.sl) || 1) })).filter(x => x.ten && (x.goc || x.giam)); if (!d.length) throw Error('Tệp không có cột giá. Cần cột Giá niêm yết hoặc Giá giảm.'); d.forEach(x => x.chon = d.length <= 40); them(d); bao(`Đã đọc ${d.length} sản phẩm` + (d.length > 40 ? '. Tích những dòng cần in.' : '')) } catch (x) { bao(x.message) } };
    $('#pIn').onclick = () => { const k = KHO[o.kho]; chiaTrang(duoc().flatMap(x => Array(x.sl).fill(popup(x, o))), k.c, k.d, (k.ngang ? 297 : 210) / k.c, (k.ngang ? 209 : 296) / k.d, k.le, k.ngang) };
    chuSan().then(() => { if ($('#pXem')) { bang(); xem() } });
  };
  const chuSan = () => Promise.all([500, 600, 700, 800].map(d => document.fonts.load(`${d} 20px 'Be Vietnam Pro'`, 'Giảm ữ'))).catch(() => {});

  /* ---- sticker ---- */
  const SAN = [['Trả chậm 0%', 'Trả chậm', '0%', 'lãi suất'], ['Giảm phần trăm', 'Giảm', '30%', ''], ['Giảm tiền', 'Giảm ngay', '500.000đ', ''], ['Tặng phiếu mua hàng', 'Tặng phiếu mua hàng', '200.000đ', ''], ['Giá rẻ quá', 'Giá', 'RẺ QUÁ', ''], ['Thu cũ đổi mới', 'Thu cũ đổi mới', '1 TRIỆU', 'trợ giá'], ['Bảo hành mở rộng', 'Bảo hành mở rộng', '+2 NĂM', ''], ['Tặng bảo hành', 'Tặng bảo hành', '1 NĂM', ''], ['Bảo hiểm rơi vỡ', 'Bảo hiểm', 'RƠI VỠ', 'hỏi nhân viên'], ['1 đổi 1', 'Bảo hành', '1 ĐỔI 1', ''], ['Đặc quyền', 'Sản phẩm', 'ĐẶC QUYỀN', '']];
  const HINH = { tron: 'Tròn', vuong: 'Vuông', ngang: 'Chữ nhật ngang' };
  const sticker = o => {
    const [, nen, chu, gia, dai] = MAU[o.mau], H = o.hinh === 'ngang' ? 60 : 100, tr = o.hinh === 'tron', w = tr ? [66, 80, 58] : [84, 88, 84], y = H === 60 ? [15.5, 33, 54] : tr ? [31, 56, 81] : [29, 60, 87], [a, b, c] = [o.tren, o.lon, o.duoi].map(t => t.trim());
    // không có dòng dưới thì chữ to xuống giữa phần còn lại; dòng trên ưu tiên một dòng, dài quá mới tách hai
    const D = !a && !c ? H / 2 : y[1] + (c ? 0 : H * .05), lon = ngat(b, w[1], H * (H === 60 ? .38 : .34) * (c ? 1 : 1.15), 1, 800), m1 = H === 60 ? 11 : 12, mot = a ? vua(a, w[0], m1, 700) : 0, tO = !a ? null : H === 60 || mot >= 8.5 ? { c: mot, d: [a] } : ngat(a, w[0] - 4, 10, 2, 700);
    const s = tr ? `<circle cx="50" cy="50" r="50" fill="${dai}"/><circle cx="50" cy="50" r="46.5" fill="${nen}"/>` : `<rect width="100" height="${H}" rx="7" fill="${dai}"/><rect x="3" y="3" width="94" height="${H - 6}" rx="5" fill="${nen}"/>`;
    return `<svg viewBox="0 0 100 ${H}" font-family="${CHU}" role="img" aria-label="${esc([a, b, c].join(' '))}">${s}${tO ? tO.d.map((l, i) => chuVe(l, 50, y[0] + (tO.d.length > 1 ? 4 : 0) - (tO.d.length - 1 - i) * tO.c * 1.1, tO.c, chu, { dam: 700 })).join('') : ''}${lon.d.map(l => chuVe(l, 50, D + lon.c * .36, lon.c, gia)).join('')}${c ? chuVe(c, 50, y[2], vua(c, w[2], H === 60 ? 9 : 11, 700), chu, { dam: 700 }) : ''}</svg>`;
  };
  /* Sticker điện thoại và Sửa tay nằm trong trang in-popup, dùng chung một khung để máy đã chọn không mất khi đổi thẻ */
  const THE = [['mau', 'Mẫu có sẵn'], ['sticker', 'Sticker điện thoại'], ['suatay', 'Sửa tay']];
  TRANG.sticker = m => {
    m.innerHTML = `<div class="dau-trang"><h1>Sticker</h1></div><div class="tab" role="tablist" aria-label="Loại sticker">${THE.map(([k, t]) => `<button role="tab" data-the="${k}">${t}</button>`).join('')}</div><div id="sMauCo" style="margin-top:18px"></div><div id="sNgoai" style="margin-top:14px" hidden></div>`;
    let daVe = false;
    const mo = the => {
      nho.ghi('stickerThe', the); $$('[data-the]').forEach(b => b.setAttribute('aria-selected', b.dataset.the === the));
      const mau = the === 'mau', d = '../in-popup/?muc=sticker#' + the; $('#sMauCo').hidden = !mau; $('#sNgoai').hidden = mau;
      if (mau) { if (!daVe) { daVe = true; mauCo($('#sMauCo')) } return }
      const f = $('#khung'); if (f) f.contentWindow.location.replace(new URL(d, location.href)); else $('#sNgoai').innerHTML = `<iframe id="khung" src="${d}" title="Sticker điện thoại và Sửa tay"></iframe>`;
    };
    $$('[data-the]').forEach(b => b.onclick = () => mo(b.dataset.the));
    const cu = nho.lay('stickerThe', 'mau'); mo(THE.some(x => x[0] === cu) ? cu : 'mau');
  };
  const mauCo = m => {
    const o = { tren: 'Trả chậm', lon: '0%', duoi: 'lãi suất', hinh: 'tron', mau: 'do', co: 60, n: 12, ...nho.lay('sticker', {}) };
    m.innerHTML = `<p class="mo" style="margin-bottom:14px">Chọn mẫu rồi sửa chữ cho đúng chương trình đang chạy.</p><div id="sMau" class="o-qr"></div><div class="cot2" style="margin-top:28px"><div class="o" style="gap:12px"><label class="o"><span>Dòng trên</span><input id="tren" maxlength="40"></label><label class="o"><span>Chữ to</span><input id="lon" maxlength="24"></label><label class="o"><span>Dòng dưới</span><input id="duoi" maxlength="40"></label><label class="o"><span>Hình</span><select id="hinh">${Object.entries(HINH).map(([k, t]) => `<option value="${k}">${t}</option>`)}</select></label><label class="o"><span>Màu</span><select id="mau">${Object.entries(MAU).map(([k, t]) => `<option value="${k}">${t[0]}</option>`)}</select></label><label class="o"><span>Bề ngang</span><select id="co">${[30, 40, 50, 60, 80, 95].map(n => `<option value="${n}">${n / 10} cm</option>`)}</select></label><label class="o"><span>Số cái</span><input id="n" inputmode="numeric"></label></div><div><div id="sXem" style="max-width:380px;margin-bottom:18px"></div><div class="hang"><b id="sDem"></b><button id="sDay">Đủ 1 tờ</button><button id="sIn" class="chinh">In</button></div><p class="mo" style="margin-top:10px">Khi in chọn khổ A4, tỷ lệ 100%, lề Không có.</p></div></div>`;
    const xep = () => { const H = o.co * (o.hinh === 'ngang' ? .6 : 1) + 3, W = +o.co + 3; return { W, H, c: Math.floor(200 / W), d: Math.floor(286 / H) } };
    const ve = () => { const k = xep(); $('#sXem').innerHTML = sticker(o); $('#sDem').textContent = `${so(o.n)} cái, ${so(Math.ceil(o.n / k.c / k.d))} tờ A4 (${k.c * k.d} cái một tờ)`; $('#sMau').innerHTML = SAN.map((x, i) => `<button data-i="${i}">${sticker({ ...o, tren: x[1], lon: x[2], duoi: x[3] })}${x[0]}</button>`).join(''); nho.ghi('sticker', o) };
    ['tren', 'lon', 'duoi', 'hinh', 'mau', 'co', 'n'].forEach(k => { $('#' + k).value = o[k]; $('#' + k).oninput = e => { o[k] = k === 'n' ? Math.min(2000, Math.max(1, parseInt(e.target.value) || 1)) : k === 'co' ? +e.target.value : e.target.value; ve() } });
    $('#sMau').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return;[, o.tren, o.lon, o.duoi] = SAN[b.dataset.i]; ['tren', 'lon', 'duoi'].forEach(k => $('#' + k).value = o[k]); ve(); $('#sXem').scrollIntoView({ block: 'center' }) };
    $('#sDay').onclick = () => { const k = xep(); o.n = k.c * k.d; $('#n').value = o.n; ve() };
    $('#sIn').onclick = () => { const k = xep(); chiaTrang(Array(o.n).fill(sticker(o)), k.c, k.d, k.W, k.H, 1.5, 0) };
    chuSan().then(() => $('#sXem') && ve());
  };
}
