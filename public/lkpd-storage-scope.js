(() => {
  'use strict';
  const script = document.currentScript;
  const materialKey = script?.dataset.materialKey || '';
  const legacyKey = script?.dataset.storageKey || '';
  if (!materialKey || !legacyKey || !window.Storage) return;
  const sessionKey = `academia-lkpd-session-v1:${materialKey}`;
  const draftPrefix = `academia-lkpd-draft:${materialKey}:`;
  const original = {
    getItem: Storage.prototype.getItem,
    setItem: Storage.prototype.setItem,
    removeItem: Storage.prototype.removeItem
  };
  function activeDraftKey() {
    try {
      const session = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
      return session?.submissionId ? `${draftPrefix}${session.submissionId}` : '';
    } catch { return ''; }
  }
  Storage.prototype.getItem = function(key) {
    if (this === window.localStorage && key === legacyKey) {
      const scopedKey = activeDraftKey();
      return scopedKey ? original.getItem.call(this, scopedKey) : null;
    }
    return original.getItem.call(this, key);
  };
  Storage.prototype.setItem = function(key, value) {
    if (this === window.localStorage && key === legacyKey) {
      const scopedKey = activeDraftKey();
      if (scopedKey) return original.setItem.call(this, scopedKey, value);
      return;
    }
    return original.setItem.call(this, key, value);
  };
  Storage.prototype.removeItem = function(key) {
    if (this === window.localStorage && key === legacyKey) {
      const scopedKey = activeDraftKey();
      if (scopedKey) return original.removeItem.call(this, scopedKey);
      return;
    }
    return original.removeItem.call(this, key);
  };
})();
