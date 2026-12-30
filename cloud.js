// Connects the app to /api/data.
(() => {
  async function api(method, body, id) {
    const r = await fetch('/api/data' + (id ? '?id=' + encodeURIComponent(id) : ''), {
      method, cache: 'no-store',
      headers: { 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j) throw Object.assign(new Error(j?.error || 'Server error ' + r.status), { code: j?.error || r.status, status: r.status });
    return j;
  }
  let pending = 0, version = 0, last = '', queue = Promise.resolve();
  const write = job => { // saves run one at a time, in order
    pending++; version++; last = '';
    const p = queue.then(job);
    queue = p.catch(() => {});
    return p.finally(() => pending--);
  };
  const collection = {
    doc: id => ({
      set: data => write(() => api('PUT', { id, data })),
      delete: () => write(() => api('DELETE', null, id)),
    }),
    onSnapshot(callback, onError) {
      const pull = async () => {
        if (pending || document.hidden) return;
        const v = version;
        try {
          const rows = await api('GET');
          if (v !== version || pending) return; // a save happened meanwhile
          const text = JSON.stringify(rows);
          if (text === last) return;
          last = text;
          callback({ docs: rows.map(r => ({ id: r.id, data: () => r.data })), metadata: { fromCache: false } });
        } catch (e) {
          onError(e);
        }
      };
      pull();
      setInterval(pull, 20000);
      document.addEventListener('visibilitychange', pull);
      addEventListener('online', pull);
    },
  };
  const downloads = {
    async save({ filename, data }) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    },
  };
  window.claude = {
    async use(name) {
      if (name === 'downloads') return downloads;
      return name === 'db' ? { collection: () => collection } : { id: async () => 'me' };
    },
  };
})();
