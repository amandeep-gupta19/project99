const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const DEFAULT_TEMPLATES = [
  {
    id: 'tpl_contact_2days_tough',
    category: 'breakup',
    astro: 'all',
    label: 'Contact in 2 Days (Tough Time)',
    text: 'Aap {partner} ko agle 2 din ke andar Instagram, Facebook ya WhatsApp par zaroor contact karein — abhi wo apne bahut tough time se guzar rahe hain aur unko is waqt sach mein aapki zarurat hai.'
  },
  // Intro & Birth Details
  {
    id: 'tpl_intro_dob',
    category: 'intro',
    astro: 'all',
    label: '🙏 Ask Birth Details',
    text: 'Namaste ji! 🙏 Exact prediction ke liye kripya apna Naam, Date of Birth, Birth Time aur Partner/Ex ka naam bhejiye — main abhi aapki kundli dekh raha hoon.'
  },
  {
    id: 'tpl_wait_reading',
    category: 'intro',
    astro: 'all',
    label: '⏳ Checking Chart (Wait)',
    text: '2 minute rukiye ji 🪐 Main aapke grahon ki sthiti (Shukra aur Chandra transit) check kar raha hoon...'
  },

  // Breakup & Ex-Back (Acharya Raghav)
  {
    id: 'tpl_ex_comeback_yes',
    category: 'breakup',
    astro: 'raghav',
    label: '💔 Ex Wapsi Yog (Strong)',
    text: 'Aapki sthiti dekhkar spasht hai ki breakup pyaar khatam hone se nahi, balki ego aur galatfehmi (Rahu–Mangal effect) ki wajah se hua hai. Unke dil mein feelings abhi bhi zinda hain — wapsi ka bahut strong yog hai! ✨'
  },
  {
    id: 'tpl_ex_timing_15',
    category: 'breakup',
    astro: 'raghav',
    label: '⏳ 15–21 Din Mein Contact',
    text: 'Grahon ke anusaar agle 15 se 21 dino ke andar unki taraf se pehla indirect sign (status view, unblock ya casual message) aane ka shubh yog ban raha hai. 💫'
  },
  {
    id: 'tpl_ex_nocontact',
    category: 'breakup',
    astro: 'raghav',
    label: '🚫 No-Contact Advice',
    text: 'Abhi agle 7 se 11 din tak baar-baar call, text ya emotional messages mat bhejein. Aapki shant silence unhe aapki kami mehsoos karayegi aur Shukra attraction badhayega.'
  },
  {
    id: 'tpl_ex_miss',
    category: 'breakup',
    astro: 'raghav',
    label: '💭 Kya Wo Miss Karte Hain?',
    text: 'Haan ji — upar se wo strong aur busy dikhne ki koshish kar rahe hain, par raat ke waqt purani baatein aur photos unhe abhi bhi yaad aati hain. Bas ego ki wajah se pehla message karne se ruk rahe hain.'
  },
  {
    id: 'tpl_third_person',
    category: 'breakup',
    astro: 'raghav',
    label: '🔮 Third Person Clarity',
    text: 'Rahu ka asar thoda distraction ya kisi teesre insaan ki salah/interference dikha raha hai, lekin ye temporary phase hai. Bina proof ke gusse mein jhagda na karein — jaldi sach saamne aayega.'
  },

  // Tarot Meera
  {
    id: 'tpl_tarot_lovers',
    category: 'tarot',
    astro: 'meera',
    label: '🃏 The Lovers + Two of Cups',
    text: 'Maine aapke liye cards pull kiye 🌙✨ — "The Lovers" aur "Two of Cups" nikla hai! Ye pure soulmate pull aur patch-up ka sabse positive card hai. Energy aapke favor mein shift ho rahi hai 💞'
  },
  {
    id: 'tpl_tarot_moon',
    category: 'tarot',
    astro: 'meera',
    label: '🌙 The Moon (Hidden Feelings)',
    text: 'Aapke partner ke liye "The Moon" card aaya hai 🌙 — wo apni feelings chhupa rahe hain aur overthinking mein fase hain. Thoda space dein, unka confusion khud shant hoga.'
  },
  {
    id: 'tpl_tarot_wheel',
    category: 'tarot',
    astro: 'meera',
    label: '☸️ Wheel of Fortune (Twist)',
    text: '"Wheel of Fortune" card aaya hai ✨ — kismat ka pahiya ghoom raha hai! Agle 3 hafton mein ek unexpected message ya achanak baat shuru hone ka strong sign hai.'
  },
  {
    id: 'tpl_tarot_crush',
    category: 'tarot',
    astro: 'meera',
    label: '💌 Crush Feelings Reading',
    text: 'Cards bata rahe hain ki aapka crush aapko genuinely notice karta hai aur soft feelings rakhta hai 💗 Abhi thoda shy/hesitant hain, par jaldi closeness aur sweet conversation badhegi!'
  },

  // Kundli & Marriage (Pandit Vikram)
  {
    id: 'tpl_love_marriage',
    category: 'marriage',
    astro: 'vikram',
    label: '💍 Love Marriage Yog',
    text: 'Aapki kundli mein 5th aur 7th house ka shubh sambandh ban raha hai 🪐 — Love-cum-Arranged marriage ka bahut mazboot yog hai! Shuruat mein family thoda hesitate karegi, par dhairya rakhne par maan jayegi.'
  },
  {
    id: 'tpl_kundli_guna',
    category: 'marriage',
    astro: 'vikram',
    label: '✨ 36-Guna Match Shubh',
    text: 'Aap dono ki rashi aur nakshatra mein accha taalmel dikh raha hai (24+ Guna yog). Emotional bonding mazboot hai — bas chhoti ego clashes par control rakhein.'
  },
  {
    id: 'tpl_manglik_calm',
    category: 'marriage',
    astro: 'vikram',
    label: '🔥 Manglik Check (No Fear)',
    text: 'Ghabrane ki koi zaroorat nahi hai ji 🙏 Anshik Manglik yog saral Vedic upay se bilkul shant ho jata hai aur love marriage mein koi badi badha nahi banega.'
  },

  // Remedies / Upay
  {
    id: 'tpl_upay_shukra',
    category: 'upay',
    astro: 'all',
    label: '🌸 Shukrawar Love Upay',
    text: '🌸 Chhota Upay: Har Shukrawar (Friday) ko safed ya light pink kapde pehnein, "Om Shum Shukraya Namah" ka 108 baar jaap karein aur kisi mandir mein mishri ya safed mithai arpit karein. Isse pyaar aur attraction badhta hai.'
  },
  {
    id: 'tpl_upay_shanti',
    category: 'upay',
    astro: 'all',
    label: '🌕 Heartbreak Shanti Upay',
    text: '🌕 Mann ki Shanti ka Upay: Somwar ko Shivling par jal aur kacha doodh chadhayein. Overthinking kam hogi aur positive energy aapki taraf attract hogi. Shubh Aashirwad! 🙏'
  }
];

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const initial = {
      config: { manualMode: false },
      sessions: {},
      templates: DEFAULT_TEMPLATES
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
  }
}

