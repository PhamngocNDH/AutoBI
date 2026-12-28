/* Tem FIFO: ngày nhập chữ to, màu và ghi chú bên dưới. Dùng hàm vẽ và chia trang của in.js. */
{
  const { $, $$, esc, so, nho, TRANG, chiaTrang, chuVe, vua } = CC;
  const CO = { nho: ['Nhỏ, 40 tem một tờ', 4, 10, 52.5, 29.6], vua: ['Vừa, 21 tem một tờ', 3, 7, 70, 42.3], to: ['To, 10 tem một tờ', 2, 5, 105, 59.2] };
  const THANG = ['#ffd6d6', '#ffe0b8', '#fff3a6', '#dff5a8', '#b9efc4', '#b3eee6', '#b8e3ff', '#c5d0ff', '#ddc9ff', '#f8c8f3', '#e3d3c1', '#d9dde5'];
  const tem = (x, c, mau) => {
    const [, , , W, H] = CO[c], t = +(x.ngay.match(/^\s*\d{1,2}\s*[\/.-]\s*(\d{1,2})/)?.[1] || x.ngay.match(/^\s*(?:t|tháng)\s*(\d{1,2})/i)?.[1]), nen = mau && t >= 1 && t <= 12 ? THANG[t - 1] : '#fff', p = W * .07, duoi = [x.mau, x.ghi].filter(Boolean), cao = duoi.length > 1 ? H * .42 : duoi.length ? H * .5 : H * .74, s = vua(x.ngay, W - 2 * p, cao * .98);
    let r = `<rect x=".15" y=".15" width="${W - .3}" height="${H - .3}" fill="${nen}" stroke="#777" stroke-width=".25" stroke-dasharray="1.6 1.2"/>` + chuVe('Ngày nhập', p, H * .15, H * .085, '#000', { neo: 'start', dam: 600 }) + chuVe(x.ngay, W / 2, H * .2 + cao / 2 + s * .33, s, '#000');
    duoi.forEach((d, i) => { const n = duoi.length, h = n > 1 ? .125 : .19, k = vua(d, W - 2 * p, H * h, i ? 600 : 800); r += chuVe(d, W / 2, H * (n > 1 ? (i ? .91 : .75) : .89), k, '#000', { dam: i ? 600 : 800 }) });
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block;stroke:none" role="img" aria-label="Tem ${esc(x.ngay)}">${r}</svg>`;
  };
  TRANG.fifo = m => {
    const d = new Date(), hn = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'), moi = () => ({ ngay: hn, mau: '', ghi: '', n: 1 });
    const o = { co: 'vua', mau: false, ds: [moi()], ...nho.lay('fifo', {}) }; let tu = 1;
    m.innerHTML = `<div class="dau-trang"><h1>Tem FIFO</h1><p>Hàng nhập trước bán trước. Mỗi dòng là một loại tem, ghi số tem cần in.</p></div><div class="loc"><label class="o"><span>Cỡ tem</span><select id="co">${Object.entries(CO).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><label class="o"><span>In từ ô số</span><input id="tu" inputmode="numeric" value="1"></label><label class="hang" style="align-self:end;min-height:44px;flex-wrap:nowrap"><input type="checkbox" id="mau">Nền màu theo tháng</label></div>
      <div id="ffDs"></div><div class="hang" style="margin:14px 0 26px"><button id="ffThem">Thêm dòng</button><b id="ffDem" class="day" role="status"></b><button id="ffIn" class="chinh">In</button></div><h2>Xem trước tờ đầu</h2><p class="mo" style="margin-bottom:12px">Khi in chọn khổ A4, tỷ lệ 100%, lề Không có. Tờ đã cắt dở thì đổi “In từ ô số” để dùng tiếp phần còn lại.</p><div id="ffXem" style="background:#fff;border:1px solid var(--ke);max-width:560px;aspect-ratio:210/297;display:grid;align-content:start"></div>`;
    $('#co').value = CO[o.co] ? o.co : 'vua'; $('#mau').checked = o.mau;
    const dsTem = () => { const r = Array(tu - 1).fill(''); o.ds.forEach(x => { if (x.ngay.trim()) for (let i = 0; i < x.n; i++) r.push(tem(x, o.co, o.mau)) }); return r };
    const ve = () => {
      const [, c, h] = CO[o.co]; tu = Math.min(c * h, Math.max(1, parseInt($('#tu').value) || 1)); nho.ghi('fifo', o); const t = dsTem(), n = t.length - tu + 1;
      $('#ffDem').textContent = `${so(n)} tem, ${so(n ? Math.ceil(t.length / (c * h)) : 0)} tờ A4`; $('#ffIn').disabled = !n;
      $('#ffXem').style.gridTemplate = `repeat(${h},${100 * CO[o.co][4] / 297}%)/repeat(${c},1fr)`; $('#ffXem').innerHTML = t.slice(0, c * h).map(x => `<div>${x}</div>`).join('');
    };
    const veDs = () => $('#ffDs').innerHTML = o.ds.map((x, i) => `<div class="ff" data-i="${i}">${[['ngay', 'Ngày nhập', 'Ví dụ 28/12'], ['mau', 'Màu', 'Đen'], ['ghi', 'Ghi chú', 'Không bắt buộc'], ['n', 'Số tem', '']].map(([k, t, g]) => `<label class="o"><span>${t}</span><input data-k="${k}" value="${esc(x[k])}" placeholder="${g}" maxlength="40" ${k === 'n' ? 'inputmode="numeric"' : ''}></label>`).join('')}<button data-xoa ${o.ds.length > 1 ? '' : 'disabled'} aria-label="Xóa dòng ${i + 1}">Xóa</button></div>`).join('');
    $('#ffDs').oninput = e => { const x = o.ds[e.target.closest('[data-i]').dataset.i], k = e.target.dataset.k; x[k] = k === 'n' ? Math.min(500, Math.max(0, parseInt(e.target.value) || 0)) : e.target.value; ve() };
    $('#ffDs').onclick = e => { if (e.target.dataset.xoa !== undefined) { o.ds.splice(e.target.closest('[data-i]').dataset.i, 1); veDs(); ve() } };
    $('#ffThem').onclick = () => { o.ds.push({ ...moi(), ngay: o.ds.at(-1)?.ngay || hn }); veDs(); ve(); $$('#ffDs [data-k=mau]').at(-1).focus() };
    $('#co').onchange = () => { o.co = $('#co').value; ve() }; $('#mau').onchange = () => { o.mau = $('#mau').checked; ve() }; $('#tu').oninput = ve;
    $('#ffIn').onclick = () => { const [, c, h, W, H] = CO[o.co]; chiaTrang(dsTem(), c, h, W, H, 0, 0) };
    veDs(); ve(); document.fonts?.ready.then(() => $('#ffXem') && ve());
  };
}
