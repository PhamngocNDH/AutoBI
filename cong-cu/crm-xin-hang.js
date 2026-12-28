/* Check xin hàng. Hai chỗ chạy: ngay trên trang CRM (mở bằng dấu trang), hoặc trong congcu.baocaoso.com/#xin-hang khi có xin-hang.user.js (window.__xinHang).
   Chỉ hỏi tồn kho bằng phiên CRM đang mở của chính người đó. Không đọc mật khẩu, không gửi số liệu ra khỏi máy. */
(() => {
  const GOC = 'https://congcu.baocaoso.com/', ID = 'cc-xin-hang', NHUNG = window.__xinHang;
  const cu = document.getElementById(ID); if (cu && NHUNG) return; if (cu) { cu.hidden = false; cu.mo?.(); return }
  /* ---- tính toán (theo đúng cách của AutoBI Check xin hàng) ---- */
  const sach = v => String(v ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), maSo = v => sach(v).replace(/^0+(?=\d)/, '');
  const TINH = Object.fromEntries('1014 Ninh Bình|1000 Hà Nội|1013 Hưng Yên|1015 Thanh Hóa|1011 Phú Thọ|1012 Hải Phòng|1010 Bắc Ninh|1009 Quảng Ninh|1007 Thái Nguyên|1008 Lạng Sơn|1001 Cao Bằng|1002 Tuyên Quang|1006 Lào Cai|1004 Lai Châu|1003 Điện Biên|1005 Sơn La|1016 Nghệ An|1017 Hà Tĩnh|1018 Quảng Trị|1019 Huế|1020 Đà Nẵng|1021 Quảng Ngãi|1022 Gia Lai|1024 Đắk Lắk|1023 Khánh Hòa|1025 Lâm Đồng|1026 Đồng Nai|1027 Hồ Chí Minh|1028 Tây Ninh|1029 Đồng Tháp|1030 Vĩnh Long|1032 Cần Thơ|1031 An Giang|1033 Cà Mau'.split('|').map(x => ['t' + x.slice(0, 4), x.slice(5)]));
  const GAN = { 1014: '1015 1013 1000 1011', 1015: '1014 1016 1011 1005', 1013: '1014 1000 1012 1010', 1000: '1010 1013 1014 1011 1007', 1012: '1009 1013 1010', 1010: '1000 1007 1009 1012 1013 1008', 1011: '1000 1014 1015 1005 1002 1006 1007', 1009: '1012 1010 1008', 1007: '1000 1010 1002 1001 1008', 1008: '1001 1007 1010 1009', 1001: '1002 1007 1008', 1002: '1006 1011 1007 1001', 1006: '1004 1005 1011 1002', 1005: '1003 1004 1006 1011 1015', 1004: '1003 1006 1005', 1003: '1004 1005', 1016: '1015 1017', 1017: '1016 1018', 1018: '1017 1019', 1019: '1018 1020', 1020: '1019 1021', 1021: '1020 1022', 1022: '1021 1023 1024', 1023: '1022 1024 1025', 1024: '1022 1023 1025', 1025: '1023 1024 1026', 1026: '1027 1025 1028', 1027: '1026 1028 1030 1029', 1028: '1027 1026 1029', 1029: '1028 1030 1031 1032', 1030: '1027 1029 1032', 1032: '1030 1031 1029 1033', 1031: '1029 1032 1033', 1033: '1032 1031' };
  const laKho = t => /^VHN_|Kho /i.test(t || ''), tenST = t => t.replace(/^[^-]*-\s*/, '').trim() || t;
  const vung = t => { const p = sach(t).split(/\s+-\s+/)[0].split('_'); return { tinh: p[1] || '', huyen: p.length > 2 ? p[2] : '' } };
  const hangCu = n => /\bDEMO\b|trưng bày|trung bay|đã kích hoạt|da kich hoat|like ?new|(^|[\s(])cũ($|[\s)])|refurb/i.test(n), dichVu = n => /^(Dịch vụ|Bảo hành|Gói|PMH|Phí|Phiếu|Voucher|Thẻ cào|Sim số)/i.test(n);
  const oTon = t => { const m = sach(t).match(/^(-?[\d.,]+)\s*(?:\(\s*(-?[\d.,]+)\s*\))?/), n = v => +String(v || 0).replace(/[.,]/g, ''); return m ? { con: n(m[1]), khoa: n(m[2]) } : null };
  const chuO = o => { if (!o) return ''; const t = o.cloneNode(true); t.querySelectorAll('br').forEach(b => b.replaceWith(' ')); return sach(t.textContent) };
  // bảng CRM: hàng đầu là "Tổng tồn kho" + "mã - tên siêu thị"; ô "2 (1)" nghĩa là còn bán được 2, đang khóa 1
  const docBang = html => {
    const hang = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('tr')], T = /^(Tổng tồn kho|Toàn hệ thống)$/i, dau = hang.find(r => [...r.children].some(c => T.test(sach(c.textContent)))); if (!dau) throw Error('CRM đổi kiểu bảng tồn kho, cần sửa lại công cụ');
    const cot = [...dau.children].map(c => sach(c.textContent)), st = cot.flatMap((t, i) => { const m = t.match(/^(\d+)\s*-\s*(.+)$/); return m ? [{ i, ma: maSo(m[1]), day: m[2] }] : [] }), tong = cot.findIndex(t => T.test(t)), sp = [];
    for (const r of hang) {
      if (r === dau || !r.children.length) continue; const o = r.children, dong = chuO(o[0]), ma = (dong.match(/\b(\d{13})\b/) || [])[1]; if (!ma) continue;
      const truoc = dong.split(ma)[0], ten = sach(truoc.replace(/\s(KD|Ngừng|Hết|Sắp|Đứt|Tạm|Chờ)\s.*$/i, '')) || sach(truoc), ton = {}; st.forEach(s => { const c = oTon(chuO(o[s.i])); if (c) ton[s.ma] = c });
      if (!hangCu(ten) && !dichVu(ten) && !Object.values(ton).some(c => c.con >= 9999)) sp.push({ ma, ten, ton, tong: tong < 0 ? null : oTon(chuO(o[tong]))?.con ?? null });
    }
    return { st: Object.fromEntries(st.map(s => [s.ma, s.day])), sp };
  };
  const cachKm = (a, b) => { if (!a || !b) return null; const r = x => x * Math.PI / 180, h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2; return Math.round(12742 * Math.asin(Math.min(1, Math.sqrt(h))) * 10) / 10 };
  // bậc: 0 siêu thị ưu tiên, 1 trong bán kính (hoặc cùng huyện), 2 cùng tỉnh cũ, 3 xa, 4 tỉnh lân cận; xa = không đề xuất
  const xep = (ton, ten, toi, uu, td, R, bac0) => Object.entries(ton).filter(([m, c]) => c.con > 0 && m !== toi && !laKho(ten[m])).map(([ma, c]) => {
    const km = cachKm(td[toi], td[ma]), a = vung(ten[ma]), t = vung(ten[toi]), trong = km != null && (!R || km <= R), v = a.huyen && a.huyen === t.huyen && a.tinh === t.tinh ? 1 : a.tinh && a.tinh === t.tinh ? 2 : 3;
    const bac = bac0 || (uu.includes(ma) ? 0 : km != null ? (trong ? 1 : 3) : v);
    return { ma, ten: tenST(ten[ma] || ma), con: c.con, khoa: c.khoa, km, bac, nac: km != null ? Math.floor(km / 5) : bac === 1 ? 0 : bac === 2 ? 3 : 20, xa: bac0 ? km != null && !!R && !trong : bac !== 0 && !!R && (km != null ? !trong : !!td[toi] && v > 2) };
  }).sort((a, b) => a.bac - b.bac || (a.km ?? 1e9) - (b.km ?? 1e9) || b.con - a.con || a.ten.localeCompare(b.ten, 'vi', { numeric: true }));
  // chia số cần xin: gần trước, cùng bậc 5 km thì nơi nhiều hàng cho trước, để lại mỗi nơi 1 cái; vẫn thiếu mới lấy cái cuối
  const chia = (can, ds) => {
    const s = ds.filter(x => !x.xa).map((x, i) => ({ x, i, du: Math.max(0, x.con - 1), cuoi: Math.min(1, x.con), lay: 0, het: 0 })); let con = can;
    for (const k of ['du', 'cuoi']) while (con > 0) { const y = s.filter(y => y[k] > 0).sort((a, b) => a.x.bac - b.x.bac || a.x.nac - b.x.nac || b[k] - a[k] || a.i - b.i)[0]; if (!y) break; const q = Math.min(y[k], con); y[k] -= q; y.lay += q; if (k === 'cuoi') y.het = 1; con -= q }
    return { thieu: con, lay: s.filter(y => y.lay).map(y => ({ ...y.x, sl: y.lay, het: y.het })) };
  };
  if (window.__thuXinHang) return window.__thuXinHang({ docBang, xep, chia, cachKm });

  /* ---- hỏi CRM ---- */
  const HET = NHUNG ? 'Hết phiên đăng nhập CRM. Mở CRM đăng nhập lại, rồi quay lại đây bấm Check.' : 'Hết phiên đăng nhập CRM. Tải lại trang, đăng nhập rồi bấm lại dấu trang.';
  const hoi = async (duong, d) => {
    if (NHUNG) { const r = await NHUNG.hoi(duong, d); if (r.het) throw Error(HET); if (r.loi) throw Error('Không gọi được CRM. Kiểm tra mạng rồi thử lại.'); if (r.ma !== 200) throw Error('CRM báo lỗi ' + r.ma + '. Thử lại sau ít phút.'); return r.chu }
    let r; try { r = await fetch(duong, { method: 'POST', credentials: 'same-origin', redirect: 'manual', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body: new URLSearchParams(d), signal: AbortSignal.timeout(30000) }) } catch { throw Error('Không gọi được CRM. Kiểm tra mạng rồi thử lại.') }
    if (r.type === 'opaqueredirect' || r.status === 401) throw Error(HET); if (!r.ok) throw Error('CRM báo lỗi ' + r.status + '. Thử lại sau ít phút.');
    return r.text();
  };
  const tonKho = async (key, st) => {
    const kq = { st: {}, sp: [] }, khuc = []; for (let i = 0; i < Math.max(1, st.length); i += 200) khuc.push(st.slice(i, i + 200));
    for (const k of khuc) {
      const h = await hoi('/SaleOrder/CheckInventory_View', { lstStore: k.length ? k.join(',') + ',' : '', lstMainGroup: '', key, typeSort: '1', inventoryStatusID: '1', ProductIDRef: '0', rangeType: '-1', SiteID: '', IsCheckInventory: '0' });
      if (!/Tổng tồn kho|Toàn hệ thống/.test(h)) { if (/type=["']?password/i.test(h)) throw Error(HET); continue }
      const b = docBang(h); Object.assign(kq.st, b.st); b.sp.forEach(p => { const x = kq.sp.find(q => q.ma === p.ma); x ? Object.assign(x.ton, p.ton) : kq.sp.push(p) });
    }
    return kq;
  };
  const nho = (() => { try { return JSON.parse(localStorage.getItem(ID)) || {} } catch { return {} } })(), luu = () => { try { localStorage.setItem(ID, JSON.stringify(nho)) } catch { } };
  nho.tinh ||= '1014'; nho.R ??= 15; nho.uu ||= {}; nho.ds ||= {}; nho.gan ||= [];
  const dsST = async t => {
    if (nho.ds[t] && Date.now() - nho.ds[t].luc < 7 * 864e5) return nho.ds[t].st;
    let j; try { j = JSON.parse(await hoi('/AjaxApi/GetAllERPPMStores_string', { lstProvince: t + ',', type: 'true' })) } catch (e) { throw e instanceof SyntaxError ? Error(HET) : e }
    const st = Object.fromEntries([...new DOMParser().parseFromString('<select>' + j.html + '</select>', 'text/html').querySelectorAll('option')].filter(o => /^\d+$/.test(o.value)).map(o => [maSo(o.value), sach(o.textContent).replace(/^\d+\s*-\s*/, '')]).filter(x => !laKho(x[1])));
    if (!Object.keys(st).length) throw Error('CRM không trả danh sách siêu thị của ' + TINH['t' + t]);
    nho.ds[t] = { luc: Date.now(), st }; luu(); return st;
  };
  let td = {}; const napTd = fetch(GOC + 'toa-do.json?v=1').then(r => r.json()).then(j => { td = j }).catch(() => { });

  /* ---- giao diện, bọc riêng nên không dính kiểu chữ của CRM ---- */
  const chu = document.createElement('div'); chu.id = ID; chu.style.cssText = NHUNG ? 'display:block' : 'position:fixed;inset:0;z-index:2147483000'; const S = chu.attachShadow({ mode: 'open' });
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';'), so = n => Number(n).toLocaleString('vi-VN'), km = k => String(k).replace('.', ',') + ' km';
  S.innerHTML = `<style>
:host{all:initial}:host([hidden]){display:none}*{box-sizing:border-box;min-width:0}
#b{position:absolute;inset:0;background:#fff;color:#14213d;font:16px/1.5 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;overflow-y:auto;overscroll-behavior:contain;color-scheme:light;letter-spacing:normal;word-spacing:normal;text-transform:none;text-align:left;text-indent:0;white-space:normal}
#d{position:sticky;top:0;z-index:5;background:#ffd21f;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px max(16px,calc((100% - 1040px)/2))}#d b{font-size:19px;font-weight:800}
main{max-width:1040px;margin:auto;padding:20px 16px 80px;display:grid;gap:16px}h2,p{margin:0}h2{font-size:18px;line-height:1.35}
button,select,input{font:inherit;color:inherit;min-height:44px;border:1px solid #d9dde5;border-radius:8px;background:#fff}button{padding:8px 16px;font-weight:600;cursor:pointer}button:hover{border-color:#14213d}button:disabled{opacity:.45;cursor:default}select,input{width:100%;padding:9px 12px}
:focus-visible{outline:3px solid #1546b8;outline-offset:2px}.c{background:#1546b8;border-color:#1546b8;color:#fff}#x{background:none;border-color:transparent}
.f{display:grid;grid-template-columns:1fr 1.6fr 1fr;gap:12px 16px}.f2{display:grid;grid-template-columns:1fr 92px auto;gap:12px 16px;align-items:end}label span{display:block;font-weight:600;font-size:15px;margin-bottom:6px}
.t{position:relative}.xo{position:absolute;left:0;right:0;top:100%;margin-top:4px;background:#fff;border:1px solid #d9dde5;border-radius:10px;box-shadow:0 12px 30px #14213d2e;max-height:min(380px,50vh);overflow:auto;z-index:4}.xo button{display:grid;grid-template-columns:1fr auto;gap:2px 12px;width:100%;border:0;border-bottom:1px solid #eef0f4;border-radius:0;text-align:left;font-weight:500}.xo [aria-selected=true]{background:#e8eefc}.xo button:hover{background:#f3f4f6}.xo small,.m{color:#566076;font-size:15px}.xo p{padding:12px 16px}
.h{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.h:empty{display:none}.h button{text-align:left;min-height:38px;padding:5px 12px;font-weight:500;font-size:15px}.h .on{background:#e8eefc;border-color:#1546b8}
.sp{border-top:2px solid #14213d;padding-top:14px;display:grid;gap:8px}.nx{font-weight:700;color:#0b7043}.th{color:#b4231a}
table{border-collapse:collapse;width:100%}th{font-size:14px;color:#566076;font-weight:600;text-align:left;padding:6px 8px;border-bottom:1px solid #d9dde5}td{padding:7px 8px;border-bottom:1px solid #eef0f4;vertical-align:top}td small{display:block;color:#566076;font-size:13px}th:nth-child(n+3),td:nth-child(n+3){text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}td:nth-child(1){width:44px;padding:2px 0}td:nth-child(4){font-weight:700}.xin{background:#eaf7f0}
.s{border:0;background:none;padding:0;width:44px;font-size:20px;line-height:1;color:#8b93a5}.s[aria-pressed=true]{color:#c98a00}
#bao{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#14213d;color:#fff;padding:12px 18px;border-radius:10px;max-width:92vw;z-index:9}#tt{min-height:24px}[hidden]{display:none!important}
#b.n{position:static;overflow:visible;border-radius:12px}.n #d{display:none}.n main{max-width:none;padding:4px 0 40px}@media(prefers-color-scheme:dark){.n main{padding:20px 16px 40px}}
@media(max-width:640px){.f{grid-template-columns:1fr 1fr}.f>:nth-child(2){grid-column:1/-1;order:-1}.f2{grid-template-columns:1fr 92px}.f2 .t{grid-column:1/-1}#k{width:100%}}
</style><div id="b" ${NHUNG ? 'class="n"' : 'role="dialog" aria-label="Check xin hàng"'}><div id="d"><b>Check xin hàng</b><button id="x">Đóng</button></div><main>
<div class="f"><label><span>Tỉnh</span><select id="ti">${Object.entries(TINH).map(([k, t]) => `<option value="${k.slice(1)}">${t}</option>`).join('')}</select></label><div class="t"><label><span>Siêu thị cần hàng</span><input id="st" role="combobox" aria-expanded="false" aria-controls="dst" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Gõ mã hoặc tên, ví dụ 5243"></label><div id="dst" class="xo" role="listbox" hidden></div></div><label><span>Tìm trong</span><select id="r"><option value="15">15 km</option><option value="30">30 km</option><option value="50">50 km</option><option value="0">Cả tỉnh</option></select></label></div>
<div class="h" id="ch"></div>
<div class="f2"><div class="t"><label><span>Tên hoặc mã sản phẩm</span><input id="q" autocomplete="off" spellcheck="false" placeholder="Gõ tên, hoặc dán nhiều mã một lúc"></label><div id="gy" class="xo" hidden></div></div><label><span>Cần xin</span><input id="n" inputmode="numeric" value="1"></label><button id="k" class="c">Check</button></div>
<div class="h" id="g"></div><p id="tt" class="m" role="status"></p><div class="h" id="nut" hidden><button id="tin">Chép tin xin hàng</button><button id="lc">Tìm thêm tỉnh lân cận</button></div><div id="kq" style="display:grid;gap:26px"></div></main><div id="bao" hidden></div></div>`;
  const $ = i => S.getElementById(i); let hBao, chon = [], kq = [], lan = [], luc = null, ban = false, luotGy = 0; const moRong = new Set();
  const bao = t => { $('bao').textContent = t; $('bao').hidden = false; clearTimeout(hBao); hBao = setTimeout(() => $('bao').hidden = true, 3500) }, tt = (t, loi) => { $('tt').textContent = t; $('tt').className = loi ? 'th' : 'm' };
  const dong = () => { chu.hidden = true; document.documentElement.style.overflow = '' }; chu.mo = () => { if (!NHUNG) document.documentElement.style.overflow = 'hidden' };
  for (const e of ['keydown', 'keyup', 'keypress', 'input', 'change', 'click', 'paste']) chu.addEventListener(e, v => v.stopPropagation());
  $('x').onclick = dong; $('b').onkeydown = e => { if (e.key === 'Escape') $('gy').hidden ? NHUNG || dong() : $('gy').hidden = true };
  const tenCuaToi = () => tenST(nho.ds[nho.tinh]?.st[nho.st] || '');
  const veChip = () => { $('ch').innerHTML = chon.map((c, i) => `<button class="on" data-bo="${i}" aria-label="Bỏ ${esc(c.ten)}">${esc(c.ten)} ✕</button>`).join(''); const g = nho.gan.filter(x => !chon.some(c => c.key === x.key)); $('g').innerHTML = g.length ? '<span class="m">Vừa tra:</span>' + g.map(x => `<button data-gan="${esc(x.key)}">${esc(x.ten)}</button>`).join('') : '' };
  const them = (key, ten) => { if (!chon.some(c => c.key === key)) { if (chon.length >= 20) return bao('Mỗi lần check tối đa 20 mã'); chon.push({ key, ten: ten || key }) } veChip() };
  const layMa = () => { const t = sach($('q').value); if (!t) return; const m = t.split(/[\s,;]+/); if (m.every(x => /^\d{8,14}$/.test(x))) m.forEach(x => them(x)); else them(t); $('q').value = ''; $('gy').hidden = true };

  const napST = async () => {
    const o = $('st'); ds = []; o.disabled = true; o.value = ''; o.placeholder = 'Đang tải…';
    try { const d = await dsST(nho.tinh); if (!d[nho.st]) nho.st = ''; ds = Object.entries(d).map(([ma, t]) => ({ ma, ten: tenST(t), tim: ' ' + ma + ' ' + goc(tenST(t)) })).sort((a, b) => a.ten.localeCompare(b.ten, 'vi', { numeric: true })); hienST(); tt(nho.st ? '' : 'Chọn siêu thị của mình một lần, lần sau máy tự nhớ.') } catch (e) { tt(e.message, 1) }
    o.disabled = false; o.placeholder = 'Gõ mã hoặc tên, ví dụ 5243';
  };
  /* ô siêu thị: gõ mã hoặc tên (không cần dấu), Enter lấy dòng đầu */
  let ds = [], loc = [], tro = 0;
  const goc = t => sach(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const hienST = () => { const x = ds.find(x => x.ma === nho.st); $('st').value = x ? `${x.ten} (${x.ma})` : ''; $('dst').hidden = true; $('st').setAttribute('aria-expanded', 'false'); $('st').removeAttribute('aria-activedescendant') };
  const veDS = t => {
    const k = goc(t).split(' ').filter(Boolean), hang = x => x.ma === k[0] ? 0 : x.ma.startsWith(k[0]) ? 1 : k.every(w => x.tim.includes(' ' + w)) ? 2 : 3; loc = k.length ? ds.filter(x => k.every(w => x.tim.includes(w))).sort((a, b) => hang(a) - hang(b)) : ds; tro = k.length ? 0 : Math.max(0, loc.findIndex(x => x.ma === nho.st));
    $('dst').innerHTML = loc.map((x, i) => `<button id="o${i}" role="option" tabindex="-1" data-st="${x.ma}">${esc(x.ten)}<span class="m">${x.ma}</span></button>`).join('') || `<p class="m">Không có ở ${TINH['t' + nho.tinh]}. Thử đổi ô Tỉnh.</p>`; $('dst').hidden = false; $('st').setAttribute('aria-expanded', 'true'); danh();
  };
  const danh = () => { S.querySelectorAll('#dst [data-st]').forEach((b, i) => b.setAttribute('aria-selected', i === tro)); const b = $('o' + tro); if (b) { $('st').setAttribute('aria-activedescendant', b.id); const h = $('dst'); if (b.offsetTop < h.scrollTop) h.scrollTop = b.offsetTop; else if (b.offsetTop + b.offsetHeight > h.scrollTop + h.clientHeight) h.scrollTop = b.offsetTop + b.offsetHeight - h.clientHeight } };
  const layST = ma => { const doi = ma !== nho.st; nho.st = ma; luu(); hienST(); if (doi) { tt(''); ve() } };
  $('st').onfocus = e => { e.target.select(); veDS('') }; $('st').onclick = () => { if ($('dst').hidden) veDS('') }; $('st').oninput = e => veDS(e.target.value);
  $('st').onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if ($('dst').hidden) return veDS(''); tro = Math.min(loc.length - 1, Math.max(0, tro + (e.key === 'ArrowDown' ? 1 : -1))); danh() }
    else if (e.key === 'Enter' && !e.isComposing && !$('dst').hidden && loc[tro]) { e.preventDefault(); layST(loc[tro].ma); $('q').focus() }
    else if (e.key === 'Escape' && !$('dst').hidden) { e.stopPropagation(); hienST() }
  };
  $('st').onblur = e => { const x = ds.find(x => x.ma === sach(e.target.value)); x ? layST(x.ma) : hienST() }; // gõ đúng mã rồi bấm chỗ khác cũng nhận
  $('dst').onmousedown = e => e.preventDefault(); $('dst').onclick = e => { const b = e.target.closest('[data-st]'); if (b) { layST(b.dataset.st); $('q').focus() } };
  $('ti').value = nho.tinh; $('ti').onchange = async e => { nho.tinh = e.target.value; nho.st = ''; luu(); kq = []; lan = []; ve(); await napST() };
  $('r').value = nho.R; $('r').onchange = e => { nho.R = +e.target.value; luu(); ve() };
  $('n').oninput = () => ve(); $('n').onfocus = e => e.target.select();
  $('ch').onclick = e => { const b = e.target.closest('[data-bo]'); if (b) { chon.splice(b.dataset.bo, 1); veChip() } };
  $('g').onclick = e => { const b = e.target.closest('[data-gan]'); if (b) { const x = nho.gan.find(g => g.key === b.dataset.gan); them(x.key, x.ten) } };
  // gợi ý theo tên khi đang gõ
  let hGo; $('q').oninput = () => { clearTimeout(hGo); const t = sach($('q').value), l = ++luotGy; if (t.length < 3 || /^[\d\s,;]+$/.test(t)) { $('gy').hidden = true; return } hGo = setTimeout(async () => {
    $('gy').hidden = false; $('gy').innerHTML = '<p class="m">Đang tìm…</p>';
    try { const ds = (await Promise.all([t, ...(/^điện thoại/i.test(t) ? [] : ['Điện thoại ' + t])].map(k => tonKho(k, [])))).flatMap(x => x.sp), co = new Map(ds.map(p => [p.ma, p])); if (l !== luotGy) return; $('gy').innerHTML = [...co.values()].sort((a, b) => (b.tong || 0) - (a.tong || 0)).slice(0, 25).map(p => `<button data-ma="${p.ma}" data-ten="${esc(p.ten)}"><span>${esc(p.ten)}</span><span class="m">${p.tong == null ? '' : so(p.tong) + ' cái'}</span><small>${p.ma}</small></button>`).join('') || '<p class="m">Không có sản phẩm nào khớp.</p>' } catch (e) { if (l === luotGy) $('gy').innerHTML = `<p class="th">${esc(e.message)}</p>` }
  }, 450) };
  $('gy').onclick = e => { const b = e.target.closest('[data-ma]'); if (b) { luotGy++; them(b.dataset.ma, b.dataset.ten); $('q').value = ''; $('gy').hidden = true; $('q').focus() } };
  $('q').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { clearTimeout(hGo); luotGy++; layMa(); check() } };
  $('b').addEventListener('click', e => { if (!e.target.closest('.t')) $('gy').hidden = true });

  const canXin = () => Math.min(50, Math.max(1, parseInt($('n').value) || 1));
  const khoi = () => kq.flatMap(k => k.sp.map(p => {
    const ten = { ...nho.ds[nho.tinh]?.st, ...k.st }, uu = nho.uu[nho.st] || [], tat = xep(p.ton, ten, nho.st, uu, td, nho.R);
    for (const t of lan) { const x = t.kq[k.key], q = x?.sp.find(s => s.ma === p.ma); if (q) tat.push(...xep(q.ton, { ...x.st, [nho.st]: ten[nho.st] }, nho.st, uu, td, nho.R, 4).map(s => ({ ...s, tinh: t.ten }))) }
    const ds = tat.filter(x => !x.xa && (!nho.R || x.bac !== 3)), xa = tat.filter(x => !ds.includes(x)).sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9)); return { p, ds, xa, c: chia(canXin(), ds), toi: p.ton[nho.st]?.con || 0 };
  }));
  const noi = x => `${x.ten}${x.km != null || x.tinh ? ` (${[x.tinh, x.km != null && km(x.km)].filter(Boolean).join(', ')})` : ''}`;
  const ve = () => {
    const ds = kq.length && nho.st ? khoi() : []; $('nut').hidden = !ds.length; $('lc').hidden = lan.length > 0;
    $('kq').innerHTML = ds.map(({ p, ds, xa, c, toi }) => {
      const lay = new Map(c.lay.map(x => [x.ma, x])), mo = moRong.has(p.ma), hien = mo ? [...ds, ...xa] : ds.slice(0, 8), an = ds.length + xa.length - hien.length;
      const loi = c.lay.length ? `<p class="nx">Nên xin: ${c.lay.map(x => `${esc(noi(x))} ${x.sl} cái${x.het ? ', là cái cuối của họ' : ''}`).join('; ')}</p>${c.thieu ? `<p class="th">Còn thiếu ${so(c.thieu)} cái.</p>` : ''}` : `<p class="th">${nho.R ? `Trong ${nho.R} km` : 'Cả tỉnh'} không nơi nào còn.${xa[0] ? ` Gần nhất: ${esc(noi(xa[0]))} còn ${so(xa[0].con)}.` : lan.length ? '' : ' Bấm "Tìm thêm tỉnh lân cận".'}</p>`;
      return `<section class="sp"><div><h2>${esc(p.ten)}</h2><p class="m">${p.ma}. ${esc(tenCuaToi())} đang còn ${so(toi)}. ${ds.length ? `Xin được ở ${so(ds.length)} nơi, tổng ${so(ds.reduce((a, x) => a + x.con, 0))} cái.` : ''}</p></div>${loi}${hien.length ? `<table><thead><tr><th><span hidden>Ưu tiên</span></th><th>Siêu thị</th><th>Cách</th><th>Còn</th><th>Khóa</th><th>Xin</th></tr></thead><tbody>${hien.map(x => { const u = (nho.uu[nho.st] || []).includes(x.ma), l = lay.get(x.ma); return `<tr class="${l ? 'xin' : ''}"><td><button class="s" data-uu="${x.ma}" aria-pressed="${u}" aria-label="Ưu tiên ${esc(x.ten)}" title="Ưu tiên xin ở đây trước">${u ? '★' : '☆'}</button></td><td>${esc(x.ten)}<small>${x.ma}${x.tinh ? ', ' + esc(x.tinh) : ''}</small></td><td>${x.km != null ? km(x.km) : ''}</td><td>${so(x.con)}</td><td>${x.khoa ? so(x.khoa) : ''}</td><td>${l ? so(l.sl) : ''}</td></tr>` }).join('')}</tbody></table>` : ''}${an > 0 ? `<div class="h"><button data-mo="${p.ma}">Xem thêm ${so(an)} nơi</button></div>` : ''}</section>`;
    }).join('');
  };
  $('kq').onclick = e => { const u = e.target.closest('[data-uu]'), m = e.target.closest('[data-mo]'); if (m) { moRong.add(m.dataset.mo); ve() } if (u) { const d = new Set(nho.uu[nho.st] || []), k = u.dataset.uu; d.has(k) ? d.delete(k) : d.add(k); nho.uu[nho.st] = [...d]; luu(); ve() } };
  // chạy tối đa 3 lượt hỏi cùng lúc cho nhẹ CRM
  const nhieu = async (ds, f) => { const ra = []; let i = 0; await Promise.all([0, 0, 0].map(async () => { while (i < ds.length) { const k = i++; ra[k] = await f(ds[k]) } })); return ra };
  const lam = async (chuCho, f) => { if (ban) return; ban = true; $('k').disabled = $('lc').disabled = true; tt(chuCho); try { await f() } catch (e) { tt(e.message, 1) } ban = false; $('k').disabled = $('lc').disabled = false };
  const check = () => { layMa(); if (!nho.st) return tt('Chọn siêu thị cần hàng trước.', 1); if (!chon.length) { tt('Gõ tên hoặc dán mã sản phẩm trước.', 1); return $('q').focus() } return lam('Đang hỏi CRM…', async () => {
    const st = Object.keys(await dsST(nho.tinh)); await napTd; const k = chon.slice(), r = await nhieu(k, async c => ({ key: c.key, ...await tonKho(c.key, st) }));
    kq = r.map(x => ({ ...x, sp: x.sp.slice(0, 15) })); lan = []; moRong.clear(); luc = new Date(); r.forEach((x, i) => { if (x.sp.length === 1) k[i].ten = x.sp[0].ten; if (x.sp.length) nho.gan = [{ key: k[i].key, ten: k[i].ten }, ...nho.gan.filter(g => g.key !== k[i].key)].slice(0, 8) }); luu(); veChip(); ve();
    const n = kq.reduce((a, x) => a + x.sp.length, 0), khong = r.filter(x => !x.sp.length).map(x => x.key); tt(`${n ? `Số lấy lúc ${gio()}, ${so(n)} sản phẩm.` : ''}${khong.length ? ` CRM không có: ${khong.join(', ')}.` : ''}`.trim(), !n);
  }) };
  $('k').onclick = check;
  $('lc').onclick = () => lam('Đang hỏi các tỉnh lân cận…', async () => {
    const t = GAN[nho.tinh].split(' ').slice(0, 4), ra = []; for (const id of t) { const st = Object.keys(await dsST(id)); tt(`Đang hỏi ${TINH['t' + id]}…`); const r = await nhieu(kq, async k => [k.key, await tonKho(k.key, st)]); ra.push({ ten: TINH['t' + id], kq: Object.fromEntries(r) }) }
    lan = ra; ve(); tt(`Đã tìm thêm ${ra.map(x => x.ten).join(', ')} lúc ${gio(new Date())}.`);
  });
  const hai = n => String(n).padStart(2, '0'), gio = (d = luc) => `${hai(d.getHours())}:${hai(d.getMinutes())} ngày ${hai(d.getDate())}/${hai(d.getMonth() + 1)}`;
  const tinNhan = () => [`🙏 ${tenCuaToi()} xin hỗ trợ hàng (${gio()}):`, ...khoi().map(({ p, ds, xa, c }) => `• ${p.ten} (${p.ma}): ${c.lay.length ? `xin ${canXin() - c.thieu} cái, ${c.lay.map(x => `${noi(x)} ${x.sl}`).join('; ')}${c.thieu ? `, còn thiếu ${c.thieu}` : ''}` : xa[0] ? `gần không còn, nơi gần nhất: ${xa.slice(0, 3).map(x => `${noi(x)} còn ${x.con}`).join('; ')}` : 'chưa tìm được nơi nào còn'}`)].join('\n');
  $('tin').onclick = async () => { const t = tinNhan(); try { await navigator.clipboard.writeText(t) } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; S.append(a); a.select(); document.execCommand('copy'); a.remove() } bao('Đã chép tin, dán vào Zalo hoặc LINE') };

  (NHUNG?.cho || document.body).append(chu); chu.mo(); veChip(); napST().then(() => nho.st && $('q').focus());
})();
