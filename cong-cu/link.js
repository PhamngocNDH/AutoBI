/* Rút gọn link: baocaoso.com/<tên>. Lịch sử và khóa xóa chỉ lưu trên máy đã tạo. */
{
  const { $, esc, so, nho, bao, nap, xemQr, TRANG } = CC;
  const goi = async (viec, b) => { let r; try { r = await fetch('/api/link/' + viec, { method: 'POST', body: JSON.stringify(b) }) } catch { throw Error('Không có mạng. Thử lại nhé.') } const k = await r.json().catch(() => ({})); if (!r.ok) throw Error(k.loi || 'Chưa tạo được, thử lại sau ít phút.'); return k };
  TRANG['rut-gon'] = m => {
    let ds = nho.lay('link', []), dem = {};
    m.innerHTML = `<div class="dau-trang"><h1>Rút gọn link</h1><p>Dán link dài, đặt tên dễ nhớ. Ai có link ngắn cũng mở được, nên đừng rút gọn link riêng tư.</p></div>
    <form id="lk" class="o" style="gap:14px;max-width:640px"><label class="o"><span>Link gốc</span><input id="lUrl" type="url" inputmode="url" required maxlength="4000" placeholder="https://" autocomplete="off"></label><label class="o"><span>Tên ngắn (để trống thì tự đặt)</span><span class="ghep"><i>baocaoso.com/</i><input id="lTen" maxlength="40" placeholder="khuyen-mai-tivi" autocapitalize="none" autocomplete="off" spellcheck="false"></span></label><div><button class="chinh">Rút gọn</button></div></form><p id="lLoi" class="lech" role="alert" style="margin-top:10px"></p><div id="lDs" style="margin-top:22px"></div>`;
    $('#lTen').oninput = e => { const i = e.target, v = CC.boDau(i.value.replace(/\s$/, '-')).replace(/[^a-z0-9_-]+/g, '-').replace(/^[-_]+/, ''); if (v !== i.value) i.value = v };
    const ve = () => { $('#lDs').innerHTML = ds.length ? `<h2>Đã tạo trên máy này</h2>` + ds.map((x, i) => `<div class="lk" data-i="${i}"><div><a href="https://baocaoso.com/${esc(x.ten)}" target="_blank" rel="noopener"><b>baocaoso.com/${esc(x.ten)}</b></a><span class="mo">${esc(x.url)}</span>${dem[x.ten] != null ? `<span class="mo">${so(dem[x.ten])} lượt mở</span>` : ''}</div><div class="hang"><button data-v="chep" class="${i ? '' : 'chinh'}">Chép link</button><button data-v="qr">Mã QR</button><button data-v="xoa">Xóa</button></div></div>`).join('') : '<div class="trong">Link đã tạo sẽ hiện ở đây.</div>' };
    const lay = () => ds.length && goi('dem', { ds: ds.slice(0, 100).map(({ ten, khoa }) => ({ ten, khoa })) }).then(k => { ds.slice(0, 100).forEach((x, i) => dem[x.ten] = k.dem[i]); if ($('#lDs')) ve() }).catch(() => {});
    $('#lk').onsubmit = async e => {
      e.preventDefault(); const b = $('#lk button'), url = $('#lUrl').value.trim(); b.disabled = true; $('#lLoi').textContent = '';
      try { const k = await goi('tao', { url, ten: $('#lTen').value.replace(/[-_]+$/, '') }); ds = [{ ten: k.ten, khoa: k.khoa, url }, ...ds].slice(0, 300); nho.ghi('link', ds); dem[k.ten] = 0; if ($('#lk')) { $('#lk').reset(); ve() } bao('Đã tạo baocaoso.com/' + k.ten) } catch (x) { if ($('#lLoi')) $('#lLoi').textContent = x.message }
      b.disabled = false;
    };
    $('#lDs').onclick = async e => {
      const v = e.target.dataset.v; if (!v) return; const x = ds[e.target.closest('.lk').dataset.i], l = 'https://baocaoso.com/' + x.ten;
      if (v === 'chep') try { await navigator.clipboard.writeText(l); bao('Đã chép ' + l) } catch { bao('Máy không cho chép tự động. Nhấn giữ link để chép.') }
      if (v === 'qr') nap('qr').then(() => xemQr([{ qr: l, phu: x.url.slice(0, 90) }], 0), z => bao(z.message));
      if (v === 'xoa') { if (e.target.dataset.chac === undefined) { e.target.dataset.chac = ''; e.target.textContent = 'Bấm lần nữa để xóa'; return } try { await goi('xoa', { ten: x.ten, khoa: x.khoa }); ds = ds.filter(y => y !== x); nho.ghi('link', ds); ve(); bao('Đã xóa, link này không mở được nữa') } catch (z) { bao(z.message) } }
    };
    ve(); lay();
  };
}
