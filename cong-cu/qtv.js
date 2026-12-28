/* QR Quà Tặng VIP: mã chương trình cho khách quét bằng app Quà Tặng VIP. Thêm chương trình: thêm một dòng vào DS, ảnh để trong qtv/. */
{
  const { $, esc, bao, nap, TRANG, xemQr, inTrang } = CC;
  const DS = [ // tên, ưu đãi, mã trong QR, ảnh (tệp trong qtv/), ngày cuối (bỏ trống nếu ảnh không ghi)
    ['Máy lọc nước', 'Bỏ cũ lấy mới, giảm thêm 1 đến 3 triệu', 'CI_E_MLN122026_0_2_MULTI', ['may-loc-nuoc', 'may-loc-nuoc-gia-1', 'may-loc-nuoc-gia-2'], '2027-01-03'],
    ['Bếp điện âm', 'Giảm thêm 1 triệu cho 8 mẫu bếp điện từ đôi', 'CI_E_BEPGASANGBEPDIEN2026_0_2', ['bep-dien'], '2027-01-03'],
    ['SIM 12 tháng', 'Tặng phiếu mua hàng 400.000đ', 'CI_E_SIM2026_0_1', ['sim'], '2026-12-31'],
    ['Đồng hồ thông minh', 'Phiếu 100K, 200K, 500K, trừ sản phẩm Apple', 'CI_E_SMARTWATCH2026_0_1', ['dong-ho-thong-minh'], ''],
    ['Đồng hồ thời trang', 'Phiếu 100K, 300K, 600K, 1 triệu', 'CI_E_WATCH01062025_0_1', ['dong-ho-thoi-trang'], ''],
  ].map(([ten, uu, qr, anh, han]) => ({ ten, uu, qr, anh, han }));
  const tep = a => `qtv/${a}.webp?v=1`, het = x => x.han && Date.now() > new Date(x.han + 'T23:59:59+07:00'), ngay = h => h.split('-').reverse().join('/');
  TRANG.qtv = m => {
    const ds = [...DS].sort((a, b) => !!het(a) - !!het(b)), con = ds.filter(x => !het(x));
    m.innerHTML = `<div class="dau-trang"><h1>QR Quà Tặng VIP</h1><p>Khách nối wifi siêu thị, mở app Quà Tặng VIP, vào Quét mã QR rồi quét. Phiếu nằm trong mục Quà của tôi.</p></div>
      <div class="o-qtv">${ds.map((x, i) => `<article class="${het(x) ? 'het' : ''}"><a href="${tep(x.anh[0])}" target="_blank" aria-label="Xem ảnh ${esc(x.ten)}"><img src="${tep(x.anh[0])}" alt="Tờ ${esc(x.ten)}" loading="lazy"></a><div><h2>${esc(x.ten)}</h2><p>${esc(x.uu)}</p><p class="mo">${het(x) ? `Hết hạn ${ngay(x.han)}` : x.han ? `Đến hết ${ngay(x.han)}` : 'Ảnh không ghi hạn'}</p>
        <div class="hang">${het(x) ? '' : `<button class="chinh" data-quet="${i}">Cho khách quét</button>`}<button data-in="${i}">In A4${x.anh.length > 1 ? `, ${x.anh.length} tờ` : ''}</button></div>${x.anh.length > 1 ? `<p class="mo">Xem ảnh: ${x.anh.map((a, k) => `<a href="${tep(a)}" target="_blank">tờ ${k + 1}</a>`).join(', ')}</p>` : ''}</div></article>`).join('')}</div>`;
    $('.o-qtv').onclick = async e => {
      const q = e.target.closest('[data-quet]'), t = e.target.closest('[data-in]');
      if (q) try { await nap('qr'); xemQr(con.map(x => ({ qr: x.qr, ten: x.ten, phu: x.uu })), con.indexOf(ds[q.dataset.quet])) } catch (l) { bao(l.message) }
      if (t) { // chờ ảnh tải xong mới in, không thì ra tờ trắng
        t.disabled = true; const anh = ds[t.dataset.in].anh.map(tep);
        try { await Promise.all(anh.map(a => { const i = new Image(); i.src = a; return i.decode() })); inTrang(anh.map(a => `<section><img src="${a}" alt=""></section>`).join(''), '@page{size:A4 portrait;margin:0}#in section{width:210mm;height:296.5mm;display:flex;align-items:center;justify-content:center}#in img{max-width:200mm;max-height:287mm;width:100%;height:100%;object-fit:contain}') } catch { bao('Không tải được ảnh. Kiểm tra mạng rồi thử lại.') }
        t.disabled = false;
      }
    };
  };
}
