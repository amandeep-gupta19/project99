/**
 * SitaraVani — Astrologer Live Reply Desk Controller
 */
(() => {
  const ASTRO_INFO = {
    raghav: { name: 'Acharya Raghav Shastri', icon: 'sun', role: 'Love & Breakup Reunion Specialist' },
    meera: { name: 'Tarot Meera Devi', icon: 'moon', role: 'Ex-Back, Soulmate & Tarot Reader' },
    vikram: { name: 'Pandit Vikram Joshi', icon: 'orbit', role: 'Kundli Milan & Love Marriage Expert' }
  };

  const state = {
    sessions: [],
    templates: [],
    activeSessionId: null,
    astroFilter: 'all',
    tplCategory: 'all',
    manualMode: true,
    lastMsgCount: 0
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opts
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function getActiveSession() {
    return state.sessions.find(s => s.id === state.activeSessionId) || null;
  }

  function updateManualModeUI() {
    const toggle = document.getElementById('manualModeToggle');
    const label = document.getElementById('manualModeLabel');
    toggle.checked = state.manualMode;
    label.textContent = state.manualMode
      ? 'Live Manual Reply: ON'
      : 'Human Auto-Chat: ON';
  }

  function fillTemplateVars(rawText) {
    const session = getActiveSession();
    const p = session?.profile || {};
    const partner = p.partnerName?.trim() || 'aapka partner';
    const user = p.name?.trim() || 'ji';
    return String(rawText || '')
      .replace(/\{partner\}/gi, partner)
      .replace(/\{user\}/gi, user);
  }

  async function fetchSessions() {
    try {
      const data = await api('/api/sessions');
      state.sessions = data.sessions || [];
      if (data.config && typeof data.config.manualMode === 'boolean') {
        state.manualMode = data.config.manualMode;
        updateManualModeUI();
      }

      if (!state.activeSessionId && state.sessions.length > 0) {
        state.activeSessionId = state.sessions[0].id;
        markSessionRead(state.activeSessionId);
      }

      renderSessions();
      renderActiveChat();
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
    }
  }

  async function fetchTemplates() {
    try {
      const data = await api('/api/templates');
      state.templates = data.templates || [];
      renderTemplates();
    } catch (err) {
      console.error('Failed to fetch templates:', err);
    }
  }

  async function markSessionRead(sessionId) {
    try {
      await api(`/api/sessions/${encodeURIComponent(sessionId)}/read`, { method: 'POST' });
    } catch (_) {}
  }

  function renderSessions() {
    const listEl = document.getElementById('sessionsList');
    const totalUnread = state.sessions.reduce((sum, s) => sum + (s.unreadByAdmin || 0), 0);
    const totalBadge = document.getElementById('totalUnreadBadge');

    if (totalUnread > 0) {
      totalBadge.textContent = `${totalUnread} new`;
      totalBadge.classList.remove('hidden');
    } else {
      totalBadge.classList.add('hidden');
    }

    const filtered = state.astroFilter === 'all'
      ? state.sessions
      : state.sessions.filter(s => s.astroId === state.astroFilter);

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="empty-inbox">
          <div class="empty-icon-circle">${AstroIcons.svg('chat', 22)}</div>
          <p>Is filter mein abhi koi user chat nahi hai.</p>
          <small>User website (<a href="/" target="_blank">/</a>) par koi question bhejein — turant yahan dikhega.</small>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map(s => {
      const astro = ASTRO_INFO[s.astroId] || ASTRO_INFO.raghav;
      const userName = s.profile?.name?.trim() || `User #${s.clientSessionId.slice(-4)}`;
      const lastMsg = s.messages[s.messages.length - 1];
      const preview = lastMsg ? `${lastMsg.role === 'astro' ? 'You: ' : ''}${lastMsg.text}` : 'New chat';

      const partnerTag = s.profile?.partnerName ? ` • Partner: ${s.profile.partnerName}` : '';
      return `
        <button class="session-card ${s.id === state.activeSessionId ? 'active' : ''}" data-sid="${escapeHtml(s.id)}">
          <div class="session-avatar">${AstroIcons.svg(astro.icon, 18)}</div>
          <div class="session-body">
            <div class="session-top">
              <strong>${escapeHtml(userName)}</strong>
              ${s.unreadByAdmin > 0 ? `<span class="badge-count">${s.unreadByAdmin}</span>` : ''}
            </div>
            <div class="session-astro-tag">→ ${escapeHtml(astro.name + partnerTag)}</div>
            <div class="session-preview">${escapeHtml(preview)}</div>
          </div>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.session-card').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeSessionId = btn.dataset.sid;
        state.lastMsgCount = 0;
        markSessionRead(state.activeSessionId);
        renderSessions();
        renderActiveChat();
        renderTemplates();
      });
    });
  }

  function renderActiveChat() {
    const session = getActiveSession();
    const badgeEl = document.getElementById('chatAstroBadge');
    const titleEl = document.getElementById('chatUserTitle');
    const metaEl = document.getElementById('chatUserMeta');
    const feedEl = document.getElementById('adminMessages');
    const replyInput = document.getElementById('adminReplyInput');
    const sendBtn = document.getElementById('adminSendBtn');
    const replyingAs = document.getElementById('replyingAsLabel');
    const delBtn = document.getElementById('deleteSessionBtn');

    if (!session) {
      badgeEl.innerHTML = AstroIcons.svg('sun', 20);
      titleEl.textContent = 'Select a User Chat';
      metaEl.textContent = 'Left side se incoming chat click karein reply karne ke liye';
      replyingAs.innerHTML = 'Replying as: <strong>Select a chat first</strong>';
      replyInput.disabled = true;
      sendBtn.disabled = true;
      delBtn.classList.add('hidden');
      return;
    }

    const astro = ASTRO_INFO[session.astroId] || ASTRO_INFO.raghav;
    const p = session.profile || {};
    const userName = p.name?.trim() || `User #${session.clientSessionId.slice(-4)}`;
    const details = [
      p.dob ? `DOB: ${p.dob}` : null,
      p.time ? `Time: ${p.time}` : null,
      p.city ? `City: ${p.city}` : null,
      p.partnerName ? `Partner/Ex: ${p.partnerName}` : null
    ].filter(Boolean).join(' • ');

    badgeEl.innerHTML = AstroIcons.svg(astro.icon, 20);
    titleEl.textContent = `${userName}  →  ${astro.name}`;
    metaEl.textContent = details || `${astro.role} • No birth profile entered yet`;
    replyingAs.innerHTML = `Replying as: <strong>${escapeHtml(astro.name)}</strong>`;
    replyInput.disabled = false;
    sendBtn.disabled = false;
    delBtn.classList.remove('hidden');

    if (session.messages.length !== state.lastMsgCount || feedEl.dataset.sid !== session.id) {
      feedEl.dataset.sid = session.id;
      state.lastMsgCount = session.messages.length;

      feedEl.innerHTML = session.messages.map(m => `
        <div class="msg-row ${m.role}">
          <div class="msg-bubble">
            <div>${escapeHtml(m.text)}</div>
            <span class="msg-meta">${m.role === 'astro' ? escapeHtml(astro.name) : escapeHtml(userName)} • ${escapeHtml(m.time || '')}</span>
          </div>
        </div>
      `).join('');

      feedEl.scrollTop = feedEl.scrollHeight;
    }
  }

  async function sendAstroReply(text) {
    const session = getActiveSession();
    const clean = String(text || '').trim();
    if (!session || !clean) return;

    try {
      await api('/api/messages', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: session.clientSessionId,
          astroId: session.astroId,
          role: 'astro',
          text: clean
        })
      });
      await fetchSessions();
    } catch (err) {
      alert('Reply send karne mein error aaya: ' + err.message);
    }
  }

  function renderTemplates() {
    const listEl = document.getElementById('templatesList');
    const session = getActiveSession();
    const activeAstro = session ? session.astroId : null;

    let filtered = state.templates;
    if (state.tplCategory !== 'all') {
      filtered = filtered.filter(t => t.category === state.tplCategory);
    }

    const sorted = [...filtered].sort((a, b) => {
      const aMatch = activeAstro && a.astro === activeAstro ? 1 : 0;
      const bMatch = activeAstro && b.astro === activeAstro ? 1 : 0;
      return bMatch - aMatch;
    });

    if (sorted.length === 0) {
      listEl.innerHTML = `<div class="empty-inbox"><p>Is category mein koi template nahi hai.</p></div>`;
      return;
    }

    listEl.innerHTML = sorted.map(t => {
      const isRec = activeAstro && t.astro === activeAstro;
      const cleanLabel = t.label.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\u2600-\u27BF\s]+/u, '').trim() || t.label;
      return `
        <div class="tpl-card ${isRec ? 'recommended' : ''}">
          <div class="tpl-top">
            <strong>${escapeHtml(cleanLabel)}</strong>
            <button type="button" class="tpl-del" data-del="${escapeHtml(t.id)}" title="Delete template">${AstroIcons.svg('close', 13)}</button>
          </div>
          <p class="tpl-preview">${escapeHtml(t.text)}</p>
          <div class="tpl-actions">
            <button type="button" class="tpl-use-btn" data-use="${escapeHtml(t.id)}">${AstroIcons.svg('edit', 12)} <span>Edit in Box</span></button>
            <button type="button" class="tpl-send-btn" data-send="${escapeHtml(t.id)}">${AstroIcons.svg('zap', 12)} <span>Instant Send</span></button>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.tpl-use-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tpl = state.templates.find(t => t.id === btn.dataset.use);
        if (!tpl) return;
        const input = document.getElementById('adminReplyInput');
        if (input.disabled) {
          alert('Pehle left side se koi user chat select karein!');
          return;
        }
        input.value = fillTemplateVars(tpl.text);
        input.focus();
      });
    });

    listEl.querySelectorAll('.tpl-send-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tpl = state.templates.find(t => t.id === btn.dataset.send);
        if (!tpl) return;
        if (!getActiveSession()) {
          alert('Pehle left side se koi user chat select karein!');
          return;
        }
        sendAstroReply(fillTemplateVars(tpl.text));
      });
    });

    listEl.querySelectorAll('.tpl-del').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.del;
        try {
          const data = await api(`/api/templates/${encodeURIComponent(id)}`, { method: 'DELETE' });
          state.templates = data.templates || [];
          renderTemplates();
        } catch (err) {
          console.error(err);
        }
      });
    });
  }

  function initEvents() {
    document.getElementById('manualModeToggle').addEventListener('change', async e => {
      state.manualMode = e.target.checked;
      updateManualModeUI();
      try {
        await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({ manualMode: state.manualMode })
        });
      } catch (err) {
        console.error(err);
      }
    });

    document.getElementById('astroFilterBar').querySelectorAll('.filter-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.astroFilter = btn.dataset.astro;
        document.querySelectorAll('#astroFilterBar .filter-chip').forEach(b => b.classList.toggle('active', b === btn));
        renderSessions();
      });
    });

    document.getElementById('tplCategories').querySelectorAll('.cat-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tplCategory = btn.dataset.cat;
        document.querySelectorAll('#tplCategories .cat-chip').forEach(b => b.classList.toggle('active', b === btn));
        renderTemplates();
      });
    });

    document.getElementById('adminReplyForm').addEventListener('submit', e => {
      e.preventDefault();
      const input = document.getElementById('adminReplyInput');
      const val = input.value;
      if (!val.trim()) return;
      input.value = '';
      sendAstroReply(val);
    });

    document.getElementById('adminReplyInput').addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        document.getElementById('adminReplyForm').requestSubmit();
      }
    });

    document.getElementById('deleteSessionBtn').addEventListener('click', async () => {
      const session = getActiveSession();
      if (!session) return;
      await api(`/api/sessions/${encodeURIComponent(session.id)}`, { method: 'DELETE' });
      state.activeSessionId = null;
      state.lastMsgCount = 0;
      await fetchSessions();
      renderActiveChat();
    });

    const modal = document.getElementById('addTplModal');
    const closeM = () => modal.classList.add('hidden');
    document.getElementById('openAddTplBtn').addEventListener('click', () => modal.classList.remove('hidden'));
    document.getElementById('closeAddTplBtn').addEventListener('click', closeM);
    document.getElementById('cancelAddTplBtn').addEventListener('click', closeM);
    document.getElementById('closeAddTplBackdrop').addEventListener('click', closeM);

    document.getElementById('addTplForm').addEventListener('submit', async e => {
      e.preventDefault();
      const label = document.getElementById('tplLabel').value.trim();
      const category = document.getElementById('tplCategory').value;
      const astro = document.getElementById('tplAstro').value;
      const text = document.getElementById('tplText').value.trim();
      if (!label || !text) return;

      const data = await api('/api/templates', {
        method: 'POST',
        body: JSON.stringify({ label, category, astro, text })
      });
      state.templates = data.templates || [];
      document.getElementById('addTplForm').reset();
      closeM();
      renderTemplates();
    });
  }

  initEvents();
  fetchTemplates();
  fetchSessions();
  setInterval(fetchSessions, 1200);
})();
