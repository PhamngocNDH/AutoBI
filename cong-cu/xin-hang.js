/* Mục Check xin hàng. Có phần kết nối (xin-hang.user.js) thì đăng nhập CRM xong quay lại đây là bảng tự hiện; chưa có thì mời cài, hoặc dùng dấu trang.
   Bảng và phép tính nằm ở crm-xin-hang.js. Đăng nhập luôn ở trang của công ty, trang này không nhận mật khẩu. */
{
  const { $, $$, bao, TRANG } = CC;
  const CRM = 'https://crm.thegioididong.com/trang-chu';
  const DAU = `javascript:void((h=>{if(h=='crm.thegioididong.com'&&!/^\\/login/i.test(location.pathname)){var s=document.createElement('script');s.src='https://congcu.baocaoso.com/crm-xin-hang.js?t='+Date.now();s.onerror=()=>alert('Không tải được. Kiểm tra mạng rồi bấm lại.');document.head.append(s)}else if(h=='authkey.dmx.vn')alert('Đăng nhập CRM xong rồi bấm lại dấu trang này.');else location.href='${CRM}'})(location.hostname))`;
  const chep = '<button data-chep class="chinh">Chép mã dấu trang</button>';
  const MAY = {
    pc: ['Máy tính', () => [`Bấm <b>Ctrl + Shift + B</b> để hiện thanh dấu trang, là hàng nằm ngay dưới ô địa chỉ.`, `Giữ chuột vào nút xanh này, kéo lên hàng đó rồi thả:<br><a id="xhDau" class="nut chinh" style="margin-top:10px;cursor:grab">Check xin hàng</a><p id="xhNhac" class="xh-nhac" role="status" hidden>Bấm ở đây thì bảng chưa hiện. Kéo nút này lên thanh dấu trang, rồi bấm nó khi đang ở trang CRM.</p>`], `Bấm <b>Check xin hàng</b> trên thanh dấu trang, bảng hiện ra ngay.<div class="xh-hinh" role="img" aria-label="Nút Check xin hàng nằm trên thanh dấu trang, dưới ô địa chỉ của CRM"><div><i>crm.thegioididong.com</i></div><div><b>Check xin hàng</b><span>bấm vào đây</span></div><p>Trang CRM đã đăng nhập</p></div>`],
    ios: ['iPhone', () => [`Bấm nút này:<br><span style="display:inline-block;margin-top:10px">${chep}</span>`, `Trong Safari, bấm nút Chia sẻ, chọn <b>Thêm dấu trang</b>, đặt tên <b>Check xin hàng</b> rồi Lưu.`, `Mở Dấu trang, bấm <b>Sửa</b>, chọn dấu trang vừa lưu, xóa địa chỉ cũ rồi dán mã vào, bấm Xong.`], `Mở Dấu trang, bấm <b>Check xin hàng</b>.`],
    and: ['Android', () => [`Bấm nút này:<br><span style="display:inline-block;margin-top:10px">${chep}</span>`, `Trong Chrome, bấm dấu ba chấm rồi bấm ngôi sao để lưu trang này.`, `Bấm <b>Chỉnh sửa</b>, đặt tên <b>xin hang</b>, xóa địa chỉ cũ rồi dán mã vào.`], `Bấm vào ô địa chỉ, gõ <b>xin hang</b>, chọn dòng có ngôi sao.`],
  };
  /* ---- nói chuyện với phần kết nối ---- */
  let co = false, dem = 0, khiCo = () => { }, donTruoc = () => { }; const cho = {};
  const gui = d => postMessage({ xinHang: 'trang', ...d }, location.origin);
  addEventListener('message', e => { const d = e.data; if (e.origin !== location.origin || d?.xinHang !== 'cau') return; if (d.viec === 'co') { if (!co) { co = true; khiCo() } } else if (d.viec === 'dap' && cho[d.so]) { cho[d.so](d); delete cho[d.so] } });
  const hoi = (duong, d) => new Promise(ok => { const so = ++dem; cho[so] = ok; gui({ viec: 'hoi', so, duong, than: new URLSearchParams(d).toString() }); setTimeout(() => { if (cho[so]) { delete cho[so]; ok({ loi: true }) } }, 35000) });
  TRANG['xin-hang'] = m => {
    donTruoc(); const dung = new AbortController(); donTruoc = () => dung.abort();
    m.innerHTML = '<div class="dau-trang"><h1>Check xin hàng</h1><p id="xhMo"></p></div><div id="xhO"></div>';
    const o = $('#xhO'), con = () => o.isConnected && !dung.signal.aborted; let trong = '', dangHoi = false;
    const bang = () => { trong = 'bang'; $('#xhMo').textContent = 'Số lấy thẳng từ CRM bằng tài khoản đang đăng nhập trên máy này.'; o.innerHTML = ''; window.__xinHang = { hoi, cho: o }; const s = document.createElement('script'); s.src = 'crm-xin-hang.js?v=2'; s.onload = () => s.remove(); s.onerror = () => { trong = ''; o.innerHTML = '<p class="mo">Không tải được bảng. Kiểm tra mạng rồi tải lại trang.</p>' }; document.head.append(s) };
    const moi = loi => { trong = 'moi'; $('#xhMo').textContent = 'Đăng nhập CRM, rồi quay lại trang này là bảng tự hiện.'; o.innerHTML = `<div class="hang"><a class="nut chinh" href="${CRM}" target="_blank" rel="noopener">Đăng nhập CRM</a><button id="xhLai">Tôi đăng nhập rồi</button></div><p id="xhLoi" class="mo" role="status" style="margin-top:14px">${loi || 'Mật khẩu chỉ gõ ở trang CRM của công ty.'}</p>`; $('#xhLai').onclick = () => xem(1) };
    // hỏi thử danh sách siêu thị: được nghĩa là đã đăng nhập
    const xem = async bam => {
      if (dangHoi || trong === 'bang') return; dangHoi = true; if (bam) $('#xhLoi').textContent = 'Đang kiểm tra…'; const r = await hoi('/AjaxApi/GetAllERPPMStores_string', { lstProvince: '1014,', type: 'true' }); dangHoi = false; if (!con()) return;
      let duoc = false; try { duoc = typeof JSON.parse(r.chu).html === 'string' } catch { }
      if (duoc) bang(); else moi(r.loi || r.ma >= 500 ? 'Chưa gọi được CRM. Kiểm tra mạng rồi bấm lại.' : bam ? 'CRM báo chưa đăng nhập. Đăng nhập xong hãy bấm lại.' : '');
    };
    const veLai = () => { if (document.visibilityState !== 'visible') return; if (co) xem(); else if (daCai) location.reload() }; let daCai = false;
    addEventListener('focus', veLai, { signal: dung.signal }); document.addEventListener('visibilitychange', veLai, { signal: dung.signal }); addEventListener('hashchange', () => { if (!o.isConnected || !/^#xin-hang/.test(location.hash)) dung.abort() }, { signal: dung.signal });
    khiCo = () => { if (con()) { o.innerHTML = '<p class="mo">Đang xem CRM đã đăng nhập chưa…</p>'; xem() } };
    if (co) return khiCo(); o.innerHTML = '<p class="mo">Đang mở…</p>'; let lan = 0;
    const thu = () => { if (co || !con()) return; if (lan++ < 5) { gui({ viec: 'co' }); return setTimeout(thu, 150) }
      $('#xhMo').textContent = 'Cài phần kết nối một lần. Từ đó đăng nhập CRM xong, quay lại trang này là bảng tự hiện.';
      o.innerHTML = `<section class="nhom-cc"><h2>Máy đang dùng AutoBI</h2><ol class="buoc"><li>Bấm nút này, Tampermonkey hiện ra thì bấm <b>Cài đặt</b> (Install).<br><a id="xhCai" class="nut chinh" style="margin-top:10px" href="xin-hang.user.js" target="_blank">Cài phần kết nối</a></li><li>Quay lại đây rồi đăng nhập CRM.</li></ol><p class="mo" style="margin-top:14px">Cài rồi mà vẫn thấy trang này: vào chrome://extensions, mở Chi tiết của Tampermonkey, bật Cho phép tập lệnh người dùng (Allow user scripts), rồi tải lại trang.</p></section><details class="nhom-cc"><summary>Máy không có Tampermonkey, hoặc dùng điện thoại</summary><div id="xhKeo"></div></details>`;
      $('#xhCai').onclick = () => { daCai = true }; keo($('#xhKeo')) }; thu();
  };
  /* ---- cách không cần cài: dấu trang chạy ngay trên CRM ---- */
  const keo = m => {
    const u = navigator.userAgent, dang = /iPhone|iPad/.test(u) ? 'ios' : /Android/.test(u) ? 'and' : 'pc';
    m.innerHTML = `
      <div class="tab" role="tablist">${Object.entries(MAY).map(([k, v]) => `<button role="tab" data-may="${k}">${v[0]}</button>`).join('')}</div>
      <section class="nhom-cc" style="margin-top:24px"><h2>Lần đầu: đưa nút lên trình duyệt</h2><ol id="xhMot" class="buoc"></ol></section>
      <section class="nhom-cc"><h2>Từ lần sau</h2><ol class="buoc"><li>Mở CRM, đăng nhập bằng tài khoản của mình.<br><a class="nut" style="margin-top:10px" href="${CRM}" target="_blank" rel="noopener">Mở CRM</a></li><li id="xhBam"></li><li>Chọn siêu thị của mình, gõ tên hoặc dán mã, bấm <b>Check</b>.</li></ol></section>
      <p class="mo">Mật khẩu chỉ gõ ở trang CRM của công ty. Trang này không nhận mật khẩu và không giữ số tồn.</p>`;
    const mo = k => {
      $$('[data-may]').forEach(b => b.setAttribute('aria-selected', b.dataset.may === k)); $('#xhMot').innerHTML = MAY[k][1]().map(x => `<li>${x}</li>`).join(''); $('#xhBam').innerHTML = MAY[k][2];
      const d = $('#xhDau'); if (d) { d.href = DAU; d.onclick = e => { e.preventDefault(); $('#xhNhac').hidden = false } }
      const c = $('[data-chep]'); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(DAU); bao('Đã chép, làm tiếp bước 2') } catch { prompt('Chép toàn bộ dòng này:', DAU) } };
    };
    $$('[data-may]').forEach(b => b.onclick = () => mo(b.dataset.may)); mo(dang);
  };
}
