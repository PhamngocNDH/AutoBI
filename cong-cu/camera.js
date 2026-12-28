/* Bắn mã bằng camera: mã vạch (Code 128, EAN, Code 39…), QR, Data Matrix. Hình camera chỉ xử lý trên máy, không gửi đi.
   Máy có sẵn bộ đọc (Android) thì dùng luôn; iPhone và máy tính tải bộ đọc ZXing. */
{
  const { $, esc, so, nap } = CC;
  const LOAI = ['qr_code', 'code_128', 'ean_13', 'ean_8', 'upc_a', 'code_39', 'data_matrix'];
  let boDoc = null;
  const layBoDoc = async () => {
    if (boDoc) return boDoc;
    try { const co = await BarcodeDetector.getSupportedFormats(); if (['qr_code', 'code_128', 'ean_13'].every(k => co.includes(k))) return boDoc = new BarcodeDetector({ formats: LOAI.filter(k => co.includes(k)) }) } catch {}
    await nap('may'); const d = new BarcodeDetectionAPI.BarcodeDetector({ formats: LOAI }), c = document.createElement('canvas'); c.width = c.height = 32; c.getContext('2d').fillRect(0, 0, 9, 9);
    await d.detect(c); return boDoc = d; // chạy thử một lần để tải xong bộ đọc rồi mới báo sẵn sàng
  };
  const LOI = { NotAllowedError: 'Chưa được dùng camera. Bấm biểu tượng cài đặt cạnh thanh địa chỉ, cho phép Camera rồi mở lại.', NotFoundError: 'Máy này không có camera.', NotReadableError: 'Camera đang bị ứng dụng khác dùng. Tắt ứng dụng đó rồi thử lại.' };

  /* khi(ma) trả về {moi:true|false, chu:'…'}; xong() gọi khi đóng */
  CC.banMa = ({ khi, xong }) => {
    const d = document.createElement('dialog'); d.id = 'quet'; d.setAttribute('aria-label', 'Bắn mã bằng camera');
    d.innerHTML = `<video playsinline muted autoplay></video><div class="ngam"></div><div class="q-tren"><b id="qDem">0 mã</b><button id="qDen" hidden>Bật đèn</button><button id="qDong" class="chinh">Xong</button></div><p id="qTin" role="status">Đang mở camera…</p>`;
    document.body.append(d); d.showModal();
    const v = $('video', d), tin = (t, l = '') => { const p = $('#qTin', d); p.textContent = t; p.className = l };
    const Am = window.AudioContext || window.webkitAudioContext, am = Am ? new Am : null; am?.resume?.();
    const bip = (f, dai) => { if (!am) return; const o = am.createOscillator(), g = am.createGain(); o.frequency.value = f; g.gain.value = .15; o.connect(g).connect(am.destination); o.start(); o.stop(am.currentTime + dai) };
    let luong = null, dung = false, n = 0, h, truoc = '', luc = 0, nghi = { ma: '', luc: 0 }; const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    const dong = () => { if (dung) return; dung = true; clearTimeout(h); luong?.getTracks().forEach(t => t.stop()); am?.close(); document.removeEventListener('visibilitychange', an); removeEventListener('hashchange', dong); if (d.open) d.close(); d.remove(); xong?.(n) };
    const an = () => document.hidden && dong(); // khóa màn hình hay chuyển ứng dụng thì tắt camera
    document.addEventListener('visibilitychange', an); addEventListener('hashchange', dong); d.addEventListener('close', dong); $('#qDong', d).onclick = dong;

    const nhan = ma => {
      const t = performance.now(); if (ma === nghi.ma && t - nghi.luc < 2500) { nghi.luc = t; return } // vẫn để máy ở mã vừa bắn
      if (ma !== truoc || t - luc > 1200) { truoc = ma; luc = t; return } // đọc giống nhau 2 lần liền mới nhận, tránh đọc sai
      nghi = { ma, luc: t }; truoc = ''; const k = khi(ma); if (k.moi) n++; $('#qDem', d).textContent = so(n) + ' mã';
      tin(k.chu, k.moi ? 'duoc' : 'co'); bip(k.moi ? 1250 : 420, k.moi ? .09 : .2); navigator.vibrate?.(k.moi ? 60 : [40, 60, 40]);
      if (k.dong) setTimeout(dong, 450);
      const g = $('.ngam', d); g.classList.remove('chop'); void g.offsetWidth; g.classList.add('chop');
    };
    const doc = async () => {
      if (dung) return;
      if (v.readyState >= 2 && v.videoWidth) try { // chỉ đọc phần trong khung ngắm: nhanh hơn và không bắt nhầm mã bên cạnh
        const b = v.getBoundingClientRect(), k = $('.ngam', d).getBoundingClientRect(), s = Math.max(b.width / v.videoWidth, b.height / v.videoHeight), W = k.width / s, H = k.height / s, X = (v.videoWidth - W) / 2 + (k.left + k.width / 2 - b.left - b.width / 2) / s, Y = (v.videoHeight - H) / 2 + (k.top + k.height / 2 - b.top - b.height / 2) / s, z = Math.min(1, 1280 / W);
        c.width = W * z; c.height = H * z; x.drawImage(v, X, Y, W, H, 0, 0, c.width, c.height);
        const giua = m => { const q = m.boundingBox; return Math.hypot(q.x + q.width / 2 - c.width / 2, (q.y + q.height / 2 - c.height / 2) * 2) };
        const kq = (await boDoc.detect(c)).filter(m => m.rawValue.trim()).sort((a, e) => giua(a) - giua(e)); if (kq[0] && !dung) nhan(kq[0].rawValue.trim());
      } catch {}
      if (!dung) h = setTimeout(doc, 90);
    };
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw Error('Trình duyệt này không mở được camera. Mở trang bằng Safari hoặc Chrome, đừng mở trong Zalo hay Facebook.');
        const l = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }).catch(e => { throw Error(LOI[e.name] || 'Không mở được camera. Tải lại trang rồi thử lại.') });
        if (dung) return l.getTracks().forEach(t => t.stop()); luong = l; v.srcObject = l; v.play().catch(() => {});
        const r = l.getVideoTracks()[0], kn = r.getCapabilities?.() || {}; if (kn.focusMode?.includes('continuous')) r.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
        if (kn.torch) { let bat = false; const q = $('#qDen', d); q.hidden = false; q.onclick = () => r.applyConstraints({ advanced: [{ torch: !bat }] }).then(() => { bat = !bat; q.textContent = bat ? 'Tắt đèn' : 'Bật đèn' }).catch(() => q.hidden = true) }
        tin('Đang chuẩn bị bộ đọc…'); await layBoDoc(); if (dung) return; tin('Đưa mã vào khung, cách khoảng một gang tay'); doc();
      } catch (e) { tin(e.message, 'co') }
    })();
  };
}
