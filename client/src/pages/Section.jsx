import { useState } from "react";
import { useParams } from "react-router-dom";
import { Calculator, BookOpen, Compass, CircleDot, Clock3, ScrollText, CalendarDays, Library, Users, Settings, MoonStar } from "lucide-react";
import Layout from "../components/Layout";
import api from "../api";
const config={
 quran:["Al-Qur'an","Read, reflect and reconnect with the words of Allah.",BookOpen],
 "prayer-times":["Prayer Times","A mindful rhythm for your day.",Clock3],
 qibla:["Qibla Direction","Find the direction of the Kaaba from your location.",Compass],
 hadith:["Hadith Collection","Explore wisdom and teachings from authentic Hadith collections.",ScrollText],
 tasbeeh:["Digital Tasbeeh","Keep count of your daily remembrance.",CircleDot],
 calendar:["Islamic Calendar","Keep meaningful Islamic dates close.",CalendarDays],
 zakat:["Zakat Calculator","Estimate your Zakat with a simple guided calculation.",Calculator],
 library:["Islamic Library","A growing space for learning and reflection.",Library],
 community:["Mosque & Community","Discover local mosques and strengthen community connections.",Users],
 settings:["Settings","Manage your profile and preferences.",Settings]
};
export default function Section(){
 const {section}=useParams(), [count,setCount]=useState(0), [surahs,setSurahs]=useState([]), [selected,setSelected]=useState(1), [verses,setVerses]=useState(null), [amount,setAmount]=useState("");
 const [loading,setLoading]=useState(false);
 const item=config[section]||["Islamic Space","Explore your spiritual journey.",MoonStar], Icon=item[2];
 const loadSurahs=async()=>{setLoading(true);try{const r=await api.get("/islamic/quran/surahs");setSurahs(r.data.data||[]);}finally{setLoading(false);}};
 const loadSurah=async n=>{setSelected(n);setLoading(true);try{const r=await api.get(`/islamic/quran/surah/${n}`);setVerses(r.data.data);}finally{setLoading(false);}};
 return <Layout title={item[0]}><div className="content section-page"><div className="section-hero"><span className="card-icon"><Icon/></span><span className="eyebrow">SAYYED ISLAMIC / YOUR JOURNEY</span><h1>{item[0]}</h1><p>{item[1]}</p></div>
 {section==="quran"&&<div className="wide-card"><div className="section-heading"><h2>Surah index</h2><button className="gold-button" onClick={loadSurahs}>{loading?"Loading…":"Load Surahs"}</button></div><div className="surah-list">{surahs.map(s=><button className="surah-row" key={s.number} onClick={()=>loadSurah(s.number)}><span className="surah-number">{s.number}</span><span><b>{s.englishName}</b><small>{s.englishNameTranslation} · {s.numberOfAyahs} verses</small></span><strong>{s.name}</strong></button>)}</div>{verses&&<div className="verse-panel"><h2>{verses[0]?.englishName}</h2>{(verses[0]?.ayahs||[]).slice(0,15).map(a=><div className="verse" key={a.number}><p className="arabic-preview">{a.text}</p><small>Ayah {a.numberInSurah}</small></div>)}</div>}</div>}
 {section==="tasbeeh"&&<div className="wide-card centered"><span className="eyebrow">SUBHANALLAH · ALHAMDULILLAH · ALLAHU AKBAR</span><div className="tasbeeh-count">{count}</div><p className="muted">Your remembrance count</p><button className="gold-button" onClick={()=>setCount(c=>c+1)}>Count Dhikr +</button><button className="text-button" onClick={()=>setCount(0)}>Reset counter</button></div>}
 {section==="zakat"&&<div className="wide-card"><h2>Simple Zakat estimate</h2><p className="muted">Enter eligible savings and assets. This is an estimate, not a religious ruling.</p><label className="field-label">ELIGIBLE WEALTH (IN YOUR CURRENCY)</label><input className="field" type="number" min="0" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 100000"/><div className="zakat-result"><small>ESTIMATED ZAKAT AT 2.5%</small><h2>{(Math.max(0,Number(amount)||0)*0.025).toLocaleString(undefined,{maximumFractionDigits:2})}</h2></div><small className="muted">Check nisab, liabilities and applicable scholarly guidance before payment.</small></div>}
 {section==="settings"&&<div className="wide-card"><h2>Account preferences</h2><p className="muted">Profile editing and account controls are ready to be connected to your member account.</p><p>Use the sign-in profile and secure session controls to manage access.</p></div>}
 {!["quran","tasbeeh","zakat","settings"].includes(section)&&<div className="wide-card"><h2>Coming into focus</h2><p className="muted">This module is included in the application structure. Connect a trusted data provider and enable location or notification permissions where needed to activate its live features.</p>{section==="prayer-times"&&<p>Prayer times are available on the overview dashboard after allowing location access.</p>}</div>}
 </div></Layout>;
}
