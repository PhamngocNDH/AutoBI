// ==UserScript==
// @name         Công cụ siêu thị - Kết nối CRM
// @namespace    https://congcu.baocaoso.com/
// @version      1.0.0
// @description  Cho trang congcu.baocaoso.com xem tồn kho bằng phiên CRM đang đăng nhập trên máy này. Chỉ xem, không đọc mật khẩu.
// @author       AutoBI
// @match        https://congcu.baocaoso.com/*
// @run-at       document-start
// @noframes
// @grant        GM_xmlhttpRequest
// @connect      crm.thegioididong.com
// @connect      authkey.dmx.vn
// @updateURL    https://congcu.baocaoso.com/xin-hang.user.js
// @downloadURL  https://congcu.baocaoso.com/xin-hang.user.js
// ==/UserScript==
(function () {
  'use strict';
  const CRM = 'https://crm.thegioididong.com';
  const CHO = ['/SaleOrder/CheckInventory_View', '/AjaxApi/GetAllERPPMStores_string']; // chỉ hai địa chỉ xem tồn và danh sách siêu thị
  const gui = d => window.postMessage({ xinHang: 'cau', ...d }, location.origin);
  window.addEventListener('message', e => {
    const m = e.data; if (e.origin !== location.origin || !m || m.xinHang !== 'trang') return;
    if (m.viec === 'co') return gui({ viec: 'co', ban: '1.0.0' });
    if (m.viec !== 'hoi' || !CHO.includes(m.duong)) return;
    const xong = d => gui({ viec: 'dap', so: m.so, ...d });
    GM_xmlhttpRequest({
      method: 'POST', url: CRM + m.duong, data: String(m.than || ''), timeout: 30000,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' },
      onload: r => {
        const u = String(r.finalUrl || ''), dangNhap = r.status === 401 || (u && !u.startsWith(CRM + m.duong));
        xong(dangNhap ? { het: true } : { ma: r.status, chu: String(r.responseText || '') });
      },
      onerror: () => xong({ loi: true }), ontimeout: () => xong({ loi: true }),
    });
  });
  gui({ viec: 'co', ban: '1.0.0' });
})();
