import React from 'react';

export const darsKey = (ustozId, idx) => `u${ustozId}_d${idx}`;

const TUR_LABEL = { diniy: "Diniy", tarixiy: "Tarixiy", badiy: "Badiiy", oila: "Oila & Tarbiya" };

/* ============ USTOZ (AUDIO) KARTASI ============ */
export function UstozCard({ ustoz, isOpen, doneDarslar, onToggleOpen, onToggleDarslik, onOpenLinkModal, onOpenDarslikModal }) {
  const total = ustoz.darsliklar.length;
  const doneCnt = ustoz.darsliklar.filter((_, i) => doneDarslar[darsKey(ustoz.id, i)]).length;
  const pct = total > 0 ? Math.round((doneCnt / total) * 100) : 0;

  return (
    <div className={`ustoz-card${isOpen ? ' open' : ''}`} id={`uc-${ustoz.id}`}>
      <div className="ustoz-header" onClick={() => onToggleOpen(ustoz.id)}>
        <div className="ustoz-info">
          <div className="ustoz-avatar">{ustoz.init}</div>
          <div>
            <div className="ustoz-name">{ustoz.name}</div>
            <div className="ustoz-meta">{total} ta darslik · {doneCnt} tugatilgan</div>
          </div>
        </div>
        <div className="ustoz-right">
          <div className="ustoz-progress-wrap"><div className="ustoz-progress-bar" style={{ width: pct + '%' }} /></div>
          <span className="ustoz-count">{pct}% <span className="chevron">▼</span></span>
        </div>
      </div>
      <div className="darslik-list">
        <div className="ustoz-links">
          {ustoz.yt && (
            <a className="ustoz-link ustoz-link-yt" href={ustoz.yt} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>▶ YouTube</a>
          )}
          {ustoz.tg && (
            <a className="ustoz-link ustoz-link-tg" href={ustoz.tg} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>✈ Telegram</a>
          )}
          <button className="ustoz-link-edit" onClick={(e) => { e.stopPropagation(); onOpenLinkModal(ustoz.id); }}>✎ Havola</button>
        </div>
        {ustoz.darsliklar.map((d, i) => {
          const key = darsKey(ustoz.id, i);
          const isDone = !!doneDarslar[key];
          return (
            <div className={`darslik-item${isDone ? ' done' : ''}`} id={`di-${key}`} key={key}>
              <span className="darslik-num">{i + 1}</span>
              <span className="darslik-nom">{d.nom}</span>
              {d.dars ? <span className="darslik-dars">{d.dars} dars</span> : null}
              <button className="done-btn" onClick={(e) => { e.stopPropagation(); onToggleDarslik(key, ustoz.id); }}>✓</button>
            </div>
          );
        })}
        <div style={{ padding: '0.4rem 0.65rem' }}>
          <button className="add-btn" style={{ marginTop: 0 }} onClick={(e) => { e.stopPropagation(); onOpenDarslikModal(ustoz.id); }}>+ Darslik qo'shish</button>
        </div>
      </div>
    </div>
  );
}

/* ============ KITOB KARTASI ============ */
export function KitobCard({ kitob, isDone, onToggle }) {
  return (
    <div className={`kitob-card${isDone ? ' done' : ''}`} id={`kc-${kitob.id}`}>
      <div className={`kitob-spine spine-${kitob.tur}`} />
      <button className="kitob-done-btn" onClick={() => onToggle(kitob.id)}>✓</button>
      <div className={`kitob-tur tur-${kitob.tur}`}>{TUR_LABEL[kitob.tur] || kitob.tur}</div>
      <div className="kitob-title">{kitob.nom}</div>
      {kitob.jild ? <div className="kitob-jild">{kitob.jild}</div> : null}
    </div>
  );
}

/* ============ TAFSIR QATORI ============ */
export function TafsirItem({ tafsir, index, isDone, onToggle }) {
  return (
    <div className={`tafsir-item${isDone ? ' done' : ''}`} id={`tfc-${tafsir.id}`}>
      <span className="tafsir-num">{String(index + 1).padStart(2, '0')}</span>
      <div style={{ flex: 1 }}>
        <div className="tafsir-name">{tafsir.nom}</div>
        <div className="tafsir-muallif">{tafsir.muallif}</div>
      </div>
      {tafsir.hajm ? <span className="tafsir-hajm">{tafsir.hajm}</span> : null}
      <button className="tafsir-done-btn" onClick={() => onToggle(tafsir.id)}>✓</button>
    </div>
  );
}

/* ============ SHAYX KARTASI ============ */
export function ShayxCard({ name }) {
  const words = name.replace('Shayx ', '').split(' ');
  const init = words.slice(0, 2).map(w => w[0]).join('');
  return (
    <div className="shayx-card">
      <div className="shayx-initials">{init}</div>
      <div>
        <div className="shayx-name">{name}</div>
        <div className="shayx-info">Arab olimi</div>
      </div>
    </div>
  );
}

/* ============ SAYOHAT KARTASI ============ */
export function SayohatCard({ name, index, isDone, onToggle }) {
  return (
    <div className={`sayohat-card${isDone ? ' done' : ''}`} id={`syc-${index}`}>
      <button className="sayohat-done-btn" onClick={() => onToggle(index)}>✓</button>
      <div className="sayohat-num">{String(index + 1).padStart(2, '0')}</div>
      <div className="sayohat-name">{name}</div>
      {isDone ? <div className="sayohat-visited-badge">✓ Borilgan</div> : null}
    </div>
  );
}

/* ============ TUGATILGAN GURUH ============ */
export function DoneGroup({ headerColor, icon, label, items, onUndo }) {
  return (
    <div className="done-group">
      <div className="done-group-header" style={headerColor ? { color: headerColor } : undefined}>
        <span>{icon} {label}</span>
        <span className="done-group-count">{items.length} ta</span>
      </div>
      {items.map((item) => (
        <div className="done-darslik-item" key={item.key}>
          <div style={{ flex: 1 }}><div className="done-item-name">{item.nom}</div></div>
          {onUndo ? <button className="undo-btn" onClick={() => onUndo(item)}>Bekor</button> : null}
        </div>
      ))}
    </div>
  );
}

/* ============ QIDIRUV NATIJASI QATORI ============ */
export function SearchResultItem({ result, isDone, onToggle }) {
  const showBtn = ['darslik', 'kitob', 'tafsir'].includes(result.dtype);
  return (
    <div className="search-result-item">
      <span className="result-type">{result.type}</span>
      <span className="result-name" style={{ flex: 1 }}>{result.name}</span>
      {showBtn && (
        <button className={`result-done-btn${isDone ? ' done' : ''}`} onClick={() => onToggle(result)}>✓</button>
      )}
    </div>
  );
}

/* ============ MODAL ASOSI ============ */
export function ModalOverlay({ open, title, children, onClose, onSave, onOutsideClick }) {
  return (
    <div className={`modal-overlay${open ? ' open' : ''}`} onClick={onOutsideClick}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{title}</div>
        <div>{children}</div>
        <div className="modal-btns">
          <button className="modal-cancel" onClick={onClose}>Bekor</button>
          <button className="modal-save" onClick={onSave}>Saqlash</button>
        </div>
      </div>
    </div>
  );
}
