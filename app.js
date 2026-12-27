(function () {
  'use strict';

  const bridge = window.tvBridge;
  const touchControlsOnly = window.__GTV_TOUCH_CONTROLS_ONLY__ === true;
  const STORAGE_KEY = 'huanqiu.video.companion.v1';
  const $ = id => document.getElementById(id);

  const els = {
    video: $('video'),
    playerShell: $('playerShell'),
    playerOverlay: $('playerOverlay'),
    playIconUse: $('playIconUse'),
    volumeIconUse: $('volumeIconUse'),
    fullscreenIconUse: $('fullscreenIconUse'),
    btnPlay: $('btnPlay'),
    btnMute: $('btnMute'),
    btnRetry: $('btnRetry'),
    btnPip: $('btnPip'),
    btnFullscreen: $('btnFullscreen'),
    liveEdgeBtn: $('liveEdgeBtn'),
    volumeSlider: $('volumeSlider'),
    volumeGroup: $('volumeGroup'),
    qualityPill: $('qualityPill'),
    qualityMenu: $('qualityMenu'),
    audioMenu: $('audioMenu'),
    outputMenu: $('outputMenu'),
    btnAudioTrack: $('btnAudioTrack'),
    audioTrackLabel: $('audioTrackLabel'),
    btnOutputDevice: $('btnOutputDevice'),
    outputDeviceLabel: $('outputDeviceLabel'),
    localSeek: $('localSeek'),
    seekSlider: $('seekSlider'),
    btnSeekBack: $('btnSeekBack'),
    btnSeekForward: $('btnSeekForward'),
    seekCurrent: $('seekCurrent'),
    seekDuration: $('seekDuration'),
    onAirText: $('onAirText'),
    onAirPill: $('onAirPill'),
    bufferRing: $('bufferRing'),
    nowCardSlot: $('nowCardSlot'),
    upNextSlot: $('upNextSlot'),
    searchInput: $('searchInput'),
    searchClear: $('searchClear'),
    searchBox: $('searchBox'),
    countryChips: $('countryChips'),
    channelList: $('channelList'),
    categoryList: $('categoryList'),
    libraryTitleText: $('libraryTitleText'),
    libraryCount: $('libraryCount'),
    libraryFooterText: $('libraryFooterText'),
    libraryTitle: $('libraryTitle'),
    sortBtn: $('sortBtn'),
    headerClock: $('headerClock'),
    headerDate: $('headerDate'),
    pageEyebrow: $('pageEyebrow'),
    pageTitle: $('pageTitle'),
    pageSubtitle: $('pageSubtitle'),
    statChannels: $('statChannels'),
    statCountries: $('statCountries'),
    shuffleBtn: $('shuffleBtn'),
    settingsBtn: $('settingsBtn'),
    sourceStamp: $('sourceStamp'),
    localVideoBtn: $('localVideoBtn'),
    favoriteCount: $('favoriteCount'),
    recentCount: $('recentCount'),
    sidebarUpdated: $('sidebarUpdated'),
    stageFootnoteRight: $('stageFootnoteRight'),
    modalBackdrop: $('modalBackdrop'),
    modalCard: document.querySelector('.modal-card'),
    modalClose: $('modalClose'),
    modalDoneBtn: $('modalDoneBtn'),
    settingAutoplay: $('settingAutoplay'),
    settingRememberVolume: $('settingRememberVolume'),
    aboutStats: $('aboutStats'),
    versionNote: $('versionNote'),
    iptvLink: $('iptvLink'),
    openDataFolderBtn: $('openDataFolderBtn'),
    toast: $('toast'),
    winMinimize: $('winMinimize'),
    winMaximize: $('winMaximize'),
    winClose: $('winClose'),
    winMaxIcon: $('winMaxIcon'),
    appHeader: $('appHeader'),
    adultLockBtn: $('adultLockBtn'),
    adultVaultStatusText: $('adultVaultStatusText'),
    adultGateBackdrop: $('adultGateBackdrop'),
    adultGateCard: $('adultGateCard'),
    adultGateClose: $('adultGateClose'),
    adultGateForm: $('adultGateForm'),
    adultGateTitle: $('adultGateTitle'),
    adultGateLead: $('adultGateLead'),
    adultGateError: $('adultGateError'),
    adultGateSubmit: $('adultGateSubmit'),
    adultGateCancel: $('adultGateCancel'),
    adultSetupFields: $('adultSetupFields'),
    adultUnlockFields: $('adultUnlockFields'),
    adultPassword: $('adultPassword'),
    adultPasswordConfirm: $('adultPasswordConfirm'),
    adultUnlockPassword: $('adultUnlockPassword'),
  };

  const VIEW_META = {
    live: {
      eyebrow: 'LIVE TELEVISION',
      title: '直播电视',
      subtitle: '选一个频道，去世界的另一端看看。',
      libraryTitle: '全部频道',
      emptyTitle: '没有找到匹配的频道',
      emptyText: '换一个关键词，或清除国家与分类筛选再试试。',
      emptyIcon: 'search',
      emptyAction: 'clear',
      emptyButton: '清除筛选',
    },
    favorites: {
      eyebrow: 'MY FAVORITES',
      title: '我的收藏',
      subtitle: '把喜欢的频道留在手边，随时回到现场。',
      libraryTitle: '我的收藏',
      emptyTitle: '还没有收藏频道',
      emptyText: '遇到喜欢的频道，点一下爱心，之后就能从这里快速找到它。',
      emptyIcon: 'heart',
      emptyAction: 'discover',
      emptyButton: '去发现频道',
    },
    recent: {
      eyebrow: 'WATCH HISTORY',
      title: '最近观看',
      subtitle: '从上次停下的地方，继续看世界。',
      libraryTitle: '最近观看',
      emptyTitle: '还没有观看记录',
      emptyText: '播放任意一个频道后，它会出现在这里，方便你随时回看。',
      emptyIcon: 'clock',
      emptyAction: 'discover',
      emptyButton: '去发现频道',
    },
  };

  const QUALITY_TIERS = [
    { id: 'smooth', label: '流畅', desc: '省流量 · 更稳定', match: h => h > 0 && h < 650 },
    { id: 'hd', label: '高清', desc: '720P 级', match: h => h >= 650 && h < 900 },
    { id: 'fhd', label: '超清', desc: '1080P 级', match: h => h >= 900 && h < 1800 },
    { id: 'uhd', label: '4K', desc: '2160P 级', match: h => h >= 1800 },
  ];
  const QUALITY_PREF_IDS = new Set(['auto', ...QUALITY_TIERS.map(t => t.id)]);

  const state = {
    catalog: null,
    channels: [],
    channelMap: new Map(),
    categories: [],
    countries: [],
    view: 'live',
    category: 'all',
    country: 'all',
    search: '',
    sort: 'curated',
    activeChannelId: null,
    activeLocal: null,
    adultChannels: [],
    adultUnlocked: false,
    adultVault: { configured: false, unlocked: false, seedAvailable: false },
    adultGateMode: 'setup',
    adultBusy: false,
    streamIndex: 0,
    hls: null,
    sourceAttempt: 0,
    loadToken: 0,
    connectTimer: null,
    player: { status: 'idle', errorDetail: '' },
    favorites: new Set(),
    recents: [],
    settings: { autoplay: true, rememberVolume: true },
    volume: 0.72,
    muted: false,
    qualityPref: 'auto',
    qualityOptions: [],
    appliedQualityTier: 'auto',
    currentHlsLevel: null,
    audioTracks: [],
    audioAll: [],
    audioTrackPreference: -1,
    currentAudioIndex: -1,
    audioPrefLabel: null,
    outputPref: '',
    outputPrefLabel: null,
    outputDevices: [],
    systemDefaultOutputLabel: '',
    outputSupported: false,
    outputReady: false,
    outputApplying: false,
    outputError: '',
    outputRefreshTimer: null,
    lastChannelId: null,
    lastLiveChannelId: null,
    toastTimer: null,
    starterId: null,
    recentClicks: [],
    libraryFocusId: null,
    windowMaximized: false,
    ready: false,
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  }
  const escapeAttr = escapeHtml;
  const icon = (name, cls = 'icon') => `<svg class="${cls}"><use href="#i-${name}"></use></svg>`;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const normalize = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function showToast(message, ms = 2500) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    state.toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), ms);
  }

  function tickClock() {
    const now = new Date();
    els.headerClock.textContent = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
    const monthDay = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(now);
    const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'short' }).format(now);
    els.headerDate.textContent = `${monthDay} · ${weekday}`;
  }

  function relativeTime(timestamp) {
    const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
    if (seconds < 60) return '刚刚';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} 分钟前`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} 小时前`;
    return `${Math.floor(seconds / 86400)} 天前`;
  }

  function getChannel(id) { return id ? state.channelMap.get(id) : null; }
  function getActiveChannel() { return getChannel(state.activeChannelId); }
  function activeStream() {
    const channel = getActiveChannel();
    return channel ? channel.streams[state.streamIndex] || channel.streams[0] : null;
  }

  /* ───────────── Persistence ───────────── */
  function loadStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.favorites)) state.favorites = new Set(saved.favorites.filter(id => state.channelMap.has(id)));
      if (Array.isArray(saved.recents)) {
        state.recents = saved.recents
          .filter(r => r && state.channelMap.has(r.id))
          .map(r => ({ id: r.id, at: Number(r.at) || Date.now() }))
          .slice(0, 24);
      }
      if (saved.settings && typeof saved.settings === 'object') {
        state.settings.autoplay = saved.settings.autoplay !== false;
        state.settings.rememberVolume = saved.settings.rememberVolume !== false;
      }
      if (state.settings.rememberVolume && typeof saved.volume === 'number' && Number.isFinite(saved.volume)) {
        state.volume = clamp(saved.volume, 0, 1);
      }
      if (typeof saved.qualityPref === 'string' && QUALITY_PREF_IDS.has(saved.qualityPref)) {
        state.qualityPref = saved.qualityPref;
      }
      if (typeof saved.outputPref === 'string') {
        state.outputPref = saved.outputPref;
        state.outputPrefLabel = typeof saved.outputPrefLabel === 'string' ? saved.outputPrefLabel : null;
      }
      if (saved.lastChannelId && state.channelMap.has(saved.lastChannelId)) {
        state.lastChannelId = saved.lastChannelId;
        state.lastLiveChannelId = saved.lastChannelId;
      }
    } catch (error) {
      console.warn('读取本地偏好失败', error);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        favorites: [...state.favorites],
        recents: state.recents.slice(0, 24),
        settings: state.settings,
        volume: state.settings.rememberVolume ? state.volume : 0.72,
        qualityPref: state.qualityPref,
        outputPref: state.outputPref,
        outputPrefLabel: state.outputPrefLabel,
        lastChannelId: (() => {
          const active = getChannel(state.activeChannelId);
          return active && !active.isAdult ? active.id : (state.lastLiveChannelId || null);
        })(),
      }));
    } catch (error) {
      console.warn('保存本地偏好失败', error);
    }
  }

  /* ───────────── Selection logic ───────────── */
  function channelSearchText(channel) {
    return normalize([
      channel.name, channel.countryZh, channel.countryName, channel.categoryLabel,
      channel.languageZh, channel.languageName, channel.description,
      ...(channel.aliases || []),
    ].join(' '));
  }

  function getFilteredChannels(options = {}) {
    const { ignoreCategory = false, ignoreCountry = false, ignoreSearch = false, ignoreView = false } = options;
    const query = normalize(state.search).trim();
    const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
    const favoriteIds = state.favorites;
    const recentMap = new Map(state.recents.map(r => [r.id, r.at]));
    // 18+ channels live in a separately decrypted collection and are only reachable through the adult category, for this session.
    const adultZone = state.adultUnlocked && state.view === 'live' && state.category === 'adult';
    const source = adultZone ? state.adultChannels : state.channels;
    let list = source.filter(channel => {
      if (!ignoreView) {
        if (state.view === 'favorites' && !favoriteIds.has(channel.id)) return false;
        if (state.view === 'recent' && !recentMap.has(channel.id)) return false;
      }
      if (!ignoreCategory && state.category !== 'all' && channel.category !== state.category) return false;
      if (!ignoreCountry && state.country !== 'all' && channel.country !== state.country) return false;
      if (!ignoreSearch && tokens.length) {
        const haystack = channelSearchText(channel);
        if (!tokens.every(token => haystack.includes(token))) return false;
      }
      return true;
    });
    if (state.sort === 'az') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
    } else if (!ignoreView && state.view === 'recent') {
      list = [...list].sort((a, b) => (recentMap.get(b.id) || 0) - (recentMap.get(a.id) || 0));
    } else {
      list = [...list].sort((a, b) => a.order - b.order);
    }
    return list;
  }

  function getAdjacentChannelId(direction, excludeActive = false) {
    const list = getFilteredChannels();
    const pool = excludeActive ? list.filter(c => c.id !== state.activeChannelId) : list;
    if (!pool.length) {
      if (excludeActive) {
        const all = state.channels.filter(c => c.id !== state.activeChannelId);
        return all.length ? all[0].id : null;
      }
      return null;
    }
    if (excludeActive) {
      const currentIdx = list.findIndex(c => c.id === state.activeChannelId);
      if (currentIdx >= 0) {
        for (let i = 1; i <= list.length; i++) {
          const candidate = list[(currentIdx + i) % list.length];
          if (candidate.id !== state.activeChannelId) return candidate.id;
        }
      }
      return pool[0].id;
    }
    let idx = list.findIndex(c => c.id === state.activeChannelId);
    if (idx < 0) idx = direction > 0 ? -1 : 0;
    return list[(idx + direction + list.length) % list.length].id;
  }

  /* ───────────── Rendering: chrome and navigation ───────────── */
  function syncNav() {
    document.querySelectorAll('.nav-item').forEach(button => {
      const active = button.dataset.view === state.view;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-current', active ? 'page' : 'false');
    });
    els.favoriteCount.textContent = String(state.favorites.size);
    els.recentCount.textContent = String(state.recents.length);
  }

  function buildCategories() {
    const all = `<button class="category-item" type="button" role="listitem" data-category="all">
      <span class="cat-dot cat-all"></span><span class="cat-name">全部频道</span><span class="cat-count">${state.channels.length}</span>
    </button>`;
    const items = state.categories.map(cat => {
      const isAdult = cat.id === 'adult';
      return `
      <button class="category-item" type="button" role="listitem" data-category="${escapeAttr(cat.id)}" style="--a:${cat.accent[0]};--b:${cat.accentAlt}" title="${isAdult ? (state.adultUnlocked ? '成人专区 · 本次运行已解锁' : '成人专区 · 本地密码保护，首次使用需设置密码') : escapeAttr(cat.label + '频道')}">
        <span class="cat-dot" style="--a:${cat.accent[0]};--b:${cat.accentAlt}"></span>
        <span class="cat-name">${escapeHtml(cat.label)}</span>${isAdult ? '<span class="adult-pill">18+</span>' : ''}<span class="cat-count">${cat.count}</span>
      </button>`;
    }).join('');
    els.categoryList.innerHTML = all + items;
    syncCategoryActive();
  }

  function syncCategoryActive() {
    els.categoryList.querySelectorAll('.category-item').forEach(button => {
      const active = button.dataset.category === state.category;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (button.dataset.category === 'adult') {
        button.title = state.adultUnlocked ? '成人专区 · 本次运行已解锁' : '成人专区 · 本地密码保护，首次使用需设置密码';
      }
    });
  }

  function renderChrome() {
    const meta = VIEW_META[state.view] || VIEW_META.live;
    const adultZone = state.view === 'live' && state.category === 'adult';
    if (adultZone) {
      els.pageEyebrow.innerHTML = '<span class="eyebrow-line"></span>ADULTS ONLY · 18+ · ENCRYPTED';
      els.pageTitle.textContent = '成人专区';
      els.pageSubtitle.textContent = state.adultUnlocked ? '本地密码已验证 · 不记录历史与收藏' : '仅限成年人';
      els.libraryTitleText.textContent = '成人专区 · 18+';
    } else {
      els.pageEyebrow.innerHTML = `<span class="eyebrow-line"></span>${meta.eyebrow}`;
      els.pageTitle.textContent = meta.title;
      els.pageSubtitle.textContent = meta.subtitle;
      els.libraryTitleText.textContent = meta.libraryTitle;
    }
    els.statChannels.textContent = String(state.catalog?.meta?.validatedCount ?? state.channels.length);
    els.statCountries.textContent = String(state.catalog?.meta?.countryCount ?? state.countries.length);
    els.sidebarUpdated.textContent = `更新于 ${state.catalog?.meta?.displayDate || '—'}`;
    els.stageFootnoteRight.textContent = `目录更新 ${state.catalog?.meta?.displayDate || '—'} · ${state.catalog?.meta?.streamCount ?? 0} 条线路`;
    els.adultLockBtn.hidden = !state.adultUnlocked;
    els.sortBtn.classList.toggle('is-alt', state.sort === 'az');
    els.sortBtn.title = state.sort === 'az' ? '当前：名称排序，点击恢复推荐排序' : '当前：推荐排序，点击切换为名称排序';
    syncNav();
    syncCategoryActive();
  }

  /* ───────────── Rendering: filters and library ───────────── */
  function renderCountryChips(scrollActive = false) {
    const base = getFilteredChannels({ ignoreCountry: true });
    const counts = new Map();
    for (const channel of base) counts.set(channel.country, (counts.get(channel.country) || 0) + 1);
    const previousScroll = els.countryChips.scrollLeft;
    let html = `<button class="country-chip ${state.country === 'all' ? 'is-active' : ''}" type="button" data-country="all" title="全部国家和地区">
      <span class="chip-icon">${icon('globe')}</span><span>全部地区</span><small>${base.length}</small>
    </button>`;
    const list = state.countries
      .filter(country => (counts.get(country.code) || 0) > 0 || country.code === state.country)
      .sort((a, b) => (counts.get(b.code) || 0) - (counts.get(a.code) || 0) || a.nameZh.localeCompare(b.nameZh, 'zh-CN'));
    for (const country of list) {
      const count = counts.get(country.code) || 0;
      html += `<button class="country-chip ${state.country === country.code ? 'is-active' : ''}" type="button" data-country="${escapeAttr(country.code)}" title="${escapeAttr(country.nameZh)} · ${count} 个频道">
        <img src="${escapeAttr(country.flag)}" alt="" draggable="false"><span>${escapeHtml(country.nameZh)}</span><small>${count}</small>
      </button>`;
    }
    els.countryChips.innerHTML = html;
    els.countryChips.scrollLeft = previousScroll;
    if (scrollActive) {
      requestAnimationFrame(() => {
        const active = els.countryChips.querySelector('.country-chip.is-active');
        if (active) {
          // Scroll only this horizontal strip. scrollIntoView can also move the page body on phones.
          const strip = els.countryChips.getBoundingClientRect();
          const chip = active.getBoundingClientRect();
          els.countryChips.scrollLeft += chip.left - strip.left - (strip.width - chip.width) / 2;
        }
      });
    }
  }

  function logoMarkup(channel) {
    if (!channel.logo) return `<span class="logo-monogram">${escapeHtml(channel.initials)}</span>`;
    return `<img src="${escapeAttr(channel.logo)}" alt="" draggable="false" data-logo><span class="logo-monogram" hidden>${escapeHtml(channel.initials)}</span>`;
  }
  function logoStyle(channel) { return `style="--a:${channel.accent[0]};--b:${channel.accent[1]}"`; }

  function renderLibrary() {
    const list = getFilteredChannels();
    const adultZone = state.adultUnlocked && state.view === 'live' && state.category === 'adult';
    state.libraryFocusId = state.activeChannelId;
    els.libraryCount.textContent = String(list.length);
    const meta = VIEW_META[state.view] || VIEW_META.live;
    if (!list.length) {
      const isDiscovery = state.view !== 'live' && state.view !== 'favorites' && state.view !== 'recent';
      void isDiscovery;
      let action = meta.emptyAction;
      if ((state.view === 'favorites' && state.favorites.size > 0) || (state.view === 'recent' && state.recents.length > 0)) action = 'clear';
      const title = state.view === 'favorites' && state.favorites.size > 0 ? '当前筛选下没有收藏频道' : (state.view === 'recent' && state.recents.length > 0 ? '当前筛选下没有观看记录' : meta.emptyTitle);
      const text = action === 'clear' && meta.emptyAction !== 'clear' ? '清除分类、国家或搜索条件，再看看全部内容。' : meta.emptyText;
      const buttonLabel = action === 'discover' ? '去发现频道' : '清除筛选';
      els.channelList.innerHTML = `<div class="list-empty">
        <div class="list-empty-icon">${icon(meta.emptyIcon)}</div>
        <strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p>
        <button type="button" data-empty-action="${action}">${buttonLabel}</button>
      </div>`;
    } else {
      const recentMap = new Map(state.recents.map(r => [r.id, r.at]));
      els.channelList.innerHTML = list.map(channel => {
        const isActive = channel.id === state.activeChannelId;
        const isFav = state.favorites.has(channel.id);
        const paused = isActive && state.player.status !== 'playing';
        const parts = channel.isAdult ? [channel.countryZh, '成人 · 18+', channel.languageZh] : [channel.countryZh, channel.categoryLabel, channel.languageZh];
        if (!channel.isAdult && state.view === 'recent' && recentMap.has(channel.id)) parts.push(relativeTime(recentMap.get(channel.id)));
        const metaHtml = parts.map(escapeHtml).join('<span class="row-dot">·</span>');
        const nameTag = channel.isAdult ? '<span class="row-age-tag">18+</span>' : (channel.featuredRank ? '<span class="row-pick">精选</span>' : '');
        const actions = channel.isAdult
          ? `<span class="row-age-lock" title="成人专区不记录收藏与观看历史">${icon('lock')}</span>`
          : `<span class="eq-bars" aria-hidden="true"><i></i><i></i><i></i></span>
             <button class="row-fav${isFav ? ' is-fav' : ''}" type="button" data-favorite-id="${escapeAttr(channel.id)}" aria-label="${isFav ? '取消收藏' : '收藏'} ${escapeAttr(channel.name)}" title="${isFav ? '取消收藏' : '收藏'}">${icon(isFav ? 'heart-fill' : 'heart')}</button>`;
        return `<div class="channel-row${isActive ? ' is-active' : ''}${paused ? ' is-paused' : ''}${channel.isAdult ? ' is-adult-row' : ''}" role="option" tabindex="0" aria-selected="${isActive ? 'true' : 'false'}" data-channel-id="${escapeAttr(channel.id)}" title="${escapeAttr(`${channel.name} · ${channel.countryZh} · ${channel.categoryLabel}`)}">
          <span class="row-logo" ${logoStyle(channel)}>${logoMarkup(channel)}</span>
          <span class="row-main">
            <span class="row-name"><span class="row-name-text">${escapeHtml(channel.name)}</span>${nameTag}</span>
            <span class="row-meta"><img src="${escapeAttr(channel.flag)}" alt="" draggable="false">${metaHtml}</span>
          </span>
          <span class="row-actions">${actions}</span>
        </div>`;
      }).join('');
    }
    const total = state.channels.length;
    const streamCount = state.catalog?.meta?.streamCount ?? 0;
    const filteredHint = list.length !== total || state.view !== 'live' || state.category !== 'all' || state.country !== 'all' || state.search.trim();
    els.libraryFooterText.textContent = adultZone
      ? '成人专区 · 仅限 18+ · 不记录历史与收藏 · 点击频道播放'
      : (filteredHint ? `当前显示 ${list.length} 个频道 · 点击即可换台` : `${total} 个频道 · ${streamCount} 条已校验线路 · 点击即可换台`);
    const activeRow = els.channelList.querySelector('.channel-row.is-active');
    if (state.libraryFocusId && activeRow && !state.libraryScrolled) {
      // Keep the active channel visible without stealing scroll on every search keystroke.
    }
  }

  /* ───────────── Rendering: now playing and recommendations ───────────── */
  function chipTitle(stream, index) {
    let host = '';
    try { host = new URL(stream.url).hostname; } catch {}
    const notes = Array.isArray(stream.notes) && stream.notes.length ? ` · ${stream.notes.join(' / ')}` : '';
    return `线路 ${index + 1} · ${stream.quality}${notes}${host ? ' · ' + host : ''} · 已通过分片校验`;
  }

  function renderNowCard() {
    const channel = getActiveChannel();
    const local = state.activeLocal;
    if (!channel && !local) {
      els.nowCardSlot.innerHTML = `<div class="now-card panel now-card-empty">
        <div class="now-copy"><div class="now-eyebrow">READY WHEN YOU ARE</div><h2 class="now-title">选一个频道，开始看世界</h2><p class="now-desc">从右侧节目单挑选频道，点击即可播放。公开直播源失效时会自动尝试备用线路。</p></div>
      </div>`;
      return;
    }
    if (local) {
      els.nowCardSlot.innerHTML = `<div class="now-card panel">
        <div class="now-logo" style="--a:#ffb169;--b:#f25d9e"><span class="logo-monogram">本地</span></div>
        <div class="now-copy">
          <div class="now-eyebrow">${icon('film')}<span>本地视频</span><span class="sep">·</span><span>离线播放</span></div>
          <h2 class="now-title" title="${escapeAttr(local.name)}">${escapeHtml(local.name)}</h2>
          <p class="now-desc">由内置播放器直接播放本机文件，不经过网络，也不会离开你的电脑。</p>
        </div>
        <div class="now-side"><button type="button" data-action="back-to-live" title="返回直播电视">${icon('tv')}<span>返回直播</span></button></div>
        <div class="source-row"><span class="source-label">本地来源</span><span class="source-chip is-active"><span class="chip-dot"></span>内置播放器</span><span class="source-note">仅在本机播放</span></div>
      </div>`;
      return;
    }
    const isFav = state.favorites.has(channel.id);
    const chips = channel.streams.map((stream, index) => `
      <button class="source-chip${index === state.streamIndex ? ' is-active' : ''}" type="button" data-action="source" data-source-index="${index}" title="${escapeAttr(chipTitle(stream, index))}">
        <span class="chip-dot"></span><span>${index === 0 ? '主线路' : (index === 1 ? '备用线路' : `备用线路 ${index}`)}</span><span class="chip-flag">${escapeHtml(stream.quality)}</span>
      </button>`).join('');
    const note = channel.isAdult ? '本次解锁有效 · 不记录历史' : (channel.streams.length > 1 ? `${channel.streams.length} 条线路 · 失败自动切换` : '公开直播线路');
    const pickBadge = channel.isAdult ? '<span class="pick-badge adult-badge">18+ 加密专区</span>' : (channel.featuredRank ? '<span class="pick-badge">编辑精选</span>' : '');
    const sideMarkup = channel.isAdult
      ? '<span class="adult-age-tag" title="成人专区不记录收藏与观看历史">仅限 18+</span>'
      : `<button class="fav-btn${isFav ? ' is-fav' : ''}" type="button" data-action="favorite" aria-pressed="${isFav ? 'true' : 'false'}" title="${isFav ? '取消收藏' : '收藏频道'}">${icon(isFav ? 'heart-fill' : 'heart')}<span>${isFav ? '已收藏' : '收藏'}</span></button>
         ${channel.website ? `<button type="button" data-action="website" title="在浏览器打开频道官网">${icon('external')}<span>官网</span></button>` : ''}`;
    els.nowCardSlot.innerHTML = `<div class="now-card panel">
      <div class="now-logo" ${logoStyle(channel)}>${logoMarkup(channel)}</div>
      <div class="now-copy">
        <div class="now-eyebrow">
          <img src="${escapeAttr(channel.flag)}" alt="" draggable="false"><span>${escapeHtml(channel.countryZh)}</span><span class="sep">·</span><span>${escapeHtml(channel.categoryLabel)}</span><span class="sep">·</span><span>${escapeHtml(channel.languageZh)}</span>
          ${pickBadge}
        </div>
        <h2 class="now-title" title="${escapeAttr(channel.name)}">${escapeHtml(channel.name)}</h2>
        <p class="now-desc">${escapeHtml(channel.description)}</p>
      </div>
      <div class="now-side">${sideMarkup}</div>
      <div class="source-row"><span class="source-label">直播线路</span>${chips}<span class="source-note">${escapeHtml(note)}</span></div>
    </div>`;
  }

  function renderRecs() {
    if (!state.channels.length) { els.upNextSlot.innerHTML = ''; return; }
    if (state.adultUnlocked && state.view === 'live' && state.category === 'adult') {
      els.upNextSlot.innerHTML = `<div class="up-next">
        <div class="section-heading"><h3>隐私保护</h3><span>仅本次解锁有效</span></div>
        <div class="adult-privacy-note">${icon('shield')}<div><strong>成人专区独立于默认首页与观看记录。</strong>不会出现在搜索、收藏或最近观看中；切换到其他分类、点击锁定或退出应用后，成人频道会停止播放并重新上锁。</div></div>
      </div>`;
      return;
    }
    const active = getActiveChannel();
    let picks;
    if (!active) {
      picks = state.channels.filter(c => c.featuredRank).sort((a, b) => a.featuredRank - b.featuredRank).slice(0, 3);
    } else {
      const pool = state.channels.filter(c => c.id !== active.id);
      const score = c => (c.category === active.category ? 42 : 0) + (c.country === active.country ? 7 : 0) + (c.featuredRank ? 28 - c.featuredRank : 0) - c.order * 0.08;
      picks = pool.sort((a, b) => score(b) - score(a)).slice(0, 3);
    }
    const hint = active ? `更多${active.categoryLabel}与世界精选` : '编辑精选 · 从这些频道开始';
    els.upNextSlot.innerHTML = `<div class="up-next">
      <div class="section-heading"><h3>接着看</h3><span>${escapeHtml(hint)}</span></div>
      <div class="rec-grid">${picks.map(c => `
        <button class="rec-card" type="button" data-channel-id="${escapeAttr(c.id)}" title="播放 ${escapeAttr(c.name)}">
          <span class="rec-logo" ${logoStyle(c)}>${logoMarkup(c)}</span>
          <span class="rec-copy"><span class="rec-name">${escapeHtml(c.name)}</span><span class="rec-meta"><img src="${escapeAttr(c.flag)}" alt="" draggable="false">${escapeHtml(c.countryZh)} · ${escapeHtml(c.categoryLabel)}</span></span>
          ${icon('chevron-right', 'icon rec-arrow')}
        </button>`).join('')}</div>
    </div>`;
  }

  /* ───────────── Quality and audio track menus ───────────── */
  function tierForHeight(height) {
    return QUALITY_TIERS.find(tier => tier.match(Number(height) || 0)) || null;
  }

  function closeQualityMenu() {
    els.qualityMenu.hidden = true;
    els.qualityPill.setAttribute('aria-expanded', 'false');
  }

  function closeAudioMenu() {
    els.audioMenu.hidden = true;
    els.btnAudioTrack.setAttribute('aria-expanded', 'false');
  }

  function closeOutputMenu() {
    els.outputMenu.hidden = true;
    els.btnOutputDevice.setAttribute('aria-expanded', 'false');
  }

  function updateQualityPill() {
    let text = '--';
    if (state.activeLocal) text = '本地';
    else if (getActiveChannel()) {
      const height = Number(state.currentHlsLevel?.height) || 0;
      if (height > 0) {
        const actualTier = tierForHeight(height);
        let prefix;
        if (state.appliedQualityTier === 'auto') prefix = '自动';
        else if (actualTier && actualTier.id === state.appliedQualityTier) prefix = actualTier.label;
        else prefix = '切换中';
        text = `${prefix} · ${height}P`;
      } else {
        const metaQuality = activeStream()?.quality;
        text = metaQuality && metaQuality !== '自动' ? metaQuality : '自动';
      }
    }
    els.qualityPill.textContent = text;
    els.qualityPill.title = state.activeLocal ? '本地视频使用文件原始清晰度' : '选择清晰度（流畅 / 高清 / 超清 / 4K）';
    els.qualityPill.setAttribute('aria-label', `清晰度：${text}，点击选择`);
  }

  function buildQualityOptions(hls) {
    const levels = (hls.levels || []).map((level, index) => ({ index, height: Number(level.height) || 0, bitrate: Number(level.bitrate) || 0 })).filter(level => level.height > 0);
    const options = [];
    for (const tier of QUALITY_TIERS) {
      const matching = levels.filter(level => tier.match(level.height)).sort((a, b) => a.height - b.height || a.bitrate - b.bitrate);
      if (!matching.length) continue;
      const pick = tier.id === 'smooth' ? matching[0] : matching[matching.length - 1];
      options.push({ id: tier.id, label: tier.label, desc: tier.desc, height: pick.height, levelIndex: pick.index, bitrate: pick.bitrate });
    }
    // A single quality tier gives no meaningful choice — keep only automatic mode.
    state.qualityOptions = options.length > 1 ? options : [];
  }

  function applyQualityPreference() {
    const hls = state.hls;
    if (!hls) { state.appliedQualityTier = 'auto'; updateQualityPill(); return; }
    if (state.qualityPref === 'auto' || !state.qualityOptions.some(option => option.id === state.qualityPref)) {
      if (state.qualityPref !== 'auto') { state.qualityPref = 'auto'; saveState(); }
      state.appliedQualityTier = 'auto';
      try { hls.currentLevel = -1; } catch (error) { console.warn('设置自动清晰度失败', error); }
    } else {
      const option = state.qualityOptions.find(item => item.id === state.qualityPref);
      state.appliedQualityTier = option.id;
      try { hls.currentLevel = option.levelIndex; } catch (error) { console.warn('设置清晰度失败', error); }
    }
    updateQualityPill();
  }

  function renderQualityMenu() {
    const currentHeight = Number(state.currentHlsLevel?.height) || 0;
    let html = `<div class="quality-menu-title"><span>画质</span><span>${state.qualityOptions.length ? state.qualityOptions.length + ' 档' : 'AUTO'}</span></div>`;
    if (state.activeLocal) {
      html += '<div class="quality-empty">本地视频使用文件自身的原始清晰度，无法在线切换。</div>';
    } else if (!getActiveChannel()) {
      html += '<div class="quality-empty">请先从节目单选择一个直播频道。</div>';
    } else if (!state.hls) {
      html += '<div class="quality-empty">正在连接直播信号，清晰度选项会在接入后出现。</div>';
    } else if (!state.qualityOptions.length) {
      html += '<div class="quality-empty">当前线路只提供单一清晰度，暂时没有可切换的画质档位。</div>';
    } else {
      const autoActive = state.appliedQualityTier === 'auto';
      html += `<button class="quality-item${autoActive ? ' is-active' : ''}" type="button" role="menuitemradio" aria-checked="${autoActive ? 'true' : 'false'}" data-quality-tier="auto"><span class="quality-check">${icon('check')}</span><span class="quality-copy"><span class="quality-name">自动</span><span class="quality-desc">按当前网络自动选择</span></span><span class="quality-px">${currentHeight ? currentHeight + 'P' : 'AUTO'}</span></button>`;
      for (const option of state.qualityOptions) {
        const active = state.appliedQualityTier === option.id;
        html += `<button class="quality-item${active ? ' is-active' : ''}" type="button" role="menuitemradio" aria-checked="${active ? 'true' : 'false'}" data-quality-tier="${escapeAttr(option.id)}"><span class="quality-check">${icon('check')}</span><span class="quality-copy"><span class="quality-name">${escapeHtml(option.label)}</span><span class="quality-desc">${escapeHtml(option.desc)}</span></span><span class="quality-px">${option.height}P</span></button>`;
      }
    }
    els.qualityMenu.innerHTML = html;
  }

  function toggleQualityMenu() {
    const wasOpen = !els.qualityMenu.hidden;
    closeAudioMenu();
    closeOutputMenu();
    if (wasOpen) { closeQualityMenu(); return; }
    renderQualityMenu();
    els.qualityMenu.hidden = false;
    els.qualityPill.setAttribute('aria-expanded', 'true');
  }

  function setQualityTier(tierId) {
    const hls = state.hls;
    if (!hls) { showToast('请先播放一个直播频道，再选择清晰度'); closeQualityMenu(); return; }
    if (tierId === 'auto') {
      state.qualityPref = 'auto';
      state.appliedQualityTier = 'auto';
      try { hls.currentLevel = -1; } catch (error) { console.warn(error); }
      saveState();
      updateQualityPill();
      closeQualityMenu();
      showToast('已切换为自动清晰度', 1600);
      return;
    }
    const option = state.qualityOptions.find(item => item.id === tierId);
    if (!option) { showToast('当前线路没有这个清晰度档位'); return; }
    state.qualityPref = tierId;
    state.appliedQualityTier = tierId;
    try { hls.currentLevel = option.levelIndex; } catch (error) { console.warn('切换清晰度失败', error); showToast('清晰度切换失败，请重试'); return; }
    saveState();
    updateQualityPill();
    closeQualityMenu();
    showToast(`已切换清晰度 · ${option.label} ${option.height}P`, 1700);
  }

  function audioLanguageName(lang) {
    const value = String(lang || '').toLowerCase();
    if (value === 'zh' || value.startsWith('zh-cn') || value.startsWith('cmn')) return '中文';
    if (value === 'yue' || value.startsWith('zh-hk') || value.startsWith('zh-yue')) return '粤语';
    if (value.startsWith('en')) return '英语';
    if (value.startsWith('ja')) return '日语';
    if (value.startsWith('ko')) return '韩语';
    if (value.startsWith('fr')) return '法语';
    if (value.startsWith('de')) return '德语';
    if (value.startsWith('es')) return '西班牙语';
    if (value.startsWith('pt')) return '葡萄牙语';
    if (value.startsWith('ar')) return '阿拉伯语';
    if (value.startsWith('it')) return '意大利语';
    if (value.startsWith('ru')) return '俄语';
    return value ? value.toUpperCase() : '';
  }

  function audioTrackLabel(track, ordinal) {
    const langRaw = String(track.lang || track.language || '').trim();
    const lang = langRaw.toLowerCase();
    const name = String(track.name || '').trim();
    const langName = audioLanguageName(langRaw);
    if (/^ch\d+$/i.test(name) || /^ch\d+$/i.test(langRaw)) return `${(name || langRaw).toUpperCase()} 声道`;
    if (/^main$/i.test(name)) return `${langName || '默认'}主音轨`;
    if (/^sub$/i.test(name)) return `${langName || '备用'}副音轨`;
    if (!name || /^alternate audio$/i.test(name) || /^audio$/i.test(name)) return langName ? `${langName}音轨` : `音轨 ${ordinal + 1}`;
    if (langName && name.toLowerCase() !== langName.toLowerCase()) return `${name} · ${langName}`;
    return name || langName || `音轨 ${ordinal + 1}`;
  }

  function buildAudioTracks(hls) {
    const all = (hls.audioTracks || []).map((track, index) => {
      const raw = { index, name: track.name || '', lang: track.lang || track.language || '', default: !!track.default };
      return { ...raw, label: audioTrackLabel(raw, index) };
    });
    state.audioAll = all;
    const seen = new Set();
    const unique = [];
    for (const track of all) {
      if (seen.has(track.label)) continue;
      seen.add(track.label);
      unique.push({ index: track.index, label: track.label, lang: track.lang, name: track.name });
    }
    state.audioTracks = unique;
    if (state.audioTrackPreference >= 0) {
      let preferred = all.find(track => track.index === state.audioTrackPreference);
      if (!preferred && state.audioPrefLabel) preferred = all.find(track => track.label === state.audioPrefLabel);
      if (preferred) {
        state.audioTrackPreference = preferred.index;
        state.audioPrefLabel = preferred.label;
      } else {
        state.audioTrackPreference = -1;
        state.audioPrefLabel = null;
      }
    }
    state.currentAudioIndex = Number.isInteger(hls.audioTrack) ? hls.audioTrack : -1;
    updateAudioButton();
    if (!els.audioMenu.hidden) renderAudioMenu();
  }

  function updateAudioButton() {
    let label = '音轨';
    if (state.activeLocal) label = '原始音轨';
    else if (getActiveChannel()) {
      if (state.audioAll.length > 1) {
        const current = state.audioAll.find(track => track.index === state.currentAudioIndex) || state.audioAll[0];
        label = current ? current.label : '自动音轨';
      } else if (state.audioAll.length === 1) label = '单音轨';
      else label = state.hls ? '单音轨' : '音轨';
    }
    els.audioTrackLabel.textContent = label;
    els.btnAudioTrack.title = state.activeLocal ? '本地视频使用文件原始片源声道' : (state.audioAll.length > 1 ? '选择片源声道（语言 / 声道）' : '片源声道（当前线路仅一条）');
    els.btnAudioTrack.setAttribute('aria-label', `片源声道：${label}，点击选择`);
  }

  function renderAudioMenu() {
    let html = `<div class="quality-menu-title"><span>片源声道</span><span>${state.audioAll.length ? state.audioAll.length + ' 条' : '—'}</span></div>`;
    if (state.activeLocal) {
      html += '<div class="quality-empty">本地视频使用文件自身的原始音轨。</div>';
    } else if (!getActiveChannel()) {
      html += '<div class="quality-empty">请先从节目单选择一个直播频道。</div>';
    } else if (!state.hls) {
      html += '<div class="quality-empty">正在连接直播信号，音轨列表会在接入后出现。</div>';
    } else if (state.audioAll.length <= 1) {
      html += '<div class="quality-empty">当前片源仅提供一条声道，暂时没有可切换的片源声道。</div>';
    } else {
      const autoActive = state.audioTrackPreference < 0;
      const current = state.audioAll.find(track => track.index === state.currentAudioIndex) || state.audioAll[0];
      html += `<button class="quality-item${autoActive ? ' is-active' : ''}" type="button" role="menuitemradio" aria-checked="${autoActive ? 'true' : 'false'}" data-audio-index="auto"><span class="quality-check">${icon('check')}</span><span class="quality-copy"><span class="quality-name">自动（源默认）</span><span class="quality-desc">跟随当前线路默认声道</span></span><span class="quality-px">${escapeHtml(current?.label || '')}</span></button>`;
      for (const track of state.audioTracks) {
        const active = state.audioTrackPreference === track.index;
        const langLabel = audioLanguageName(track.lang);
        const desc = langLabel ? langLabel + ' · 第 ' + (track.index + 1) + ' 条音频通道' : '第 ' + (track.index + 1) + ' 条音频通道';
        html += `<button class="quality-item${active ? ' is-active' : ''}" type="button" role="menuitemradio" aria-checked="${active ? 'true' : 'false'}" data-audio-index="${track.index}"><span class="quality-check">${icon('check')}</span><span class="quality-copy"><span class="quality-name">${escapeHtml(track.label)}</span><span class="quality-desc">${escapeHtml(desc)}</span></span><span class="quality-px">#${track.index + 1}</span></button>`;
      }
    }
    els.audioMenu.innerHTML = html;
  }

  function toggleAudioMenu() {
    const wasOpen = !els.audioMenu.hidden;
    closeQualityMenu();
    closeOutputMenu();
    if (wasOpen) { closeAudioMenu(); return; }
    renderAudioMenu();
    els.audioMenu.hidden = false;
    els.btnAudioTrack.setAttribute('aria-expanded', 'true');
  }

  function setAudioTrack(value) {
    const hls = state.hls;
    if (!hls || !Array.isArray(hls.audioTracks) || !hls.audioTracks.length) { showToast('当前线路暂无可用音轨'); closeAudioMenu(); return; }
    if (value === 'auto') {
      let defaultIndex = hls.audioTracks.findIndex(track => track.default);
      if (defaultIndex < 0) defaultIndex = 0;
      try { hls.audioTrack = defaultIndex; } catch (error) { console.warn(error); showToast('恢复自动音轨失败'); return; }
      state.audioTrackPreference = -1;
      state.audioPrefLabel = null;
      state.currentAudioIndex = defaultIndex;
      updateAudioButton();
      closeAudioMenu();
      showToast('已恢复自动音轨', 1600);
      return;
    }
    const index = Number(value);
    if (!Number.isInteger(index) || index < 0 || index >= hls.audioTracks.length) { showToast('这个音轨当前不可用'); return; }
    try { hls.audioTrack = index; } catch (error) { console.warn('切换音轨失败', error); showToast('切换音轨失败，请重试'); return; }
    const selected = state.audioAll.find(track => track.index === index);
    state.audioTrackPreference = index;
    state.audioPrefLabel = selected?.label || null;
    state.currentAudioIndex = index;
    updateAudioButton();
    closeAudioMenu();
    showToast(`已切换音轨 · ${selected?.label || `音轨 ${index + 1}`}`, 1700);
  }

  /* ───────────── Sound output device menu ───────────── */
  let outputRefreshPromise = null;

  function outputLabelParts(label) {
    const raw = String(label || '').trim();
    const match = raw.match(/^(.*?)\s*[（(]([^()（）]+)[)）]\s*$/);
    if (!match) return { name: raw || '声音输出设备', desc: '' };
    return { name: match[1].trim() || raw, desc: match[2].trim() };
  }

  function cleanDefaultOutputLabel(label) {
    return String(label || '').replace(/^(Default|Communications|默认|通信)\s*[-–—:：]\s*/i, '').trim();
  }

  function updateOutputButton() {
    let text = '输出 · 系统默认';
    let label = '声音输出：跟随系统默认';
    if (!state.outputSupported && state.outputReady) text = '输出 · 不支持';
    else if (state.outputApplying) text = '正在切换输出…';
    else if (state.outputPref) {
      const device = state.outputDevices.find(item => item.deviceId === state.outputPref);
      const name = device?.name || state.outputPrefLabel || '已选设备';
      text = `输出 · ${name}`;
      label = `声音输出：${device?.label || state.outputPrefLabel || name}，点击切换`;
    } else if (state.systemDefaultOutputLabel) {
      label = `声音输出：跟随系统默认（${state.systemDefaultOutputLabel}），点击切换`;
    }
    els.outputDeviceLabel.textContent = text;
    els.btnOutputDevice.title = state.outputSupported || !state.outputReady
      ? `${label}（选择喇叭 / 声音输出设备）`
      : '当前系统不支持在应用内切换声音输出设备';
    els.btnOutputDevice.setAttribute('aria-label', label + '，点击选择输出设备');
  }

  function renderOutputMenu() {
    let html = `<div class="quality-menu-title"><span>声音输出设备</span><span>${state.outputReady ? state.outputDevices.length + ' 个' : '检测中'}</span></div>`;
    if (!state.outputSupported && state.outputReady) {
      html += '<div class="quality-empty">当前系统或此 Electron 版本不支持在应用内切换输出设备。请在 Windows 声音设置里选择默认播放设备。</div>';
    } else if (!state.outputReady) {
      html += '<div class="quality-empty">正在读取 Windows 声音输出设备…</div>';
    } else if (!state.outputDevices.length) {
      html += '<div class="quality-empty">没有检测到可用的声音输出设备。请确认 Windows 已启用扬声器或耳机，然后重新打开此菜单。</div>';
    } else {
      const autoActive = !state.outputPref;
      const defaultDesc = state.systemDefaultOutputLabel ? `当前默认：${state.systemDefaultOutputLabel}` : '跟随 Windows 的默认播放设备';
      html += `<button class="quality-item${autoActive ? ' is-active' : ''}" type="button" role="menuitemradio" aria-checked="${autoActive ? 'true' : 'false'}" data-output-device-id=""><span class="quality-check">${icon('check')}</span><span class="quality-copy"><span class="quality-name">跟随系统默认</span><span class="quality-desc">${escapeHtml(defaultDesc)}</span></span><span class="quality-px">AUTO</span></button>`;
      state.outputDevices.forEach((device, index) => {
        const active = state.outputPref === device.deviceId;
        const desc = device.desc || '系统声音输出设备';
        html += `<button class="quality-item${active ? ' is-active' : ''}" type="button" role="menuitemradio" aria-checked="${active ? 'true' : 'false'}" data-output-device-id="${escapeAttr(device.deviceId)}"><span class="quality-check">${icon('check')}</span><span class="quality-copy"><span class="quality-name">${escapeHtml(device.name)}</span><span class="quality-desc">${escapeHtml(desc)}</span></span><span class="quality-px">#${index + 1}</span></button>`;
      });
      html += '<div class="output-menu-note">选择后立即生效并自动记住。它只决定本播放器的声音从哪个喇叭输出，不会更改 Windows 系统的默认设备。</div>';
    }
    if (state.outputError) html += `<div class="quality-empty">最近一次切换失败：${escapeHtml(state.outputError)}</div>`;
    els.outputMenu.innerHTML = html;
  }

  function toggleOutputMenu() {
    const wasOpen = !els.outputMenu.hidden;
    closeQualityMenu();
    closeAudioMenu();
    if (wasOpen) { closeOutputMenu(); return; }
    renderOutputMenu();
    els.outputMenu.hidden = false;
    els.btnOutputDevice.setAttribute('aria-expanded', 'true');
    refreshAudioOutputs({ silentFallback: true });
  }

  async function applyOutputPreference(deviceId, options = {}) {
    if (!state.outputSupported || typeof els.video.setSinkId !== 'function') return false;
    const target = String(deviceId || '');
    if (target && !state.outputDevices.some(item => item.deviceId === target)) {
      if (!options.quiet) showToast('这个声音输出设备已不可用');
      return false;
    }
    state.outputApplying = true;
    state.outputError = '';
    updateOutputButton();
    if (!els.outputMenu.hidden) renderOutputMenu();
    try {
      const result = els.video.setSinkId(target);
      if (result && typeof result.then === 'function') await result;
      state.outputPref = target;
      state.outputPrefLabel = target ? (state.outputDevices.find(item => item.deviceId === target)?.label || null) : null;
      saveState();
      if (!options.quiet) {
        const device = target ? state.outputDevices.find(item => item.deviceId === target) : null;
        closeOutputMenu();
        showToast(target ? `声音输出已切换到 · ${device?.name || '已选设备'}` : '声音输出已恢复为跟随系统默认', 2200);
      }
      return true;
    } catch (error) {
      state.outputError = error?.message || String(error);
      console.warn('切换声音输出设备失败', error);
      if (!options.quiet) showToast('切换声音输出设备失败：' + (error?.message || error), 3000);
      return false;
    } finally {
      state.outputApplying = false;
      updateOutputButton();
      if (!els.outputMenu.hidden) renderOutputMenu();
    }
  }

  async function setOutputDevice(deviceId) {
    if (!state.outputSupported) {
      showToast(state.outputReady ? '当前系统不支持在应用内切换输出设备' : '正在读取声音输出设备，请稍后再试');
      return false;
    }
    const target = String(deviceId || '');
    if (target && !state.outputDevices.some(item => item.deviceId === target)) {
      showToast('这个声音输出设备已不可用');
      scheduleOutputRefresh();
      return false;
    }
    return await applyOutputPreference(target);
  }

  function scheduleOutputRefresh() {
    if (state.outputRefreshTimer) clearTimeout(state.outputRefreshTimer);
    state.outputRefreshTimer = setTimeout(() => {
      state.outputRefreshTimer = null;
      refreshAudioOutputs();
    }, 300);
  }

  async function refreshAudioOutputs(options = {}) {
    if (outputRefreshPromise) return outputRefreshPromise;
    outputRefreshPromise = (async () => {
      const mediaDevices = navigator.mediaDevices;
      const supported = !!(mediaDevices && typeof mediaDevices.enumerateDevices === 'function' && typeof els.video.setSinkId === 'function');
      state.outputSupported = supported;
      if (!supported) {
        state.outputReady = true;
        state.outputError = '';
        updateOutputButton();
        if (!els.outputMenu.hidden) renderOutputMenu();
        return false;
      }
      state.outputReady = false;
      updateOutputButton();
      if (!els.outputMenu.hidden) renderOutputMenu();
      try {
        const all = await mediaDevices.enumerateDevices();
        const outputs = all.filter(item => item.kind === 'audiooutput');
        const defaultDevice = outputs.find(item => item.deviceId === 'default');
        state.systemDefaultOutputLabel = cleanDefaultOutputLabel(defaultDevice?.label || '');
        const collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' });
        state.outputDevices = outputs
          .filter(item => item.deviceId && item.deviceId !== 'default' && item.deviceId !== 'communications')
          .map((item, index) => {
            const parsed = outputLabelParts(item.label || `声音输出设备 ${index + 1}`);
            return { deviceId: item.deviceId, label: item.label || parsed.name, name: parsed.name, desc: parsed.desc };
          })
          .sort((a, b) => {
            // Match the Windows "声音" dialog ordering: Playback pairs first, then other endpoints.
            const aPlayback = /^Playback\b/i.test(a.name);
            const bPlayback = /^Playback\b/i.test(b.name);
            if (aPlayback !== bPlayback) return aPlayback ? -1 : 1;
            return collator.compare(a.name, b.name);
          });
        state.outputReady = true;
        state.outputError = '';
        if (state.outputPref && !state.outputDevices.some(item => item.deviceId === state.outputPref)) {
          const missingLabel = state.outputPrefLabel || '';
          state.outputPref = '';
          state.outputPrefLabel = null;
          saveState();
          await applyOutputPreference('', { quiet: true });
          if (!options.silentFallback) showToast(`原声音输出设备不可用，已恢复跟随系统默认${missingLabel ? '（' + missingLabel + '）' : ''}`, 2400);
        } else if (state.outputPref && els.video.sinkId !== state.outputPref) {
          await applyOutputPreference(state.outputPref, { quiet: true });
        }
        return true;
      } catch (error) {
        state.outputReady = true;
        state.outputError = error?.message || String(error);
        console.warn('读取声音输出设备失败', error);
        return false;
      } finally {
        updateOutputButton();
        if (!els.outputMenu.hidden) renderOutputMenu();
      }
    })();
    try {
      return await outputRefreshPromise;
    } finally {
      outputRefreshPromise = null;
    }
  }

  function resetQualityAndAudioState() {
    state.currentHlsLevel = null;
    state.qualityOptions = [];
    state.appliedQualityTier = 'auto';
    state.audioTracks = [];
    state.audioAll = [];
    state.audioTrackPreference = -1;
    state.currentAudioIndex = -1;
    state.audioPrefLabel = null;
    closeQualityMenu();
    closeAudioMenu();
    closeOutputMenu();
    updateQualityPill();
    updateAudioButton();
  }

  /* ───────────── Player state and overlays ───────────── */
  function overlayMarkup() {
    const channel = getActiveChannel();
    const local = state.activeLocal;
    const status = state.player.status;
    const name = local ? local.name : channel?.name || '';
    if (status === 'loading') {
      if (!channel) {
        return `<div class="overlay-loading"><div class="overlay-logo" style="--a:#ffb169;--b:#f25d9e"><span class="logo-monogram">本地</span></div><h3 class="overlay-title">正在载入本地视频</h3><p class="overlay-text">${escapeHtml(name)}</p></div>`;
      }
      return `<div class="overlay-loading"><div class="overlay-logo" ${logoStyle(channel)}>${logoMarkup(channel)}</div><h3 class="overlay-title">正在接入直播信号</h3><p class="overlay-text">${escapeHtml(name)} · 正在连接公开直播源，请稍候…</p></div>`;
    }
    if (status === 'error') {
      const detail = state.player.errorDetail || '线路没有响应，可能是源站维护或当前网络受限。';
      return `<div class="overlay-error"><div class="overlay-symbol">${icon('alert')}</div><h3 class="overlay-title">信号暂时不可用</h3><p class="overlay-text">${escapeHtml(detail)}</p><div class="overlay-actions"><button class="overlay-btn primary" type="button" data-action="retry">${icon('refresh')}重试当前频道</button><button class="overlay-btn" type="button" data-action="next">换一个频道</button></div></div>`;
    }
    if (status === 'paused') {
      return `<button class="overlay-play-big" type="button" data-action="resume" aria-label="继续播放">${icon('play')}</button><h3 class="overlay-title">${local ? '已暂停 · 点击继续播放' : '已暂停 · 点击继续直播'}</h3><p class="overlay-text">${escapeHtml(name)}</p>`;
    }
    if (status === 'ended') {
      return `<button class="overlay-play-big" type="button" data-action="resume" aria-label="重新播放">${icon('replay')}</button><h3 class="overlay-title">播放结束</h3><p class="overlay-text">${escapeHtml(name)}${local ? ' · 点击重新播放' : ''}</p>`;
    }
    if (status === 'idle') {
      if (!channel && !local) return `<div class="overlay-smallline">SELECT A CHANNEL</div><h3 class="overlay-title">从节目单里选一个频道</h3><p class="overlay-text">世界各地的新闻、电影、音乐和自然风光，正在直播。</p>`;
      return `<button class="overlay-play-big" type="button" data-action="resume" aria-label="播放">${icon('play')}</button><h3 class="overlay-title">点击播放</h3><p class="overlay-text">${escapeHtml(name)}${local ? '' : ' · 公开直播信号'}</p>`;
    }
    return '';
  }

  function renderPlayerMeta() {
    const channel = getActiveChannel();
    const local = state.activeLocal;
    const status = state.player.status;
    els.localSeek.hidden = !local;
    els.playerShell.classList.toggle('is-local', !!local);
    if (local) updateLocalSeekUi();
    if (channel) {
      const prefix = status === 'error' ? '信号中断' : status === 'loading' ? '正在连接' : status === 'paused' ? '已暂停' : status === 'idle' ? '准备播放' : '正在直播';
      els.onAirText.textContent = `${prefix} · ${channel.name}`;
      els.onAirPill.classList.toggle('is-dim', status === 'paused' || status === 'idle' || status === 'error');
    } else if (local) {
      const prefix = status === 'loading' ? '正在载入' : status === 'paused' ? '已暂停' : status === 'ended' ? '播放结束' : status === 'error' ? '无法播放' : status === 'idle' ? '准备播放' : '本地播放';
      els.onAirText.textContent = `${prefix} · ${local.name}`;
      els.onAirPill.classList.toggle('is-dim', status === 'paused' || status === 'idle' || status === 'error' || status === 'ended');
    } else {
      els.onAirText.textContent = '等待选台';
      els.onAirPill.classList.add('is-dim');
    }
    updateQualityPill();
    updateAudioButton();
    const publicSignalText = $('publicSignalText');
    const publicSignalIcon = $('publicSignalIcon');
    if (publicSignalText) publicSignalText.textContent = local ? '本地文件' : '公开信号';
    if (publicSignalIcon) publicSignalIcon.setAttribute('href', local ? '#i-film' : '#i-globe');
    document.title = channel ? `${channel.name} · 环球视频伴侣` : local ? `${local.name} · 环球视频伴侣` : '环球视频伴侣';
  }

  function syncPausedRows() {
    els.channelList.querySelectorAll('.channel-row').forEach(row => {
      if (row.classList.contains('is-active')) row.classList.toggle('is-paused', state.player.status !== 'playing');
    });
  }

  function setPlayerState(status, options = {}) {
    state.player.status = status;
    if (status === 'error') state.player.errorDetail = options.errorDetail || '';
    els.playerShell.dataset.state = status;
    if (status !== 'playing' && status !== 'loading') els.playerShell.classList.remove('is-buffering');
    if (status === 'playing') {
      els.playerOverlay.hidden = true;
      els.playerOverlay.innerHTML = '';
    } else {
      els.playerOverlay.hidden = false;
      els.playerOverlay.innerHTML = overlayMarkup();
    }
    els.playIconUse.setAttribute('href', status === 'playing' ? '#i-pause' : '#i-play');
    els.btnPlay.setAttribute('aria-label', status === 'playing' ? '暂停' : '播放');
    els.btnPlay.title = status === 'playing' ? '暂停（空格）' : '播放（空格）';
    syncPausedRows();
    renderPlayerMeta();
  }

  /* ───────────── Volume ───────────── */
  function updateVolumeUI() {
    const value = Math.round((state.muted ? 0 : state.volume) * 100);
    els.volumeSlider.value = String(value);
    els.volumeSlider.style.setProperty('--vol', value + '%');
    els.volumeIconUse.setAttribute('href', (state.muted || state.volume <= 0.001) ? '#i-volume-mute' : '#i-volume-high');
    els.btnMute.setAttribute('aria-label', state.muted || state.volume <= 0.001 ? '取消静音' : '静音');
    els.btnMute.title = state.muted ? '取消静音（M）' : '静音（M）';
  }

  function applyAudioStateToVideo() {
    try {
      els.video.volume = clamp(state.volume, 0, 1);
      els.video.muted = !!state.muted;
    } catch {}
    updateVolumeUI();
  }

  function setVolume(nextVolume) {
    state.volume = clamp(Number(nextVolume), 0, 1);
    if (state.volume > 0) { state.muted = false; els.video.muted = false; }
    els.video.volume = state.volume;
    if (state.volume === 0) { state.muted = true; els.video.muted = true; }
    updateVolumeUI();
    saveState();
  }

  function adjustVolume(delta) {
    setVolume(state.volume + delta);
  }

  function toggleMute() {
    state.muted = !state.muted;
    els.video.muted = state.muted;
    updateVolumeUI();
  }

  /* ───────────── Playback core ───────────── */
  function destroyHls() {
    if (state.connectTimer) { clearTimeout(state.connectTimer); state.connectTimer = null; }
    if (state.hls) {
      try { state.hls.destroy(); } catch (error) { console.warn('hls destroy', error); }
      state.hls = null;
    }
  }

  function resetVideoElement() {
    try { els.video.pause(); } catch {}
    els.video.removeAttribute('src');
    try { els.video.load(); } catch {}
    els.playerShell.classList.remove('is-buffering');
  }

  function failCurrentSource(attempt, reason) {
    if (attempt !== state.sourceAttempt) return;
    const channel = getActiveChannel();
    if (!channel) return;
    if (state.connectTimer) { clearTimeout(state.connectTimer); state.connectTimer = null; }
    const nextIndex = state.streamIndex + 1;
    if (nextIndex < channel.streams.length) {
      showToast('当前线路未响应，正在切换备用线路…', 2200);
      startStream(nextIndex);
      return;
    }
    destroyHls();
    resetVideoElement();
    state.streamIndex = 0;
    renderNowCard();
    setPlayerState('error', { errorDetail: `当前频道的 ${channel.streams.length} 条线路均未连接成功。可能是源站临时维护、播出调整，或该频道限制了当前地区的访问。` });
    console.warn('全部线路连接失败', channel.id, reason);
  }

  function startStream(index) {
    const channel = getActiveChannel();
    if (!channel) return;
    const idx = clamp(Number(index) || 0, 0, channel.streams.length - 1);
    const stream = channel.streams[idx];
    if (!stream) return;
    const token = state.loadToken;
    const attempt = ++state.sourceAttempt;
    state.streamIndex = idx;
    if (state.connectTimer) { clearTimeout(state.connectTimer); state.connectTimer = null; }
    destroyHls();
    state.activeLocal = null;
    resetQualityAndAudioState();
    setPlayerState('loading');
    renderNowCard();
    resetVideoElement();
    applyAudioStateToVideo();
    bridge.setStreamHeaders(stream.headers || {});
    console.info('[play]', channel.id, 'stream', idx, stream.quality, stream.url);

    const HlsClass = window.Hls;
    const nativeHls = els.video.canPlayType('application/vnd.apple.mpegurl');
    if (!HlsClass || !HlsClass.isSupported()) {
      if (nativeHls) {
        els.video.src = stream.url;
        try { const p = els.video.play(); if (p && p.catch) p.catch(() => { if (attempt === state.sourceAttempt) setPlayerState('paused'); }); } catch { failCurrentSource(attempt, 'native play failed'); }
        state.connectTimer = setTimeout(() => { if (attempt === state.sourceAttempt && state.player.status === 'loading') failCurrentSource(attempt, 'connect timeout'); }, 22000);
        return;
      }
      failCurrentSource(attempt, 'HLS unsupported');
      return;
    }

    const hls = new HlsClass({
      enableWorker: true,
      // Skip hls.js's startup bandwidth test (which downloads an extra fragment first).
      // Start playing from the first ABR estimate and let normal ABR adapt afterwards.
      testBandwidth: false,
      startLevel: -1,
      lowLatencyMode: false,
      backBufferLength: 30,
      maxBufferLength: 32,
      maxMaxBufferLength: 60,
      liveSyncDurationCount: 3,
      liveMaxLatencyDurationCount: 7,
      manifestLoadingTimeOut: 15000,
      manifestLoadingMaxRetry: 2,
      manifestLoadingRetryDelay: 700,
      levelLoadingTimeOut: 15000,
      levelLoadingMaxRetry: 2,
      levelLoadingRetryDelay: 700,
      fragLoadingTimeOut: 25000,
      fragLoadingMaxRetry: 2,
      fragLoadingRetryDelay: 700,
      startFragPrefetch: true,
      capLevelToPlayerSize: false,
      autoStartLoad: true,
    });
    state.hls = hls;
    let mediaRecoveryCount = 0;

    hls.on(HlsClass.Events.MANIFEST_PARSED, () => {
      if (attempt !== state.sourceAttempt) return;
      if (state.connectTimer) { clearTimeout(state.connectTimer); state.connectTimer = null; }
      buildQualityOptions(hls);
      applyQualityPreference();
      buildAudioTracks(hls);
      if (state.player.status === 'loading') {
        try {
          const playPromise = els.video.play();
          if (playPromise && playPromise.catch) {
            playPromise.catch(error => {
              if (attempt !== state.sourceAttempt) return;
              if (error && error.name === 'NotAllowedError') setPlayerState('paused');
              else console.warn('播放未开始', error && error.name, error && error.message, 'readyState', els.video.readyState, 'networkState', els.video.networkState);
            });
          }
        } catch (error) {
          failCurrentSource(attempt, error);
        }
      }
    });
    hls.on(HlsClass.Events.LEVEL_SWITCHED, (_event, data) => {
      if (attempt !== state.sourceAttempt) return;
      const level = hls.levels && hls.levels[data.level];
      if (level) {
        state.currentHlsLevel = { height: Number(level.height) || 0, bitrate: Number(level.bitrate) || 0 };
        updateQualityPill();
      }
    });
    if (HlsClass.Events.AUDIO_TRACK_SWITCHED) {
      hls.on(HlsClass.Events.AUDIO_TRACK_SWITCHED, () => {
        if (attempt !== state.sourceAttempt) return;
        state.currentAudioIndex = Number.isInteger(hls.audioTrack) ? hls.audioTrack : -1;
        updateAudioButton();
      });
    }
    if (HlsClass.Events.AUDIO_TRACKS_UPDATED) {
      hls.on(HlsClass.Events.AUDIO_TRACKS_UPDATED, () => {
        if (attempt !== state.sourceAttempt) return;
        buildAudioTracks(hls);
        if (!state.audioMenu.hidden) renderAudioMenu();
      });
    }
    hls.on(HlsClass.Events.ERROR, (_event, data) => {
      if (attempt !== state.sourceAttempt || !data.fatal) return;
      console.warn('HLS fatal', channel.id, data.type, data.details, data.error || '');
      if (data.type === HlsClass.ErrorTypes.MEDIA_ERROR && mediaRecoveryCount < 1) {
        mediaRecoveryCount++;
        try { hls.recoverMediaError(); return; } catch {}
      }
      failCurrentSource(attempt, `${data.type}:${data.details}`);
    });

    try {
      hls.loadSource(stream.url);
      hls.attachMedia(els.video);
    } catch (error) {
      failCurrentSource(attempt, error);
      return;
    }
    state.connectTimer = setTimeout(() => {
      if (attempt === state.sourceAttempt && state.player.status === 'loading') {
        failCurrentSource(attempt, 'connect timeout');
      }
    }, 22000);
  }

  function clearActiveChannel() {
    state.activeChannelId = null;
    state.streamIndex = 0;
  }

  function selectChannel(id, options = {}) {
    const channel = getChannel(id);
    if (!channel) return false;
    if (channel.isAdult && !(state.adultUnlocked && state.view === 'live' && state.category === 'adult')) return false;
    const autoplay = options.autoplay !== false;
    state.loadToken += 1;
    state.sourceAttempt += 1;
    destroyHls();
    state.activeLocal = null;
    state.activeChannelId = id;
    state.streamIndex = 0;
    resetQualityAndAudioState();
    if (!channel.isAdult) {
      state.lastChannelId = id;
      state.lastLiveChannelId = id;
    }
    // A channel is only logged to recent history after its first frame is actually playing.
    setPlayerState(autoplay ? 'loading' : 'idle');
    resetVideoElement();
    applyAudioStateToVideo();
    bridge.setStreamHeaders({});
    renderNowCard();
    renderRecs();
    renderLibrary();
    saveState();
    requestAnimationFrame(() => {
      const activeRow = els.channelList.querySelector('.channel-row.is-active');
      if (activeRow) {
        // Keep the active row in view without letting the document jump to the list on a phone.
        const listRect = els.channelList.getBoundingClientRect();
        const rowRect = activeRow.getBoundingClientRect();
        if (rowRect.top < listRect.top) els.channelList.scrollTop -= listRect.top - rowRect.top + 8;
        else if (rowRect.bottom > listRect.bottom) els.channelList.scrollTop += rowRect.bottom - listRect.bottom + 8;
      }
    });
    if (autoplay) startStream(0); else renderPlayerMeta();
    return true;
  }

  async function retryCurrent() {
    const channel = getActiveChannel();
    if (state.activeLocal) {
      beginLocalPlayback(state.activeLocal);
      return;
    }
    if (!channel) {
      if (state.starterId) selectChannel(state.starterId);
      return;
    }
    if (els.video.readyState >= 2 && state.player.status === 'paused') {
      resumePlayback();
      return;
    }
    state.loadToken += 1;
    state.sourceAttempt += 1;
    destroyHls();
    setPlayerState('loading');
    renderNowCard();
    resetVideoElement();
    applyAudioStateToVideo();
    bridge.setStreamHeaders(channel.streams[0]?.headers || {});
    renderPlayerMeta();
    startStream(0);
    showToast('正在重新连接当前频道…', 1600);
  }

  function seekToLiveEdge() {
    if (!getActiveChannel() || state.activeLocal) return false;
    const seekable = els.video.seekable;
    if (!seekable || !seekable.length) return false;
    try {
      const end = seekable.end(seekable.length - 1);
      if (Number.isFinite(end) && end > 0) {
        els.video.currentTime = Math.max(0, end - 0.35);
        return true;
      }
    } catch {}
    return false;
  }

  function resumePlayback() {
    const channel = getActiveChannel();
    if (!channel && !state.activeLocal) return;
    if (!channel) {
      // Local video: rewind after end and play.
      if (state.player.status === 'ended') { try { els.video.currentTime = 0; } catch {} }
      attemptLocalPlay();
      return;
    }
    if (state.player.status === 'ended') {
      // Live TV does not normally end, but treat it as a fresh tune-in.
      state.loadToken += 1; state.sourceAttempt += 1; destroyHls(); setPlayerState('loading'); resetVideoElement(); startStream(0); return;
    }
    if (els.video.readyState === 0 && !state.hls) {
      state.loadToken += 1; state.sourceAttempt += 1; setPlayerState('loading'); startStream(0); return;
    }
    if (state.player.status === 'paused') seekToLiveEdge();
    try {
      const p = els.video.play();
      if (p && p.catch) p.catch(error => {
        if (error && error.name === 'NotAllowedError') setPlayerState('paused');
        else console.warn('resume failed', error);
      });
    } catch (error) { failToPaused('resume'); }
  }

  function failToPaused(reason) { console.warn('播放未开始', reason); setPlayerState('paused'); }

  function togglePlay() {
    const status = state.player.status;
    if (!getActiveChannel() && !state.activeLocal) return;
    if (status === 'error') { retryCurrent(); return; }
    if (status === 'idle' || (status === 'ended' && !state.activeLocal)) { resumePlayback(); return; }
    if (status === 'playing') {
      try { els.video.pause(); } catch {}
      setPlayerState('paused');
      return;
    }
    if (status === 'paused' || status === 'ended') { resumePlayback(); }
  }

  const onVideoPlaying = () => {
    if (!getActiveChannel() && !state.activeLocal) return;
    if (state.connectTimer) { clearTimeout(state.connectTimer); state.connectTimer = null; }
    els.playerShell.classList.remove('is-buffering');
    if (state.player.status !== 'playing') setPlayerState('playing');
    else els.playerOverlay.hidden = true;
    const channel = getActiveChannel();
    if (channel) markPlayed(channel.id);
  };
  const onVideoPause = () => {
    if (state.activeLocal && state.player.status === 'playing') setPlayerState('paused');
    else if (!state.activeLocal && state.player.status === 'playing') setPlayerState('paused');
  };
  const onVideoWaiting = () => {
    if (state.player.status === 'playing') els.playerShell.classList.add('is-buffering');
  };
  const onVideoCanPlay = () => { els.playerShell.classList.remove('is-buffering'); };
  const onVideoEnded = () => {
    if (!state.activeLocal && !getActiveChannel()) return;
    setPlayerState('ended');
  };
  const onVideoError = () => {
    if (state.player.status === 'loading' || state.player.status === 'playing') {
      if (state.activeLocal) {
        destroyHls();
        setPlayerState('error', { errorDetail: '无法播放这个本地视频。它可能使用了不受支持的编码格式，请尝试 MP4（H.264/AAC）或 WebM 文件。' });
      } else if (!state.hls) {
        setPlayerState('error', { errorDetail: '浏览器媒体组件未能解码当前直播流，请点击重试或切换其他频道。' });
      }
    }
  };

  function markPlayed(id) {
    if (!id || !state.channelMap.has(id)) return;
    if (state.channelMap.get(id)?.isAdult) return; // 18+ zone is intentionally excluded from watch history.
    if (state.recents[0]?.id === id) return;
    state.recents = [{ id, at: Date.now() }, ...state.recents.filter(r => r.id !== id)].slice(0, 24);
    saveState();
    syncNav();
    if (state.view === 'recent') {
      renderCountryChips();
      renderLibrary();
    }
  }

  /* ───────────── Local video ───────────── */
  function formatPlaybackTime(value) {
    const total = Math.max(0, Math.floor(Number(value) || 0));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  function localDuration() {
    const duration = Number(els.video.duration);
    return Number.isFinite(duration) && duration > 0 ? duration : 0;
  }

  function updateLocalSeekUi() {
    if (!state.activeLocal) {
      els.localSeek.hidden = true;
      return;
    }
    const duration = localDuration();
    const current = duration ? clamp(Number(els.video.currentTime) || 0, 0, duration) : 0;
    const fraction = duration ? current / duration : 0;
    els.localSeek.hidden = false;
    els.seekSlider.disabled = !duration;
    els.seekSlider.value = String(Math.round(fraction * 1000));
    els.seekSlider.style.setProperty('--seek', (fraction * 100).toFixed(2) + '%');
    els.seekCurrent.textContent = formatPlaybackTime(current);
    els.seekDuration.textContent = duration ? formatPlaybackTime(duration) : '--:--';
    els.seekSlider.setAttribute('aria-valuetext', duration ? `${formatPlaybackTime(current)} / ${formatPlaybackTime(duration)}` : '视频时长未知');
  }

  function seekLocalTo(targetSeconds) {
    if (!state.activeLocal) return false;
    const duration = localDuration();
    if (!duration) return false;
    const target = clamp(Number(targetSeconds) || 0, 0, Math.max(0, duration - 0.05));
    try { els.video.currentTime = target; } catch { return false; }
    if (state.player.status === 'ended') setPlayerState('paused');
    updateLocalSeekUi();
    return true;
  }

  function seekLocalBy(deltaSeconds) {
    if (!state.activeLocal) return false;
    const changed = seekLocalTo(els.video.currentTime + deltaSeconds);
    if (changed) showToast(`${deltaSeconds < 0 ? '已后退' : '已前进'} ${Math.abs(Math.round(deltaSeconds))} 秒`, 900);
    return changed;
  }

  function onLocalSeekInput() {
    if (!state.activeLocal) return;
    const duration = localDuration();
    if (!duration) return;
    const fraction = clamp(Number(els.seekSlider.value) / 1000, 0, 1);
    seekLocalTo(fraction * duration);
  }

  function attemptLocalPlay() {
    try {
      const p = els.video.play();
      if (p && p.catch) p.catch(error => {
        console.warn('local play failed', error);
        if (error && error.name === 'NotAllowedError') setPlayerState('paused');
        else setPlayerState('error', { errorDetail: '无法播放这个本地视频。请确认文件没有损坏，或尝试 MP4（H.264/AAC）/ WebM 格式。' });
      });
    } catch (error) {
      setPlayerState('error', { errorDetail: String(error && error.message || error) });
    }
  }

  function beginLocalPlayback(media) {
    state.loadToken += 1;
    state.sourceAttempt += 1;
    destroyHls();
    state.activeChannelId = null;
    state.activeLocal = media;
    resetQualityAndAudioState();
    setPlayerState('loading');
    resetVideoElement();
    bridge.setStreamHeaders({});
    applyAudioStateToVideo();
    els.video.src = media.url;
    try { els.video.load(); } catch {}
    renderNowCard();
    renderRecs();
    renderLibrary();
    attemptLocalPlay();
  }

  async function openLocalVideo() {
    if (!bridge.openLocalVideo) return;
    try {
      const media = await bridge.openLocalVideo();
      if (!media) return;
      state.view = 'live';
      state.category = 'all';
      state.country = 'all';
      state.search = '';
      els.searchInput.value = '';
      els.searchClear.hidden = true;
      renderChrome();
      renderCountryChips();
      beginLocalPlayback(media);
      showToast('正在使用内置播放器打开本地视频', 1800);
    } catch (error) {
      showToast('无法打开文件选择器：' + (error.message || error), 3500);
    }
  }

  function backToLive() {
    state.view = 'live';
    state.category = 'all';
    state.country = 'all';
    state.search = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    renderChrome();
    renderCountryChips();
    renderLibrary();
    const id = state.lastLiveChannelId || state.starterId || state.channels[0]?.id;
    if (id) selectChannel(id);
  }

  /* ───────────── Adult zone: password-gated local vault ───────────── */
  function stopPlaybackToIdle() {
    const hadContent = !!(state.activeChannelId || state.activeLocal || state.hls);
    state.loadToken += 1;
    state.sourceAttempt += 1;
    destroyHls();
    state.activeChannelId = null;
    state.activeLocal = null;
    state.streamIndex = 0;
    resetQualityAndAudioState();
    resetVideoElement();
    bridge.setStreamHeaders({});
    if (hadContent || state.player.status !== 'idle') {
      setPlayerState('idle');
      renderNowCard();
      renderRecs();
      renderLibrary();
      saveState();
    }
  }

  function mergeAdultCountries(channels) {
    const known = new Set(state.countries.map(c => c.code));
    for (const channel of channels) {
      if (known.has(channel.country)) continue;
      state.countries.push({
        code: channel.country,
        iso2: channel.country === 'UK' ? 'gb' : channel.country.toLowerCase(),
        nameZh: channel.countryZh,
        name: channel.countryName,
        flag: channel.flag,
        count: 0,
      });
      known.add(channel.country);
    }
  }

  function updateAdultVaultStatusText() {
    if (!els.adultVaultStatusText) return;
    const status = state.adultVault || {};
    let text;
    if (status.configured) {
      if (state.adultUnlocked) text = '本地密码已设置，成人专区在本次运行中已解锁。';
      else if (status.seedAvailable) text = '本地密码已设置，检测到新的成人频道目录；输入密码解锁后会自动载入。';
      else text = '本地密码已设置，成人专区当前处于锁定状态。';
    }
    else if (status.seedAvailable) text = '尚未设置密码，首次进入成人专区时需设置本地密码。';
    else text = '尚未设置本地密码，且未找到成人频道数据。';
    els.adultVaultStatusText.textContent = text;
  }

  function resetAdultGateForm() {
    els.adultPassword.value = '';
    els.adultPasswordConfirm.value = '';
    els.adultUnlockPassword.value = '';
    els.adultGateError.hidden = true;
    els.adultGateError.textContent = '';
  }

  function showAdultGateError(message) {
    els.adultGateError.textContent = message;
    els.adultGateError.hidden = false;
  }

  async function openAdultGate() {
    if (state.adultUnlocked) { enterAdultZone(); return; }
    let status;
    try { status = await bridge.getAdultStatus(); }
    catch (error) { showToast('无法读取成人专区状态，请重试'); return; }
    state.adultVault = status;
    updateAdultVaultStatusText();
    if (!status.configured && !status.seedAvailable) {
      showToast('未找到成人频道数据，请使用完整安装包重新安装。', 3600);
      return;
    }
    resetAdultGateForm();
    state.adultGateMode = status.configured ? 'unlock' : 'setup';
    const isUnlock = state.adultGateMode === 'unlock';
    els.adultSetupFields.hidden = isUnlock;
    els.adultUnlockFields.hidden = !isUnlock;
    els.adultGateTitle.textContent = isUnlock ? '输入密码解锁' : '设置成人专区密码';
    els.adultGateLead.textContent = isUnlock
      ? (status.seedAvailable
        ? '检测到新的成人频道目录。请输入本地密码，解锁后会同时载入新增频道并重新加密保存。'
        : '成人专区已加密。请输入你设置的本地密码，验证成功后本次运行可进入。')
      : '成人专区仅适合成年人观看。首次使用请设置本地密码，频道数据会加密保存在你的电脑中。';
    els.adultGateSubmit.textContent = isUnlock ? '解锁成人专区' : '设置密码并进入';
    els.adultGateBackdrop.hidden = false;
    requestAnimationFrame(() => {
      const input = isUnlock ? els.adultUnlockPassword : els.adultPassword;
      if (input) input.focus();
    });
  }

  function closeAdultGate() {
    els.adultGateBackdrop.hidden = true;
    resetAdultGateForm();
    const adultButton = els.categoryList.querySelector('.category-item[data-category="adult"]');
    if (adultButton) adultButton.focus();
  }

  function finishAdultUnlock(channels, mode) {
    if (!Array.isArray(channels) || !channels.length) {
      showAdultGateError('成人频道数据为空，请重新安装完整版本。');
      return;
    }
    stopPlaybackToIdle();
    state.adultChannels = channels.map(channel => ({ ...channel, isAdult: true }));
    state.adultUnlocked = true;
    for (const channel of state.adultChannels) state.channelMap.set(channel.id, channel);
    mergeAdultCountries(state.adultChannels);
    els.adultGateBackdrop.hidden = true;
    resetAdultGateForm();
    state.view = 'live';
    state.category = 'adult';
    state.country = 'all';
    state.search = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    state.adultVault = { ...state.adultVault, configured: true, unlocked: true, seedAvailable: false };
    renderChrome();
    renderCountryChips(true);
    renderLibrary();
    renderNowCard();
    renderRecs();
    els.channelList.scrollTop = 0;
    updateAdultVaultStatusText();
    showToast(mode === 'setup' ? '密码已设置，成人专区已加密并解锁（本次运行有效）' : '验证成功，成人专区已解锁（本次运行有效）', 3000);
  }

  async function submitAdultGate(event) {
    if (event && event.preventDefault) event.preventDefault();
    if (state.adultBusy) return;
    const mode = state.adultGateMode;
    els.adultGateError.hidden = true;
    let password = '';
    if (mode === 'unlock') {
      password = els.adultUnlockPassword.value;
      if (!password) { showAdultGateError('请输入成人专区密码。'); els.adultUnlockPassword.focus(); return; }
    } else {
      password = els.adultPassword.value;
      const confirmation = els.adultPasswordConfirm.value;
      if (password.length < 6) { showAdultGateError('密码至少需要 6 位。'); els.adultPassword.focus(); return; }
      if (password.length > 64) { showAdultGateError('密码不能超过 64 位。'); els.adultPassword.focus(); return; }
      if (password !== confirmation) { showAdultGateError('两次输入的密码不一致，请重新确认。'); els.adultPasswordConfirm.focus(); return; }
    }
    state.adultBusy = true;
    els.adultGateSubmit.disabled = true;
    els.adultGateSubmit.textContent = mode === 'setup' ? '正在加密保存…' : '正在验证…';
    try {
      const result = mode === 'setup' ? await bridge.setupAdultVault(password) : await bridge.unlockAdultVault(password);
      if (!result || !result.ok) {
        showAdultGateError((result && result.error) || '操作失败，请重试。');
        return;
      }
      if (result.status) state.adultVault = result.status;
      finishAdultUnlock(result.channels, mode);
    } catch (error) {
      showAdultGateError('无法完成验证：' + (error.message || error));
    } finally {
      state.adultBusy = false;
      els.adultGateSubmit.disabled = false;
      if (!els.adultGateBackdrop.hidden) els.adultGateSubmit.textContent = state.adultGateMode === 'setup' ? '设置密码并进入' : '解锁成人专区';
    }
  }

  async function lockAdultZone() {
    const active = getActiveChannel();
    if (active && active.isAdult) stopPlaybackToIdle();
    for (const channel of state.adultChannels) state.channelMap.delete(channel.id);
    state.adultChannels = [];
    state.adultUnlocked = false;
    if (state.category === 'adult') {
      state.category = 'all';
      state.country = 'all';
      state.search = '';
      els.searchInput.value = '';
      els.searchClear.hidden = true;
    }
    try {
      const result = await bridge.lockAdultVault();
      if (result && result.status) state.adultVault = result.status;
    } catch (error) { console.warn('锁定成人专区失败', error); }
    renderChrome();
    renderCountryChips();
    renderLibrary();
    renderNowCard();
    renderRecs();
    updateAdultVaultStatusText();
    showToast('成人专区已锁定，本次解锁状态已清除', 2300);
  }

  function enterAdultZone() {
    if (!state.adultUnlocked) return;
    const active = getActiveChannel();
    if ((active && !active.isAdult) || state.activeLocal) stopPlaybackToIdle();
    state.view = 'live';
    state.category = 'adult';
    state.country = 'all';
    state.search = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    renderChrome();
    renderCountryChips();
    renderLibrary();
    renderNowCard();
    renderRecs();
    els.channelList.scrollTop = 0;
  }

  function activateCategory(categoryId) {
    if (categoryId === 'adult') {
      if (!state.adultUnlocked) { openAdultGate(); return; }
      enterAdultZone();
      return;
    }
    const active = getActiveChannel();
    if (active && active.isAdult) stopPlaybackToIdle();
    state.category = categoryId;
    if (state.view !== 'live') {
      state.view = 'live';
      state.country = 'all';
    }
    renderChrome();
    renderCountryChips(true);
    renderLibrary();
    els.channelList.scrollTop = 0;
  }

  /* ───────────── Channel actions ───────────── */
  function toggleFavorite(id, options = {}) {
    const channel = getChannel(id);
    if (!channel) return;
    if (channel.isAdult) {
      showToast('成人专区不记录收藏与观看历史', 1900);
      return;
    }
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      if (options.toast !== false) showToast(`已取消收藏 · ${channel.name}`);
    } else {
      state.favorites.add(id);
      if (options.toast !== false) showToast(`已收藏 · ${channel.name}`);
    }
    saveState();
    syncNav();
    renderCountryChips();
    renderLibrary();
    renderNowCard();
    if (options.openFavorites) { setView('favorites'); }
  }

  function setView(view, options = {}) {
    if (!VIEW_META[view]) return;
    if (getActiveChannel()?.isAdult) stopPlaybackToIdle();
    state.view = view;
    if (!options.keepFilters) {
      state.category = 'all';
      state.country = 'all';
      state.search = '';
      els.searchInput.value = '';
      els.searchClear.hidden = true;
    }
    renderChrome();
    renderCountryChips();
    renderLibrary();
    els.channelList.scrollTop = 0;
  }

  function clearFilters(goDiscover = false) {
    if (getActiveChannel()?.isAdult) stopPlaybackToIdle();
    state.category = 'all';
    state.country = 'all';
    state.search = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    if (goDiscover) state.view = 'live';
    renderChrome();
    renderCountryChips();
    renderLibrary();
  }

  function applySearchFromInput() {
    state.search = els.searchInput.value;
    els.searchClear.hidden = !state.search.length;
    renderCountryChips();
    renderLibrary();
  }

  function playAdjacent(direction, options = {}) {
    const id = getAdjacentChannelId(direction, !!options.excludeActive);
    if (!id) { showToast('当前筛选下没有可播放的频道'); return; }
    selectChannel(id);
  }

  function shuffleChannel() {
    const pool = getFilteredChannels().filter(c => c.id !== state.activeChannelId);
    if (!pool.length) {
      if (state.channels.length > 1) {
        const all = state.channels.filter(c => c.id !== state.activeChannelId);
        const pick = all[Math.floor(Math.random() * all.length)];
        setView('live', { keepFilters: false });
        selectChannel(pick.id);
        showToast(`手气不错 · ${pick.name}`, 2000);
      } else showToast('当前筛选下没有可以换台的频道');
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    selectChannel(pick.id);
    showToast(`手气不错 · ${pick.name}`, 2200);
  }

  /* ───────────── Modal / window controls ───────────── */
  async function openModal() {
    els.modalBackdrop.hidden = false;
    els.modalCard.focus();
    try { state.adultVault = await bridge.getAdultStatus(); } catch (error) { console.warn(error); }
    updateAdultVaultStatusText();
  }
  function closeModal() {
    els.modalBackdrop.hidden = true;
    els.settingsBtn.focus();
  }

  function updateWindowState(value) {
    const maximized = !!value?.maximized;
    state.windowMaximized = maximized;
    els.winMaximize.setAttribute('aria-label', maximized ? '还原' : '最大化');
    els.winMaximize.title = maximized ? '还原' : '最大化';
    els.winMaxIcon.innerHTML = maximized
      ? '<rect x="5" y="3.2" width="7.8" height="7.8" rx=".8"/><path d="M3.2 6v6a.8.8 0 0 0 .8.8h6"/>'
      : '<rect x="3.3" y="3.3" width="9.4" height="9.4" rx=".8"/>';
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      if (typeof els.playerShell.requestFullscreen === 'function') {
        const p = els.playerShell.requestFullscreen();
        if (p && p.catch) p.catch(error => showToast('无法进入全屏：' + (error.message || error), 2500));
      } else if (typeof els.video.webkitEnterFullscreen === 'function') {
        // iPhone Safari exposes fullscreen only on the video element itself.
        try { els.video.webkitEnterFullscreen(); } catch (error) { showToast('无法进入全屏：' + (error.message || error), 2500); }
      } else {
        showToast('当前设备不支持网页全屏', 2400);
      }
    }
  }

  async function togglePictureInPicture() {
    if (!document.pictureInPictureEnabled || !els.video.requestPictureInPicture) {
      showToast('当前系统或窗口不支持画中画');
      return;
    }
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        if (els.video.readyState < 2) { showToast('请先播放一个频道，再开启画中画'); return; }
        await els.video.requestPictureInPicture();
      }
    } catch (error) {
      showToast('无法开启画中画：' + (error.message || error), 2800);
    }
  }

  /* ───────────── Event wiring ───────────── */
  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach(button => {
      button.addEventListener('click', () => setView(button.dataset.view));
    });

    els.categoryList.addEventListener('click', event => {
      const button = event.target.closest('.category-item');
      if (!button) return;
      state.recentClicks.push({ at: Date.now(), category: button.dataset.category, trusted: event.isTrusted, x: Math.round(event.clientX), y: Math.round(event.clientY) });
      if (state.recentClicks.length > 12) state.recentClicks.shift();
      activateCategory(button.dataset.category);
    });

    els.countryChips.addEventListener('click', event => {
      const button = event.target.closest('.country-chip');
      if (!button) return;
      state.country = button.dataset.country;
      renderCountryChips(true);
      renderLibrary();
      els.channelList.scrollTop = 0;
    });

    els.searchInput.addEventListener('input', applySearchFromInput);
    els.searchInput.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        if (els.searchInput.value) { els.searchInput.value = ''; applySearchFromInput(); }
        else els.searchInput.blur();
      }
    });
    els.searchClear.addEventListener('click', () => {
      els.searchInput.value = '';
      applySearchFromInput();
      els.searchInput.focus();
    });

    els.sortBtn.addEventListener('click', () => {
      state.sort = state.sort === 'az' ? 'curated' : 'az';
      renderChrome();
      renderLibrary();
      showToast(state.sort === 'az' ? '已按频道名称排序' : '已恢复编辑推荐排序', 1500);
    });

    els.channelList.addEventListener('click', event => {
      const fav = event.target.closest('.row-fav');
      if (fav) {
        event.stopPropagation();
        toggleFavorite(fav.dataset.favoriteId);
        return;
      }
      const emptyBtn = event.target.closest('[data-empty-action]');
      if (emptyBtn) {
        clearFilters(emptyBtn.dataset.emptyAction === 'discover');
        return;
      }
      const row = event.target.closest('.channel-row');
      if (row) selectChannel(row.dataset.channelId);
    });
    els.channelList.addEventListener('keydown', event => {
      const row = event.target.closest('.channel-row');
      if (!row || event.target !== row) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectChannel(row.dataset.channelId);
      }
    });

    els.nowCardSlot.addEventListener('click', event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      if (action === 'favorite' && state.activeChannelId) toggleFavorite(state.activeChannelId);
      else if (action === 'website') {
        const website = getActiveChannel()?.website;
        if (website) bridge.openExternal(website).then(ok => { if (!ok) showToast('无法打开该频道官网'); });
      } else if (action === 'source') {
        startStream(Number(target.dataset.sourceIndex));
      } else if (action === 'back-to-live') {
        backToLive();
      }
    });

    els.upNextSlot.addEventListener('click', event => {
      const card = event.target.closest('[data-channel-id]');
      if (card) selectChannel(card.dataset.channelId);
    });

    els.playerOverlay.addEventListener('click', event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      if (action === 'retry') retryCurrent();
      else if (action === 'next') playAdjacent(1, { excludeActive: true });
      else if (action === 'resume') {
        if (!getActiveChannel() && !state.activeLocal) return;
        resumePlayback();
      }
    });

    els.qualityPill.addEventListener('click', toggleQualityMenu);
    els.btnOutputDevice.addEventListener('click', toggleOutputMenu);
    els.btnAudioTrack.addEventListener('click', toggleAudioMenu);
    els.qualityMenu.addEventListener('click', event => {
      const item = event.target.closest('[data-quality-tier]');
      if (item) setQualityTier(item.dataset.qualityTier);
    });
    els.audioMenu.addEventListener('click', event => {
      const item = event.target.closest('[data-audio-index]');
      if (item) setAudioTrack(item.dataset.audioIndex);
    });
    els.outputMenu.addEventListener('click', event => {
      const item = event.target.closest('[data-output-device-id]');
      if (item) setOutputDevice(item.dataset.outputDeviceId);
    });
    document.addEventListener('click', event => {
      if (!els.qualityMenu.hidden && !event.target.closest('#qualityMenu, #qualityPill')) closeQualityMenu();
      if (!els.audioMenu.hidden && !event.target.closest('#audioMenu, #btnAudioTrack')) closeAudioMenu();
      if (!els.outputMenu.hidden && !event.target.closest('#outputMenu, #btnOutputDevice')) closeOutputMenu();
    });
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', scheduleOutputRefresh);
    }

    els.btnPlay.addEventListener('click', togglePlay);
    els.btnMute.addEventListener('click', toggleMute);
    els.btnRetry.addEventListener('click', retryCurrent);
    els.btnPip.addEventListener('click', togglePictureInPicture);
    els.btnFullscreen.addEventListener('click', toggleFullscreen);
    els.btnSeekBack.addEventListener('click', () => seekLocalBy(-10));
    els.btnSeekForward.addEventListener('click', () => seekLocalBy(10));
    els.seekSlider.addEventListener('input', onLocalSeekInput);
    els.seekSlider.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      event.stopPropagation();
      seekLocalBy(event.key === 'ArrowRight' ? 5 : -5);
    });
    ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked', 'emptied'].forEach(eventName => {
      els.video.addEventListener(eventName, () => { if (state.activeLocal) updateLocalSeekUi(); });
    });
    els.liveEdgeBtn.addEventListener('click', () => {
      if (!getActiveChannel()) { showToast('本地视频没有直播进度'); return; }
      const wasPaused = state.player.status === 'paused';
      if (seekToLiveEdge()) {
        if (wasPaused) resumePlayback();
        showToast('已回到直播最新画面', 1600);
      } else showToast('当前频道暂无直播时间轴');
    });
    els.volumeSlider.addEventListener('input', () => setVolume(Number(els.volumeSlider.value) / 100));
    els.countryChips.addEventListener('wheel', event => {
      if (els.countryChips.scrollWidth <= els.countryChips.clientWidth) return;
      if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || Math.abs(event.deltaY) < 1) return;
      event.preventDefault();
      els.countryChips.scrollLeft += event.deltaY;
    }, { passive: false });

    els.video.addEventListener('playing', onVideoPlaying);
    els.video.addEventListener('pause', onVideoPause);
    els.video.addEventListener('waiting', onVideoWaiting);
    els.video.addEventListener('stalled', onVideoWaiting);
    els.video.addEventListener('canplay', onVideoCanPlay);
    els.video.addEventListener('ended', onVideoEnded);
    els.video.addEventListener('error', onVideoError);
    els.video.addEventListener('volumechange', () => {
      state.volume = typeof els.video.volume === 'number' ? els.video.volume : state.volume;
      state.muted = !!els.video.muted;
      updateVolumeUI();
    });
    els.video.addEventListener('click', () => {
      if (touchControlsOnly) return;
      if (state.player.status !== 'idle') togglePlay();
    });
    els.video.addEventListener('dblclick', () => {
      if (touchControlsOnly) return;
      toggleFullscreen();
    });
    document.addEventListener('fullscreenchange', () => {
      els.fullscreenIconUse.setAttribute('href', document.fullscreenElement ? '#i-fullscreen-exit' : '#i-fullscreen');
      els.btnFullscreen.setAttribute('aria-label', document.fullscreenElement ? '退出全屏' : '全屏');
      els.btnFullscreen.title = document.fullscreenElement ? '退出全屏（F）' : '全屏（F）';
    });

    els.shuffleBtn.addEventListener('click', shuffleChannel);
    els.localVideoBtn.addEventListener('click', openLocalVideo);
    els.adultLockBtn.addEventListener('click', lockAdultZone);
    els.settingsBtn.addEventListener('click', openModal);
    els.sourceStamp.addEventListener('click', openModal);
    els.modalClose.addEventListener('click', closeModal);
    els.modalDoneBtn.addEventListener('click', closeModal);
    els.modalBackdrop.addEventListener('click', event => { if (event.target === els.modalBackdrop) closeModal(); });
    els.adultGateForm.addEventListener('submit', submitAdultGate);
    els.adultGateCancel.addEventListener('click', closeAdultGate);
    els.adultGateClose.addEventListener('click', closeAdultGate);
    els.adultGateBackdrop.addEventListener('click', event => { if (event.target === els.adultGateBackdrop) closeAdultGate(); });
    els.settingAutoplay.addEventListener('change', () => { state.settings.autoplay = els.settingAutoplay.checked; saveState(); showToast(state.settings.autoplay ? '已开启启动时自动播放' : '已关闭启动时自动播放', 1600); });
    els.settingRememberVolume.addEventListener('change', () => { state.settings.rememberVolume = els.settingRememberVolume.checked; saveState(); showToast(state.settings.rememberVolume ? '已开启记住音量' : '已关闭记住音量', 1600); });
    els.iptvLink.addEventListener('click', () => bridge.openExternal(state.catalog?.meta?.sourceUrl || 'https://iptv-org.github.io/'));
    els.openDataFolderBtn.addEventListener('click', async () => {
      const error = await bridge.openDataFolder();
      if (error) showToast('无法打开文件夹：' + error); else showToast('已打开应用所在文件夹', 1800);
    });

    els.winMinimize.addEventListener('click', () => bridge.minimize());
    els.winMaximize.addEventListener('click', () => bridge.toggleMaximize());
    els.winClose.addEventListener('click', () => bridge.closeWindow());
    els.appHeader.addEventListener('dblclick', event => {
      if (event.target.closest('button, input, .window-controls')) return;
      bridge.toggleMaximize();
    });
    if (bridge.onWindowState) bridge.onWindowState(updateWindowState);

    document.addEventListener('keydown', event => {
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable);
      if (event.key === 'Escape') {
        if (!els.adultGateBackdrop.hidden) { event.preventDefault(); closeAdultGate(); return; }
        if (!els.modalBackdrop.hidden) { event.preventDefault(); closeModal(); return; }
        if (!els.qualityMenu.hidden || !els.audioMenu.hidden || !els.outputMenu.hidden) { event.preventDefault(); closeQualityMenu(); closeAudioMenu(); closeOutputMenu(); return; }
        if (typing) return;
        if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
        return;
      }
      if (!els.modalBackdrop.hidden || !els.adultGateBackdrop.hidden) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.key === '/' || (event.ctrlKey && event.key.toLowerCase() === 'k')) && !typing) {
        event.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
        return;
      }
      if (typing) return;
      const targetIsButton = target && target.closest && target.closest('button, a, [role="option"]');
      if (event.key === ' ' || event.key === 'k' || event.key === 'K') {
        if (targetIsButton) return;
        event.preventDefault();
        togglePlay();
        return;
      }
      const key = event.key.toLowerCase();
      if (key === 'f') { event.preventDefault(); toggleFullscreen(); }
      else if (key === 'm') { event.preventDefault(); toggleMute(); }
      else if (key === 'p') { event.preventDefault(); togglePictureInPicture(); }
      else if (key === 'r') { event.preventDefault(); retryCurrent(); }
      else if (event.key === 'ArrowRight') { if (els.modalBackdrop.hidden) { event.preventDefault(); if (state.activeLocal) seekLocalBy(5); else playAdjacent(1); } }
      else if (event.key === 'ArrowLeft') { if (els.modalBackdrop.hidden) { event.preventDefault(); if (state.activeLocal) seekLocalBy(-5); else playAdjacent(-1); } }
      else if (event.key === 'ArrowUp') { event.preventDefault(); adjustVolume(0.05); }
      else if (event.key === 'ArrowDown') { event.preventDefault(); adjustVolume(-0.05); }
    });

    // Missing-by-any-chance logo assets fall back to an attractive monogram tile.
    document.addEventListener('error', event => {
      const img = event.target && event.target.closest ? event.target.closest('img[data-logo]') : null;
      if (!img) return;
      const fallback = img.parentElement && img.parentElement.querySelector('.logo-monogram');
      if (fallback) fallback.hidden = false;
      img.remove();
    }, true);

    window.addEventListener('beforeunload', () => { destroyHls(); });
    window.addEventListener('pagehide', () => { destroyHls(); });
  }

  function applyStoredSettingsToUi() {
    els.settingAutoplay.checked = state.settings.autoplay;
    els.settingRememberVolume.checked = state.settings.rememberVolume;
    applyAudioStateToVideo();
  }

  /* ───────────── Init & diagnostics ───────────── */
  function populateStaticCopy() {
    const meta = state.catalog.meta;
    els.aboutStats.textContent = `目录建立于 ${meta.displayDate}：从 ${meta.curatedCount} 个策展候选中保留 ${meta.validatedCount} 个频道，收录 ${meta.streamCount} 条可用线路，覆盖 ${meta.countryCount} 个国家和地区、${meta.categoryCount} 个分类。${meta.adultCount ? ` 另有 ${meta.adultCount} 个 18+ 频道受本地密码保护。` : ''}`;
    els.versionNote.textContent = `${meta.appName} ${meta.version}`;
  }

  function exposeTestApi() {
    window.__gtvTest = {
      getState() {
        const c = getActiveChannel();
        return {
          ready: state.ready,
          view: state.view,
          category: state.category,
          country: state.country,
          search: state.search,
          sort: state.sort,
          filteredCount: getFilteredChannels().length,
          totalChannels: state.channels.length,
          channelCount: state.channels.length,
          countryCount: state.countries.length,
          activeChannelId: state.activeChannelId,
          activeName: c?.name || null,
          activeLocal: state.activeLocal ? state.activeLocal.name : null,
          streamIndex: state.streamIndex,
          streamQuality: activeStream()?.quality || null,
          streamUrl: activeStream()?.url || null,
          streamCount: c?.streams?.length || 0,
          playerStatus: state.player.status,
          errorDetail: state.player.errorDetail,
          video: {
            readyState: els.video.readyState,
            networkState: els.video.networkState,
            paused: els.video.paused,
            ended: els.video.ended,
            currentTime: Number(els.video.currentTime.toFixed(2)),
            duration: Number.isFinite(els.video.duration) ? Number(els.video.duration.toFixed(2)) : null,
            videoWidth: els.video.videoWidth,
            videoHeight: els.video.videoHeight,
            muted: els.video.muted,
            volume: Number(els.video.volume.toFixed(2)),
            error: els.video.error ? Number(els.video.error.code) : null,
          },
          overlayHidden: els.playerOverlay.hidden,
          overlayText: els.playerOverlay.innerText.trim().replace(/\s+/g, ' ').slice(0, 200),
          favorites: [...state.favorites],
          recents: state.recents.map(r => r.id),
          recentClicks: state.recentClicks.slice(-6),
          modalOpen: !els.modalBackdrop.hidden,
          quality: {
            pref: state.qualityPref,
            applied: state.appliedQualityTier,
            options: state.qualityOptions.map(option => ({ id: option.id, label: option.label, height: option.height, levelIndex: option.levelIndex })),
            currentHeight: state.currentHlsLevel?.height || null,
            menuOpen: !els.qualityMenu.hidden,
            menuText: els.qualityMenu.hidden ? '' : els.qualityMenu.innerText.trim().replace(/\s+/g, ' ').slice(0, 300),
          },
          audio: {
            allCount: state.audioAll.length,
            tracks: state.audioTracks.map(track => ({ index: track.index, label: track.label, lang: track.lang })),
            pref: state.audioTrackPreference,
            currentIndex: state.hls && Number.isInteger(state.hls.audioTrack) ? state.hls.audioTrack : state.currentAudioIndex,
            label: els.audioTrackLabel.textContent,
            menuOpen: !els.audioMenu.hidden,
            menuText: els.audioMenu.hidden ? '' : els.audioMenu.innerText.trim().replace(/\s+/g, ' ').slice(0, 360),
          },
          outputDevice: {
            supported: state.outputSupported,
            ready: state.outputReady,
            applying: state.outputApplying,
            error: state.outputError || null,
            pref: state.outputPref,
            prefLabel: state.outputPrefLabel,
            sinkId: els.video.sinkId || '',
            label: els.outputDeviceLabel.textContent,
            systemDefaultLabel: state.systemDefaultOutputLabel,
            devices: state.outputDevices.map(item => ({ deviceId: item.deviceId, name: item.name, desc: item.desc, label: item.label })),
            menuOpen: !els.outputMenu.hidden,
            menuText: els.outputMenu.hidden ? '' : els.outputMenu.innerText.trim().replace(/\s+/g, ' ').slice(0, 650),
          },
          adultUnlocked: state.adultUnlocked,
          adultLoadedCount: state.adultChannels.length,
          adultCategoryCount: state.categories.find(c => c.id === 'adult')?.count || 0,
          adultVault: state.adultVault,
          adultGateOpen: !els.adultGateBackdrop.hidden,
          adultGateInfo: els.adultGateBackdrop.hidden ? null : {
            mode: state.adultGateMode,
            title: els.adultGateTitle.textContent,
            submitLabel: els.adultGateSubmit.textContent,
            error: els.adultGateError.hidden ? null : els.adultGateError.textContent,
            setupHidden: els.adultSetupFields.hidden,
            unlockHidden: els.adultUnlockFields.hidden,
          },
          adultLockBtnVisible: !els.adultLockBtn.hidden,
          qualityLabel: els.qualityPill.textContent,
          volumeLabel: els.volumeSlider.value,
          localSeek: {
            hidden: els.localSeek.hidden,
            value: Number(els.seekSlider.value),
            disabled: els.seekSlider.disabled,
            currentLabel: els.seekCurrent.textContent,
            durationLabel: els.seekDuration.textContent,
            ariaValueText: els.seekSlider.getAttribute('aria-valuetext') || '',
          },
          pageTitle: document.title,
          layout: {
            viewport: [window.innerWidth, window.innerHeight],
            player: (() => { const r = els.playerShell.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.top), Math.round(r.bottom)]; })(),
            stageScrollHeight: document.querySelector('.stage-column').scrollHeight,
            stageClientHeight: document.querySelector('.stage-column').clientHeight,
            libraryScrollHeight: els.channelList.scrollHeight,
            libraryClientHeight: els.channelList.clientHeight,
          },
        };
      },
      channels: () => state.channels.map(c => ({ id: c.id, name: c.name, country: c.country, category: c.category, streams: c.streams.map(s => ({ quality: s.quality, url: s.url })) })),
      selectChannel: (id, options) => selectChannel(id, options),
      setView: (view) => setView(view),
      setCategory: (id) => { activateCategory(id); },
      setCountry: (code) => { state.country = code; renderCountryChips(); renderLibrary(); },
      search: (text) => { els.searchInput.value = text; applySearchFromInput(); return getFilteredChannels().length; },
      clearFilters: (discover) => clearFilters(!!discover),
      toggleFavorite: (id) => toggleFavorite(id, { toast: false }),
      retry: () => retryCurrent(),
      debugFailCurrentSource: () => {
        const channel = getActiveChannel();
        if (!channel) return false;
        if (state.streamIndex + 1 < channel.streams.length) { startStream(state.streamIndex + 1); return 'switched'; }
        failCurrentSource(state.sourceAttempt, 'test simulation');
        return 'failed';
      },
      loadLocalForTest: (media) => {
        state.view = 'live'; state.category = 'all'; state.country = 'all'; state.search = '';
        els.searchInput.value = ''; els.searchClear.hidden = true;
        renderChrome(); renderCountryChips();
        beginLocalPlayback(media);
        return true;
      },
      next: () => playAdjacent(1, { excludeActive: true }),
      adjacent: (dir) => playAdjacent(dir),
      shuffle: () => shuffleChannel(),
      setQuality: (tier) => setQualityTier(tier),
      qualityMenu: () => toggleQualityMenu(),
      selectAudio: (value) => setAudioTrack(value),
      audioMenu: () => toggleAudioMenu(),
      setOutputDevice: (deviceId) => setOutputDevice(deviceId),
      outputMenu: () => toggleOutputMenu(),
      refreshOutputs: () => refreshAudioOutputs(),
      openModal,
      closeModal,
      adultStatus: () => bridge.getAdultStatus(),
      adultOpen: () => openAdultGate(),
      adultClose: () => closeAdultGate(),
      adultSubmit: async (password, confirmation) => {
        if (state.adultGateMode === 'unlock') els.adultUnlockPassword.value = password;
        else { els.adultPassword.value = password; els.adultPasswordConfirm.value = confirmation === undefined ? password : confirmation; }
        await submitAdultGate({ preventDefault() {} });
        return {
          gateOpen: !els.adultGateBackdrop.hidden,
          mode: state.adultGateMode,
          error: els.adultGateError.hidden ? null : els.adultGateError.textContent,
          unlocked: state.adultUnlocked,
          category: state.category,
          view: state.view,
          filteredCount: getFilteredChannels().length,
          activeChannelId: state.activeChannelId,
          activeName: getActiveChannel()?.name || null,
        };
      },
      adultLock: () => lockAdultZone(),
      toggleFullscreen,
      togglePlay,
      toggleMute,
      setVolume: (v) => setVolume(v),
      getElementRect: (selector) => { const el = document.querySelector(selector); if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, r.width, r.height]; },
      consoleInfo: () => ({ hlsSupported: !!(window.Hls && window.Hls.isSupported()), pip: !!document.pictureInPictureEnabled }),
    };
  }

  async function init() {
    bindEvents();
    tickClock();
    setInterval(tickClock, 15000);
    if (!bridge) {
      document.body.classList.add('is-ready');
      els.playerOverlay.hidden = false;
      els.playerOverlay.innerHTML = `<div class="overlay-error"><div class="overlay-symbol">${icon('alert')}</div><h3 class="overlay-title">无法初始化桌面桥接</h3><p class="overlay-text">请通过桌面启动器打开本应用。</p></div>`;
      return;
    }
    try {
      const [catalog] = await Promise.all([bridge.loadCatalog(), bridge.getWindowState().then(updateWindowState).catch(() => {})]);
      state.catalog = catalog;
      state.channels = catalog.channels || [];
      state.channelMap = new Map(state.channels.map(c => [c.id, c]));
      state.categories = catalog.categories || [];
      state.countries = catalog.countries || [];
      loadStored();
      applyStoredSettingsToUi();
      buildCategories();
      renderChrome();
      renderCountryChips();
      renderLibrary();
      renderNowCard();
      renderRecs();
      populateStaticCopy();
      bridge.getAdultStatus().then(status => { state.adultVault = status; updateAdultVaultStatusText(); }).catch(() => {});
      els.settingAutoplay.checked = state.settings.autoplay;
      els.settingRememberVolume.checked = state.settings.rememberVolume;

      const first = state.channels.find(c => c.featuredRank) || state.channels[0];
      state.starterId = first?.id || null;
      const initialId = state.lastChannelId && state.channelMap.has(state.lastChannelId) ? state.lastChannelId : state.starterId;
      document.body.classList.add('is-ready');
      state.ready = true;
      window.__gtvReady = true;
      if (initialId) selectChannel(initialId, { autoplay: state.settings.autoplay });
      else setPlayerState('idle');
      refreshAudioOutputs({ silentFallback: true });
      exposeTestApi();
    } catch (error) {
      console.error('初始化失败', error);
      document.body.classList.add('is-ready');
      setPlayerState('error', { errorDetail: '无法读取内置频道目录。请确认应用文件完整，或重新启动应用。\n' + (error.message || error) });
      exposeTestApi();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
