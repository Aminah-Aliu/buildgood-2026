const prayers = [
  { name: "Fajr", arabic: "الفجر", time: "5:24 AM", status: "On time" },
  { name: "Dhuhr", arabic: "الظهر", time: "12:18 PM", status: "On time" },
  { name: "Asr", arabic: "العصر", time: "3:42 PM", status: "Mark" },
  { name: "Maghrib", arabic: "المغرب", time: "6:14 PM", status: "Mark" },
  { name: "Isha", arabic: "العشاء", time: "7:38 PM", status: "Mark" },
];

function BellIcon() {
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
    </svg>
  );
}

export function Current() {
  return (
    <main className="current-preview">
      <style>{`
        * { box-sizing: border-box; }
        .current-preview {
          min-height: 100vh;
          padding: 22px 18px;
          background: #0b1432;
          color: #f7f8ff;
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
        }
        .current-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 12px;
        }
        .current-head h2 {
          margin: 0;
          font-size: 18px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.03em;
        }
        .current-toggle {
          display: flex;
          gap: 2px;
          padding: 3px;
          border: 1px solid #293456;
          border-radius: 10px;
          background: #101c3e;
        }
        .current-toggle span {
          padding: 6px 8px;
          color: #b9c2df;
          font-size: 10px;
          font-weight: 700;
          border-radius: 7px;
        }
        .current-toggle .active {
          color: #fff;
          background: #344eaa;
        }
        .current-frame {
          overflow: hidden;
          border: 1.5px solid #34406c;
          border-radius: 22px;
          background: #121b38;
        }
        .current-prayer {
          position: relative;
          display: flex;
          min-height: 92px;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 13px 14px;
          isolation: isolate;
          overflow: hidden;
        }
        .current-prayer::before {
          position: absolute;
          z-index: -2;
          inset: 0;
          content: "";
          background-image: url("/__mockup/images/noor-salah-impasto.jpg");
          background-size: 100% 500%;
        }
        .current-prayer::after {
          position: absolute;
          z-index: -1;
          inset: 0;
          content: "";
          background: linear-gradient(90deg, rgba(5,11,34,.76), rgba(5,11,34,.5) 65%, rgba(5,11,34,.4));
        }
        .current-prayer-0::before { background-position: center 0%; }
        .current-prayer-1::before { background-position: center 25%; }
        .current-prayer-2::before { background-position: center 50%; }
        .current-prayer-3::before { background-position: center 75%; }
        .current-prayer-4::before { background-position: center 100%; }
        .current-prayer { border-bottom: 1px solid rgba(214,222,255,.2); }
        .current-name {
          min-width: 0;
          flex: 1;
        }
        .current-name strong {
          display: block;
          font-size: 16px;
          line-height: 1.3;
          font-weight: 750;
        }
        .current-name strong span {
          margin-left: 4px;
          color: rgba(236,241,255,.9);
          font-size: 13px;
          font-weight: 500;
        }
        .current-name small {
          display: block;
          margin-top: 3px;
          color: rgba(236,241,255,.9);
          font-size: 11px;
          font-weight: 600;
        }
        .current-controls {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
        }
        .current-status {
          min-height: 36px;
          display: flex;
          align-items: center;
          padding: 0 10px;
          border: 1px solid rgba(255,255,255,.22);
          border-radius: 12px;
          color: #fff;
          background: rgba(15,25,55,.42);
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
        }
        .current-bell {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border: 1.5px solid #f4bd69;
          border-radius: 12px;
          color: #ffe0a3;
          background: rgba(34,27,29,.55);
        }
        .current-bell svg { width: 17px; height: 17px; }
        .current-sunrise {
          min-height: 42px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 14px;
          color: #201a12;
          background: #f5dc91;
          border-top: 1px solid rgba(255,255,255,.28);
        }
        .current-sunrise strong { font-size: 12px; }
        .current-sunrise small { font-size: 11px; font-weight: 700; }
        .current-sunrise time { font-size: 11px; font-weight: 800; }
        @media (max-width: 390px) {
          .current-preview { padding: 18px 12px; }
          .current-head h2 { font-size: 16px; }
          .current-toggle span { padding-inline: 6px; font-size: 9px; }
          .current-prayer { padding-inline: 11px; }
          .current-status { padding-inline: 8px; font-size: 9px; }
          .current-controls { gap: 5px; }
        }
      `}</style>
      <div className="current-head">
        <h2>Prayer Schedule</h2>
        <div className="current-toggle" aria-label="Schedule style">
          <span className="active">Painted</span>
          <span>Water</span>
          <span>Sky</span>
        </div>
      </div>
      <section className="current-frame" aria-label="Today's prayer schedule">
        {prayers.map((prayer, index) => (
          <div key={prayer.name}>
            <div className={`current-prayer current-prayer-${index}`}>
              <div className="current-name">
                <strong>
                  {prayer.name} <span lang="ar" dir="rtl">{prayer.arabic}</span>
                </strong>
                <small>{prayer.time} · Notification</small>
              </div>
              <div className="current-controls">
                <span className="current-status">{prayer.status}</span>
                <span className="current-bell" aria-label="Notification enabled">
                  <BellIcon />
                </span>
              </div>
            </div>
            {index === 0 && (
              <div className="current-sunrise">
                <strong>☼ &nbsp;Sunrise <small lang="ar" dir="rtl">الشروق</small></strong>
                <small>End of Fajr</small>
                <time>6:48 AM</time>
              </div>
            )}
          </div>
        ))}
      </section>
    </main>
  );
}
