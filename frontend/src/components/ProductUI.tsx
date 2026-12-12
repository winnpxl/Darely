import { Link, NavLink } from 'react-router-dom';
import { Home, User, Sparkles, Settings, CircleAlert } from 'kubai-icons-react';
import type { ReactNode, ButtonHTMLAttributes } from 'react';
export function Brand() { return <Link to="/" className="brand" aria-label="Darely home"><span className="brand-mark"><Sparkles size={22} /></span>darely<span className="brand-dot">.</span></Link>; }
export function Page({children, eyebrow, title, description, back, action, headerDate}: {children: ReactNode; eyebrow?: string; title?: string; description?: string; back?: boolean; action?: ReactNode; headerDate?: string}) { return <div className="product-shell"><header className="topbar"><Brand/>{headerDate?<span className="topbar-date">{headerDate}</span>:<span className="topbar-note">A little outside your ordinary.</span>}</header><main className="page-content">{title && <header className="page-heading">{back && <ArrowButton direction="left" to="/" label="Back to today"/>}<div className="eyebrow">{eyebrow}</div><div className="heading-row"><h1>{title}</h1>{action}</div>{description && <p className="lede">{description}</p>}</header>}{children}</main><nav className="bottom-nav" aria-label="Main navigation"><NavLink to="/" end><Home size={20}/> Today</NavLink><NavLink to="/profile"><User size={20}/> Your journey</NavLink><NavLink to="/settings"><Settings size={20}/> Settings</NavLink></nav></div>; }
export function Notice({children,retry}: {children:ReactNode;retry?:()=>void}) {return <div className="notice" role="alert"><CircleAlert size={20}/><span>{children}</span>{retry && <button className="text-button" onClick={retry}>Try again</button>}</div>;}
export function Empty({title,children}: {title:string;children:ReactNode}) {return <div className="empty-state"><Sparkles size={32}/><h3>{title}</h3><p>{children}</p></div>;}

export function ArrowButton({direction='right',label,to,className='',...props}: ButtonHTMLAttributes<HTMLButtonElement> & {direction?:'left'|'right';label:string;to?:string}) {
 const arrow=<svg viewBox="0 0 32 24" fill="none" aria-hidden="true"><path d="M3 12h25M18 3l10 9-10 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 const classes=`arrow-button ${direction==='left'?'arrow-left':''} ${className}`;
 return to?<Link to={to} className={classes} aria-label={label} title={label}>{arrow}</Link>:<button type="button" {...props} className={classes} aria-label={label} title={label}>{arrow}</button>;
}
