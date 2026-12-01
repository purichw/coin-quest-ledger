(function () {
  const testMode = new URLSearchParams(location.search).get('test') === '1';
  const contentKey = value => PointyLogic.tripContentKey({ value: value ?? null });
  const blocked = value => ['archived', 'deactivated', 'delete_requested', 'deleted'].includes(String(value || '').toLowerCase());
  const currentUid = () => window.PointyFirebase?.auth()?.currentUser?.uid || '';
  const copy = (th, en) => document.documentElement.lang === 'en' ? en : th;
  let config, panel, read, write;
  let ownerUid = '', version = 0, baseline = '', ready = false;

  function clearNotice() { panel?.remove(); panel = null; }
  function showNotice(message) {
    if (!panel) {
      panel = document.createElement('aside');
      panel.className = 'module-sync-banner';
      panel.setAttribute('aria-label', copy('ข้อมูลที่ต้องตรวจสอบ', 'Account data notice'));
      const header = document.querySelector('header');
      if (header) header.insertAdjacentElement('afterend', panel);
      else document.body.prepend(panel);
    }
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.textContent = message;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = copy('ลองอีกครั้ง', 'Try again');
    retry.onclick = async () => {
      retry.disabled = true;
      try { await connect(); }
      finally { retry.disabled = false; }
    };
    panel.replaceChildren();
    panel.append(status, retry);
  }

  function isCurrent(uid, revision) {
    return revision === version && uid === ownerUid && uid === currentUid();
  }

  function publish(uid, value) {
    window.dispatchEvent(new CustomEvent('pointy-module-synced', { detail: { uid, field: config.field, value } }));
  }

  function useAccountValue(uid, stored, character) {
    const value = stored ?? config.empty();
    config.apply(structuredClone(value), character);
    baseline = contentKey(stored);
    ready = true;
    publish(uid, value);
  }

  function characterRef(db, characterId) {
    return /^\d{4}$/.test(characterId || '') ? db.collection('characters').doc(characterId) : null;
  }

  async function connect() {
    if (testMode || !config || write) return;
    const account = PointyScope.readAuth();
    const uid = account?.uid;
    if (!uid || account.signedOut || uid !== currentUid()) return;
    if (read?.uid === uid) return read.promise;
    if (ownerUid && ownerUid !== uid) config.apply(config.empty());
    ownerUid = uid;
    ready = false;
    const revision = ++version;
    const releaseEntry = window.CoinQuestLoading?.begin();
    const promise = (async () => {
      // Yield so the in-flight read is registered even if the client throws synchronously.
      await Promise.resolve();
      try {
        const db = PointyFirebase.firestore();
        const ref = db.collection('playerModules').doc(uid);
        const hero = config.field === 'debt' ? characterRef(db, account.characterId || account.character?.id) : null;
        const [snapshot, heroSnapshot] = await Promise.all([
          PointyFirebase.freshGet(ref),
          hero ? PointyFirebase.freshGet(hero) : null
        ]);
        if (!isCurrent(uid, revision)) return;
        const character = heroSnapshot?.data();
        useAccountValue(uid, snapshot.data()?.[config.field], character?.ownerUid === uid ? character : null);
        clearNotice();
      } catch (error) {
        if (!isCurrent(uid, revision)) return;
        console.warn('Could not load player module', error);
        showNotice(copy('เชื่อมต่อไม่สำเร็จ กรุณาลองโหลดข้อมูลบัญชีอีกครั้ง', 'Could not load your account data. Please try again.'));
      } finally {
        if (read?.revision === revision) read = null;
        releaseEntry?.();
      }
    })();
    read = { uid, revision, promise };
    return promise;
  }

  async function save(value) {
    if (testMode || !config || write) return false;
    const account = PointyScope.readAuth();
    const uid = account?.uid;
    const revision = version;
    if (!uid || !isCurrent(uid, revision) || account.signedOut) return false;
    if (!ready) {
      if (!read) void connect();
      return false;
    }

    const trigger = document.activeElement?.closest?.('button:not(:disabled), input[type="submit"]:not(:disabled)');
    if (trigger) trigger.disabled = true;
    const request = write = {};
    try {
      const field = config.field;
      const payload = PointyLogic.cleanFirestoreData(JSON.parse(JSON.stringify(value)));
      const db = PointyFirebase.firestore();
      const ref = db.collection('playerModules').doc(uid);
      const result = await db.runTransaction(async tx => {
        const user = await tx.get(db.collection('users').doc(uid));
        const accountData = user.data();
        if (!isCurrent(uid, revision) || !user.exists || blocked(accountData.status) || blocked(accountData.lifecycleStatus)) throw new Error('Account unavailable');
        const characterId = accountData.characterId || accountData.character?.id || '';
        const stored = (await tx.get(ref)).data()?.[field];
        const hero = field === 'debt' ? characterRef(db, characterId) : null;
        const character = hero ? (await tx.get(hero)).data() : null;
        const ownedCharacter = character?.ownerUid === uid ? character : null;
        if (!isCurrent(uid, revision)) throw new Error('Account changed');
        if (contentKey(stored) !== baseline) return { stale: true, stored, character: ownedCharacter };
        tx.set(ref, { uid, characterId, schemaVersion: 2, [field]: payload, updatedAt: PointyFirebase.serverTimestamp() }, { mergeFields: ['uid', 'characterId', 'schemaVersion', field, 'updatedAt'] });
        if (!ownedCharacter) return { stale: false };
        const progress = PointyLogic.characterDebtProgress(ownedCharacter, payload);
        if (progress.xp !== ownedCharacter.xp || progress.debtXp !== ownedCharacter.debtXp) {
          tx.set(hero, { ...progress, updatedAt: Date.now() }, { merge: true });
        }
        return { stale: false, character: { ...ownedCharacter, ...progress } };
      });
      if (!isCurrent(uid, revision)) return false;
      if (result.stale) {
        useAccountValue(uid, result.stored, result.character);
        showNotice(copy('โหลดข้อมูลบัญชีล่าสุดแล้ว กรุณาตรวจสอบรายการก่อนบันทึกอีกครั้ง', 'The latest account data is loaded. Review it before saving again.'));
        return false;
      }
      baseline = contentKey(payload);
      config.applyCharacter?.(result.character);
      publish(uid, payload);
      clearNotice();
      return true;
    } catch (error) {
      if (isCurrent(uid, revision)) {
        console.warn('Could not save player module', error);
        showNotice(copy('บันทึกลงบัญชีไม่สำเร็จ ตรวจการเชื่อมต่อแล้วลองอีกครั้ง', 'Could not save to your account. Check your connection and try again.'));
      }
      return false;
    } finally {
      if (write === request) write = null;
      if (trigger) trigger.disabled = false;
    }
  }

  window.addEventListener('pointy-auth-changed', event => {
    if (testMode || !config) return;
    if (event.detail?.signedIn && ownerUid === event.detail.uid) return;
    version++;
    ready = false;
    read = null;
    write = null;
    if (ownerUid) config.apply(config.empty());
    ownerUid = '';
    clearNotice();
    if (event.detail?.signedIn) void connect();
  });

  window.PointyModuleCloud = {
    register(next) { config = next; void connect(); },
    save
  };
})();
