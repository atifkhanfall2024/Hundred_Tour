import { useState, useEffect, useRef } from "react";

const C = {
  bg:"#07111F", bgCard:"#0C1A2E", bgHover:"#0F2040",
  border:"rgba(255,255,255,0.08)", borderHi:"rgba(0,210,150,0.35)",
  teal:"#00D296", tealDim:"rgba(0,210,150,0.1)",
  blue:"#1A7FFF", blueDim:"rgba(26,127,255,0.1)",
  white:"#FFFFFF", t1:"rgba(255,255,255,0.92)",
  t2:"rgba(255,255,255,0.60)", t3:"rgba(255,255,255,0.35)",
  gold:"#F5C842", red:"#FF5A5A",
};
const glass = { background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, backdropFilter:"blur(16px)" };

const BIDS_DATA = [
  { id:1, operator:"Aegean Elite Tours", initials:"AE", rating:4.9, reviews:312,
    price:1150, originalPrice:1400, badge:"Top Rated", responseMin:12, verified:true,
    services:["5★ Private Villa","Private Yacht","Airport Transfer","Local Guide","All Meals","Wine Tasting"],
    desc:"Exclusive Santorini experience with cliffside villa and private sunset cruise.",
    expiresAt:Date.now()+2*3600000+14*60000, score:96, trips:3200 },
  { id:2, operator:"Blue Horizon Travel", initials:"BH", rating:4.7, reviews:189,
    price:980, originalPrice:1200, badge:"Best Value", responseMin:8, verified:true,
    services:["4★ Hotel","Shared Transfers","Daily Breakfast","City Walking Tour"],
    desc:"Perfect Santorini escape with curated photography spots and island hopping.",
    expiresAt:Date.now()+4*3600000+30*60000, score:84, trips:1800 },
  { id:3, operator:"Mediterranean Dream", initials:"MD", rating:4.8, reviews:524,
    price:1320, originalPrice:1600, badge:"Premium", responseMin:25, verified:true,
    services:["5★ Boutique Hotel","Private Guide","Helicopter Tour","Spa Access","All Meals"],
    desc:"Ultra-luxury journey with helicopter arrival, private chef, and rooftop spa.",
    expiresAt:Date.now()+1*3600000+5*60000, score:91, trips:4100 },
];

const DESTINATIONS = [
  { id:1, name:"Santorini, Greece", emoji:"🏛️", requests:24, avg:1200, tag:"Trending" },
  { id:2, name:"Bali, Indonesia",   emoji:"🌴", requests:41, avg:890,  tag:"Hot" },
  { id:3, name:"Safari, Kenya",     emoji:"🦁", requests:18, avg:2400, tag:"Luxury" },
  { id:4, name:"Tokyo, Japan",      emoji:"🗼", requests:33, avg:1600, tag:"Popular" },
];

const CHAT_INIT = [
  { from:"op", text:"Hello! Thank you for your trip request. We'd love to host you in Santorini.", time:"10:02 AM" },
  { from:"me", text:"Thanks! Is the private yacht included in the $1,150 price?", time:"10:05 AM" },
  { from:"op", text:"Yes, absolutely! A 3-hour private sunset cruise on a traditional catamaran is fully included.", time:"10:06 AM" },
  { from:"me", text:"Can you accommodate a gluten-free diet?", time:"10:08 AM" },
  { from:"op", text:"Of course! Our private chef specialises in dietary requirements. Everything will be arranged to your needs.", time:"10:09 AM" },
];

// ─── RESPONSIVE HELPER ──────────────────────────────────────────────────────────
function useViewport() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return { width: w, isMobile: w < 768, isTablet: w >= 768 && w < 1024 };
}

function useCountdown(ms) {
  const [rem, setRem] = useState(Math.max(0, ms - Date.now()));
  useEffect(() => { const t = setInterval(() => setRem(Math.max(0, ms - Date.now())), 1000); return () => clearInterval(t); }, [ms]);
  return { h:Math.floor(rem/3600000), m:Math.floor((rem%3600000)/60000), s:Math.floor((rem%60000)/1000), urgent:rem<3600000 };
}

function Countdown({ ms }) {
  const { h, m, s, urgent } = useCountdown(ms);
  return <span style={{ color:urgent?C.red:C.t2, fontWeight:700, fontVariantNumeric:"tabular-nums", fontSize:13 }}>
    {urgent&&"⚠️ "}{h}h {String(m).padStart(2,"0")}m {String(s).padStart(2,"0")}s
  </span>;
}

function Avatar({ i, size=44, g=`linear-gradient(135deg,${C.teal},${C.blue})` }) {
  return <div style={{ width:size, height:size, borderRadius:size*0.28, background:g,
    display:"flex", alignItems:"center", justifyContent:"center",
    fontWeight:800, fontSize:size*0.36, color:"#fff", flexShrink:0 }}>{i}</div>;
}

function Badge({ label, color=C.teal }) {
  return <span style={{ fontSize:11, fontWeight:700, borderRadius:6, padding:"3px 9px",
    background:`${color}18`, color, border:`1px solid ${color}40`, whiteSpace:"nowrap" }}>{label}</span>;
}

function Btn({ children, v="primary", onClick, style:s={}, disabled=false }) {
  const vars = {
    primary:{ background:`linear-gradient(135deg,${C.teal},${C.blue})`, color:"#fff", border:"none" },
    secondary:{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, color:C.t1 },
    ghost:{ background:"transparent", border:`1px solid ${C.border}`, color:C.t2 },
  };
  return <button disabled={disabled} onClick={onClick}
    style={{ ...vars[v], borderRadius:12, padding:"12px 20px", fontSize:14, fontWeight:700,
      cursor:disabled?"not-allowed":"pointer", transition:"all 0.15s", fontFamily:"inherit",
      opacity:disabled?0.5:1, backdropFilter:v==="secondary"?"blur(8px)":"none", ...s }}>{children}</button>;
}

function Pill({ active, onClick, children }) {
  return <button onClick={onClick} style={{ padding:"8px 16px", borderRadius:20, fontSize:13, fontWeight:600,
    cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s", whiteSpace:"nowrap",
    background:active?`linear-gradient(135deg,${C.teal},${C.blue})`:"rgba(255,255,255,0.05)",
    border:active?"none":`1px solid ${C.border}`, color:C.white }}>{children}</button>;
}

function Empty({ icon, title, sub, action, onAction }) {
  return <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
    justifyContent:"center", padding:"60px 24px", textAlign:"center", gap:16 }}>
    <div style={{ fontSize:56 }}>{icon}</div>
    <div style={{ fontSize:20, fontWeight:700 }}>{title}</div>
    <div style={{ fontSize:15, color:C.t2, maxWidth:320, lineHeight:1.6 }}>{sub}</div>
    {action && <Btn onClick={onAction}>{action}</Btn>}
  </div>;
}

function Toast({ msg, done }) {
  useEffect(()=>{ const t=setTimeout(done,3200); return ()=>clearTimeout(t); },[]);
  return <div style={{ position:"fixed", top:24, left:"50%", transform:"translateX(-50%)",
    background:C.bgCard, border:`1px solid ${C.teal}40`, borderRadius:14,
    padding:"13px 22px", zIndex:9999, fontSize:14, fontWeight:600, color:C.t1,
    boxShadow:`0 8px 32px rgba(0,210,150,0.2)`, whiteSpace:"nowrap", maxWidth:"92vw",
    overflow:"hidden", textOverflow:"ellipsis",
    animation:"toastIn 0.3s ease" }}>{msg}</div>;
}

