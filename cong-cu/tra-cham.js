/* Tính trả chậm. Lãi, bảo hiểm khoản vay, phí thu hộ do người dùng nhập theo gói của công ty tài chính, trang không tự đặt số nào. */
{
  const { $, $$, esc, so, nho, bao, TRANG } = CC;
  const KY = [3, 4, 6, 8, 9, 12, 15, 18, 24], tien = n => so(Math.round(n)) + 'đ', nghin = n => tien(Math.round(n / 1000) * 1000);
  const nguyen = v => +String(v).replace(/\D/g, '') || 0, thap = v => Math.max(0, parseFloat(String(v).replace(',', '.')) || 0);
  CC.tinhTraCham = ({ gia, truoc, n, lai = 0, kieu = 'phang', bh = 0, phi = 0 }) => {
    const vay = gia - truoc, tienBh = vay * bh / 100, goc = vay + tienBh, r = lai / 100;
    const gop = kieu === 'giam' && r ? goc * r / (1 - (1 + r) ** -n) : goc / n + goc * r, thang = gop + phi;
    return { vay, tienBh, thang, ngay: thang * 12 / 365, tong: truoc + thang * n, chenh: truoc + thang * n - gia };
  };
  TRANG['tra-cham'] = m => {
    const o = { tcTen: '', gia: '', truoc: '30', dv: '%', n: 12, lai: '0', kieu: 'phang', bh: '0', phi: '0', ...nho.lay('traCham', {}) };
    const nhap = (id, t, duoi = '', kieu = 'numeric') => `<label class="o"><span>${t}</span>${duoi ? `<span class="hang" style="flex-wrap:nowrap;font-weight:400"><input id="${id}" inputmode="${kieu}" autocomplete="off">${duoi}</span>` : `<input id="${id}" inputmode="${kieu}" autocomplete="off">`}</label>`;
    m.innerHTML = `<div class="dau-trang"><h1>Tính trả chậm</h1><p>Nhập lãi và phí đúng theo gói của công ty tài chính rồi đọc số cho khách.</p></div><div class="cot2"><div class="o" style="gap:14px">
      ${nhap('gia', 'Giá máy', 'đ')}<div class="o"><span id="tcT">Trả trước</span><div class="hang" style="flex-wrap:nowrap"><input id="truoc" inputmode="decimal" autocomplete="off" aria-labelledby="tcT"><select id="dv" style="width:84px" aria-label="Đơn vị trả trước"><option>%</option><option>đ</option></select></div><div class="hang" style="gap:6px">${[0, 10, 20, 30, 50].map(p => `<button data-p="${p}" style="min-height:40px;padding:4px 10px">${p}%</button>`).join('')}</div></div>
      <label class="o"><span>Số tháng</span><select id="n">${KY.map(k => `<option value="${k}">${k} tháng</option>`).join('')}</select></label>
      ${nhap('lai', 'Lãi suất mỗi tháng', '%', 'decimal')}<label class="o"><span>Cách tính lãi</span><select id="kieu"><option value="phang">Lãi phẳng, tính trên khoản vay ban đầu</option><option value="giam">Dư nợ giảm dần, góp đều hằng tháng</option></select></label>
      ${nhap('bh', 'Bảo hiểm khoản vay', '%', 'decimal')}${nhap('phi', 'Phí thu hộ mỗi tháng', 'đ')}${nhap('tcTen', 'Tên máy, để gửi khách', '', 'text')}</div><div id="tcKq" aria-live="polite"></div></div><button id="tcNho" class="chinh" hidden></button>`;
    const O = ['tcTen', 'gia', 'truoc', 'dv', 'n', 'lai', 'kieu', 'bh', 'phi'], cham = e => { const v = nguyen(e.value); e.value = v ? so(v) : e.value.trim() ? '0' : '' };
    O.forEach(k => $('#' + k).value = o[k]);
    const doc = () => { O.forEach(k => o[k] = $('#' + k).value); const gia = nguyen(o.gia); return { gia, truoc: o.dv === '%' ? gia * thap(o.truoc) / 100 : nguyen(o.truoc), n: +o.n, lai: thap(o.lai), kieu: o.kieu, bh: thap(o.bh), phi: nguyen(o.phi) } };
    const chua = x => { const c = [x.bh ? '' : 'bảo hiểm khoản vay', x.phi ? '' : 'phí thu hộ'].filter(Boolean); return c.length ? `Chưa gồm ${c.join(' và ')}.` : '' };
    const ve = () => {
      const x = doc(), g = $('#tcKq'); nho.ghi('traCham', o); $('#tcNho').hidden = true;
      if (!x.gia) return g.innerHTML = '<div class="trong">Nhập giá máy, số tiền mỗi tháng hiện ngay tại đây.</div>';
      if (x.truoc >= x.gia) return g.innerHTML = '<div class="trong">Trả trước phải nhỏ hơn giá máy.</div>';
      const k = CC.tinhTraCham(x);
      g.innerHTML = `<p class="mo">Góp mỗi tháng, trong ${x.n} tháng</p><p style="font-size:clamp(38px,7vw,64px);font-weight:800;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums" id="tcThang">${nghin(k.thang)}</p><p style="margin-top:6px">Khoảng <b id="tcNgay">${nghin(k.ngay)}</b> mỗi ngày</p>
        <div class="so" style="grid-template-columns:1fr 1fr">${[['Trả trước', x.truoc], ['Khoản vay', k.vay], ['Tổng phải trả', k.tong], ['Chênh so với giá máy', k.chenh]].map(([t, v]) => `<div style="border-left:0;padding-left:0"><b style="font-size:21px">${tien(v)}</b><span>${t}</span></div>`).join('')}</div>
        <p class="mo">Lãi ${String(x.lai).replace('.', ',')}% mỗi tháng. ${x.bh ? `Bảo hiểm khoản vay ${tien(k.tienBh)}, cộng vào khoản vay. ` : ''}${x.phi ? `Đã gồm phí thu hộ ${tien(x.phi)} mỗi tháng. ` : ''}${chua(x)}</p>
        <div class="hang" style="margin:16px 0 28px"><button id="tcChep" class="chinh">Chép tin gửi khách</button></div>
        <h2>So các kỳ hạn</h2><p class="mo">Cùng mức lãi đang nhập. Bấm một dòng để chọn.</p><div id="tcBang" style="margin-top:10px;border-top:2px solid var(--chu)">${KY.map(n => { const t = CC.tinhTraCham({ ...x, n }); return `<button data-n="${n}" aria-pressed="${n === x.n}" style="display:grid;grid-template-columns:86px 1fr 1fr;width:100%;border:0;border-bottom:1px solid var(--ke);border-radius:0;text-align:right;justify-content:stretch;font-weight:${n === x.n ? 800 : 500};${n === x.n ? 'background:var(--tam)' : ''}"><span style="text-align:left">${n} tháng</span><span>${nghin(t.thang)}<small class="mo" style="display:block;font-weight:400">mỗi tháng</small></span><span>${tien(t.tong)}<small class="mo" style="display:block;font-weight:400">tổng phải trả</small></span></button>` }).join('')}</div>
        <p class="mo" style="margin-top:14px">Số mỗi tháng làm tròn tới nghìn đồng, để tham khảo. Số chính thức theo hợp đồng của công ty tài chính.</p>`;
      const t0 = $('#tcNho'); t0.hidden = false; t0.textContent = `${nghin(k.thang)} mỗi tháng, ${x.n} tháng`; t0.onclick = () => g.scrollIntoView({ block: 'start' }); // điện thoại: tiền góp luôn hiện ở đáy màn hình
      $('#tcChep').onclick = () => {
        const t = [`${o.tcTen.trim() ? o.tcTen.trim() + '\n' : ''}Giá: ${tien(x.gia)}`, `Trả trước: ${tien(x.truoc)}`, `Góp ${x.n} tháng, mỗi tháng khoảng ${nghin(k.thang)} (khoảng ${nghin(k.ngay)} mỗi ngày)`, `Tổng phải trả: ${tien(k.tong)}`, [chua(x), 'Số tham khảo, chính thức theo hợp đồng của công ty tài chính.'].filter(Boolean).join(' ')].join('\n');
        navigator.clipboard.writeText(t).then(() => bao('Đã chép, dán vào Zalo gửi khách'), () => bao('Máy không cho chép'));
      };
      $$('#tcBang button').forEach(b => b.onclick = () => { $('#n').value = b.dataset.n; ve(); $(`#tcBang [data-n="${b.dataset.n}"]`).focus({ preventScroll: true }) });
    };
    const gon = () => { cham($('#gia')); cham($('#phi')); if ($('#dv').value === 'đ') cham($('#truoc')) };
    m.oninput = e => { if (['gia', 'phi', 'truoc'].includes(e.target.id)) gon(); if (e.target.id !== 'dv') ve() };
    $('#dv').onchange = () => { const g = nguyen($('#gia').value), t = $('#truoc'); if ($('#dv').value === 'đ') t.value = so(Math.round(g * thap(t.value) / 100)); else t.value = g ? String(Math.round(nguyen(t.value) / g * 1000) / 10).replace('.', ',') : '0'; ve() };
    $$('[data-p]', m).forEach(b => b.onclick = () => { $('#dv').value = '%'; $('#truoc').value = b.dataset.p; ve() });
    gon(); ve();
  };
}