function readStore() {
  ensureStore();
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    if (!parsed.config) parsed.config = { manualMode: false };
    if (!parsed.sessions) parsed.sessions = {};
    if (!Array.isArray(parsed.templates) || parsed.templates.length === 0) {
      parsed.templates = DEFAULT_TEMPLATES;
    }
    return parsed;
  } catch {
    return { config: { manualMode: false }, sessions: {}, templates: DEFAULT_TEMPLATES };
  }
}

function writeStore(data) {
  ensureStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function nowTimeStr() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const server = http.createServer(async (req, res) => {
  const fullUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = fullUrl.pathname;

  // =========================================================
  // API ROUTES FOR LIVE USER <-> ASTROLOGER CHAT & TEMPLATES
  // =========================================================
  try {
    if (pathname === '/api/config' && req.method === 'GET') {
      const store = readStore();
      return sendJson(res, 200, store.config);
    }

    if (pathname === '/api/config' && req.method === 'POST') {
      const body = await readBody(req);
      const store = readStore();
      if (typeof body.manualMode === 'boolean') {
        store.config.manualMode = body.manualMode;
      }
      writeStore(store);
      return sendJson(res, 200, store.config);
    }

    if (pathname === '/api/export' && req.method === 'GET') {
      const store = readStore();
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="sitaravani-chats-export.json"',
        'Cache-Control': 'no-store'
      });
      return res.end(JSON.stringify({
        exportedAt: new Date().toISOString(),
        storageFile: STORE_PATH,
        totalSessions: Object.keys(store.sessions).length,
        sessions: Object.values(store.sessions)
      }, null, 2));
    }

    if (pathname === '/api/sessions' && req.method === 'GET') {
      const store = readStore();
      const list = Object.values(store.sessions).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return sendJson(res, 200, { sessions: list, config: store.config });
    }

    if (pathname.startsWith('/api/sessions/') && pathname.endsWith('/read') && req.method === 'POST') {
      const sessionId = decodeURIComponent(pathname.slice('/api/sessions/'.length, -'/read'.length));
      const store = readStore();
      if (store.sessions[sessionId]) {
        store.sessions[sessionId].unreadByAdmin = 0;
        writeStore(store);
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith('/api/sessions/') && req.method === 'GET') {
      const sessionId = decodeURIComponent(pathname.slice('/api/sessions/'.length));
      const store = readStore();
      const session = store.sessions[sessionId] || null;
      return sendJson(res, 200, { session, config: store.config });
    }

    if (pathname.startsWith('/api/sessions/') && req.method === 'DELETE') {
      const sessionId = decodeURIComponent(pathname.slice('/api/sessions/'.length));
      const store = readStore();
      delete store.sessions[sessionId];
      writeStore(store);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/messages' && req.method === 'POST') {
      const body = await readBody(req);
      const { sessionId, astroId = 'raghav', role = 'user', text = '', profile = {} } = body;
      const cleanText = String(text || '').trim();
      if (!sessionId || !cleanText) {
        return sendJson(res, 400, { error: 'sessionId and text are required' });
      }

      const store = readStore();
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
      if (msg.role === 'user') {
        session.unreadByAdmin = (session.unreadByAdmin || 0) + 1;
      } else {
        session.unreadByAdmin = 0;
      }

      writeStore(store);
      return sendJson(res, 200, { message: msg, session, config: store.config });
    }

    if (pathname === '/api/templates' && req.method === 'GET') {
      const store = readStore();
      return sendJson(res, 200, { templates: store.templates });
    }

    if (pathname === '/api/templates' && req.method === 'POST') {
      const body = await readBody(req);
      const { label, text, category = 'custom', astro = 'all' } = body;
      if (!label || !text) {
        return sendJson(res, 400, { error: 'label and text required' });
      }
      const store = readStore();
      const tpl = {
        id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: String(label).trim(),
        text: String(text).trim(),
        category,
        astro
      };
      store.templates.unshift(tpl);
      writeStore(store);
      return sendJson(res, 200, { template: tpl, templates: store.templates });
    }

    if (pathname.startsWith('/api/templates/') && req.method === 'DELETE') {
      const tplId = decodeURIComponent(pathname.slice('/api/templates/'.length));
      const store = readStore();
      store.templates = store.templates.filter(t => t.id !== tplId);
      writeStore(store);
      return sendJson(res, 200, { ok: true, templates: store.templates });
    }
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Server error' });
  }

  // =========================================================
  // STATIC FILE SERVING (from public/)
  // =========================================================
  const mappedPath = pathname === '/' ? '/index.html' : (pathname === '/admin' ? '/admin.html' : pathname);
  const safePath = path.normalize(mappedPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain' });
      return res.end(err.code === 'ENOENT' ? 'Not Found' : 'Server Error');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`✦ SitaraVani Astro website running at http://127.0.0.1:${PORT}`);
  console.log(`✦ Astrologer Live Reply Desk running at http://127.0.0.1:${PORT}/admin.html`);
});
