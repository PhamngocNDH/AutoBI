/* Cài ứng dụng: chỉ dẫn tới kho app của công ty, CH Play và App Store. Không lưu tệp cài đặt trên trang này. */
{
  const { $, esc, bao, nap, veQr, TRANG } = CC;
  const KHO = 'https://appsso.tgdd.vn', CH = i => 'https://play.google.com/store/apps/details?id=' + i, AS = i => 'https://apps.apple.com/vn/app/id' + i;
  const CTY = [ // biểu tượng, tên, mô tả, mã app trong kho công ty, 1 = chỉ có Android
    ['dmx', 'DMX', 'Việc hằng ngày, mã đăng nhập', 'mwg.tgdd.dmxwork'], ['mwg', 'MWG', 'Ứng dụng nội bộ', 'com.thegioididong.insite'], ['pos', 'MWG POS', 'Bán hàng tại siêu thị', 'com.mwg.eagle'],
    ['tho', 'MW Thợ ĐMX', 'Giao hàng, lắp đặt', 'com.tgdd.entmsdelivery'], ['mwgwork', 'MWGWORK', 'Ứng dụng nội bộ', 'mwg.tgdd.work'], ['sfinance', 'S Finance⁺ Merchant', 'Trả chậm Samsung', 'mwg.tgdd.sfinance'],
    ['partner', 'DMXPartner', 'Đối tác và cộng tác viên', 'mwg.tgdd.dmxpartner'], ['tvc', 'MWG TVC', 'Phát video, chỉ có Android', 'com.videoplayer', 1]];
  /* kho công ty cấp link mới cho mỗi lần bấm nên không ghi cố định được; chỉ mở link nằm trên máy chủ của công ty */
  const layLink = async (bundleID, platform) => {
    for (let lan = 0; ; lan++) try {
      const r = await fetch('https://erpapp.tgdd.vn/mwg-app-sso-manager-service/api/public/ssoManager/getLink', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ platform, bundleID }), signal: AbortSignal.timeout(15000) });
      const l = (await r.json())?.object?.link || '';
      if (/^(itms-services:\/\/\?action=download-manifest&url=)?https:\/\/appsso\.tgdd\.vn\//.test(l)) return l;
      throw 0;
    } catch { if (lan) return '' }
  };
  const NHOM = [ // biểu tượng (icon/*.webp, làm bằng C:\Tools\BaoCaoSo\lam_icon_app.py), tên, mô tả, Android, iPhone
    ['Chuyển dữ liệu cho khách', [
      ['smartswitch', 'Smart Switch', 'Chuyển sang máy Samsung', CH('com.sec.android.easyMover'), AS(1571429529)],
      ['moveios', 'Chuyển sang iOS', 'Từ Android sang iPhone, cài trên máy Android cũ', CH('com.apple.movetoios')],
      ['oppo', 'OPPO Clone Phone', 'Chuyển sang máy OPPO, realme', CH('com.coloros.backuprestore')],
      ['mimover', 'Mi Mover', 'Chuyển sang máy Xiaomi, Redmi', CH('com.miui.huanji')],
      ['easyshare', 'EasyShare', 'Chuyển sang máy vivo', CH('com.vivo.easyshare'), AS(1098549780)],
      ['transfer', 'MWG Transfer', 'Của Thế Giới Di Động, cài trên iPhone', '', AS(1435990667)]]],
    ['App cho khách', [
      ['vip', 'Quà Tặng VIP', 'Tích điểm, đổi quà', CH('mwg.tgdd.loyalty'), AS(1589555369)],
      ['dmxmua', 'Điện Máy Xanh', 'Mua hàng', CH('com.dmx.dienmayxanhvn.tgdd')],
      ['thodmx', 'Thợ Điện Máy Xanh', 'Đặt thợ vệ sinh, sửa chữa, lắp đặt', CH('mwg.tgdd.tms'), AS(1615245093)],
      ['homecredit', 'Home Credit', 'Xem khoản vay, trả góp', CH('vn.homecredit.capp'), AS(1553761073)]]],
    ['Đối tác, hãng', [
      ['samsungplus', 'Samsung Plus', 'Học và làm bài của Samsung', CH('com.samsung.plus.mobile'), AS(6758027564)],
      ['smartexchange', 'SmartExchange', 'Thẩm định máy cũ', CH('in.getinstacash.store_exchange_instacash'), AS(1367669595)],
      ['homex', 'HomeX', 'Nhân viên làm hồ sơ Home Credit', CH('vn.hcvn.lm'), 'https://appstore.homecredit.vn']]],
  ];
  TRANG['cai-app'] = m => {
    const la = /iPhone|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 'i' : /Android/.test(navigator.userAgent) ? 'a' : '';
    const nut = (u, t, chinh) => u ? `<a class="nut${chinh ? ' chinh' : ''}" href="${u}" target="_blank" rel="noopener">${t}</a>` : '';
    /* điện thoại: một nút đúng máy đang dùng; app không có cho máy này thì để nút của máy kia, viền nhạt */
    const haiNut = (a, i) => !la ? nut(a, 'Android') + nut(i, 'iPhone') : (la === 'i' ? i : a) ? nut(la === 'i' ? i : a, 'Cài', 1) : la === 'i' ? nut(a, 'Android') : nut(i, 'iPhone');
    const hinh = i => `<img class="ic-app" src="icon/${i}.webp" alt="" width="52" height="52">`;
    m.innerHTML = `<div class="dau-trang"><h1>Cài ứng dụng</h1></div>
      <section class="nhom-cc"><h2>App công ty</h2><div class="kho-app"><div><p>Bấm Cài ở app cần dùng. Một số app hỏi tài khoản nhân viên.</p><div class="hang" style="margin:14px 0 6px"><a class="nut" href="${KHO}" target="_blank" rel="noopener">Mở kho app công ty</a><a class="nut" href="${KHO}/intruction" target="_blank" rel="noopener">Hướng dẫn cài</a></div>${CTY.map(([h, ten, mo, id, chiA]) => `<div class="lk app">${hinh(h)}<div><b>${esc(ten)}</b><span class="mo" style="white-space:normal">${esc(mo)}</span></div><div class="hang">${la === 'i' && chiA ? '' : `<button class="chinh" data-cai="${id}" aria-label="Cài ${esc(ten)}">Cài</button>`}</div></div>`).join('')}</div>${la ? '' : `<div class="ma-app"><div class="qr" id="caQr"></div><b>Quét để mở trang này trên điện thoại</b></div>`}</div></section>
      ${NHOM.map(([t, ds]) => `<section class="nhom-cc"><h2>${t}</h2>${ds.map(([h, ten, mo, a, i]) => `<div class="lk app">${hinh(h)}<div><b>${esc(ten)}</b><span class="mo" style="white-space:normal">${esc(mo)}</span></div><div class="hang">${haiNut(a, i)}</div></div>`).join('')}</section>`).join('')}
      <p class="mo">Không cài app từ tệp gửi qua Zalo hay trang lạ, nhất là app có đăng nhập tài khoản nhân viên. Thiếu app nào thì hỏi quản lý hoặc IT công ty.</p>`;
    m.querySelectorAll('[data-cai]').forEach(b => b.onclick = async () => {
      if (!la) return bao('App này cài trên điện thoại. Quét mã QR ở đầu trang để mở trên điện thoại rồi bấm Cài.');
      b.disabled = true; b.textContent = 'Đang mở';
      const l = await layLink(b.dataset.cai, la === 'i' ? 'ios' : 'android');
      b.disabled = false; b.textContent = 'Cài';
      if (!l) return bao('Kho công ty chưa trả link. Thử lại hoặc bấm Mở kho app công ty.');
      bao(la === 'i' ? 'Bấm Cài đặt ở bảng vừa hiện, rồi ra màn hình chính chờ app.' : 'Đang tải app. Tải xong mở tệp để cài.'); location.href = l;
    });
    if (!la) nap('qr').then(() => $('#caQr') && ($('#caQr').innerHTML = veQr('https://congcu.baocaoso.com/#cai-app')), e => bao(e.message));
  };
}