function InField({ label, ...p }) {
  return <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
    {label && <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase" }}>{label}</label>}
    <input style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`, borderRadius:10,
      padding:"12px 14px", color:C.t1, fontSize:14, outline:"none", fontFamily:"inherit", width:"100%" }}
      onFocus={e=>e.target.style.borderColor=C.teal} onBlur={e=>e.target.style.borderColor=C.border} {...p}/>
  </div>;
}

// ─── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [role, setRole] = useState(null);
  const [screen, setScreen] = useState("home");
  const [bids] = useState(BIDS_DATA);
  const [toast, setToast] = useState(null);
  const [tripPosted, setTripPosted] = useState(false);
  const [bookedId, setBookedId] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const { isMobile } = useViewport();

  const notify = msg => setToast(msg);
  const nav = s => { setScreen(s); setNavOpen(false); };
  const book = id => { setBookedId(id); nav("payment"); };

  if (!role) return <Landing setRole={r=>{ setRole(r); setScreen("home"); }}/>;

  const touristLinks = [
    { icon:"🏠", label:"Home",        s:"home" },
    { icon:"✈️", label:"Post a Trip", s:"post" },
    { icon:"📋", label:"Active Bids", s:"bids", badge:tripPosted?"3":null },
    { icon:"⚖️", label:"Compare",     s:"compare" },
    { icon:"💬", label:"Chat",        s:"chat" },
    { icon:"👤", label:"Profile",     s:"profile" },
  ];
  const opLinks = [
    { icon:"📊", label:"Dashboard",     s:"home" },
    { icon:"📬", label:"Trip Requests", s:"requests", badge:"7" },
    { icon:"💰", label:"Earnings",      s:"earnings" },
    { icon:"💬", label:"Chat",          s:"chat" },
    { icon:"👤", label:"Profile",       s:"profile" },
  ];
  const links = role==="tourist"?touristLinks:opLinks;

  return (
    <div style={{ fontFamily:"'Outfit',sans-serif", background:C.bg, minHeight:"100vh", color:C.t1 }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        html,body{overflow-x:hidden;max-width:100%}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.15);border-radius:4px}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(-10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes blink{0%,100%{background:${C.teal}}50%{background:${C.blue}}}
        @keyframes slideDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        .fin{animation:fadeUp 0.32s ease both}
        .fin2{animation:fadeUp 0.32s ease 0.07s both}
        .fin3{animation:fadeUp 0.32s ease 0.14s both}
        .ch{transition:transform 0.18s,box-shadow 0.18s,border-color 0.18s}
        .ch:hover{transform:translateY(-2px);box-shadow:0 10px 36px rgba(0,0,0,0.4)!important;border-color:rgba(0,210,150,0.22)!important}
        input::placeholder,textarea::placeholder{color:rgba(255,255,255,0.22)}
        .dot{width:8px;height:8px;border-radius:50%;animation:blink 2s ease infinite}
        .page-pad{padding:38px 46px}
        .grid-4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
        .grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
        .grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .sidebar-desktop{display:flex}
        .mobile-topbar{display:none}
        @media (max-width: 1024px){
          .page-pad{padding:28px 24px}
        }
        @media (max-width: 860px){
          .grid-4{grid-template-columns:repeat(2,1fr)}
          .compare-grid{grid-template-columns:110px repeat(3,1fr)!important}
        }
        @media (max-width: 768px){
          .page-pad{padding:20px 16px}
          .sidebar-desktop{display:none}
          .mobile-topbar{display:flex}
          .grid-3{grid-template-columns:1fr}
          .grid-2{grid-template-columns:1fr}
          .hide-mobile{display:none!important}
          .stack-mobile{flex-direction:column!important;align-items:stretch!important}
          .bidrow-flex{flex-direction:column!important}
          .bidrow-actions{flex-direction:row!important;width:100%!important;margin-top:14px}
          .bidrow-actions>*{flex:1}
          .bidrow-price{text-align:left!important}
        }
        @media (max-width: 560px){
          .grid-4{grid-template-columns:repeat(2,1fr)}
          .compare-grid{grid-template-columns:90px repeat(3,minmax(78px,1fr))!important;font-size:11px}
          h1{font-size:26px!important}
        }
      `}</style>
      {toast && <Toast msg={toast} done={()=>setToast(null)}/>}

      <div style={{ display:"flex", minHeight:"100vh" }}>
        {/* Sidebar (desktop) */}
        <div className="sidebar-desktop" style={{ width:230, background:C.bgCard, borderRight:`1px solid ${C.border}`,
          flexDirection:"column", position:"sticky", top:0, height:"100vh", padding:"26px 14px", flexShrink:0 }}>
          <SidebarContent role={role} screen={screen} nav={nav} links={links} setRole={setRole}/>
        </div>

        {/* Mobile top bar */}
        <div className="mobile-topbar" style={{ position:"fixed", top:0, left:0, right:0, zIndex:100,
          background:C.bgCard, borderBottom:`1px solid ${C.border}`, alignItems:"center",
          justifyContent:"space-between", padding:"14px 16px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:9 }}>
            <div style={{ width:30, height:30, borderRadius:9,
              background:`linear-gradient(135deg,${C.teal},${C.blue})`,
              display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, fontSize:15 }}>H</div>
            <span style={{ fontSize:14, fontWeight:800 }}>HundredTours</span>
          </div>
          <button onClick={()=>setNavOpen(v=>!v)} style={{ background:"rgba(255,255,255,0.06)",
            border:`1px solid ${C.border}`, borderRadius:9, width:38, height:38, color:C.t1,
            fontSize:16, cursor:"pointer" }}>{navOpen?"✕":"☰"}</button>
        </div>
        {isMobile && navOpen && (
          <div style={{ position:"fixed", top:62, left:0, right:0, bottom:0, zIndex:99,
            background:C.bgCard, padding:"18px 14px", overflowY:"auto", animation:"slideDown 0.2s ease" }}>
            <SidebarContent role={role} screen={screen} nav={nav} links={links} setRole={setRole} mobile/>
          </div>
        )}

        {/* Main */}
        <main style={{ flex:1, overflowY:"auto", maxHeight:"100vh", minWidth:0,
          paddingTop:isMobile?62:0 }}>
          <div className="fin" key={screen}>
            {role==="tourist"&&<>
              {screen==="home"    && <THome nav={nav}/>}
              {screen==="post"    && <TPost nav={nav} notify={notify} setTripPosted={setTripPosted}/>}
              {screen==="bids"    && <TBids bids={bids} nav={nav} notify={notify} tripPosted={tripPosted} book={book}/>}
              {screen==="compare" && <TCompare bids={bids} book={book}/>}
              {screen==="chat"    && <TChat bids={bids}/>}
              {screen==="payment" && <TPayment bid={bids.find(b=>b.id===bookedId)} nav={nav} notify={notify}/>}
              {screen==="profile" && <TProfile/>}
            </>}
            {role==="operator"&&<>
              {screen==="home"     && <ODash nav={nav}/>}
              {screen==="requests" && <ORequests notify={notify}/>}
              {screen==="earnings" && <OEarnings/>}
              {screen==="chat"     && <TChat bids={bids} isOp/>}
              {screen==="profile"  && <OProfile/>}
            </>}
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ role, screen, nav, links, setRole, mobile }) {
  return (
    <>
      <div style={{ display:"flex", alignItems:"center", gap:10, padding:"0 6px", marginBottom:32 }}>
        <div style={{ width:34, height:34, borderRadius:10,
          background:`linear-gradient(135deg,${C.teal},${C.blue})`,
          display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, fontSize:17 }}>H</div>
        <div>
          <div style={{ fontSize:15, fontWeight:800, letterSpacing:"-0.3px" }}>HundredTours</div>
          <div style={{ fontSize:10, color:C.t3, letterSpacing:"0.1em" }}>{role==="tourist"?"TRAVELER":"OPERATOR"}</div>
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 12px",
        background:C.tealDim, borderRadius:10, marginBottom:22, border:`1px solid ${C.borderHi}` }}>
        <div className="dot"/><span style={{ fontSize:12, color:C.teal, fontWeight:600 }}>
          {role==="tourist"?"48 operators online":"12 new requests today"}</span>
      </div>
      <nav style={{ display:"flex", flexDirection:"column", gap:2, marginBottom:mobile?22:0 }}>
        {links.map(n=>(
          <div key={n.s} onClick={()=>nav(n.s)} style={{ display:"flex", alignItems:"center", gap:11,
            padding:"10px 12px", borderRadius:10, cursor:"pointer", transition:"all 0.13s",
            background:screen===n.s?C.tealDim:"transparent",
            border:screen===n.s?`1px solid ${C.borderHi}`:"1px solid transparent",
            color:screen===n.s?C.teal:C.t2, fontWeight:screen===n.s?600:400 }}>
            <span style={{ fontSize:16 }}>{n.icon}</span>
            <span style={{ fontSize:13, flex:1 }}>{n.label}</span>
            {n.badge && <span style={{ background:C.red, color:"#fff", fontSize:11, fontWeight:700,
              borderRadius:20, padding:"2px 7px" }}>{n.badge}</span>}
          </div>
        ))}
      </nav>
      <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:14, marginTop:mobile?0:"auto" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 10px",
          background:"rgba(255,255,255,0.03)", borderRadius:10, marginBottom:10 }}>
          <Avatar i={role==="tourist"?"SM":"AE"} size={32}/>
          <div>
            <div style={{ fontSize:12, fontWeight:600 }}>{role==="tourist"?"Sarah M.":"Aegean Elite"}</div>
            <div style={{ fontSize:10, color:C.t3 }}>{role==="tourist"?"Traveler · 12 trips":"Operator · 4.9★"}</div>
          </div>
        </div>
        <button onClick={()=>setRole(null)} style={{ width:"100%", background:"transparent",
          border:`1px solid ${C.border}`, borderRadius:10, padding:"8px", fontSize:12,
          color:C.t3, cursor:"pointer", fontFamily:"inherit" }}>⇄ Switch Role</button>
      </div>
    </>
  );
}

