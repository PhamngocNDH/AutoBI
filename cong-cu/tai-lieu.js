/* Hướng dẫn trưng bày (PDF nằm trên Google Drive, danh sách ở trung-bay.json) và Video GVGS (phát lặp, toàn màn hình). */
{
  const { $, $$, esc, bao, oTha, TRANG } = CC;
  TRANG['trung-bay'] = async m => {
    m.innerHTML = '<div class="dau-trang"><h1>Hướng dẫn trưng bày</h1><p>Tài liệu trưng bày hình ảnh theo ngành hàng. Công ty có bản mới hơn thì theo bản mới.</p></div><div id="tbDs" class="luoi"></div><div id="tbXem" hidden style="margin-top:22px;scroll-margin-top:76px"><div class="hang" style="margin-bottom:10px"><h2 id="tbTen"></h2><a id="tbMo" class="nut day" target="_blank" rel="noopener">Mở riêng ↗</a></div><iframe id="khung" allow="fullscreen" allowfullscreen></iframe></div>';
    let ds;
    try { const r = await fetch('trung-bay.json?v=1'); if (!r.ok) throw 0; ds = await r.json() }
    catch { if ($('#tbDs')) $('#tbDs').innerHTML = '<div class="trong">Không tải được danh sách. Kiểm tra mạng rồi tải lại trang.</div>'; return }
    if (!$('#tbDs')) return;
    $('#tbDs').innerHTML = ds.map((x, i) => `<button data-i="${i}" aria-pressed="false" style="display:grid;justify-items:start;gap:2px;padding:14px 16px;text-align:left"><b style="font-size:17px">${esc(x.ten)}</b><span class="mo" style="font-weight:400">${x.trang} trang, bản ${x.ban}</span></button>`).join('');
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
