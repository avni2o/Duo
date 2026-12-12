import React, { useEffect, useMemo, useState } from "react";
import { Home, Search, PlusCircle, Wallet, UserRound, ShieldCheck, MapPin, CalendarDays, Clock3, Users, Bike, CarFront, ArrowRight, CheckCircle2, AlertCircle, Menu, X, Route, Send, RefreshCw } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "/api";
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN");
async function call(path, options = {}) {
  const response = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
function App() {
  const [tab, setTab] = useState("Home");
  const [trips, setTrips] = useState([]);
  const [wallet, setWallet] = useState({ balance: 500, transactions: [] });
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [filters, setFilters] = useState({ from: "", to: "", vehicle: "All" });
  const [form, setForm] = useState({ creator: "You", from: "", to: "", via: "", date: "", time: "09:00", vehicle: "Bike", seats: 1, fare: 100 });
  const [topup, setTopup] = useState(200);
  const [dispute, setDispute] = useState({ tripId: "", reason: "Payment issue", details: "" });
  const [disputes, setDisputes] = useState([]);
  const [profile, setProfile] = useState({ name: "Demo User", phone: "98XXXXXX10", contact: "Family Contact" });

  const refresh = async () => {
    try {
      const [t, w, d] = await Promise.all([call("/trips"), call("/wallet"), call("/disputes")]);
      setTrips(t); setWallet(w); setDisputes(d);
    } catch (e) { setNotice("Backend connect nahi hua. Server ko run karke refresh karein."); }
  };
  useEffect(() => { refresh(); }, []);
  const show = msg => { setNotice(msg); setTimeout(() => setNotice(""), 3500); };
  const navigate = name => { setTab(name); setMobileMenu(false); };
  const filtered = useMemo(() => trips.filter(t => {
    const route = [t.from, ...(t.via || []), t.to].join(" ").toLowerCase();
    return (!filters.from || route.includes(filters.from.toLowerCase())) && (!filters.to || route.includes(filters.to.toLowerCase())) && (filters.vehicle === "All" || t.vehicle === filters.vehicle);
  }), [trips, filters]);

  const createTrip = async e => {
    e.preventDefault(); setLoading(true);
    try { await call("/trips", { method: "POST", body: JSON.stringify({ ...form, via: form.via.split(",").map(x => x.trim()).filter(Boolean) }) }); show("Your demo trip has been published!"); setForm({ ...form, from: "", to: "", via: "" }); await refresh(); navigate("My Trips"); }
    catch (e) { show(e.message); } finally { setLoading(false); }
  };
  const join = async id => { try { const r = await call(`/trips/${id}/join`, { method: "POST", body: JSON.stringify({ user: profile.name }) }); show(r.message); refresh(); } catch (e) { show(e.message); } };
  const requestAction = async (tripId, user, status) => { try { await call(`/trips/${tripId}/requests/${encodeURIComponent(user)}`, { method: "PATCH", body: JSON.stringify({ status }) }); show(`Request ${status.toLowerCase()}.`); refresh(); } catch (e) { show(e.message); } };
  const complete = async id => { try { await call(`/trips/${id}/complete`, { method: "PATCH" }); show("Trip marked completed in demo."); refresh(); } catch (e) { show(e.message); } };
  const addMoney = async e => { e.preventDefault(); try { await call("/wallet/topup", { method: "POST", body: JSON.stringify({ amount: topup }) }); show("Demo wallet updated."); refresh(); } catch (e) { show(e.message); } };
  const sendDispute = async e => { e.preventDefault(); try { await call("/disputes", { method: "POST", body: JSON.stringify(dispute) }); show("Demo complaint submitted."); setDispute({ tripId: "", reason: "Payment issue", details: "" }); refresh(); } catch (e) { show(e.message); } };

  const navItems = [{ name: "Home", icon: Home }, { name: "Find Trips", icon: Search }, { name: "Create Trip", icon: PlusCircle }, { name: "My Trips", icon: Route }, { name: "Wallet", icon: Wallet }, { name: "Safety & Profile", icon: UserRound }];
  const TripCard = ({ trip, action }) => <article className="trip-card">
    <div className="trip-top"><span className="pill">{trip.matchType || trip.vehicle}</span><span className="muted small">{trip.status}</span></div>
    <div className="route-line"><div><b>{trip.from}</b><small>Start point</small></div><div className="route-middle"><span></span><ArrowRight size={17}/></div><div className="right"><b>{trip.to}</b><small>Destination</small></div></div>
    {trip.via?.length > 0 && <p className="via">Via: {trip.via.join(" • ")}</p>}
    <div className="trip-meta"><span>{trip.vehicle === "Bike" ? <Bike size={15}/> : <CarFront size={15}/>} {trip.vehicle}</span><span><CalendarDays size={15}/> {trip.date}</span><span><Clock3 size={15}/> {trip.time}</span><span><Users size={15}/> {trip.seats} seats</span></div>
    <div className="trip-bottom"><div><small className="muted">Estimated contribution</small><strong>{money(trip.fare)}</strong><small className="muted">Created by {trip.creator}</small></div>{action}</div>
    {trip.requests?.length > 0 && <div className="requests"><b>Join requests</b>{trip.requests.map((r,i)=><div className="request-row" key={i}><span>{r.user} · {r.status}</span>{r.status === "Pending" && <span><button className="mini accept" onClick={()=>requestAction(trip.id,r.user,"Accepted")}>Accept</button> <button className="mini reject" onClick={()=>requestAction(trip.id,r.user,"Rejected")}>Reject</button></span>}</div>)}</div>}
  </article>;

  return <div className="app-shell">
    <header className="topbar"><button className="menu-btn" onClick={()=>setMobileMenu(!mobileMenu)}>{mobileMenu?<X/>:<Menu/>}</button><div className="brand-mark">D</div><div className="brand"><b>DUO</b><small>Travel together</small></div><div className="top-spacer"/><div className="demo-chip"><span/> DEMO MODE</div><button className="avatar" onClick={()=>navigate("Safety & Profile")}>DU</button></header>
    {mobileMenu && <div className="mobile-nav">{navItems.map(n=><button key={n.name} onClick={()=>navigate(n.name)}><n.icon size={18}/>{n.name}</button>)}</div>}
    <div className="layout"><aside className="sidebar"><div className="side-label">MENU</div>{navItems.map(n=><button key={n.name} className={tab===n.name?"nav-active":""} onClick={()=>navigate(n.name)}><n.icon size={18}/>{n.name}</button>)}<div className="side-note"><ShieldCheck size={20}/><b>Travel safer with DUO</b><small>Demo identity and trip safety tools.</small></div></aside>
      <main className="main">
        {notice && <div className="notice"><AlertCircle size={17}/>{notice}<button onClick={()=>setNotice("")}>×</button></div>}
        {tab==="Home" && <><section className="hero"><div><span className="eyebrow">YOUR JOURNEY, TOGETHER</span><h1>Every journey is<br/><em>better shared.</em></h1><p>Find a travel partner, share the route and split the estimated travel cost.</p><div className="hero-actions"><button className="primary" onClick={()=>navigate("Find Trips")}>Find a trip <ArrowRight size={17}/></button><button className="light-btn" onClick={()=>navigate("Create Trip")}>Offer a ride</button></div></div><div className="hero-art"><div className="sun"/><div className="road"><span/><span/><span/></div><div className="car-emoji">🚙</div><div className="pin pin-a">📍</div><div className="pin pin-b">📍</div></div></section>
          <div className="section-heading"><div><span className="eyebrow">OVERVIEW</span><h2>Your travel snapshot</h2></div><button className="text-btn" onClick={refresh}><RefreshCw size={15}/> Refresh</button></div>
          <div className="stats"><div className="stat"><span className="stat-icon blue"><Route/></span><small>Available trips</small><b>{trips.length}</b><small className="muted">In demo database</small></div><div className="stat"><span className="stat-icon green"><Wallet/></span><small>Demo wallet</small><b>{money(wallet.balance)}</b><small className="muted">Simulated balance</small></div><div className="stat"><span className="stat-icon orange"><ShieldCheck/></span><small>Profile status</small><b>Demo verified</b><small className="muted">Not a real KYC check</small></div></div>
          <div className="section-heading"><div><span className="eyebrow">DISCOVER</span><h2>Trips you can explore</h2></div><button className="text-btn" onClick={()=>navigate("Find Trips")}>See all <ArrowRight size={15}/></button></div>
          <div className="trip-grid">{trips.slice(0,2).map(t=><TripCard key={t.id} trip={t} action={<button className="outline-btn" onClick={()=>join(t.id)}>Request to join</button>}/>)}</div>
        </>}
        {tab==="Find Trips" && <><div className="page-heading"><span className="eyebrow">DISCOVER A ROUTE</span><h1>Find your next ride</h1><p>Search full routes or possible partial-route matches.</p></div><div className="filter-box"><label>From<input placeholder="e.g. Mau" value={filters.from} onChange={e=>setFilters({...filters,from:e.target.value})}/></label><label>To<input placeholder="e.g. Varanasi" value={filters.to} onChange={e=>setFilters({...filters,to:e.target.value})}/></label><label>Vehicle<select value={filters.vehicle} onChange={e=>setFilters({...filters,vehicle:e.target.value})}><option>All</option><option>Bike</option><option>Car</option></select></label><button className="primary search-btn" onClick={()=>refresh()}><Search size={17}/> Search</button></div><p className="muted small">{filtered.length} trip(s) found. Partial matches are indicative; confirm pickup/drop with the trip creator.</p><div className="trip-grid">{filtered.map(t=><TripCard key={t.id} trip={t} action={<button className="primary small-btn" onClick={()=>join(t.id)}>Join request</button>}/>)}</div>{filtered.length===0&&<div className="empty">No trips found. Try another route or create a trip.</div>}</>}
        {tab==="Create Trip" && <><div className="page-heading"><span className="eyebrow">SHARE YOUR JOURNEY</span><h1>Create a trip</h1><p>Add your route details and invite travel partners.</p></div><form className="form-card" onSubmit={createTrip}><div className="form-grid"><label>Your display name<input value={form.creator} onChange={e=>setForm({...form,creator:e.target.value})} required/></label><label>Vehicle<select value={form.vehicle} onChange={e=>setForm({...form,vehicle:e.target.value})}><option>Bike</option><option>Car</option></select></label><label>Starting point<input placeholder="e.g. Mau" value={form.from} onChange={e=>setForm({...form,from:e.target.value})} required/></label><label>Destination<input placeholder="e.g. Varanasi" value={form.to} onChange={e=>setForm({...form,to:e.target.value})} required/></label><label className="full">Via cities (comma separated)<input placeholder="e.g. Ghazipur, Saidpur" value={form.via} onChange={e=>setForm({...form,via:e.target.value})}/></label><label>Date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required/></label><label>Departure time<input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} required/></label><label>Available seats<input type="number" min="1" max="6" value={form.seats} onChange={e=>setForm({...form,seats:e.target.value})}/></label><label>Estimated contribution (₹)<input type="number" min="0" value={form.fare} onChange={e=>setForm({...form,fare:e.target.value})}/></label></div><div className="info-strip"><AlertCircle size={17}/> Fare is an estimate for this educational demo, not a real payment quote.</div><button className="primary submit" disabled={loading}>{loading?"Publishing...":"Publish trip"} <ArrowRight size={17}/></button></form></>}
        {tab==="My Trips" && <><div className="page-heading"><span className="eyebrow">YOUR ACTIVITY</span><h1>My trips & requests</h1><p>Demo trips created by you and your join requests.</p></div><div className="trip-grid">{trips.filter(t=>t.creator===profile.name||t.requests?.some(r=>r.user===profile.name)).map(t=><TripCard key={t.id} trip={t} action={<button className="outline-btn" onClick={()=>complete(t.id)}>Mark completed</button>}/>)}</div><div className="subsection"><h3>All demo trips</h3><p className="muted small">Use these sample trips to test join and accept/reject flows.</p>{trips.map(t=><div className="compact-row" key={t.id}><span><b>{t.from} → {t.to}</b><small>{t.creator} · {t.vehicle} · {t.date}</small></span><span className="pill">{t.status}</span></div>)}</div></>}
        {tab==="Wallet" && <><div className="page-heading"><span className="eyebrow">SIMULATED PAYMENTS</span><h1>DUO wallet</h1><p>This wallet uses demo numbers only. No real money moves.</p></div><div className="wallet-card"><div><small>DEMO AVAILABLE BALANCE</small><h2>{money(wallet.balance)}</h2><span>Educational prototype balance</span></div><Wallet size={42}/></div><form className="topup-card" onSubmit={addMoney}><label>Add demo balance (₹)<input type="number" min="1" max="5000" value={topup} onChange={e=>setTopup(e.target.value)}/></label><button className="primary">Add demo money</button></form><div className="subsection"><h3>Transaction history</h3>{wallet.transactions?.map(x=><div className="compact-row" key={x.id}><span><b>{x.title}</b><small>{new Date(x.date).toLocaleString()}</small></span><strong className="positive">+{money(x.amount)}</strong></div>)}</div></>}
        {tab==="Safety & Profile" && <><div className="page-heading"><span className="eyebrow">ACCOUNT & TRUST</span><h1>Safety and profile</h1><p>Manage your demo profile and safety settings.</p></div><div className="profile-card"><div className="profile-head"><div className="big-avatar">DU</div><div><h2>{profile.name}</h2><p className="muted">{profile.phone}</p><span className="verified"><CheckCircle2 size={14}/> Demo verified</span></div></div><label>Display name<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/></label><label>Emergency contact name<input value={profile.contact} onChange={e=>setProfile({...profile,contact:e.target.value})}/></label><div className="info-strip"><ShieldCheck size={18}/> Identity verification is simulated. Never enter real Aadhaar numbers, ID images or biometric data in this project.</div><div className="safety-list"><div><CheckCircle2/> Mobile OTP <b>Demo only</b></div><div><CheckCircle2/> Identity document <b>Demo status</b></div><div><CheckCircle2/> Emergency contact <b>Notified only in simulation</b></div></div></div><div className="subsection"><h3>Report a problem</h3><form className="dispute-form" onSubmit={sendDispute}><label>Trip ID<input placeholder="Enter trip ID (optional)" value={dispute.tripId} onChange={e=>setDispute({...dispute,tripId:e.target.value})}/></label><label>Reason<select value={dispute.reason} onChange={e=>setDispute({...dispute,reason:e.target.value})}><option>Payment issue</option><option>Trip not completed</option><option>Safety concern</option><option>Other</option></select></label><label>Details<textarea rows="3" placeholder="Describe the issue..." value={dispute.details} onChange={e=>setDispute({...dispute,details:e.target.value})}/></label><button className="primary">Submit demo complaint <Send size={16}/></button></form>{disputes.map(d=><div className="compact-row" key={d.id}><span><b>{d.reason}</b><small>{d.details || d.tripId}</small></span><span className="pill">{d.status}</span></div>)}</div></>}
        <footer>DUO College Project Prototype · Built for learning · No real identity or payment services</footer>
      </main>
    </div>
    <nav className="bottom-nav">{navItems.slice(0,5).map(n=><button className={tab===n.name?"selected":""} key={n.name} onClick={()=>navigate(n.name)}><n.icon size={19}/><small>{n.name==="Create Trip"?"Create":n.name==="Find Trips"?"Find":n.name}</small></button>)}</nav>
  </div>;
}
export default App;