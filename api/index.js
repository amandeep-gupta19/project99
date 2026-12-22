/**
 * SitaraVani — Vercel Serverless API Handler
 * Supports permanent storage via Upstash Redis / Vercel KV (when env vars are set)
 * and automatic fallback to /tmp/sitaravani-store.json for zero-config deployments.
 */
const fs = require('fs');
const path = require('path');

const TMP_STORE_PATH = path.join('/tmp', 'sitaravani-store.json');
const REDIS_KEY = 'sitaravani:store:v1';

const DEFAULT_TEMPLATES = [
  {
    id: 'tpl_contact_2days_tough',
    category: 'breakup',
    astro: 'all',
    label: 'Contact in 2 Days (Tough Time)',
    text: 'Aap {partner} ko agle 2 din ke andar Instagram, Facebook ya WhatsApp par zaroor contact karein — abhi wo apne bahut tough time se guzar rahe hain aur unko is waqt sach mein aapki zarurat hai.'
  },
  {
    id: 'tpl_intro_dob',
    category: 'intro',
    astro: 'all',
    label: 'Ask Birth Details',
    text: 'Namaste ji! Exact prediction ke liye kripya apna Naam, Date of Birth, Birth Time aur Partner/Ex ka naam bhejiye — main abhi aapki kundli dekh raha hoon.'
  },
  {
    id: 'tpl_wait_reading',
    category: 'intro',
    astro: 'all',
    label: 'Checking Chart (Wait)',
    text: '2 minute rukiye ji — main abhi aapke grahon ki sthiti (Shukra aur Chandra transit) check kar raha hoon...'
  },
  {
    id: 'tpl_ex_comeback_yes',
    category: 'breakup',
    astro: 'raghav',
    label: 'Ex Wapsi Yog (Strong)',
    text: 'Aapki sthiti dekhkar spasht hai ki breakup pyaar khatam hone se nahi, balki ego aur galatfehmi (Rahu–Mangal effect) ki wajah se hua hai. {partner} ke dil mein feelings abhi bhi zinda hain — wapsi ka bahut strong yog hai.'
  },
  {
    id: 'tpl_ex_miss',
    category: 'breakup',
    astro: 'raghav',
    label: 'Kya Wo Miss Karte Hain?',
    text: 'Haan ji — upar se {partner} strong aur busy dikhne ki koshish kar rahe hain, par raat ke waqt purani baatein aur photos unhe abhi bhi yaad aati hain.'
  },
  {
    id: 'tpl_third_person',
    category: 'breakup',
    astro: 'raghav',
    label: 'Third Person Clarity',
    text: 'Rahu ka asar thoda distraction ya kisi teesre insaan ki salah dikha raha hai, lekin ye temporary phase hai. Bina proof ke gusse mein jhagda na karein — jaldi sach saamne aayega.'
  },
  {
    id: 'tpl_tarot_lovers',
    category: 'tarot',
    astro: 'meera',
    label: 'The Lovers + Two of Cups',
    text: 'Maine {partner} ke naam par cards pull kiye — "The Lovers" aur "Two of Cups" nikla hai! Ye pure soulmate pull aur patch-up ka sabse positive card hai.'
  },
  {
    id: 'tpl_tarot_moon',
    category: 'tarot',
    astro: 'meera',
    label: 'The Moon (Hidden Feelings)',
    text: '{partner} ke liye "The Moon" card aaya hai — wo apni feelings chhupa rahe hain aur overthinking mein fase hain. Pyaar se baat karein, unka confusion shant hoga.'
  },
  {
    id: 'tpl_love_marriage',
    category: 'marriage',
    astro: 'vikram',
    label: 'Love Marriage Yog',
    text: 'Aapki kundli mein 5th aur 7th house ka shubh sambandh ban raha hai — {partner} ke saath Love-cum-Arranged marriage ka bahut mazboot yog hai.'
  },
  {
    id: 'tpl_upay_shukra',
    category: 'upay',
    astro: 'all',
    label: 'Shukrawar Love Upay',
    text: 'Chhota Upay: Har Shukrawar (Friday) ko safed ya light pink kapde pehnein, "Om Shum Shukraya Namah" ka 108 baar jaap karein aur kisi mandir mein mishri ya safed mithai arpit karein.'
  }
];

function getDefaultStore() {
  return {
    config: { manualMode: false },
    sessions: {},
    templates: DEFAULT_TEMPLATES
  };
}

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function readStore() {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const resp = await fetch(`${redis.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redis.token}` }
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json && json.result) {
          const parsed = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
          return normalizeStore(parsed);
        }
      }
    } catch (err) {
      console.error('Redis read fallback:', err.message);
    }
  }

  try {
    if (fs.existsSync(TMP_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_STORE_PATH, 'utf8'));
      return normalizeStore(parsed);
    }
  } catch (_) {}

  return getDefaultStore();
}

function normalizeStore(parsed) {
  const base = getDefaultStore();
  return {
    config: parsed?.config ? { manualMode: Boolean(parsed.config.manualMode) } : base.config,
    sessions: parsed?.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
    templates: Array.isArray(parsed?.templates) && parsed.templates.length > 0 ? parsed.templates : base.templates
  };
}

