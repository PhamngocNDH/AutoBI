/* Công cụ siêu thị — khung trang, mã QR. Tệp người dùng chỉ xử lý trong trình duyệt, không gửi đi đâu. */
const CC = (() => {
  const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const so = n => (Math.round(n * 1000) / 1000).toLocaleString('vi-VN');
  const boDau = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
  const nho = { lay(k, m) { try { return JSON.parse(localStorage.getItem('cc_' + k)) ?? m } catch { return m } }, ghi(k, v) { try { localStorage.setItem('cc_' + k, JSON.stringify(v)) } catch {} } };
  let hBao; const bao = t => { const b = $('#bao'); b.textContent = t; b.classList.add('hien'); clearTimeout(hBao); hBao = setTimeout(() => b.classList.remove('hien'), 3500) };
  const JSD = 'https://cdn.jsdelivr.net/npm/', LIB = { may: 'barcode-detector@3.2.6/dist/iife/ponyfill.js', qr: 'qrcode-generator@1.4.4/qrcode.js', xlsx: 'xlsx@0.18.5/dist/xlsx.full.min.js', anh: 'html2canvas@1.4.1/dist/html2canvas.min.js', pdflib: 'pdf-lib@1.17.1/dist/pdf-lib.min.js', pdfjs: 'pdfjs-dist@3.11.174/build/pdf.min.js' }, da = {};
  const nap = t => da[t] ??= new Promise((ok, loi) => { const s = document.createElement('script'); s.src = JSD + LIB[t]; s.onload = ok; s.onerror = () => { delete da[t]; s.remove(); loi(Error('Không tải được thư viện. Kiểm tra mạng rồi thử lại.')) }; document.head.append(s) });
  const taiVe = (b, ten) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ten; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000) };
  const homNay = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + p(d.getMonth() + 1) + d.getFullYear() };

  const H = { // hình nét đơn giản
    lap: 'M5 5h14v10H5zM2 19h20M12 7.500v5M9.800 10.500l2.200 2.200 2.200-2.200',
    xin: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9M8 6l8 4', hoa: 'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M12 9.500C8 7 9 2.500 12 2.500S16 7 12 9.500M14.400 11.200C15.500 6.700 20.200 7 21 9.900S18 15 14.400 11.200M13.500 14C18 14.700 18.600 19 16 20.500S11 18.500 13.500 14M10.500 14C13 18.500 10.500 22 8 20.500S6 14.700 10.500 14M9.600 11.200C6 15 3.800 12.700 3 9.900S8.500 6.700 9.600 11.200', tai: 'M7 2h10v20H7zM12 6v8M9 11l3 3 3-3M11 19h2', tinh: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', tim: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13M15.5 15.5 21 21', lich: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', nha: 'M4 11 12 4l8 7v9H4zM10 20v-6h4v6', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2', kiem: 'M6 4h12v17H6zM9 3h6v3H9zM9 13l2 2 4-5', kho: 'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9',
    pdf: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', tem: 'M3 12 10 4h11v16H10zM10 12h.01', the: 'M3 5h18v14H3zM7 10h10M7 14h6', dan: 'M12 3a9 9 0 1 0 9 9c-5 0-9-4-9-9zM12 3l9 9', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', phieu: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5', xe: 'M2 6h12v10H2zM14 10h4l3 3v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4', bieu: 'M4 20V10M10 20V4M16 20v-7M21 20H3', nguoi: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-5 4-7 8-7s8 2 8 7', sach: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', phim: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  };
  const svg = t => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${H[t]}"/></svg>`;
  const MUC = [
    ['Kho hàng', [
      { id: 'xin-hang', ten: 'Check xin hàng', mo: 'Siêu thị nào gần mình còn hàng, số lấy ngay trên CRM', h: 'xin' },
      { id: 'qr', ten: 'Tạo QR hàng loạt', mo: 'Bắn mã bằng camera hoặc dán danh sách, xem từng mã, in ra A4', h: 'qr' },
      { id: 'tra-ma', ten: 'Tra mã sản phẩm', mo: 'Gõ tên ra mã, hoặc bắn mã ra tên', h: 'tim' }]],
    ['Tư vấn khách', [
      { id: 'qtv', ten: 'QR Quà Tặng VIP', mo: 'Mã cho khách quét lấy phiếu giảm giá', h: 'qr' },
      { id: 'tra-cham', ten: 'Tính trả chậm', mo: 'Tiền góp mỗi tháng, mỗi ngày, so các kỳ hạn', h: 'tinh' }]],
    ['Cài máy', [
      { id: 'cai-app', ten: 'Cài ứng dụng', mo: 'App công ty, app chuyển dữ liệu, app cho khách', h: 'tai' },
      { id: 'cai-laptop', ten: 'Cài laptop 1 click', mo: 'Một tệp cài đủ Chrome, Zalo, UniKey, Word Excel…', h: 'lap' }]],
    ['Trưng bày và truyền thông', [
      { id: 'trung-bay', ten: 'Hướng dẫn trưng bày', mo: '10 ngành hàng: điện thoại, tivi, tủ lạnh, gia dụng…', h: 'sach' },
      { id: 'video', ten: 'Video GVGS', mo: 'Phát lặp lại toàn màn hình trên tivi siêu thị', h: 'phim' }]],
    ['In ấn', [
      { id: 'bien-ban', ten: 'Biên bản', mo: '22 mẫu: hóa đơn tay, không khui seal, kiểm quỹ, hủy hàng, thu hồi hóa đơn, kỷ luật…', h: 'phieu' },
      { id: 'fifo', ten: 'Tem FIFO', mo: 'Tem ngày nhập hàng, 3 cỡ, có nền màu theo tháng', h: 'lich' },
      { id: 'sticker', ten: 'Sticker', mo: 'Sticker giá, trả chậm 0%, bảo hành, 1 đổi 1', h: 'dan' },
      { id: 'trang-tri', ten: 'Sticker Trang Trí', mo: 'Ong, bướm, hoa, đèn lồng cắt dán và dây chữ treo trần', h: 'hoa' },
      { id: 'in-popup', ten: 'In popup GVGS', mo: 'Popup khuyến mãi theo đợt, in sẵn khổ', h: 'tem', khung: 'in-popup', sau: '?muc=gvgs' },
      { id: 'in-gia-tra-cham', ten: 'Giá trả chậm', mo: 'Tem giá trả mỗi ngày, 12 tem một tờ A4', h: 'tem', khung: 'in-gia-tra-cham' },
      { id: 'phieu-a6', ten: 'Phiếu A6', mo: 'Trả chậm và bảo hiểm, đưa khách cầm về', h: 'phieu', khung: 'phieu-bao-hiem-a6' },
      { id: 'tem-chuyen-kho', ten: 'Tem chuyển kho', mo: 'Tem dán hàng chuyển giữa các siêu thị', h: 'xe', khung: 'tem-chuyen-kho' },
      { id: 'pdf', ten: 'Ghép và tách PDF', mo: 'Ghép tệp, đổi thứ tự, xoay, xóa trang, đổi ảnh sang PDF', h: 'pdf' }]],
    ['Trang khác', [
      { id: 'rut-gon', ten: 'Rút gọn link', mo: 'Link ngắn baocaoso.com/tên, có mã QR và đếm lượt mở', h: 'link' },
      { ten: 'Đổ số Khu vực', mo: 'Số khu vực, cần đăng nhập', h: 'bieu', url: 'https://nb2.baocaoso.com' }]],
  ];
  const TAT = MUC.flatMap(m => m[1]), lk = c => c.url ? `href="${c.url}" target="_blank" rel="noopener"` : `href="#${c.id}"`;

  /* ---- mã QR ---- */
  const khoQr = new Map();
  const veQr = t => { // trả SVG một nét, nhớ lại để cuộn mượt
    t = String(t); if (khoQr.has(t)) return khoQr.get(t);
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M'); q.addData(t); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) { let w = 1; while (x + w < n && q.isDark(y, x + w)) w++; d += `M${x + 2} ${y + 2}h${w}v1h-${w}z`; x += w }
    const s = `<svg viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="Mã QR ${esc(t)}"><path d="${d}"/></svg>`;
    if (khoQr.size > 3000) khoQr.clear(); khoQr.set(t, s); return s;
  };
  /* xem lần lượt: ds = [{qr, ten, phu}], daQuet/khiQuet tùy chọn */
  const xemQr = (ds, i, { daQuet, khiQuet } = {}) => {
    const d = $('#xem');
    const ve = () => {
      const x = ds[i], r = daQuet?.(x);
      d.innerHTML = `<div class="hang"><span class="mo">${i + 1} / ${ds.length}</span><span></span><button id="xDong">Đóng</button></div><div class="qr">${veQr(x.qr)}</div><p class="ma">${esc(x.qr)}</p><p>${esc(x.ten || '')}</p><p class="mo">${esc(x.phu || '')}</p>
      <div class="hang"><button id="xT" ${i ? '' : 'disabled'}>← Trước</button>${khiQuet ? `<button id="xQ" class="${r ? '' : 'chinh'}">${r ? 'Bỏ đánh dấu' : 'Đã quét, tiếp'}</button>` : '<span></span>'}<button id="xS" ${i < ds.length - 1 ? '' : 'disabled'}>Sau →</button></div>`;
      $('#xDong').onclick = () => d.close(); $('#xT').onclick = () => di(-1); $('#xS').onclick = () => di(1);
      if (khiQuet) $('#xQ').onclick = quet;
      if (d.open) d.focus(); // vẽ lại làm mất nút đang chọn → giữ phím tắt trong khung
    };
    const di = b => { if (ds[i + b]) { i += b; ve() } };
    const quet = () => { const r = daQuet(ds[i]); khiQuet(ds[i], !r); if (!r && ds[i + 1]) i++; ve() };
    d.onkeydown = e => { if (e.key === 'ArrowRight') di(1); else if (e.key === 'ArrowLeft') di(-1); else if (e.key === ' ' && khiQuet && e.target === d) { e.preventDefault(); quet() } };
    let x0; d.ontouchstart = e => x0 = e.changedTouches[0].clientX; d.ontouchend = e => { const k = e.changedTouches[0].clientX - x0; if (Math.abs(k) > 60) di(k < 0 ? 1 : -1) };
    d.tabIndex = -1; if (!d.open) d.showModal(); ve();
  };
  // in: css riêng từng loại (khổ giấy, lề) thay vào thẻ style cuối trang
  const inTrang = (html, css, lop = 'trang') => { let s = $('#giay'); if (!s) { s = document.createElement('style'); s.id = 'giay'; document.body.append(s) } s.textContent = `@media print{${css}}`; $('#in').className = lop; $('#in').innerHTML = html; setTimeout(() => print(), 80) };
  const inQr = (ds, cot) => inTrang(ds.map(x => `<div>${veQr(x.qr)}${esc(x.qr)}${x.ten ? `<small>${esc(x.ten)}</small>` : ''}</div>`).join(''), `@page{size:A4;margin:8mm}#in{--cot:${cot}}`, 'tem');

  /* ô thả tệp dùng chung */
  const oTha = (g, { chu, mo, nhan, nhieu, khi }) => {
    g.innerHTML = `<label class="tha"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/></svg><b>${chu}</b><span class="mo">${mo}</span><input class="an-chu" type="file" accept="${nhan}" ${nhieu ? 'multiple' : ''}></label>`;
    const t = $('.tha', g), i = $('input', g), chay = f => f.length && khi([...f]);
    i.onchange = () => { chay(i.files); i.value = '' };
    t.ondragover = e => { e.preventDefault(); t.classList.add('vao') }; t.ondragleave = () => t.classList.remove('vao');
    t.ondrop = e => { e.preventDefault(); t.classList.remove('vao'); chay(e.dataTransfer.files) };
  };

  const TRANG = {
    ''(m) {
      m.innerHTML = `<section id="nhanh"><div><h1>Gõ mã, đưa máy quét là xong</h1><p>Dùng khi tem hỏng, mất tem hoặc máy quét không đọc được.</p><label><span class="an-chu">Mã sản phẩm hoặc IMEI</span><input id="maNhanh" placeholder="Nhập mã sản phẩm hoặc IMEI" autocomplete="off"></label><div class="hang"><a class="nut" href="#qr">Tạo nhiều mã một lúc</a></div></div><div id="temQr"><div class="qr"></div><b></b></div></section>
      ${MUC.map(([t, c]) => `<section class="nhom-cc"><h2>${t}</h2><div class="luoi">${c.map(x => `<a class="the" ${lk(x)}><i>${svg(x.h)}</i><b>${x.ten}${x.url ? ' ↗' : ''}</b><span>${x.mo}</span></a>`).join('')}</div></section>`).join('')}`;
      const ve = () => { const t = $('#maNhanh').value.trim(); try { $('#temQr .qr').innerHTML = veQr(t || 'baocaoso.com'); $('#temQr b').textContent = t || 'Mã sẽ hiện ở đây' } catch { bao('Mã quá dài, không tạo được QR') } };
      $('#maNhanh').oninput = ve; nap('qr').then(ve, e => bao(e.message));
    },
    qr(m) {
      let ds = [];
      m.innerHTML = `<div class="dau-trang"><h1>Tạo QR hàng loạt</h1><p>Mỗi dòng một mã. Muốn có tên dưới mã thì chép 2 cột mã và tên từ Excel dán vào.</p></div><div class="cot2"><div class="o"><button id="banMa" class="chinh" style="margin-bottom:8px"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16"/></svg>Bắn mã bằng camera</button><label class="o"><span>Danh sách mã</span><textarea id="dsMa" spellcheck="false" placeholder="Dán danh sách vào đây"></textarea></label><label class="hang"><input type="checkbox" id="boTrung" checked>Bỏ mã trùng</label><button id="xoaMa">Xóa danh sách</button></div>
      <div><div class="hang" style="margin-bottom:14px"><b id="demMa"></b><span class="hang day"><label class="hang">Số cột khi in<select id="cotIn" style="width:76px">${[2, 3, 4, 5, 6].map(n => `<option>${n}</option>`)}</select></label><button id="xemMa">Xem lần lượt</button><button id="inMa" class="chinh">In A4</button></span></div><div id="oQr"></div></div></div>`;
      $('#dsMa').value = nho.lay('qr', ''); $('#cotIn').value = nho.lay('cotIn', 4);
      const ve = () => {
        nho.ghi('qr', $('#dsMa').value); const co = new Set(); let trung = 0;
        ds = $('#dsMa').value.split(/\r?\n/).map(l => { const [a, ...b] = l.split('\t'); return { qr: a.trim(), ten: b.join(' ').trim() } }).filter(x => x.qr && x.qr.length < 1000 && !(co.has(x.qr) && ++trung && $('#boTrung').checked) && co.add(x.qr));
        $('#demMa').textContent = `${so(ds.length)} mã` + (trung ? ` (${$('#boTrung').checked ? 'đã bỏ' : 'có'} ${trung} mã trùng)` : '');
        $('#xemMa').disabled = $('#inMa').disabled = !ds.length;
        $('#oQr').innerHTML = ds.length ? `<div class="o-qr">${ds.slice(0, 200).map((x, i) => `<button data-i="${i}"><span class="qr">${veQr(x.qr)}</span>${esc(x.qr)}${x.ten ? `<span class="mo">${esc(x.ten)}</span>` : ''}</button>`).join('')}</div>${ds.length > 200 ? `<p class="mo" style="margin-top:14px">Đang hiện 200 mã đầu. In và xem lần lượt vẫn đủ ${so(ds.length)} mã.</p>` : ''}` : '<div class="trong">Dán danh sách mã vào ô Danh sách mã, mã QR hiện ngay tại đây.</div>';
      };
      let h, cu = ''; const nhan = () => $('#xoaMa').textContent = cu ? 'Lấy lại danh sách' : 'Xóa danh sách'; $('#dsMa').oninput = () => { cu = ''; nhan(); clearTimeout(h); h = setTimeout(ve, 250) }; $('#boTrung').onchange = ve;
      $('#xoaMa').onclick = () => { const t = $('#dsMa').value; $('#dsMa').value = cu; cu = t; nhan(); ve() };
      $('#banMa').onclick = () => CC.banMa({
        khi: ma => { // thêm vào cuối danh sách; mã đã có thì chỉ báo, không thêm
          const t = $('#dsMa'), g = ma.replace(/\s+/g, ' '); if (t.value.split(/\r?\n/).some(l => l.split('\t')[0].trim() === g)) return { moi: false, chu: 'Đã có trong danh sách: ' + g };
          t.value = (t.value.trim() ? t.value.replace(/\s+$/, '') + '\n' : '') + g; cu = ''; nhan(); ve(); return { moi: true, chu: 'Đã thêm: ' + g };
        }, xong: n => n && bao(`Đã thêm ${n} mã vào danh sách`),
      });
      $('#cotIn').onchange = () => nho.ghi('cotIn', +$('#cotIn').value); $('#inMa').onclick = () => inQr(ds, $('#cotIn').value); $('#xemMa').onclick = () => xemQr(ds, 0);
      $('#oQr').onclick = e => { const b = e.target.closest('[data-i]'); if (b) xemQr(ds, +b.dataset.i) };
      nap('qr').then(ve, e => bao(e.message));
    },
  };

  const di = () => {
    const id = location.hash.slice(1).split('/')[0], c = TAT.find(x => x.id === id), m = $('#chinh');
    if ($('#xem').open) $('#xem').close();
    $$('#ben a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('#ben').classList.remove('mo-ra'); $('#nutMenu').setAttribute('aria-expanded', false);
    m.classList.toggle('rong', !!c?.khung); document.title = (c ? c.ten + ' · ' : '') + 'Công cụ siêu thị'; scrollTo(0, 0);
    if (c?.khung) m.innerHTML = `<div class="hang" style="margin-bottom:10px"><h2>${c.ten}</h2><a class="nut day" href="../${c.khung}/${c.sau || ''}" target="_blank" rel="noopener">Mở riêng ↗</a></div><iframe id="khung" src="../${c.khung}/${c.sau || ''}" title="${c.ten}"></iframe>`;
    else (c && TRANG[id] || TRANG[''])(m); // mục đã bỏ khỏi danh sách thì về trang chủ
  };
  const chay = () => {
    $('#ben').innerHTML = `<a href="#">${svg('nha')}Trang chủ</a>` + MUC.map(([t, c]) => `<div><h2>${t}</h2>${c.map(x => `<a ${lk(x)} class="${x.url ? 'ngoai-kia' : ''}" data-t="${esc(boDau(x.ten + ' ' + x.mo))}">${svg(x.h)}${x.ten}</a>`).join('')}</div>`).join('');
    const moMenu = b => { $('#ben').classList.toggle('mo-ra', b); $('#nutMenu').setAttribute('aria-expanded', $('#ben').classList.contains('mo-ra')) };
    $('#nutMenu').onclick = () => moMenu();
    const khop = () => { const t = boDau($('#oTim').value).split(' '); $$('#ben [data-t]').forEach(a => a.hidden = !t.every(k => a.dataset.t.includes(k))); $$('#ben>div').forEach(d => d.hidden = !$$('a', d).some(a => !a.hidden)); $$('#ben a[hidden]').forEach(a => a.style.display = 'none'); $$('#ben a:not([hidden])').forEach(a => a.style.display = '') };
    $('#oTim').oninput = () => { khop(); moMenu(!!$('#oTim').value) };
    $('#oTim').onkeydown = e => { if (e.key === 'Enter') $('#ben [data-t]:not([hidden])')?.click(); if (e.key === 'Enter' || e.key === 'Escape') { $('#oTim').value = ''; khop(); moMenu(false); $('#oTim').blur() } };
    addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#oTim').focus() } });
    addEventListener('click', e => $$('.loc details[open]').forEach(d => d.contains(e.target) || (d.open = false)));
    addEventListener('hashchange', di); di();
    /* thẻ mở sẵn lâu ngày: có bản mới thì hiện nút, không tự tải lại vì có thể đang kiểm kê dở */
    const banCua = t => [...t.matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=\d+)"/g)].map(x => x[1]).join(), nay = $$('link[href*="?v="],body>script[src]').map(e => e.getAttribute('href') || e.getAttribute('src')).join();
    let luc = Date.now();
    const xemMoi = async () => {
      if (document.hidden || $('#banMoi') || Date.now() - luc < 30000) return; luc = Date.now();
      try { const r = await fetch('./?kt=' + luc, { cache: 'no-store' }), b = r.ok && banCua(await r.text()); if (!b || b === nay || $('#banMoi')) return } catch { return }
      const n = document.createElement('button'); n.id = 'banMoi'; n.className = 'chinh'; n.textContent = 'Có bản mới, bấm để tải lại'; n.onclick = () => location.reload(); document.body.append(n);
    };
    addEventListener('hashchange', xemMoi); addEventListener('focus', xemMoi); document.addEventListener('visibilitychange', xemMoi); setInterval(xemMoi, 300000);
  };
  return { $, $$, esc, so, boDau, nho, bao, nap, taiVe, homNay, veQr, xemQr, inQr, inTrang, oTha, TRANG, chay };
})();
