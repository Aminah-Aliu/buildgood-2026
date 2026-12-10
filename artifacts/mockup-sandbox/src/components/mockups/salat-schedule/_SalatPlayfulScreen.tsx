import React, { useState } from "react";

type PrayerId = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
type AlertChoice = "Silent" | "Notification" | "Adhan";
type PrayerStatus = "On Time" | "Prayed" | "Mark";

const prayers: { id: PrayerId; name: string; arabic: string; time: string; initial: PrayerStatus; color: string; creature: string }[] = [
  { id: "fajr", name: "Fajr", arabic: "الفجر", time: "5:24 AM", initial: "On Time", color: "#ff825c", creature: "dawn" },
  { id: "dhuhr", name: "Dhuhr", arabic: "الظهر", time: "12:18 PM", initial: "On Time", color: "#6cbb70", creature: "day" },
  { id: "asr", name: "Asr", arabic: "العصر", time: "3:42 PM", initial: "Mark", color: "#ffbf42", creature: "cloud" },
  { id: "maghrib", name: "Maghrib", arabic: "المغرب", time: "6:14 PM", initial: "Mark", color: "#ee83b7", creature: "sunset" },
  { id: "isha", name: "Isha", arabic: "العشاء", time: "7:38 PM", initial: "Mark", color: "#6690ec", creature: "moon" },
];

function Character({ kind, color }: { kind: string; color: string }) {
  return (
    <svg className="ps-character" viewBox="0 0 58 58" role="img" aria-label={`${kind} character`}>
      <path d="M12 43C3 36 9 22 14 14 19 5 33 4 43 11c11 7 11 22 5 33-7 12-26 10-36-1Z" fill={color} stroke="#25355a" strokeWidth="2.2" strokeLinejoin="round" />
      {kind === "dawn" && <path d="M7 38h44M16 36a13 13 0 0 1 26 0" fill="none" stroke="#25355a" strokeWidth="2" strokeLinecap="round" />}
      {kind === "day" && <path d="M29 4v5M7 29h5m34 0h5M13 12l4 4m24 24 4 4" fill="none" stroke="#25355a" strokeWidth="2.4" strokeLinecap="round" />}
      {kind === "cloud" && <path d="M12 34c-5-1-6-8-1-11 2-1 4-1 6 0 2-8 14-9 17-1 8-2 13 7 8 12Z" fill="#fff4df" stroke="#25355a" strokeWidth="2" strokeLinejoin="round" />}
      {kind === "sunset" && <path d="M11 37h36M17 36a12 12 0 0 1 24 0M16 46l-4 3m30-3 4 3" fill="none" stroke="#25355a" strokeWidth="2" strokeLinecap="round" />}
      {kind === "moon" && <path d="M37 11c-2 9 3 18 12 20-5 11-21 13-29 4-8-9-3-24 8-27 3-1 6 0 9 3Z" fill="#ffe999" stroke="#25355a" strokeWidth="2" strokeLinejoin="round" />}
      <ellipse cx="23" cy="28" rx="3.1" ry="4.1" fill="#fff" /><ellipse cx="35" cy="28" rx="3.1" ry="4.1" fill="#fff" />
      <circle cx="24" cy="29" r="1.5" fill="#25355a" /><circle cx="36" cy="29" r="1.5" fill="#25355a" />
      <path d="M25 36q4 4 8 0" fill="none" stroke="#25355a" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="17" cy="34" r="2" fill="#f47779" opacity=".8" /><circle cx="41" cy="34" r="2" fill="#f47779" opacity=".8" />
    </svg>
  );
}

function Bell() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

const choiceCopy: Record<AlertChoice, string> = {
  Silent: "No notifications or adhan",
  Notification: "Banner notification with default sound. No adhan.",
  Adhan: "Plays the adhan plus a banner notification.",
};