// ─── LANDING ───────────────────────────────────────────────────────────────────
function Landing({ setRole }) {
  return (
    <div style={{ fontFamily:"'Outfit',sans-serif", background:C.bg, minHeight:"100vh",
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      color:C.t1, padding:"40px 20px", position:"relative", overflow:"hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        html,body{overflow-x:hidden;max-width:100%}
        @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        .fin{animation:fadeUp 0.38s ease both}
        .fin2{animation:fadeUp 0.38s ease 0.1s both}
        .fin3{animation:fadeUp 0.38s ease 0.2s both}
        .landing-h1{font-size:60px}
        .landing-cards{display:flex;gap:18px;flex-wrap:wrap;justify-content:center}
        .landing-card{width:270px}
        @media (max-width: 640px){
          .landing-h1{font-size:38px!important}
          .landing-card{width:100%;max-width:320px}
        }
      `}</style>
      <div style={{ position:"absolute", top:"15%", left:"50%", transform:"translateX(-50%)",
        width:700, height:400, borderRadius:"50%",
        background:"radial-gradient(ellipse, rgba(0,210,150,0.07) 0%, transparent 70%)", pointerEvents:"none" }}/>
      <div className="fin" style={{ textAlign:"center", marginBottom:52, maxWidth:560 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:12, marginBottom:28 }}>
          <div style={{ width:48, height:48, borderRadius:14,
            background:`linear-gradient(135deg,${C.teal},${C.blue})`,
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, fontWeight:900 }}>H</div>
          <span style={{ fontSize:26, fontWeight:800, letterSpacing:"-0.5px" }}>HundredTours</span>
        </div>
        <h1 className="fin2 landing-h1" style={{ fontFamily:"'Cormorant Garamond',serif",
          fontWeight:700, lineHeight:1.06, marginBottom:18, letterSpacing:"-1px" }}>
          Where Travelers Meet<br/><em style={{ color:C.teal }}>Trusted Tour Experts.</em>
        </h1>
        <p className="fin3" style={{ fontSize:17, color:C.t2, maxWidth:460, margin:"0 auto 44px", lineHeight:1.7 }}>
          Post your trip. Receive bids from verified operators. Book with confidence.
        </p>
      </div>
      <div className="fin3 landing-cards">
        {[
          { role:"tourist",  icon:"✈️", title:"I'm a Traveler",  sub:"Post trips, receive bids, book your journey", cta:"Enter as Traveler →", primary:true },
          { role:"operator", icon:"🏢", title:"I'm an Operator", sub:"Browse requests, submit bids, grow bookings",  cta:"Enter as Operator →", primary:false },
        ].map(card=>(
          <div key={card.role} className="landing-card" onClick={()=>setRole(card.role)}
            style={{ cursor:"pointer", background:C.bgCard, border:`1px solid ${C.border}`,
              borderRadius:22, padding:"34px 38px", textAlign:"center", transition:"all 0.18s" }}
            onMouseEnter={e=>{ e.currentTarget.style.borderColor=card.primary?C.teal:C.blue; e.currentTarget.style.transform="translateY(-4px)"; }}
            onMouseLeave={e=>{ e.currentTarget.style.borderColor=C.border; e.currentTarget.style.transform="none"; }}>
            <div style={{ fontSize:44, marginBottom:14 }}>{card.icon}</div>
            <div style={{ fontSize:19, fontWeight:800, marginBottom:8 }}>{card.title}</div>
            <div style={{ fontSize:13, color:C.t2, lineHeight:1.6, marginBottom:22 }}>{card.sub}</div>
            <div style={{ background:card.primary?`linear-gradient(135deg,${C.teal},${C.blue})`:"rgba(255,255,255,0.06)",
              border:card.primary?"none":`1px solid ${C.border}`,
              borderRadius:11, padding:"12px", fontSize:14, fontWeight:700 }}>{card.cta}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop:36, display:"flex", gap:28, color:C.t3, fontSize:12, flexWrap:"wrap", justifyContent:"center" }}>
        {["2,400+ Verified Operators","87 Countries","48K+ Trips Booked","Avg. 23% Savings"].map(s=>(
          <span key={s} style={{ display:"flex", alignItems:"center", gap:5 }}><span style={{ color:C.teal }}>✓</span>{s}</span>
        ))}
      </div>
    </div>
  );
}

// ─── TOURIST HOME ──────────────────────────────────────────────────────────────
function THome({ nav }) {
  const [search, setSearch] = useState("");
  const filtered = DESTINATIONS.filter(d=>!search||d.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="page-pad" style={{ maxWidth:940 }}>
      <div style={{ marginBottom:44 }}>
        <div style={{ display:"inline-flex", alignItems:"center", gap:8,
          background:C.tealDim, border:`1px solid ${C.borderHi}`,
          borderRadius:20, padding:"5px 13px", marginBottom:18, fontSize:12, color:C.teal, fontWeight:600 }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:C.teal }}/> 48 operators bidding right now
        </div>
        <h1 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:54, fontWeight:700,
          lineHeight:1.06, marginBottom:14, letterSpacing:"-1px" }}>
          Post Your Trip.<br/><em style={{ color:C.teal }}>Get the Best Offer.</em>
        </h1>
        <p style={{ fontSize:16, color:C.t2, maxWidth:460, lineHeight:1.7, marginBottom:30 }}>
          Tour operators compete for your journey. Compare bids, chat directly, book transparently.
        </p>
        <div className="stack-mobile" style={{ display:"flex", gap:11 }}>
          <Btn onClick={()=>nav("post")} style={{ fontSize:15, padding:"13px 26px" }}>Post a Trip Request →</Btn>
          <Btn v="secondary" onClick={()=>nav("bids")} style={{ fontSize:15, padding:"13px 22px" }}>View Active Bids</Btn>
        </div>
      </div>
      <div className="grid-4" style={{ marginBottom:44 }}>
        {[{l:"Active Operators",v:"2,400+",icon:"🏢"},{l:"Trips Booked",v:"48K+",icon:"✈️"},
          {l:"Avg. Savings",v:"23%",icon:"💰"},{l:"Countries",v:"87",icon:"🌍"}].map((s,i)=>(
          <div key={i} style={{ ...glass, borderRadius:15, padding:"20px 16px" }}>
            <div style={{ fontSize:24, marginBottom:8 }}>{s.icon}</div>
            <div style={{ fontSize:22, fontWeight:800, marginBottom:3 }}>{s.v}</div>
            <div style={{ fontSize:11, color:C.t3 }}>{s.l}</div>
          </div>
        ))}
      </div>
      <div className="stack-mobile" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14, gap:12 }}>
        <h2 style={{ fontSize:18, fontWeight:700 }}>Trending Destinations</h2>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search…"
          style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`,
            borderRadius:10, padding:"8px 13px", color:C.t1, fontSize:13, outline:"none", fontFamily:"inherit", width:180, maxWidth:"100%" }}/>
      </div>
      {filtered.length===0
        ? <Empty icon="🔍" title="No results" sub={`Nothing matched "${search}"`}/>
        : <div className="grid-4">
          {filtered.map(d=>(
            <div key={d.id} className="ch" onClick={()=>nav("post")}
              style={{ ...glass, borderRadius:16, padding:"20px 16px", cursor:"pointer", border:`1px solid ${C.border}` }}>
              <div style={{ fontSize:32, marginBottom:12 }}>{d.emoji}</div>
              <Badge label={d.tag} color={d.tag==="Hot"?C.red:d.tag==="Luxury"?"#a855f7":C.teal}/>
              <div style={{ fontWeight:700, fontSize:13, margin:"9px 0 4px" }}>{d.name}</div>
              <div style={{ fontSize:11, color:C.t3 }}>{d.requests} active requests</div>
              <div style={{ fontSize:14, fontWeight:800, color:C.teal, marginTop:7 }}>${d.avg.toLocaleString()} <span style={{ fontSize:11, color:C.t3, fontWeight:400 }}>avg</span></div>
            </div>
          ))}
        </div>
      }
      <div style={{ ...glass, borderRadius:22, padding:"34px 24px", marginTop:44 }}>
        <h2 style={{ fontSize:18, fontWeight:700, marginBottom:28, textAlign:"center" }}>How It Works</h2>
        <div className="grid-4" style={{ textAlign:"center", gap:20 }}>
          {[{n:"01",icon:"📝",t:"Post",d:"Destination, dates, budget, preferences"},
            {n:"02",icon:"📬",t:"Receive Bids",d:"Verified operators submit custom proposals"},
            {n:"03",icon:"💬",t:"Chat & Compare",d:"Message operators, review offers side-by-side"},
            {n:"04",icon:"🔒",t:"Book & Travel",d:"Escrow payment. Funds released after trip."}].map((s,i)=>(
            <div key={i}>
              <div style={{ width:48, height:48, borderRadius:13, background:C.tealDim,
                border:`1px solid ${C.borderHi}`, display:"flex", alignItems:"center",
                justifyContent:"center", fontSize:20, margin:"0 auto 12px" }}>{s.icon}</div>
              <div style={{ fontSize:10, color:C.teal, fontWeight:700, letterSpacing:"0.1em", marginBottom:5 }}>{s.n}</div>
              <div style={{ fontWeight:700, fontSize:13, marginBottom:5 }}>{s.t}</div>
              <div style={{ fontSize:12, color:C.t2, lineHeight:1.5 }}>{s.d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── POST TRIP ─────────────────────────────────────────────────────────────────
function TPost({ nav, notify, setTripPosted }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    dest:"", from:"", to:"", travelers:"2", budget:"1000-1500", luxury:3,
    hotel:"", transport:"", activities:[], notes:"", visibility:"public",
  });
  const toggle = a => setForm(f=>({ ...f, activities:f.activities.includes(a)?f.activities.filter(x=>x!==a):[...f.activities,a] }));
  const submit = () => {
    setLoading(true);
    setTimeout(()=>{ setLoading(false); setTripPosted(true); notify("🚀 Trip posted! Operators are already viewing."); nav("bids"); }, 1600);
  };
  const steps = ["Destination","Budget","Preferences","Review"];
  return (
    <div className="page-pad" style={{ maxWidth:700 }}>
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:28, fontWeight:800, marginBottom:5 }}>Post a Trip Request</h1>
        <p style={{ color:C.t2, fontSize:14 }}>Free to post. Operators compete for your booking.</p>
      </div>
      <div style={{ display:"flex", alignItems:"center", marginBottom:40, overflowX:"auto" }}>
        {steps.map((s,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", flex:1, minWidth:64 }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
              <div style={{ width:34, height:34, borderRadius:"50%", display:"flex",
                alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:13,
                background:i+1<step?`linear-gradient(135deg,${C.teal},${C.blue})`:i+1===step?C.bgHover:C.bgCard,
                border:i+1<=step?`2px solid ${C.teal}`:`2px solid ${C.border}`, color:i+1<=step?C.white:C.t3 }}>
                {i+1<step?"✓":i+1}
              </div>
              <div style={{ fontSize:11, color:i+1<=step?C.teal:C.t3, fontWeight:i+1===step?700:400, whiteSpace:"nowrap" }}>{s}</div>
            </div>
            {i<steps.length-1&&<div style={{ flex:1, height:2, margin:"0 6px", marginBottom:18,
              background:i+1<step?C.teal:C.border }}/>}
          </div>
        ))}
      </div>
      <div className="fin" key={step}>
        {step===1&&<div style={{ display:"grid", gap:16 }}>
          <InField label="Destination *" placeholder="e.g. Santorini, Greece" value={form.dest} onChange={e=>setForm({...form,dest:e.target.value})}/>
          <div className="grid-2">
            <InField label="Departure *" type="date" value={form.from} onChange={e=>setForm({...form,from:e.target.value})}/>
            <InField label="Return *" type="date" value={form.to} onChange={e=>setForm({...form,to:e.target.value})}/>
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:8 }}>VISIBILITY</label>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {[["public","🌍 Public — All operators"],["invite-only","🔒 Invite-Only"]].map(([v,l])=>(
                <Pill key={v} active={form.visibility===v} onClick={()=>setForm({...form,visibility:v})}>{l}</Pill>
              ))}
            </div>
          </div>
        </div>}
        {step===2&&<div style={{ display:"grid", gap:20 }}>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:9 }}>TRAVELERS</label>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {["1","2","3-4","5-8","9+"].map(n=>(
                <button key={n} onClick={()=>setForm({...form,travelers:n})} style={{ flex:"1 1 56px", padding:"11px 6px",
                  borderRadius:10, cursor:"pointer", fontWeight:700, fontFamily:"inherit", fontSize:14,
                  background:form.travelers===n?`linear-gradient(135deg,${C.teal},${C.blue})`:"rgba(255,255,255,0.04)",
                  border:form.travelers===n?"none":`1px solid ${C.border}`, color:C.white }}>{n}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:9 }}>BUDGET PER PERSON (USD)</label>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(110px, 1fr))", gap:9 }}>
              {[["<$500","u500"],["$500–1K","500-1000"],["$1K–1.5K","1000-1500"],
                ["$1.5K–3K","1500-3000"],["$3K–5K","3000-5000"],["$5K+","5000+"]].map(([l,v])=>(
                <button key={v} onClick={()=>setForm({...form,budget:v})} style={{ padding:"11px",
                  borderRadius:10, cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"inherit",
                  background:form.budget===v?C.tealDim:"rgba(255,255,255,0.04)",
                  border:form.budget===v?`1px solid ${C.teal}`:`1px solid ${C.border}`,
                  color:form.budget===v?C.teal:C.t2 }}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:11 }}>LUXURY LEVEL</label>
            <div style={{ display:"flex", gap:5 }}>
              {[1,2,3,4,5].map(n=>(
                <button key={n} onClick={()=>setForm({...form,luxury:n})} style={{ flex:1, height:9, borderRadius:5,
                  border:"none", cursor:"pointer", background:n<=form.luxury?`linear-gradient(90deg,${C.teal},${C.blue})`:C.border }}/>
              ))}
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:7, fontSize:11, color:C.t3 }}>
              <span>Budget</span><span>Mid-Range</span><span>Luxury</span>
            </div>
          </div>
        </div>}
        {step===3&&<div style={{ display:"grid", gap:20 }}>
          {[{label:"ACCOMMODATION",key:"hotel",opts:["Budget Hotel","3★ Hotel","4★ Hotel","5★ Hotel","Private Villa","Boutique"]},
            {label:"TRANSPORT",key:"transport",opts:["Shared Bus","Private Car","Business Class","Helicopter","Yacht","Mixed"]}].map(f=>(
            <div key={f.key}>
              <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:9 }}>{f.label}</label>
              <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                {f.opts.map(o=>(
                  <button key={o} onClick={()=>setForm({...form,[f.key]:o})} style={{ padding:"8px 15px",
                    borderRadius:20, cursor:"pointer", fontSize:12, fontFamily:"inherit", fontWeight:500,
                    background:form[f.key]===o?C.tealDim:"rgba(255,255,255,0.04)",
                    border:form[f.key]===o?`1px solid ${C.teal}`:`1px solid ${C.border}`,
                    color:form[f.key]===o?C.teal:C.t2 }}>{o}</button>
                ))}
              </div>
            </div>
          ))}
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:9 }}>ACTIVITIES</label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
              {["Cultural","Adventure","Food & Wine","Relaxation","Photography","Nature","Nightlife","Watersports"].map(a=>(
                <button key={a} onClick={()=>toggle(a)} style={{ padding:"8px 15px", borderRadius:20,
                  cursor:"pointer", fontSize:12, fontFamily:"inherit", fontWeight:500,
                  background:form.activities.includes(a)?C.tealDim:"rgba(255,255,255,0.04)",
                  border:form.activities.includes(a)?`1px solid ${C.teal}`:`1px solid ${C.border}`,
                  color:form.activities.includes(a)?C.teal:C.t2 }}>{a}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:"0.06em", textTransform:"uppercase", display:"block", marginBottom:7 }}>SPECIAL REQUIREMENTS</label>
            <textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}
              placeholder="Dietary needs, accessibility, special occasions…"
              style={{ width:"100%", background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`,
                borderRadius:10, padding:"12px 14px", color:C.t1, fontSize:13, outline:"none",
                fontFamily:"inherit", minHeight:80, resize:"vertical" }}/>
          </div>
        </div>}
        {step===4&&<div style={{ ...glass, borderRadius:18, padding:"24px" }}>
          <div style={{ fontSize:15, fontWeight:700, marginBottom:18 }}>Trip Summary</div>
          {[["Destination",form.dest||"Not specified"],["Dates",form.from&&form.to?`${form.from} → ${form.to}`:"Not specified"],
            ["Travelers",form.travelers],["Budget",form.budget+" per person"],
            ["Luxury Level","★".repeat(form.luxury)+"☆".repeat(5-form.luxury)],
            ["Hotel",form.hotel||"Any"],["Transport",form.transport||"Any"],
            ["Activities",form.activities.length?form.activities.join(", "):"Not specified"],
            ["Visibility",form.visibility==="public"?"🌍 All verified operators":"🔒 Invite-only"]].map(([k,v])=>(
            <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0",
              borderBottom:`1px solid ${C.border}`, fontSize:13, gap:12 }}>
              <span style={{ color:C.t3, flexShrink:0 }}>{k}</span>
              <span style={{ fontWeight:600, color:C.t1, textAlign:"right", maxWidth:320 }}>{v}</span>
            </div>
          ))}
          <div style={{ marginTop:18, padding:"12px 14px", borderRadius:11,
            background:C.tealDim, border:`1px solid ${C.borderHi}`, fontSize:13, color:C.teal }}>
            🚀 Expect your first bids within 30–60 minutes.
          </div>
        </div>}
      </div>
      <div style={{ display:"flex", gap:11, marginTop:32 }}>
        {step>1&&<Btn v="secondary" onClick={()=>setStep(s=>s-1)} style={{ padding:"12px 22px" }}>← Back</Btn>}
        {step<4
          ?<Btn onClick={()=>setStep(s=>s+1)} style={{ flex:1, padding:"12px", fontSize:15 }}
              disabled={step===1&&!form.dest}>Continue →</Btn>
          :<Btn onClick={submit} style={{ flex:1, padding:"12px", fontSize:15 }} disabled={loading}>
              {loading?"⏳ Posting…":"🚀 Post Trip Request"}</Btn>}
      </div>
    </div>
  );
}

// ─── BIDS ──────────────────────────────────────────────────────────────────────
function TBids({ bids, nav, notify, tripPosted, book }) {
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(null);
  if (!tripPosted) return <div className="page-pad">
    <Empty icon="📭" title="No active bids yet" sub="Post a trip request first. Verified operators will start bidding within the hour." action="Post a Trip" onAction={()=>nav("post")}/>
  </div>;
  const sorted = [...bids].sort((a,b)=>
    filter==="lowest price"?a.price-b.price:filter==="top rated"?b.rating-a.rating:
    filter==="fastest response"?a.responseMin-b.responseMin:filter==="best match"?b.score-a.score:0);
  const bestId = sorted[0]?.id;
  return (
    <div className="page-pad" style={{ maxWidth:880 }}>
      <div className="stack-mobile" style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24, gap:14 }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:11, marginBottom:5, flexWrap:"wrap" }}>
            <h1 style={{ fontSize:26, fontWeight:800 }}>Active Bids</h1>
            <span style={{ background:C.red, borderRadius:20, padding:"3px 11px", fontSize:12, fontWeight:700 }}>3 New</span>
          </div>
          <p style={{ color:C.t2, fontSize:13 }}>Santorini, Greece · 2 travelers · $1,000–$1,500/person</p>
        </div>
        <Btn onClick={()=>nav("compare")}>⚖️ Compare Side-by-Side</Btn>
      </div>
      <div style={{ display:"flex", gap:7, marginBottom:24, flexWrap:"wrap" }}>
        {["all","lowest price","top rated","fastest response","best match"].map(f=>(
          <Pill key={f} active={filter===f} onClick={()=>setFilter(f)}>{f.charAt(0).toUpperCase()+f.slice(1)}</Pill>
        ))}
      </div>
      <div style={{ display:"grid", gap:14 }}>
        {sorted.map((bid,i)=><BidRow key={bid.id} bid={bid} rank={i+1}
          isBest={bid.id===bestId&&filter!=="all"} expanded={expanded===bid.id}
          onToggle={()=>setExpanded(expanded===bid.id?null:bid.id)}
          onBook={()=>book(bid.id)} onChat={()=>nav("chat")}/>)}
      </div>
    </div>
  );
}

function BidRow({ bid, rank, isBest, expanded, onToggle, onBook, onChat }) {
  const ct = useCountdown(bid.expiresAt);
  return (
    <div className="ch" style={{ ...glass, borderRadius:18, overflow:"hidden",
      border:`1px solid ${ct.urgent?C.red+"35":isBest?C.teal+"35":C.border}`,
      borderLeft:`3px solid ${ct.urgent?C.red:isBest?C.teal:C.blue}` }}>
      {isBest&&<div style={{ background:`linear-gradient(90deg,${C.teal},${C.blue})`,
        padding:"5px 14px", fontSize:11, fontWeight:700, color:"#fff" }}>⭐ Best Match for Your Trip</div>}
      {ct.urgent&&<div style={{ background:`${C.red}14`, padding:"5px 14px",
        fontSize:11, fontWeight:700, color:C.red, borderBottom:`1px solid ${C.red}25` }}>
        ⚠️ Expiring soon — {ct.h}h {ct.m}m {ct.s}s left</div>}
      <div style={{ padding:"20px 22px", cursor:"pointer" }} onClick={onToggle}>
        <div className="bidrow-flex" style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
          <Avatar i={bid.initials} size={48}/>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:9, marginBottom:5, flexWrap:"wrap" }}>
              <span style={{ fontSize:15, fontWeight:700 }}>{bid.operator}</span>
              {bid.verified&&<span style={{ fontSize:11, color:C.teal, fontWeight:600 }}>✓ Verified</span>}
              <Badge label={bid.badge} color={bid.badge==="Top Rated"?C.gold:bid.badge==="Best Value"?C.blue:C.teal}/>
              <span style={{ fontSize:11, color:C.t3 }}>#{rank} of 3</span>
            </div>
            <div style={{ display:"flex", gap:14, marginBottom:8, flexWrap:"wrap" }}>
              <span style={{ color:C.gold, fontSize:12, fontWeight:700 }}>★ {bid.rating}</span>
              <span style={{ fontSize:12, color:C.t2 }}>{bid.reviews} reviews</span>
              <span style={{ fontSize:12, color:C.t2 }}>⚡ {bid.responseMin}m response</span>
              <span style={{ fontSize:12 }}>⏱ <Countdown ms={bid.expiresAt}/></span>
            </div>
            <p style={{ fontSize:13, color:C.t2, lineHeight:1.5 }}>{bid.desc}</p>
            {expanded&&<div className="fin" style={{ marginTop:14 }}>
              <div style={{ fontSize:11, fontWeight:700, color:C.t3, marginBottom:8, letterSpacing:"0.05em" }}>INCLUDED</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                {bid.services.map(s=><span key={s} style={{ fontSize:11, borderRadius:7, padding:"4px 10px",
                  background:C.tealDim, border:`1px solid ${C.borderHi}`, color:C.teal, fontWeight:500 }}>✓ {s}</span>)}
              </div>
              <div style={{ marginTop:12, padding:"10px 13px", background:C.blueDim,
                borderRadius:9, border:`1px solid ${C.blue}25`, fontSize:12, color:C.t2 }}>
                🔒 Secure escrow — funds held until your trip completes.
              </div>
            </div>}
            <div style={{ marginTop:9, fontSize:11, color:C.t3 }}>{expanded?"▲ Less":"▼ View services & details"}</div>
          </div>
          <div className="bidrow-actions bidrow-price" style={{ textAlign:"right", flexShrink:0 }} onClick={e=>e.stopPropagation()}>
            <div style={{ fontSize:28, fontWeight:900 }}>${bid.price.toLocaleString()}</div>
            <div style={{ fontSize:11, color:C.t3, textDecoration:"line-through" }}>${bid.originalPrice.toLocaleString()}</div>
            <div style={{ fontSize:11, color:C.teal, fontWeight:700, marginBottom:12 }}>Save ${(bid.originalPrice-bid.price).toLocaleString()}</div>
            <Btn onClick={onBook} style={{ display:"block", width:"100%", marginBottom:7, padding:"9px 14px", fontSize:12 }}>Book This</Btn>
            <Btn v="ghost" onClick={onChat} style={{ display:"block", width:"100%", padding:"9px 14px", fontSize:12 }}>💬 Chat</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── COMPARE ───────────────────────────────────────────────────────────────────
function TCompare({ bids, book }) {
  const best = bids.reduce((a,b)=>b.score>a.score?b:a);
  const rows = [
    {l:"Price",vs:bids.map(b=>`$${b.price.toLocaleString()}`),hi:true},
    {l:"Savings",vs:bids.map(b=>`$${(b.originalPrice-b.price).toLocaleString()}`),cl:C.teal},
    {l:"Rating",vs:bids.map(b=>`★ ${b.rating}`)},
    {l:"Reviews",vs:bids.map(b=>b.reviews.toLocaleString())},
    {l:"Response",vs:bids.map(b=>`${b.responseMin}m`)},
    {l:"Hotel",vs:["5★ Villa","4★ Hotel","5★ Boutique"]},
    {l:"Transport",vs:["Private Yacht","Shared","Helicopter"]},
    {l:"Meals",vs:["All Incl.","Breakfast","All Incl."]},
    {l:"Private Guide",vs:["✓","✗","✓"]},
    {l:"Spa",vs:["✗","✗","✓"]},
    {l:"AI Score",vs:bids.map(b=>`${b.score}/100`),hi:true},
  ];
  return (
    <div className="page-pad">
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:800, marginBottom:5 }}>Compare All Offers</h1>
        <p style={{ color:C.t2, fontSize:13 }}>Side-by-side · AI match score based on your preferences</p>
      </div>
      <div className="stack-mobile" style={{ background:`linear-gradient(135deg,rgba(0,210,150,0.08),rgba(26,127,255,0.08))`,
        border:`1px solid ${C.borderHi}`, borderRadius:14, padding:"14px 18px", marginBottom:20,
        display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ fontSize:24 }}>🤖</span>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontWeight:700, fontSize:14, marginBottom:2 }}>AI Recommendation: {best.operator}</div>
          <div style={{ fontSize:12, color:C.t2 }}>Best match ({best.score}/100) — saves you ${(best.originalPrice-best.price).toLocaleString()} vs original.</div>
        </div>
        <div style={{ marginLeft:"auto", fontWeight:900, fontSize:20, color:C.teal }}>{best.score}/100</div>
      </div>
      <div style={{ ...glass, borderRadius:18, overflow:"hidden", overflowX:"auto" }}>
        <div style={{ minWidth:480 }}>
          <div className="compare-grid" style={{ display:"grid", gridTemplateColumns:"150px repeat(3,1fr)", background:C.bgCard }}>
            <div style={{ padding:"18px 16px", fontSize:11, color:C.t3, fontWeight:600 }}>CRITERIA</div>
            {bids.map((bid)=>(
              <div key={bid.id} style={{ padding:"18px 16px", borderLeft:`1px solid ${C.border}`,
                textAlign:"center", background:bid.id===best.id?"rgba(0,210,150,0.04)":"transparent" }}>
                <Avatar i={bid.initials} size={40} g={bid.id===best.id?`linear-gradient(135deg,${C.teal},${C.blue})`:`linear-gradient(135deg,#1a3a5c,#0c1a2e)`}/>
                <div style={{ fontWeight:700, fontSize:12, marginTop:9, marginBottom:4 }}>{bid.operator.split(" ").slice(0,2).join(" ")}</div>
                {bid.id===best.id&&<div style={{ fontSize:10, color:C.teal, fontWeight:700 }}>⭐ AI Pick</div>}
              </div>
            ))}
          </div>
          {rows.map((row,i)=>(
            <div key={i} className="compare-grid" style={{ display:"grid", gridTemplateColumns:"150px repeat(3,1fr)",
              borderTop:`1px solid ${C.border}`, background:i%2===0?"transparent":"rgba(255,255,255,0.01)" }}>
              <div style={{ padding:"13px 16px", color:C.t3, fontSize:12, fontWeight:500, display:"flex", alignItems:"center" }}>{row.l}</div>
              {row.vs.map((v,vi)=>(
                <div key={vi} style={{ padding:"13px 16px", borderLeft:`1px solid ${C.border}`,
                  textAlign:"center", fontSize:13, fontWeight:row.hi?800:500,
                  color:row.hi?C.teal:v==="✓"?C.teal:v==="✗"?C.red:(row.cl||C.t1),
                  background:bids[vi].id===best.id?"rgba(0,210,150,0.025)":"transparent",
                  display:"flex", alignItems:"center", justifyContent:"center" }}>{v}</div>
              ))}
            </div>
          ))}
          <div className="compare-grid" style={{ display:"grid", gridTemplateColumns:"150px repeat(3,1fr)",
            borderTop:`1px solid ${C.border}`, background:C.bgCard }}>
            <div style={{ padding:"14px 16px" }}/>
            {bids.map(bid=>(
              <div key={bid.id} style={{ padding:"14px 16px", borderLeft:`1px solid ${C.border}`, textAlign:"center" }}>
                <Btn v={bid.id===best.id?"primary":"secondary"} onClick={()=>book(bid.id)}
                  style={{ width:"100%", padding:"10px", fontSize:12 }}>
                  {bid.id===best.id?"⭐ Book Best Pick":"Select This"}
                </Btn>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CHAT ──────────────────────────────────────────────────────────────────────
function TChat({ bids, isOp=false }) {
  const [active, setActive] = useState(bids[0]?.id);
  const [msgs, setMsgs] = useState(CHAT_INIT);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [showList, setShowList] = useState(true);
  const endRef = useRef(null);
  const { isMobile } = useViewport();
  useEffect(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),[msgs]);
  const send = () => {
    if(!input.trim()) return;
    setMsgs(m=>[...m,{from:"me",text:input.trim(),time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}]);
    setInput(""); setTyping(true);
    setTimeout(()=>{ setTyping(false);
      setMsgs(m=>[...m,{from:"op",text:"Thank you for your message! Our team will get back to you with all the details shortly.",
        time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}]); }, 1800);
  };
  const cur = bids.find(b=>b.id===active);
  const listVisible = isMobile ? showList : true;
  const chatVisible = isMobile ? !showList : true;
  return (
    <div style={{ display:"flex", height: isMobile ? "calc(100vh - 62px)" : "100vh", overflow:"hidden" }}>
      {listVisible && (
        <div style={{ width: isMobile ? "100%" : 240, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column" }}>
          <div style={{ padding:"20px 16px 14px", borderBottom:`1px solid ${C.border}` }}>
            <div style={{ fontSize:15, fontWeight:700 }}>Messages</div>
          </div>
          <div style={{ flex:1, overflowY:"auto", padding:"6px" }}>
            {bids.map(bid=>(
              <div key={bid.id} onClick={()=>{ setActive(bid.id); setShowList(false); }} style={{ display:"flex", gap:11,
                alignItems:"center", padding:"11px", borderRadius:11, cursor:"pointer", marginBottom:3,
                background:active===bid.id?C.tealDim:"transparent",
                border:active===bid.id?`1px solid ${C.borderHi}`:"1px solid transparent" }}>
                <Avatar i={bid.initials} size={38}/>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{bid.operator}</div>
                  <div style={{ fontSize:10, color:C.t3 }}><span style={{ color:C.gold }}>★</span> {bid.rating} · ${bid.price.toLocaleString()}</div>
                </div>
                {bid.id===bids[0].id&&<span style={{ width:7, height:7, borderRadius:"50%", background:C.teal, flexShrink:0 }}/>}
              </div>
            ))}
          </div>
        </div>
      )}
      {chatVisible && (
        <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>
          <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`,
            display:"flex", alignItems:"center", gap:13 }}>
            {isMobile && <button onClick={()=>setShowList(true)} style={{ background:"none", border:"none",
              color:C.t1, fontSize:18, cursor:"pointer", padding:0, flexShrink:0 }}>←</button>}
            <Avatar i={cur?.initials} size={42}/>
            <div style={{ minWidth:0 }}>
              <div style={{ fontWeight:700, fontSize:14, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{cur?.operator}</div>
              <div style={{ fontSize:11, color:C.teal }}>● Online · Typically replies in {cur?.responseMin}m</div>
            </div>
            <div className="hide-mobile" style={{ marginLeft:"auto", display:"flex", gap:8 }}>
              <Badge label={`★ ${cur?.rating}`} color={C.gold}/>
              <Badge label={`$${cur?.price.toLocaleString()}`}/>
            </div>
          </div>
          <div style={{ flex:1, overflowY:"auto", padding:"20px", display:"flex", flexDirection:"column", gap:12 }}>
            {msgs.map((msg,i)=>(
              <div key={i} style={{ display:"flex", justifyContent:msg.from==="me"?"flex-end":"flex-start" }}>
                {msg.from==="op"&&<Avatar i={cur?.initials} size={30} g={`linear-gradient(135deg,${C.teal},${C.blue})`}/>}
                <div style={{ maxWidth:"78%", marginLeft:msg.from==="op"?9:0 }}>
                  <div style={{ padding:"11px 15px",
                    borderRadius:msg.from==="me"?"16px 16px 4px 16px":"16px 16px 16px 4px",
                    background:msg.from==="me"?`linear-gradient(135deg,${C.teal},${C.blue})`:"rgba(255,255,255,0.06)",
                    fontSize:13, lineHeight:1.5 }}>{msg.text}</div>
                  <div style={{ fontSize:10, color:C.t3, marginTop:3, textAlign:msg.from==="me"?"right":"left" }}>{msg.time}</div>
                </div>
              </div>
            ))}
            {typing&&<div style={{ display:"flex", alignItems:"center", gap:9 }}>
              <Avatar i={cur?.initials} size={30}/>
              <div style={{ padding:"10px 14px", borderRadius:"14px 14px 14px 4px",
                background:"rgba(255,255,255,0.06)", fontSize:12, color:C.t2, animation:"pulse 1.2s infinite" }}>●●●</div>
            </div>}
            <div ref={endRef}/>
          </div>
          <div style={{ padding:"14px 20px", borderTop:`1px solid ${C.border}`, display:"flex", gap:10, alignItems:"flex-end" }}>
            <textarea value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();} }}
              placeholder="Type a message… (Enter to send)"
              style={{ flex:1, background:"rgba(255,255,255,0.05)", border:`1px solid ${C.border}`,
                borderRadius:12, padding:"11px 14px", color:C.t1, fontSize:13, outline:"none",
                fontFamily:"inherit", resize:"none", minHeight:44, maxHeight:110 }} rows={1}/>
            <Btn onClick={send} disabled={!input.trim()} style={{ padding:"11px 18px", height:44 }}>Send →</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── PAYMENT ───────────────────────────────────────────────────────────────────
function TPayment({ bid, nav, notify }) {
  const [step, setStep] = useState("review");
  const [card, setCard] = useState({num:"",exp:"",cvv:"",name:""});
  const pay = () => { setStep("processing"); setTimeout(()=>{ setStep("done"); notify("🎉 Booking confirmed!"); }, 2200); };
  if(!bid) return null;
  const total = bid.price*2 + Math.round(bid.price*2*0.03) + 49;
  return (
    <div className="page-pad" style={{ maxWidth:660 }}>
      {step==="done"?<div style={{ textAlign:"center", padding:"70px 20px" }}>
        <div style={{ fontSize:68, marginBottom:20 }}>🎉</div>
        <h1 style={{ fontSize:30, fontWeight:800, marginBottom:10, color:C.teal }}>Booking Confirmed!</h1>
        <p style={{ fontSize:15, color:C.t2, lineHeight:1.7, marginBottom:7 }}>
          Your Santorini trip with <strong>{bid.operator}</strong> is confirmed.
        </p>
        <p style={{ fontSize:13, color:C.t3, marginBottom:32 }}>
          Ref: <span style={{ color:C.t1, fontFamily:"monospace", fontWeight:700 }}>HT-{bid.id}2026-{Math.floor(Math.random()*9000+1000)}</span>
        </p>
        <div className="stack-mobile" style={{ display:"flex", gap:11, justifyContent:"center" }}>
          <Btn onClick={()=>nav("chat")}>💬 Message Operator</Btn>
          <Btn v="secondary" onClick={()=>nav("home")}>← Back to Home</Btn>
        </div>
      </div>:step==="processing"?<div style={{ textAlign:"center", padding:"70px 20px" }}>
        <div style={{ width:60, height:60, borderRadius:"50%", border:`3px solid ${C.teal}`,
          borderTopColor:"transparent", animation:"spin 0.8s linear infinite", margin:"0 auto 20px" }}/>
        <div style={{ fontSize:18, fontWeight:700, marginBottom:7 }}>Processing Payment…</div>
        <div style={{ fontSize:13, color:C.t2 }}>Securing your booking via escrow</div>
      </div>:<>
        <div style={{ marginBottom:28 }}>
          <h1 style={{ fontSize:26, fontWeight:800, marginBottom:5 }}>Complete Booking</h1>
          <p style={{ color:C.t2, fontSize:13 }}>Secure escrow payment — funds held until trip completion</p>
        </div>
        <div style={{ ...glass, borderRadius:16, padding:"20px", marginBottom:20 }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.t3, marginBottom:12, letterSpacing:"0.05em" }}>ORDER SUMMARY</div>
          <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:14 }}>
            <Avatar i={bid.initials} size={44}/>
            <div>
              <div style={{ fontWeight:700, fontSize:14 }}>{bid.operator}</div>
              <div style={{ fontSize:12, color:C.t2 }}>Santorini · 2 travelers · 7 nights</div>
            </div>
          </div>
          {[["Trip Package",`$${(bid.price*2).toLocaleString()}`],
            ["Platform Fee (3%)",`$${Math.round(bid.price*2*0.03).toLocaleString()}`],
            ["Travel Insurance","$49"]].map(([k,v])=>(
            <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"9px 0",
              borderTop:`1px solid ${C.border}`, fontSize:13 }}>
              <span style={{ color:C.t2 }}>{k}</span><span style={{ fontWeight:600 }}>{v}</span>
            </div>
          ))}
          <div style={{ display:"flex", justifyContent:"space-between", padding:"12px 0",
            borderTop:`2px solid ${C.border}`, fontSize:15, fontWeight:800 }}>
            <span>Total</span><span style={{ color:C.teal }}>${total.toLocaleString()}</span>
          </div>
        </div>
        <div style={{ ...glass, borderRadius:16, padding:"20px", marginBottom:18 }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.t3, marginBottom:15, letterSpacing:"0.05em" }}>PAYMENT DETAILS</div>
          <div style={{ display:"grid", gap:12 }}>
            <InField label="Cardholder Name" placeholder="Sarah Mitchell" value={card.name} onChange={e=>setCard({...card,name:e.target.value})}/>
            <InField label="Card Number" placeholder="4242 4242 4242 4242" value={card.num} onChange={e=>setCard({...card,num:e.target.value})}/>
            <div className="grid-2">
              <InField label="Expiry" placeholder="MM / YY" value={card.exp} onChange={e=>setCard({...card,exp:e.target.value})}/>
              <InField label="CVV" placeholder="···" value={card.cvv} onChange={e=>setCard({...card,cvv:e.target.value})}/>
            </div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:9, padding:"11px 14px",
          background:C.tealDim, borderRadius:11, border:`1px solid ${C.borderHi}`, marginBottom:18 }}>
          <span style={{ fontSize:16 }}>🔒</span>
          <span style={{ fontSize:12, color:C.teal }}>Escrow protected · Funds released only after trip completes</span>
        </div>
        <Btn onClick={pay} style={{ width:"100%", padding:"14px", fontSize:15 }}>
          🔒 Pay ${total.toLocaleString()} Securely
        </Btn>
      </>}
    </div>
  );
}

// ─── TOURIST PROFILE ───────────────────────────────────────────────────────────
function TProfile() {
  const trips = [
    {dest:"Bali, Indonesia",dates:"Mar 2026",op:"Bali Pro Tours",status:"Completed",rating:5,emoji:"🌴"},
    {dest:"Tokyo, Japan",dates:"Nov 2025",op:"Sakura Travel",status:"Completed",rating:5,emoji:"🗼"},
    {dest:"Santorini, Greece",dates:"Jul 2026",op:"Aegean Elite",status:"Upcoming",rating:null,emoji:"🏛️"},
  ];
  return (
    <div className="page-pad" style={{ maxWidth:740 }}>
      <div className="stack-mobile" style={{ ...glass, borderRadius:20, padding:"28px", marginBottom:24, display:"flex", gap:22, alignItems:"center" }}>
        <Avatar i="SM" size={68} g={`linear-gradient(135deg,${C.blue},${C.teal})`}/>
        <div style={{ flex:1, minWidth:0 }}>
          <h1 style={{ fontSize:22, fontWeight:800, marginBottom:3 }}>Sarah Mitchell</h1>
          <div style={{ color:C.t2, fontSize:13, marginBottom:10 }}>Member since Jan 2024 · 12 trips booked</div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            <Badge label="✓ Email Verified"/><Badge label="✓ ID Verified" color={C.blue}/>
            <Badge label="⭐ Trusted Traveler" color={C.gold}/>
          </div>
        </div>
        <Btn v="secondary" style={{ padding:"9px 16px", fontSize:12 }}>Edit Profile</Btn>
      </div>
      <div className="grid-4" style={{ marginBottom:24 }}>
        {[{v:"12",l:"Total Trips",icon:"✈️"},{v:"$3,840",l:"Amount Saved",icon:"💰"},
          {v:"4.9",l:"Avg Rating Given",icon:"⭐"},{v:"3",l:"Fav Operators",icon:"❤️"}].map((s,i)=>(
          <div key={i} style={{ ...glass, borderRadius:13, padding:"17px 14px", textAlign:"center" }}>
            <div style={{ fontSize:20, marginBottom:7 }}>{s.icon}</div>
            <div style={{ fontSize:20, fontWeight:800, marginBottom:3 }}>{s.v}</div>
            <div style={{ fontSize:11, color:C.t3 }}>{s.l}</div>
          </div>
        ))}
      </div>
      <h2 style={{ fontSize:16, fontWeight:700, marginBottom:14 }}>Trip History</h2>
      <div style={{ display:"grid", gap:10 }}>
        {trips.map((t,i)=>(
          <div key={i} style={{ ...glass, borderRadius:13, padding:"16px 18px",
            display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ fontSize:26 }}>{t.emoji}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontWeight:700, fontSize:14 }}>{t.dest}</div>
              <div style={{ fontSize:12, color:C.t2 }}>{t.op} · {t.dates}</div>
            </div>
            <div style={{ textAlign:"right", flexShrink:0 }}>
              <Badge label={t.status} color={t.status==="Completed"?C.teal:C.blue}/>
              {t.rating&&<div style={{ fontSize:12, color:C.gold, marginTop:5 }}>{"★".repeat(t.rating)}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── OPERATOR DASHBOARD ────────────────────────────────────────────────────────
function ODash({ nav }) {
  const months = ["Jan","Feb","Mar","Apr","May","Jun"];
  const rev = [9600,13200,18000,15600,21600,26400];
  const mx = Math.max(...rev);
  const { isMobile } = useViewport();
  return (
    <div className="page-pad" style={{ maxWidth:980 }}>
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:26, fontWeight:800, marginBottom:5 }}>Operator Dashboard</h1>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:C.teal }}/>
          <span style={{ color:C.teal, fontSize:13, fontWeight:600 }}>12 new trip requests today</span>
        </div>
      </div>
      <div className="grid-4" style={{ marginBottom:28 }}>
        {[{l:"Total Revenue",v:"$104K",ch:"+18%",icon:"💰",clr:C.teal},
          {l:"Active Bookings",v:"14",ch:"+3 week",icon:"📋",clr:C.blue},
          {l:"Pending Bids",v:"7",ch:"4 new",icon:"⏳",clr:C.gold},
          {l:"Avg. Rating",v:"4.9 ★",ch:"+0.1",icon:"⭐",clr:"#a855f7"}].map((k,i)=>(
          <div key={i} style={{ ...glass, borderRadius:16, padding:"20px 16px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <span style={{ fontSize:20 }}>{k.icon}</span>
              <span style={{ fontSize:11, fontWeight:700, color:k.clr, background:`${k.clr}18`, borderRadius:7, padding:"2px 8px" }}>{k.ch}</span>
            </div>
            <div style={{ fontSize:24, fontWeight:900, marginBottom:3 }}>{k.v}</div>
            <div style={{ fontSize:11, color:C.t3 }}>{k.l}</div>
          </div>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 300px", gap:18 }}>
        <div style={{ ...glass, borderRadius:18, padding:"24px" }}>
          <div style={{ fontSize:15, fontWeight:700, marginBottom:22 }}>Revenue — 2026</div>
          <div style={{ display:"flex", alignItems:"flex-end", gap:9, height:130 }}>
            {months.map((m,i)=>(
              <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:7 }}>
                <div style={{ fontSize:10, color:C.teal, fontWeight:700 }}>${(rev[i]/1000).toFixed(0)}K</div>
                <div style={{ width:"100%", borderRadius:"5px 5px 0 0",
                  background:i===months.length-1?`linear-gradient(180deg,${C.teal},${C.blue})`:"rgba(0,210,150,0.2)",
                  height:`${(rev[i]/mx)*105}px` }}/>
                <div style={{ fontSize:10, color:C.t3 }}>{m}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ ...glass, borderRadius:18, padding:"20px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:14 }}>
            <div style={{ fontSize:14, fontWeight:700 }}>Trip Requests</div>
            <button onClick={()=>nav("requests")} style={{ background:"none", border:"none",
              color:C.teal, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>View all →</button>
          </div>
          {[{dest:"Mykonos",pax:2,budget:"$1.2K–1.8K",flag:"🇺🇸",u:true},
            {dest:"Crete",pax:4,budget:"$800–1.2K",flag:"🇬🇧",u:false},
            {dest:"Rhodes",pax:2,budget:"$1.5K–2.5K",flag:"🇦🇺",u:true},
            {dest:"Corfu",pax:6,budget:"$600–900",flag:"🇩🇪",u:false}].map((r,i)=>(
            <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 0",
              borderBottom:i<3?`1px solid ${C.border}`:"none" }}>
              <span style={{ fontSize:18 }}>{r.flag}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:600, fontSize:12 }}>{r.dest} · {r.pax} pax</div>
                <div style={{ fontSize:10, color:C.t3 }}>{r.budget}</div>
              </div>
              <Btn v={r.u?"primary":"ghost"} onClick={()=>nav("requests")} style={{ padding:"6px 12px", fontSize:11 }}>
                {r.u?"Bid Now":"View"}
              </Btn>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── OPERATOR REQUESTS ─────────────────────────────────────────────────────────
function ORequests({ notify }) {
  const [filter, setFilter] = useState("all");
  const [submitted, setSubmitted] = useState({});
  const reqs = [
    {id:1,dest:"Mykonos, Greece",flag:"🇺🇸",traveler:"J. Thompson",pax:2,budget:"$1,200–1,800",luxury:4,dates:"Aug 10–17",acts:["Cultural","Food & Wine"],posted:"2h ago",u:true},
    {id:2,dest:"Crete, Greece",flag:"🇬🇧",traveler:"A. Williams",pax:4,budget:"$800–1,200",luxury:3,dates:"Sep 5–12",acts:["Adventure","Nature"],posted:"4h ago",u:false},
    {id:3,dest:"Rhodes, Greece",flag:"🇦🇺",traveler:"M. Chen",pax:2,budget:"$1,500–2,500",luxury:5,dates:"Jul 22–29",acts:["Luxury","Photography"],posted:"1h ago",u:true},
    {id:4,dest:"Corfu, Greece",flag:"🇩🇪",traveler:"K. Schmidt",pax:6,budget:"$600–900",luxury:2,dates:"Oct 1–8",acts:["Cultural","Food & Wine"],posted:"6h ago",u:false},
  ];
  const filtered = reqs.filter(r=>filter==="urgent"?r.u:filter==="high-budget"?parseInt(r.budget.replace(/[^0-9]/,""))>1200:true);
  return (
    <div className="page-pad" style={{ maxWidth:880 }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:800, marginBottom:5 }}>Trip Requests</h1>
        <p style={{ color:C.t2, fontSize:13 }}>Browse and bid on traveler requests</p>
      </div>
      <div style={{ display:"flex", gap:7, marginBottom:22, flexWrap:"wrap" }}>
        {["all","urgent","high-budget"].map(f=>(
          <Pill key={f} active={filter===f} onClick={()=>setFilter(f)}>
            {f==="all"?"All":f==="urgent"?"⚠️ Urgent":"💎 High Budget"}
          </Pill>
        ))}
      </div>
      {filtered.length===0?<Empty icon="📭" title="No matching requests" sub="Try a different filter."/>:
      <div style={{ display:"grid", gap:14 }}>
        {filtered.map(req=>(
          <div key={req.id} className="ch" style={{ ...glass, borderRadius:16, padding:"20px 22px",
            border:`1px solid ${req.u?C.red+"25":C.border}`, borderLeft:`3px solid ${req.u?C.red:C.teal}` }}>
            {req.u&&<div style={{ fontSize:11, color:C.red, fontWeight:700, marginBottom:9 }}>⚠️ Urgent · Posted {req.posted}</div>}
            <div className="bidrow-flex" style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:7, flexWrap:"wrap" }}>
                  <span style={{ fontSize:20 }}>{req.flag}</span>
                  <span style={{ fontWeight:700, fontSize:15 }}>{req.dest}</span>
                  <span style={{ color:C.t3, fontSize:12 }}>· {req.traveler}</span>
                </div>
                <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:9 }}>
                  <span style={{ fontSize:12, color:C.t2 }}>👥 {req.pax} travelers</span>
                  <span style={{ fontSize:12, color:C.teal, fontWeight:700 }}>💰 {req.budget}</span>
                  <span style={{ fontSize:12, color:C.t2 }}>📅 {req.dates}</span>
                  <span style={{ fontSize:12, color:C.t2 }}>{"★".repeat(req.luxury)+"☆".repeat(5-req.luxury)}</span>
                </div>
                <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
                  {req.acts.map(a=><span key={a} style={{ fontSize:11, borderRadius:7, padding:"3px 10px",
                    background:C.blueDim, border:`1px solid ${C.blue}25`, color:C.blue, fontWeight:500 }}>{a}</span>)}
                </div>
              </div>
              <div className="bidrow-actions" style={{ flexShrink:0, textAlign:"right" }}>
                {submitted[req.id]?<Badge label="✓ Bid Submitted"/>
                  :<Btn onClick={()=>{ setSubmitted(s=>({...s,[req.id]:true})); notify("✅ Bid submitted!"); }}
                    style={{ padding:"10px 20px" }}>Submit Bid →</Btn>}
                <div style={{ fontSize:10, color:C.t3, marginTop:7 }}>Posted {req.posted}</div>
              </div>
            </div>
          </div>
        ))}
      </div>}
    </div>
  );
}

// ─── EARNINGS ──────────────────────────────────────────────────────────────────
function OEarnings() {
  const txns = [
    {id:"HT-1892",dest:"Santorini",date:"May 28",amount:2300,status:"Released",traveler:"S. Mitchell"},
    {id:"HT-1874",dest:"Mykonos",date:"May 20",amount:1800,status:"Released",traveler:"J. Thompson"},
    {id:"HT-1901",dest:"Crete",date:"Jun 5",amount:3200,status:"In Escrow",traveler:"A. Williams"},
    {id:"HT-1845",dest:"Rhodes",date:"May 10",amount:1400,status:"Released",traveler:"M. Chen"},
  ];
  return (
    <div className="page-pad" style={{ maxWidth:840 }}>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:26, fontWeight:800, marginBottom:5 }}>Earnings</h1>
        <p style={{ color:C.t2, fontSize:13 }}>Track revenue, escrow, and payouts</p>
      </div>
      <div className="grid-3" style={{ marginBottom:28 }}>
        {[{v:"$104,200",l:"Total Earned",icon:"💰",clr:C.teal},{v:"$3,200",l:"In Escrow",icon:"🔒",clr:C.blue},
          {v:"$101,000",l:"Total Paid Out",icon:"💸",clr:"#a855f7"}].map((k,i)=>(
          <div key={i} style={{ ...glass, borderRadius:16, padding:"22px 18px" }}>
            <div style={{ fontSize:22, marginBottom:10 }}>{k.icon}</div>
            <div style={{ fontSize:26, fontWeight:900, marginBottom:3, color:k.clr }}>{k.v}</div>
            <div style={{ fontSize:12, color:C.t3 }}>{k.l}</div>
          </div>
        ))}
      </div>
      <div style={{ ...glass, borderRadius:18, overflow:"hidden", overflowX:"auto" }}>
        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}`,
          fontSize:12, fontWeight:700, color:C.t3, letterSpacing:"0.05em" }}>RECENT TRANSACTIONS</div>
        <div style={{ minWidth:420 }}>
          {txns.map((t,i)=>(
            <div key={i} style={{ display:"grid", gridTemplateColumns:"auto 1fr auto auto",
              gap:14, alignItems:"center", padding:"14px 20px",
              borderBottom:i<txns.length-1?`1px solid ${C.border}`:"none" }}>
              <div style={{ fontSize:10, fontFamily:"monospace", color:C.t3,
                background:C.bgCard, padding:"3px 7px", borderRadius:5 }}>{t.id}</div>
              <div style={{ minWidth:0 }}>
                <div style={{ fontWeight:600, fontSize:13 }}>{t.dest}</div>
                <div style={{ fontSize:11, color:C.t3 }}>{t.traveler} · {t.date}</div>
              </div>
              <Badge label={t.status} color={t.status==="Released"?C.teal:C.blue}/>
              <div style={{ fontWeight:800, fontSize:15, color:t.status==="Released"?C.teal:C.t1 }}>${t.amount.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── OPERATOR PROFILE ──────────────────────────────────────────────────────────
function OProfile() {
  return (
    <div className="page-pad" style={{ maxWidth:740 }}>
      <div style={{ ...glass, borderRadius:20, padding:"28px", marginBottom:22 }}>
        <div className="stack-mobile" style={{ display:"flex", gap:20, alignItems:"center", marginBottom:22 }}>
          <Avatar i="AE" size={68}/>
          <div style={{ flex:1, minWidth:0 }}>
            <h1 style={{ fontSize:20, fontWeight:800, marginBottom:3 }}>Aegean Elite Tours</h1>
            <div style={{ fontSize:13, color:C.t2, marginBottom:9 }}>Athens, Greece · Founded 2017</div>
            <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
              <Badge label="✓ Verified"/><Badge label="⭐ Top Rated 2025" color={C.gold}/>
              <Badge label="3,200+ Trips" color={C.blue}/>
            </div>
          </div>
          <Btn v="secondary" style={{ padding:"9px 16px", fontSize:12 }}>Edit Profile</Btn>
        </div>
        <div className="grid-4">
          {[{v:"★ 4.9",l:"Rating"},{v:"312",l:"Reviews"},{v:"12 min",l:"Avg Response"},{v:"98%",l:"Satisfaction"}].map((s,i)=>(
            <div key={i} style={{ background:"rgba(255,255,255,0.04)", borderRadius:11, padding:"13px 10px", textAlign:"center" }}>
              <div style={{ fontSize:16, fontWeight:800, color:C.teal, marginBottom:3 }}>{s.v}</div>
              <div style={{ fontSize:10, color:C.t3 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...glass, borderRadius:16, padding:"20px" }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.t3, marginBottom:14, letterSpacing:"0.05em" }}>SUBSCRIPTION PLAN</div>
        <div className="grid-3">
          {[{plan:"Starter",price:"Free",features:["5 bids/month","Basic profile"],active:false},
            {plan:"Pro",price:"$49/mo",features:["Unlimited bids","Featured listings","Analytics"],active:true},
            {plan:"Elite",price:"$149/mo",features:["Everything in Pro","Bid boosting","API access"],active:false}].map((p,i)=>(
            <div key={i} style={{ borderRadius:12, padding:"16px",
              background:p.active?C.tealDim:"rgba(255,255,255,0.03)",
              border:p.active?`1px solid ${C.borderHi}`:`1px solid ${C.border}` }}>
              <div style={{ fontWeight:700, fontSize:13, marginBottom:3 }}>{p.plan}</div>
              <div style={{ fontSize:18, fontWeight:900, color:p.active?C.teal:C.t1, marginBottom:10 }}>{p.price}</div>
              {p.features.map(f=><div key={f} style={{ fontSize:11, color:C.t2, marginBottom:5 }}>✓ {f}</div>)}
              {p.active?<div style={{ fontSize:11, color:C.teal, fontWeight:700, marginTop:7 }}>✓ Current Plan</div>
                :<Btn v="ghost" style={{ width:"100%", padding:"7px", fontSize:11, marginTop:7 }}>Upgrade</Btn>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
