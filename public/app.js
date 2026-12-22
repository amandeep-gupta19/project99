/**
 * SitaraVani — Start Portal + Live Astrologer Chat Controller
 */
(() => {
  const STORAGE_KEYS = {
    profile: 'sitaravani_profile_v1',
    lang: 'sitaravani_lang_v1',
    chats: 'sitaravani_chats_v1',
    apiKey: 'sitaravani_gemini_key_v1'
  };

  const I18N = {
    hi: {
      brandSub: 'Vedic Love & Destiny',
      navHome: 'Start',
      navChat: 'Chat',
      addKundli: 'My Kundli',
      liveBadge: '24×7 Live Vedic & Tarot Consultation',
      portalTitle: 'Apne Dil Ka <span class="gradient-text">Sawaal Poochein</span>',
      portalSub: 'Breakup ke baad wapsi, ex ke dil ka haal, aur love marriage guidance — bas Start dabayein ya aas-paas ke kisi bhi question par tap karein.',
      startBtnLabel: 'Start Consultation',
      chooseAstro: 'Select Your Astrologer',
      yourCosmicProfile: 'Aapki Birth Profile',
      editBtn: 'Edit',
      privacyNote: '100% Private — Aapki chats aur birth details bilkul confidential rehti hain.',
      clearChat: 'New Chat',
      popularQ: 'Popular Sawaal (Tap karke poochein):',
      sendBtn: 'Send',
      chatPlaceholder: "Apna sawaal likhein... jaise 'Mera boyfriend breakup ke baad kab aayega?'",
      profileModalTitle: 'Apni Birth Details (Personalized Readings)',
      yourNameLbl: 'Aapka Naam',
      yourDobLbl: 'Date of Birth',
      birthTimeLbl: 'Birth Time (Optional)',
      birthCityLbl: 'Birth City (Optional)',
      partnerNameOpt: 'Partner / Ex / Crush ka Naam (Optional)',
      cancelBtn: 'Cancel',
      saveProfileBtn: 'Save Kundli Profile'
    },
    en: {
      brandSub: 'Vedic Love & Destiny',
      navHome: 'Start',
      navChat: 'Chat',
      addKundli: 'My Kundli',
      liveBadge: '24×7 Live Vedic & Tarot Consultation',
      portalTitle: 'Ask Your Heart’s <span class="gradient-text">Deepest Question</span>',
      portalSub: 'Ex-back timing, hidden feelings, and relationship guidance — hit Start or tap any popping question around you.',
      startBtnLabel: 'Start Consultation',
      chooseAstro: 'Select Your Astrologer',
      yourCosmicProfile: 'Your Birth Profile',
      editBtn: 'Edit',
      privacyNote: '100% Private — Your chats and birth details remain strictly confidential.',
      clearChat: 'New Chat',
      popularQ: 'Popular Questions (Tap to ask):',
      sendBtn: 'Send',
      chatPlaceholder: "Ask your question... e.g. 'When will my boyfriend come back after breakup?'",
      profileModalTitle: 'Your Birth Profile (Personalized Readings)',
      yourNameLbl: 'Your Name',
      yourDobLbl: 'Date of Birth',
      birthTimeLbl: 'Birth Time (Optional)',
      birthCityLbl: 'Birth City (Optional)',
      partnerNameOpt: 'Partner / Ex / Crush Name (Optional)',
      cancelBtn: 'Cancel',
      saveProfileBtn: 'Save Kundli Profile'
    }
  };

  // Surrounding Pop-Up Message Pool (ONLY clean questions + professional vector icons)
  const POP_MESSAGES = {
    hi: [
      { icon: 'heartCrack', text: 'Mera boyfriend breakup ke baad kab wapas aayega?' },
      { icon: 'moon', text: 'Kya mera ex abhi bhi mujhe yaad karta hai?' },
      { icon: 'ban', text: 'Ex ne block kar diya, unblock kab karega?' },
      { icon: 'chat', text: 'Wo mujhe pehla text ya call kab karega?' },
      { icon: 'rings', text: 'Meri love marriage hogi ya arranged?' },
      { icon: 'users', text: 'Kya uske life mein koi third person hai?' },
      { icon: 'mail', text: 'Mera crush mujhe propose kab karega?' },
      { icon: 'heart', text: 'Kya hum dono ka dobara patch-up hoga?' },
      { icon: 'sparkle', text: 'Kya wo mujhse sachcha pyaar karta hai?' },
      { icon: 'orbit', text: 'Meri shadi kab aur kis se hogi?' }
    ],
    en: [
      { icon: 'heartCrack', text: 'When will my boyfriend come back after breakup?' },
      { icon: 'moon', text: 'Does my ex still miss and think about me?' },
      { icon: 'ban', text: 'My ex blocked me — when will they unblock me?' },
      { icon: 'chat', text: 'When will they finally text or call me?' },
      { icon: 'rings', text: 'Will I have a love marriage or arranged?' },
      { icon: 'users', text: 'Is there a third person between us?' },
      { icon: 'mail', text: 'When will my crush confess their feelings?' },
      { icon: 'heart', text: 'Will we ever patch up and reunite?' },
      { icon: 'sparkle', text: 'Does my partner truly love me?' },
      { icon: 'orbit', text: 'When and whom will I marry?' }
    ]
  };

  const QUICK_PROMPTS = {
    hi: [
      'Mera boyfriend breakup ke baad kab wapas aayega?',
      'Kya mera ex abhi bhi mujhe yaad karta hai?',
      'Meri love marriage hogi ya arranged?',
      'Mera crush mujhe propose kab karega?',
      'Kya mere partner ke life mein koi third person hai?',
      'Mera ex mujhe unblock aur text kab karega?'
    ],
    en: [
      'When will my boyfriend come back after breakup?',
      'Does my ex still miss and think about me?',
      'Will I have a love marriage or arranged?',
      'When will my crush confess their feelings?',
      'Is there a third person interfering between us?',
      'When will my ex unblock or text me?'
    ]
  };

  function createFreshSessionId() {
    return 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  // App State — Always starts fresh on new visit/tab so every closed chat begins anew
  const state = {
    sessionId: createFreshSessionId(),
    serverOnline: false,
    manualMode: false,
    lang: localStorage.getItem(STORAGE_KEYS.lang) || 'hi',
    activeSection: 'portal-section',
    activeAstroId: 'raghav',
    profile: {},
    chats: {},
    apiKey: localStorage.getItem(STORAGE_KEYS.apiKey) || '',
    popCursor: 8,
    popIntervalId: null
  };

  // Clear any legacy stored chat/profile so closed sessions never bleed into a new chat
  localStorage.removeItem(STORAGE_KEYS.profile);
  localStorage.removeItem(STORAGE_KEYS.chats);
  localStorage.removeItem('sitaravani_session_id_v1');

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichText(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  function nowTimeStr() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEYS.lang, state.lang);
  }

  function resetFreshSession() {
    // Archive old chat safely in server data/store.json; start 100% fresh session & details
    state.sessionId = createFreshSessionId();
    state.profile = {};
    state.chats = {};
    renderMiniProfile();
    ensureGreeting(state.activeAstroId);
    renderChatMessages();
  }

  // =========================================================
  // 1. COSMIC STARFIELD ANIMATION
  // =========================================================
  function initStarfield() {
    const canvas = document.getElementById('starfield');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(130, Math.floor((canvas.width * canvas.height) / 11000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.3,
        alpha: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.015 + 0.004,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.75 ? '#fde68a' : (Math.random() > 0.5 ? '#f9a8d4' : '#ffffff')
      }));
    }

    function draw(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        const twinkle = 0.4 + 0.6 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
  }

  // =========================================================
  // 2. SURROUNDING POP-UP QUESTIONS ENGINE
  // =========================================================
  function createBubbleInnerHtml(item) {
    return `
      <span class="pop-avatar">${AstroIcons.svg(item.icon || 'sparkle', 16)}</span>
      <span class="pop-text">${escapeHtml(item.text)}</span>
    `;
  }

  function handleBubbleClick(item) {
    switchSection('chat-section');
    if (item.text) {
      sendChatMessage(item.text);
    }
  }

  function renderPopBubbles() {
    const layer = document.getElementById('popBubblesLayer');
    if (!layer) return;

    const pool = POP_MESSAGES[state.lang];
    const initial = pool.slice(0, 8);
    state.popCursor = 8 % pool.length;

    layer.innerHTML = '';
    initial.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pop-bubble pop-slot-${idx}`;
      btn.style.setProperty('--pop-delay', `${(idx * 0.14).toFixed(2)}s`);
      btn.style.setProperty('--float-dur', `${(4.6 + (idx % 4) * 0.7).toFixed(1)}s`);
      btn.innerHTML = createBubbleInnerHtml(item);
      btn._popItem = item;
      btn.addEventListener('click', e => {
        e.stopPropagation();
        handleBubbleClick(btn._popItem);
      });
      layer.appendChild(btn);
    });

    startPopRotation();
  }

  function startPopRotation() {
    if (state.popIntervalId) clearInterval(state.popIntervalId);
    state.popIntervalId = setInterval(() => {
      if (state.activeSection !== 'portal-section') return;
      const layer = document.getElementById('popBubblesLayer');
      if (!layer) return;
      const bubbles = layer.querySelectorAll('.pop-bubble');
      if (!bubbles.length) return;

      const slotIdx = Math.floor(Math.random() * bubbles.length);
      const target = bubbles[slotIdx];
      if (target.matches(':hover')) return;

      const pool = POP_MESSAGES[state.lang];
      const nextItem = pool[state.popCursor % pool.length];
      state.popCursor = (state.popCursor + 1) % pool.length;

      target._popItem = nextItem;
      target.classList.remove('is-popping');
      void target.offsetWidth;
      target.innerHTML = createBubbleInnerHtml(nextItem);
      target.classList.add('is-popping');
    }, 3400);
  }

  // =========================================================
  // 3. LANGUAGE & NAVIGATION (ONLY START & CHAT)
  // =========================================================
  function applyLanguage() {
    const dict = I18N[state.lang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.innerHTML = dict[key];
    });
    document.getElementById('chatInput').placeholder = dict.chatPlaceholder;
    document.getElementById('langLabel').textContent = state.lang === 'hi' ? 'Hinglish' : 'English';

    renderPopBubbles();
    renderAstrologers();
    renderMiniProfile();
    renderQuickPrompts();
    renderChatMessages();
  }

  function switchSection(targetId) {
    state.activeSection = targetId;
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.target === targetId);
    });
    document.querySelectorAll('.app-section').forEach(sec => {
      sec.classList.toggle('active', sec.id === targetId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (targetId === 'chat-section') {
      const inp = document.getElementById('chatInput');
      if (inp) inp.focus();
    }
  }

  // =========================================================
  // 4. LIVE ASTROLOGER CHAT SYSTEM
  // =========================================================
  function ensureGreeting(astroId) {
    if (!state.chats[astroId] || state.chats[astroId].length === 0) {
      const astro = AstroEngine.ASTROLOGERS[astroId];
      state.chats[astroId] = [{
        role: 'astro',
        text: astro.greeting[state.lang],
        time: nowTimeStr()
      }];
      saveState();
    }
  }

  function renderAstrologers() {
    const container = document.getElementById('astrologerList');
    container.innerHTML = Object.values(AstroEngine.ASTROLOGERS).map(a => `
      <button class="astro-option ${a.id === state.activeAstroId ? 'active' : ''}" data-astro="${a.id}">
        <div class="astro-avatar">${AstroIcons.svg(a.icon || 'sparkle', 20)}</div>
        <div class="astro-meta">
          <strong>${escapeHtml(a.name)}</strong>
          <small>${escapeHtml(a.title[state.lang])}</small>
          <div class="astro-rating">${AstroIcons.svg('star', 11)} ${a.rating} • ${a.consultations} chats</div>
        </div>
      </button>
    `).join('');

    container.querySelectorAll('.astro-option').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeAstroId = btn.dataset.astro;
        ensureGreeting(state.activeAstroId);
        renderAstrologers();
        renderChatHeader();
        renderChatMessages();
        syncActiveChatFromServer();
      });
    });

    renderChatHeader();
  }

  function renderChatHeader() {
    const astro = AstroEngine.ASTROLOGERS[state.activeAstroId];
    document.getElementById('activeAstroAvatar').innerHTML = AstroIcons.svg(astro.icon || 'sparkle', 22);
    document.getElementById('activeAstroName').textContent = astro.name;
    document.getElementById('activeAstroTitle').innerHTML =
      `${escapeHtml(astro.title[state.lang])} • <span class="online-text">Online</span>`;

    const badge = document.getElementById('aiModeBadge');
    if (state.serverOnline && state.manualMode) {
      badge.textContent = 'Live Astrologer';
    } else {
      badge.textContent = state.apiKey ? 'Live Gemini AI' : 'Vedic Engine';
    }
  }

  function renderQuickPrompts() {
    const wrap = document.getElementById('quickPrompts');
    wrap.innerHTML = QUICK_PROMPTS[state.lang].map(q =>
      `<button type="button" class="prompt-chip">${escapeHtml(q)}</button>`
    ).join('');

    wrap.querySelectorAll('.prompt-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        sendChatMessage(chip.textContent.trim());
      });
    });
  }

  function renderChatMessages() {
    ensureGreeting(state.activeAstroId);
    const feed = document.getElementById('chatMessages');
    const astro = AstroEngine.ASTROLOGERS[state.activeAstroId];
    const msgs = state.chats[state.activeAstroId] || [];

    const lastMsg = msgs[msgs.length - 1];
    const showWaiting = state.serverOnline && state.manualMode && lastMsg && lastMsg.role === 'user';
    const waitLabel = state.lang === 'hi'
      ? `${astro.name} aapka sawaal padh rahe hain...`
      : `${astro.name} is reading your chart...`;

    feed.innerHTML = msgs.map(m => `
      <div class="msg-row ${m.role}">
        ${m.role === 'astro' ? `<div class="astro-avatar" style="width:34px;height:34px;">${AstroIcons.svg(astro.icon || 'sparkle', 16)}</div>` : ''}
        <div class="msg-bubble">
          <div>${formatRichText(m.text)}</div>
          <span class="msg-time">${escapeHtml(m.time)}</span>
        </div>
      </div>
    `).join('') + (showWaiting ? `
      <div class="msg-row astro" id="waitingHumanIndicator">
        <div class="astro-avatar" style="width:34px;height:34px;">${AstroIcons.svg(astro.icon || 'sparkle', 16)}</div>
        <div class="msg-bubble">
          <div style="font-size:0.82rem;color:var(--gold-soft);margin-bottom:0.2rem;">${escapeHtml(waitLabel)}</div>
          <div class="typing-dots"><span></span><span></span><span></span></div>
        </div>
      </div>
    ` : '');

    feed.scrollTop = feed.scrollHeight;
  }

  function appendTypingIndicator() {
    const feed = document.getElementById('chatMessages');
    const astro = AstroEngine.ASTROLOGERS[state.activeAstroId];
    const row = document.createElement('div');
    row.className = 'msg-row astro';
    row.id = 'typingIndicator';
    row.innerHTML = `
      <div class="astro-avatar" style="width:34px;height:34px;">${AstroIcons.svg(astro.icon || 'sparkle', 16)}</div>
      <div class="msg-bubble">
        <div class="typing-dots"><span></span><span></span><span></span></div>
      </div>
    `;
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
  }

  async function syncActiveChatFromServer() {
    if (window.location.protocol === 'file:') return;
    try {
      const key = `${state.sessionId}__${state.activeAstroId}`;
      const res = await fetch(`/api/sessions/${encodeURIComponent(key)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      state.serverOnline = true;
      if (data.config && typeof data.config.manualMode === 'boolean') {
        const changed = state.manualMode !== data.config.manualMode;
        state.manualMode = data.config.manualMode;
        if (changed) renderChatHeader();
      } else {
        renderChatHeader();
      }

      if (data.session && Array.isArray(data.session.messages) && data.session.messages.length > 0) {
        const astro = AstroEngine.ASTROLOGERS[state.activeAstroId];
        const greeting = { role: 'astro', text: astro.greeting[state.lang], time: '' };
        const merged = [greeting, ...data.session.messages.map(m => ({
          role: m.role,
          text: m.text,
          time: m.time || ''
        }))];

        const prev = state.chats[state.activeAstroId] || [];
        const prevSig = prev.map(m => `${m.role}:${m.text}`).join('|');
        const nextSig = merged.map(m => `${m.role}:${m.text}`).join('|');
        if (prevSig !== nextSig) {
          state.chats[state.activeAstroId] = merged;
          saveState();
          renderChatMessages();
        }
      }
    } catch (_) {}
  }

  async function callLiveGeminiAstro(question, astro, history = []) {
    const p = state.profile;
    const zodiac = p.dob ? AstroEngine.getZodiacFromDOB(p.dob) : null;
    const recentChat = history.slice(-8).map(m => `${m.role === 'user' ? 'User' : astro.name}: ${m.text}`).join('\n');
    const systemPrompt = `You are ${astro.name}, a real, warm, empathetic Indian Vedic Astrologer (${astro.title.en}) chatting 1-on-1 like a real human on WhatsApp/chat.
Speak in ${state.lang === 'hi' ? 'natural, warm conversational Hinglish (like a real human Pandit/Tarot reader, NO robotic bullet lists, NO markdown headers)' : 'warm, natural conversational English (NO bullet lists)'}.
Known user details: Name=${p.name || 'Unknown'}, DOB=${p.dob || 'Unknown'}, Zodiac=${zodiac ? zodiac.hindi : 'Unknown'}, Boyfriend/Girlfriend/Ex Name=${p.partnerName || 'Unknown'}.
Rules:
- If the user asks about their boyfriend/girlfriend/ex and you do NOT know their partner's name yet, warmly ask for their partner's name first before giving a full reading.
- Once you know the partner's name, use their actual name naturally in your reply and mention their Name-Rashi / Venus-Moon energy.
- Keep replies concise (3-5 natural sentences) and end with a gentle human follow-up question.`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(state.apiKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nRecent conversation:\n${recentChat}\n\nLatest message from user: ${question}` }] }]
      })
    });
    if (!resp.ok) throw new Error('Gemini API error');
    const data = await resp.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  }

  async function sendChatMessage(text) {
    const clean = text.trim();
    if (!clean) return;

    ensureGreeting(state.activeAstroId);
    const prevHistory = [...(state.chats[state.activeAstroId] || [])];

    // Automatically detect User Name & Boyfriend/Girlfriend Name from what they typed!
    const extracted = AstroEngine.extractEntitiesFromChat(clean, prevHistory, state.profile);
    if (Object.keys(extracted).length > 0) {
      state.profile = { ...state.profile, ...extracted };
      renderMiniProfile();
    }

    state.chats[state.activeAstroId].push({ role: 'user', text: clean, time: nowTimeStr() });
    saveState();

    let serverHandledManual = false;
    if (window.location.protocol !== 'file:') {
      try {
        const resp = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: state.sessionId,
            astroId: state.activeAstroId,
            role: 'user',
            text: clean,
            profile: state.profile
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          state.serverOnline = true;
          state.manualMode = Boolean(data.config?.manualMode);
          renderChatHeader();
          if (state.manualMode) {
            serverHandledManual = true;
          }
        }
      } catch (_) {
        state.serverOnline = false;
      }
    }

    renderChatMessages();

    if (serverHandledManual) {
      return;
    }

    appendTypingIndicator();

    const astro = AstroEngine.ASTROLOGERS[state.activeAstroId];
    const currentHistory = state.chats[state.activeAstroId] || [];
    let reply = null;

    if (state.apiKey) {
      try {
        reply = await callLiveGeminiAstro(clean, astro, currentHistory);
      } catch (err) {
        console.warn('Falling back to built-in Human Astro Engine:', err);
      }
    }

    if (!reply) {
      // Natural human reading & typing pause
      await new Promise(r => setTimeout(r, 1150));
      reply = AstroEngine.generateAstroReply(clean, state.profile, state.activeAstroId, state.lang, currentHistory);
    }

    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();

    state.chats[state.activeAstroId].push({ role: 'astro', text: reply, time: nowTimeStr() });
    saveState();
    renderChatMessages();

    if (state.serverOnline) {
      fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: state.sessionId,
          astroId: state.activeAstroId,
          role: 'astro',
          text: reply
        })
      }).catch(() => {});
    }
  }

  // =========================================================
  // 5. USER BIRTH PROFILE (MY KUNDLI)
  // =========================================================
  function renderMiniProfile() {
    const box = document.getElementById('miniProfileSummary');
    const p = state.profile;
    const btnText = document.getElementById('profileBtnText');

    if (p.name || p.dob) {
      const z = p.dob ? AstroEngine.getZodiacFromDOB(p.dob) : null;
      const nak = p.dob ? AstroEngine.getNakshatra(p.dob, p.name) : null;
      btnText.textContent = p.name ? `${p.name} ${z ? z.symbol : ''}` : I18N[state.lang].addKundli;
      box.innerHTML = `
        <strong>${escapeHtml(p.name || 'Guest')}</strong>${z ? ` • ${escapeHtml(z.symbol + ' ' + (state.lang === 'hi' ? z.hindi : z.name))}` : ''}<br/>
        ${nak ? `<span>Nakshatra: ${escapeHtml(nak)}</span><br/>` : ''}
        ${p.partnerName ? `<span>Partner/Ex: <strong>${escapeHtml(p.partnerName)}</strong></span>` : ''}
      `;
    } else {
      btnText.textContent = I18N[state.lang].addKundli;
      box.innerHTML = state.lang === 'hi'
        ? 'Apni DOB add karein taaki Astrologer aapki Rashi & Nakshatra ke hisaab se exact prediction de sakein.'
        : 'Add your DOB so the astrologer personalizes readings to your Zodiac & Nakshatra.';
    }
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  // =========================================================
  // 6. EVENT LISTENERS & BOOTSTRAP
  // =========================================================
  function initEvents() {
    const closeAndGoStart = () => {
      const hasActiveMessages = Object.values(state.chats).some(list => list.some(m => m.role === 'user'));
      if (state.activeSection === 'chat-section' && hasActiveMessages) {
        resetFreshSession();
      }
      switchSection('portal-section');
    };

    document.getElementById('brandHomeBtn').addEventListener('click', closeAndGoStart);
    document.getElementById('centerStartBtn').addEventListener('click', e => {
      e.stopPropagation();
      switchSection('chat-section');
    });

    // Nav tabs (Start & Chat only)
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.target === 'portal-section') {
          closeAndGoStart();
        } else {
          switchSection(btn.dataset.target);
        }
      });
    });

    // Clicking anywhere on the Start Portal opens the Chat Box
    document.getElementById('portal-section').addEventListener('click', e => {
      if (e.target.closest('.pop-bubble, #centerStartBtn')) return;
      switchSection('chat-section');
    });

    // Pressing Enter, Space, or typing any letter on Start opens Chat Box
    document.addEventListener('keydown', e => {
      if (state.activeSection !== 'portal-section') return;
      if (!document.getElementById('profileModal').classList.contains('hidden')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchSection('chat-section');
      } else if (e.key.length === 1) {
        switchSection('chat-section');
        const inp = document.getElementById('chatInput');
        if (inp) inp.focus();
      }
    });

    // Language toggle
    document.getElementById('langToggle').addEventListener('click', () => {
      state.lang = state.lang === 'hi' ? 'en' : 'hi';
      saveState();
      applyLanguage();
    });

    // Chat submit & clear
    document.getElementById('chatForm').addEventListener('submit', e => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const val = input.value;
      input.value = '';
      sendChatMessage(val);
    });

    document.getElementById('clearChatBtn').addEventListener('click', () => {
      resetFreshSession();
      const inp = document.getElementById('chatInput');
      if (inp) inp.focus();
    });

    document.getElementById('closeChatBtn').addEventListener('click', () => {
      resetFreshSession();
      switchSection('portal-section');
    });

    // Modals open/close
    const openProf = () => {
      document.getElementById('profName').value = state.profile.name || '';
      document.getElementById('profDob').value = state.profile.dob || '';
      document.getElementById('profTime').value = state.profile.time || '';
      document.getElementById('profCity').value = state.profile.city || '';
      document.getElementById('profPartner').value = state.profile.partnerName || '';
      openModal('profileModal');
    };
    document.getElementById('openProfileBtn').addEventListener('click', openProf);
    document.getElementById('editProfileInline').addEventListener('click', openProf);

    document.querySelectorAll('[data-close]').forEach(el => {
      el.addEventListener('click', () => closeModal(el.dataset.close));
    });

    // Profile Save
    document.getElementById('profileForm').addEventListener('submit', e => {
      e.preventDefault();
      state.profile = {
        name: document.getElementById('profName').value.trim(),
        dob: document.getElementById('profDob').value,
        time: document.getElementById('profTime').value,
        city: document.getElementById('profCity').value.trim(),
        partnerName: document.getElementById('profPartner').value.trim()
      };
      saveState();
      renderMiniProfile();
      closeModal('profileModal');
    });
  }

  // Boot
  initStarfield();
  initEvents();
  applyLanguage();
  syncActiveChatFromServer();
  setInterval(syncActiveChatFromServer, 1200);
})();
