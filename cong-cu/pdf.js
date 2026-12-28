/* Ghép và tách PDF: ghép tệp, đổi thứ tự, xoay, xóa, tách trang, đổi ảnh sang PDF */
{
  const { $, $$, esc, bao, nap, taiVe, homNay, oTha, TRANG } = CC;
  let trang = [], stt = 0;
  TRANG.pdf = m => {
    m.innerHTML = `<div class="dau-trang"><h1>Ghép và tách PDF</h1><p>Mở một hay nhiều tệp PDF, ảnh. Kéo trang để đổi thứ tự. Tệp chỉ xử lý trên máy này.</p></div><div id="pTha"></div><div id="pNut" class="hang" style="margin-top:18px"></div><div id="trangPdf"></div>`;
    oTha($('#pTha'), { chu: 'Chọn hoặc kéo PDF, ảnh vào đây', mo: 'Thêm được nhiều lần, trang mới nối vào cuối', nhan: '.pdf,image/jpeg,image/png', nhieu: true, khi: them }); ve();
  };
  const them = async fs => {
    bao('Đang mở tệp…');
    try { await Promise.all([nap('pdflib'), nap('pdfjs')]) } catch (e) { return bao(e.message) }
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'; let hong = [];
    for (const f of fs) try {
      const b = await f.arrayBuffer();
      if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') {
        const goc = await PDFLib.PDFDocument.load(b), xem = await pdfjsLib.getDocument({ data: b.slice(0) }).promise;
        for (let i = 0; i < goc.getPageCount(); i++) {
          const p = await xem.getPage(i + 1), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: 380 / Math.max(v0.width, v0.height) }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
          await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; trang.push({ id: ++stt, goc, i, xoay: 0, hinh: c.toDataURL('image/jpeg', .8), ten: `${f.name} · ${i + 1}` });
        }
        xem.destroy();
      } else if (/^image\/(jpeg|png)$/.test(f.type)) { // vẽ lại để ảnh điện thoại không bị nằm ngang
        const a = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 2400 / Math.max(a.width, a.height)), c = document.createElement('canvas'); c.width = a.width * k; c.height = a.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(a, 0, 0, c.width, c.height);
        const h = c.toDataURL('image/jpeg', .9); trang.push({ id: ++stt, anh: h, r: c.width, c: c.height, xoay: 0, hinh: h, ten: f.name });
      } else hong.push(f.name + ' (không phải PDF, JPG, PNG)');
    } catch (e) { hong.push(f.name + (/encrypt/i.test(e.message) ? ' (có mật khẩu)' : ' (tệp hỏng)')) }
    bao(hong.length ? 'Không mở được: ' + hong.join(', ') : 'Đã mở xong'); if ($('#trangPdf')) ve();
  };
  const xuat = async (ds, ten) => {
    const { PDFDocument, degrees } = PDFLib, ra = await PDFDocument.create();
    for (const t of ds) {
      if (t.goc) { const [p] = await ra.copyPages(t.goc, [t.i]); p.setRotation(degrees((p.getRotation().angle + t.xoay) % 360)); ra.addPage(p) }
      else { const a = await ra.embedJpg(t.anh), ngang = t.r > t.c, W = ngang ? 841.89 : 595.28, H = ngang ? 595.28 : 841.89, k = Math.min((W - 40) / t.r, (H - 40) / t.c), p = ra.addPage([W, H]); p.drawImage(a, { x: (W - t.r * k) / 2, y: (H - t.c * k) / 2, width: t.r * k, height: t.c * k }); p.setRotation(degrees(t.xoay)) }
    }
    taiVe(new Blob([await ra.save()], { type: 'application/pdf' }), ten);
  };
  const ve = () => {
    const n = trang.length, c = trang.filter(t => t.chon).length;
    $('#pNut').innerHTML = n ? `<b>${n} trang${c ? `, đang chọn ${c}` : ''}</b><span class="hang day"><button id="pHet">${c === n ? 'Bỏ chọn' : 'Chọn hết'}</button><button id="pXoa" ${c ? '' : 'disabled'}>Xóa trang chọn</button><button id="pTach" ${c ? '' : 'disabled'}>Tách trang chọn</button><button id="pTai" class="chinh">Tải PDF ghép</button></span>` : '';
    $('#trangPdf').innerHTML = trang.map((t, i) => `<div class="tr ${t.chon ? 'chon' : ''}" draggable="true" data-i="${i}"><div class="hinh"><img alt="Trang ${i + 1}" draggable="false" src="${t.hinh}" style="rotate:${t.xoay}deg"></div><label><input type="checkbox" ${t.chon ? 'checked' : ''}>${i + 1}. ${esc(t.ten)}</label><div class="hang"><button data-v="len" aria-label="Đưa lên trước" ${i ? '' : 'disabled'}>←</button><button data-v="xoay" aria-label="Xoay phải">↻</button><button data-v="xoa" aria-label="Xóa trang">✕</button><button data-v="xuong" aria-label="Đưa ra sau" ${i < n - 1 ? '' : 'disabled'}>→</button></div></div>`).join('');
    if (!n) return; const chay = f => async e => { const b = e.target; b.disabled = true; try { await f() } catch (x) { bao('Không tạo được PDF: ' + x.message) } b.disabled = false };
    $('#pHet').onclick = () => { trang.forEach(t => t.chon = c !== n); ve() };
    $('#pXoa').onclick = () => { const cu = trang; trang = trang.filter(t => !t.chon); ve(); hoan(cu) };
    $('#pTach').onclick = chay(() => xuat(trang.filter(t => t.chon), `TachTrang_${homNay()}.pdf`)); $('#pTai').onclick = chay(() => xuat(trang, `GhepPDF_${homNay()}.pdf`));
    const g = $('#trangPdf'); let tu = null;
    g.onclick = e => { const v = e.target.dataset.v; if (!v) return; const i = +e.target.closest('.tr').dataset.i, doi = b => [trang[i], trang[i + b]] = [trang[i + b], trang[i]]; if (v === 'len') doi(-1); if (v === 'xuong') doi(1); if (v === 'xoay') trang[i].xoay = (trang[i].xoay + 90) % 360; if (v === 'xoa') { const cu = trang; trang = trang.filter((_, k) => k !== i); ve(); return hoan(cu) } ve() };
    g.onchange = e => { trang[e.target.closest('.tr').dataset.i].chon = e.target.checked; ve() };
    g.ondragstart = e => { const t = e.target.closest('.tr'); tu = +t.dataset.i; t.classList.add('keo'); e.dataTransfer.effectAllowed = 'move' }; g.ondragend = () => ve();
    g.ondragover = e => tu !== null && e.preventDefault(); g.ondrop = e => { e.preventDefault(); const t = e.target.closest('.tr'); if (t && tu !== null) { const [x] = trang.splice(tu, 1); trang.splice(+t.dataset.i, 0, x); ve() } };
  };
  const hoan = cu => { const b = document.createElement('button'); b.textContent = 'Hoàn tác xóa'; b.onclick = () => { trang = cu; ve() }; $('#pNut').prepend(b) };
}
