/* Tra mã sản phẩm: danh mục có sẵn (ma-sp.json, chỉ mã và tên) cộng tệp người dùng mở thêm, tệp thêm chỉ nằm trên máy đang dùng. */
{
  const { $, esc, so, boDau, nho, bao, nap, xemQr, oTha, TRANG, docTep, timBang } = CC;
  const COT = { ma: ['ma san pham', 'ma sp', 'ma hang', 'ma erp', 'Mã sản phẩm'], ten: ['ten san pham', 'ten sp', 'ten hang', 'san pham', 'Tên sản phẩm'] };
  let goc = null;
  TRANG['tra-ma'] = m => {
    let ds = [], hien = [], them = nho.lay('maThem', []);
    m.innerHTML = `<div class="dau-trang"><h1>Tra mã sản phẩm</h1><p>Gõ tên, model hoặc vài số của mã. Không cần dấu, không cần đúng thứ tự.</p></div>
      <div class="hang" style="flex-wrap:nowrap"><label style="flex:1"><span class="an-chu">Tên hoặc mã sản phẩm</span><input id="tmTim" placeholder="Ví dụ: tu lanh aqua 189" autocomplete="off" style="font-size:18px;min-height:52px"></label><button id="tmBan" class="chinh" style="min-height:52px">Bắn mã</button></div>
      <p id="tmDem" class="mo" role="status" style="margin:12px 0"></p><div id="tmDs"></div>
      <details style="margin-top:32px"><summary style="cursor:pointer;font-weight:600;padding:10px 0">Thiếu sản phẩm? Thêm từ tệp Excel</summary><div id="tmTha" style="margin-top:8px"></div><div class="hang" style="margin-top:12px"><span id="tmThem" class="mo"></span><button id="tmXoa">Bỏ phần đã thêm</button></div></details>`;
    const gop = () => { const k = new Map(goc || []); them.forEach(([a, b]) => k.set(a, b)); ds = [...k].map(([ma, ten]) => ({ ma, ten, tim: boDau(ten + ' ' + ma), gon: boDau(ten).replace(/[^a-z0-9]/g, '') })); $('#tmThem').textContent = them.length ? `Máy này đã thêm ${so(them.length)} mã` : 'Tệp tồn kho hoặc bảng giá có cột mã và tên là được. Tệp không gửi đi đâu.'; $('#tmXoa').hidden = !them.length };
    const ve = () => {
      const q = boDau($('#tmTim').value), t = q.split(' ').filter(Boolean), g = q.replace(/[^a-z0-9]/g, '');
      const kq = t.length ? ds.filter(x => t.every(k => x.tim.includes(k)) || (g.length > 3 && x.gon.includes(g))) : [], dau = x => { const i = x.tim.indexOf(t[0]); return (i < 0 ? 99 : i) + (/^(op |mieng dan|bao da|cap |adapter|day |tui |but )/.test(x.tim) && !/^(op|mieng|bao|cap|adapter|day|tui|but)$/.test(t[0]) ? 200 : 0) }; kq.sort((a, b) => dau(a) - dau(b)); hien = kq.slice(0, 60);
      $('#tmDem').textContent = !t.length ? `Có ${so(ds.length)} sản phẩm` : kq.length ? `Tìm thấy ${so(kq.length)} sản phẩm${kq.length > 60 ? ', đang hiện 60, gõ thêm chữ để lọc bớt' : ''}` : '';
      $('#tmDs').innerHTML = hien.map((x, i) => `<div class="lk"><div><b>${esc(x.ten)}</b><span class="mo" style="font-variant-numeric:tabular-nums;font-size:18px">${x.ma}</span></div><div class="hang"><button data-c="${i}">Chép mã</button><button data-q="${i}">Mã QR</button></div></div>`).join('') || (t.length ? '<div class="trong">Không có sản phẩm này trong danh mục. Thử gõ ít chữ hơn, hoặc thêm tệp tồn kho ở cuối trang.</div>' : '');
    };
    $('#tmTim').oninput = ve;
    $('#tmDs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) nap('qr').then(() => { const x = hien[b.dataset.q]; xemQr([{ qr: x.ma, ten: x.ten }], 0) }, l => bao(l.message)); else { const x = hien[b.dataset.c]; navigator.clipboard.writeText(x.ma).then(() => bao('Đã chép ' + x.ma), () => bao('Máy không cho chép, anh chị bấm giữ vào mã để chép')) } };
    $('#tmBan').onclick = () => CC.banMa({ khi: ma => { const x = ds.find(d => d.ma === ma); $('#tmTim').value = ma; ve(); return { moi: !!x, chu: x ? x.ten : 'Chưa có trong danh mục: ' + ma, dong: !!x } } });
    oTha($('#tmTha'), { chu: 'Chọn tệp Excel', mo: 'Hoặc kéo tệp thả vào đây', nhan: '.xlsx,.xls,.csv', khi: async ([f]) => {
      try {
        const moi = new Map(them), n0 = moi.size; timBang(await docTep(f), COT, ['ma', 'ten']).forEach(r => { const a = String(r.ma ?? '').trim(), b = String(r.ten ?? '').normalize('NFC').replace(/\s+/g, ' ').trim(); if (/^\d{8,14}$/.test(a) && b) moi.set(a, b) });
        if (!moi.size) throw Error('Tệp này không có mã sản phẩm nào đọc được.');
        them = [...moi]; nho.ghi('maThem', them); gop(); ve(); bao(nho.lay('maThem', []).length === them.length ? `Đã thêm ${so(moi.size - n0)} mã` : 'Đã thêm, nhưng máy hết chỗ nhớ nên lần sau phải mở lại tệp');
      } catch (e) { bao(e.message) }
    } });
    $('#tmXoa').onclick = () => { them = []; nho.ghi('maThem', them); gop(); ve(); bao('Đã bỏ phần thêm từ tệp') };
    gop(); if (goc) ve(); else { $('#tmDem').textContent = 'Đang tải danh mục…'; fetch('ma-sp.json?v=1').then(r => { if (!r.ok) throw 0; return r.json() }).then(d => { goc = d; if ($('#tmDs')) { gop(); ve() } }, () => $('#tmDem') && ($('#tmDem').textContent = 'Không tải được danh mục. Kiểm tra mạng rồi tải lại trang.')) }
    if (matchMedia('(pointer:fine)').matches) $('#tmTim').focus();
  };
}
