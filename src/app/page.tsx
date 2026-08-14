"use client";

import { useState } from "react";

type Child = { id: string; name: string; age: number; initials: string; color: string };
type TrialClass = {
  id: string; title: string; topic: string; day: string; date: string;
  time: string; teacher: string; confirmedSeats: number;
  icon: "volcano" | "orbit" | "leaf"; color: string;
};

const children: Child[] = [
  { id: "maya", name: "Maya", age: 10, initials: "MA", color: "yellow" },
  { id: "leo", name: "Leo", age: 8, initials: "LE", color: "coral" },
];

const trialClasses: TrialClass[] = [
  { id: "volcano-lab", title: "Volcano Lab", topic: "Chemistry", day: "Saturday", date: "22 August", time: "10:00–11:00 AM", teacher: "Ms Emma", confirmedSeats: 3, icon: "volcano", color: "coral" },
  { id: "mission-to-mars", title: "Mission to Mars", topic: "Space science", day: "Sunday", date: "23 August", time: "2:00–3:00 PM", teacher: "Mr Alex", confirmedSeats: 1, icon: "orbit", color: "blue" },
  { id: "secret-life-of-plants", title: "Secret Life of Plants", topic: "Biology", day: "Sunday", date: "23 August", time: "4:00–5:00 PM", teacher: "Ms Priya", confirmedSeats: 4, icon: "leaf", color: "mint" },
];

function Mark() {
  return <svg aria-hidden="true" className="brand-mark" viewBox="0 0 42 42"><circle cx="21" cy="21" r="19" fill="currentColor" /><circle cx="14" cy="16" r="3" fill="white" /><circle cx="28" cy="16" r="3" fill="white" /><path d="M12 25c4.7 6 13.3 6 18 0" fill="none" stroke="white" strokeLinecap="round" strokeWidth="3" /><path d="m7 9 4 1-2-4M35 9l-4 1 2-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" /></svg>;
}

function ClassIcon({ icon }: Pick<TrialClass, "icon">) {
  if (icon === "volcano") return <svg aria-hidden="true" viewBox="0 0 48 48"><path d="M6 40h36L29 20H19L6 40Z" fill="currentColor" opacity=".22" /><path d="m10 40 11-18h6l11 18M20 22l4 6 4-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" /><path d="M19 15c0-2 2-3 3-4-1-3 1-6 4-6 3 0 5 3 4 6 2 1 3 3 2 5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" /></svg>;
  if (icon === "orbit") return <svg aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="7" fill="currentColor" /><ellipse cx="24" cy="24" fill="none" rx="19" ry="9" stroke="currentColor" strokeWidth="2.5" transform="rotate(-25 24 24)" /><circle cx="40" cy="16" r="3" fill="currentColor" /><path d="M12 7 9 14l7-2" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>;
  return <svg aria-hidden="true" viewBox="0 0 48 48"><path d="M39 8C20 9 10 18 11 33c8 6 23 1 28-25Z" fill="currentColor" opacity=".2" /><path d="M8 41c6-10 13-17 27-27M17 30c1-6 0-8-2-11M24 23c5 0 8 1 11 3" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" /></svg>;
}

function SeatOrbit({ confirmedSeats }: Pick<TrialClass, "confirmedSeats">) {
  const available = 4 - confirmedSeats;
  return <div className="seat-orbit" aria-label={`${available} of 4 seats available`}><div aria-hidden="true" className="seat-dots">{[0, 1, 2, 3].map((seat) => <span className={seat < confirmedSeats ? "seat-dot seat-dot--taken" : "seat-dot"} key={seat} />)}</div><span>{available === 0 ? "Class full" : available === 1 ? "1 seat left" : `${available} seats left`}</span></div>;
}

