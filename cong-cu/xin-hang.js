/* Mục Check xin hàng: chỉ là chỗ lấy dấu trang và hướng dẫn. Việc tra tồn chạy trên CRM (crm-xin-hang.js), đăng nhập ngay ở trang của công ty. */
{
  const { $, $$, bao, TRANG } = CC;
  const CRM = 'https://crm.thegioididong.com/trang-chu';
  const DAU = `javascript:void((h=>{if(h=='crm.thegioididong.com'&&!/^\\/login/i.test(location.pathname)){var s=document.createElement('script');s.src='https://congcu.baocaoso.com/crm-xin-hang.js?t='+Date.now();s.onerror=()=>alert('Không tải được. Kiểm tra mạng rồi bấm lại.');document.head.append(s)}else if(h=='authkey.dmx.vn')alert('Đăng nhập CRM xong rồi bấm lại dấu trang này.');else location.href='${CRM}'})(location.hostname))`;
  const chep = '<button data-chep class="chinh">Chép mã dấu trang</button>';
  const MAY = {
    pc: ['Máy tính', () => [`Hiện thanh dấu trang của Chrome: bấm <b>Ctrl + Shift + B</b>.`, `Giữ chuột vào nút này rồi kéo thả lên thanh dấu trang:<br><a id="xhDau" class="nut chinh" style="margin-top:10px;cursor:grab">Check xin hàng</a>`], `Bấm dấu trang <b>Check xin hàng</b> trên thanh dấu trang.`],
    ios: ['iPhone', () => [`Bấm nút này:<br><span style="display:inline-block;margin-top:10px">${chep}</span>`, `Trong Safari, bấm nút Chia sẻ, chọn <b>Thêm dấu trang</b>, đặt tên <b>Check xin hàng</b> rồi Lưu.`, `Mở Dấu trang, bấm <b>Sửa</b>, chọn dấu trang vừa lưu, xóa địa chỉ cũ rồi dán mã vào, bấm Xong.`], `Mở Dấu trang, bấm <b>Check xin hàng</b>.`],
    and: ['Android', () => [`Bấm nút này:<br><span style="display:inline-block;margin-top:10px">${chep}</span>`, `Trong Chrome, bấm dấu ba chấm rồi bấm ngôi sao để lưu trang này.`, `Bấm <b>Chỉnh sửa</b>, đặt tên <b>xin hang</b>, xóa địa chỉ cũ rồi dán mã vào.`], `Bấm vào ô địa chỉ, gõ <b>xin hang</b>, chọn dòng có ngôi sao.`],
  };
  TRANG['xin-hang'] = m => {
    const u = navigator.userAgent, dang = /iPhone|iPad/.test(u) ? 'ios' : /Android/.test(u) ? 'and' : 'pc';
    m.innerHTML = `<div class="dau-trang"><h1>Check xin hàng</h1><p>Tìm siêu thị gần mình còn hàng, số lấy ngay trên CRM. Ai dùng thì đăng nhập CRM bằng tài khoản của người đó.</p></div>
      <div class="tab" role="tablist">${Object.entries(MAY).map(([k, v]) => `<button role="tab" data-may="${k}">${v[0]}</button>`).join('')}</div>
      <section class="nhom-cc" style="margin-top:24px"><h2>Làm một lần đầu</h2><ol id="xhMot" class="buoc"></ol></section>
      <section class="nhom-cc"><h2>Mỗi lần cần xin hàng</h2><ol class="buoc"><li>Mở CRM và đăng nhập như mọi ngày.<br><a class="nut" style="margin-top:10px" href="${CRM}" target="_blank" rel="noopener">Mở CRM</a></li><li id="xhBam"></li><li>Chọn siêu thị của mình, gõ tên hoặc dán mã, bấm <b>Check</b>.</li></ol></section>
      <p class="mo">Mật khẩu chỉ gõ ở trang CRM của công ty. Trang này không nhận mật khẩu và không giữ số tồn.</p>`;
    const mo = k => {
      $$('[data-may]').forEach(b => b.setAttribute('aria-selected', b.dataset.may === k)); $('#xhMot').innerHTML = MAY[k][1]().map(x => `<li>${x}</li>`).join(''); $('#xhBam').innerHTML = MAY[k][2];
      const d = $('#xhDau'); if (d) { d.href = DAU; d.onclick = e => { e.preventDefault(); bao('Giữ chuột rồi kéo nút này lên thanh dấu trang') } }
      const c = $('[data-chep]'); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(DAU); bao('Đã chép, làm tiếp bước 2') } catch { prompt('Chép toàn bộ dòng này:', DAU) } };
    };
    $$('[data-may]').forEach(b => b.onclick = () => mo(b.dataset.may)); mo(dang);
  };
}
