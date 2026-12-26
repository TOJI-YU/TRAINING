// ===== Accounts and cloud sync (Supabase) =====
(() => {
  const APP = 'tamreen', META = 'cloud';
  const box = document.getElementById('account');
  const say = t => { const e = document.getElementById('accMsg'); if (e) e.textContent = t; };
  if (!window.supabase || !SUPABASE_URL.startsWith('https://')) {
    say(!window.supabase ? 'No connection. Your data is still saved on this device.' : 'Cloud is not set up yet: fill in config.js.');
    return;
  }
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  // the database reorders object keys, so compare with sorted keys
  const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x).sort()) : x) || 'null';

  // both sides changed (or first sign in): keep everything from both
  function merge(remote, local) {
    const out = { ...remote, ...local };
    out.ex = [...new Map([...(remote.ex || []), ...(local.ex || [])].map(x => [x.id, x])).values()];
    out.circuits = [...new Map([...(remote.circuits || []), ...(local.circuits || [])].map(c => [c.id, c])).values()];
    out.log = { ...remote.log };
    for (const [d, r] of Object.entries(local.log || {})) {
      const o = out.log[d] || {};
      const done = [...new Set([...(o.done || []), ...r.done])];
      out.log[d] = { ...o, ...r, done, total: Math.max(o.total || 0, r.total || 0, done.length), data: { ...o.data, ...r.data } };
    }
    return out;
  }

  let user = null, busy = false;
  async function sync() {
    if (!user || busy) return false;
    busy = true;
    try {
      const { data: row, error } = await db.from('profiles').select('data').eq('id', user.id).maybeSingle();
      if (error) throw error;
      const meta = read(META) || {}, local = read(APP), remote = row?.data || null;
      const other = meta.uid && meta.uid !== user.id;   // never mix two people's data
      const same = meta.uid === user.id;
      let next;
      if (other) next = remote;
      else if (!remote) next = local;
      else if (!local && !same) next = remote;
      else if (same && canon(local) === meta.synced) next = remote;
      else if (same && canon(remote) === meta.synced) next = local;
      else next = local ? merge(remote, local) : remote;

      if (canon(next) !== canon(remote)) {
        const res = await db.from('profiles').upsert({ id: user.id, data: next, updated_at: new Date().toISOString() });
        if (res.error) throw res.error;
      }
      write(META, { uid: user.id, synced: canon(next) });
      if (canon(next) !== canon(local)) {
        if (next) write(APP, next); else localStorage.removeItem(APP);
        location.reload();
      }
      say('Synced.');
      return true;
    } catch (e) {
      say('Could not sync: ' + e.message);
      return false;
    } finally { busy = false; }
  }

  async function show() {
    if (!box) return;
    document.getElementById('signedOut').hidden = !!user;
    document.getElementById('signedIn').hidden = !user;
    if (!user) return;
    document.getElementById('accEmail').textContent = user.email;
    const { data } = await db.from('profiles').select('name,weight,height').eq('id', user.id).maybeSingle();
    for (const k of ['name', 'weight', 'height']) document.getElementById('p_' + k).value = data?.[k] ?? '';
  }

  if (box) {
    const $id = i => document.getElementById(i);
    const creds = () => ({ email: $id('email').value.trim(), password: $id('password').value });
    async function enter(u) { user = u; await show(); await sync(); }
    $id('signUp').onclick = async () => {
      const c = creds();
      if (!c.email.includes('@')) return say('Enter a valid email address.');
      if (c.password.length < 6) return say('Password must be at least 6 characters.');
      const { data, error } = await db.auth.signUp({ ...creds(), options: { emailRedirectTo: location.href } });
      if (error) return say(error.message);
      if (data.session) enter(data.user); else say('Check your email to confirm, then sign in.');
    };
    $id('signIn').onclick = async () => {
      const { data, error } = await db.auth.signInWithPassword(creds());
      if (error) return say(error.message);
      enter(data.user);
    };
    $id('saveProfile').onclick = async () => {
      const num = i => $id(i).value === '' ? null : Number($id(i).value);
      const { error } = await db.from('profiles').upsert({ id: user.id, name: $id('p_name').value.trim(), weight: num('p_weight'), height: num('p_height') });
      say(error ? error.message : 'Profile saved.');
    };
    $id('signOut').onclick = async () => {
      // upload first, so signing out never loses anything
      if (!await sync()) return say('Connect to the internet before signing out.');
      await db.auth.signOut();
      localStorage.removeItem(APP); localStorage.removeItem(META);
      location.reload();
    };
  }

  db.auth.getSession().then(async ({ data }) => { user = data.session?.user || null; await show(); await sync(); });
  setInterval(() => { if (user && canon(read(APP)) !== read(META)?.synced) sync(); }, 5000);
  addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
})();
