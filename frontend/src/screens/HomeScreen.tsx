import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Shuffle, Sparkles, Target, Zap, Heart, CircleCheck } from 'kubai-icons-react';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { userService } from '../services/userService';
import { Page, Notice, ArrowButton } from '../components/ProductUI';
import type { Mode } from '../types';
const moods=[{id:'chill' as Mode,label:'Focus',Icon:Target,copy:'A small step toward a better you.'},{id:'chaos' as Mode,label:'Chaos',Icon:Zap,copy:'A little spontaneity goes a long way.'},{id:'wholesome' as Mode,label:'Mix',Icon:Sparkles,copy:'Good things happen outside the routine.'}];
export const HomeScreen=()=>{
 const navigate=useNavigate();const {user,setUser}=useAuthStore();const {currentDare,isLoading,isSpinning,error,fetchTodaysDare,spin}=useDareStore();const [changing,setChanging]=useState(false);const [modeError,setModeError]=useState('');
 useEffect(()=>{document.title='Today · Darely';void fetchTodaysDare();},[fetchTodaysDare]);
 const mood=moods.find(m=>m.id===user?.currentMode)||moods[2];
 async function change(mode:Mode){if(changing||mode===user?.currentMode)return;setChanging(true);setModeError('');try{setUser(await userService.updatePreferences({mode}));await fetchTodaysDare();}catch{setModeError('We couldn’t change your vibe. Please try again.');}finally{setChanging(false);}}
 const completed=user?.lastActiveDate===new Date().toLocaleDateString('en-CA');
 const name=user?.displayName||'Preference';
 return <Page eyebrow={new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toUpperCase()} title={`Hey, ${name}.`} description="A fresh day. A small dare. A story worth telling.">
 {(modeError||error)&&<Notice retry={()=>{setModeError('');void fetchTodaysDare();}}>{modeError||error?.userMessage}</Notice>}
 <div className="dashboard-grid"><div>{isLoading&&!currentDare?<div className="skeleton" role="status" aria-label="Loading today’s dare"/>:<section className={`hero-dare ${mood.label.toLowerCase()}`}><div className="hero-meta"><mood.Icon size={17}/> YOUR DAILY DARE <span className="pill">{mood.label} mode</span></div><Sparkles className="hero-decoration" size={190}/><h2>{currentDare?.text||'A little adventure is on its way.'}</h2><p>{completed?'You’ve already made today count. Want another little adventure?':'No grand plans needed. Just a little curiosity and the courage to begin.'}</p><div className="hero-actions"><ArrowButton label={completed?'Keep exploring':'Start today’s dare'} disabled={!currentDare||isLoading||isSpinning} onClick={()=>navigate('/challenge')}/><button className="btn btn-secondary" disabled={isSpinning||isLoading||changing} onClick={()=>void spin()}>{isSpinning?'Finding one…':'Another dare'}</button></div></section>}
 <div className="shuffle-row"><div><h3>Not quite your thing?</h3><p>There’s more than one way to shake up today.</p></div><button className="icon-button" aria-label="Find another dare" disabled={isSpinning||isLoading||changing} onClick={()=>void spin()}><Shuffle size={21}/></button></div></div>
 <aside className="side-stack"><section className="panel streak-panel"><div className="streak-head"><span className="section-label">A little consistency</span><Flame size={22} color="#b08047"/></div><div className="streak-number">{user?.currentStreak||0}<span>day streak</span></div><p className="small-copy">{completed?'Today is in the books. Nice work.':'One small dare keeps the momentum going.'}</p><div className="week">{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const today=i===6;return <div className={`day ${today?'today':''} ${today&&completed?'done':''}`} key={i}><span>{today&&completed?<CircleCheck size={16}/>:d.getDate()}</span>{d.toLocaleDateString('en-US',{weekday:'narrow'})}</div>;})}</div></section>
 <section className="panel"><div className="mood-title"><h3>Your kind of day</h3><span className="pill">You choose</span></div><div className="mood-options" aria-label="Choose your dare mode">{moods.map(m=><button key={m.id} onClick={()=>void change(m.id)} aria-pressed={m.id===mood.id} disabled={changing||isSpinning||isLoading}><m.Icon size={22}/>{m.label}</button>)}</div><p className="mood-note" role="status">{changing?'Finding your new rhythm…':mood.copy}</p></section></aside></div>
 <div className="section-row"><h2>Little things. Real change.</h2><ArrowButton to="/profile" label="Your journey"/></div><div className="principles">{[{Icon:Target,title:'Start small',text:'A little action beats a perfect plan.'},{Icon:Zap,title:'Follow your curiosity',text:'The best stories start with “why not?”'},{Icon:Heart,title:'Make it yours',text:'Your pace. Your vibe. Your kind of growth.'}].map(p=><article className="principle" key={p.title}><p.Icon size={25} color="#92729f"/><div><h3>{p.title}</h3><p>{p.text}</p></div></article>)}</div>
 </Page>;
};
