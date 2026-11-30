(function () {
  const AUTH_KEY = 'pointy_auth_v1';
  const TEST_MODE = new URLSearchParams(location.search || '').get('test') === '1';
  const FIREBASE_AUTH_TRUST_KEY = 'pointy_firebase_auth_trusted_v1';
  const obsoleteModuleKey = /^(?:pointy_debt_v[1-5]|pointy_compare_v[12]|pointy_treasury_v1|pointy_module_sync_v1|pointy_module_backup_(?:latest_)?(?:debt|treasury|comparisons)(?:_\d+)?)$/;

  if (!TEST_MODE) {
    try {
      for (let index = localStorage.length - 1; index >= 0; index--) {
        const storedKey = localStorage.key(index);
        if (obsoleteModuleKey.test(storedKey?.split('::')[0])) localStorage.removeItem(storedKey);
      }
      const settingsKey = 'pointy_debt_settings_v1';
      const settings = JSON.parse(localStorage.getItem(settingsKey) || '{}');
      if (settings && Object.hasOwn(settings, 'strategy')) {
        delete settings.strategy;
        localStorage.setItem(settingsKey, JSON.stringify(settings));
      }
    } catch (_) {}
  }

  function readAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      const account = raw ? JSON.parse(raw) : null;
      if (!TEST_MODE && account?.provider === 'firebase') {
        try {
          if (sessionStorage.getItem(FIREBASE_AUTH_TRUST_KEY) !== '1') return null;
        } catch (_) {
          return null;
        }
      }
      return account;
    } catch (_) {
      return null;
    }
  }

  function clean(value) {
    return String(value || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 48);
  }

  function accountKey(account = readAuth()) {
    if (TEST_MODE || !account || account.signedOut) return '';
    if (account.uid) return `uid_${clean(account.uid)}`;
    if (account.userId) return `user_${clean(account.userId)}`;
    if (account.username) return `name_${clean(account.username)}`;
    const emailName = String(account.email || '').split('@')[0];
    return emailName ? `name_${clean(emailName)}` : '';
  }

  function key(base, account) {
    const scoped = accountKey(account);
    return scoped ? `${base}::${scoped}` : base;
  }

  function getJSON(base, fallback, opts = {}) {
    const scopedKey = key(base, opts.account);
    try {
      const raw = localStorage.getItem(scopedKey);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return fallback;
  }

  function setJSON(base, value, opts = {}) {
    try {
      localStorage.setItem(key(base, opts.account), JSON.stringify(value));
    } catch (_) {}
  }

  function remove(base, opts = {}) {
    try { localStorage.removeItem(key(base, opts.account)); } catch (_) {}
  }

  window.PointyScope = { key, accountKey, getJSON, setJSON, remove, readAuth };
})();