export default function Home() {
  const [selectedChildId, setSelectedChildId] = useState(children[0].id);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const selectedChild = children.find((child) => child.id === selectedChildId) ?? children[0];
  const selectedClass = trialClasses.find((trialClass) => trialClass.id === selectedClassId);

  return (
    <main>
      <header className="site-header">
        <a aria-label="Ottodot home" className="brand" href="#top"><Mark /><span>ottodot</span></a>
        <div className="header-help"><span>Need help?</span><a href="mailto:hello@ottodot.com">Talk to us</a></div>
      </header>

      <div className="page-shell" id="top">
        <section className="intro" aria-labelledby="page-title">
          <div><p className="eyebrow">Book a trial class</p><h1 id="page-title">Pick their next<br />little adventure.</h1></div>
          <p className="intro-copy">Live, small-group science classes where curious kids learn by building, testing, and playing together.</p>
        </section>

        <div className="booking-layout">
          <div className="booking-flow">
            <section className="flow-section" aria-labelledby="child-heading">
              <div className="section-heading"><span aria-hidden="true" className="step-number">1</span><div><p className="section-kicker">First, choose your explorer</p><h2 id="child-heading">Who is joining?</h2></div></div>
              <div className="child-list" role="radiogroup" aria-label="Choose a child">
                {children.map((child) => <button aria-checked={selectedChildId === child.id} className={`child-option ${selectedChildId === child.id ? "child-option--selected" : ""}`} key={child.id} onClick={() => setSelectedChildId(child.id)} role="radio" type="button"><span className={`child-avatar child-avatar--${child.color}`}>{child.initials}</span><span className="child-details"><strong>{child.name}</strong><span>{child.age} years old</span></span><span aria-hidden="true" className="radio-check">✓</span></button>)}
              </div>
            </section>

            <section className="flow-section" aria-labelledby="class-heading">
              <div className="section-heading"><span aria-hidden="true" className="step-number">2</span><div><p className="section-kicker">Then, find the right time</p><h2 id="class-heading">Choose a science adventure</h2></div></div>
              <div className="class-list">
                {trialClasses.map((trialClass) => {
                  const full = trialClass.confirmedSeats === 4;
                  const selected = trialClass.id === selectedClassId;
                  return <article className={`class-card ${selected ? "class-card--selected" : ""} ${full ? "class-card--full" : ""}`} key={trialClass.id}>
                    <div className={`class-icon class-icon--${trialClass.color}`}><ClassIcon icon={trialClass.icon} /></div>
                    <div className="class-content"><div className="class-title-row"><div><p>{trialClass.topic}</p><h3>{trialClass.title}</h3></div><SeatOrbit confirmedSeats={trialClass.confirmedSeats} /></div><dl className="class-meta"><div><dt>Date</dt><dd>{trialClass.day}, {trialClass.date}</dd></div><div><dt>Time</dt><dd>{trialClass.time}</dd></div><div><dt>Teacher</dt><dd>{trialClass.teacher}</dd></div></dl></div>
                    <button aria-pressed={selected} className="choose-button" disabled={full} onClick={() => setSelectedClassId(selected ? null : trialClass.id)} type="button">{full ? "Full" : selected ? "Selected" : "Choose class"}</button>
                  </article>;
                })}
              </div>
            </section>
          </div>

          <aside className={`booking-summary ${selectedClass ? "booking-summary--ready" : ""}`} aria-labelledby="summary-heading">
            <div className="summary-topline"><p>Booking summary</p><span>Trial class</span></div>
            <h2 id="summary-heading">{selectedClass ? `${selectedChild.name}’s adventure` : "Your adventure awaits"}</h2>
            {selectedClass ? <div className="summary-selection"><div className={`summary-icon class-icon--${selectedClass.color}`}><ClassIcon icon={selectedClass.icon} /></div><div><strong>{selectedClass.title}</strong><span>{selectedClass.day}, {selectedClass.date}</span><span>{selectedClass.time}</span></div></div> : <div className="summary-empty" aria-hidden="true"><span className="empty-orbit" /><p>Choose a class to see the details here.</p></div>}
            <div className="summary-price"><span>Trial class</span><strong>{selectedClass ? "$20" : "—"}</strong></div>
            <button className="continue-button" disabled type="button">Continue to payment<span aria-hidden="true">→</span></button>
            <p className="summary-note">Payment comes next. No charge is made on this screen.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}
