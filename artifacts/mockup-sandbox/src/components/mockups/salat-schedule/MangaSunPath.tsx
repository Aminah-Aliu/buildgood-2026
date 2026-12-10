import { useState } from "react";

const prayers = [
  { name: "Fajr", arabic: "الفجر", time: "5:24 AM" },
  { name: "Dhuhr", arabic: "الظهر", time: "12:18 PM" },
  { name: "Asr", arabic: "العصر", time: "3:42 PM" },
  { name: "Maghrib", arabic: "المغرب", time: "6:14 PM" },
  { name: "Isha", arabic: "العشاء", time: "7:38 PM" },
];

function BellIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {muted && <path d="M4 4 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}

export function MangaSunPath() {
  const [completed, setCompleted] = useState([true, true, false, false, false]);
  const [notifications, setNotifications] = useState([true, true, true, true, true]);

  const toggleCompleted = (index: number) => {
    setCompleted((current) => current.map((value, item) => item === index ? !value : value));
  };

  const toggleNotification = (index: number) => {
    setNotifications((current) => current.map((value, item) => item === index ? !value : value));
  };

  return (
    <main className="manga-schedule">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=DM+Sans:wght@500;600;700;800&display=swap');
        .manga-schedule, .manga-schedule * { box-sizing: border-box; }
        .manga-schedule {
          --ink: #20294b;
          --paper: #fff8e9;
          min-height: 100dvh;
          padding: 18px 14px 24px;
          color: var(--ink);
          background:
            radial-gradient(ellipse at 88% 8%, rgba(255, 221, 130, .35), transparent 33%),
            #f3ecdc;
          font-family: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
        }
        .manga-wrap { width: min(100%, 520px); margin: 0 auto; }
        .manga-heading {
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px; margin: 2px 2px 13px;
        }
        .manga-title {
          margin: 0; font-family: 'Barlow Condensed', Impact, sans-serif;
          font-size: 27px; line-height: .96; letter-spacing: .015em;
          text-transform: uppercase; font-weight: 900;
        }
        .manga-title small {
          display: block; margin-top: 5px; color: #727487;
          font: 700 10px/1 'DM Sans', sans-serif; letter-spacing: .12em;
          text-transform: uppercase;
        }
        .manga-edition {
          flex: none; padding: 7px 10px; border: 2px solid var(--ink);
          border-radius: 4px; background: #ffc743; transform: rotate(2deg);
          box-shadow: 2px 2px 0 var(--ink); font: 900 10px/1 'Barlow Condensed', sans-serif;
          letter-spacing: .08em; text-transform: uppercase;
        }
        .manga-card {
          position: relative; overflow: hidden; isolation: isolate;
          border: 3px solid var(--ink); border-radius: 13px;
          background: var(--paper); box-shadow: 5px 6px 0 var(--ink);
        }
        .manga-backdrop { position: absolute; z-index: -1; inset: 0; width: 100%; height: 100%; }
        .manga-row {
          position: relative; display: flex; align-items: center; min-height: 78px;
          padding: 10px 11px 10px 70px; gap: 8px; isolation: isolate;
        }
        .manga-row:not(:last-child) { border-bottom: 1.5px solid rgba(32,41,75,.45); }
        .manga-row::after {
          position: absolute; z-index: -1; content: ""; right: 0; top: 0; bottom: 0;
          width: 33%; opacity: .3; pointer-events: none;
          background-image: radial-gradient(rgba(32,41,75,.32) .75px, transparent .85px);
          background-size: 7px 7px; mask-image: linear-gradient(90deg, transparent, #000);
        }
        .manga-rail {
          position: absolute; z-index: 0; left: 0; top: 0; bottom: 0;
          width: 62px; pointer-events: none;
        }
        .manga-copy { min-width: 0; flex: 1; position: relative; z-index: 1; }
        .manga-name {
          display: flex; align-items: baseline; flex-wrap: wrap; gap: 5px;
          font: 800 19px/1 'Barlow Condensed', Impact, sans-serif;
          letter-spacing: .015em;
        }
        .manga-arabic {
          color: #303954; font: 700 15px/1.1 ui-serif, Georgia, serif;
        }
        .manga-time {
          display: block; margin-top: 6px; color: #313957;
          font-size: 11px; font-weight: 800; letter-spacing: .045em;
        }
        .manga-controls { display: flex; align-items: center; gap: 6px; position: relative; z-index: 2; }
        .manga-status, .manga-bell {
          height: 34px; border: 2px solid var(--ink); color: var(--ink);
          background: rgba(255,250,237,.9); box-shadow: 2px 2px 0 var(--ink);
          cursor: pointer; transition: transform .16s ease, box-shadow .16s ease, background .16s ease;
        }
        .manga-status {
          min-width: 69px; padding: 0 8px; border-radius: 5px;
          font: 900 10px/1 'DM Sans', sans-serif; white-space: nowrap;
        }
        .manga-status.is-done { background: #c9f171; }
        .manga-status:hover, .manga-bell:hover { transform: translate(-1px,-1px); box-shadow: 3px 3px 0 var(--ink); }
        .manga-status:active, .manga-bell:active { transform: translate(1px,1px); box-shadow: 0 0 0 var(--ink); }
        .manga-bell { display: grid; width: 34px; flex: none; place-items: center; border-radius: 5px; }
        .manga-bell svg { width: 16px; height: 16px; }
        .manga-bell.is-muted { color: #858398; background: rgba(241,234,222,.9); }
        .manga-sunrise {
          position: relative; display: flex; align-items: center; justify-content: space-between;
          min-height: 42px; gap: 8px; padding: 7px 12px 7px 70px;
          border-bottom: 1.5px solid rgba(32,41,75,.45);
          color: #252b48; background: #ffe18a;
        }
        .manga-sunrise::before {
          content: ""; position: absolute; left: 17px; top: 50%; width: 25px; height: 25px;
          border: 2px solid var(--ink); border-radius: 50%; transform: translateY(-50%);
          background: repeating-conic-gradient(#ff973e 0deg 12deg, #ffd25d 12deg 24deg);
          box-shadow: 2px 2px 0 var(--ink);
        }
        .manga-sunrise::after {
          content: ""; position: absolute; left: 13px; top: 50%; width: 33px; height: 2px;
          transform: translateY(5px); background: var(--ink); box-shadow: 0 5px 0 var(--ink);
        }
        .sunrise-label { font: 800 14px/1 'Barlow Condensed', sans-serif; white-space: nowrap; }
        .sunrise-arabic { margin-left: 3px; font: 700 13px/1 ui-serif, Georgia, serif; }
        .sunrise-note { color: #514b57; font-size: 10px; font-weight: 700; white-space: nowrap; }
        .sunrise-time { font: 900 11px/1 'DM Sans', sans-serif; white-space: nowrap; }
        .manga-footer {
          display: flex; justify-content: space-between; align-items: center;
          padding: 10px 3px 0; color: #65677c; font-size: 10px; font-weight: 700;
        }
        .manga-footer strong { color: var(--ink); font-weight: 900; }
        @media (max-width: 390px) {
          .manga-schedule { padding: 15px 10px 20px; }
          .manga-row { min-height: 75px; padding-right: 8px; padding-left: 63px; gap: 5px; }
          .manga-name { font-size: 18px; gap: 4px; }
          .manga-arabic { font-size: 14px; }
          .manga-controls { gap: 5px; }
          .manga-status { min-width: 60px; padding-inline: 6px; font-size: 9px; }
          .manga-bell { width: 32px; height: 34px; }
          .manga-sunrise { padding-left: 63px; padding-right: 8px; gap: 5px; }
          .sunrise-label { font-size: 13px; }
          .sunrise-arabic { font-size: 12px; }
          .sunrise-note { font-size: 9px; }
          .sunrise-time { font-size: 10px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .manga-schedule *, .manga-schedule *::before, .manga-schedule *::after { transition: none !important; }
        }
      `}</style>
      <div className="manga-wrap">
        <header className="manga-heading">
          <h2 className="manga-title">Prayer Schedule<small>One day · five moments</small></h2>
          <span className="manga-edition">Daily chapter 01</span>
        </header>
        <section className="manga-card" aria-label="Today's prayer schedule">
          <svg className="manga-backdrop" viewBox="0 0 420 500" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <pattern id="manga-dots" width="7" height="7" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="1" fill="#263050" opacity=".28" />
              </pattern>
              <linearGradient id="manga-day" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#a4b9eb" />
                <stop offset=".23" stopColor="#b8e8da" />
                <stop offset=".48" stopColor="#ffe27e" />
                <stop offset=".74" stopColor="#ffb164" />
                <stop offset="1" stopColor="#beb2e8" />
              </linearGradient>
              <radialGradient id="manga-burst">
                <stop stopColor="#fff8c4" />
                <stop offset=".55" stopColor="#ffd34b" />
                <stop offset="1" stopColor="#ff984c" />
              </radialGradient>
            </defs>
            <rect width="420" height="500" fill="url(#manga-day)" />
            <path d="M0 0h420v500H0z" fill="url(#manga-dots)" opacity=".48" />
            <path d="M39 40 C15 78 49 110 30 145 S52 189 39 224 S12 268 33 305 S20 349 28 386 S18 410 27 430"
              fill="none" stroke="#fff4cf" strokeWidth="13" strokeLinecap="round" opacity=".85" />
            <path d="M39 40 C15 78 49 110 30 145 S52 189 39 224 S12 268 33 305 S20 349 28 386 S18 410 27 430"
              fill="none" stroke="#283052" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" />
            <g stroke="#283052" strokeWidth="2.5">
              <circle cx="39" cy="39" r="14" fill="#ffca54" />
              <circle cx="30" cy="145" r="13" fill="#ffdc62" />
              <circle cx="39" cy="224" r="23" fill="url(#manga-burst)" />
              <circle cx="33" cy="305" r="16" fill="#ff9b55" />
              <circle cx="28" cy="386" r="13" fill="#a9a1e7" />
            </g>
            <g stroke="#283052" strokeWidth="2" strokeLinecap="round">
              <path d="M39 17v-7m0 58v-7M17 39h-7m58 0h-7M23 23l-5-5m42 42-5-5m0-32 5-5M18 61l5-5" />
              <path d="M30 124v-6m0 54v-6m-21-21H3m54 0h-6m-36-15-4-4m38 38-4-4m0-30 4-4m-38 38 4-4" />
              <path d="M39 190v-8m0 84v-8M8 224H0m78 0h-8m-53-22-6-6m56 56-6-6m0-44 6-6m-56 56 6-6" />
              <path d="M33 280v-7m0 64v-7m-25-25H1m63 0h-7m-44-18-5-5m46 46-5-5m0-36 5-5m-46 46 5-5" />
              <path d="M28 365v-6m0 54v-6M8 386H2m51 0h-6m-34-15-4-4m38 38-4-4m0-30 4-4m-38 38 4-4" />
            </g>
            <path d="M258 61l8 18 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z"
              fill="#fff8da" stroke="#283052" strokeWidth="2" />
            <path d="M352 365l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z"
              fill="#fff4d2" stroke="#283052" strokeWidth="2" />
            <circle cx="359" cy="74" r="2.5" fill="#283052" />
            <circle cx="391" cy="92" r="2" fill="#283052" />
            <circle cx="316" cy="423" r="2.5" fill="#283052" />
          </svg>
          {prayers.map((prayer, index) => (
            <div key={prayer.name}>
              <div className="manga-row">
                <div className="manga-rail" aria-hidden="true" />
                <div className="manga-copy">
                  <div className="manga-name">
                    <span>{prayer.name}</span>
                    <span className="manga-arabic" lang="ar" dir="rtl">{prayer.arabic}</span>
                  </div>
                  <time className="manga-time">{prayer.time} · {notifications[index] ? "Notification" : "Silent"}</time>
                </div>
                <div className="manga-controls">
                  <button
                    className={`manga-status${completed[index] ? " is-done" : ""}`}
                    type="button"
                    aria-pressed={completed[index]}
                    onClick={() => toggleCompleted(index)}
                  >
                    {completed[index] ? "✓ On time" : "Mark"}
                  </button>
                  <button
                    className={`manga-bell${notifications[index] ? "" : " is-muted"}`}
                    type="button"
                    aria-label={`${notifications[index] ? "Turn off" : "Turn on"} ${prayer.name} notification`}
                    aria-pressed={notifications[index]}
                    onClick={() => toggleNotification(index)}
                  >
                    <BellIcon muted={!notifications[index]} />
                  </button>
                </div>
              </div>
              {index === 0 && (
                <div className="manga-sunrise">
                  <div>
                    <span className="sunrise-label">Sunrise</span>
                    <span className="sunrise-arabic" lang="ar" dir="rtl">الشروق</span>
                  </div>
                  <span className="sunrise-note">End of Fajr</span>
                  <time className="sunrise-time">6:48 AM</time>
                </div>
              )}
            </div>
          ))}
        </section>
        <footer className="manga-footer">
          <span><strong>{completed.filter(Boolean).length} of 5</strong> prayers complete</span>
          <span>Tap a mark to update</span>
        </footer>
      </div>
    </main>
  );
}
