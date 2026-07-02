import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { USTOZLAR as INITIAL_USTOZLAR, KITOBLAR as INITIAL_KITOBLAR, TAFSIRLAR, SHAYXLAR, SAYOHAT, HIKMATLAR } from './data.js';
import {
  darsKey, UstozCard, KitobCard, TafsirItem, ShayxCard, SayohatCard,
  DoneGroup, SearchResultItem, ModalOverlay
} from './components.jsx';

const PAGE_TITLES = {
  bosh: ['Bosh sahifa', 'MAYOQ'],
  audio: ['Audio darslar', '12 ustoz · 220+ darslik'],
  kutubxona: ['Kutubxona', '400+ kitob'],
  tafsir: ['Tafsir kitoblari', '22 ta tafsir'],
  shayxlar: ['Arab shayxlari', '23 ta shayx'],
  sayohat: ['Sayohat indeksi', '40 ta mamlakat'],
  tugatilgan: ['Tugatilgan', 'Yutuqlarim'],
};

const TUR_TABS = ['barchasi', 'diniy', 'tarixiy', 'badiy', 'oila'];
const TUR_TAB_LABEL = { barchasi: 'Barchasi', diniy: 'Diniy', tarixiy: 'Tarixiy', badiy: 'Badiiy', oila: 'Oila & Tarbiya' };

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function App() {
  // ===== MA'LUMOTLAR (yangi ustoz/kitob qo'shish mumkin, localStorage'da saqlanadi) =====
  const [ustozlar, setUstozlar] = useState(() => loadState('mayoq_ustozlar', INITIAL_USTOZLAR));
  const [kitoblar, setKitoblar] = useState(() => loadState('mayoq_kitoblar', INITIAL_KITOBLAR));

  useEffect(() => { localStorage.setItem('mayoq_ustozlar', JSON.stringify(ustozlar)); }, [ustozlar]);
  useEffect(() => { localStorage.setItem('mayoq_kitoblar', JSON.stringify(kitoblar)); }, [kitoblar]);

  // ===== BAJARILGANLAR HOLATI (localStorage bilan saqlanadi) =====
  const [doneDarslar, setDoneDarslar] = useState(() => loadState('mayoq_done_darslar', {}));
  const [doneKitoblar, setDoneKitoblar] = useState(() => loadState('mayoq_done_kitoblar', {}));
  const [doneTafsirlar, setDoneTafsirlar] = useState(() => loadState('mayoq_done_tafsirlar', {}));
  const [doneSayohat, setDoneSayohat] = useState(() => loadState('mayoq_done_sayohat', {}));

  useEffect(() => { localStorage.setItem('mayoq_done_darslar', JSON.stringify(doneDarslar)); }, [doneDarslar]);
  useEffect(() => { localStorage.setItem('mayoq_done_kitoblar', JSON.stringify(doneKitoblar)); }, [doneKitoblar]);
  useEffect(() => { localStorage.setItem('mayoq_done_tafsirlar', JSON.stringify(doneTafsirlar)); }, [doneTafsirlar]);
  useEffect(() => { localStorage.setItem('mayoq_done_sayohat', JSON.stringify(doneSayohat)); }, [doneSayohat]);

  // ===== SAHIFA / NAVIGATSIYA =====
  const [currentPage, setCurrentPage] = useState('bosh');
  const [openUstozIds, setOpenUstozIds] = useState(() => new Set());
  const [activeKitobTur, setActiveKitobTur] = useState('barchasi');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // ===== QIDIRUV =====
  const [searchQuery, setSearchQuery] = useState('');

  // ===== MODALLAR =====
  const [modal, setModal] = useState(null); // { type: 'ustoz' | 'kitob' | 'link', ustozId? }
  const [darslikModalUstozId, setDarslikModalUstozId] = useState(null);

  // form maydonlari
  const [formUstozName, setFormUstozName] = useState('');
  const [formUstozInit, setFormUstozInit] = useState('');
  const [formKitobNom, setFormKitobNom] = useState('');
  const [formKitobJild, setFormKitobJild] = useState('');
  const [formKitobTur, setFormKitobTur] = useState('diniy');
  const [formLinkYt, setFormLinkYt] = useState('');
  const [formLinkTg, setFormLinkTg] = useState('');
  const [formDarslikNom, setFormDarslikNom] = useState('');
  const [formDarslikDars, setFormDarslikDars] = useState('');

  // ===== TASODIFIY HIKMAT (faqat bir marta) =====
  const hikmat = useMemo(() => HIKMATLAR[Math.floor(Math.random() * HIKMATLAR.length)], []);

  // ===================== HISOB-KITOBLAR =====================
  const doneDarsCount = useMemo(() => Object.values(doneDarslar).filter(Boolean).length, [doneDarslar]);
  const audioTotal = useMemo(() => {
    let total = 0;
    ustozlar.forEach(u => u.darsliklar.forEach((d, i) => {
      if (doneDarslar[darsKey(u.id, i)] && d.dars) total += d.dars;
    }));
    return total;
  }, [ustozlar, doneDarslar]);
  const doneKitobCount = useMemo(() => Object.values(doneKitoblar).filter(Boolean).length, [doneKitoblar]);
  const doneTafsirCount = useMemo(() => Object.values(doneTafsirlar).filter(Boolean).length, [doneTafsirlar]);
  const doneSayohatCount = useMemo(() => Object.values(doneSayohat).filter(Boolean).length, [doneSayohat]);

  // ===================== TOGGLE FUNKSIYALARI =====================
  const toggleDarslik = useCallback((key) => {
    setDoneDarslar(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleKitob = useCallback((id) => {
    setDoneKitoblar(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const toggleTafsir = useCallback((id) => {
    setDoneTafsirlar(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const toggleSayohat = useCallback((idx) => {
    const key = 'sy' + idx;
    setDoneSayohat(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleUstozOpen = useCallback((id) => {
    setOpenUstozIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  // ===================== NAVIGATSIYA =====================
  const showPage = (id) => {
    setCurrentPage(id);
    setSearchQuery('');
    setMobileNavOpen(false);
  };

  // ===================== QIDIRUV NATIJALARI =====================
  const searchActive = searchQuery.trim().length >= 2;
  const searchResults = useMemo(() => {
    if (!searchActive) return [];
    const qLow = searchQuery.toLowerCase();
    const results = [];
    ustozlar.forEach(u => {
      if (u.name.toLowerCase().includes(qLow)) results.push({ type: 'Ustoz', name: u.name, id: null, dtype: 'ustoz' });
      u.darsliklar.forEach((d, i) => {
        if (d.nom.toLowerCase().includes(qLow)) {
          const key = darsKey(u.id, i);
          results.push({ type: 'Darslik', name: d.nom + ' — ' + u.name, id: key, ustozId: u.id, dtype: 'darslik' });
        }
      });
    });
    const turL = { diniy: 'Diniy', tarixiy: 'Tarixiy', badiy: 'Badiiy', oila: 'Oila' };
    kitoblar.forEach(k => { if (k.nom.toLowerCase().includes(qLow)) results.push({ type: turL[k.tur] || 'Kitob', name: k.nom, id: k.id, dtype: 'kitob' }); });
    TAFSIRLAR.forEach(t => { if (t.nom.toLowerCase().includes(qLow) || t.muallif.toLowerCase().includes(qLow)) results.push({ type: 'Tafsir', name: t.nom, id: t.id, dtype: 'tafsir' }); });
    SHAYXLAR.forEach(s => { if (s.toLowerCase().includes(qLow)) results.push({ type: 'Shayx', name: s, id: null, dtype: 'shayx' }); });
    SAYOHAT.forEach((m, i) => { if (m.toLowerCase().includes(qLow)) results.push({ type: 'Sayohat', name: m, id: 'sy' + i, dtype: 'sayohat' }); });
    return results.slice(0, 25);
  }, [searchQuery, searchActive, ustozlar, kitoblar]);

  const isSearchResultDone = (r) => {
    if (r.dtype === 'darslik') return !!doneDarslar[r.id];
    if (r.dtype === 'kitob') return !!doneKitoblar[r.id];
    if (r.dtype === 'tafsir') return !!doneTafsirlar[r.id];
    if (r.dtype === 'sayohat') return !!doneSayohat[r.id];
    return false;
  };

  const toggleFromSearch = (r) => {
    if (r.dtype === 'darslik') toggleDarslik(r.id);
    else if (r.dtype === 'kitob') toggleKitob(r.id);
    else if (r.dtype === 'tafsir') toggleTafsir(r.id);
  };

  // ===================== MODAL: YANGI USTOZ / KITOB / HAVOLA =====================
  const openUstozModal = () => { setFormUstozName(''); setFormUstozInit(''); setModal({ type: 'ustoz' }); };
  const openKitobModal = () => { setFormKitobNom(''); setFormKitobJild(''); setFormKitobTur('diniy'); setModal({ type: 'kitob' }); };
  const openLinkModal = (ustozId) => {
    const u = ustozlar.find(x => x.id === ustozId);
    if (!u) return;
    setFormLinkYt(u.yt || ''); setFormLinkTg(u.tg || '');
    setModal({ type: 'link', ustozId });
  };
  const closeModal = () => setModal(null);

  const saveModal = () => {
    if (!modal) return;
    if (modal.type === 'ustoz') {
      const name = formUstozName.trim();
      if (!name) { alert("Ustoz ismini kiriting"); return; }
      const init = formUstozInit.trim().toUpperCase();
      setUstozlar(prev => {
        const newId = Math.max(...prev.map(u => u.id)) + 1;
        return [...prev, { id: newId, name, init: init || name.slice(0, 2).toUpperCase(), yt: '', tg: '', darsliklar: [] }];
      });
      closeModal();
    } else if (modal.type === 'kitob') {
      const nom = formKitobNom.trim();
      if (!nom) { alert("Kitob nomini kiriting"); return; }
      const jild = formKitobJild.trim();
      const newId = 'c' + Date.now();
      setKitoblar(prev => [...prev, { id: newId, tur: formKitobTur, nom, jild: jild || undefined }]);
      closeModal();
    } else if (modal.type === 'link') {
      setUstozlar(prev => prev.map(u => u.id === modal.ustozId ? { ...u, yt: formLinkYt.trim(), tg: formLinkTg.trim() } : u));
      closeModal();
    }
  };

  // ===================== MODAL: YANGI DARSLIK =====================
  const openDarslikModal = (ustozId) => {
    setFormDarslikNom(''); setFormDarslikDars('');
    setDarslikModalUstozId(ustozId);
  };
  const closeDarslikModal = () => setDarslikModalUstozId(null);
  const saveDarslikModal = () => {
    const nom = formDarslikNom.trim();
    if (!nom) { alert("Darslik nomini kiriting"); return; }
    const darsStr = formDarslikDars.trim();
    const newD = { nom };
    if (darsStr && parseInt(darsStr, 10) > 0) newD.dars = parseInt(darsStr, 10);
    setUstozlar(prev => prev.map(u => u.id === darslikModalUstozId ? { ...u, darsliklar: [...u.darsliklar, newD] } : u));
    closeDarslikModal();
  };

  const darslikModalUstoz = ustozlar.find(u => u.id === darslikModalUstozId);

  // ===================== TUGATILGAN SAHIFASI UCHUN GURUHLAR =====================
  const tugatilganDarsGroups = useMemo(() => {
    const groups = [];
    ustozlar.forEach(u => {
      const items = [];
      u.darsliklar.forEach((d, i) => {
        const key = darsKey(u.id, i);
        if (doneDarslar[key]) items.push({ nom: d.nom, key, ustozId: u.id });
      });
      if (items.length > 0) groups.push({ ustoz: u, items });
    });
    return groups;
  }, [ustozlar, doneDarslar]);

  const tugatilganKitobGroups = useMemo(() => {
    const turConfig = [
      { key: 'diniy', label: "Diniy kitoblar", color: 'var(--gold-muted)' },
      { key: 'tarixiy', label: "Tarixiy kitoblar", color: '#1565C0' },
      { key: 'badiy', label: "Badiiy kitoblar", color: '#AD1457' },
      { key: 'oila', label: "Oila & Tarbiya", color: '#2E7D32' },
      { key: 'tafsir', label: "Tafsir kitoblari", color: '#6A1B9A' },
    ];
    const groups = [];
    turConfig.forEach(tc => {
      let items = [];
      if (tc.key === 'tafsir') {
        items = TAFSIRLAR.filter(t => doneTafsirlar[t.id]).map(t => ({ nom: t.nom, key: t.id, type: 'tafsir' }));
      } else {
        items = kitoblar.filter(k => k.tur === tc.key && doneKitoblar[k.id]).map(k => ({ nom: k.nom, key: k.id, type: 'kitob' }));
      }
      if (items.length > 0) groups.push({ ...tc, items, icon: tc.key === 'tafsir' ? '📜' : '📖' });
    });
    return groups;
  }, [kitoblar, doneKitoblar, doneTafsirlar]);

  const visitedSayohat = useMemo(
    () => SAYOHAT.map((m, i) => ({ nom: m, key: 'sy' + i })).filter(item => doneSayohat[item.key]),
    [doneSayohat]
  );

  // ===================== KITOB FILTRLASH =====================
  const filteredKitoblar = activeKitobTur === 'barchasi' ? kitoblar : kitoblar.filter(k => k.tur === activeKitobTur);

  const [topbarTitle, topbarBadge] = PAGE_TITLES[currentPage] || ['', ''];

  return (
    <div className="layout">
      {/* ===================== MOBIL TEPA PANEL ===================== */}
      <div className="mobile-topbar">
        <button className="hamburger-btn" onClick={() => setMobileNavOpen(o => !o)} aria-label="Menyu">
          <span /><span /><span />
        </button>
        <div className="mobile-logo">MAYOQ</div>
      </div>

      {/* Sidebar ochilganda orqa fonni xiralashtiruvchi qoplama (faqat mobil) */}
      {mobileNavOpen && <div className="sidebar-backdrop" onClick={() => setMobileNavOpen(false)} />}

      {/* ===================== SIDEBAR ===================== */}
      <aside className={`sidebar${mobileNavOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-mayoq">MAYOQ</div>
          <div className="logo-divider" />
          <div className="logo-sub">Ilm Yo'li Kundaligi</div>
          <div className="logo-author">Abul Yusuf</div>
        </div>
        <nav className="nav">
          <div className="nav-section-label">Asosiy</div>
          <div className={`nav-item${currentPage === 'bosh' ? ' active' : ''}`} onClick={() => showPage('bosh')}><span className="nav-icon">⌂</span> Bosh sahifa</div>
          <div className={`nav-item${currentPage === 'audio' ? ' active' : ''}`} onClick={() => showPage('audio')}><span className="nav-icon">◎</span> Audio darslar</div>
          <div className="nav-section-label">Kutubxona</div>
          <div className={`nav-item${currentPage === 'kutubxona' ? ' active' : ''}`} onClick={() => showPage('kutubxona')}><span className="nav-icon">☰</span> Barcha kitoblar</div>
          <div className={`nav-item${currentPage === 'tafsir' ? ' active' : ''}`} onClick={() => showPage('tafsir')}><span className="nav-icon">◈</span> Tafsir kitoblari</div>
          <div className="nav-section-label">Ilm</div>
          <div className={`nav-item${currentPage === 'shayxlar' ? ' active' : ''}`} onClick={() => showPage('shayxlar')}><span className="nav-icon">◇</span> Arab shayxlari</div>
          <div className="nav-section-label">Sayohat</div>
          <div className={`nav-item${currentPage === 'sayohat' ? ' active' : ''}`} onClick={() => showPage('sayohat')}><span className="nav-icon">◉</span> Sayohat indeksi</div>
          <div className="nav-section-label">Yutuqlar</div>
          <div className={`nav-item${currentPage === 'tugatilgan' ? ' active' : ''}`} onClick={() => showPage('tugatilgan')}><span className="nav-icon">✓</span> Tugatilgan</div>
        </nav>
        <div className="sidebar-footer">✦ Ilm yo'li — nur yo'li ✦</div>
      </aside>

      {/* ===================== MAIN ===================== */}
      <main className="main">
        <div className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{topbarTitle}</span>
            <span className="topbar-badge">{topbarBadge}</span>
          </div>
          <div className="search-box">
            <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>🔍</span>
            <input type="text" placeholder="Qidirish..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </div>

        <div className="content">
          {/* ===== QIDIRUV NATIJALARI ===== */}
          <div className={`search-results${searchActive ? ' active' : ''}`}>
            <div className="section-title">✦ Qidiruv natijalari</div>
            <div>
              {searchResults.length === 0 ? (
                <div style={{ padding: '1rem', fontSize: '0.82rem', color: 'var(--text-light)', fontStyle: 'italic' }}>Hech narsa topilmadi.</div>
              ) : (
                searchResults.map((r, i) => (
                  <SearchResultItem key={i} result={r} isDone={isSearchResultDone(r)} onToggle={toggleFromSearch} />
                ))
              )}
            </div>
          </div>

          {!searchActive && (
            <>
              {/* ===== BOSH SAHIFA ===== */}
              <div className={`page${currentPage === 'bosh' ? ' active' : ''}`}>
                <div className="home-grid">
                  <div className="stat-card"><div className="stat-num">12</div><div className="stat-label">USTOZ</div></div>
                  <div className="stat-card"><div className="stat-num">220+</div><div className="stat-label">DARSLIK</div></div>
                  <div className="stat-card"><div className="stat-num">400+</div><div className="stat-label">KITOB</div></div>
                  <div className="stat-card"><div className="stat-num">40</div><div className="stat-label">MAMLAKAT</div></div>
                </div>
                <div className="done-stat-row" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
                  <div className="done-stat">
                    <div className="done-stat-icon">🎧</div>
                    <div><div className="done-stat-num">{doneDarsCount}</div><div className="done-stat-label">Tugatilgan darslik</div></div>
                  </div>
                  <div className="done-stat">
                    <div className="done-stat-icon">▶</div>
                    <div><div className="done-stat-num">{audioTotal}</div><div className="done-stat-label">Audio darslar</div></div>
                  </div>
                  <div className="done-stat">
                    <div className="done-stat-icon">📖</div>
                    <div><div className="done-stat-num">{doneKitobCount}</div><div className="done-stat-label">O'qilgan kitob</div></div>
                  </div>
                  <div className="done-stat">
                    <div className="done-stat-icon">📜</div>
                    <div><div className="done-stat-num">{doneTafsirCount}</div><div className="done-stat-label">Tafsir kitob</div></div>
                  </div>
                  <div className="done-stat">
                    <div className="done-stat-icon">✈️</div>
                    <div><div className="done-stat-num">{doneSayohatCount}</div><div className="done-stat-label">Borilgan mamlakat</div></div>
                  </div>
                </div>
                <div className="hikmat-card">
                  <div className="hikmat-label">✦ Tasodifiy hikmat</div>
                  <div className="hikmat-text">{hikmat.matn}</div>
                  <div className="hikmat-kim">— {hikmat.kim}</div>
                </div>
              </div>

              {/* ===== AUDIO DARSLAR ===== */}
              <div className={`page${currentPage === 'audio' ? ' active' : ''}`}>
                <div className="deco-line"><span className="deco-center">✦</span></div>
                <div className="section-header">
                  <div className="section-title" style={{ margin: 0, padding: 0, border: 'none' }}>◎ Ustozlar bo'yicha darsliklar</div>
                  <button className="add-btn" onClick={openUstozModal}>+ Yangi ustoz</button>
                </div>
                <div className="ustoz-list">
                  {ustozlar.map(u => (
                    <UstozCard
                      key={u.id}
                      ustoz={u}
                      isOpen={openUstozIds.has(u.id)}
                      doneDarslar={doneDarslar}
                      onToggleOpen={toggleUstozOpen}
                      onToggleDarslik={toggleDarslik}
                      onOpenLinkModal={openLinkModal}
                      onOpenDarslikModal={openDarslikModal}
                    />
                  ))}
                </div>
              </div>

              {/* ===== KUTUBXONA ===== */}
              <div className={`page${currentPage === 'kutubxona' ? ' active' : ''}`}>
                <div className="kitob-tabs">
                  {TUR_TABS.map(t => (
                    <button key={t} className={`kitob-tab${t === activeKitobTur ? ' active' : ''}`} onClick={() => setActiveKitobTur(t)}>
                      {TUR_TAB_LABEL[t]}
                    </button>
                  ))}
                </div>
                <div className="kitob-grid">
                  {filteredKitoblar.map(k => (
                    <KitobCard key={k.id} kitob={k} isDone={!!doneKitoblar[k.id]} onToggle={toggleKitob} />
                  ))}
                </div>
                <div style={{ marginTop: '1rem' }}>
                  <button className="add-btn" onClick={openKitobModal}>+ Yangi kitob qo'shish</button>
                </div>
              </div>

              {/* ===== TAFSIR ===== */}
              <div className={`page${currentPage === 'tafsir' ? ' active' : ''}`}>
                <div className="deco-line"><span className="deco-center">✦</span></div>
                <div className="tafsir-list">
                  {TAFSIRLAR.map((t, i) => (
                    <TafsirItem key={t.id} tafsir={t} index={i} isDone={!!doneTafsirlar[t.id]} onToggle={toggleTafsir} />
                  ))}
                </div>
              </div>

              {/* ===== SHAYXLAR ===== */}
              <div className={`page${currentPage === 'shayxlar' ? ' active' : ''}`}>
                <div className="deco-line"><span className="deco-center">✦</span></div>
                <div className="shayx-grid">
                  {SHAYXLAR.map(s => <ShayxCard key={s} name={s} />)}
                </div>
              </div>

              {/* ===== SAYOHAT ===== */}
              <div className={`page${currentPage === 'sayohat' ? ' active' : ''}`}>
                <div className="deco-line"><span className="deco-center">✦</span></div>
                <div className="sayohat-grid">
                  {SAYOHAT.map((m, i) => (
                    <SayohatCard key={m} name={m} index={i} isDone={!!doneSayohat['sy' + i]} onToggle={toggleSayohat} />
                  ))}
                </div>
              </div>

              {/* ===== TUGATILGAN ===== */}
              <div className={`page${currentPage === 'tugatilgan' ? ' active' : ''}`}>
                <div className="deco-line"><span className="deco-center">✦</span></div>
                <div className="section-title">🎧 Audio darslar — ustozlar bo'yicha</div>
                <div className="done-section">
                  {tugatilganDarsGroups.length === 0 ? (
                    <div className="done-empty">Hali tugatilgan darslik yo'q</div>
                  ) : (
                    tugatilganDarsGroups.map(g => (
                      <DoneGroup
                        key={g.ustoz.id}
                        icon="🎧"
                        label={g.ustoz.name}
                        items={g.items}
                        onUndo={(item) => toggleDarslik(item.key)}
                      />
                    ))
                  )}
                </div>

                <div className="section-title" style={{ marginTop: '1rem' }}>📖 O'qilgan kitoblar — tur bo'yicha</div>
                <div className="done-section">
                  {tugatilganKitobGroups.length === 0 ? (
                    <div className="done-empty">Hali o'qilgan kitob yo'q</div>
                  ) : (
                    tugatilganKitobGroups.map(g => (
                      <DoneGroup
                        key={g.key}
                        icon={g.icon}
                        label={g.label}
                        headerColor={g.color}
                        items={g.items}
                        onUndo={(item) => item.type === 'kitob' ? toggleKitob(item.key) : toggleTafsir(item.key)}
                      />
                    ))
                  )}
                </div>

                <div className="section-title" style={{ marginTop: '1rem' }}>✈️ Borilgan mamlakatlar</div>
                <div className="done-section">
                  {visitedSayohat.length === 0 ? (
                    <div className="done-empty">Hali borilgan mamlakat belgilanmagan</div>
                  ) : (
                    <DoneGroup icon="✈️" label="Borilgan mamlakatlar" items={visitedSayohat} />
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* ===================== MODAL: YANGI USTOZ / KITOB / HAVOLA ===================== */}
      <ModalOverlay
        open={!!modal}
        title={modal?.type === 'ustoz' ? "Yangi ustoz qo'shish" : modal?.type === 'kitob' ? "Yangi kitob qo'shish" : modal?.type === 'link' ? `${ustozlar.find(u => u.id === modal.ustozId)?.name || 'Ustoz'} — Havolalar` : ''}
        onClose={closeModal}
        onSave={saveModal}
        onOutsideClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
      >
        {modal?.type === 'ustoz' && (
          <>
            <input type="text" placeholder="Ustoz ismi (masalan: Abdulloh domla)" value={formUstozName} onChange={(e) => setFormUstozName(e.target.value)} autoFocus />
            <input type="text" placeholder="Qisqartma (masalan: AD, SS)" maxLength={3} value={formUstozInit} onChange={(e) => setFormUstozInit(e.target.value)} />
          </>
        )}
        {modal?.type === 'kitob' && (
          <>
            <input type="text" placeholder="Kitob nomi" value={formKitobNom} onChange={(e) => setFormKitobNom(e.target.value)} autoFocus />
            <input type="text" placeholder="Jild soni (ixtiyoriy, masalan: 2 jild)" value={formKitobJild} onChange={(e) => setFormKitobJild(e.target.value)} />
            <select value={formKitobTur} onChange={(e) => setFormKitobTur(e.target.value)}>
              <option value="diniy">Diniy</option>
              <option value="tarixiy">Tarixiy</option>
              <option value="badiy">Badiiy</option>
              <option value="oila">Oila & Tarbiya</option>
            </select>
          </>
        )}
        {modal?.type === 'link' && (
          <>
            <label style={{ fontSize: '0.72rem', color: 'var(--text-light)', display: 'block', marginBottom: '0.2rem' }}>YouTube kanal havolasi</label>
            <input type="url" placeholder="https://youtube.com/..." value={formLinkYt} onChange={(e) => setFormLinkYt(e.target.value)} autoFocus />
            <label style={{ fontSize: '0.72rem', color: 'var(--text-light)', display: 'block', marginBottom: '0.2rem' }}>Telegram kanal havolasi</label>
            <input type="url" placeholder="https://t.me/..." value={formLinkTg} onChange={(e) => setFormLinkTg(e.target.value)} />
          </>
        )}
      </ModalOverlay>

      {/* ===================== MODAL: YANGI DARSLIK ===================== */}
      <ModalOverlay
        open={darslikModalUstozId !== null}
        title={`${darslikModalUstoz ? darslikModalUstoz.name : 'Ustoz'} — Darslik qo'shish`}
        onClose={closeDarslikModal}
        onSave={saveDarslikModal}
        onOutsideClick={(e) => { if (e.target === e.currentTarget) closeDarslikModal(); }}
      >
        <input type="text" placeholder="Darslik nomi" value={formDarslikNom} onChange={(e) => setFormDarslikNom(e.target.value)} autoFocus />
        <input type="number" placeholder="Darslar soni (ixtiyoriy)" min={1} value={formDarslikDars} onChange={(e) => setFormDarslikDars(e.target.value)} />
      </ModalOverlay>
    </div>
  );
}
