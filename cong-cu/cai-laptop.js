/* Cài laptop: nguồn E:\CaiDatLaptop_1File (dong_goi.ps1), hai tệp nằm ở thư mục CaiLaptop trên Google Drive (chép đè cùng tên thì link giữ nguyên).
   Không đặt tệp .exe trên tên miền này: trình duyệt đánh dấu nhầm thì các trang khác bị cảnh báo theo. */
CC.TRANG['cai-laptop'] = m => {
  const ON = '1N4O3UdfJ2YWSii4h6jsj-iOv3014nTLy', OFF = '1BHkcl2hFJWwih5h4LY586POD2uwm6T9L', may = /Windows/.test(navigator.userAgent);
  const tai = id => `https://drive.google.com/uc?export=download&id=${id}`;
  const ban = (ten, phu, mo, id, chinh) => `<article><h2>${ten}</h2><b>${phu}</b><p>${mo}</p>${id ? `<a class="nut${chinh ? ' chinh' : ''}" href="${tai(id)}" target="_blank" rel="noopener">Tải ${ten.toLowerCase()}</a>` : '<p class="mo">Đang đưa lên, chờ một chút.</p>'}</article>`;
  m.innerHTML = `<div class="dau-trang"><h1>Cài laptop cho khách</h1><p>Mỗi bản là một tệp duy nhất, bấm đúp là chạy, không phải giải nén.</p></div>
    <div class="hai-ban">${ban('Bản offline', 'Cài nhanh, không cần mạng', 'Nặng 1,3 GB. Tải một lần, chép vào USB rồi dùng cho mọi máy. Nên dùng bản này ở siêu thị.', OFF, 1)}${ban('Bản online', 'Tệp rất nhẹ, laptop phải có mạng', 'Tải phần mềm mới nhất từ hãng lúc cài, nhanh chậm tùy mạng. Dùng khi không có USB.', ON, !OFF)}</div>
    ${may ? '' : '<p class="mo" style="margin-bottom:24px">Tệp chạy trên laptop Windows 10 và 11. Hãy mở <b>congcu.baocaoso.com</b> bằng máy tính để tải.</p>'}
    <section class="nhom-cc"><h2>Cách làm</h2><ol class="buoc-lap">
      <li><b>Cắm sạc laptop.</b> Bản offline: cắm USB, chép tệp ra màn hình cho nhanh. Bản online: nối Wi-Fi rồi tải tệp về.</li>
      <li><b>Bấm đúp vào tệp</b>, máy hỏi quyền thì bấm <b>Có</b>.</li>
      <li><b>Bỏ tích phần khách không dùng</b>, bấm <b>Bắt đầu cài</b>, đợi tới khi hiện chữ Xong.</li></ol></section>
    <section class="nhom-cc"><h2>Khi máy cảnh báo</h2><p>Tệp do siêu thị tự làm, không có chữ ký trả phí nên máy hay hỏi lại. Chỉ bấm tiếp khi tệp tải từ đúng trang này.</p><ul class="buoc-lap">
      <li><b>Google Drive</b> báo không quét được vi-rút: bấm <b>Vẫn tải xuống</b>.</li>
      <li><b>Chrome</b> báo tệp đáng ngờ: mở danh sách tải xuống ở góc phải, bấm vào tên tệp rồi chọn giữ lại.</li>
      <li><b>Windows</b> hiện bảng xanh: bấm <b>Thông tin thêm</b>, rồi <b>Vẫn chạy</b>.</li>
      <li>Nếu máy ghi <b>nguy hiểm</b> hoặc <b>có vi-rút</b> thì dừng lại, báo quản lý.</li></ul></section>
    <section class="nhom-cc"><h2>Trong tệp có gì</h2>
      <p><b>Tích sẵn:</b> Google Chrome, Zalo, UniKey, ONLYOFFICE, Foxit, WinRAR, VLC, UltraViewer, Cốc Cốc.</p>
      <p><b>Thêm nếu khách cần (phải có mạng):</b> Zoom, Microsoft Teams, Telegram, TeamViewer, 7-Zip, WPS Office.</p>
      <p><b>Chuẩn bị máy:</b> hiện This PC, Thùng rác ra màn hình. Chia ổ chỉ tự tích khi Windows mới cài dưới 7 ngày; máy khách đang dùng thì hỏi khách trước khi tích.</p>
      <p class="mo">Máy đã có Office bản quyền kèm theo thì bỏ tích ONLYOFFICE và kích hoạt Office cho khách.</p></section>`;
};