async function writeStore(data) {
  const serialized = JSON.stringify(data);
  const redis = getRedisConfig();
  if (redis) {
    try {
      await fetch(`${redis.url}/set/${encodeURIComponent(REDIS_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(serialized)
      });
    } catch (err) {
      console.error('Redis write error:', err.message);
    }
  }
  try {
    fs.writeFileSync(TMP_STORE_PATH, serialized);
  } catch (_) {}
}

function nowTimeStr() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata'
  });
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return req.body ? JSON.parse(req.body) : {};
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

module.exports = async function handler(req, res) {
  try {
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const routeParam = parsedUrl.searchParams.get('route');
    let subPath = routeParam !== null
      ? '/' + routeParam.replace(/^\/+/, '')
      : parsedUrl.pathname.replace(/^\/api/, '') || '/';

    const method = (req.method || 'GET').toUpperCase();

    if (subPath === '/config' && method === 'GET') {
      const store = await readStore();
      return sendJson(res, 200, { ...store.config, storage: getRedisConfig() ? 'redis' : 'tmp' });
    }

    if (subPath === '/config' && method === 'POST') {
      const body = await parseJsonBody(req);
      const store = await readStore();
      if (typeof body.manualMode === 'boolean') {
        store.config.manualMode = body.manualMode;
      }
      await writeStore(store);
      return sendJson(res, 200, store.config);
    }

    if (subPath === '/export' && method === 'GET') {
      const store = await readStore();
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="sitaravani-chats-export.json"');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(JSON.stringify({
        exportedAt: new Date().toISOString(),
        storage: getRedisConfig() ? 'Upstash Redis / Vercel KV' : 'Vercel Temp Storage',
        totalSessions: Object.keys(store.sessions).length,
        sessions: Object.values(store.sessions)
      }, null, 2));
    }

    if (subPath === '/sessions' && method === 'GET') {
      const store = await readStore();
      const list = Object.values(store.sessions).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return sendJson(res, 200, { sessions: list, config: store.config });
    }

    if (subPath.startsWith('/sessions/') && subPath.endsWith('/read') && method === 'POST') {
      const sessionId = decodeURIComponent(subPath.slice('/sessions/'.length, -'/read'.length));
      const store = await readStore();
      if (store.sessions[sessionId]) {
        store.sessions[sessionId].unreadByAdmin = 0;
        await writeStore(store);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (subPath.startsWith('/sessions/') && method === 'GET') {
      const sessionId = decodeURIComponent(subPath.slice('/sessions/'.length));
      const store = await readStore();
      return sendJson(res, 200, { session: store.sessions[sessionId] || null, config: store.config });
    }

    if (subPath.startsWith('/sessions/') && method === 'DELETE') {
      const sessionId = decodeURIComponent(subPath.slice('/sessions/'.length));
      const store = await readStore();
      delete store.sessions[sessionId];
      await writeStore(store);
      return sendJson(res, 200, { ok: true });
    }

    if (subPath === '/messages' && method === 'POST') {
      const body = await parseJsonBody(req);
      const { sessionId, astroId = 'raghav', role = 'user', text = '', profile = {} } = body;
      const cleanText = String(text || '').trim();
      if (!sessionId || !cleanText) {
        return sendJson(res, 400, { error: 'sessionId and text are required' });
      }

      const store = await readStore();
      const key = `${sessionId}__${astroId}`;
      if (!store.sessions[key]) {
        store.sessions[key] = {
          id: key,
          clientSessionId: sessionId,
          astroId,
          profile: profile || {},
          messages: [],
          unreadByAdmin: 0,
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
      }

      const session = store.sessions[key];
      if (profile && Object.keys(profile).length > 0) {
        session.profile = { ...session.profile, ...profile };
      }

      const msg = {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        role: role === 'astro' ? 'astro' : 'user',
        text: cleanText,
        time: nowTimeStr(),
        ts: Date.now()
      };
      session.messages.push(msg);
      session.updatedAt = Date.now();
      session.unreadByAdmin = msg.role === 'user' ? (session.unreadByAdmin || 0) + 1 : 0;

      await writeStore(store);
      return sendJson(res, 200, { message: msg, session, config: store.config });
    }

    if (subPath === '/templates' && method === 'GET') {
      const store = await readStore();
      return sendJson(res, 200, { templates: store.templates });
    }

    if (subPath === '/templates' && method === 'POST') {
      const body = await parseJsonBody(req);
      const { label, text, category = 'custom', astro = 'all' } = body;
      if (!label || !text) {
        return sendJson(res, 400, { error: 'label and text required' });
      }
      const store = await readStore();
      const tpl = {
        id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: String(label).trim(),
        text: String(text).trim(),
        category,
        astro
      };
      store.templates.unshift(tpl);
      await writeStore(store);
      return sendJson(res, 200, { template: tpl, templates: store.templates });
    }

    if (subPath.startsWith('/templates/') && method === 'DELETE') {
      const tplId = decodeURIComponent(subPath.slice('/templates/'.length));
      const store = await readStore();
      store.templates = store.templates.filter(t => t.id !== tplId);
      await writeStore(store);
      return sendJson(res, 200, { ok: true, templates: store.templates });
    }

    return sendJson(res, 404, { error: 'Not found', subPath });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
};