export function SalatPlayfulScreen({ sheetInitiallyOpen = false }: { sheetInitiallyOpen?: boolean }) {
  const [sheetPrayer, setSheetPrayer] = useState<PrayerId | null>(sheetInitiallyOpen ? "asr" : null);
  const [alerts, setAlerts] = useState<Record<PrayerId, AlertChoice>>({
    fajr: "Notification", dhuhr: "Notification", asr: "Notification", maghrib: "Notification", isha: "Notification",
  });
  const [statuses, setStatuses] = useState<Record<PrayerId, PrayerStatus>>({
    fajr: "On Time", dhuhr: "On Time", asr: "Mark", maghrib: "Mark", isha: "Mark",
  });
  const completed = Object.values(statuses).filter((status) => status !== "Mark").length;

  const cycleStatus = (id: PrayerId) => setStatuses((current) => {
    const cycle: PrayerStatus[] = ["Mark", "On Time", "Prayed"];
    return { ...current, [id]: cycle[(cycle.indexOf(current[id]) + 1) % cycle.length] };
  });

  return (
    <main className={`ps-page ${sheetInitiallyOpen ? "ps-sheet-mode" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@700;800;900&display=swap');
        * { box-sizing: border-box; }
        .ps-page { min-height:100dvh; height:100dvh; overflow-y:auto; position:relative; padding:18px 16px 24px; color:#273657; background:#fff8e9; font-family:'DM Sans',sans-serif; }
        .ps-page:before { content:""; position:fixed; inset:0; pointer-events:none; opacity:.13; background-image:radial-gradient(#e9b867 0.65px,transparent .65px); background-size:7px 7px; }
        .ps-wrap { position:relative; max-width:420px; margin:0 auto; }
        .ps-top { display:flex; align-items:center; justify-content:space-between; margin:0 1px 12px; }
        .ps-brand { display:flex; align-items:center; gap:8px; color:#283958; font-family:Nunito,sans-serif; font-size:15px; font-weight:900; letter-spacing:-.03em; }
        .ps-brandmark { width:28px; height:28px; display:grid; place-items:center; border-radius:10px 10px 10px 3px; background:#ffca4e; transform:rotate(-5deg); }
        .ps-brandmark svg { width:19px; height:19px; }
        .ps-date { font-size:10px; font-weight:800; color:#64718a; letter-spacing:.1em; text-transform:uppercase; }
        .ps-streak { display:flex; align-items:center; gap:5px; border:1.5px solid #f0d5a0; border-radius:99px; padding:6px 10px; background:#fffdf7; color:#ad5e3d; font-size:11px; font-weight:800; }
        .ps-streak svg { width:14px; height:14px; }
        .ps-hero { position:relative; overflow:hidden; padding:16px 17px 14px; border-radius:22px; background:#3d6fc8; color:#fffdf2; box-shadow:0 5px 0 #294c94; }
        .ps-hero:after { content:""; position:absolute; width:120px; height:120px; right:-27px; top:-39px; border:1px dashed rgba(255,255,255,.36); border-radius:50%; }
        .ps-hero-top { position:relative; z-index:1; display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
        .ps-kicker { margin:0 0 4px; color:#d8e5ff; font-size:9px; font-weight:800; letter-spacing:.13em; text-transform:uppercase; }
        .ps-next { margin:0; font-family:Nunito,sans-serif; font-weight:900; font-size:19px; line-height:1.2; letter-spacing:-.03em; }
        .ps-next span { color:#ffdc69; }
        .ps-at { margin:3px 0 0; color:#e3edff; font-size:11px; font-weight:600; }
        .ps-count { flex:none; width:62px; height:62px; display:flex; flex-direction:column; align-items:center; justify-content:center; border:1px solid rgba(255,255,255,.35); border-radius:19px; background:rgba(255,255,255,.12); }
        .ps-count strong { font-family:Nunito,sans-serif; font-size:18px; line-height:1; color:#ffdc69; }
        .ps-count span { margin-top:4px; font-size:9px; font-weight:800; color:#eff5ff; }
        .ps-clock { display:flex; align-items:center; gap:7px; margin-top:11px; font-family:Nunito,sans-serif; font-size:18px; font-weight:900; letter-spacing:.055em; }
        .ps-clock svg { width:16px; height:16px; color:#ffdc69; }
        .ps-progress { display:flex; gap:5px; margin-top:9px; }
        .ps-progress i { height:5px; flex:1; border-radius:99px; background:rgba(255,255,255,.28); }
        .ps-progress i.done { background:#ffda67; }
        .ps-streakline { margin:9px 0 0; font-size:10px; color:#e1ebff; font-weight:700; }
        .ps-schedule-head { display:flex; align-items:end; justify-content:space-between; margin:18px 2px 9px; }
        .ps-schedule-head h2 { margin:0; color:#283858; font-family:Nunito,sans-serif; font-size:18px; line-height:1.1; font-weight:900; letter-spacing:-.035em; }
        .ps-schedule-head p { margin:0; color:#75809a; font-size:10px; font-weight:700; }
        .ps-list { display:flex; flex-direction:column; gap:6px; }
        .ps-row { position:relative; display:flex; align-items:center; min-height:67px; gap:8px; padding:7px 9px; border:1.5px solid #f1e4ca; border-radius:17px; background:#fffdf7; box-shadow:0 2px 0 #f0e5ce; }
        .ps-figure { width:48px; height:48px; flex:none; display:grid; place-items:center; border-radius:15px; background:#f7f0df; }
        .ps-character { width:47px; height:47px; overflow:visible; }
        .ps-prayer { min-width:0; flex:1; }
        .ps-prayername { display:flex; align-items:baseline; gap:5px; white-space:nowrap; }
        .ps-prayername strong { color:#293958; font-family:Nunito,sans-serif; font-size:15px; font-weight:900; }
        .ps-prayername span { color:#8991a1; font-family:serif; font-size:12px; }
        .ps-prayertime { margin-top:1px; color:#67748b; font-size:11px; font-weight:700; }
        .ps-controls { display:flex; align-items:center; gap:5px; flex:none; }
        .ps-status { min-width:61px; height:31px; padding:0 8px; border:1px solid #e8d8ba; border-radius:11px; color:#4f5c75; background:#fff9eb; font-family:'DM Sans',sans-serif; font-size:9px; font-weight:800; white-space:nowrap; cursor:pointer; }
        .ps-status.done { color:#276744; border-color:#b6ddbb; background:#e5f5e5; }
        .ps-status.prayed { color:#385d9d; border-color:#c7d6f5; background:#eaf0ff; }
        .ps-bell { display:flex; align-items:center; gap:4px; height:31px; padding:0 7px; border:1px solid #f0cf81; border-radius:11px; color:#8b5928; background:#fff3cf; font-family:'DM Sans',sans-serif; font-size:9px; font-weight:800; cursor:pointer; white-space:nowrap; }
        .ps-bell svg { width:14px; height:14px; }
        .ps-sunrise { display:flex; align-items:center; justify-content:space-between; gap:6px; min-height:33px; padding:5px 12px; border:1px dashed #edc96e; border-radius:12px; background:#fff0bf; color:#75552a; }
        .ps-sunrise-label { display:flex; align-items:center; gap:6px; font-family:Nunito,sans-serif; font-size:11px; font-weight:900; white-space:nowrap; }
        .ps-sunrise svg { width:16px; height:16px; }
        .ps-sunrise small { color:#9a7041; font-family:serif; font-weight:500; }
        .ps-sunrise time { font-size:10px; font-weight:800; white-space:nowrap; }
        .ps-foot { display:flex; align-items:center; justify-content:center; gap:7px; margin:12px 0 4px; color:#76819a; font-size:10px; font-weight:700; }
        .ps-foot svg { width:15px; height:15px; color:#ec926e; }
        .ps-sheet-mode { padding-top:10px; }
        .ps-sheet-mode .ps-top { margin-bottom:7px; }
        .ps-sheet-mode .ps-hero { padding-top:11px; padding-bottom:10px; }
        .ps-sheet-mode .ps-clock { margin-top:7px; font-size:16px; }
        .ps-sheet-mode .ps-progress { margin-top:6px; }
        .ps-sheet-mode .ps-streakline { margin-top:6px; }
        .ps-sheet-mode .ps-schedule-head { margin-top:12px; margin-bottom:6px; }
        .ps-sheet-mode .ps-row { min-height:52px; padding-block:4px; }
        .ps-sheet-mode .ps-figure { width:40px; height:40px; }
        .ps-sheet-mode .ps-character { width:40px; height:40px; }
        .ps-sheet-mode .ps-sunrise { min-height:29px; }
        .ps-sheet-mode .ps-foot { margin-top:8px; }
        .ps-overlay { position:fixed; z-index:5; inset:0; display:flex; align-items:flex-end; justify-content:center; background:rgba(32,45,72,.16); }
        .ps-sheet { position:relative; width:min(100%,430px); padding:10px 18px 25px; border-radius:25px 25px 0 0; background:#fffdf7; box-shadow:0 -8px 30px rgba(40,50,70,.14); animation:ps-rise .24s ease-out both; }
        .ps-sheet-mode .ps-sheet { padding-bottom:15px; }
        .ps-sheet-mode .ps-sheet-head p { margin-bottom:8px; }
        .ps-sheet-mode .ps-option { margin-top:6px; padding:7px 10px; }
        .ps-sheet-mode .ps-option-icon { width:30px; height:30px; }
        @keyframes ps-rise { from { transform:translateY(18px); opacity:.6; } to { transform:translateY(0); opacity:1; } }
        .ps-handle { width:38px; height:4px; margin:0 auto 14px; border-radius:10px; background:#e5dac7; }
        .ps-sheet-head { display:flex; align-items:flex-start; justify-content:space-between; }
        .ps-sheet-head h2 { margin:0; color:#283858; font-family:Nunito,sans-serif; font-weight:900; font-size:21px; letter-spacing:-.03em; }
        .ps-sheet-head p { margin:2px 0 14px; color:#7d8799; font-size:11px; font-weight:700; }
        .ps-close { width:30px; height:30px; border:0; border-radius:10px; background:#f5efdf; color:#65718a; font-size:18px; cursor:pointer; }
        .ps-option { width:100%; display:flex; align-items:center; gap:11px; margin-top:8px; padding:11px; border:1.5px solid #eee3ce; border-radius:16px; background:#fffefa; text-align:left; cursor:pointer; }
        .ps-option.selected { border-color:#eab848; background:#fff6dc; box-shadow:0 2px 0 #f3dfa9; }
        .ps-option-icon { width:34px; height:34px; display:grid; flex:none; place-items:center; border-radius:12px; background:#f5eedc; color:#8b6c39; }
        .ps-option-icon svg { width:18px; height:18px; }
        .ps-option-text { min-width:0; flex:1; }
        .ps-option-text strong { display:block; color:#2c3b5a; font-family:Nunito,sans-serif; font-size:13px; font-weight:900; }
        .ps-option-text small { display:block; margin-top:2px; color:#6f7b90; font-size:10px; line-height:1.35; }
        .ps-radio { width:17px; height:17px; border:1.5px solid #c8c4b7; border-radius:50%; }
        .ps-option.selected .ps-radio { border:5px solid #e8ae36; background:#fff; }
        .ps-note { margin:12px 1px 0; color:#8991a0; font-size:9px; line-height:1.5; }
        @media(max-width:360px) {
          .ps-page { padding-inline:11px; }
          .ps-row { gap:5px; padding-inline:6px; }
          .ps-figure { width:42px; height:42px; }
          .ps-character { width:43px; height:43px; }
          .ps-controls { gap:3px; }
          .ps-status { min-width:55px; padding-inline:5px; font-size:8px; }
          .ps-bell { padding-inline:5px; gap:3px; font-size:8px; }
        }
      `}</style>
      <div className="ps-wrap">
        <header className="ps-top">
          <div className="ps-brand">
            <span className="ps-brandmark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5 8h14M7 8l5-5 5 5M7 8l5 13 5-13" fill="none" stroke="#29416b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            <span>Noor</span><span className="ps-date">TODAY · SF</span>
          </div>
          <div className="ps-streak"><svg viewBox="0 0 24 24"><path d="M13 2c1 5-4 6-2 10 1-2 3-3 4-5 4 4 5 8 2 12a7 7 0 0 1-12-5c0-4 3-7 8-12Z" fill="#f08b59" stroke="#ab6040" strokeWidth="1.5" strokeLinejoin="round" /></svg>12 day streak</div>
        </header>

        <section className="ps-hero" aria-label="Next prayer">
          <div className="ps-hero-top">
            <div>
              <p className="ps-kicker">Your next little pause</p>
              <h1 className="ps-next">Asr <span>· 3:42 PM</span></h1>
              <p className="ps-at">There’s still time to get ready</p>
            </div>
            <div className="ps-count"><strong>{completed}/5</strong><span>prayers</span></div>
          </div>
          <div className="ps-clock"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>01:42:18 <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:700,letterSpacing:0,color:"#e1ebff"}}>until Asr</span></div>
          <div className="ps-progress" aria-label={`${completed} of 5 prayers complete`}>{prayers.map((p) => <i key={p.id} className={statuses[p.id] !== "Mark" ? "done" : ""} />)}</div>
          <p className="ps-streakline">Two prayers down. You’re building a lovely rhythm.</p>
        </section>

        <section aria-label="Prayer schedule">
          <div className="ps-schedule-head"><h2>Today’s prayers</h2><p>Tap a status to update</p></div>
          <div className="ps-list">
            {prayers.map((prayer) => (
              <React.Fragment key={prayer.id}>
                <article className="ps-row">
                  <div className="ps-figure"><Character kind={prayer.creature} color={prayer.color} /></div>
                  <div className="ps-prayer">
                    <div className="ps-prayername"><strong>{prayer.name}</strong><span lang="ar" dir="rtl">{prayer.arabic}</span></div>
                    <div className="ps-prayertime">{prayer.time}</div>
                  </div>
                  <div className="ps-controls">
                    <button className={`ps-status ${statuses[prayer.id] === "On Time" ? "done" : statuses[prayer.id] === "Prayed" ? "prayed" : ""}`} onClick={() => cycleStatus(prayer.id)} aria-label={`${prayer.name} status ${statuses[prayer.id]}; tap to cycle`}>{statuses[prayer.id]}</button>
                    <button className="ps-bell" onClick={() => setSheetPrayer(prayer.id)} aria-label={`${prayer.name} notifications: ${alerts[prayer.id]}. Choose notification setting`}><Bell />{alerts[prayer.id]}</button>
                  </div>
                </article>
                {prayer.id === "fajr" && <div className="ps-sunrise"><div className="ps-sunrise-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h18M6 17a6 6 0 0 1 12 0M12 3v4m-8 1 3 2m13-2-3 2m-8-5 1 2m6-2-1 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>Sunrise <small lang="ar" dir="rtl">الشروق</small></div><time>6:48 AM · End of Fajr</time></div>}
              </React.Fragment>
            ))}
          </div>
        </section>
        <div className="ps-foot"><svg viewBox="0 0 24 24"><path d="M12 3c2 3 2 5 0 7-2-2-2-4 0-7Zm-5 7c2 2 2 4 0 6-2-2-2-4 0-6Zm10 0c2 2 2 4 0 6-2-2-2-4 0-6ZM5 18q7 5 14 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>A gentle reminder, one prayer at a time</div>
      </div>

      {sheetPrayer && <div className="ps-overlay" onClick={() => setSheetPrayer(null)}>
        <section className="ps-sheet" role="dialog" aria-modal="true" aria-labelledby="ps-sheet-title" onClick={(event) => event.stopPropagation()}>
          <div className="ps-handle" />
          <div className="ps-sheet-head">
            <div><h2 id="ps-sheet-title">{prayers.find((p) => p.id === sheetPrayer)?.name} Notifications</h2><p>Pick how Noor should remind you</p></div>
            <button className="ps-close" aria-label="Close notifications" onClick={() => setSheetPrayer(null)}>×</button>
          </div>
          {(["Silent", "Notification", "Adhan"] as AlertChoice[]).map((choice, index) => (
            <button key={choice} className={`ps-option ${alerts[sheetPrayer] === choice ? "selected" : ""}`} onClick={() => { setAlerts((current) => ({ ...current, [sheetPrayer]: choice })); }}>
              <span className="ps-option-icon">{index === 0 ? <svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4Zm13-1 4 6m0-6-4 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg> : index === 1 ? <Bell /> : <svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-1a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>
              <span className="ps-option-text"><strong>{choice}</strong><small>{choiceCopy[choice]}</small></span>
              <span className="ps-radio" aria-hidden="true" />
            </button>
          ))}
          <p className="ps-note">You can change this any time. Your choice stays on this preview only.</p>
        </section>
      </div>}
    </main>
  );
}
