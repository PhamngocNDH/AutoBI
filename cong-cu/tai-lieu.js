/* Hướng dẫn trưng bày (PDF nằm trên Google Drive, danh sách ở trung-bay.json) và Video GVGS (phát lặp, toàn màn hình). */
{
  const { $, $$, esc, bao, oTha, TRANG } = CC;
  const HINH = { // hình nét 24×24 theo tên ngành trong trung-bay.json; ngành mới chưa có hình thì dùng quyển sách
    'Điện thoại': 'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM10.5 5h3M11 18.5h2',
    'Phụ kiện': 'M4 15v-3a8 8 0 0 1 16 0v3M4 14h2.5a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2zM20 14h-2.500a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h.5a2 2 0 0 0 2-2z',
    'Laptop': 'M5.500 5h13a1 1 0 0 1 1 1v9.500h-15V6a1 1 0 0 1 1-1zM2 15.500h20v1.500a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM10 15.500v.8h4v-.8',
    'Đồng hồ': 'M12 6.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11zM8.500 7.500L9 2.500h6l.5 5M8.500 16.500l.5 5h6l.5-5M12 9.500V12l1.800 1.200',
    'Tivi': 'M3.500 4.500h17a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM7.500 17.500L6.500 20.500M16.500 17.500l1 3',
    'Tủ lạnh, tủ đông': 'M7 2.500h10a1.500 1.500 0 0 1 1.500 1.500v15.500h-13V4A1.500 1.500 0 0 1 7 2.500zM5.500 9.500h13M8.500 5v2M8.500 12v3.500M7.500 19.500v2M16.500 19.500v2',
    'Máy giặt': 'M5.500 2.500h13a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1zM4.500 6.800h15M7 4.700h3M16.500 4.700h.1M12 9a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM8.500 14.500c1.200-1 2.300-1 3.500 0s2.300 1 3.500 0',
    'Gia dụng': 'M4.500 10h15v7a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3zM5.500 10a6.500 5 0 0 1 13 0M12 5V3M10.500 3h3M4.500 13H2.500M19.500 13h2M10 15.500h4',
    'Xe đạp': 'M5.500 12.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM18.500 12.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5.500 16.500L9 9.500h7L11.500 16.500zM8 7h2.500M9 7v2.500L11.500 16.500M18.500 16.500L15.500 6h2.500',
    'Topzone': 'M4 10v10.500h16V10M3 9.500L5 3.500h14l2 6zM3 9.500a3 2.500 0 0 0 6 0 3 2.500 0 0 0 6 0 3 2.500 0 0 0 6 0M9.500 20.500V15h5v5.500'
  };
  const hinhNganh = t => `<span class="ic-nganh"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HINH[t] || 'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14'}"/></svg></span>`;
  TRANG['trung-bay'] = async m => {
    m.innerHTML = '<div class="dau-trang"><h1>Hướng dẫn trưng bày</h1><p>Tài liệu trưng bày hình ảnh theo ngành hàng. Công ty có bản mới hơn thì theo bản mới.</p></div><div id="tbDs" class="luoi"></div><div id="tbXem" hidden style="margin-top:22px;scroll-margin-top:76px"><div class="hang" style="margin-bottom:10px"><h2 id="tbTen"></h2><a id="tbMo" class="nut day" target="_blank" rel="noopener">Mở riêng ↗</a></div><iframe id="khung" allow="fullscreen" allowfullscreen></iframe></div>';
    let ds;
    try { const r = await fetch('trung-bay.json?v=1'); if (!r.ok) throw 0; ds = await r.json() }
    catch { if ($('#tbDs')) $('#tbDs').innerHTML = '<div class="trong">Không tải được danh sách. Kiểm tra mạng rồi tải lại trang.</div>'; return }
    if (!$('#tbDs')) return;
    $('#tbDs').innerHTML = ds.map((x, i) => `<button data-i="${i}" aria-pressed="false" class="nganh">${hinhNganh(x.ten)}<span><b>${esc(x.ten)}</b><span class="mo">${x.trang} trang, bản ${x.ban}</span></span></button>`).join('');
    $('#tbDs').onclick = e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const x = ds[b.dataset.i], u = `https://drive.google.com/file/d/${x.id}/`;
      $$('#tbDs button').forEach(k => { k.setAttribute('aria-pressed', k === b); k.style.borderColor = k === b ? 'var(--nut)' : ''; k.style.background = k === b ? 'var(--tam)' : '' });
      $('#tbTen').textContent = x.ten; $('#tbMo').href = u + 'view';
      const f = $('#khung').cloneNode(); f.title = x.ten; f.src = u + 'preview'; $('#khung').replaceWith(f); // thay khung mới để nút Lùi không kẹt trong khung
      $('#tbXem').hidden = false; $('#tbXem').scrollIntoView({ block: 'start' });
    };
  };

  const SAN = [{ ten: 'Giờ vàng giá sốc, duy nhất 5 suất', src: 'video/gvgs-5-suat.mp4?v=2' }];
  const cua = []; // video chọn từ máy, chỉ phát trên máy này
  TRANG.video = m => {
    let i = 0, hong = 0, giu = null;
    m.innerHTML = `<div class="dau-trang"><h1>Video GVGS</h1><p>Phát lặp lại trên tivi hoặc máy tính ở siêu thị. Nhiều video thì chạy lần lượt rồi quay lại từ đầu.</p></div><div style="max-width:960px"><video id="vd" playsinline controls preload="metadata" style="width:100%;aspect-ratio:16/9;background:#000;border-radius:10px;display:block"></video><div class="hang" style="margin:14px 0 24px"><button id="vdTo" class="chinh">Phát toàn màn hình</button><label class="hang"><input type="checkbox" id="vdTat">Tắt tiếng</label></div><h2 style="margin-bottom:10px">Danh sách phát</h2><div id="vdDs"></div><div id="vdTha" style="margin-top:20px"></div></div>`;
    const v = $('#vd'), ds = () => [...SAN, ...cua];
    const veDs = () => {
      v.loop = ds().length === 1;
      $('#vdDs').innerHTML = ds().map((x, k) => `<div class="lk"><div><b>${esc(x.ten)}</b>${k === i ? '<span class="mo">Đang chọn</span>' : ''}</div><div class="hang"><button data-k="${k}">Phát</button>${k >= SAN.length ? `<button data-bo="${k - SAN.length}">Bỏ</button>` : ''}</div></div>`).join('');
    };
    const chon = (k, phat) => { i = k; v.src = ds()[k].src; veDs(); if (phat) v.play().catch(() => {}) };
    v.onplaying = () => hong = 0;
    v.onended = () => chon((i + 1) % ds().length, true);
    v.onerror = () => { bao('Không phát được: ' + ds()[i].ten); if (++hong < ds().length) chon((i + 1) % ds().length, true) };
    $('#vdDs').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) return chon(+b.dataset.k, true);
      const k = +b.dataset.bo, vt = k + SAN.length; URL.revokeObjectURL(cua.splice(k, 1)[0].src);
      if (vt === i) chon(0); else { if (vt < i) i--; veDs() }
    };
    $('#vdTat').onchange = () => v.muted = $('#vdTat').checked;
    $('#vdTo').onclick = () => { v.play().catch(() => {}); if (v.requestFullscreen) v.requestFullscreen().catch(() => bao('Máy không cho mở toàn màn hình')); else v.webkitEnterFullscreen?.() };
    oTha($('#vdTha'), { chu: 'Thêm video từ máy', mo: 'Chọn một hoặc nhiều tệp MP4. Video không gửi đi đâu, tải lại trang là phải chọn lại.', nhan: 'video/*', nhieu: true, khi: f => { cua.push(...f.map(x => ({ ten: x.name, src: URL.createObjectURL(x) }))); veDs(); bao(`Đã thêm ${f.length} video`) } });
    // giữ màn hình không tự tắt khi đang phát
    v.onplay = async () => { try { giu ??= await navigator.wakeLock?.request('screen'); giu?.addEventListener('release', () => giu = null) } catch {} };
    v.onpause = () => { if (!v.ended) { giu?.release(); giu = null } };
    chon(0);
  };
}
