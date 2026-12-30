// Server only. Secrets come from Vercel environment variables, never from the browser.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  const fail = (code, error) => res.status(code).json({ error });
  // No login by choice: anyone who knows the address can read and change the data.
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY)
    return fail(500, 'Server is not configured. Check the 2 variables and redeploy.');

  const db = async (query, options = {}) => {
    const r = await fetch(`${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/items${query}`, {
      ...options,
      headers: { apikey: SUPABASE_SECRET_KEY, 'Content-Type': 'application/json', ...options.headers },
    });
    if (!r.ok) throw new Error(`Database error ${r.status}: ${await r.text()}`);
    return r;
  };
  const valid = id => /^(prefs|[ers]_\w+)$/.test(id || '');

  try {
    if (req.method === 'GET') {
      const rows = [];
      for (let offset = 0; ; offset += 500) {
        const page = await (await db(`?select=id,data&order=id&limit=500&offset=${offset}`)).json();
        rows.push(...page);
        if (page.length < 500) break;
      }
      return res.status(200).json(rows);
    }
    if (req.method === 'PUT') {
      const { id, data } = req.body || {};
      if (!valid(id) || !data || typeof data !== 'object') return fail(400, 'Bad item.');
      await db('', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ id, data, updated_at: new Date().toISOString() }) });
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      if (!valid(req.query.id)) return fail(400, 'Bad id.');
      await db(`?id=eq.${req.query.id}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true });
    }
    return fail(405, 'Method not allowed.');
  } catch (e) {
    console.error(e);
    return fail(502, 'Database request failed. See the Vercel logs.');
  }
};
