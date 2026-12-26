/* Aether: front end for the 3-AI story room. All data comes from the local server. */
(() => {
  "use strict";

  const PERSONAS = {
    chatgpt: {
      id: "chatgpt",
      name: "ChatGPT",
      role: "OpenAI",
      color: "var(--nova)",
      soft: "var(--nova-soft)",
      icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.493zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.896zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z"/></svg>`,
    },
    claude: {
      id: "claude",
      name: "Claude",
      role: "Anthropic",
      color: "var(--sage)",
      soft: "var(--sage-soft)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="3" x2="12" y2="21"/><line x1="3.5" y1="8.5" x2="20.5" y2="15.5"/><line x1="20.5" y1="8.5" x2="3.5" y2="15.5"/><line x1="7.2" y1="4.4" x2="16.8" y2="19.6"/><line x1="16.8" y1="4.4" x2="7.2" y2="19.6"/></svg>`,
    },
    gemini: {
      id: "gemini",
      name: "Gemini",
      role: "Google",
      color: "var(--atlas)",
      soft: "var(--atlas-soft)",
      icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.3 5 4.5 9.2 9.5 9.5-5 .3-9.2 4.5-9.5 9.5-.3-5-4.5-9.2-9.5-9.5 5-.3 9.2-4.5 9.5-9.5Z"/></svg>`,
    },
    user: {
      id: "user",
      name: "You",
      role: "Author",
      color: "var(--you)",
      soft: "var(--you-soft)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`,
    },
  };

  const AI_IDS = ["chatgpt", "claude", "gemini"];
  const $ = (id) => document.getElementById(id);
  const el = {};
  ["workspace","resizeHandle","openStoryBtn","expandStoryBtn","closeStoryBtn","exportStoryBtn","toggleAutoBtn",
   "autoLabel","themeBtn","resetBtn","messages","scrollBottomBtn","typingBar","typingAvatar","typingText",
   "permCardWrap","permCard","permAvatar","permTitle","permSubtitle","permDesc","permDraftBtn","permAllowBtn",
   "permDenyBtn","permDismissBtn","unifiedDraftEditor","draftStatusBadge","draftOpinionWrap","draftOpinionInput",
   "draftCancelOpinionBtn","draftSubmitOpinionBtn","draftEditBtn","draftApproveBtn","approvedDraftsList",
   "draftPendingSection","speakPagesBtn","speakDraftBtn","composerMicBtn","draftMicBtn","audioBarWrap",
   "audioPlayBtn","audioLabel","audioSpeedBtn","speedDropup","speedMenu","audioScrub","audioCloseBtn",
   "composerForm","userInput","storyCanvas","storyScroll","chapterBadge","wordCount","notesArea","toast",
   "pagesContextMenu","ctxAddNoteBtn","ctxSpeakBtn","ctxCopyBtn","sendAs","copyPromptBtn"].forEach((id) => (el[id] = $(id)));
  el.audioBar = document.querySelector(".audio-bar");

  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
  const state = {
    data: null, shown: new Set(), version: null, activeFilter: null, popup: null, hidden: new Set(),
    storyFullscreen: false, storyWidth: Number(store.get("aether_story_width")) || 40,
    theme: store.get("aether_theme") || "paper", draftId: null, notesTimer: null, pagesText: null,
  };

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const escapeHTML = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const formatMentions = (t) => escapeHTML(t).replace(/@(ChatGPT|Claude|Gemini|You)\b/gi, '<span class="mention-tag">@$1</span>').replace(/\n/g, "<br>");
  const timeOf = (at) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => el.toast.classList.remove("show"), 3500);
  }

  /* ---------- server ---------- */
  async function send(event) {
    try {
      const res = await fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ by: "user", ...event }) });
      const body = await res.json();
      if (!res.ok) { showToast(body.error); return false; }
      render(body);
      return true;
    } catch {
      showToast("Server is not running. Run: node server.js");
      return false;
    }
  }
  async function refresh() {
    try {
      render(await (await fetch("/api/state")).json());
    } catch {
      el.autoLabel.textContent = "No server";
    }
  }

  /* ---------- look ---------- */
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    store.set("aether_theme", theme);
  }
  // Story window open/close + resize (max 50% so Chat always stays at least half)
  function applyStoryWidth(percent) {
    const clamped = clamp(Math.round(percent), 24, 50);
    state.storyWidth = clamped;
    document.documentElement.style.setProperty("--story-width", `${clamped}%`);
    store.set("aether_story_width", String(clamped));
  }

  function setStoryOpen(open) {
    state.storyOpen = open;
    if (!open) setStoryFullscreen(false);
    el.workspace.classList.toggle("story-closed", !open);
    store.set("aether_story_open", String(open));
  }

  function setStoryFullscreen(on) {
    state.storyFullscreen = on;
    el.workspace.classList.toggle("story-fullscreen", on);
    if (el.expandStoryBtn) {
      el.expandStoryBtn.title = on ? "Exit full screen Story" : "Full screen Story";
    }
  }

  // Apply chat speaker filter
  function setFilter(speakerId) {
    state.activeFilter = state.activeFilter === speakerId ? null : speakerId;
    const list = document.querySelector(".online-list");
    if (list) list.classList.toggle("has-filter", Boolean(state.activeFilter));

    document.querySelectorAll(".online-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === state.activeFilter);
    });

    el.messages.querySelectorAll(".msg").forEach((msgNode) => {
      const hidden = state.activeFilter && msgNode.dataset.speaker !== state.activeFilter;
      msgNode.classList.toggle("filtered-out", Boolean(hidden));
    });

    el.messages.querySelectorAll(".system-divider").forEach((d) => {
      d.classList.toggle("filtered-out", Boolean(state.activeFilter));
    });

    if (state.activeFilter) {
      showToast(`Showing only ${PERSONAS[state.activeFilter].name}'s messages`);
    } else {
      showToast("Showing all messages");
    }
    el.messages.scrollTop = el.messages.scrollHeight;
  }

  function switchStoryTab(target) {
    document.querySelectorAll(".tab-btn").forEach((t) => {
      const active = t.dataset.tab === target;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-pane").forEach((pane) => {
      pane.classList.toggle("active", pane.id === `tab-${target}`);
    });
  }

  // Drag-to-resize Story Window handler (RAF-smoothed)
  function setupResizeDrag() {
    let dragging = false;
    let rafId = null;
    let lastClientX = 0;

    const flushResize = () => {
      rafId = null;
      const rect = el.workspace.getBoundingClientRect();
      const rightWidth = rect.right - lastClientX;
      const pct = (rightWidth / rect.width) * 100;
      applyStoryWidth(pct);
    };

    const onMove = (clientX) => {
      lastClientX = clientX;
      if (rafId === null) {
        rafId = requestAnimationFrame(flushResize);
      }
    };

    el.resizeHandle.addEventListener("pointerdown", (e) => {
      dragging = true;
      el.resizeHandle.classList.add("dragging");
      document.body.classList.add("is-resizing");
      el.resizeHandle.setPointerCapture(e.pointerId);
      onMove(e.clientX);
    });

    el.resizeHandle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      onMove(e.clientX);
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        flushResize();
      }
      el.resizeHandle.classList.remove("dragging");
      document.body.classList.remove("is-resizing");
    };

    el.resizeHandle.addEventListener("pointerup", endDrag);
    el.resizeHandle.addEventListener("pointercancel", endDrag);

    // Keyboard accessibility for the divider
    el.resizeHandle.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") applyStoryWidth(state.storyWidth + 3);
      if (e.key === "ArrowRight") applyStoryWidth(state.storyWidth - 3);
    });
  }

  /* ---------- render ---------- */
  function messageNode(m) {
    const p = PERSONAS[m.by];
    const node = document.createElement("article");
    node.className = `msg ${m.by === "user" ? "user" : "ai"}`;
    node.dataset.speaker = m.by;
    if (state.activeFilter && state.activeFilter !== m.by) node.classList.add("filtered-out");
    node.style.setProperty("--speaker-accent", p.color);
    node.innerHTML = `
      <span class="avatar md" style="background: ${p.soft}; color: ${p.color}">${p.icon}</span>
      <div class="msg-body">
        <div class="msg-meta">
          <span class="msg-name" style="color: ${p.color}">${p.name}</span>
          <span class="msg-role">${p.role}</span>
          <span class="msg-time">${timeOf(m.at)}</span>
          <button type="button" class="speak-icon-btn msg-speak-btn" title="Listen" aria-label="Listen to ${p.name}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
          </button>
        </div>
        <div class="msg-bubble">${formatMentions(m.text)}</div>
      </div>`;
    node.querySelector(".msg-speak-btn").addEventListener("click", (e) =>
      startAudio(p.name, null, [node.querySelector(".msg-bubble")], e.currentTarget));
    return node;
  }

  function renderChat(d) {
    const near = el.messages.scrollHeight - el.messages.scrollTop - el.messages.clientHeight < 140;
    let added = false, mine = false;
    for (const m of d.messages) {
      if (state.shown.has(m.id) || !PERSONAS[m.by]) continue;
      state.shown.add(m.id);
      el.messages.appendChild(messageNode(m));
      added = true;
      mine = m.by === "user";
    }
    if (added && (near || mine)) el.messages.scrollTop = el.messages.scrollHeight;
    else if (added) el.scrollBottomBtn.classList.add("visible");
  }

  function renderPages(text) {
    if (text === state.pagesText) return;
    state.pagesText = text;
    if (audio.tab === "story") closeAudio();
    const blocks = text.replace(/^(#.*)$/gm, "\n$1\n").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    el.storyCanvas.innerHTML = blocks.length
      ? blocks.map((b) => b.startsWith("#")
          ? `<h3 class="story-chapter-heading">${escapeHTML(b.replace(/^#+\s*/, ""))}</h3>`
          : `<p class="story-entry">${escapeHTML(b).replace(/\n/g, "<br>")}</p>`).join("")
      : `<p class="story-empty">No story yet. Approve a draft, then ask one AI to add it here.</p>`;
    const words = text.split(/\s+/).filter(Boolean).length;
    el.wordCount.textContent = `${words} words`;
    el.chapterBadge.textContent = "Story";
  }

  function renderDrafts(d) {
    const pending = [...d.drafts].reverse().find((x) => x.status === "pending");
    el.draftPendingSection.style.display = pending ? "flex" : "none";
    el.draftStatusBadge && (el.draftStatusBadge.textContent = pending ? "Pending" : "");
    if (pending && pending.id !== state.draftId) {
      state.draftId = pending.id;
      el.unifiedDraftEditor.textContent = `${pending.title}\n\n${pending.text}`;
      showToast(`New draft from ${PERSONAS[pending.by].name}`);
    }
    if (!pending) state.draftId = null;

    const approved = d.drafts.filter((x) => x.status === "approved").reverse();
    const key = JSON.stringify([approved.map((x) => x.id), d.tasks]);
    if (key === renderDrafts.key) return;
    renderDrafts.key = key;
    el.approvedDraftsList.innerHTML = "";
    if (!approved.length) el.approvedDraftsList.innerHTML = "<p>Nothing approved yet.</p>";
    for (const x of approved) {
      const box = document.createElement("div");
      const p = document.createElement("p");
      p.textContent = `${x.title}: ${x.text}`;
      box.appendChild(p);
      const row = document.createElement("div");
      row.className = "draft-footer-bar";
      const task = d.tasks.find((t) => t.draftId === x.id);
      if (task) {
        row.textContent = `${task.done ? "Added to Pages by" : "Asked"} ${PERSONAS[task.agent].name}`;
      } else {
        for (const id of AI_IDS) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "draft-btn send-chat";
          b.textContent = `Add to Pages: ${PERSONAS[id].name}`;
          b.addEventListener("click", () => send({ type: "task", agent: id, draftId: x.id }));
          row.appendChild(b);
        }
      }
      box.appendChild(row);
      el.approvedDraftsList.appendChild(box);
    }
  }

  /* ---------- popups (one card, most important first) ---------- */
  const TITLES = {
    question: "has a question", permission: "asks for permission", conflict: "The AIs do not agree",
    limit: "limit is ending", offline: "is offline", error: "found a problem",
    busy: "needs more time", done: "finished the work", info: "has a message",
  };
  function findPopup(d) {
    const list = [];
    const title = (by, kind) => (kind === "conflict" ? TITLES.conflict : `${PERSONAS[by].name} ${TITLES[kind]}`);
    const skip = (by) => ({ label: "Skip to next", run: () => send({ type: "skip", agent: by }) });
    if (d.sync) list.push({ key: "sync" + d.sync, by: "user", title: "GitHub sync problem", desc: d.sync });
    if (d.question) {
      const q = d.question;
      const [a, b] = q.options;
      list.push({ key: q.id, by: q.by, title: title(q.by, q.kind), desc: q.text + (a ? "" : " (Type your answer below.)"),
        allow: a && { label: a, run: () => send({ type: "answer", text: a }) },
        deny: b && { label: b, run: () => send({ type: "answer", text: b }) } });
    }
    for (const n of d.alerts) {
      const stuck = d.turn === n.by && ["limit", "offline", "busy", "error"].includes(n.kind);
      const close = () => send({ type: "dismiss", alertId: n.id });
      list.push({ key: n.id, by: n.by, title: title(n.by, n.kind), desc: n.text || "No details.",
        allow: stuck ? skip(n.by) : { label: "OK", run: close },
        deny: stuck ? { label: "Wait", run: close } : null });
    }
    if (AI_IDS.includes(d.turn) && !d.paused && Date.now() - d.turnSince > 10 * 60000) {
      const key = "slow" + d.turnSince;
      list.push({ key, by: d.turn, title: `${PERSONAS[d.turn].name} is not answering`,
        desc: "No reply for 10 minutes. Wait, or move to the next AI?",
        allow: skip(d.turn), deny: { label: "Wait", run: () => state.hidden.add(key) } });
    }
    return list.find((x) => !state.hidden.has(x.key)) || null;
  }
  function renderPopup(d) {
    const pop = findPopup(d);
    state.popup = pop;
    el.permCardWrap.classList.toggle("is-visible", Boolean(pop));
    if (!pop) return;
    const p = PERSONAS[pop.by];
    el.permCard.style.setProperty("--perm-accent", p.color);
    el.permAvatar.innerHTML = p.icon;
    el.permAvatar.style.color = p.color;
    el.permAvatar.style.background = p.soft;
    el.permTitle.textContent = pop.title;
    el.permSubtitle.textContent = pop.by === "user" ? "Room" : p.role;
    el.permDesc.textContent = pop.desc;
    el.permAllowBtn.hidden = !pop.allow;
    el.permDenyBtn.hidden = !pop.deny;
    el.permAllowBtn.textContent = pop.allow ? pop.allow.label : "";
    el.permDenyBtn.textContent = pop.deny ? pop.deny.label : "";
  }

  function render(d) {
    if (!d || !d.messages) return;
    state.data = d;
    el.autoLabel.textContent = d.paused ? "Paused" : "Live";
    el.toggleAutoBtn.classList.toggle("active", !d.paused);
    renderChat(d);
    renderPages(d.pages);
    renderDrafts(d);
    renderPopup(d);
    if (document.activeElement !== el.notesArea && !state.notesTimer) el.notesArea.value = d.notes;
    const waiting = AI_IDS.includes(d.turn) && !d.paused;
    el.typingBar.classList.toggle("is-visible", waiting);
    if (waiting) {
      const p = PERSONAS[d.turn];
      el.typingAvatar.innerHTML = p.icon;
      el.typingAvatar.style.color = p.color;
      el.typingAvatar.style.background = p.soft;
      el.typingText.textContent = `Turn: ${p.name}`;
    }
  }

  /* ---------- listen (browser voice, free) ---------- */
  const synth = window.speechSynthesis;
  const audio = { text: "", chunks: [], playing: false, speed: 1, offset: 0, lastActiveIdx: 0, run: 0,
    targets: [], wordSpans: [], originalHTML: [], activeBtn: null, followScroll: true, tab: null, activeTab: null, timer: null };
  if (synth) synth.getVoices(); // ask the browser to load voices early

  function setSeekUI(pct) {
    const clamped = clamp(Math.round(pct), 0, 100);
    el.audioScrub.value = String(clamped);
    el.audioScrub.style.setProperty("--seek-pct", `${clamped}%`);
  }

  function setActiveSpeakerBtn(btn) {
    document.querySelectorAll(".speak-icon-btn.is-active").forEach((b) => {
      b.classList.remove("is-active");
    });
    audio.activeBtn = btn || null;
    if (audio.activeBtn) audio.activeBtn.classList.add("is-active");
  }

  function clearHighlights() {
    clearInterval(audio.fallbackTimer);
    audio.fallbackTimer = null;
    audio.targets.forEach((elNode, idx) => {
      if (elNode && typeof audio.originalHTML[idx] === "string") {
        elNode.innerHTML = audio.originalHTML[idx];
      }
    });
    audio.targets = [];
    audio.wordSpans = [];
    audio.originalHTML = [];
  }

  function prepareHighlightTargets(targetEls) {
    clearHighlights();
    const list = (targetEls || []).filter(Boolean);
    if (!list.length) return;

    audio.targets = list;
    audio.originalHTML = list.map((n) => n.innerHTML);
    let runningOffset = 0;

    list.forEach((container) => {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
      const textNodes = [];
      let tn;
      while ((tn = walker.nextNode())) {
        if (tn.nodeValue && tn.nodeValue.trim().length > 0) textNodes.push(tn);
      }

      textNodes.forEach((node) => {
        const frag = document.createDocumentFragment();
        const parts = node.nodeValue.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
            runningOffset += part.length;
          } else {
            const span = document.createElement("span");
            span.className = "tts-word";
            span.dataset.start = String(runningOffset);
            span.dataset.end = String(runningOffset + part.length);
            span.textContent = part;
            frag.appendChild(span);
            audio.wordSpans.push(span);
            runningOffset += part.length;
          }
        });
        node.parentNode.replaceChild(frag, node);
      });
      runningOffset += 1; // space separator between multiple blocks
    });
  }

  function highlightAtChar(charPos) {
    const spans = audio.wordSpans;
    if (!spans.length) return;
    let activeIdx = audio.lastActiveIdx || 0;
    for (let i = 0; i < spans.length; i++) {
      const s = Number(spans[i].dataset.start);
      const e = Number(spans[i].dataset.end);
      if (charPos >= s && charPos <= e) {
        activeIdx = i;
        break;
      }
      if (charPos < s) {
        activeIdx = Math.max(0, i - 1);
        break;
      }
      if (i === spans.length - 1) {
        activeIdx = i;
      }
    }
    audio.lastActiveIdx = activeIdx;

    spans.forEach((sp, i) => {
      sp.classList.toggle("is-speaking", i === activeIdx);
      sp.classList.toggle("is-side", i === activeIdx - 1 || i === activeIdx + 1);
    });

    if (audio.followScroll && spans[activeIdx]) {
      spans[activeIdx].scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function jumpToActiveAudioLine() {
    if (!audio.wordSpans.length) return;
    if (audio.activeTab) {
      setStoryOpen(true);
      switchStoryTab(audio.activeTab);
    }
    audio.followScroll = true;
    const sp = audio.wordSpans[audio.lastActiveIdx || 0];
    if (sp) {
      sp.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }

  // Short pieces: Chrome goes silent on very long text.
  function makeChunks(text) {
    const out = [];
    const re = /[^.!?।\n]+[.!?।\n]*\s*/g;
    let m;
    while ((m = re.exec(text))) {
      for (let i = 0; i < m[0].length; ) {
        let end = Math.min(m[0].length, i + 180);
        if (end < m[0].length) { const sp = m[0].lastIndexOf(" ", end); if (sp > i) end = sp + 1; }
        const part = m[0].slice(i, end);
        if (part.trim()) out.push({ text: part, start: m.index + i });
        i = end;
      }
    }
    return out;
  }
  function voiceFor(text) {
    const lang = /[\u0900-\u097F]/.test(text) ? "hi" : "en";
    const list = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang));
    // Voices installed on the device work best; online voices often stay silent.
    const voice = list.find((v) => v.localService && /IN/i.test(v.lang)) || list.find((v) => v.localService) || list[0];
    return { voice, lang: voice ? voice.lang : `${lang}-IN` };
  }
  function setPlaying(on) {
    audio.playing = on;
    el.audioBar.classList.toggle("is-playing", on);
  }
  function stopSpeech() {
    audio.run += 1;
    clearTimeout(audio.timer);
    if (synth) synth.cancel();
    setPlaying(false);
  }
  function speakFrom(offset) {
    if (!synth) return showToast("This browser cannot read aloud. Open the page in Chrome or Edge.");
    const busy = synth.speaking || synth.pending;
    stopSpeech();
    const run = audio.run;
    let i = audio.chunks.findIndex((c) => c.start + c.text.length > offset);
    if (i < 0) i = 0;
    setPlaying(true);
    const next = () => {
      if (run !== audio.run) return;
      const chunk = audio.chunks[i];
      if (!chunk) {
        setPlaying(false);
        audio.offset = 0;
        setSeekUI(100);
        setActiveSpeakerBtn(null);
        audio.wordSpans.forEach((s) => s.classList.remove("is-speaking", "is-side"));
        return;
      }
      const u = new SpeechSynthesisUtterance(chunk.text);
      const v = voiceFor(chunk.text);
      if (v.voice) u.voice = v.voice;
      u.lang = v.lang;
      u.rate = audio.speed;
      const move = (pos) => {
        audio.offset = pos;
        setSeekUI((pos / Math.max(1, audio.text.length)) * 100);
        highlightAtChar(pos);
      };
      let started = false;
      u.onstart = () => { started = true; if (run === audio.run) move(chunk.start); };
      u.onboundary = (e) => { if (run === audio.run) move(chunk.start + (e.charIndex || 0)); };
      u.onend = () => { if (run === audio.run) { clearTimeout(audio.timer); i += 1; next(); } };
      u.onerror = (e) => {
        if (run !== audio.run) return;
        stopSpeech();
        showToast(`No sound (${e.error || "voice error"}). Try Chrome or Edge and check installed voices.`);
      };
      audio.utterance = u; // keep a reference so the browser does not drop it
      synth.speak(u);
      synth.resume();
      audio.timer = setTimeout(() => {
        if (run === audio.run && !started) {
          stopSpeech();
          showToast("No sound. Open this page in Chrome or Edge (not the editor preview).");
        }
      }, 4000);
    };
    // The first call must happen inside the click; a short wait is only needed after cancel().
    if (busy) audio.timer = setTimeout(next, 80); else next();
  }
  function startAudio(label, text, nodes, btn, tab) {
    if (btn && audio.activeBtn === btn && el.audioBarWrap.classList.contains("is-visible")) return closeAudio();
    stopSpeech();
    prepareHighlightTargets(nodes);
    // Same text pieces as the highlighter, so the marked word matches the voice.
    const clean = nodes && nodes.length
      ? nodes.map((n) => { let t = ""; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (w.nextNode()) t += w.currentNode.nodeValue; return t; }).join(" ")
      : String(text || "");
    if (!clean.trim()) return showToast("Nothing to read yet");
    Object.assign(audio, { text: clean, chunks: makeChunks(clean), offset: 0, lastActiveIdx: 0, followScroll: true, tab: tab || null, activeTab: tab || null });
    setActiveSpeakerBtn(btn);
    el.audioLabel.textContent = label;
    setSeekUI(0);
    el.audioBarWrap.classList.add("is-visible");
    speakFrom(0);
  }
  function closeAudio() {
    stopSpeech();
    clearHighlights();
    setActiveSpeakerBtn(null);
    audio.tab = audio.activeTab = null;
    el.audioBarWrap.classList.remove("is-visible");
  }

  /* ---------- voice typing ---------- */
  function attachMicButton(btn, targetInput) {
    if (!btn || !targetInput) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null;
    let listening = false;
    let baseText = "";

    btn.addEventListener("click", () => {
      if (!SpeechRec) {
        showToast("Voice typing requires Chrome or Edge");
        return;
      }
      if (listening && rec) {
        rec.stop();
        return;
      }
      baseText = targetInput.value.trim();
      rec = new SpeechRec();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = true;

      rec.onstart = () => {
        listening = true;
        btn.classList.add("is-listening");
        targetInput.focus();
        showToast("Listening...");
      };
      rec.onresult = (e) => {
        let finalChunk = "";
        let interimChunk = "";
        for (let i = 0; i < e.results.length; i++) {
          const piece = e.results[i][0]?.transcript || "";
          if (e.results[i].isFinal) {
            finalChunk += piece;
          } else {
            interimChunk += piece;
          }
        }
        const combined = [baseText, finalChunk.trim(), interimChunk.trim()]
          .filter(Boolean)
          .join(" ");
        targetInput.value = combined;
        targetInput.dispatchEvent(new Event("input"));
      };
      rec.onend = () => {
        listening = false;
        btn.classList.remove("is-listening");
      };
      rec.onerror = () => {
        listening = false;
        btn.classList.remove("is-listening");
        showToast("Couldn't hear voice input");
      };
      rec.start();
    });
  }

  /* ---------- actions ---------- */
  async function copyPrompt() {
    const d = state.data;
    if (!d) return;
    const who = el.sendAs.value === "user" ? "chatgpt" : el.sendAs.value;
    const text = [
      `You are ${PERSONAS[who].name} in a story room for the horror game Mangalpur.`,
      "Use simple English. Be respectful. Under 150 words. Give one real problem or one better idea.",
      "", "CHAT:", ...d.messages.slice(-20).map((m) => `${PERSONAS[m.by].name}: ${m.text}`),
      "", "STORY NOW:", d.pages || "(empty)",
    ].join("\n");
    try { await navigator.clipboard.writeText(text); showToast(`Prompt copied for ${PERSONAS[who].name}`); }
    catch { showToast("Could not copy"); }
  }

  function exportStory() {
    const url = URL.createObjectURL(new Blob([state.data?.pages || ""], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "mangalpur-story.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function bindEvents() {
    el.toggleAutoBtn.addEventListener("click", () => send({ type: "pause", on: !state.data?.paused }));
    el.themeBtn.addEventListener("click", () => applyTheme(state.theme === "paper" ? "dark" : "paper"));
    el.resetBtn.addEventListener("click", () => { state.hidden.clear(); refresh(); showToast("Refreshed"); });
    el.copyPromptBtn.addEventListener("click", copyPrompt);
    el.openStoryBtn.addEventListener("click", () => setStoryOpen(true));
    el.expandStoryBtn.addEventListener("click", () => setStoryFullscreen(!state.storyFullscreen));
    el.closeStoryBtn.addEventListener("click", () => setStoryOpen(false));
    el.exportStoryBtn.addEventListener("click", exportStory);
    document.querySelectorAll(".tab-btn").forEach((t) => t.addEventListener("click", () => switchStoryTab(t.dataset.tab)));
    document.querySelectorAll(".online-item").forEach((b) => b.addEventListener("click", () => setFilter(b.dataset.filter)));
    el.messages.addEventListener("scroll", () => el.scrollBottomBtn.classList.toggle("visible",
      el.messages.scrollHeight - el.messages.scrollTop - el.messages.clientHeight > 90), { passive: true });
    el.scrollBottomBtn.addEventListener("click", () => el.messages.scrollTo({ top: el.messages.scrollHeight, behavior: "smooth" }));

    el.userInput.addEventListener("input", () => {
      el.userInput.style.height = "auto";
      el.userInput.style.height = `${Math.min(el.userInput.scrollHeight, 120)}px`;
    });
    el.userInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); el.composerForm.requestSubmit(); }
    });
    el.composerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = el.userInput.value.trim();
      if (!text) return;
      const by = el.sendAs.value;
      const type = by === "user" && state.data?.question ? "answer" : "message";
      if (await send({ type, by, text })) {
        el.userInput.value = "";
        el.userInput.style.height = "auto";
      }
    });

    el.permAllowBtn.addEventListener("click", () => state.popup?.allow?.run());
    el.permDenyBtn.addEventListener("click", () => state.popup?.deny?.run());
    el.permDismissBtn.addEventListener("click", () => { if (state.popup) state.hidden.add(state.popup.key); renderPopup(state.data); });
    el.permDraftBtn.addEventListener("click", () => { setStoryOpen(true); switchStoryTab("draft"); });

    el.draftApproveBtn.addEventListener("click", () => send({ type: "approve", draftId: state.draftId }));
    el.draftEditBtn.addEventListener("click", () => { el.draftOpinionWrap.classList.add("is-open"); el.draftOpinionInput.focus(); });
    el.draftCancelOpinionBtn.addEventListener("click", () => { el.draftOpinionWrap.classList.remove("is-open"); el.draftOpinionInput.value = ""; });
    el.draftSubmitOpinionBtn.addEventListener("click", async () => {
      const text = el.draftOpinionInput.value.trim();
      if (text && await send({ type: "revise", draftId: state.draftId, text })) {
        el.draftOpinionInput.value = "";
        el.draftOpinionWrap.classList.remove("is-open");
      }
    });

    el.speakPagesBtn.addEventListener("click", (e) =>
      startAudio("Story", null, [...el.storyCanvas.children].filter((n) => !n.classList.contains("story-empty")), e.currentTarget, "story"));
    el.speakDraftBtn.addEventListener("click", (e) => {
      const nodes = [...el.approvedDraftsList.querySelectorAll("p")];
      if (state.draftId) nodes.push(el.unifiedDraftEditor);
      startAudio("Draft", null, nodes, e.currentTarget, "draft");
    });
    el.audioLabel.addEventListener("click", jumpToActiveAudioLine);
    for (const box of [el.messages, el.storyScroll]) {
      for (const ev of ["wheel", "touchstart"]) box.addEventListener(ev, () => { audio.followScroll = false; }, { passive: true });
    }
    el.audioPlayBtn.addEventListener("click", () => {
      if (audio.playing) { stopSpeech(); highlightAtChar(audio.offset); }
      else speakFrom(audio.offset >= audio.text.length - 2 ? 0 : audio.offset);
    });
    el.audioSpeedBtn.addEventListener("click", (e) => { e.stopPropagation(); el.speedDropup.classList.toggle("is-open"); });
    el.speedMenu.querySelectorAll("li").forEach((opt) => opt.addEventListener("click", () => {
      audio.speed = Number(opt.dataset.speed);
      el.audioSpeedBtn.textContent = `${audio.speed}x ▴`;
      el.speedMenu.querySelectorAll("li").forEach((li) => li.classList.toggle("active", li === opt));
      el.speedDropup.classList.remove("is-open");
      if (audio.playing) speakFrom(audio.offset);
    }));
    el.audioScrub.addEventListener("input", (e) => {
      setSeekUI(Number(e.target.value));
      audio.offset = Math.floor((Number(e.target.value) / 100) * audio.text.length);
      highlightAtChar(audio.offset);
    });
    el.audioScrub.addEventListener("change", () => { if (audio.playing) speakFrom(audio.offset); });
    el.audioCloseBtn.addEventListener("click", closeAudio);

    attachMicButton(el.composerMicBtn, el.userInput);
    attachMicButton(el.draftMicBtn, el.draftOpinionInput);

    let selected = "";
    const hideMenu = () => el.pagesContextMenu.classList.remove("is-open");
    el.storyCanvas.addEventListener("contextmenu", (e) => {
      selected = window.getSelection().toString().trim();
      if (!selected) return hideMenu();
      e.preventDefault();
      el.pagesContextMenu.style.left = `${Math.min(e.clientX, window.innerWidth - 176)}px`;
      el.pagesContextMenu.style.top = `${Math.min(e.clientY, window.innerHeight - 128)}px`;
      el.pagesContextMenu.classList.add("is-open");
    });
    const saveNotes = () => {
      clearTimeout(state.notesTimer);
      state.notesTimer = setTimeout(async () => {
        const ok = await send({ type: "notes", text: el.notesArea.value });
        if (ok) state.notesTimer = null;
      }, 2000);
    };
    el.ctxAddNoteBtn.addEventListener("click", () => {
      const cur = el.notesArea.value.trim();
      el.notesArea.value = `${cur ? cur + "\n\n" : ""}“${selected}”\n`;
      hideMenu();
      switchStoryTab("notes");
      saveNotes();
    });
    el.notesArea.addEventListener("input", saveNotes);
    el.ctxSpeakBtn.addEventListener("click", () => { hideMenu(); startAudio("Selection", selected, null, null); });
    el.ctxCopyBtn.addEventListener("click", () => { navigator.clipboard?.writeText(selected).catch(() => {}); hideMenu(); });
    document.addEventListener("click", (e) => {
      if (!el.pagesContextMenu.contains(e.target)) hideMenu();
      if (!el.speedDropup.contains(e.target)) el.speedDropup.classList.remove("is-open");
    });
    setupResizeDrag();
  }

  applyTheme(state.theme);
  applyStoryWidth(state.storyWidth);
  setStoryOpen(store.get("aether_story_open") !== "false");
  bindEvents();
  refresh();
  setInterval(refresh, 3000);
})();
