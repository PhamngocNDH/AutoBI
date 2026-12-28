/* Sticker Trang Trí: hình cắt dán (tự vẽ bằng SVG) và dây chữ treo trần, mỗi chữ một lá cờ. */
{
  const { $, $$, esc, so, nho, bao, TRANG, chiaTrang } = CC;
  const V = '#2b2b33', quay = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} 50 50)">${f(i)}</g>`).join('');
  const canh = (c, r1, r2, x = 50, y = 50) => Array.from({ length: c * 2 }, (_, i) => { const a = Math.PI * (i / c - .5), r = i % 2 ? r2 : r1; return (x + r * Math.cos(a)).toFixed(2) + ' ' + (y + r * Math.sin(a)).toFixed(2) }).join('L');
  const mat = (x, y, k = 1) => `<g fill="none" stroke="${V}" stroke-width="${2 * k}"><path d="M${x - 9 * k} ${y}q${2.5 * k} ${-4 * k} ${5 * k} 0M${x + 4 * k} ${y}q${2.5 * k} ${-4 * k} ${5 * k} 0M${x - 4 * k} ${y + 5 * k}q${4 * k} ${4.5 * k} ${8 * k} 0"/></g>`;
  // mỗi hình: tên, hàm vẽ trong khung 100 × 100; m(màu, màu khi in đen trắng)
  const HINH = {
    ong: ['Ong', m => `<g fill="${m('#dff1ff')}"><ellipse cx="50" cy="27" rx="13" ry="21" transform="rotate(-18 50 27)"/><ellipse cx="68" cy="29" rx="11" ry="18" transform="rotate(24 68 29)"/></g><path d="M86 55l10 6-10 6z" fill="${V}"/><clipPath id="cOng"><ellipse cx="58" cy="61" rx="31" ry="23"/></clipPath><ellipse cx="58" cy="61" rx="31" ry="23" fill="${m('#ffc928')}"/><g clip-path="url(#cOng)" stroke="none" fill="${V}"><path d="M50 34q7 27 0 54h9q7-27 0-54zM68 34q7 27 0 54h9q7-27 0-54z"/></g><ellipse cx="58" cy="61" rx="31" ry="23" fill="none"/><path d="M19 42q-5-12-12-13M31 40q-1-12-8-17" fill="none"/><circle cx="7" cy="28" r="3" fill="${V}"/><circle cx="22" cy="22" r="3" fill="${V}"/><circle cx="27" cy="58" r="20" fill="${m('#ffdf6b')}"/>${mat(25, 57)}<g stroke="none" fill="${m('#ff9d9d', '#ccc')}"><circle cx="13" cy="63" r="3"/><circle cx="37" cy="63" r="3"/></g>`],
    buom: ['Bướm', m => ['', 'matrix(-1 0 0 1 100 0)'].map(t => `<g transform="${t}"><path d="M51 48C57 18 84 4 94 14C102 26 88 52 51 54z" fill="${m('#ff8a3c')}"/><path d="M51 54C74 52 92 64 86 79C79 95 57 86 51 60z" fill="${m('#ffc04d')}"/><path d="M60 44C66 28 80 18 86 22C90 30 78 42 60 44z" fill="${m('#ffe29a')}"/><path d="M61 61C72 60 80 67 77 74C73 81 63 75 61 61z" fill="${m('#fff0c4')}"/><g fill="${m('#fff')}" stroke-width="1.4"><circle cx="90" cy="31" r="2.600"/><circle cx="84" cy="40" r="2.300"/><circle cx="82" cy="83" r="2.200"/></g><path d="M51 33Q54 18 64 12" fill="none" stroke-width="1.8"/><circle cx="65" cy="11" r="2" fill="${V}"/></g>`).join('') + `<path d="M50 32c5 0 5 7 4 14l-1 30q-3 8-6 0l-1-30c-1-7-1-14 4-14z" fill="${V}"/>`],
    cuc: ['Hoa cúc', m => quay(12, () => `<path d="M50 42C41 30 42 6 50 5C58 6 59 30 50 42z" fill="${m('#fff')}"/>`) + `<circle cx="50" cy="50" r="15" fill="${m('#ffc928')}"/>${mat(50, 49, .85)}`],
    mai: ['Hoa mai', m => quay(5, () => `<path d="M50 50C28 40 30 7 50 6C70 7 72 40 50 50z" fill="${m('#ffd52e')}"/><path d="M50 40V24" stroke="${m('#e29a00', '#999')}" stroke-width="1.600"/>`) + `<circle cx="50" cy="50" r="8" fill="${m('#f29a1f')}"/>` + quay(10, () => '<path d="M50 41v-9" stroke-width="1.500"/><circle cx="50" cy="31" r="1.700" fill="#b4480f" stroke="none"/>')],
    dao: ['Hoa đào', m => quay(5, () => `<path d="M50 50C26 42 26 14 42 7L50 14L58 7C74 14 74 42 50 50z" fill="${m('#ffa6c1')}"/><path d="M50 42V27" stroke="${m('#e0567f', '#999')}" stroke-width="1.600"/>`) + `<circle cx="50" cy="50" r="7" fill="${m('#d93a68')}"/>` + quay(10, () => `<path d="M50 42v-8" stroke-width="1.500"/><circle cx="50" cy="33" r="1.800" fill="${m('#ffd52e')}" stroke-width="1"/>`)],
    tim: ['Trái tim', m => `<path d="M50 90C20 68 6 52 6 33C6 8 38 4 50 27C62 4 94 8 94 33C94 52 80 68 50 90z" fill="${m('#e8243a')}"/><path d="M17 33q1-14 14-15" fill="none" stroke="${m('#fff', '#999')}" stroke-width="4.500"/>`],
    sao: ['Ngôi sao', m => `<path d="M${canh(5, 46, 23, 50, 53)}z" fill="${m('#ffd21f')}" stroke-width="5"/>${mat(50, 53, 1.1)}<g stroke="none" fill="${m('#ff9d6b', '#ccc')}"><circle cx="36" cy="60" r="3"/><circle cx="64" cy="60" r="3"/></g>`],
    bong: ['Bóng bay', m => `<path d="M50 73q-8 9 0 14t-2 11" fill="none" stroke-width="1.800"/><path d="M50 69C26 60 20 44 20 32a30 29 0 0 1 60 0C80 44 74 60 50 69z" fill="${m('#2f7de1')}"/><path d="M45 75l5-7 5 7z" fill="${m('#2f7de1')}"/><path d="M29 32q1-15 14-19" fill="none" stroke="${m('#fff', '#999')}" stroke-width="4"/>`],
    denlong: ['Đèn lồng', m => `<path d="M50 3v11" stroke-width="2.500"/><ellipse cx="50" cy="42" rx="40" ry="26" fill="${m('#d81f26')}"/><g fill="none" stroke="${m('#ffd56b', V)}" stroke-width="1.800"><ellipse cx="50" cy="42" rx="25" ry="26"/><ellipse cx="50" cy="42" rx="9" ry="26"/></g><ellipse cx="50" cy="42" rx="40" ry="26" fill="none"/><rect x="33" y="12" width="34" height="8" rx="2" fill="${m('#ffc928')}"/><rect x="33" y="64" width="34" height="8" rx="2" fill="${m('#ffc928')}"/><g stroke="${m('#d81f26', V)}" stroke-width="2.400"><path d="M38 73v18M44 73v22M50 73v24M56 73v22M62 73v18"/></g>`],
    lixi: ['Bao lì xì', m => `<rect x="20" y="5" width="60" height="90" rx="5" fill="${m('#d81f26')}"/><path d="M20 10q0-5 5-5h50q5 0 5 5v14Q50 48 20 24z" fill="${m('#b3141b')}"/><circle cx="50" cy="36" r="10" fill="${m('#ffc928')}"/><rect x="46.500" y="32.500" width="7" height="7" fill="${m('#d81f26')}" stroke-width="1.600"/><text x="50" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="${m('#ffd56b', V)}" stroke="none">LỘC</text><path d="M29 86h42" stroke="${m('#ffd56b', V)}" stroke-width="2"/>`],
    thong: ['Cây thông', m => `<rect x="43" y="82" width="14" height="14" fill="${m('#8a5a2b')}"/>${[[58, 84, 40], [38, 65, 31], [17, 45, 22]].map(([a, b, r]) => `<path d="M50 ${a - 6}L${50 + r} ${b}Q${50 + r / 2} ${b + 5} 50 ${b}T${50 - r} ${b}z" fill="${m('#1f9254')}"/>`).join('')}<path d="M${canh(5, 11, 5, 50, 12)}z" fill="${m('#ffd21f')}" stroke-width="2"/>${[[42, 38, '#e8243a'], [58, 40, '#ffd21f'], [36, 58, '#ffd21f'], [54, 56, '#e8243a'], [66, 60, '#4aa8ff'], [30, 78, '#e8243a'], [48, 75, '#4aa8ff'], [68, 77, '#ffd21f']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.300" fill="${m(c)}" stroke-width="1.500"/>`).join('')}`],
    tuyet: ['Bông tuyết', m => [['#2b2b33', 9.5], [null, 5.5]].map(([c, w]) => `<g fill="none" stroke="${c || m('#8fd0ff')}" stroke-width="${w}">${quay(6, () => '<path d="M50 50V8M50 22L39 12M50 22L61 12M50 36L41 28M50 36L59 28"/>')}</g>`).join('')],
  };
  let dem = 0;
  const hinh = (k, den) => { const id = 'h' + ++dem; return `<svg viewBox="-2 -2 104 104" role="img" aria-label="${HINH[k][0]}" font-family="'Be Vietnam Pro',Arial,sans-serif"><g stroke="${V}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${HINH[k][1](den ? (_, d = '#fff') => d : c => c).replaceAll('cOng', id)}</g></svg>` };
  const CO = { nho: ['Nhỏ, 4,5 cm, 20 cái một tờ', 4, 5, 49], vua: ['Vừa, 6,5 cm, 12 cái một tờ', 3, 4, 68], to: ['To, 9 cm, 6 cái một tờ', 2, 3, 94], rat: ['Rất to, 19 cm, 1 cái một tờ', 1, 1, 194] }; // cột, hàng, ô mm

  /* ---- dây chữ ---- */
  const KIEU = { tam: 'Cờ tam giác', nheo: 'Cờ đuôi nheo', vuong: 'Cờ chữ nhật', tron: 'Hình tròn', chu: 'Chỉ có chữ' };
  const MAU = { doVang: ['Đỏ, vàng xen kẽ', ['#d3131b', '#ffe14d'], ['#ffd21f', '#c3161c']], xanhVang: ['Xanh, vàng xen kẽ', ['#1546b8', '#fff'], ['#ffd21f', '#14213d']], do: ['Đỏ', ['#d3131b', '#ffe14d']], hong: ['Hồng', ['#ff8fb1', '#fff']], den: ['Đen trắng, ít mực', ['#fff', '#000']] };
  const GIAY = { A4: ['A4, một chữ một tờ', 1, 1, 210, 296, 0], A5: ['A5, 2 chữ một tờ', 2, 1, 148, 209, 1], A6: ['A6, 4 chữ một tờ', 2, 2, 105, 148, 0] };
  const but = document.createElement('canvas').getContext('2d');
  // khung 200 × 286; dải trên cùng 22 để gập qua dây. Mỗi kiểu: hình cờ, chữ được nằm từ y đến y, bề ngang trống tại y
  const CO_HINH = {
    tam: ['M4 24H196L100 282z', 33, 200, y => 192 * (282 - y) / 258 - 10], nheo: ['M10 24H190V280L100 232L10 280z', 36, 226, () => 160], vuong: ['M10 24H190V280H10z', 36, 268, () => 160],
    tron: ['M100 26a94 94 0 1 1 0 188a94 94 0 1 1 0-188z', 36, 204, y => 2 * Math.sqrt(Math.max(0, 86 ** 2 - (y - 120) ** 2))], chu: ['', 6, 280, () => 192],
  };
  // cả câu dùng chung một cỡ chữ và một hàng chân chữ: lấy cỡ lớn nhất mà chữ rộng nhất vẫn nằm gọn trong cờ
  const boTri = (ds, o) => {
    const [, tren, duoi, ngang] = CO_HINH[o.kieu]; but.font = "800 100px 'Be Vietnam Pro',Arial,sans-serif";
    const k = ds.filter(c => c !== ' ').map(c => { const b = but.measureText(c); return { r: 2 * Math.max(b.actualBoundingBoxLeft + b.width / 2, b.actualBoundingBoxRight - b.width / 2, b.width / 2 - 6) / 100, a: b.actualBoundingBoxAscent / 100, d: Math.max(0, b.actualBoundingBoxDescent) / 100 } });
    const A = Math.max(.72, ...k.map(x => x.a)), D = Math.max(0, ...k.map(x => x.d));
    for (let F = 300; F > 10; F -= 2) { const thua = duoi - tren - (A + D) * F, y = tren + A * F + (o.kieu === 'tam' ? 0 : thua / 2); if (thua >= 0 && k.every(x => x.r * F <= Math.min(ngang(y), ngang(y - .7 * F)))) return { F, y } }
    return { F: 10, y: 100 };
  };
  const co = (c, i, o, { F, y }) => {
    const mm = MAU[o.mau], [nen, chu] = mm[1 + i % (mm.length - 1)], [d] = CO_HINH[o.kieu], trang = o.kieu === 'chu', mauChu = trang ? (o.mau === 'den' ? '#000' : nen) : chu;
    const t = c === ' ' ? `<path d="M${canh(5, F * .42, F * .18, 100, y - F * .34)}z" fill="${mauChu}"/>` : `<text x="100" y="${y.toFixed(1)}" font-size="${F}" font-weight="800" text-anchor="middle" fill="${mauChu}">${esc(c)}</text>`;
    const [a, b] = o.kieu === 'tam' ? [4, 196] : o.kieu === 'tron' ? [70, 130] : [10, 190];
    return `<svg viewBox="0 0 200 286" role="img" aria-label="${c === ' ' ? 'Ngôi sao' : esc(c)}" font-family="'Be Vietnam Pro',Arial,sans-serif">${trang ? '' : `<path d="M${a} ${o.kieu === 'tron' ? 32 : 24}V3H${b}V${o.kieu === 'tron' ? 32 : 24}" fill="#fff" stroke="#999" stroke-width=".8"/><path d="${d}" fill="${nen}" stroke="${o.mau === 'den' ? '#000' : '#999'}" stroke-width="${o.mau === 'den' ? 2.5 : .8}"/><path d="M${a} 24H${b}" stroke="#666" stroke-width=".8" stroke-dasharray="4 3"/><text x="100" y="16" font-size="7" text-anchor="middle" fill="#888">${o.kieu === 'tron' ? 'Gập qua dây' : 'Gập qua dây rồi dán'}</text>`}${t}</svg>`;
  };

  TRANG['trang-tri'] = m => {
    const o = { co: 'vua', den: false, sl: { ong: 6, buom: 6 }, chu: 'GIÁ SỐC', kieu: 'tam', mau: 'doVang', giay: 'A5', sao: true, ...nho.lay('trangTri', {}) }, luu = () => nho.ghi('trangTri', o);
    const chon = ds => Object.entries(ds).map(([k, t]) => `<option value="${k}">${Array.isArray(t) ? t[0] : t}</option>`).join('');
    m.innerHTML = `<div class="dau-trang"><h1>Sticker Trang Trí</h1><p>In ra giấy thường hoặc giấy decal, cắt theo viền rồi dán.</p></div>
      <section class="nhom-cc"><h2>Hình trang trí</h2><p class="mo" style="margin-bottom:12px">Bấm vào hình để chọn, rồi ghi số cái cần in.</p><div id="ttDs" class="o-tt"></div>
        <div class="loc-tt"><label class="o"><span>Cỡ</span><select id="ttCo">${chon(CO)}</select></label><label class="hang"><input type="checkbox" id="ttDen">In đen trắng để tự tô màu</label></div>
        <div class="hang"><b id="ttDem"></b><button id="ttDay">Đủ 1 tờ</button><button id="ttIn" class="chinh">In hình</button></div></section>
      <section class="nhom-cc"><h2>Dây chữ treo trần</h2><p class="mo" style="margin-bottom:12px">Gõ cả câu, mỗi chữ cái thành một lá cờ. Cắt ra, gập mép trên qua dây rồi dán lại.</p>
        <div class="loc-tt"><label class="o"><span>Chữ cần in</span><input id="dcChu" maxlength="40" autocomplete="off"></label><label class="o"><span>Kiểu cờ</span><select id="dcKieu">${chon(KIEU)}</select></label><label class="o"><span>Màu</span><select id="dcMau">${chon(MAU)}</select></label><label class="o"><span>Khổ</span><select id="dcGiay">${chon(GIAY)}</select></label></div>
        <label class="hang" style="margin-bottom:14px"><input type="checkbox" id="dcSao">Thêm ngôi sao giữa hai từ</label><div id="dcXem" class="o-day"></div>
        <div class="hang"><b id="dcDem"></b><button id="dcIn" class="chinh">In dây chữ</button></div></section>
      <p class="mo">Khi in chọn khổ A4, tỷ lệ 100%, lề Không có.</p>`;
    const dsH = () => Object.keys(HINH).flatMap(k => Array(o.sl[k] || 0).fill(k)), to = () => CO[o.co][1] * CO[o.co][2];
    const demH = () => { const n = dsH().length; $('#ttDem').textContent = n ? `${so(n)} hình, ${so(Math.ceil(n / to()))} tờ A4` : 'Chưa chọn hình nào'; $('#ttIn').disabled = !n; $('#ttDay').disabled = !n; luu() };
    const veH = () => { $('#ttDs').innerHTML = Object.keys(HINH).map(k => `<div class="${o.sl[k] ? 'co' : ''}"><button data-h="${k}" aria-pressed="${!!o.sl[k]}">${hinh(k, o.den)}<b>${HINH[k][0]}</b></button><input data-n="${k}" inputmode="numeric" aria-label="Số ${HINH[k][0]}" value="${o.sl[k] || 0}"></div>`).join(''); demH() };
    const dat = (k, n) => { o.sl[k] = n; const i = $(`[data-n="${k}"]`), h = i.parentElement; h.className = n ? 'co' : ''; $('button', h).setAttribute('aria-pressed', !!n); demH(); return i };
    $('#ttDs').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { const k = b.dataset.h, n = o.sl[k] ? 0 : Math.max(1, to() / 2); dat(k, n).value = n } };
    $('#ttDs').oninput = e => { if (e.target.dataset.n) dat(e.target.dataset.n, Math.min(500, Math.max(0, parseInt(e.target.value) || 0))) };
    $('#ttDs').onfocusout = e => { if (e.target.dataset.n) e.target.value = o.sl[e.target.dataset.n] || 0 };
    $('#ttDs').onfocusin = e => e.target.select?.();
    $('#ttCo').value = o.co; $('#ttCo').onchange = e => { o.co = e.target.value; demH() }; $('#ttDen').checked = o.den; $('#ttDen').onchange = e => { o.den = e.target.checked; veH() };
    // chia đều các hình đang chọn cho vừa kín một tờ
    $('#ttDay').onclick = () => { const k = Object.keys(HINH).filter(x => o.sl[x]), n = to(), lay = k.slice(0, n); k.forEach(x => o.sl[x] = 0); lay.forEach((x, i) => o.sl[x] = Math.floor(n / lay.length) + (i < n % lay.length ? 1 : 0)); veH() };
    $('#ttIn').onclick = () => { const [, c, d, w] = CO[o.co]; chiaTrang(dsH().map(k => hinh(k, o.den)), c, d, w, w, 2, 0) };

    const dsC = () => { const t = [...o.chu.normalize('NFC').trim().replace(/\s+/g, ' ').toUpperCase()]; return o.sao ? t : t.filter(c => c !== ' ') };
    const veC = () => { const d = dsC(), [, c, h] = GIAY[o.giay], bt = boTri(d, o); $('#dcXem').innerHTML = d.map((x, i) => co(x, i, o, bt)).join('') || '<p class="mo">Gõ chữ cần in ở ô trên.</p>'; $('#dcDem').textContent = d.length ? `${so(d.length)} lá cờ, ${so(Math.ceil(d.length / c / h))} tờ A4` : ''; $('#dcIn').disabled = !d.length; luu() };
    [['dcChu', 'chu'], ['dcKieu', 'kieu'], ['dcMau', 'mau'], ['dcGiay', 'giay']].forEach(([i, k]) => { $('#' + i).value = o[k]; $('#' + i).oninput = e => { o[k] = e.target.value; veC() } });
    $('#dcSao').checked = o.sao; $('#dcSao').onchange = e => { o.sao = e.target.checked; veC() };
    $('#dcIn').onclick = () => { const [, c, h, w, H, ngang] = GIAY[o.giay], le = 5, W = Math.min(w, (H - 2 * le) * 200 / 286 + 2 * le); const d = dsC(), bt = boTri(d, o); chiaTrang(d.map((x, i) => co(x, i, o, bt)), c, h, W, H, le, ngang) };
    veH(); document.fonts.load("800 100px 'Be Vietnam Pro'", 'AẾĐ').catch(() => {}).then(() => $('#dcXem') && veC());
  };
}
