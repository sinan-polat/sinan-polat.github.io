// Storskærmen ejer tilstanden. Supabase Broadcast transporterer kun signaler
// og krypterede beskeder. BroadcastChannel er en lokal reserve til to faner.
const bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const encode = (a) => btoa(Array.from(new Uint8Array(a), (v) => String.fromCharCode(v)).join(''));
const decode = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
const id = () => encode(bytes(12));
const enc = new TextEncoder();
const ec = { name: 'ECDH', namedCurve: 'P-256' };
const aes = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
export const roomCode = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
export function openLink({ remote, code, change, snapshot, receive, onCommand }) {
  let client,
    ch,
    bc,
    timer,
    retry,
    closed = false,
    live = false,
    last = 0,
    proposed = null,
    keys,
    key,
    raw,
    proof = '',
    pending = null;
  let denied = false,
    lastPacket = 0,
    sendNumber = 0,
    hostId = id(),
    source = '',
    revision = id(),
    sync = '',
    seen = '',
    offset = 0,
    joined = false,
    ready = false,
    serial = Promise.resolve();
  const name = 'ys2-' + code;
  const store = 'ys2-' + (remote ? 'phone' : 'screen');
  const cache = (val) => {
    try {
      if (val) sessionStorage.setItem(store, JSON.stringify({ code, raw: val, time: Date.now() }));
      else sessionStorage.removeItem(store);
    } catch {}
  };
  const update = () => {
    if (!closed)
      change({
        code,
        live,
        proof,
        paired: !!key,
        online: !!key && Date.now() - last < 10500,
        pending: !!pending,
        offset,
        ready,
        denied,
      });
  };
  function send(message) {
    if (closed) return;
    try {
      bc?.postMessage(message);
    } catch {}
    if (live) ch.send({ type: 'broadcast', event: 'yasin', payload: message }).catch(() => {});
  }
  async function seal(obj, k = key) {
    if (!k || closed) return;
    const iv = bytes(12);
    const box = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      k,
      enc.encode(JSON.stringify({ ...obj, remote })),
    );
    send({ iv: encode(iv), box: encode(box) });
  }
  async function exchange(pub) {
    const partner = await crypto.subtle.importKey('raw', decode(pub), ec, false, []);
    const shared = await crypto.subtle.deriveBits(
      { name: 'ECDH', public: partner },
      keys.privateKey,
      256,
    );
    const digest = await crypto.subtle.digest('SHA-256', shared);
    proof = String(new DataView(digest).getUint32(0) % 1000000).padStart(6, '0');
    proposed = { pub, raw: encode(shared), key: await aes(shared) };
    update();
  }
  const tell = () => send({ kind: remote ? 'join' : 'offer', pub: keys.pub, to: proposed?.pub });
  const state = (ack = '', ping = '') =>
    seal({
      kind: 'state',
      s: snapshot(),
      revision,
      ack,
      ping,
      time: Date.now(),
      hostId,
      number: ++sendNumber,
    });
  function ping() {
    if (!ready || closed || denied) return;
    if (remote) {
      if (!key) {
        tell();
        return;
      }
      sync = id();
      seal({ kind: 'ping', sync, revision: last ? seen : '', sent: Date.now() });
    } else if (!key && proposed) tell();
  }
  async function process(m) {
    if (!m || typeof m !== 'object' || closed || denied) return;
    if (!key && typeof m.pub === 'string' && m.pub.length === 88) {
      if (remote ? m.kind !== 'offer' || m.to !== keys.pub : m.kind !== 'join') return;
      if (proposed && proposed.pub !== m.pub) return;
      if (!proposed) await exchange(m.pub);
      if (!remote && proposed) tell();
      return;
    }
    const k = key || proposed?.key;
    if (
      !k ||
      typeof m.box !== 'string' ||
      m.box.length > 170000 ||
      typeof m.iv !== 'string' ||
      m.iv.length !== 16
    )
      return;
    const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(m.iv) }, k, decode(m.box));
    const d = JSON.parse(new TextDecoder().decode(data));
    if (d.remote === remote || closed) return;
    if (!key) {
      if (!remote) return;
      if (d.kind === 'deny') {
        denied = true;
        proposed = null;
        proof = '';
        update();
        return;
      }
      if (d.kind !== 'accept') return;
      key = k;
      raw = proposed.raw;
      cache(raw);
      proof = '';
      ping();
      update();
      return;
    }
    if (d.kind === 'bye') {
      denied = remote;
      cache(null);
      key = null;
      last = 0;
      pending = null;
      proposed = null;
      proof = '';
      update();
      return;
    }
    if (remote) {
      if (d.kind === 'pong' && d.sync === sync) {
        last = Date.now();
        offset = d.time + (last - d.sent) / 2 - last;
        update();
      } else if (d.kind === 'state' && d.s && typeof d.revision === 'string') {
        if (d.ping && d.ping !== sync) return;
        if (!last && !d.ping) return;
        if (d.hostId !== source) {
          if (!d.ping) return;
          source = d.hostId;
          lastPacket = 0;
        }
        if (d.number <= lastPacket) return;
        lastPacket = d.number;
        if (d.ping) {
          last = Date.now();
          offset = d.time - last;
        }
        if (d.ack === pending?.token) pending = null;
        if (seen !== d.revision) {
          seen = d.revision;
          receive(d.s);
        }
        update();
      }
    } else if (d.kind === 'ping') {
      last = Date.now();
      joined = true;
      update();
      if (d.revision !== revision) state('', d.sync);
      else seal({ kind: 'pong', sync: d.sync, time: last, sent: d.sent });
    } else if (d.kind === 'action' && typeof d.token === 'string') {
      if (d.revision === revision && Date.now() - last < 12000) {
        revision = id();
        onCommand(d.action, d.data);
      }
      state(d.token);
    }
  }
  function inbox(m) {
    serial = serial.then(() => process(m)).catch(() => {});
  }
  async function subscribe() {
    if (closed || !client) return;
    const next = client.channel(name, { config: { broadcast: { self: false } } });
    ch = next;
    next
      .on('broadcast', { event: 'yasin' }, (e) => inbox(e.payload))
      .subscribe((status) => {
        if (closed || ch !== next) return;
        live = status === 'SUBSCRIBED';
        update();
        if (live) ping();
        else if (['TIMED_OUT', 'CHANNEL_ERROR', 'CLOSED'].includes(status)) {
          ch = null;
          client.removeChannel(next).catch(() => {});
          clearTimeout(retry);
          retry = setTimeout(subscribe, 3500);
        }
      });
  }
  async function start() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(store));
      if (saved?.code === code && Date.now() - saved.time < 12 * 3600e3) {
        raw = saved.raw;
        key = await aes(decode(raw));
        joined = true;
      }
    } catch {}
    const pair = await crypto.subtle.generateKey(ec, true, ['deriveBits']);
    keys = {
      privateKey: pair.privateKey,
      pub: encode(await crypto.subtle.exportKey('raw', pair.publicKey)),
    };
    if (closed) return;
    try {
      bc = new BroadcastChannel(name);
      bc.onmessage = (e) => inbox(e.data);
    } catch {}
    ready = true;
    update();
    ping();
    timer = setInterval(() => {
      if (key && Date.now() - last >= 10500 && last) {
        last = 0;
        pending = null;
      }
      if (!remote && key && !joined) seal({ kind: 'accept' });
      if (pending && Date.now() - pending.at > 3200) {
        pending = null;
        last = 0;
      }
      ping();
      update();
    }, 3000);
    try {
      const cfg = window.YASIN_CFG;
      if (!cfg?.url || !cfg?.key || !window.supabase) return;
      client = window.supabase.createClient(cfg.url, cfg.key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      subscribe();
    } catch {}
  }
  start().catch(() => {
    ready = false;
    update();
  });
  const resume = () => {
    if (!document.hidden) {
      if (remote && key && Date.now() - last > 10000) {
        last = 0;
        update();
      }
      ping();
    }
  };
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('online', resume);
  return {
    approve(ok) {
      if (remote || key || !proposed) return;
      if (!ok) {
        seal({ kind: 'deny' }, proposed.key);
        proof = '';
        proposed = null;
        update();
        return;
      }
      key = proposed.key;
      raw = proposed.raw;
      cache(raw);
      proof = '';
      seal({ kind: 'accept' });
      update();
    },
    push() {
      revision = id();
      if (key && !remote) state();
    },
    command(action, data) {
      if (!key || !remote || Date.now() - last >= 10500 || pending) return false;
      pending = { token: id(), at: Date.now() };
      update();
      seal({ kind: 'action', revision: seen, action, data, token: pending.token });
      return true;
    },
    close() {
      cache(null);
      if (key) seal({ kind: 'bye' });
      clearInterval(timer);
      clearTimeout(retry);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', resume);
      setTimeout(() => {
        closed = true;
        bc?.close();
        client?.removeAllChannels().catch(() => {});
        client?.realtime.disconnect();
      }, 160);
    },
  };
}
