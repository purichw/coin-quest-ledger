(function () {
  const CONFIG = {
    apiKey: "AIzaSyBDDC1sJnITQOqyp1qiPGvB1KLuUH1B28o",
    authDomain: "pointy-personal-toolkit.firebaseapp.com",
    projectId: "pointy-personal-toolkit",
    storageBucket: "pointy-personal-toolkit.firebasestorage.app",
    messagingSenderId: "901775387853",
    appId: "1:901775387853:web:030f47acc78c71a5548d84"
  };

  function init() {
    if (!window.firebase) return null;
    const loopback = location.hostname === '127.0.0.1';
    const localStorageScope = loopback ? window.sessionStorage : null;
    if (localStorageScope && location.search && new URLSearchParams(location.search).get('ledger-emulator') === '1') {
      localStorageScope.setItem('coin-quest-ledger-emulator', '1');
    }
    const local = localStorageScope?.getItem('coin-quest-ledger-emulator') === '1';
    if (local && firebase.apps.length && firebase.app().options.projectId !== 'demo-coin-quest') {
      throw new Error('The Party Ledger emulator requires the demo Firebase project.');
    }
    if (!firebase.apps.length) {
      firebase.initializeApp(local ? { apiKey: 'demo-key', authDomain: 'demo-coin-quest.firebaseapp.com', projectId: 'demo-coin-quest' } : CONFIG);
      if (local) {
        firebase.auth?.().useEmulator('http://127.0.0.1:19098', { disableWarnings: true });
        firebase.firestore?.().useEmulator('127.0.0.1', 18088);
      }
    }
    return firebase;
  }

  function auth() {
    const app = init();
    return app && app.auth ? app.auth() : null;
  }

  function firestore() {
    const app = init();
    return app && app.firestore ? app.firestore() : null;
  }

  function serverTimestamp() {
    const app = init();
    return app?.firestore?.FieldValue?.serverTimestamp
      ? app.firestore.FieldValue.serverTimestamp()
      : Date.now();
  }

  async function freshGet(refOrQuery) {
    if (!refOrQuery || typeof refOrQuery.get !== 'function') {
      throw new Error('Firestore reference is not readable.');
    }
    return refOrQuery.get({ source: 'server' });
  }

  async function partyLedger(action, values = {}) {
    const user = auth()?.currentUser;
    if (!user) throw new Error('auth-required');
    const token = await user.getIdToken();
    const response = await fetch('/api/party-ledger', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...values, action })
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data || auth()?.currentUser?.uid !== user.uid) {
      throw new Error(data?.error || 'ledger-unavailable');
    }
    return data;
  }

  window.PointyFirebase = { config: CONFIG, init, auth, firestore, serverTimestamp, freshGet, partyLedger };
})();
