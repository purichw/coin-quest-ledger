(function () {
  const globals = ['lang', 'pointy_theme', 'coin_quest_ui_v1'];
  function validateBackup(data) {
    if (![1, 2].includes(data?.__coin_quest_backup) || !data.keys || typeof data.keys !== 'object' || Array.isArray(data.keys)) throw new Error('Invalid backup file');
    const current = window.PointyScope?.readAuth?.();
    const legacyOwner = data.keys.pointy_auth_v1 ? JSON.parse(data.keys.pointy_auth_v1)?.uid : '';
    if ((data.uid || legacyOwner) && (data.uid || legacyOwner) !== current?.uid) throw new Error('ใช้ไฟล์ของบัญชีนี้เท่านั้น / Backup belongs to another account');
    const out = {};
    for (const [key, text] of Object.entries(data.keys)) {
      if (!globals.includes(key)) continue;
      if (typeof text !== 'string') throw new Error('Invalid backup value');
      if (key === 'coin_quest_ui_v1') JSON.parse(text);
      out[key] = text;
    }
    if (!Object.keys(out).length) throw new Error('ไม่มีข้อมูลที่กู้คืนได้สำหรับบัญชีนี้ / No compatible account data');
    return out;
  }
  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function collect() {
    const out = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (globals.includes(key)) out[key] = localStorage.getItem(key);
    }
    return out;
  }

  function exportData() {
    const blob = new Blob([JSON.stringify({ __coin_quest_backup: 2, uid: window.PointyScope?.readAuth?.()?.uid || '', at: Date.now(), keys: collect() }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'coin-quest-backup-' + ymd(new Date()) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function importData(file, options = {}) {
    const reader = new FileReader();
    const onMessage = typeof options.onMessage === 'function' ? options.onMessage : () => {};
    if (!file || file.size > 2 * 1024 * 1024 || !/\.json$/i.test(file.name)) { onMessage('ใช้ไฟล์ JSON ไม่เกิน 2 MB / Choose JSON up to 2 MB'); return; }
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const keys = validateBackup(data);
        if (!confirm(options.confirmMessage || 'Restore backup?')) return;
        Object.keys(keys).forEach(key => localStorage.setItem(key, keys[key]));
        onMessage(options.restoredMessage || 'Restored. Reloading');
        setTimeout(() => location.reload(), 700);
      } catch (error) {
        onMessage(error.message || options.badMessage || 'Invalid backup file');
      }
    };
    reader.readAsText(file);
  }

  window.PointyProfileBackup = {
    collect,
    exportData,
    importData,
    validateBackup
  };
})();
