/* Cài ứng dụng: chỉ dẫn tới kho app của công ty, CH Play và App Store. Không lưu tệp cài đặt trên trang này. */
{
  const { $, esc, bao, nap, veQr, TRANG } = CC;
  const KHO = 'https://appsso.tgdd.vn', CH = i => 'https://play.google.com/store/apps/details?id=' + i, AS = i => 'https://apps.apple.com/vn/app/id' + i;
  const CTY = [['DMX', 'Việc hằng ngày, mã định danh đăng nhập'], ['MWG', 'Ứng dụng nội bộ'], ['MWG POS', 'Bán hàng tại siêu thị'], ['MW Thợ ĐMX', 'Giao hàng, lắp đặt'], ['MWGWORK', 'Ứng dụng nội bộ'], ['S Finance⁺ Merchant', 'Trả chậm Samsung'], ['DMXPartner', 'Đối tác và cộng tác viên'], ['MWG TVC', 'Phát video, chỉ có Android']];
  const NHOM = [ // tên, mô tả, Android, iPhone
    ['Chuyển dữ liệu cho khách', [
      ['Smart Switch', 'Chuyển sang máy Samsung', CH('com.sec.android.easyMover'), AS(1571429529)],
      ['Chuyển sang iOS', 'Từ Android sang iPhone, cài trên máy Android cũ', CH('com.apple.movetoios')],
      ['OPPO Clone Phone', 'Chuyển sang máy OPPO, realme', CH('com.coloros.backuprestore')],
      ['Mi Mover', 'Chuyển sang máy Xiaomi, Redmi', CH('com.miui.huanji')],
      ['EasyShare', 'Chuyển sang máy vivo', CH('com.vivo.easyshare'), AS(1098549780)],
      ['MWG Transfer', 'Của Thế Giới Di Động, cài trên iPhone', '', AS(1435990667)]]],
    ['App cho khách', [
      ['Quà Tặng VIP', 'Tích điểm, đổi quà', CH('mwg.tgdd.loyalty'), AS(1589555369)],
      ['Điện Máy Xanh', 'Mua hàng', CH('com.dmx.dienmayxanhvn.tgdd')],
      ['Thợ Điện Máy Xanh', 'Đặt thợ vệ sinh, sửa chữa, lắp đặt', CH('mwg.tgdd.tms'), AS(1615245093)],
      ['Home Credit', 'Xem khoản vay, trả góp', CH('vn.homecredit.capp'), AS(1553761073)]]],
    ['Đối tác, hãng', [
      ['Samsung Plus', 'Học và làm bài của Samsung', CH('com.samsung.plus.mobile'), AS(6758027564)],
      ['SmartExchange', 'Thẩm định máy cũ', CH('in.getinstacash.store_exchange_instacash'), AS(1367669595)],
      ['HomeX', 'Nhân viên làm hồ sơ Home Credit', CH('vn.hcvn.lm'), 'https://appstore.homecredit.vn']]],
  ];
  TRANG['cai-app'] = m => {
    const la = /iPhone|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 'i' : /Android/.test(navigator.userAgent) ? 'a' : '';
    const nut = (u, t, chinh) => u ? `<a class="nut${chinh ? ' chinh' : ''}" href="${u}" target="_blank" rel="noopener">${t}</a>` : '';
    m.innerHTML = `<div class="dau-trang"><h1>Cài ứng dụng</h1><p>Mở trang này trên điện thoại cần cài. App lấy thẳng từ kho của công ty, CH Play hoặc App Store nên luôn là bản mới nhất.</p></div>
      <section class="nhom-cc"><h2>App công ty</h2><div class="kho-app"><div><p>Kho app của công ty có đủ các app dưới đây cho cả Android và iPhone. Bấm mở kho, tìm đúng tên rồi bấm Nhận. Một số app hỏi tài khoản nhân viên.</p><div class="hang" style="margin:14px 0 6px"><a class="nut chinh" href="${KHO}" target="_blank" rel="noopener">Mở kho app công ty</a><a class="nut" href="${KHO}/intruction" target="_blank" rel="noopener">Hướng dẫn cài</a></div>${CTY.map(([t, d]) => `<div class="lk" style="padding:9px 0"><div><b>${esc(t)}</b><span class="mo">${esc(d)}</span></div></div>`).join('')}</div>${la ? '' : `<div class="ma-app"><div class="qr" id="caQr"></div><b>Quét để mở trang này trên điện thoại</b></div>`}</div></section>
      ${NHOM.map(([t, ds]) => `<section class="nhom-cc"><h2>${t}</h2>${ds.map(([ten, mo, a, i]) => `<div class="lk"><div><b>${esc(ten)}</b><span class="mo" style="white-space:normal">${esc(mo)}</span></div><div class="hang">${nut(a, 'Android', la === 'a')}${nut(i, 'iPhone', la === 'i')}</div></div>`).join('')}</section>`).join('')}
      <p class="mo">Không cài app từ tệp gửi qua Zalo hay trang lạ, nhất là app có đăng nhập tài khoản nhân viên. Thiếu app nào thì hỏi quản lý hoặc IT công ty.</p>`;
    if (!la) nap('qr').then(() => $('#caQr') && ($('#caQr').innerHTML = veQr('https://congcu.baocaoso.com/#cai-app')), e => bao(e.message));
  };
}
