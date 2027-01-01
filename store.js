// Shared data: Firebase when configured, otherwise localStorage (same browser only).
const Store = (() => {
  let db, data = {}, notify = () => {};
  const KEY = "pz-data", leaving = new Set();
  const read = () => JSON.parse(localStorage.getItem(KEY) || "{}");

  function put(obj, path, val) {
    const keys = path.split("/"), last = keys.pop();
    for (const k of keys) obj = obj[k] = obj[k] || {};
    if (val === null) delete obj[last]; else obj[last] = val;
  }
  function save(path, val) {
    data = read(); put(data, path, val);
    localStorage.setItem(KEY, JSON.stringify(data)); notify(data);
  }

  return {
    init(onChange, onReconnect) {
      notify = onChange;
      if (FIREBASE_CONFIG) {
        firebase.initializeApp(FIREBASE_CONFIG);
        db = firebase.database().ref("pz");
        db.on("value", s => { data = s.val() || {}; notify(data); });
        firebase.database().ref(".info/connected").on("value", s => s.val() && onReconnect());
      } else {
        data = read();
        addEventListener("storage", () => { data = read(); notify(data); });
        addEventListener("pagehide", () => leaving.forEach(p => save(p, null)));
      }
    },
    set(path, val) { if (db) db.child(path).set(val); else save(path, val); },
    // remove this path automatically when the person closes the page
    onLeave(path) { if (db) db.child(path).onDisconnect().remove(); else leaving.add(path); },
    // take a seat without going over the limit, even if two people click at once
    async sit(n, user, limit) {
      const full = s => !s[user] && limit !== null && Object.keys(s).length >= limit;
      if (db) {
        const r = await db.child("seats/t" + n).transaction(s => {
          s = s || {};
          if (full(s)) return;
          s[user] = true; return s;
        });
        return r.committed;
      }
      if (full(read().seats?.["t" + n] || {})) return false;
      save(`seats/t${n}/${user}`, true); return true;
    },
  };
})();
