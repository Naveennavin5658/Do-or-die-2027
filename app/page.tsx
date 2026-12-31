"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Download, Upload, Check, LockKeyhole, Menu, X } from "lucide-react";
import { AppData, initialData, StudyEntry, WeeklyReview } from "@/lib/data";
import AmbientPlayer from "./AmbientPlayer";

const STORAGE_KEY = "becoming-2027-data";
const manifestNames = [
  ["01", "₹30 LPA WFH Job", "Secure a fully remote engineering role with an annual compensation target of ₹30 LPA."],
  ["02", "Buy My Unicorn Bike", "Purchase my desired Unicorn motorcycle."],
  ["03", "Start Home Construction", "Initiate construction of my house during 2027."],
  ["04", "Shivanga Sadhana", "Undertake Shivanga Sadhana in 2027."],
  ["05", "Gayatri Japa", "108 repetitions on weekdays. 1008 repetitions on weekends."],
  ["06", "Weekly Temple Visit", "One temple visit every week."],
  ["07", "Shambhavi Mahamudra", "Begin consistent practice from the day of Shivanga."],
  ["08", "Shoonya", "Register for the October 2027 batch."],
];

function todayKolkata() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date()).replaceAll("/", "-");
}

export default function Home() {
  const [data, setData] = useState<AppData>(initialData);
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState("");
  const [storageError, setStorageError] = useState("");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.version === 1) setData(parsed);
        else setStorageError("The saved backup format could not be recognised.");
      }
    } catch {
      setStorageError("Saved data could not be read. Your existing browser data is untouched.");
    }
    setReady(true);
    const timer = setInterval(() => setNow(new Date()), 1000);
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive:true });
    onScroll();
    return () => { clearInterval(timer); window.removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError("");
    } catch {
      setStorageError("Browser storage is unavailable. Export a JSON backup before closing this tab.");
    }
  }, [data, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const kolkataDate = useMemo(() => new Intl.DateTimeFormat("en-IN", { timeZone:"Asia/Kolkata", weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(now), [now]);
  const target = new Date("2027-12-31T23:59:59+05:30").getTime();
  const diff = Math.max(0, target - now.getTime());
  const countdown = { days:Math.floor(diff/86400000), hours:Math.floor(diff/3600000)%24, minutes:Math.floor(diff/60000)%60, seconds:Math.floor(diff/1000)%60 };
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone:"Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).formatToParts(now);
  const get = (t:string) => parts.find(p => p.type === t)?.value || "";
  const locked = !(get("year") === "2027" && get("month") === "12" && get("day") === "31");

  const updateManifest = (index:number, patch:Partial<AppData["manifestations"][number]>) => {
    setData(d => ({...d, manifestations:d.manifestations.map((m,i) => i === index ? {...m,...patch} : m)}));
  };
  const updateManifestField = (index:number, key:string, value:string | number | boolean) => {
    setData(d => ({...d, manifestations:d.manifestations.map((m,i) => i === index ? {...m, fields:{...m.fields,[key]:value}} : m)}));
  };
  const updateQuarter = (index:number, progress:number) => setData(d => ({...d, quarters:d.quarters.map((q,i) => i === index ? {...q,progress} : q)}));

  const addStudy = (form: HTMLFormElement) => {
    const fd = new FormData(form);
    const entry: StudyEntry = { date:String(fd.get("date")), dsa:Number(fd.get("dsa")), system:Number(fd.get("system")), ai:Number(fd.get("ai")) };
    setData(d => ({...d, studies:[...d.studies.filter(s => s.date !== entry.date), entry].sort((a,b) => b.date.localeCompare(a.date))}));
    setToast("Study entry saved locally");
  };
  const studyTotal = (key:"dsa"|"system"|"ai") => data.studies.reduce((sum,s) => sum + s[key], 0);
  const studyGrand = data.studies.reduce((sum,s) => sum + s.dsa + s.system + s.ai, 0);
  const todayStudy = data.studies.find(s => s.date === todayKolkata());
  const todayStudyTotal = todayStudy ? todayStudy.dsa + todayStudy.system + todayStudy.ai : 0;
  const overallProgress = data.manifestations.length ? Math.round(data.manifestations.reduce((sum,m) => sum + (m.progress || 0), 0) / data.manifestations.length) : 0;

  const toggleJapa = () => {
    const date = todayKolkata();
    const day = new Date(`${date}T12:00:00+05:30`).getDay();
    setData(d => {
      const existing = d.japa.find(j => j.date === date);
      const completed = !existing?.completed;
      return {...d, japa:[...d.japa.filter(j => j.date !== date), {date, completed, repetitions:day === 0 || day === 6 ? 1008 : 108}]};
    });
    setToast("Gayatri Japa updated");
  };

  const addTemple = (form: HTMLFormElement) => {
    const fd = new FormData(form);
    const date = String(fd.get("templeDate")); const name = String(fd.get("templeName")).trim();
    if (date && name) {
      setData(d => ({...d, templeVisits:[...d.templeVisits.filter(v => v.date !== date), {date,name}].sort((a,b)=>b.date.localeCompare(a.date))}));
      setToast("Temple visit recorded");
    }
  };

  const saveReview = (form: HTMLFormElement) => {
    const fd = new FormData(form); const week = String(fd.get("week"));
    if (!week) return;
    const review: WeeklyReview = { id:week, week, career:String(fd.get("career")), spiritual:String(fd.get("spiritual")), personal:String(fd.get("personal")) };
    setData(d => ({...d, weeklyReviews:[...d.weeklyReviews.filter(r => r.week !== week), review].sort((a,b)=>b.week.localeCompare(a.week))}));
    setToast("Weekly review saved");
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=url; a.download="2027-becoming-backup.json"; a.click(); URL.revokeObjectURL(url);
    setToast("Backup downloaded");
  };
  const importJSON = async (file?:File) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.version !== 1 || !Array.isArray(parsed.manifestations)) throw new Error("Invalid backup");
      if (confirm("Replace the existing 2027 data with this backup? This cannot be undone.")) {
        setData(parsed);
        setToast("Backup restored");
      }
    } catch { setStorageError("This backup could not be read. Please choose a valid 2027 JSON export."); }
  };

  const japaToday = data.japa.find(j => j.date === todayKolkata())?.completed;

  return (
    <main>
      {toast && <div className="toast" role="status"><Check size={15}/>{toast}</div>}
      {storageError && <div className="storage-warning" role="alert">{storageError}</div>}
      <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
        <a href="#top" className="mark"><span>2027</span><small>{overallProgress}%</small></a>
        <button className="menu-button" onClick={() => setMenu(!menu)} aria-label="Toggle navigation">{menu?<X size={18}/>:<Menu size={18}/>}</button>
        <div className={menu ? "nav-links open" : "nav-links"}>
          {[["Roadmap","roadmap"],["Manifestations","manifestations"],["Daily","daily"],["Review","review"],["Manifesto","manifesto"]].map(([label,id]) => <a key={id} href={`#${id}`} onClick={()=>setMenu(false)}>{label}</a>)}
        </div>
        <AmbientPlayer />
      </nav>

      <section id="top" className="hero">
        <div className="hero-bg" />
        <motion.div className="hero-content" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:1.2}}>
          <p className="eyebrow">THE YEAR OF BECOMING</p>
          <h1>2027</h1>
          <h2>THE YEAR OF<br/>BECOMING.</h2>
          <p className="philosophy">EXTERNAL EXCELLENCE.<br/><span>INTERNAL STILLNESS.</span></p>
          <p className="hero-copy">A year dedicated to engineering excellence, financial independence, spiritual discipline, and inner peace.</p>
          <div className="countdown" aria-label="Countdown to December 31, 2027">
            {Object.entries(countdown).map(([label,value]) => <div key={label}><strong>{String(value).padStart(2,"0")}</strong><small>{label}</small></div>)}
          </div>
          <p className="date">{kolkataDate} · ASIA/KOLKATA</p>
        </motion.div>
        <a className="scroll" href="#roadmap" aria-label="Scroll to roadmap"><ArrowDown size={18}/></a>
      </section>

      <section id="roadmap" className="section roadmap-section">
        <header className="section-head"><p>01 / DIRECTION</p><h2>My Quarterly<br/>Career Roadmap</h2></header>
        <div className="quarters">
          {data.quarters.map((q,i) => (
            <article className="quarter" key={q.id}>
              <div className="quarter-no">{q.id}</div>
              <p className="quarter-theme">{q.theme}</p>
              <h3>{q.objective}</h3>
              <ul>{q.milestones.map((m,mi) => <li key={mi}><span>{mi+1}</span>{m}</li>)}</ul>
              <label className="progress-label"><span>Progress</span><strong>{q.progress}%</strong></label>
              <input type="range" min="0" max="100" value={q.progress} onChange={e=>updateQuarter(i,Number(e.target.value))}/>
            </article>
          ))}
        </div>
      </section>

      <section id="manifestations" className="manifestations">
        <header className="section-head light"><p>02 / INTENTION</p><h2>The Eight<br/>Manifestations</h2></header>
        {manifestNames.map(([num,name,copy],i) => (
          <article className={`manifest manifest-${i+1}`} key={name}>
            <div className="manifest-bg" />
            <div className="manifest-overlay" />
            <div className="manifest-content">
              <p>{num}</p><h3>{name}</h3><span>{copy}</span>
              <div className="manifest-details">
                {i === 0 && <><label>Applications<input type="number" min="0" value={Number(data.manifestations[i].fields.applications || 0)} onChange={e=>updateManifestField(i,"applications",Number(e.target.value))}/></label><label>Interviews<input type="number" min="0" value={Number(data.manifestations[i].fields.interviews || 0)} onChange={e=>updateManifestField(i,"interviews",Number(e.target.value))}/></label><label>Offer status<input value={String(data.manifestations[i].fields.offer || "")} onChange={e=>updateManifestField(i,"offer",e.target.value)} placeholder="Not received / received"/></label></>}
                {i === 1 && <><label>Planning<input value={String(data.manifestations[i].fields.planning || "")} onChange={e=>updateManifestField(i,"planning",e.target.value)} placeholder="Desired variant / target"/></label><label>Purchase status<input value={String(data.manifestations[i].fields.purchase || "")} onChange={e=>updateManifestField(i,"purchase",e.target.value)} placeholder="Planned / purchased"/></label></>}
                {i === 2 && <><label><input type="checkbox" checked={Boolean(data.manifestations[i].fields.planning)} onChange={e=>updateManifestField(i,"planning",e.target.checked)}/> Planning</label><label><input type="checkbox" checked={Boolean(data.manifestations[i].fields.financial)} onChange={e=>updateManifestField(i,"financial",e.target.checked)}/> Financial preparation</label><label><input type="checkbox" checked={Boolean(data.manifestations[i].fields.initiation)} onChange={e=>updateManifestField(i,"initiation",e.target.checked)}/> Construction initiated</label></>}
                {i === 3 && <><label>Sadhana date<input type="date" value={String(data.manifestations[i].fields.date || "")} onChange={e=>updateManifestField(i,"date",e.target.value)}/></label><label>Preparation notes<input value={String(data.manifestations[i].fields.preparation || "")} onChange={e=>updateManifestField(i,"preparation",e.target.value)} placeholder="Actual recorded preparation"/></label></>}
                {i === 4 && <div className="detail-copy"><span>Weekdays</span><strong>108 repetitions</strong><span>Weekends</span><strong>1008 repetitions</strong></div>}
                {i === 6 && <label>Actual start date<input type="date" value={data.shambhaviStart} onChange={e=>setData(d=>({...d,shambhaviStart:e.target.value}))}/></label>}
                {i === 7 && <><label><input type="checkbox" checked={Boolean(data.manifestations[i].fields.reminder)} onChange={e=>updateManifestField(i,"reminder",e.target.checked)}/> Reminder set</label><label><input type="checkbox" checked={Boolean(data.manifestations[i].fields.registered)} onChange={e=>updateManifestField(i,"registered",e.target.checked)}/> Registered</label><label><input type="checkbox" checked={Boolean(data.manifestations[i].fields.confirmed)} onChange={e=>updateManifestField(i,"confirmed",e.target.checked)}/> Batch confirmed</label></>}
              </div>
              <div className="manifest-control">
                <select value={data.manifestations[i]?.status || "Not started"} onChange={e=>updateManifest(i,{status:e.target.value})} aria-label={`${name} status`}>
                  <option>Not started</option><option>In progress</option><option>Completed</option>
                </select>
                <label>{data.manifestations[i]?.progress || 0}%</label>
                <input type="range" min="0" max="100" value={data.manifestations[i]?.progress || 0} onChange={e=>updateManifest(i,{progress:Number(e.target.value)})}/>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="identities">
        <article className="identity builder"><div><p>THE BUILDER</p><h2>Build something<br/><em>extraordinary.</em></h2><span>DSA · SYSTEM DESIGN · AI · AGENTIC AI · MULTI-CLOUD · CAREER</span></div></article>
        <article className="identity seeker"><div><p>THE SEEKER</p><h2>Find stillness<br/><em>within.</em></h2><span>GAYATRI JAPA · SHIVANGA · SHAMBHAVI · SHOONYA · TEMPLE VISITS</span></div></article>
      </section>

      <section id="daily" className="section daily">
        <header className="section-head"><p>03 / DISCIPLINE</p><h2>Daily<br/>Command Centre</h2></header>
        <div className="today-summary">
          <div><small>TODAY · ASIA/KOLKATA</small><strong>{todayStudyTotal.toFixed(2)}h</strong></div>
          <div className="today-progress"><span style={{width:`${Math.min(100,(todayStudyTotal/4)*100)}%`}} /></div>
          <p>{todayStudyTotal >= 4 ? "Four-hour commitment completed" : `${Math.max(0,4-todayStudyTotal).toFixed(2)} hours remaining toward today's commitment`}</p>
        </div>
        <div className="dashboard-grid">
          <article className="track-panel career-panel">
            <p className="panel-label">CAREER</p><h3>Four Hours Daily</h3>
            <form onSubmit={e=>{e.preventDefault();addStudy(e.currentTarget);e.currentTarget.reset();}}>
              <input name="date" type="date" defaultValue={todayKolkata()} required/> 
              <label>DSA (hours)<input name="dsa" type="number" min="0" step="0.25" defaultValue="0"/></label>
              <label>System design<input name="system" type="number" min="0" step="0.25" defaultValue="0"/></label>
              <label>AI<input name="ai" type="number" min="0" step="0.25" defaultValue="0"/></label>
              <button type="submit">Record study</button>
            </form>
            <div className="totals"><div><strong>{studyTotal("dsa")}h</strong><span>DSA</span></div><div><strong>{studyTotal("system")}h</strong><span>System</span></div><div><strong>{studyTotal("ai")}h</strong><span>AI</span></div><div><strong>{studyGrand}h</strong><span>Total</span></div></div>
            <div className="history">{data.studies.length ? data.studies.slice(0,8).map(s=><div key={s.date}><span>{s.date}</span><strong>{(s.dsa+s.system+s.ai).toFixed(2)}h</strong></div>) : <p>No study has been recorded yet.</p>}</div>
          </article>

          <article className="track-panel spiritual-panel">
            <p className="panel-label">SPIRITUALITY</p><h3>Practice</h3>
            <button className={japaToday ? "practice active" : "practice"} onClick={toggleJapa}><Check size={18}/><span><strong>Gayatri Japa</strong><small>{japaToday?"Completed today":"Mark today complete"}</small></span></button>
            <div className="field-row"><label>Shambhavi start date<input type="date" value={data.shambhaviStart} onChange={e=>setData(d=>({...d,shambhaviStart:e.target.value}))}/></label></div>
            <form onSubmit={e=>{e.preventDefault();addTemple(e.currentTarget);e.currentTarget.reset();}}>
              <label>Temple name<input name="templeName" required placeholder="Temple name"/></label>
              <input name="templeDate" type="date" defaultValue={todayKolkata()} required/> 
              <button type="submit">Record temple visit</button>
            </form>
            <div className="history">{data.templeVisits.length ? data.templeVisits.slice(0,6).map(v=><div key={v.date}><span>{v.date}</span><strong>{v.name}</strong></div>) : <p>No temple visits recorded yet.</p>}</div>
          </article>
        </div>
      </section>

      <section id="review" className="section review">
        <header className="section-head"><p>04 / REFLECTION</p><h2>Sunday<br/>Weekly Review</h2></header>
        <form className="review-form" onSubmit={e=>{e.preventDefault();saveReview(e.currentTarget);}}>
          <label>Week ending<input name="week" type="date" defaultValue={todayKolkata()} required/></label>
          <label><span>Career</span><textarea name="career" placeholder="Study hours, DSA, system design, lessons and improvements…"/></label>
          <label><span>Spirituality</span><textarea name="spiritual" placeholder="Japa consistency, Shambhavi and temple visit…"/></label>
          <label><span>Personal</span><textarea name="personal" placeholder="What went well, what distracted me, gratitude and next priority…"/></label>
          <button type="submit">Save review</button>
        </form>
        <div className="reviews"><h3>Previous reviews</h3>{data.weeklyReviews.length ? data.weeklyReviews.map(r=><article key={r.id}><p>{r.week}</p><div><span>Career</span>{r.career||"No entry"}</div><div><span>Spirituality</span>{r.spiritual||"No entry"}</div><div><span>Personal</span>{r.personal||"No entry"}</div></article>) : <p className="empty">No weekly reviews saved yet.</p>}</div>
      </section>

      <section id="manifesto" className="manifesto"><div className="manifesto-bg"/><div className="manifesto-inner"><p>MY 2027 MANIFESTO</p><h2>Dear Future Self,</h2><blockquote>2027 is not about proving anything to the world.<br/>It is about keeping the promises I made to myself.</blockquote><div className="manifesto-text"><p>I will become a stronger engineer. I will build financial stability. I will create something meaningful. I will take responsibility for my family’s future. I will strengthen my spiritual discipline. I will learn to remain peaceful regardless of external circumstances.</p><p>There will be difficult days. There will be distractions. There will be moments when progress feels slow. But I will not abandon my direction.</p><p>I don’t need to be perfect.<br/><strong>I need to be consistent.</strong></p></div><footer>EXTERNAL EXCELLENCE. INTERNAL STILLNESS.<br/><span>See you on December 31, 2027.</span></footer></div></section>

      <section id="year-end" className="year-end">
        {locked ? <div className="locked"><LockKeyhole/><p>December 31, 2027</p><h2>Your story is still<br/>being written.</h2><span>The year-end reflection will unlock in Asia/Kolkata on December 31.</span></div> : <div className="revealed"><p>THE YEAR-END REVEAL</p><h2>I kept my promises.<br/><em>I became.</em></h2><div className="reveal-grid"><div><strong>{studyGrand}h</strong><span>Total study</span></div><div><strong>{data.studies.length}</strong><span>Recorded study days</span></div><div><strong>{data.japa.filter(j=>j.completed).length}</strong><span>Japa completions</span></div><div><strong>{data.templeVisits.length}</strong><span>Temple visits</span></div></div><div className="reveal-prompts">{["What did I accomplish?","What did I learn?","What changed within me?","What am I proud of?","What will I carry into 2028?"].map((label,i)=><label key={label}><span>{i+1}. {label}</span><textarea value={data.yearEnd[String(i)]||""} onChange={e=>setData(d=>({...d,yearEnd:{...d.yearEnd,[String(i)]:e.target.value}}))}/></label>)}</div></div>}
      </section>

      <footer className="footer"><div><p>2027 · PRIVATE COMMAND CENTRE</p><div className="backup"><button onClick={exportJSON}><Download size={16}/>Export JSON</button><label><Upload size={16}/>Import JSON<input type="file" accept="application/json" onChange={e=>importJSON(e.target.files?.[0])}/></label></div></div><p>EXTERNAL EXCELLENCE<br/><span>INTERNAL STILLNESS</span></p></footer>
    </main>
  );
}
