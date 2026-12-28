/* Luồng phụ: đọc Excel/CSV, trả về mảng dòng. Chạy riêng để tệp vài chục nghìn dòng không làm đơ trang. */
importScripts('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
onmessage = e => {
  try {
    const csv = /\.csv$/i.test(e.data.ten);
    const w = csv ? XLSX.read(new TextDecoder().decode(e.data.b).replace(/^\ufeff/, ''), { type: 'string', raw: true }) : XLSX.read(e.data.b, { type: 'array', dense: true });
    postMessage({ tam: w.SheetNames.map(n => XLSX.utils.sheet_to_json(w.Sheets[n], { header: 1, raw: true, defval: '' })) });
  } catch (x) { postMessage({ loi: /password|encrypt/i.test(x.message) ? 'Tệp có mật khẩu, bỏ mật khẩu rồi mở lại.' : 'Không đọc được tệp này. Cần tệp .xlsx, .xls hoặc .csv.' }) }
};
