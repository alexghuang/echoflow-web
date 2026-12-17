/**
 * EchoFlow 站点与域名自适应配置 (site-config.js)
 * 铁律 1：域名只管默认语言、SEO 归属、底部返回主站域名
 * 铁律 2：语言切换只管界面文字，绝不篡改底部返回主站的域名
 */
(function () {
  var DOMAIN_CN_MAIN = ['xingzheji', 'com'].join('.');
  var DOMAIN_EN_MAIN = ['alexghuang', 'com'].join('.');

  var host = ((window.location && window.location.hostname) || '').toLowerCase();
  var isXingzhe = host.indexOf(DOMAIN_CN_MAIN) !== -1;

  var zhHome = ['https:/', DOMAIN_CN_MAIN, ''].join('/');
  var enHome = ['https:/', DOMAIN_EN_MAIN, ''].join('/');
  var zhCanonical = ['https:/', 'echoflow.' + DOMAIN_CN_MAIN, ''].join('/');
  var enCanonical = ['https:/', 'echoflow.' + DOMAIN_EN_MAIN, ''].join('/');

  var CONFIG = {
    isXingzhe: isXingzhe,
    siteKey: isXingzhe ? 'cn' : 'en',
    defaultLang: isXingzhe ? 'zh' : 'en',
    canonicalUrl: isXingzhe ? zhCanonical : enCanonical,
    homeUrl: isXingzhe ? zhHome : enHome,
    homeLabelZh: isXingzhe ? '返回行者记主站' : '返回 alexghuang.com 主站',
    homeLabelEn: isXingzhe ? 'Back to Xingzheji' : 'Back to alexghuang.com',
    seoTitleZh: isXingzhe
      ? 'EchoFlow - 行者记 | 英语音频跟读与影子练习工具'
      : 'EchoFlow - 声波断句与影子跟读循环神器',
    seoTitleEn: isXingzhe
      ? 'EchoFlow (Xingzheji) - Audio Shadowing & Reading Studio'
      : 'EchoFlow - Audio Shadowing, TTS & OCR Studio',
    seoDescZh: isXingzhe
      ? 'EchoFlow 是行者记出品的免费纯前端英语音频跟读、句子循环与影子练习工具，支持本地音频导入、RSS播客、文本朗读与拍照识字。'
      : '免费、零后端的网页端声波断句与影子跟读播放器，支持本地音频切句、单句循环、留白跟读、文本朗读与拍照识字，100% 本地处理。',
    seoDescEn:
      'Free browser-based audio shadowing and sentence looping studio. Auto-slices audio waveforms by silence, adds customizable shadowing pause timers, supports multi-language TTS & photo OCR—100% local, zero uploads, no sign-up.',
    wechatQrSrc: '',
    alipayQrSrc: '',
    afdianUrl: '',
    buyMeCoffeeUrl: ''
  };

  function getCurrentLangSafe() {
    if (window.EchoI18n && typeof window.EchoI18n.getLang === 'function') {
      var l = window.EchoI18n.getLang();
      if (l === 'zh' || l === 'en') return l;
    }
    try {
      var saved = localStorage.getItem('echoflow_lang');
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) {}
    return CONFIG.defaultLang;
  }

  // 1. 动态写入 canonical、og:url，并按域名 + 当前语言同步 title / description
  function syncSeoTags() {
    var canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', CONFIG.canonicalUrl);

    var ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) {
      ogUrlEl.setAttribute('content', CONFIG.canonicalUrl);
    }

    var lang = getCurrentLangSafe();
    var targetTitle = lang === 'zh' ? CONFIG.seoTitleZh : CONFIG.seoTitleEn;
    var targetDesc = lang === 'zh' ? CONFIG.seoDescZh : CONFIG.seoDescEn;

    document.title = targetTitle;

    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', targetDesc);
    }
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', targetTitle);
    }
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', targetDesc);
    }
  }

  // 2. 同步页脚“回主站链接”与“赞赏按钮”
  function renderFooterActions() {
    var homeLink = document.getElementById('footerHomeLink');
    var tipBtn = document.getElementById('footerTipBtn');
    var lang = getCurrentLangSafe();
    var isZh = lang === 'zh';

    if (homeLink) {
      homeLink.href = CONFIG.homeUrl;
      homeLink.textContent = isZh ? CONFIG.homeLabelZh : CONFIG.homeLabelEn;
    }

    if (tipBtn) {
      var hasZhTip = !!(CONFIG.wechatQrSrc || CONFIG.alipayQrSrc || CONFIG.afdianUrl);
      if (CONFIG.isXingzhe && hasZhTip) {
        tipBtn.style.display = 'inline-flex';
        tipBtn.textContent = isZh
          ? '喜欢这个小工具·支持作者喝杯茶'
          : 'Helpful tool · Buy me a tea';
        tipBtn.onclick = openZhTipModal;
      } else if (!CONFIG.isXingzhe && CONFIG.buyMeCoffeeUrl) {
        tipBtn.style.display = 'inline-flex';
        tipBtn.textContent = isZh ? '☕ 请我喝杯咖啡' : '☕ Buy me a coffee';
        tipBtn.onclick = function () {
          window.open(CONFIG.buyMeCoffeeUrl, '_blank', 'noopener');
        };
      } else {
        tipBtn.style.display = 'none';
        tipBtn.onclick = null;
      }
    }
  }

  function openZhTipModal() {
    var modal = document.getElementById('zhTipModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'zhTipModal';
      modal.className = 'modal-mask';
      modal.innerHTML =
        '<div class="modal-box" style="max-width:380px;">' +
          '<div class="modal-title">🍵 喜欢这个小工具·支持作者喝杯茶</div>' +
          '<div class="modal-desc">所有核心功能完全免费且本地运行，感谢你的支持与鼓励！</div>' +
          '<div id="zhTipBody" style="display:grid;grid-template-columns:1fr;gap:10px;margin-bottom:14px;"></div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="btn-main" id="closeZhTipBtn">关闭</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);

      document.getElementById('closeZhTipBtn').onclick = function () {
        modal.classList.remove('show');
      };
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.remove('show');
      });
    }

    var bodyEl = document.getElementById('zhTipBody');
    var cards = [];
    if (CONFIG.wechatQrSrc) {
      cards.push(
        '<div style="background:var(--control-bg);border:1px solid var(--border);border-radius:12px;padding:10px;">' +
          '<div style="font-size:12px;font-weight:700;margin-bottom:6px;">微信赞赏 / 收款</div>' +
          '<img src="' + CONFIG.wechatQrSrc + '" alt="微信收款码" style="width:100%;max-height:160px;object-fit:contain;border-radius:8px;">' +
        '</div>'
      );
    }
    if (CONFIG.alipayQrSrc) {
      cards.push(
        '<div style="background:var(--control-bg);border:1px solid var(--border);border-radius:12px;padding:10px;">' +
          '<div style="font-size:12px;font-weight:700;margin-bottom:6px;">支付宝</div>' +
          '<img src="' + CONFIG.alipayQrSrc + '" alt="支付宝收款码" style="width:100%;max-height:160px;object-fit:contain;border-radius:8px;">' +
        '</div>'
      );
    }

    if (cards.length > 0) {
      bodyEl.style.gridTemplateColumns = cards.length === 1 ? '1fr' : '1fr 1fr';
      bodyEl.innerHTML = cards.join('');
    } else if (CONFIG.afdianUrl) {
      bodyEl.style.gridTemplateColumns = '1fr';
      bodyEl.innerHTML =
        '<p style="font-size:12.5px;color:var(--text-sub);margin-bottom:6px;">点击下方前往支持页面：</p>' +
        '<a class="btn-main" style="display:inline-block;text-decoration:none;" href="' + CONFIG.afdianUrl + '" target="_blank" rel="noopener">前往支持页 ↗</a>';
    } else {
      bodyEl.style.gridTemplateColumns = '1fr';
      bodyEl.innerHTML =
        '<p style="font-size:12.5px;color:var(--text-sub);">赞赏二维码正在整理中，欢迎先尽情使用全部功能！</p>';
    }

    modal.classList.add('show');
  }

  // 3. 微信内置浏览器顶部轻量引导条（支持随语言切换动态更新）
  function updateWechatGuideBannerText() {
    var textSpan = document.getElementById('wxGuideBannerText');
    if (!textSpan) return;
    var isZh = getCurrentLangSafe() === 'zh';
    textSpan.textContent = isZh
      ? '💡 微信内易被限制后台播放与下载，建议点击右上角「···」选择在默认浏览器中打开 ↗'
      : '💡 For uninterrupted background audio & offline install, tap "···" at top-right and open in your system browser ↗';
  }

  function initWechatGuideBanner() {
    var ua = (navigator && navigator.userAgent) ? navigator.userAgent.toLowerCase() : '';
    if (ua.indexOf('micromessenger') === -1) return;
    try {
      if (sessionStorage.getItem('echoflow_wx_tip_closed') === '1') return;
    } catch (e) {}

    if (document.getElementById('wxGuideBanner')) {
      updateWechatGuideBannerText();
      return;
    }

    var banner = document.createElement('div');
    banner.id = 'wxGuideBanner';
    banner.style.cssText =
      'background: var(--accent-light); border: 1px solid var(--accent); color: var(--text-main); ' +
      'border-radius: 12px; padding: 9px 12px; margin-bottom: 12px; font-size: 12px; line-height: 1.45; ' +
      'display: flex; align-items: center; justify-content: space-between; gap: 10px;';

    var textSpan = document.createElement('span');
    textSpan.id = 'wxGuideBannerText';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.style.cssText =
      'border: none; background: transparent; color: var(--text-sub); font-size: 18px; ' +
      'line-height: 1; cursor: pointer; padding: 0 4px; flex-shrink: 0;';
    closeBtn.onclick = function () {
      banner.remove();
      try {
        sessionStorage.setItem('echoflow_wx_tip_closed', '1');
      } catch (e) {}
    };

    banner.appendChild(textSpan);
    banner.appendChild(closeBtn);
    updateWechatGuideBannerText();

    var container = document.querySelector('.container');
    if (container && container.firstChild) {
      container.insertBefore(banner, container.firstChild);
    }
  }

  function syncAllSiteConfig() {
    syncSeoTags();
    renderFooterActions();
    updateWechatGuideBannerText();
  }

  window.EchoSiteConfig = CONFIG;
  window.syncEchoFlowFooter = syncAllSiteConfig;

  syncSeoTags();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      syncAllSiteConfig();
      initWechatGuideBanner();
    });
  } else {
    syncAllSiteConfig();
    initWechatGuideBanner();
  }
})();
