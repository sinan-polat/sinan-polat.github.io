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
// Telefonens parring overlever, at telefonen lukker siden. Skærmens parring følger fanen.
const store = (remote) => (remote ? localStorage : sessionStorage);
export const shelf = (remote) => 'ys2-' + (remote ? 'phone' : 'screen');
export function openLink({ remote, code, change, snapshot, receive, onCommand, lost, known = '' }) {
  let client,
    coming,
    ch,
    bc,
    timer,
    retry,
    watch,
    resend,
    closed = false,
    live = false,
    last = 0,
    contact = 0,
    misses = 0,
    dialed = 0,
    attempts = 0,
    redials = 0,
    hiddenAt = 0,
    awake = Date.now(),
    doubt = false,
    proposed = null,
    keys,
    key,
    raw,
    proof = '';
  let denied = false,
    lastPacket = 0,
    sendNumber = 0,
    hostId = id(),
    source = '',
    revision = id(),
    pings = [],
    seen = known,
    offset = 0,
    joined = false,
    ready = false,
    serial = Promise.resolve();
  // Telefonen viser et tryk med det samme. Her ligger det, storskærmen endnu ikke har bekræftet.
  const queue = [];
  let flight = null,
    bundles = false;
  // Storskærmen husker de seneste tryk, så et tryk, der sendes igen, aldrig tæller to gange.
  const handled = new Map();
  const name = 'ys2-' + code;
  const cache = (val) => {
    try {
      if (val) store(remote).setItem(shelf(remote), JSON.stringify({ code, raw: val, time: Date.now() }));
      else store(remote).removeItem(shelf(remote));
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
        weak: misses > 0,
        offset,
        ready,
        denied,
      });
  };
  const heard = () => {
    last = contact = Date.now();
    misses = redials = attempts = 0;
    doubt = false;
    clearTimeout(watch);
    watch = 0;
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
      v: 2,
      s: snapshot(),
      revision,
      ack,
      acks: [...handled].slice(-8),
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
      const sync = id();
      pings = [...pings.slice(-3), sync];
      seal({ kind: 'ping', sync, revision: last ? seen : '', sent: Date.now() });
      watch ||= setTimeout(silent, 1700);
    } else if (!key && proposed) tell();
  }
  // Intet svar. En forbindelse kan være død uden at vide det, især når telefonen har sovet. Så åbnes en ny.
  function silent() {
    watch = 0;
    if (closed || !key) return;
    misses++;
    if (queue.length && !flight && Date.now() - queue[0].since > 7000) {
      drop();
      lost();
    }
    if ((doubt || misses > 1) && !document.hidden && Date.now() - dialed > gap()) dial();
    if (misses < 5 || queue.length) ping();
    update();
  }
  const gap = () => [0, 2500, 4000][attempts] ?? 5000;
  function suspect(time) {
    doubt = true;
    clearTimeout(watch);
    watch = setTimeout(silent, time);
    ping();
  }
  // Send køen. Er der flere tryk, sendes de samlet, så storskærmen indhenter telefonen i ét hug.
  function flush() {
    if (flight || !queue.length || !key || !last) return;
    flight = {
      token: id(),
      revision: seen,
      at: Date.now(),
      tries: 0,
      list: bundles ? queue.slice(0, 20) : queue.slice(0, 1),
    };
    transmit();
  }
  function transmit() {
    clearTimeout(resend);
    if (!flight || closed) return;
    if (Date.now() - flight.at > 7000) {
      drop();
      lost();
      return;
    }
    const [first] = flight.list;
    seal({
      kind: 'action',
      revision: flight.revision,
      token: flight.token,
      action: first.action,
      data: first.data,
      list: flight.list.map((c) => [c.action, c.data]),
    });
    // Et ubesvaret tryk er det første tegn på, at forbindelsen er væk.
    if (flight.tries === 1) suspect(600);
    resend = setTimeout(transmit, 600 + 400 * flight.tries++);
  }
  function drop() {
    clearTimeout(resend);
    queue.length = 0;
    flight = null;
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
      drop();
      proposed = null;
      proof = '';
      update();
      return;
    }
    if (remote) {
      if (d.kind === 'pong' && pings.includes(d.sync)) {
        heard();
        offset = d.time + (last - d.sent) / 2 - last;
        flush();
        update();
      } else if (d.kind === 'state' && d.s && typeof d.revision === 'string') {
        if (d.ping && !pings.includes(d.ping)) return;
        if (!last && !d.ping) return;
        if (d.hostId !== source) {
          if (!d.ping) return;
          source = d.hostId;
          lastPacket = 0;
        }
        if (d.number <= lastPacket) return;
        lastPacket = d.number;
        if (d.ping) offset = d.time - Date.now();
        heard();
        bundles = d.v >= 2;
        const answer = flight && (d.acks?.find(([token]) => token === flight.token) || (d.ack === flight.token && [0, true]));
        if (answer) {
          // Afvist betyder, at storskærmen selv var gået videre. Så gælder resten af køen heller ikke.
          if (answer[1]) queue.splice(0, flight.list.length);
          else queue.length = 0;
          clearTimeout(resend);
          flight = null;
        }
        const news = seen !== d.revision;
        seen = d.revision;
        // Storskærmen er selv gået videre imens. Et "næste" fra før gælder ikke længere.
        if (news && !answer && !flight)
          queue.splice(0, queue.length, ...queue.filter((c) => !/^(next|prev)$/.test(c.action)));
        if (news || answer) receive(d.s, seen);
        flush();
        update();
      }
    } else if (d.kind === 'ping') {
      heard();
      joined = true;
      update();
      if (d.revision !== revision) state('', d.sync);
      else seal({ kind: 'pong', sync: d.sync, time: last, sent: d.sent });
    } else if (d.kind === 'action' && typeof d.token === 'string') {
      if (!handled.has(d.token)) {
        const fits = d.revision === revision;
        handled.set(d.token, fits);
        if (handled.size > 40) handled.delete(handled.keys().next().value);
        if (fits) {
          heard();
          revision = id();
          onCommand(Array.isArray(d.list) ? d.list.slice(0, 20) : [[d.action, d.data]]);
        }
      }
      state(d.token);
    }
  }
  function inbox(m) {
    serial = serial.then(() => process(m)).catch(() => {});
  }
  // Den nye forbindelse skal være klar, før den gamle slippes.
  function dial() {
    const cfg = window.YASIN_CFG;
    if (closed || !cfg?.url || !cfg?.key || !window.supabase) return;
    clearTimeout(retry);
    dialed = Date.now();
    attempts++;
    coming?.disconnect();
    const mine = (coming = new window.supabase.RealtimeClient(
      cfg.url.replace(/^http/, 'ws') + '/realtime/v1',
      { params: { apikey: cfg.key } },
    ));
    const channel = mine.channel(name, { config: { broadcast: { self: false } } });
    channel
      .on('broadcast', { event: 'yasin' }, (e) => inbox(e.payload))
      .subscribe((status) => {
        if (closed || (mine !== coming && mine !== client)) return;
        if (status === 'SUBSCRIBED') {
          if (mine === coming) {
            const old = client;
            client = mine;
            coming = null;
            ch = channel;
            old?.disconnect();
          }
          live = true;
          ping();
          transmit();
        } else {
          if (mine === coming) coming = null;
          else live = false;
          clearTimeout(retry);
          retry = setTimeout(dial, Math.max(1000, gap()));
        }
        update();
      });
  }
  async function start() {
    try {
      const saved = JSON.parse(store(remote).getItem(shelf(remote)));
      if (saved?.code === code && Date.now() - saved.time < 12 * 3600e3) {
        raw = saved.raw;
        key = await aes(decode(raw));
        joined = true;
        contact = Date.now();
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
      if (key && last && Date.now() - last >= 10500) last = 0;
      if (!remote && key && !joined) seal({ kind: 'accept' });
      // Hører storskærmen intet fra telefonen, kan det være dens egen forbindelse, der er død.
      if (!remote && key && joined && Date.now() - contact > [5e3, 2e4, 6e4, 18e4][redials]) {
        redials++;
        dial();
      }
      ping();
      update();
    }, 3000);
    dial();
  }
  start().catch(() => {
    ready = false;
    update();
  });
  const wake = (event) => {
    if (document.hidden) {
      hiddenAt = Date.now();
      return;
    }
    if (event.type === 'pageshow' && !event.persisted) return;
    const since = remote ? hiddenAt : contact;
    hiddenAt = 0;
    awake = Date.now();
    if (last && Date.now() - last >= 10500) last = 0;
    if (key && since && Date.now() - since > 12000) {
      attempts = 0;
      dial();
    }
    if (remote && key) suspect(800);
    else ping();
    update();
  };
  const network = () => {
    attempts = 0;
    if (ready) dial();
  };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('pageshow', wake);
  window.addEventListener('online', network);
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
      contact = Date.now();
      proof = '';
      seal({ kind: 'accept' });
      update();
    },
    push() {
      revision = id();
      if (key && !remote) state();
    },
    command(action, data, at) {
      // Lige efter opvågning tages trykket imod, mens forbindelsen er på vej.
      const hope = Date.now() - last < 10500 || Date.now() - awake < 8000;
      if (!key || !remote || !hope || queue.length > 60) {
        ping();
        return false;
      }
      queue.push({ action, data, at, since: Date.now() });
      flush();
      return true;
    },
    waiting: () => queue,
    close() {
      cache(null);
      if (key) seal({ kind: 'bye' });
      clearInterval(timer);
      clearTimeout(retry);
      clearTimeout(watch);
      clearTimeout(resend);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pageshow', wake);
      window.removeEventListener('online', network);
      setTimeout(() => {
        closed = true;
        bc?.close();
        coming?.disconnect();
        client?.disconnect();
      }, 160);
    },
  };
}
