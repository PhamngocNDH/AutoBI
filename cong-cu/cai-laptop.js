/* Cài laptop: một tệp chạy, mã nguồn E:\\CaiDatLaptop_1File (dong_goi.ps1). Đổi tệp thì chép đè tai/CaiLaptop.exe và tăng ?v= ở link tải. */
CC.TRANG['cai-laptop'] = m => {
  const may = /Windows/.test(navigator.userAgent);
  m.innerHTML = `<div class="dau-trang"><h1>Cài laptop cho khách</h1><p>Một tệp duy nhất, bấm một lần là cài đủ phần mềm. Laptop cần có mạng.</p></div>
    <div class="hang" style="margin-bottom:10px"><a class="nut chinh" href="tai/CaiLaptop.exe?v=1" download="CaiLaptop.exe">Tải CaiLaptop.exe</a>${may ? '' : '<button id="chepLap">Chép link trang này</button>'}</div>
    <p class="mo" style="margin-bottom:24px">${may ? 'Dùng cho Windows 10 và 11. Tệp rất nhẹ, phần mềm được tải bản mới nhất từ hãng lúc cài.' : 'Tệp này chạy trên laptop Windows. Mở <b>congcu.baocaoso.com</b> bằng trình duyệt của laptop khách rồi vào mục này để tải.'}</p>
    <section class="nhom-cc"><h2>Cách làm</h2><ol class="buoc-lap">
      <li><b>Nối Wi-Fi, cắm sạc</b> rồi tải tệp và bấm đúp để mở.</li>
      <li><b>Nếu hiện bảng xanh "Windows đã bảo vệ PC của bạn"</b>, bấm <b>Thông tin thêm</b> rồi <b>Vẫn chạy</b>. Bảng này hiện vì tệp do siêu thị tự làm, không có chữ ký trả phí. Chỉ bấm khi tệp tải từ đúng trang này.</li>
      <li><b>Bấm Có</b> khi máy hỏi quyền cài đặt.</li>
      <li><b>Bỏ tích phần khách không dùng</b>, bấm <b>Bắt đầu cài</b>, đợi tới khi hiện chữ Xong.</li></ol></section>
    <section class="nhom-cc"><h2>Trong tệp có gì</h2>
      <p><b>Tích sẵn:</b> Google Chrome, Zalo, UniKey, ONLYOFFICE, Foxit, WinRAR, VLC, UltraViewer, Cốc Cốc.</p>
      <p><b>Thêm nếu khách cần:</b> Zoom, Microsoft Teams, Telegram, TeamViewer, 7-Zip, WPS Office.</p>
      <p><b>Chuẩn bị máy:</b> hiện This PC, Thùng rác ra màn hình. Chia ổ chỉ tự tích khi Windows mới cài dưới 7 ngày; máy khách đang dùng thì hỏi khách trước khi tích.</p>
      <p class="mo">Máy đã có Office bản quyền kèm theo thì bỏ tích ONLYOFFICE và kích hoạt Office cho khách.</p></section>`;
  const c = CC.$('#chepLap'); if (c) c.onclick = () => navigator.clipboard.writeText('https://congcu.baocaoso.com/#cai-laptop').then(() => CC.bao('Đã chép link'), () => CC.bao('Máy không cho chép, gõ tay: congcu.baocaoso.com'));
};
