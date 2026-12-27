/* Browser / mobile WebView bridge for the shared renderer. */
(function () {
  'use strict';

  // Touch builds must not toggle playback when the user taps the picture; only controls do that.
  window.__GTV_TOUCH_CONTROLS_ONLY__ = true;

  const APP_INFO = {
    name: '环球视频伴侣',
    version: '1.0.0',
    packaged: false,
    platform: 'mobile-web',
    root: '',
    dataFile: 'data/channels.json',
    userData: '',
  };
  const noop = () => {};
  const unavailable = async () => ({ ok: false, error: '该功能不可用' });

  function chooseLocalVideo() {
    return new Promise(resolve => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'video/*,.mkv,.flv,.ts,.m3u8';
      input.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0';
      document.body.appendChild(input);
      let settled = false;
      const finish = value => {
        if (settled) return;
        settled = true;
        input.remove();
        resolve(value);
      };
      input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        if (!file) { finish(null); return; }
        finish({ url: URL.createObjectURL(file), name: file.name, path: file.name, type: file.type || '' });
      }, { once: true });
      input.addEventListener('cancel', () => finish(null), { once: true });
      input.click();
    });
  }

  window.tvBridge = {
    getAppInfo: async () => APP_INFO,
    loadCatalog: async () => {
      let fetchError = null;
      try {
        const response = await fetch('data/channels.json', { cache: 'no-store' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return await response.json();
      } catch (error) { fetchError = error; }
      // Android WebView loads the bundled app from file://; if local fetch is unavailable,
      // the same catalog is embedded as a plain script by the mobile build.
      if (window.__GTV_CATALOG__) return window.__GTV_CATALOG__;
      throw fetchError || new Error('catalog unavailable');
    },
    // Mobile browsers do not allow scripts to change Referer / User-Agent per request.
    setStreamHeaders: noop,
    openLocalVideo: chooseLocalVideo,
    openExternal: async url => {
      if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return false;
      if (location.protocol === 'file:' || /GTVAndroid\//i.test(navigator.userAgent)) location.href = url;
      else window.open(url, '_blank', 'noopener,noreferrer');
      return true;
    },
    openDataFolder: async () => '手机版不提供文件夹入口，请在系统浏览器设置中管理站点数据',
    writeClipboard: async text => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(String(text)); return true; }
      } catch {}
      return false;
    },
    getAdultStatus: async () => ({ configured: false, unlocked: false, seedAvailable: false }),
    setupAdultVault: unavailable,
    unlockAdultVault: unavailable,
    lockAdultVault: async () => ({ ok: true, status: { configured: false, unlocked: false, seedAvailable: false } }),
    minimize: noop,
    toggleMaximize: noop,
    closeWindow: noop,
    getWindowState: async () => ({ maximized: false }),
    onWindowState: callback => { try { callback({ maximized: false }); } catch {} return noop; },
  };

  // Offline shell / installable PWA. Plain LAN HTTP hosting still works, but service workers need HTTPS.
  const serviceWorkerOrigin = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
  if ('serviceWorker' in navigator && serviceWorkerOrigin) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(error => {
        console.warn('service worker registration skipped:', error && error.message);
      });
    });
  }
})();
